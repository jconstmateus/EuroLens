-- Euro reference exchange rates published by the ECB.

-- One row per date and currency. The rate is units of currency per 1 euro.
CREATE TABLE exchange_rates (
    rate_date  DATE           NOT NULL,
    currency   CHAR(3)        NOT NULL,
    rate       NUMERIC(18, 6) NOT NULL,
    PRIMARY KEY (rate_date, currency)
);