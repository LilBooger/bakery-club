package de.bakedclub.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.bind.DefaultValue;

import java.nio.file.Path;
import java.time.Duration;
import java.util.List;

@ConfigurationProperties("bakedclub")
public record BakedClubProperties(
        @DefaultValue Uploads uploads,
        @DefaultValue RateLimit rateLimit,
        @DefaultValue ClamAv clamav,
        @DefaultValue Notification notification,
        @DefaultValue("90") int retentionDays,
        @DefaultValue("3") int leadTimeDays,
        @DefaultValue("http://localhost:5173") List<String> allowedOrigins
) {
    public record Uploads(
            @DefaultValue("./data/uploads") Path dir,
            @DefaultValue("3") int maxFiles,
            @DefaultValue("5242880") long maxFileBytes,
            @DefaultValue("6000") int maxSidePx,
            @DefaultValue("36000000") long maxPixels
    ) {}

    public record RateLimit(
            @DefaultValue("5") int requests,
            @DefaultValue("10m") Duration window
    ) {}

    public record ClamAv(
            /* In Produktion MUSS das true sein (siehe application-prod.yml). */
            @DefaultValue("false") boolean enabled,
            @DefaultValue("localhost") String host,
            @DefaultValue("3310") int port,
            @DefaultValue("10000") int timeoutMs
    ) {}

    public record Notification(
            @DefaultValue("false") boolean enabled,
            @DefaultValue("") String to,
            @DefaultValue("") String from
    ) {}
}
