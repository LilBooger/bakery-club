package de.bakedclub.payment;

import org.junit.jupiter.api.Test;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;

import static org.assertj.core.api.Assertions.assertThat;

class StripeSignatureTest {

    private static final String SECRET = "whsec_test_secret";
    private static final String PAYLOAD = "{\"id\":\"evt_1\",\"type\":\"checkout.session.completed\"}";
    private static final long NOW = 1_800_000_000L;
    private final Clock clock = Clock.fixed(Instant.ofEpochSecond(NOW), ZoneOffset.UTC);

    @Test
    void acceptsValidSignature() {
        String header = StripeSignature.sign(PAYLOAD, SECRET, NOW);
        assertThat(StripeSignature.isValid(PAYLOAD, header, SECRET, clock, 300)).isTrue();
    }

    @Test
    void acceptsAnyOfSeveralV1Signatures() {
        String good = StripeSignature.sign(PAYLOAD, SECRET, NOW);
        String header = "t=" + NOW + ",v1=" + "00".repeat(32) + "," + good.substring(good.indexOf("v1="));
        assertThat(StripeSignature.isValid(PAYLOAD, header, SECRET, clock, 300)).isTrue();
    }

    @Test
    void rejectsTamperedPayload() {
        String header = StripeSignature.sign(PAYLOAD, SECRET, NOW);
        assertThat(StripeSignature.isValid(PAYLOAD.replace("evt_1", "evt_2"), header, SECRET, clock, 300)).isFalse();
    }

    @Test
    void rejectsWrongSecret() {
        String header = StripeSignature.sign(PAYLOAD, "whsec_attacker", NOW);
        assertThat(StripeSignature.isValid(PAYLOAD, header, SECRET, clock, 300)).isFalse();
    }

    @Test
    void rejectsReplayOutsideTolerance() {
        String header = StripeSignature.sign(PAYLOAD, SECRET, NOW - 301);
        assertThat(StripeSignature.isValid(PAYLOAD, header, SECRET, clock, 300)).isFalse();
    }

    @Test
    void rejectsGarbageHeaders() {
        assertThat(StripeSignature.isValid(PAYLOAD, null, SECRET, clock, 300)).isFalse();
        assertThat(StripeSignature.isValid(PAYLOAD, "", SECRET, clock, 300)).isFalse();
        assertThat(StripeSignature.isValid(PAYLOAD, "t=abc,v1=zz", SECRET, clock, 300)).isFalse();
        assertThat(StripeSignature.isValid(PAYLOAD, "v1=" + "ab".repeat(32), SECRET, clock, 300)).isFalse();
        assertThat(StripeSignature.isValid(PAYLOAD, StripeSignature.sign(PAYLOAD, SECRET, NOW), "", clock, 300)).isFalse();
    }
}
