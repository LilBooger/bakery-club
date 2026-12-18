package de.bakedclub.payment;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import de.bakedclub.config.BakedClubProperties;
import de.bakedclub.order.OrderService;
import de.bakedclub.order.ShopOrder;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RestController;

import java.io.IOException;
import java.time.Clock;

/**
 * Empfängt Zahlungsereignisse von Stripe. Einzige Stelle, die eine Bestellung als bezahlt markiert.
 * Ohne gültige Signatur passiert nichts (400). Der Rohtext wird vor jedem Parsen geprüft.
 */
@RestController
public class StripeWebhookController {

    private static final Logger log = LoggerFactory.getLogger(StripeWebhookController.class);
    /** Stripe-Events sind klein; alles darüber ist kein legitimer Aufruf. */
    private static final int MAX_PAYLOAD_CHARS = 256 * 1024;

    private final OrderService orders;
    private final ObjectMapper mapper;
    private final BakedClubProperties props;
    private final Clock clock;

    public StripeWebhookController(OrderService orders, ObjectMapper mapper, BakedClubProperties props, Clock clock) {
        this.orders = orders;
        this.mapper = mapper;
        this.props = props;
        this.clock = clock;
    }

    @PostMapping(path = "/api/payments/stripe/webhook", consumes = "application/json")
    public ResponseEntity<Void> handle(@RequestBody String payload,
                                       @RequestHeader(name = "Stripe-Signature", required = false) String signature) {
        String secret = props.payment().stripeWebhookSecret();
        if (payload.length() > MAX_PAYLOAD_CHARS
                || !StripeSignature.isValid(payload, signature, secret, clock, StripeSignature.DEFAULT_TOLERANCE_SECONDS)) {
            log.warn("Stripe-Webhook mit ungültiger Signatur abgewiesen");
            return ResponseEntity.badRequest().build();
        }
        JsonNode event;
        try {
            event = mapper.readTree(payload);
        } catch (IOException e) {
            return ResponseEntity.badRequest().build();
        }
        String type = event.path("type").asText("");
        JsonNode session = event.path("data").path("object");
        String sessionId = session.path("id").asText("");
        if (sessionId.isEmpty()) {
            return ResponseEntity.ok().build();
        }
        switch (type) {
            case "checkout.session.completed", "checkout.session.async_payment_succeeded" -> {
                // Bei verzögerten Zahlarten (z. B. SEPA) kommt „completed“ mit payment_status=unpaid –
                // dann erst bei async_payment_succeeded als bezahlt markieren.
                if ("paid".equals(session.path("payment_status").asText(""))) {
                    orders.confirmPaid(sessionId,
                            session.path("client_reference_id").asText(""),
                            session.path("amount_total").asLong(-1));
                }
            }
            case "checkout.session.async_payment_failed" -> orders.markUnpaid(sessionId, ShopOrder.Status.PAYMENT_FAILED);
            case "checkout.session.expired" -> orders.markUnpaid(sessionId, ShopOrder.Status.EXPIRED);
            default -> { /* andere Ereignisse ignorieren, aber mit 200 quittieren */ }
        }
        return ResponseEntity.ok().build();
    }
}
