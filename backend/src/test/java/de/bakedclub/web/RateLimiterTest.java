package de.bakedclub.web;

import org.junit.jupiter.api.Test;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.concurrent.atomic.AtomicReference;

import static org.assertj.core.api.Assertions.assertThat;

class RateLimiterTest {

    @Test
    void limitsPerKeyAndRecoversAfterWindow() {
        AtomicReference<Instant> now = new AtomicReference<>(Instant.parse("2026-12-18T12:00:00Z"));
        Clock clock = new Clock() {
            public ZoneOffset getZone() { return ZoneOffset.UTC; }
            public Clock withZone(java.time.ZoneId z) { return this; }
            public Instant instant() { return now.get(); }
        };
        RateLimiter rl = new RateLimiter(2, Duration.ofMinutes(10).toMillis(), clock);

        assertThat(rl.tryAcquire("1.2.3.4")).isTrue();
        assertThat(rl.tryAcquire("1.2.3.4")).isTrue();
        assertThat(rl.tryAcquire("1.2.3.4")).isFalse();
        assertThat(rl.tryAcquire("5.6.7.8")).isTrue();

        now.set(now.get().plus(Duration.ofMinutes(11)));
        assertThat(rl.tryAcquire("1.2.3.4")).isTrue();

        now.set(now.get().plus(Duration.ofMinutes(11)));
        rl.purge();
        assertThat(rl.trackedKeys()).isZero();
    }
}
