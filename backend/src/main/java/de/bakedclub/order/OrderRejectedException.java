package de.bakedclub.order;

/** Fachlich ungültige Bestellung (z. B. Termin zu kurzfristig, PLZ außerhalb des Liefergebiets). */
public class OrderRejectedException extends RuntimeException {
    public OrderRejectedException(String message) {
        super(message);
    }
}
