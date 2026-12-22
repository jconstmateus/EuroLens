-- All currencies on @date.
-- If nothing was published on @date (weekend, holiday), the latest earlier date is used.
-- The rate_date column shows the actual date of the rates returned.

SELECT rate_date, currency, rate
FROM exchange_rates
WHERE rate_date = (
    SELECT MAX(rate_date)
    FROM exchange_rates
    WHERE rate_date <= @date
)
ORDER BY currency;

-- One currency on @date (same rule)
SELECT rate_date, currency, rate
FROM exchange_rates
WHERE rate_date = (
    SELECT MAX(rate_date)
    FROM exchange_rates
    WHERE rate_date <= @date
)
  AND currency = @currency;