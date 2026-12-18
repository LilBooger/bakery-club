package de.bakedclub.inquiry;

/** Fachlich ungültige Anfrage (z. B. Termin zu kurzfristig, unbekanntes Produkt). */
public class InquiryRejectedException extends RuntimeException {
    public InquiryRejectedException(String message) {
        super(message);
    }
}
