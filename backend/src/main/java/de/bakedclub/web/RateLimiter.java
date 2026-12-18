package de.bakedclub.web;

import java.time.Clock;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Einfaches Sliding-Window-Limit pro Schlüssel (hier: Client-IP), nur im Arbeitsspeicher.
 * IP-Adressen werden nicht persistiert und verfallen mit dem Fenster (Datenminimierung).
 * Bei mehreren Instanzen durch Limit am Reverse Proxy oder Redis ersetzen.
 */
public final class RateLimiter {

    private final int maxRequests;
    private final long windowMillis;
    private final Clock clock;
    private final Map<String, Deque<Long>> hits = new ConcurrentHashMap<>();

    public RateLimiter(int maxRequests, long windowMillis, Clock clock) {
        this.maxRequests = maxRequests;
        this.windowMillis = windowMillis;
        this.clock = clock;
    }

    /** @return true, wenn die Anfrage erlaubt ist (und gezählt wurde) */
    public boolean tryAcquire(String key) {
        long now = clock.millis();
        Deque<Long> q = hits.computeIfAbsent(key, k -> new ArrayDeque<>());
        synchronized (q) {
            while (!q.isEmpty() && now - q.peekFirst() >= windowMillis) {
                q.pollFirst();
            }
            if (q.size() >= maxRequests) {
                return false;
            }
            q.addLast(now);
            return true;
        }
    }

    /** Entfernt leere Einträge; regelmäßig aufrufen, damit die Map nicht wächst. */
    public void purge() {
        long now = clock.millis();
        hits.entrySet().removeIf(e -> {
            Deque<Long> q = e.getValue();
            synchronized (q) {
                while (!q.isEmpty() && now - q.peekFirst() >= windowMillis) {
                    q.pollFirst();
                }
                return q.isEmpty();
            }
        });
    }

    int trackedKeys() {
        return hits.size();
    }
}
