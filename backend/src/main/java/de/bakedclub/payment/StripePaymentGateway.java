package de.bakedclub.payment;

import de.bakedclub.inquiry.InquiryRequest.Fulfilment;
import de.bakedclub.order.ShopOrder;
import org.springframework.http.MediaType;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

import java.time.Clock;
import java.time.Duration;
import java.util.Map;

/**
 * Stripe Checkout (gehostete Bezahlseite) über die REST-API – ohne zusätzliche Bibliothek.
 *
 * <p>Sicherheit: Kartendaten werden ausschließlich auf checkout.stripe.com eingegeben
 * (PCI DSS SAQ A). Beträge stammen nur aus unserer Bestellung, nie vom Client.
 * Den Zahlungseingang bestätigt allein der signierte Webhook ({@link StripeWebhookController}),
 * nicht die Rückleitung im Browser.
 *
 * @see <a href="https://docs.stripe.com/api/checkout/sessions/create">Stripe: Create a Checkout Session</a>
 */
public class StripePaymentGateway implements PaymentGateway {

    /** Stripe verlangt mindestens 30 Minuten bis zum Ablauf einer Session. */
    private static final Duration SESSION_LIFETIME = Duration.ofMinutes(31);

    private final RestClient http;
    private final String returnOrigin;
    private final Clock clock;

    public StripePaymentGateway(RestClient.Builder builder, String apiBase, String secretKey, String returnOrigin, Clock clock) {
        this.http = builder
                .baseUrl(apiBase)
                .defaultHeader("Authorization", "Bearer " + secretKey)
                .build();
        this.returnOrigin = returnOrigin;
        this.clock = clock;
    }

    @Override
    public String provider() {
        return "stripe";
    }

    @Override
    public CheckoutSession createCheckout(ShopOrder order) {
        MultiValueMap<String, String> form = new LinkedMultiValueMap<>();
        form.add("mode", "payment");
        form.add("locale", "de");
        form.add("currency", "eur");
        form.add("customer_email", order.getEmail());
        form.add("client_reference_id", order.getReference());
        form.add("metadata[order_ref]", order.getReference());
        form.add("payment_intent_data[metadata][order_ref]", order.getReference());
        form.add("success_url", returnOrigin + "/#/bestellung/danke?ref=" + order.getReference());
        form.add("cancel_url", returnOrigin + "/#/kasse?abgebrochen=1");
        form.add("expires_at", String.valueOf(clock.instant().plus(SESSION_LIFETIME).getEpochSecond()));

        int i = 0;
        for (ShopOrder.Line line : order.getLines()) {
            addLine(form, i++, line.productName(), line.unitPriceCents(), line.quantity());
        }
        if (order.getDeliveryCents() > 0 && order.getFulfilment() == Fulfilment.LIEFERUNG) {
            addLine(form, i, "Lieferung", order.getDeliveryCents(), 1);
        }

        try {
            @SuppressWarnings("unchecked")
            Map<String, Object> res = http.post()
                    .uri("/v1/checkout/sessions")
                    // Gleiche Bestellung -> gleiche Session, auch bei Netzwerk-Wiederholung
                    .header("Idempotency-Key", "order-" + order.getId())
                    .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                    .body(form)
                    .retrieve()
                    .body(Map.class);
            if (res == null || !(res.get("id") instanceof String id) || !(res.get("url") instanceof String url)
                    || !url.startsWith("https://checkout.stripe.com/")) {
                throw new PaymentUnavailableException("Unerwartete Antwort von Stripe.", null);
            }
            return new CheckoutSession(id, url);
        } catch (RestClientException e) {
            // Keine Details (Schlüssel, Antworttext) an den Client geben
            throw new PaymentUnavailableException("Stripe ist gerade nicht erreichbar.", e);
        }
    }

    private static void addLine(MultiValueMap<String, String> form, int i, String name, int unitCents, int qty) {
        String p = "line_items[" + i + "]";
        form.add(p + "[quantity]", String.valueOf(qty));
        form.add(p + "[price_data][currency]", "eur");
        form.add(p + "[price_data][unit_amount]", String.valueOf(unitCents));
        form.add(p + "[price_data][product_data][name]", name);
    }
}
