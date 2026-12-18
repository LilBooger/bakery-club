package de.bakedclub.web;

import de.bakedclub.config.BakedClubProperties;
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
 * Herkunftsprüfung für POST /api/inquiries (übernommen aus dem ZIP-Entwurf „RequestGuard“).
 *
 * <p>CSRF-Tokens sind abgeschaltet und CORS schützt einfache {@code multipart/form-data}-POSTs nicht:
 * Eine fremde Seite könnte sonst Formulare im Namen von Besuchern absenden. Browser senden bei
 * POST-Requests immer einen {@code Origin}-Header – fehlt er oder passt er nicht, wird abgelehnt,
 * noch bevor der Multipart-Body gelesen wird.
 *
 * <p>Erlaubt sind die konfigurierten {@code bakedclub.allowed-origins} sowie die eigene Origin
 * (gleiches Schema, gleicher Host und Port – hinter dem Proxy über forward-headers ermittelt).
 */
@Component
@Order(Ordered.HIGHEST_PRECEDENCE + 5)
public class OriginCheckFilter extends OncePerRequestFilter {

    /** Formular-Endpunkte des Shops. Der Stripe-Webhook ist bewusst ausgenommen (Server-zu-Server, signiert). */
    static final Set<String> PROTECTED = Set.of("/api/inquiries", "/api/orders");

    private final Set<String> allowed;

    public OriginCheckFilter(BakedClubProperties props) {
        this.allowed = Set.copyOf(props.allowedOrigins().stream().map(OriginCheckFilter::normalize).toList());
    }

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        return !("POST".equals(request.getMethod()) && PROTECTED.contains(request.getRequestURI()));
    }

    @Override
    protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res, FilterChain chain)
            throws ServletException, IOException {
        String origin = req.getHeader("Origin");
        if (origin != null && (allowed.contains(normalize(origin)) || normalize(origin).equals(ownOrigin(req)))) {
            chain.doFilter(req, res);
            return;
        }
        res.setStatus(HttpStatus.FORBIDDEN.value());
        res.setContentType(MediaType.APPLICATION_PROBLEM_JSON_VALUE);
        res.setCharacterEncoding("UTF-8");
        res.getWriter().write("{\"status\":403,\"title\":\"Forbidden\","
                + "\"detail\":\"Die Anfrage kam nicht von unserer Website. Bitte nutze das Formular auf bakedclub.\"}");
    }

    static String ownOrigin(HttpServletRequest req) {
        String scheme = req.getScheme();
        int port = req.getServerPort();
        boolean defaultPort = ("http".equals(scheme) && port == 80) || ("https".equals(scheme) && port == 443);
        return normalize(scheme + "://" + req.getServerName() + (defaultPort ? "" : ":" + port));
    }

    static String normalize(String origin) {
        String o = origin.trim().toLowerCase(java.util.Locale.ROOT);
        return o.endsWith("/") ? o.substring(0, o.length() - 1) : o;
    }
}
