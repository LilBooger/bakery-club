package de.bakedclub.upload;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.file.FileAlreadyExistsException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardOpenOption;
import java.nio.file.attribute.PosixFilePermissions;
import java.util.UUID;

/**
 * Legt entschärfte Bilder außerhalb des Web-Roots ab.
 * <ul>
 *   <li>Dateiname = zufällige UUID + fest vorgegebene Endung (nie der Name des Clients)</li>
 *   <li>Pfad wird normalisiert und gegen das Basisverzeichnis geprüft (Path Traversal)</li>
 *   <li>Rechte 0600 (nur Besitzer), Verzeichnis 0700</li>
 *   <li>Für Verschlüsselung at rest: Volume verschlüsseln (LUKS / Cloud-Disk-Encryption)</li>
 * </ul>
 */
public final class AttachmentStorage {

    private final Path baseDir;

    public AttachmentStorage(Path baseDir) {
        this.baseDir = baseDir.toAbsolutePath().normalize();
        try {
            Files.createDirectories(this.baseDir);
            trySetPosix(this.baseDir, "rwx------");
        } catch (IOException e) {
            throw new UncheckedIOException("Upload-Verzeichnis nicht nutzbar: " + this.baseDir, e);
        }
    }

    /** @return relativer Speicherschlüssel, z. B. "7f3c….jpg" */
    public String store(byte[] sanitizedBytes, ImageSanitizer.Format format) {
        String key = UUID.randomUUID() + "." + format.extension;
        Path target = resolve(key);
        try {
            Files.write(target, sanitizedBytes, StandardOpenOption.CREATE_NEW, StandardOpenOption.WRITE);
            trySetPosix(target, "rw-------");
        } catch (FileAlreadyExistsException e) {
            throw new IllegalStateException("UUID-Kollision", e);
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
        return key;
    }

    public void delete(String key) {
        try {
            Files.deleteIfExists(resolve(key));
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }

    Path resolve(String key) {
        if (!key.matches("[0-9a-f\\-]{36}\\.(jpg|png)")) {
            throw new IllegalArgumentException("Ungültiger Speicherschlüssel");
        }
        Path p = baseDir.resolve(key).normalize();
        if (!p.startsWith(baseDir)) {
            throw new IllegalArgumentException("Pfad außerhalb des Upload-Verzeichnisses");
        }
        return p;
    }

    private static void trySetPosix(Path p, String perms) throws IOException {
        try {
            Files.setPosixFilePermissions(p, PosixFilePermissions.fromString(perms));
        } catch (UnsupportedOperationException ignored) {
            // Windows-Entwicklungsrechner: ACLs des Benutzerprofils greifen
        }
    }
}
