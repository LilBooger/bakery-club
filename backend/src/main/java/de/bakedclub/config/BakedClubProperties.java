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
        @DefaultValue("http://localhost:5173") List<String> allowedOrigins,
        @DefaultValue Checkout checkout,
        @DefaultValue Payment payment
) {
    /** Kasse für das feste Sortiment (Box → Bezahlen). */
    public record Checkout(
            /* Pauschale Liefergebühr in Cent – vor dem Start mit der Bäckerei abstimmen. */
            @DefaultValue("500") int deliveryFeeCents,
            /* Liefergebiet als PLZ-Präfixe, z. B. 414 = Neuss. Leer = keine Lieferung. */
            @DefaultValue("414") List<String> deliveryZipPrefixes,
            /* Unbezahlte Bestellungen verfallen nach dieser Zeit. */
            @DefaultValue("60") int pendingMinutes,
            /* Nicht abgeschlossene (unbezahlte/abgebrochene) Bestellungen werden danach gelöscht. */
            @DefaultValue("30") int unpaidRetentionDays
    ) {}

    /**
     * Zahlungsanbieter. provider = demo (nur Entwicklung, keine echte Zahlung) oder stripe.
     * Geheimnisse ausschließlich über Umgebungsvariablen setzen, nie ins Repo.
     */
    public record Payment(
            @DefaultValue("demo") String provider,
            @DefaultValue("") String stripeSecretKey,
            @DefaultValue("") String stripeWebhookSecret,
            @DefaultValue("https://api.stripe.com") String stripeApiBase,
            /* Basis-URL des Shops für die Rückleitung nach der Zahlung (ohne / am Ende). */
            @DefaultValue("http://localhost:5173") String returnOrigin
    ) {}

    public record Uploads(
            @DefaultValue("./data/uploads") Path dir,
            @DefaultValue("3") int maxFiles,
            @DefaultValue("5242880") long maxFileBytes,
            @DefaultValue("6000") int maxSidePx,
            @DefaultValue("16000000") long maxPixels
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
