package de.bakedclub.config;

import de.bakedclub.upload.AttachmentStorage;
import de.bakedclub.upload.ClamAvScanner;
import de.bakedclub.upload.ImageSanitizer;
import de.bakedclub.upload.MalwareScanner;
import de.bakedclub.web.RateLimiter;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.Clock;
import java.time.ZoneId;

@Configuration
public class UploadConfig {

    private static final Logger log = LoggerFactory.getLogger(UploadConfig.class);

    @Bean
    Clock clock() {
        return Clock.system(ZoneId.of("Europe/Berlin"));
    }

    @Bean
    ImageSanitizer imageSanitizer(BakedClubProperties p) {
        var u = p.uploads();
        return new ImageSanitizer(u.maxFileBytes(), u.maxSidePx(), u.maxPixels());
    }

    @Bean
    MalwareScanner malwareScanner(BakedClubProperties p) {
        var c = p.clamav();
        if (!c.enabled()) {
            log.warn("ClamAV-Scan ist DEAKTIVIERT – nur für lokale Entwicklung zulässig.");
            return MalwareScanner.DISABLED;
        }
        return new ClamAvScanner(c.host(), c.port(), c.timeoutMs());
    }

    @Bean
    AttachmentStorage attachmentStorage(BakedClubProperties p) {
        return new AttachmentStorage(p.uploads().dir());
    }

    @Bean
    RateLimiter inquiryRateLimiter(BakedClubProperties p, Clock clock) {
        return new RateLimiter(p.rateLimit().requests(), p.rateLimit().window().toMillis(), clock);
    }
}
