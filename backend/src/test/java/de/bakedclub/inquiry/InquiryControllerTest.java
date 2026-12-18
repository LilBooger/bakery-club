package de.bakedclub.inquiry;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockMultipartHttpServletRequestBuilder;

import java.time.LocalDate;

import static org.hamcrest.Matchers.startsWith;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@TestPropertySource(properties = {
        "spring.datasource.url=jdbc:h2:mem:test;MODE=PostgreSQL;DATABASE_TO_LOWER=TRUE",
        "bakedclub.uploads.dir=${java.io.tmpdir}/bakedclub-test-uploads",
        "bakedclub.rate-limit.requests=100"
})
class InquiryControllerTest {

    @Autowired MockMvc mvc;

    private static final String ORIGIN = "http://localhost:5173";

    /** header() liefert den allgemeinen Builder zurück – daher Header setzen und den Multipart-Builder behalten. */
    private static MockMultipartHttpServletRequestBuilder withOrigin(MockMultipartHttpServletRequestBuilder b) {
        b.header("Origin", ORIGIN);
        return b;
    }

    private static String json(String extra) {
        String date = LocalDate.now().plusDays(10).toString();
        return """
            {"type":"INDIVIDUELLE_ANFRAGE","occasion":"GEBURTSTAG","productWish":"Motivtorte",
             "servings":12,"desiredDate":"%s","fulfilment":"ABHOLUNG","budget":"",
             "message":"Schwarze Herztorte mit Schleifen","name":"Test","email":"test@example.de",
             "phone":"","cart":[{"productId":"melt-classic","quantity":2}],"privacyConsent":true%s}
            """.formatted(date, extra);
    }

    private static MockMultipartFile part(String body) {
        return new MockMultipartFile("inquiry", "", MediaType.APPLICATION_JSON_VALUE, body.getBytes());
    }

    @Test
    void productsAreServedWithSecurityHeaders() throws Exception {
        mvc.perform(get("/api/products"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.products[0].id").exists())
                .andExpect(header().string("X-Content-Type-Options", "nosniff"))
                .andExpect(header().string("Content-Security-Policy", startsWith("default-src 'self'")));
    }

    @Test
    void acceptsValidInquiry() throws Exception {
        mvc.perform(withOrigin(multipart("/api/inquiries")).file(part(json(",\"website\":\"\""))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.reference", startsWith("BC-")));
    }

    @Test
    void rejectsFakeImage() throws Exception {
        var fake = new MockMultipartFile("files", "torte.jpg", "image/jpeg", "<script>alert(1)</script>".getBytes());
        mvc.perform(withOrigin(multipart("/api/inquiries")).file(part(json(""))).file(fake))
                .andExpect(status().isUnprocessableEntity());
    }

    @Test
    void rejectsMissingConsent() throws Exception {
        mvc.perform(withOrigin(multipart("/api/inquiries")).file(part(json("").replace("\"privacyConsent\":true", "\"privacyConsent\":false"))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors[0]").value("Bitte bestätige die Datenschutzhinweise."));
    }

    @Test
    void honeypotIsSilentlyDropped() throws Exception {
        mvc.perform(withOrigin(multipart("/api/inquiries")).file(part(json(",\"website\":\"http://spam\""))))
                .andExpect(status().isAccepted());
    }

    @Test
    void adminAndUnknownApiPathsAreDenied() throws Exception {
        mvc.perform(get("/actuator/env")).andExpect(status().isForbidden());
    }

    @Test
    void rejectsForeignOrigin() throws Exception {
        mvc.perform(multipart("/api/inquiries").file(part(json(""))).header("Origin", "https://evil.example"))
                .andExpect(status().isForbidden());
    }

    @Test
    void rejectsMissingOrigin() throws Exception {
        mvc.perform(multipart("/api/inquiries").file(part(json(""))))
                .andExpect(status().isForbidden());
    }

    @Test
    void acceptsSameOrigin() throws Exception {
        // MockMvc-Standard: http://localhost:80 → eigene Origin „http://localhost“
        mvc.perform(multipart("/api/inquiries").file(part(json(",\"website\":\"\""))).header("Origin", "http://localhost"))
                .andExpect(status().isCreated());
    }
}
