CREATE TABLE inquiry (
    id            UUID          PRIMARY KEY,
    reference     VARCHAR(16)   NOT NULL UNIQUE,
    created_at    TIMESTAMP WITH TIME ZONE NOT NULL,
    type          VARCHAR(32)   NOT NULL,
    occasion      VARCHAR(32)   NOT NULL,
    product_wish  VARCHAR(60)   NOT NULL,
    servings      INTEGER,
    desired_date  DATE          NOT NULL,
    fulfilment    VARCHAR(16)   NOT NULL,
    budget        VARCHAR(40),
    message       VARCHAR(3000) NOT NULL,
    name          VARCHAR(100)  NOT NULL,
    email         VARCHAR(254)  NOT NULL,
    phone         VARCHAR(30),
    total_cents   INTEGER       NOT NULL
);
CREATE INDEX idx_inquiry_created_at ON inquiry (created_at);

CREATE TABLE inquiry_line (
    inquiry_id       UUID         NOT NULL REFERENCES inquiry (id) ON DELETE CASCADE,
    product_id       VARCHAR(60)  NOT NULL,
    product_name     VARCHAR(120) NOT NULL,
    unit_price_cents INTEGER      NOT NULL,
    quantity         INTEGER      NOT NULL
);

CREATE TABLE inquiry_attachment (
    inquiry_id      UUID        NOT NULL REFERENCES inquiry (id) ON DELETE CASCADE,
    storage_key     VARCHAR(64) NOT NULL,
    content_type    VARCHAR(32) NOT NULL,
    size_bytes      BIGINT      NOT NULL,
    sha256_original VARCHAR(64) NOT NULL,
    width           INTEGER     NOT NULL,
    height          INTEGER     NOT NULL
);
