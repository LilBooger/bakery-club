package de.bakedclub.order;

import de.bakedclub.catalog.Catalog;
import de.bakedclub.catalog.CatalogService;
import de.bakedclub.config.BakedClubProperties;
import de.bakedclub.inquiry.InquiryRequest.Fulfilment;
import de.bakedclub.notify.NotificationService;
import de.bakedclub.payment.PaymentGateway;
import de.bakedclub.web.validation.InputRules;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;

import java.security.SecureRandom;
import java.time.Clock;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;

@Service
public class OrderService {

    private static final Logger log = LoggerFactory.getLogger(OrderService.class);
    private static final char[] REF_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789".toCharArray();
    /** Obergrenze je Bestellung – schützt vor Fehleingaben und Missbrauch. */
    static final int MAX_TOTAL_CENTS = 100_000;

    private final ShopOrderRepository repository;
    private final CatalogService catalogService;
    private final PaymentGateway payments;
    private final NotificationService notifications;
    private final BakedClubProperties props;
    private final TransactionTemplate tx;
    private final Clock clock;
    private final SecureRandom random = new SecureRandom();

    public OrderService(ShopOrderRepository repository, CatalogService catalogService, PaymentGateway payments,
                        NotificationService notifications, BakedClubProperties props, TransactionTemplate tx, Clock clock) {
        this.repository = repository;
        this.catalogService = catalogService;
        this.payments = payments;
        this.notifications = notifications;
        this.props = props;
        this.tx = tx;
        this.clock = clock;
    }

    public record Created(String reference, String checkoutUrl) {}

    public Created create(OrderRequest req) {
        LocalDate earliest = LocalDate.now(clock).plusDays(props.leadTimeDays());
        if (req.desiredDate().isBefore(earliest)) {
            throw new OrderRejectedException("Der Termin muss mindestens " + props.leadTimeDays() + " Tage in der Zukunft liegen.");
        }
        if (req.desiredDate().isAfter(LocalDate.now(clock).plusDays(180))) {
            throw new OrderRejectedException("Bestellungen sind höchstens 6 Monate im Voraus möglich.");
        }
        int deliveryCents = 0;
        if (req.fulfilment() == Fulfilment.LIEFERUNG) {
            checkDeliveryAddress(req);
            deliveryCents = props.checkout().deliveryFeeCents();
        }
        List<ShopOrder.Line> lines = priceItems(req.items());

        ShopOrder order = new ShopOrder(UUID.randomUUID(), newReference(), clock.instant(), req, lines,
                deliveryCents, payments.provider());
        if (order.getTotalCents() <= 0 || order.getTotalCents() > MAX_TOTAL_CENTS) {
            throw new OrderRejectedException("Für so große Bestellungen schreib uns bitte über das Anfrageformular.");
        }
        tx.executeWithoutResult(s -> repository.save(order));

        // Session erst nach dem Speichern anlegen: Webhook kann die Bestellung dann sicher finden
        PaymentGateway.CheckoutSession session = payments.createCheckout(order);
        tx.executeWithoutResult(s -> {
            ShopOrder o = repository.findById(order.getId()).orElseThrow();
            o.attachPaymentSession(session.id());
            if ("demo".equals(payments.provider())) {
                o.markDemo();
            }
        });
        log.info("Bestellung {} angelegt ({} Position(en), {} Cent, {})",
                order.getReference(), lines.size(), order.getTotalCents(), payments.provider());
        return new Created(order.getReference(), session.url());
    }

    /** Vom signierten Webhook aufgerufen. Idempotent, prüft Betrag gegen die Bestellung. */
    public void confirmPaid(String sessionId, String reference, long amountTotal) {
        tx.executeWithoutResult(s -> repository.findByPaymentSessionId(sessionId).ifPresentOrElse(o -> {
            if (!o.getReference().equals(reference) || o.getTotalCents() != amountTotal) {
                log.error("Zahlung passt nicht zur Bestellung {} (Session {}) – nicht als bezahlt markiert", o.getReference(), sessionId);
                return;
            }
            if (o.markPaid(clock.instant())) {
                log.info("Bestellung {} bezahlt", o.getReference());
                notifications.newOrder(o);
            }
        }, () -> log.warn("Zahlung zu unbekannter Session {}", sessionId)));
    }

    public void markUnpaid(String sessionId, ShopOrder.Status status) {
        tx.executeWithoutResult(s -> repository.findByPaymentSessionId(sessionId).ifPresent(o -> {
            if (o.markUnpaid(status)) {
                log.info("Bestellung {} -> {}", o.getReference(), status);
            }
        }));
    }

    private void checkDeliveryAddress(OrderRequest req) {
        String street = InputRules.normalizeOrNull(req.street());
        String zip = InputRules.normalizeOrNull(req.zip());
        String city = InputRules.normalizeOrNull(req.city());
        if (street == null || zip == null || city == null) {
            throw new OrderRejectedException("Für die Lieferung brauchen wir Straße, PLZ und Ort.");
        }
        List<String> prefixes = props.checkout().deliveryZipPrefixes();
        if (prefixes.isEmpty() || prefixes.stream().noneMatch(zip::startsWith)) {
            throw new OrderRejectedException("An diese Postleitzahl liefern wir leider nicht. Wähle bitte Abholung.");
        }
    }

    /** Preise kommen ausschließlich aus dem Katalog – nie vom Client. */
    private List<ShopOrder.Line> priceItems(List<OrderRequest.Item> items) {
        Catalog catalog = catalogService.catalog();
        Set<String> seen = new HashSet<>();
        List<ShopOrder.Line> lines = new ArrayList<>();
        for (OrderRequest.Item item : items) {
            if (!seen.add(item.productId())) {
                throw new OrderRejectedException("Ein Produkt ist doppelt in der Box. Bitte lade die Seite neu.");
            }
            Catalog.Product p = catalog.find(item.productId())
                    .orElseThrow(() -> new OrderRejectedException("Ein Produkt in deiner Box gibt es nicht mehr. Bitte lade die Seite neu."));
            if (!p.orderable() || p.fromPrice()) {
                throw new OrderRejectedException(p.name() + " gibt es nur auf individuelle Anfrage.");
            }
            lines.add(new ShopOrder.Line(p.id(), p.name(), p.priceCents(), item.quantity()));
        }
        return lines;
    }

    private String newReference() {
        StringBuilder sb = new StringBuilder("BO-");
        for (int i = 0; i < 10; i++) {
            sb.append(REF_ALPHABET[random.nextInt(REF_ALPHABET.length)]);
        }
        return sb.toString();
    }
}
