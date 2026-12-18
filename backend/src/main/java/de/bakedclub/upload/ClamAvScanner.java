package de.bakedclub.upload;

import java.io.ByteArrayOutputStream;
import java.io.DataOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.InetSocketAddress;
import java.net.Socket;
import java.nio.charset.StandardCharsets;

/**
 * Minimaler clamd-Client (Protokoll „zINSTREAM“). clamd läuft als eigener Container
 * (siehe docker-compose.yml) und ist nur im internen Netz erreichbar.
 */
public final class ClamAvScanner implements MalwareScanner {

    private static final int CHUNK = 64 * 1024;

    private final String host;
    private final int port;
    private final int timeoutMs;

    public ClamAvScanner(String host, int port, int timeoutMs) {
        this.host = host;
        this.port = port;
        this.timeoutMs = timeoutMs;
    }

    @Override
    public void scan(byte[] data) {
        String reply;
        try (Socket socket = new Socket()) {
            socket.connect(new InetSocketAddress(host, port), timeoutMs);
            socket.setSoTimeout(timeoutMs);
            DataOutputStream out = new DataOutputStream(socket.getOutputStream());
            out.write("zINSTREAM\0".getBytes(StandardCharsets.US_ASCII));
            for (int off = 0; off < data.length; off += CHUNK) {
                int len = Math.min(CHUNK, data.length - off);
                out.writeInt(len);
                out.write(data, off, len);
            }
            out.writeInt(0);
            out.flush();
            reply = readReply(socket.getInputStream());
        } catch (IOException e) {
            // fail-closed: Wenn der Scanner nicht verfügbar ist, nehmen wir keine Datei an
            throw new UploadRejectedException("Bilder können gerade nicht geprüft werden. Bitte versuche es später erneut.", e);
        }
        if (reply.endsWith("OK")) {
            return;
        }
        if (reply.contains("FOUND")) {
            throw new UploadRejectedException("Die Datei wurde aus Sicherheitsgründen abgelehnt.");
        }
        throw new UploadRejectedException("Bilder können gerade nicht geprüft werden. Bitte versuche es später erneut.");
    }

    private static String readReply(InputStream in) throws IOException {
        ByteArrayOutputStream buf = new ByteArrayOutputStream();
        int b;
        while ((b = in.read()) > 0 && buf.size() < 1024) {
            buf.write(b);
        }
        return buf.toString(StandardCharsets.US_ASCII).trim();
    }
}
