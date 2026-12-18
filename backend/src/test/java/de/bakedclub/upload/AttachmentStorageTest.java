package de.bakedclub.upload;

import org.junit.jupiter.api.Test;

import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.attribute.PosixFilePermissions;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class AttachmentStorageTest {

    @Test
    void storesWithRandomNameAndOwnerOnlyPermissions() throws Exception {
        Path dir = Files.createTempDirectory("uploads");
        AttachmentStorage storage = new AttachmentStorage(dir);

        String key = storage.store(new byte[]{1, 2, 3}, ImageSanitizer.Format.JPEG);

        Path file = dir.resolve(key);
        assertThat(Files.exists(file)).isTrue();
        assertThat(key.endsWith(".jpg")).isTrue();
        assertThat(PosixFilePermissions.toString(Files.getPosixFilePermissions(file))).isEqualTo("rw-------");

        storage.delete(key);
        assertThat(Files.exists(file)).isFalse();
    }

    @Test
    void rejectsPathTraversalKeys() throws Exception {
        AttachmentStorage storage = new AttachmentStorage(Files.createTempDirectory("uploads"));
        assertThatThrownBy(() -> storage.delete("../../etc/passwd")).isInstanceOf(IllegalArgumentException.class);
        assertThatThrownBy(() -> storage.delete("evil.php")).isInstanceOf(IllegalArgumentException.class);
    }
}
