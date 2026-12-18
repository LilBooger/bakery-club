package de.bakedclub.order;

import de.bakedclub.inquiry.InquiryRequest.Fulfilment;
import de.bakedclub.web.validation.InputRules;
import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Embeddable;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.Table;

import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.UUID;

@Entity
@Table(name = "shop_order")
public class ShopOrder {

    public enum Status { PENDING_PAYMENT, PAID, PAYMENT_FAILED, EXPIRED, DEMO }

    @Id
    private UUID id;

    @Column(nullable = false, unique = true, length = 16)
    private String reference;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 24)
    private Status status;

    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 16)
    private Fulfilment fulfilment;

    @Column(name = "desired_date", nullable = false)
    private LocalDate desiredDate;

    @Column(nullable = false, length = 100) private String name;
    @Column(nullable = false, length = 254) private String email;
    @Column(nullable = false, length = 30) private String phone;
    @Column(length = 100) private String street;
    @Column(length = 5) private String zip;
    @Column(length = 60) private String city;
    @Column(length = 600) private String note;

    @Column(name = "subtotal_cents", nullable = false) private int subtotalCents;
    @Column(name = "delivery_cents", nullable = false) private int deliveryCents;
    @Column(name = "total_cents", nullable = false) private int totalCents;

    @Column(name = "payment_provider", nullable = false, length = 16) private String paymentProvider;
    @Column(name = "payment_session_id", unique = true, length = 255) private String paymentSessionId;
    @Column(name = "paid_at") private Instant paidAt;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "shop_order_line", joinColumns = @JoinColumn(name = "order_id"))
    private List<Line> lines = new ArrayList<>();

    protected ShopOrder() {}

    public ShopOrder(UUID id, String reference, Instant createdAt, OrderRequest r, List<Line> lines,
                     int deliveryCents, String paymentProvider) {
        this.id = id;
        this.reference = reference;
        this.createdAt = createdAt;
        this.status = Status.PENDING_PAYMENT;
        this.fulfilment = r.fulfilment();
        this.desiredDate = r.desiredDate();
        this.name = InputRules.normalize(r.name());
        this.email = InputRules.normalize(r.email()).toLowerCase(Locale.ROOT);
        this.phone = InputRules.normalize(r.phone());
        boolean delivery = r.fulfilment() == Fulfilment.LIEFERUNG;
        // Adresse nur speichern, wenn sie gebraucht wird (Datenminimierung, Art. 5 Abs. 1 lit. c DSGVO)
        this.street = delivery ? InputRules.normalizeOrNull(r.street()) : null;
        this.zip = delivery ? InputRules.normalizeOrNull(r.zip()) : null;
        this.city = delivery ? InputRules.normalizeOrNull(r.city()) : null;
        this.note = InputRules.normalizeOrNull(r.note());
        this.lines = new ArrayList<>(lines);
        this.subtotalCents = lines.stream().mapToInt(l -> l.unitPriceCents * l.quantity).sum();
        this.deliveryCents = deliveryCents;
        this.totalCents = subtotalCents + deliveryCents;
        this.paymentProvider = paymentProvider;
    }

    public void attachPaymentSession(String sessionId) {
        this.paymentSessionId = sessionId;
    }

    /** Idempotent: ein zweites „bezahlt“-Event ändert nichts. */
    public boolean markPaid(Instant when) {
        if (status == Status.PAID) {
            return false;
        }
        this.status = Status.PAID;
        this.paidAt = when;
        return true;
    }

    public boolean markUnpaid(Status target) {
        if (status != Status.PENDING_PAYMENT) {
            return false; // bezahlte Bestellungen nie zurücksetzen
        }
        this.status = target;
        return true;
    }

    public void markDemo() {
        this.status = Status.DEMO;
    }

    public UUID getId() { return id; }
    public String getReference() { return reference; }
    public Instant getCreatedAt() { return createdAt; }
    public Status getStatus() { return status; }
    public Fulfilment getFulfilment() { return fulfilment; }
    public LocalDate getDesiredDate() { return desiredDate; }
    public String getName() { return name; }
    public String getEmail() { return email; }
    public String getPhone() { return phone; }
    public String getStreet() { return street; }
    public String getZip() { return zip; }
    public String getCity() { return city; }
    public String getNote() { return note; }
    public int getSubtotalCents() { return subtotalCents; }
    public int getDeliveryCents() { return deliveryCents; }
    public int getTotalCents() { return totalCents; }
    public String getPaymentSessionId() { return paymentSessionId; }
    public List<Line> getLines() { return lines; }

    @Embeddable
    public static class Line {
        @Column(name = "product_id", nullable = false, length = 60) String productId;
        @Column(name = "product_name", nullable = false, length = 120) String productName;
        @Column(name = "unit_price_cents", nullable = false) int unitPriceCents;
        @Column(nullable = false) int quantity;

        protected Line() {}

        public Line(String productId, String productName, int unitPriceCents, int quantity) {
            this.productId = productId;
            this.productName = productName;
            this.unitPriceCents = unitPriceCents;
            this.quantity = quantity;
        }

        public String productId() { return productId; }
        public String productName() { return productName; }
        public int unitPriceCents() { return unitPriceCents; }
        public int quantity() { return quantity; }
    }
}
