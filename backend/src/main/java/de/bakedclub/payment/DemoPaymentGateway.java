package de.bakedclub.payment;

import de.bakedclub.order.ShopOrder;

/**
 * Nur für lokale Entwicklung: keine echte Zahlung, leitet direkt auf die Dankeseite.
 * In Produktion verhindert {@link PaymentConfig} diesen Modus.
 */
public class DemoPaymentGateway implements PaymentGateway {

    private final String returnOrigin;

    public DemoPaymentGateway(String returnOrigin) {
        this.returnOrigin = returnOrigin;
    }

    @Override
    public String provider() {
        return "demo";
    }

    @Override
    public CheckoutSession createCheckout(ShopOrder order) {
        return new CheckoutSession("demo_" + order.getId(),
                returnOrigin + "/#/bestellung/danke?ref=" + order.getReference() + "&demo=1");
    }
}
