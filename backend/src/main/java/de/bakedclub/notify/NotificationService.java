package de.bakedclub.notify;

import de.bakedclub.config.BakedClubProperties;
import de.bakedclub.inquiry.Inquiry;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.mail.MailException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import java.text.NumberFormat;
import java.time.format.DateTimeFormatter;
import java.util.Locale;

/**
 * Benachrichtigt die Bäckerei per E-Mail über neue Anfragen.
 * Bilder werden bewusst NICHT angehängt (keine Verbreitung ungeprüfter Inhalte per Mail,
 * Datenminimierung) – sie liegen nur auf dem Server.
 */
@Service
public class NotificationService {

    private static final Logger log = LoggerFactory.getLogger(NotificationService.class);
    private static final DateTimeFormatter DATE = DateTimeFormatter.ofPattern("dd.MM.yyyy");

    private final ObjectProvider<JavaMailSender> mailSender;
    private final BakedClubProperties props;

    public NotificationService(ObjectProvider<JavaMailSender> mailSender, BakedClubProperties props) {
        this.mailSender = mailSender;
        this.props = props;
    }

    public void newInquiry(Inquiry i) {
        var cfg = props.notification();
        JavaMailSender sender = mailSender.getIfAvailable();
        if (!cfg.enabled() || sender == null || cfg.to().isBlank()) {
            return;
        }
        NumberFormat eur = NumberFormat.getCurrencyInstance(Locale.GERMANY);
        StringBuilder body = new StringBuilder()
                .append("Neue Anfrage ").append(i.getReference()).append("\n\n")
                .append("Art: ").append(i.getType()).append('\n')
                .append("Wunsch: ").append(i.getProductWish()).append(" / Anlass: ").append(i.getOccasion()).append('\n')
                .append("Termin: ").append(DATE.format(i.getDesiredDate())).append(" (").append(i.getFulfilment()).append(")\n")
                .append("Personen: ").append(i.getServings() == null ? "–" : i.getServings()).append('\n')
                .append("Budget: ").append(i.getBudget() == null ? "–" : i.getBudget()).append("\n\n")
                .append("Name: ").append(i.getName()).append('\n')
                .append("E-Mail: ").append(i.getEmail()).append('\n')
                .append("Telefon: ").append(i.getPhone() == null ? "–" : i.getPhone()).append("\n\n");
        if (!i.getLines().isEmpty()) {
            body.append("Box:\n");
            i.getLines().forEach(l -> body.append("  ").append(l.quantity()).append(" × ").append(l.productName())
                    .append(" à ").append(eur.format(l.unitPriceCents() / 100.0)).append('\n'));
            body.append("Summe: ").append(eur.format(i.getTotalCents() / 100.0)).append("\n\n");
        }
        body.append("Nachricht:\n").append(i.getMessage()).append("\n\n")
                .append("Referenzbilder: ").append(i.getAttachments().size()).append(" (auf dem Server)\n");

        SimpleMailMessage msg = new SimpleMailMessage();
        msg.setTo(cfg.to());
        if (!cfg.from().isBlank()) {
            msg.setFrom(cfg.from());
        }
        msg.setReplyTo(i.getEmail()); // bereits per @Email validiert
        msg.setSubject("Neue Anfrage " + i.getReference());
        msg.setText(body.toString());
        try {
            sender.send(msg);
        } catch (MailException e) {
            // Anfrage ist gespeichert – Mailfehler dürfen den Kunden nicht blockieren
            log.error("Benachrichtigung für {} fehlgeschlagen", i.getReference(), e);
        }
    }
}
