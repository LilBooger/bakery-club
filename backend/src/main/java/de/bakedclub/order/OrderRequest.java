package de.bakedclub.order;

import de.bakedclub.inquiry.InquiryRequest.Fulfilment;
import de.bakedclub.web.validation.InputRules;
import de.bakedclub.web.validation.SafeText;
import jakarta.validation.Valid;
import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;
import java.util.List;

/**
 * Bestellung aus dem Sortiment. Enthält bewusst KEINE Preise: Der Server rechnet alles selbst
 * aus catalog.json (Schutz vor Preis-Manipulation / Mass Assignment).
 */
public record OrderRequest(
        @NotEmpty(message = "Deine Box ist leer.") @Size(max = 30, message = "Zu viele Positionen.")
        List<@Valid @NotNull Item> items,
        @NotNull(message = "Bitte wähle Abholung oder Lieferung.") Fulfilment fulfilment,
        @NotNull(message = "Bitte gib einen Termin an.") LocalDate desiredDate,
        @NotBlank(message = "Bitte gib deinen Namen an.") @Size(max = InputRules.NAME_MAX)
        @SafeText @Pattern(regexp = InputRules.NAME, message = "Der Name enthält ungültige Zeichen.") String name,
        @NotBlank(message = "Bitte gib deine E-Mail-Adresse an.") @Size(max = InputRules.EMAIL_MAX)
        @Email(message = "Die E-Mail-Adresse ist ungültig.")
        @Pattern(regexp = InputRules.EMAIL, message = "Die E-Mail-Adresse ist ungültig.") String email,
        @NotBlank(message = "Bitte gib eine Telefonnummer für Rückfragen an.") @Size(max = InputRules.PHONE_MAX)
        @Pattern(regexp = InputRules.PHONE_REQUIRED, message = "Die Telefonnummer enthält ungültige Zeichen.") String phone,
        /* Nur bei Lieferung Pflicht – prüft OrderService. */
        @SafeText @Pattern(regexp = "^$|" + InputRules.STREET, message = "Straße/Hausnummer enthält ungültige Zeichen.") String street,
        @Pattern(regexp = "^$|" + InputRules.ZIP, message = "Bitte gib eine fünfstellige Postleitzahl an.") String zip,
        @SafeText @Pattern(regexp = "^$|" + InputRules.CITY, message = "Der Ort enthält ungültige Zeichen.") String city,
        @SafeText(multiline = true, max = 300, message = "Hinweis: max. 300 Zeichen, keine Steuerzeichen.")
        @Size(max = 1200) String note,
        @AssertTrue(message = "Bitte bestätige die Bestellbedingungen.") boolean acceptTerms,
        /** Honeypot-Feld: wird von Menschen nie ausgefüllt. */
        String website
) {
    public record Item(
            @NotBlank @Pattern(regexp = "^[a-z0-9-]{1,60}$", message = "Unbekanntes Produkt.") String productId,
            @Min(value = 1, message = "Menge mindestens 1.") @Max(value = 50, message = "Höchstens 50 Stück pro Sorte.") int quantity
    ) {}

    public boolean isBot() {
        return website != null && !website.isBlank();
    }
}
