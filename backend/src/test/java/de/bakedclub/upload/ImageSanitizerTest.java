package de.bakedclub.upload;

import org.junit.jupiter.api.Test;

import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.nio.charset.StandardCharsets;
import java.util.zip.CRC32;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class ImageSanitizerTest {

    private final ImageSanitizer sanitizer = new ImageSanitizer(5 * 1024 * 1024, 6000, 36_000_000L);

    static byte[] image(String format, int w, int h, int type) throws Exception {
        BufferedImage img = new BufferedImage(w, h, type);
        for (int y = 0; y < h; y++) for (int x = 0; x < w; x++) img.setRGB(x, y, 0xFF000000 | (x * 3 << 16) | (y * 2 << 8) | 90);
        ByteArrayOutputStream bos = new ByteArrayOutputStream();
        ImageIO.write(img, format, bos);
        return bos.toByteArray();
    }

    /** Fügt einen tEXt-Chunk (z. B. „GPS…“) direkt nach IHDR ein. */
    static byte[] withPngTextChunk(byte[] png, String text) throws Exception {
        byte[] payload = text.getBytes(StandardCharsets.ISO_8859_1);
        ByteArrayOutputStream chunk = new ByteArrayOutputStream();
        byte[] type = "tEXt".getBytes(StandardCharsets.US_ASCII);
        chunk.write(new byte[]{0, 0, (byte) (payload.length >> 8), (byte) payload.length});
        chunk.write(type);
        chunk.write(payload);
        CRC32 crc = new CRC32();
        crc.update(type);
        crc.update(payload);
        long c = crc.getValue();
        chunk.write(new byte[]{(byte) (c >> 24), (byte) (c >> 16), (byte) (c >> 8), (byte) c});
        int ihdrEnd = 8 + 4 + 4 + 13 + 4;
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        out.write(png, 0, ihdrEnd);
        out.write(chunk.toByteArray());
        out.write(png, ihdrEnd, png.length - ihdrEnd);
        return out.toByteArray();
    }

    @Test
    void rejectsTextFileWithImageExtension() {
        byte[] fake = "<?php system($_GET['c']); ?>".getBytes(StandardCharsets.UTF_8);
        assertThatThrownBy(() -> sanitizer.sanitize(fake))
                .isInstanceOf(UploadRejectedException.class)
                .hasMessageContaining("Nur JPG");
    }

    @Test
    void rejectsEmptyAndOversizedFiles() {
        assertThatThrownBy(() -> sanitizer.sanitize(new byte[0])).isInstanceOf(UploadRejectedException.class);
        ImageSanitizer tiny = new ImageSanitizer(100, 6000, 36_000_000L);
        assertThatThrownBy(() -> tiny.sanitize(new byte[101])).hasMessageContaining("zu groß");
    }

    @Test
    void rejectsTruncatedImage() throws Exception {
        byte[] png = image("png", 50, 50, BufferedImage.TYPE_INT_RGB);
        byte[] broken = java.util.Arrays.copyOf(png, 40);
        assertThatThrownBy(() -> sanitizer.sanitize(broken)).isInstanceOf(UploadRejectedException.class);
    }

    @Test
    void rejectsPixelFloodBeforeDecoding() throws Exception {
        ImageSanitizer strict = new ImageSanitizer(5 * 1024 * 1024, 100, 10_000L);
        byte[] big = image("png", 200, 50, BufferedImage.TYPE_INT_RGB);
        assertThatThrownBy(() -> strict.sanitize(big)).hasMessageContaining("zu groß");
    }

    @Test
    void stripsMetadataFromPng() throws Exception {
        byte[] png = withPngTextChunk(image("png", 40, 30, BufferedImage.TYPE_INT_RGB), "GPS\0 51.2N 6.7E secret");
        assertThat(new String(png, StandardCharsets.ISO_8859_1)).contains("secret");

        ImageSanitizer.Result r = sanitizer.sanitize(png);

        assertThat(new String(r.bytes(), StandardCharsets.ISO_8859_1)).doesNotContain("secret");
        assertThat(r.storedFormat()).isEqualTo(ImageSanitizer.Format.JPEG);
        assertThat(r.width()).isEqualTo(40);
        assertThat(ImageIO.read(new ByteArrayInputStream(r.bytes()))).isNotNull();
    }

    @Test
    void neutralisesPolyglotWithAppendedPayload() throws Exception {
        byte[] jpg = image("jpeg", 32, 32, BufferedImage.TYPE_INT_RGB);
        byte[] payload = "<html><script>alert(1)</script></html>".getBytes(StandardCharsets.UTF_8);
        byte[] polyglot = new byte[jpg.length + payload.length];
        System.arraycopy(jpg, 0, polyglot, 0, jpg.length);
        System.arraycopy(payload, 0, polyglot, jpg.length, payload.length);

        ImageSanitizer.Result r = sanitizer.sanitize(polyglot);

        assertThat(new String(r.bytes(), StandardCharsets.ISO_8859_1)).doesNotContain("<script>");
    }

    @Test
    void keepsTransparencyAsPng() throws Exception {
        ImageSanitizer.Result r = sanitizer.sanitize(image("png", 20, 20, BufferedImage.TYPE_INT_ARGB));
        assertThat(r.storedFormat()).isEqualTo(ImageSanitizer.Format.PNG);
    }
}
