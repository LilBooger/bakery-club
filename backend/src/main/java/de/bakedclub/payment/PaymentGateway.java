package de.bakedclub.payment;

import de.bakedclub.order.ShopOrder;

/** Abstraktion über den Zahlungsanbieter. Kartendaten berühren nie unseren Server. */
public interface PaymentGateway {

    /** Kennung für die Datenbank, z. B. "stripe" oder "demo". */
    String provider();

    /** Legt eine gehostete Bezahlseite an und liefert deren URL für die Weiterleitung. */
    CheckoutSession createCheckout(ShopOrder order);

    record CheckoutSession(String id, String url) {}
}
