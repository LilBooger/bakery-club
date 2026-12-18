package de.bakedclub.upload;

import javax.imageio.IIOImage;
import javax.imageio.ImageIO;
import javax.imageio.ImageReader;
import javax.imageio.ImageWriteParam;
import javax.imageio.ImageWriter;
import javax.imageio.stream.ImageInputStream;
import javax.imageio.stream.ImageOutputStream;
import java.awt.Graphics2D;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.HexFormat;
import java.util.Iterator;

/**
 * Prüft und „entschärft“ hochgeladene Referenzbilder.
 *
 * <p>Verteidigung in mehreren Schichten (OWASP File Upload Cheat Sheet):
 * <ol>
 *   <li>Größenlimit pro Datei (zusätzlich zum Multipart-Limit von Spring)</li>
 *   <li>Typ-Erkennung über Magic Bytes – Dateiname und Content-Type des Clients werden ignoriert</li>
 *   <li>Abmessungen werden aus dem Header gelesen, <em>bevor</em> dekodiert wird
 *       (Schutz vor Dekompressionsbomben / Pixel-Floods)</li>
 *   <li>Vollständiges Dekodieren – kaputte oder präparierte Dateien fallen hier durch</li>
 *   <li>Neu-Encoding der reinen Pixeldaten: entfernt EXIF/GPS, ICC-Payloads, Kommentare,
 *       angehängte Daten und macht Polyglot-Dateien (z. B. JPEG+HTML/ZIP) unschädlich</li>
 * </ol>
 * Gespeichert wird ausschließlich das Ergebnis aus Schritt 5.
 *
 * <p>Die Klasse ist bewusst frei von Spring-Abhängigkeiten und threadsicher.
 */
public final class ImageSanitizer {

    public enum Format {
        JPEG("jpg", "image/jpeg"), PNG("png", "image/png"), WEBP("webp", "image/webp");

        public final String extension;
        public final String mimeType;

        Format(String extension, String mimeType) {
            this.extension = extension;
            this.mimeType = mimeType;
        }
    }

    public record Result(byte[] bytes, Format storedFormat, Format detectedFormat, int width, int height, String sha256OfOriginal) {}

    private final long maxBytes;
    private final int maxSidePx;
    private final long maxPixels;

    public ImageSanitizer(long maxBytes, int maxSidePx, long maxPixels) {
        this.maxBytes = maxBytes;
        this.maxSidePx = maxSidePx;
        this.maxPixels = maxPixels;
        ImageIO.setUseCache(false); // keine temporären Dateien beim Dekodieren
    }

    public Result sanitize(byte[] data) {
        if (data == null || data.length == 0) {
            throw new UploadRejectedException("Die Datei ist leer.");
        }
        if (data.length > maxBytes) {
            throw new UploadRejectedException("Die Datei ist zu groß (max. " + (maxBytes / (1024 * 1024)) + " MB).");
        }
        Format detected = sniff(data);
        // Nur JPEG und PNG annehmen. WebP wird zwar erkannt, aber bewusst abgelehnt:
        // weniger Decoder = kleinere Angriffsfläche (vgl. CVE-2023-4863 in libwebp).
        if (detected == null || detected == Format.WEBP) {
            throw new UploadRejectedException("Nur JPG- oder PNG-Bilder sind erlaubt.");
        }

        BufferedImage image = decodeSafely(data, detected);
        boolean hasAlpha = image.getColorModel().hasAlpha();
        Format target = detected == Format.PNG && hasAlpha ? Format.PNG : Format.JPEG;
        byte[] out = encode(toSafeRgb(image, target), target);
        return new Result(out, target, detected, image.getWidth(), image.getHeight(), sha256(data));
    }

    /** Erkennung ausschließlich über die Dateisignatur. */
    static Format sniff(byte[] b) {
        if (b.length >= 3 && (b[0] & 0xFF) == 0xFF && (b[1] & 0xFF) == 0xD8 && (b[2] & 0xFF) == 0xFF) {
            return Format.JPEG;
        }
        if (b.length >= 8 && (b[0] & 0xFF) == 0x89 && b[1] == 'P' && b[2] == 'N' && b[3] == 'G'
                && b[4] == 0x0D && b[5] == 0x0A && b[6] == 0x1A && b[7] == 0x0A) {
            return Format.PNG;
        }
        if (b.length >= 12 && b[0] == 'R' && b[1] == 'I' && b[2] == 'F' && b[3] == 'F'
                && b[8] == 'W' && b[9] == 'E' && b[10] == 'B' && b[11] == 'P') {
            return Format.WEBP;
        }
        return null;
    }

    private BufferedImage decodeSafely(byte[] data, Format format) {
        try (ImageInputStream in = ImageIO.createImageInputStream(new ByteArrayInputStream(data))) {
            Iterator<ImageReader> readers = ImageIO.getImageReadersByFormatName(format.name().toLowerCase());
            if (!readers.hasNext()) {
                throw new UploadRejectedException("Dieses Bildformat wird gerade nicht unterstützt.");
            }
            ImageReader reader = readers.next();
            try {
                reader.setInput(in, true, true); // seekForwardOnly, ignoreMetadata
                if (reader.getNumImages(false) > 1) {
                    throw new UploadRejectedException("Animierte oder mehrseitige Bilder sind nicht erlaubt.");
                }
                int w = reader.getWidth(0);
                int h = reader.getHeight(0);
                if (w <= 0 || h <= 0 || w > maxSidePx || h > maxSidePx || (long) w * h > maxPixels) {
                    throw new UploadRejectedException("Das Bild ist zu groß (max. " + maxSidePx + " × " + maxSidePx + " Pixel).");
                }
                BufferedImage img = reader.read(0);
                if (img == null) {
                    throw new UploadRejectedException("Das Bild konnte nicht gelesen werden.");
                }
                return img;
            } finally {
                reader.dispose();
            }
        } catch (UploadRejectedException e) {
            throw e;
        } catch (IOException | RuntimeException e) {
            // Keine Details des Parsers an den Client geben
            throw new UploadRejectedException("Das Bild ist beschädigt oder ungültig.", e);
        }
    }

    /** Zeichnet die Pixel in ein frisches Standard-Raster – verwirft exotische Farbmodelle/ICC-Daten. */
    private static BufferedImage toSafeRgb(BufferedImage src, Format target) {
        int type = target == Format.PNG ? BufferedImage.TYPE_INT_ARGB : BufferedImage.TYPE_INT_RGB;
        BufferedImage dst = new BufferedImage(src.getWidth(), src.getHeight(), type);
        Graphics2D g = dst.createGraphics();
        try {
            if (target == Format.JPEG) {
                g.setColor(java.awt.Color.WHITE); // transparente Bereiche weiß statt schwarz
                g.fillRect(0, 0, dst.getWidth(), dst.getHeight());
            }
            g.drawImage(src, 0, 0, null);
        } finally {
            g.dispose();
        }
        return dst;
    }

    private static byte[] encode(BufferedImage img, Format target) {
        ByteArrayOutputStream bos = new ByteArrayOutputStream();
        ImageWriter writer = ImageIO.getImageWritersByFormatName(target == Format.PNG ? "png" : "jpeg").next();
        try (ImageOutputStream out = ImageIO.createImageOutputStream(bos)) {
            writer.setOutput(out);
            ImageWriteParam param = writer.getDefaultWriteParam();
            if (target == Format.JPEG) {
                param.setCompressionMode(ImageWriteParam.MODE_EXPLICIT);
                param.setCompressionQuality(0.88f);
            }
            writer.write(null, new IIOImage(img, null, null), param); // null-Metadaten = keine Metadaten
        } catch (IOException e) {
            throw new UploadRejectedException("Das Bild konnte nicht verarbeitet werden.", e);
        } finally {
            writer.dispose();
        }
        return bos.toByteArray();
    }

    static String sha256(byte[] data) {
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(data));
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }
}
