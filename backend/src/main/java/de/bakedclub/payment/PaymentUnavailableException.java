package de.bakedclub.payment;

/** Zahlungsanbieter nicht erreichbar oder falsch konfiguriert – Bestellung wird nicht ausgelöst. */
public class PaymentUnavailableException extends RuntimeException {
    public PaymentUnavailableException(String message, Throwable cause) {
        super(message, cause);
    }
}
