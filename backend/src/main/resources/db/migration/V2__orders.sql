-- Verbindliche Bestellungen aus dem Sortiment (Kasse mit Online-Zahlung).
CREATE TABLE shop_order (
    id                  UUID          PRIMARY KEY,
    reference           VARCHAR(16)   NOT NULL UNIQUE,
    created_at          TIMESTAMP WITH TIME ZONE NOT NULL,
    status              VARCHAR(24)   NOT NULL,
    fulfilment          VARCHAR(16)   NOT NULL,
    desired_date        DATE          NOT NULL,
    name                VARCHAR(100)  NOT NULL,
    email               VARCHAR(254)  NOT NULL,
    phone               VARCHAR(30)   NOT NULL,
    street              VARCHAR(100),
    zip                 VARCHAR(5),
    city                VARCHAR(60),
    note                VARCHAR(600),
    subtotal_cents      INTEGER       NOT NULL,
    delivery_cents      INTEGER       NOT NULL,
    total_cents         INTEGER       NOT NULL,
    payment_provider    VARCHAR(16)   NOT NULL,
    payment_session_id  VARCHAR(255)  UNIQUE,
    paid_at             TIMESTAMP WITH TIME ZONE
);
CREATE INDEX idx_shop_order_created_at ON shop_order (created_at);
CREATE INDEX idx_shop_order_status ON shop_order (status);

CREATE TABLE shop_order_line (
    order_id         UUID         NOT NULL REFERENCES shop_order (id) ON DELETE CASCADE,
    product_id       VARCHAR(60)  NOT NULL,
    product_name     VARCHAR(120) NOT NULL,
    unit_price_cents INTEGER      NOT NULL,
    quantity         INTEGER      NOT NULL
);
