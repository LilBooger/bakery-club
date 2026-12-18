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
import de.bakedclub.web.validation.InputRules;
import de.bakedclub.web.validation.SafeText;

import java.time.LocalDate;
import java.util.List;

/** Eingabe-DTO. Alle Felder serverseitig validiert (Whitelist, Längen, Formate). */
public record InquiryRequest(
        @NotNull(message = "Art der Anfrage fehlt.") InquiryType type,
        @NotNull(message = "Bitte wähle einen Anlass.") Occasion occasion,
        @NotBlank(message = "Bitte wähle aus, was wir backen sollen.")
        @Pattern(regexp = InputRules.PRODUCT_WISH, message = "Bitte wähle einen Produktwunsch aus der Liste.") String productWish,
        @Min(value = 1, message = "Personenzahl muss mindestens 1 sein.") @Max(value = 500, message = "Für mehr als 500 Personen bitte direkt anrufen.") Integer servings,
        @NotNull(message = "Bitte gib einen Wunschtermin an.") LocalDate desiredDate,
        @NotNull Fulfilment fulfilment,
        @Pattern(regexp = InputRules.BUDGET, message = "Budget: bitte nur eine ganze Zahl in Euro (max. 5 Stellen).") String budget,
        @NotBlank(message = "Bitte beschreib deinen Wunsch.")
        @Size(min = InputRules.MESSAGE_MIN, max = 4 * InputRules.MESSAGE_MAX, message = "Die Beschreibung muss 10 bis 2000 Zeichen lang sein.")
        // +100: Platz für den automatischen Vorlagen-Hinweis aus der Galerie vor dem eigentlichen Text
        @SafeText(multiline = true, max = InputRules.MESSAGE_MAX + 100,
                message = "Die Beschreibung ist zu lang (max. 2000 Zeichen) oder enthält unsichtbare Steuerzeichen.") String message,
        @NotBlank(message = "Bitte gib deinen Namen an.") @Size(max = InputRules.NAME_MAX)
        @SafeText @Pattern(regexp = InputRules.NAME, message = "Der Name enthält ungültige Zeichen.") String name,
        @NotBlank(message = "Bitte gib deine E-Mail-Adresse an.") @Size(max = InputRules.EMAIL_MAX)
        @Email(message = "Die E-Mail-Adresse ist ungültig.")
        @Pattern(regexp = InputRules.EMAIL, message = "Die E-Mail-Adresse ist ungültig.") String email,
        @Size(max = InputRules.PHONE_MAX) @Pattern(regexp = InputRules.PHONE_OPTIONAL, message = "Die Telefonnummer enthält ungültige Zeichen.") String phone,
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
