-- Rates of one currency between two dates, with the change (%) from the previous available day
SELECT rate_date,
       currency,
       LAG(rate) OVER (PARTITION BY currency ORDER BY rate_date) AS previous_rate,
       rate,
       ROUND((rate - LAG(rate) OVER (PARTITION BY currency ORDER BY rate_date))
             / LAG(rate) OVER (PARTITION BY currency ORDER BY rate_date) * 100, 2) AS change_pct
FROM exchange_rates
WHERE rate_date BETWEEN @first_date AND @last_date
  AND currency = @currency
ORDER BY rate_date;