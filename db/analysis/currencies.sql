-- Active currencies (default)
SELECT currency, first_date, last_date
FROM currency_status
WHERE is_active
ORDER BY currency;

-- All currencies, including inactive ones (when explicitly requested)
SELECT currency, first_date, last_date, is_active
FROM currency_status
ORDER BY currency;

