package de.bakedclub.inquiry;

import de.bakedclub.catalog.Catalog;
import de.bakedclub.catalog.CatalogService;
import de.bakedclub.config.BakedClubProperties;
import de.bakedclub.notify.NotificationService;
import de.bakedclub.upload.AttachmentStorage;
import de.bakedclub.upload.ImageSanitizer;
import de.bakedclub.upload.MalwareScanner;
import de.bakedclub.upload.UploadRejectedException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.security.SecureRandom;
import java.time.Clock;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
public class InquiryService {

    private static final Logger log = LoggerFactory.getLogger(InquiryService.class);
    private static final char[] REF_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789".toCharArray();

    private final InquiryRepository repository;
    private final CatalogService catalogService;
    private final ImageSanitizer sanitizer;
    private final MalwareScanner scanner;
    private final AttachmentStorage storage;
    private final NotificationService notifications;
    private final BakedClubProperties props;
    private final TransactionTemplate tx;
    private final Clock clock;
    private final SecureRandom random = new SecureRandom();

    public InquiryService(InquiryRepository repository, CatalogService catalogService, ImageSanitizer sanitizer,
                          MalwareScanner scanner, AttachmentStorage storage, NotificationService notifications,
                          BakedClubProperties props, TransactionTemplate tx, Clock clock) {
        this.repository = repository;
        this.catalogService = catalogService;
        this.sanitizer = sanitizer;
        this.scanner = scanner;
        this.storage = storage;
        this.notifications = notifications;
        this.props = props;
        this.tx = tx;
        this.clock = clock;
    }

    public String create(InquiryRequest req, List<MultipartFile> files) {
        LocalDate earliest = LocalDate.now(clock).plusDays(props.leadTimeDays());
        if (req.desiredDate().isBefore(earliest)) {
            throw new InquiryRejectedException("Der Wunschtermin muss mindestens " + props.leadTimeDays() + " Tage in der Zukunft liegen.");
        }
        List<Inquiry.Line> lines = priceCart(req);

        List<MultipartFile> uploads = files == null ? List.of() : files.stream().filter(f -> f != null && !f.isEmpty()).toList();
        if (uploads.size() > props.uploads().maxFiles()) {
            throw new UploadRejectedException("Maximal " + props.uploads().maxFiles() + " Bilder erlaubt.");
        }

        List<Inquiry.Attachment> attachments = new ArrayList<>();
        try {
            for (MultipartFile file : uploads) {
                attachments.add(processUpload(file));
            }
            Inquiry inquiry = new Inquiry(UUID.randomUUID(), newReference(), clock.instant(), req, lines, attachments);
            tx.executeWithoutResult(s -> repository.save(inquiry));
            // Nur Referenz loggen – keine personenbezogenen Daten in Logs
            log.info("Anfrage {} gespeichert ({} Bild(er), {} Position(en))", inquiry.getReference(), attachments.size(), lines.size());
            notifications.newInquiry(inquiry);
            return inquiry.getReference();
        } catch (RuntimeException e) {
            // Aufräumen: bereits abgelegte Dateien wieder entfernen
            attachments.forEach(a -> safeDelete(a.storageKey()));
            throw e;
        }
    }

    private Inquiry.Attachment processUpload(MultipartFile file) {
        if (file.getSize() > props.uploads().maxFileBytes()) {
            throw new UploadRejectedException("Ein Bild ist größer als " + props.uploads().maxFileBytes() / (1024 * 1024) + " MB.");
        }
        byte[] raw;
        try {
            raw = file.getBytes();
        } catch (IOException e) {
            throw new UploadRejectedException("Ein Bild konnte nicht gelesen werden.", e);
        }
        scanner.scan(raw);                                  // 1. Virenscan der Originaldatei
        ImageSanitizer.Result clean = sanitizer.sanitize(raw); // 2. Prüfen + neu encodieren
        String key = storage.store(clean.bytes(), clean.storedFormat()); // 3. Ablage unter Zufallsnamen
        log.info("Upload akzeptiert: sha256={} {}x{} -> {}", clean.sha256OfOriginal(), clean.width(), clean.height(), key);
        return new Inquiry.Attachment(key, clean.storedFormat().mimeType, clean.bytes().length,
                clean.sha256OfOriginal(), clean.width(), clean.height());
    }

    /** Preise kommen ausschließlich aus dem Katalog – nie vom Client. */
    private List<Inquiry.Line> priceCart(InquiryRequest req) {
        if (req.cart() == null) {
            return List.of();
        }
        Catalog catalog = catalogService.catalog();
        List<Inquiry.Line> lines = new ArrayList<>();
        for (InquiryRequest.CartItem item : req.cart()) {
            Catalog.Product p = catalog.find(item.productId())
                    .orElseThrow(() -> new InquiryRejectedException("Ein Produkt in deiner Box gibt es nicht mehr. Bitte lade die Seite neu."));
            if (!p.orderable()) {
                throw new InquiryRejectedException(p.name() + " gibt es nur auf individuelle Anfrage.");
            }
            lines.add(new Inquiry.Line(p.id(), p.name(), p.priceCents(), item.quantity()));
        }
        return lines;
    }

    private String newReference() {
        StringBuilder sb = new StringBuilder("BC-");
        for (int i = 0; i < 8; i++) {
            sb.append(REF_ALPHABET[random.nextInt(REF_ALPHABET.length)]);
        }
        return sb.toString();
    }

    private void safeDelete(String key) {
        try {
            storage.delete(key);
        } catch (RuntimeException e) {
            log.error("Konnte Upload {} nicht löschen", key, e);
        }
    }
}
