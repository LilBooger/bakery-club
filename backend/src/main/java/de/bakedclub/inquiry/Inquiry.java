package de.bakedclub.inquiry;

import de.bakedclub.inquiry.InquiryRequest.Fulfilment;
import de.bakedclub.inquiry.InquiryRequest.InquiryType;
import de.bakedclub.inquiry.InquiryRequest.Occasion;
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
import java.util.UUID;

@Entity
@Table(name = "inquiry")
public class Inquiry {

    @Id
    private UUID id;

    @Column(nullable = false, unique = true, length = 16)
    private String reference;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 32)
    private InquiryType type;

    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 32)
    private Occasion occasion;

    @Column(name = "product_wish", nullable = false, length = 60)
    private String productWish;

    private Integer servings;

    @Column(name = "desired_date", nullable = false)
    private LocalDate desiredDate;

    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 16)
    private Fulfilment fulfilment;

    @Column(length = 40)
    private String budget;

    @Column(nullable = false, length = 3000)
    private String message;

    @Column(nullable = false, length = 100)
    private String name;

    @Column(nullable = false, length = 254)
    private String email;

    @Column(length = 30)
    private String phone;

    @Column(name = "total_cents", nullable = false)
    private int totalCents;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "inquiry_line", joinColumns = @JoinColumn(name = "inquiry_id"))
    private List<Line> lines = new ArrayList<>();

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "inquiry_attachment", joinColumns = @JoinColumn(name = "inquiry_id"))
    private List<Attachment> attachments = new ArrayList<>();

    protected Inquiry() {}

    public Inquiry(UUID id, String reference, Instant createdAt, InquiryRequest r, List<Line> lines, List<Attachment> attachments) {
        this.id = id;
        this.reference = reference;
        this.createdAt = createdAt;
        this.type = r.type();
        this.occasion = r.occasion();
        this.productWish = InputRules.normalize(r.productWish());
        this.servings = r.servings();
        this.desiredDate = r.desiredDate();
        this.fulfilment = r.fulfilment();
        this.budget = blankToNull(r.budget());
        // Einheitlich normalisiert speichern (Unicode NFC, Zeilenenden \n)
        this.message = InputRules.normalize(r.message());
        this.name = InputRules.normalize(r.name());
        this.email = InputRules.normalize(r.email()).toLowerCase(java.util.Locale.ROOT);
        this.phone = blankToNull(r.phone());
        this.lines = new ArrayList<>(lines);
        this.attachments = new ArrayList<>(attachments);
        this.totalCents = lines.stream().mapToInt(l -> l.unitPriceCents * l.quantity).sum();
    }

    private static String blankToNull(String s) {
        return s == null || s.isBlank() ? null : s.strip();
    }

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

        public String productName() { return productName; }
        public int unitPriceCents() { return unitPriceCents; }
        public int quantity() { return quantity; }
    }

    @Embeddable
    public static class Attachment {
        @Column(name = "storage_key", nullable = false, length = 64) String storageKey;
        @Column(name = "content_type", nullable = false, length = 32) String contentType;
        @Column(name = "size_bytes", nullable = false) long sizeBytes;
        @Column(name = "sha256_original", nullable = false, length = 64) String sha256Original;
        @Column(nullable = false) int width;
        @Column(nullable = false) int height;

        protected Attachment() {}

        public Attachment(String storageKey, String contentType, long sizeBytes, String sha256Original, int width, int height) {
            this.storageKey = storageKey;
            this.contentType = contentType;
            this.sizeBytes = sizeBytes;
            this.sha256Original = sha256Original;
            this.width = width;
            this.height = height;
        }

        public String storageKey() { return storageKey; }
    }

    public UUID getId() { return id; }
    public String getReference() { return reference; }
    public Instant getCreatedAt() { return createdAt; }
    public InquiryType getType() { return type; }
    public Occasion getOccasion() { return occasion; }
    public String getProductWish() { return productWish; }
    public Integer getServings() { return servings; }
    public LocalDate getDesiredDate() { return desiredDate; }
    public Fulfilment getFulfilment() { return fulfilment; }
    public String getBudget() { return budget; }
    public String getMessage() { return message; }
    public String getName() { return name; }
    public String getEmail() { return email; }
    public String getPhone() { return phone; }
    public int getTotalCents() { return totalCents; }
    public List<Line> getLines() { return lines; }
    public List<Attachment> getAttachments() { return attachments; }
}
