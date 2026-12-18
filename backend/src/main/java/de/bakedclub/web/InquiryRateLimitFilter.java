package de.bakedclub.web;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Set;

/**
 * Begrenzt POST /api/inquiries pro Client-IP, noch BEVOR der Multipart-Body
 * gelesen wird – spart Ressourcen bei Flooding.
 *
 * Hinter einem Reverse Proxy {@code server.forward-headers-strategy=native} setzen, damit
 * getRemoteAddr() die echte IP liefert (X-Forwarded-For nur vom vertrauten Proxy).
 */
@Component
@Order(Ordered.HIGHEST_PRECEDENCE + 10)
public class InquiryRateLimitFilter extends OncePerRequestFilter {

    /** Formular-Endpunkte des Shops. Der Stripe-Webhook ist bewusst ausgenommen (Server-zu-Server, signiert). */
    static final Set<String> PROTECTED = Set.of("/api/inquiries", "/api/orders");

    private final RateLimiter rateLimiter;

    public InquiryRateLimitFilter(RateLimiter rateLimiter) {
        this.rateLimiter = rateLimiter;
    }

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        return !("POST".equals(request.getMethod()) && PROTECTED.contains(request.getRequestURI()));
    }

    @Override
    protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res, FilterChain chain)
            throws ServletException, IOException {
        if (rateLimiter.tryAcquire(req.getRemoteAddr())) {
            chain.doFilter(req, res);
            return;
        }
        res.setStatus(HttpStatus.TOO_MANY_REQUESTS.value());
        res.setHeader("Retry-After", "600");
        res.setContentType(MediaType.APPLICATION_PROBLEM_JSON_VALUE);
        res.setCharacterEncoding("UTF-8");
        res.getWriter().write("{\"status\":429,\"title\":\"Too Many Requests\","
                + "\"detail\":\"Zu viele Anfragen in kurzer Zeit. Bitte versuche es später erneut.\"}");
    }
}
