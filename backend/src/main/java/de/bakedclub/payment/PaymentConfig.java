package de.bakedclub.payment;

import de.bakedclub.config.BakedClubProperties;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.env.Environment;
import org.springframework.core.env.Profiles;
import org.springframework.web.client.RestClient;

import java.time.Clock;

@Configuration
public class PaymentConfig {

    private static final Logger log = LoggerFactory.getLogger(PaymentConfig.class);

    @Bean
    PaymentGateway paymentGateway(BakedClubProperties props, RestClient.Builder builder, Clock clock, Environment env) {
        var p = props.payment();
        boolean prod = env.acceptsProfiles(Profiles.of("prod"));
        if ("stripe".equalsIgnoreCase(p.provider())) {
            if (p.stripeSecretKey().isBlank() || p.stripeWebhookSecret().isBlank()) {
                throw new IllegalStateException("Stripe ist gewählt, aber STRIPE_SECRET_KEY oder STRIPE_WEBHOOK_SECRET fehlt.");
            }
            if (!p.stripeSecretKey().startsWith("sk_") && !p.stripeSecretKey().startsWith("rk_")) {
                throw new IllegalStateException("STRIPE_SECRET_KEY hat ein unerwartetes Format (erwartet sk_… oder rk_…).");
            }
            if (prod && !p.returnOrigin().startsWith("https://")) {
                throw new IllegalStateException("In Produktion muss PUBLIC_ORIGIN mit https:// beginnen.");
            }
            log.info("Zahlungen über Stripe ({}).", p.stripeSecretKey().startsWith("sk_live_") ? "LIVE" : "Testmodus");
            return new StripePaymentGateway(builder, p.stripeApiBase(), p.stripeSecretKey(), p.returnOrigin(), clock);
        }
        if (prod) {
            // Fail closed: niemals Bestellungen ohne echte Zahlung in Produktion annehmen
            throw new IllegalStateException("In Produktion ist nur bakedclub.payment.provider=stripe erlaubt.");
        }
        log.warn("Zahlungen im DEMO-Modus – es wird nichts abgebucht. Nur für die Entwicklung.");
        return new DemoPaymentGateway(p.returnOrigin());
    }
}
