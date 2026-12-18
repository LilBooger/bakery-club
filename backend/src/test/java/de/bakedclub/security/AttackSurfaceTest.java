package de.bakedclub.security;

import com.fasterxml.jackson.databind.ObjectMapper;
import de.bakedclub.inquiry.InquiryRepository;
import de.bakedclub.order.ShopOrder;
import de.bakedclub.order.ShopOrderRepository;
import de.bakedclub.payment.StripeSignature;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Automatisierter Pentest der öffentlichen Schnittstellen (OWASP Top 10 / ASVS L1).
 * Jeder Test spielt einen konkreten Angriff durch und prüft, dass er ins Leere läuft.
 */
@SpringBootTest
@AutoConfigureMockMvc
@TestPropertySource(properties = {
        "spring.datasource.url=jdbc:h2:mem:attack;MODE=PostgreSQL;DATABASE_TO_LOWER=TRUE",
        "bakedclub.uploads.dir=${java.io.tmpdir}/bakedclub-attack-uploads",
        "bakedclub.rate-limit.requests=1000",
        "bakedclub.payment.provider=demo",
        "bakedclub.payment.stripe-webhook-secret=" + AttackSurfaceTest.WEBHOOK_SECRET
})
class AttackSurfaceTest {

    static final String WEBHOOK_SECRET = "whsec_attack_test";
    static final String ORIGIN = "http://localhost:5173";

    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;
    @Autowired InquiryRepository inquiries;
    @Autowired ShopOrderRepository orders;

    // ---------------------------------------------------------------- Hilfen

    private Map<String, Object> inquiry() {
        Map<String, Object> m = new HashMap<>();
        m.put("type", "INDIVIDUELLE_ANFRAGE");
        m.put("occasion", "GEBURTSTAG");
        m.put("productWish", "Motivtorte");
        m.put("servings", 12);
        m.put("desiredDate", LocalDate.now().plusDays(10).toString());
        m.put("fulfilment", "ABHOLUNG");
        m.put("budget", "");
        m.put("message", "Schwarze Herztorte mit Schleifen");
        m.put("name", "Mia Muster");
        m.put("email", "mia@example.de");
        m.put("phone", "");
        m.put("cart", List.of());
        m.put("privacyConsent", true);
        m.put("website", "");
        return m;
    }

    private ResultActions sendInquiry(Map<String, Object> body) throws Exception {
        var part = new MockMultipartFile("inquiry", "", MediaType.APPLICATION_JSON_VALUE, json.writeValueAsBytes(body));
        return mvc.perform(multipart("/api/inquiries").file(part).header("Origin", ORIGIN));
    }

    private Map<String, Object> order(Object... itemPairs) {
        List<Map<String, Object>> items = new ArrayList<>();
        for (int i = 0; i < itemPairs.length; i += 2) {
            items.add(new HashMap<>(Map.of("productId", itemPairs[i], "quantity", itemPairs[i + 1])));
        }
        Map<String, Object> m = new HashMap<>();
        m.put("items", items);
        m.put("fulfilment", "ABHOLUNG");
        m.put("desiredDate", LocalDate.now().plusDays(10).toString());
        m.put("name", "Mia Muster");
        m.put("email", "mia@example.de");
        m.put("phone", "+49 2131 123456");
        m.put("street", "");
        m.put("zip", "");
        m.put("city", "");
        m.put("note", "");
        m.put("acceptTerms", true);
        m.put("website", "");
        return m;
    }

    private ResultActions sendOrder(Map<String, Object> body) throws Exception {
        return mvc.perform(post("/api/orders").header("Origin", ORIGIN)
                .contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsBytes(body)));
    }

    private ShopOrder createDemoOrder() throws Exception {
        String res = sendOrder(order("melt-classic", 2, "fudge-classic", 1))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        String ref = json.readTree(res).get("reference").asText();
        return orders.findAll().stream().filter(o -> o.getReference().equals(ref)).findFirst().orElseThrow();
    }

    private ResultActions webhook(String payload, String signature) throws Exception {
        var req = post("/api/payments/stripe/webhook").contentType(MediaType.APPLICATION_JSON).content(payload);
        if (signature != null) {
            req.header("Stripe-Signature", signature);
        }
        return mvc.perform(req);
    }

    private static String paidEvent(ShopOrder o, long amount) {
        return """
            {"id":"evt_test","type":"checkout.session.completed","data":{"object":{
              "id":"%s","client_reference_id":"%s","payment_status":"paid","amount_total":%d}}}
            """.formatted(o.getPaymentSessionId(), o.getReference(), amount);
    }

    // ------------------------------------------------- Injection (A03:2021)

    @Test
    void xssInMessageIsStoredInertAndNeverReflected() throws Exception {
        String payload = "<script>alert(document.cookie)</script><img src=x onerror=alert(1)>";
        var m = inquiry();
        m.put("message", "Torte bitte! " + payload);
        long before = inquiries.count();
        String body = sendInquiry(m).andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        // Antwort enthält nur die Referenz – kein Echo der Eingabe
        assertThat(body).doesNotContain("script").doesNotContain("onerror");
        assertThat(inquiries.count()).isEqualTo(before + 1);
    }

    @Test
    void sqlInjectionInFreeTextIsHarmless() throws Exception {
        var m = inquiry();
        m.put("message", "x'); DROP TABLE inquiry; -- und ' OR '1'='1");
        long before = inquiries.count();
        sendInquiry(m).andExpect(status().isCreated());
        // Tabelle existiert weiter und hat genau einen Datensatz mehr (parametrisierte Queries)
        assertThat(inquiries.count()).isEqualTo(before + 1);
    }

    @ParameterizedTest
    @ValueSource(strings = {"<script>alert(1)</script>", "Robert'); DROP TABLE inquiry;--", "${jndi:ldap://evil/a}",
            "{{7*7}}", "Mia\r\nBcc: victim@example.de"})
    void injectionPayloadsInNameAreRejected(String name) throws Exception {
        var m = inquiry();
        m.put("name", name);
        sendInquiry(m).andExpect(status().isBadRequest());
    }

    @ParameterizedTest
    @ValueSource(strings = {"mia@example.de\r\nBcc: victim@example.de", "mia@example.de\nSubject: Spam",
            "\"><script>@x.de", "mia@example.de,victim@example.de"})
    void emailHeaderInjectionIsRejected(String email) throws Exception {
        var m = inquiry();
        m.put("email", email);
        sendInquiry(m).andExpect(status().isBadRequest());
    }

    @ParameterizedTest
    @ValueSource(strings = {"80€", "-5", "60-80", "1e5", "abc", "123456", "80;DROP"})
    void budgetAcceptsOnlyWholeNumbers(String budget) throws Exception {
        var m = inquiry();
        m.put("budget", budget);
        sendInquiry(m).andExpect(status().isBadRequest());
    }

    @Test
    void validBudgetIsAccepted() throws Exception {
        var m = inquiry();
        m.put("budget", "80");
        sendInquiry(m).andExpect(status().isCreated());
    }

    @ParameterizedTest
    @ValueSource(strings = {"Torte \u202Eetrot", "Torte\u0000mit NUL", "unsichtbar\u200Bdazwischen", "BOM\uFEFF"})
    void invisibleControlCharactersAreRejected(String message) throws Exception {
        var m = inquiry();
        m.put("message", message + " – genug Text für die Mindestlänge");
        sendInquiry(m).andExpect(status().isBadRequest());
    }

    @Test
    void overlongMessageIsRejected() throws Exception {
        var m = inquiry();
        m.put("message", "a".repeat(2200));
        sendInquiry(m).andExpect(status().isBadRequest());
    }

    @Test
    void productWishMustComeFromTheList() throws Exception {
        var m = inquiry();
        m.put("productWish", "<img src=x onerror=alert(1)>");
        sendInquiry(m).andExpect(status().isBadRequest());
    }

    @Test
    void malformedJsonGivesGenericError() throws Exception {
        var part = new MockMultipartFile("inquiry", "", MediaType.APPLICATION_JSON_VALUE,
                "{\"name\":".getBytes(StandardCharsets.UTF_8));
        mvc.perform(multipart("/api/inquiries").file(part).header("Origin", ORIGIN))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.detail").value("Die Anfrage ist unvollständig oder fehlerhaft."));
    }

    // -------------------------------------------------- Uploads (A04/A08)

    @Test
    void webpUploadIsRejected() throws Exception {
        byte[] webp = new byte[64];
        System.arraycopy("RIFF".getBytes(StandardCharsets.US_ASCII), 0, webp, 0, 4);
        System.arraycopy("WEBP".getBytes(StandardCharsets.US_ASCII), 0, webp, 8, 4);
        var part = new MockMultipartFile("inquiry", "", MediaType.APPLICATION_JSON_VALUE, json.writeValueAsBytes(inquiry()));
        var file = new MockMultipartFile("files", "torte.webp", "image/webp", webp);
        mvc.perform(multipart("/api/inquiries").file(part).file(file).header("Origin", ORIGIN))
                .andExpect(status().isUnprocessableEntity());
    }

    @Test
    void scriptDisguisedAsJpegIsRejected() throws Exception {
        var part = new MockMultipartFile("inquiry", "", MediaType.APPLICATION_JSON_VALUE, json.writeValueAsBytes(inquiry()));
        var file = new MockMultipartFile("files", "../../etc/passwd.jpg", "image/jpeg",
                "<?php system($_GET['c']); ?>".getBytes(StandardCharsets.UTF_8));
        mvc.perform(multipart("/api/inquiries").file(part).file(file).header("Origin", ORIGIN))
                .andExpect(status().isUnprocessableEntity());
    }

    // ------------------------------------- Geschäftslogik / Preise (A04)

    @Test
    void clientCannotSetPrices() throws Exception {
        var o = order("melt-classic", 2);
        // Angreifer schmuggelt eigene Preisfelder mit
        o.put("totalCents", 1);
        o.put("priceCents", 1);
        ((List<Map<String, Object>>) o.get("items")).get(0).put("priceCents", 1);
        String res = sendOrder(o).andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        String ref = json.readTree(res).get("reference").asText();
        ShopOrder saved = orders.findAll().stream().filter(x -> x.getReference().equals(ref)).findFirst().orElseThrow();
        assertThat(saved.getTotalCents()).isEqualTo(2 * 350);
    }

    @Test
    void individualCakesCannotBeBoughtDirectly() throws Exception {
        sendOrder(order("motivtorte", 1)).andExpect(status().isUnprocessableEntity());
    }

    @Test
    void unknownOrTraversalProductIdsAreRejected() throws Exception {
        sendOrder(order("gibt-es-nicht", 1)).andExpect(status().isUnprocessableEntity());
        sendOrder(order("../../etc/passwd", 1)).andExpect(status().isBadRequest());
    }

    @Test
    void quantitiesAreBounded() throws Exception {
        sendOrder(order("melt-classic", 0)).andExpect(status().isBadRequest());
        sendOrder(order("melt-classic", 51)).andExpect(status().isBadRequest());
        sendOrder(order("melt-classic", -3)).andExpect(status().isBadRequest());
        sendOrder(order("melt-classic", 1, "melt-classic", 1)).andExpect(status().isUnprocessableEntity());
    }

    @Test
    void deliveryNeedsAddressInsideDeliveryArea() throws Exception {
        var o = order("melt-classic", 2);
        o.put("fulfilment", "LIEFERUNG");
        sendOrder(o).andExpect(status().isUnprocessableEntity());
        o.put("street", "Hauptstraße 1");
        o.put("zip", "10115");
        o.put("city", "Berlin");
        sendOrder(o).andExpect(status().isUnprocessableEntity());
        o.put("zip", "41460");
        o.put("city", "Neuss");
        sendOrder(o).andExpect(status().isCreated());
    }

    @Test
    void orderNeedsAcceptedTermsAndValidPhone() throws Exception {
        var o = order("melt-classic", 1);
        o.put("acceptTerms", false);
        sendOrder(o).andExpect(status().isBadRequest());
        var p = order("melt-classic", 1);
        p.put("phone", "ruf mich an");
        sendOrder(p).andExpect(status().isBadRequest());
    }

    @Test
    void tooEarlyDateIsRejected() throws Exception {
        var o = order("melt-classic", 1);
        o.put("desiredDate", LocalDate.now().toString());
        sendOrder(o).andExpect(status().isUnprocessableEntity());
    }

    // ------------------------------------- Herkunft / CSRF-ähnlicher Missbrauch

    @Test
    void ordersFromForeignOriginsAreBlocked() throws Exception {
        mvc.perform(post("/api/orders").header("Origin", "https://evil.example")
                        .contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsBytes(order("melt-classic", 1))))
                .andExpect(status().isForbidden());
        mvc.perform(post("/api/orders")
                        .contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsBytes(order("melt-classic", 1))))
                .andExpect(status().isForbidden());
    }

    // ------------------------------------- Zahlung / Webhook (A08)

    @Test
    void unsignedOrForgedWebhooksCannotMarkOrdersPaid() throws Exception {
        ShopOrder o = createDemoOrder();
        String event = paidEvent(o, o.getTotalCents());
        webhook(event, null).andExpect(status().isBadRequest());
        webhook(event, StripeSignature.sign(event, "whsec_attacker", Instant.now().getEpochSecond()))
                .andExpect(status().isBadRequest());
        // Replay eines alten, echt signierten Events
        webhook(event, StripeSignature.sign(event, WEBHOOK_SECRET, Instant.now().getEpochSecond() - 3600))
                .andExpect(status().isBadRequest());
        assertThat(orders.findById(o.getId()).orElseThrow().getStatus()).isNotEqualTo(ShopOrder.Status.PAID);
    }

    @Test
    void signedWebhookWithWrongAmountIsIgnored() throws Exception {
        ShopOrder o = createDemoOrder();
        String event = paidEvent(o, 1);
        webhook(event, StripeSignature.sign(event, WEBHOOK_SECRET, Instant.now().getEpochSecond()))
                .andExpect(status().isOk());
        assertThat(orders.findById(o.getId()).orElseThrow().getStatus()).isNotEqualTo(ShopOrder.Status.PAID);
    }

    @Test
    void validWebhookMarksPaidExactlyOnce() throws Exception {
        ShopOrder o = createDemoOrder();
        String event = paidEvent(o, o.getTotalCents());
        String sig = StripeSignature.sign(event, WEBHOOK_SECRET, Instant.now().getEpochSecond());
        webhook(event, sig).andExpect(status().isOk());
        var paid = orders.findById(o.getId()).orElseThrow();
        assertThat(paid.getStatus()).isEqualTo(ShopOrder.Status.PAID);
        // Wiederholte Zustellung ändert nichts
        webhook(event, sig).andExpect(status().isOk());
        assertThat(orders.findById(o.getId()).orElseThrow().getStatus()).isEqualTo(ShopOrder.Status.PAID);
    }

    // ------------------------------------- Konfiguration / Angriffsfläche (A05)

    @Test
    void internalEndpointsAreNotExposed() throws Exception {
        for (String path : List.of("/actuator/env", "/actuator/heapdump", "/actuator/beans", "/api/inquiries/1", "/h2-console")) {
            int s = mvc.perform(get(path)).andReturn().getResponse().getStatus();
            assertThat(s).as(path).isIn(401, 403, 404, 405);
        }
    }

    @Test
    void unexpectedMethodsAreDenied() throws Exception {
        int s = mvc.perform(put("/api/orders").header("Origin", ORIGIN)
                .contentType(MediaType.APPLICATION_JSON).content("{}")).andReturn().getResponse().getStatus();
        assertThat(s).isIn(403, 405);
    }

    @Test
    void securityHeadersArePresent() throws Exception {
        var res = mvc.perform(get("/api/products")).andReturn().getResponse();
        assertThat(res.getHeader("Content-Security-Policy")).contains("default-src 'self'").contains("frame-ancestors 'none'");
        assertThat(res.getHeader("X-Content-Type-Options")).isEqualTo("nosniff");
        assertThat(res.getHeader("X-Frame-Options")).isEqualTo("DENY");
        assertThat(res.getHeader("Referrer-Policy")).isNotBlank();
    }
}
