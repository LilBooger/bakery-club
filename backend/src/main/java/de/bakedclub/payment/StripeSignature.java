package de.bakedclub.payment;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.time.Clock;
import java.util.ArrayList;
import java.util.HexFormat;
import java.util.List;

/**
 * Prüft den Header {@code Stripe-Signature} eines Webhooks (HMAC-SHA256 über "t.payload").
 * Schützt vor gefälschten „bezahlt“-Meldungen und – über die Zeittoleranz – vor Replay-Angriffen.
 *
 * @see <a href="https://docs.stripe.com/webhooks#verify-manually">Stripe: Signaturen manuell prüfen</a>
 */
public final class StripeSignature {

    public static final long DEFAULT_TOLERANCE_SECONDS = 300;

    private StripeSignature() {}

    public static boolean isValid(String payload, String header, String secret, Clock clock, long toleranceSeconds) {
        if (payload == null || header == null || secret == null || secret.isBlank() || header.length() > 2048) {
            return false;
        }
        long timestamp = -1;
        List<String> signatures = new ArrayList<>();
        for (String part : header.split(",")) {
            int eq = part.indexOf('=');
            if (eq <= 0) {
                continue;
            }
            String key = part.substring(0, eq).trim();
            String value = part.substring(eq + 1).trim();
            if (key.equals("t")) {
                try {
                    timestamp = Long.parseLong(value);
                } catch (NumberFormatException e) {
                    return false;
                }
            } else if (key.equals("v1")) {
                signatures.add(value);
            }
        }
        if (timestamp < 0 || signatures.isEmpty()) {
            return false;
        }
        long now = clock.instant().getEpochSecond();
        if (Math.abs(now - timestamp) > toleranceSeconds) {
            return false;
        }
        byte[] expected = hmac(secret, timestamp + "." + payload);
        for (String sig : signatures) {
            byte[] given;
            try {
                given = HexFormat.of().parseHex(sig);
            } catch (IllegalArgumentException e) {
                continue;
            }
            // Laufzeitkonstanter Vergleich gegen Timing-Angriffe
            if (MessageDigest.isEqual(expected, given)) {
                return true;
            }
        }
        return false;
    }

    /** Für Tests: erzeugt einen gültigen Header wie Stripe. */
    public static String sign(String payload, String secret, long timestamp) {
        return "t=" + timestamp + ",v1=" + HexFormat.of().formatHex(hmac(secret, timestamp + "." + payload));
    }

    private static byte[] hmac(String secret, String data) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            return mac.doFinal(data.getBytes(StandardCharsets.UTF_8));
        } catch (GeneralSecurityException e) {
            throw new IllegalStateException("HmacSHA256 nicht verfügbar", e);
        }
    }
}
