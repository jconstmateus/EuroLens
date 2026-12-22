-- Euro reference exchange rates published by the ECB.

-- One row per date and currency. The rate is units of currency per 1 euro.
CREATE TABLE exchange_rates (
    rate_date  DATE           NOT NULL,
    currency   CHAR(3)        NOT NULL,
    rate       NUMERIC(18, 6) NOT NULL,
    PRIMARY KEY (rate_date, currency)
);

-- One row per currency: first and last date with data, and whether it is still active
CREATE VIEW currency_status AS
SELECT currency,
       MIN(rate_date) AS first_date,
       MAX(rate_date) AS last_date,
       MAX(rate_date) = (SELECT MAX(rate_date) FROM exchange_rates) AS is_active
FROM exchange_rates
GROUP BY currency;