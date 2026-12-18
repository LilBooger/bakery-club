package de.bakedclub.inquiry;

import jakarta.validation.Valid;
import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;
import java.util.List;

/** Eingabe-DTO. Alle Felder serverseitig validiert (Whitelist, Längen, Formate). */
public record InquiryRequest(
        @NotNull(message = "Art der Anfrage fehlt.") InquiryType type,
        @NotNull(message = "Bitte wähle einen Anlass.") Occasion occasion,
        @NotBlank(message = "Bitte wähle aus, was wir backen sollen.") @Size(max = 60) String productWish,
        @Min(value = 1, message = "Personenzahl muss mindestens 1 sein.") @Max(value = 500, message = "Für mehr als 500 Personen bitte direkt anrufen.") Integer servings,
        @NotNull(message = "Bitte gib einen Wunschtermin an.") LocalDate desiredDate,
        @NotNull Fulfilment fulfilment,
        @Size(max = 40, message = "Budget: max. 40 Zeichen.") String budget,
        @NotBlank(message = "Bitte beschreib deinen Wunsch.") @Size(min = 10, max = 3000, message = "Die Beschreibung muss 10 bis 3000 Zeichen lang sein.") String message,
        @NotBlank(message = "Bitte gib deinen Namen an.") @Size(max = 100) String name,
        @NotBlank(message = "Bitte gib deine E-Mail-Adresse an.") @Email(message = "Die E-Mail-Adresse ist ungültig.") @Size(max = 254) String email,
        @Size(max = 30) @Pattern(regexp = "^[0-9+()/ \\-]*$", message = "Die Telefonnummer enthält ungültige Zeichen.") String phone,
        @Size(max = 30, message = "Zu viele Positionen.") List<@Valid CartItem> cart,
        @AssertTrue(message = "Bitte bestätige die Datenschutzhinweise.") boolean privacyConsent,
        /** Honeypot-Feld: wird von Menschen nie ausgefüllt. */
        String website
) {
    public record CartItem(
            @NotBlank @Size(max = 60) String productId,
            @Min(1) @Max(50) int quantity
    ) {}

    public enum InquiryType { SORTIMENT_BESTELLUNG, INDIVIDUELLE_ANFRAGE }

    public enum Occasion { GEBURTSTAG, HOCHZEIT, TAUFE_KOMMUNION, FIRMENFEIER, JUBILAEUM, EINFACH_SO, SONSTIGES }

    public enum Fulfilment { ABHOLUNG, LIEFERUNG }

    public boolean isBot() {
        return website != null && !website.isBlank();
    }
}
