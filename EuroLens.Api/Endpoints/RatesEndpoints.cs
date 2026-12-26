using Npgsql;

// Endpoints about exchange rates. Program.cs turns them on with app.MapRatesEndpoints();
public static class RatesEndpoints
{
    public static void MapRatesEndpoints(this WebApplication app)
    {
        // GET /rates/latest: the rate of every currency on the most recent date in the database,
        // with the rate of the previous published day and the change (%) between the two.
        app.MapGet("/rates/latest", async (NpgsqlDataSource db) =>
        {
            // Self-join: "today" and "yesterday" are two copies of the same table,
            // matched by currency. LEFT JOIN keeps a currency even with no rate on the previous day
            // (then previous_rate and change_pct are NULL).
            const string sql = """
                WITH last_two_dates AS (
                    SELECT DISTINCT rate_date FROM exchange_rates
                    ORDER BY rate_date DESC
                    LIMIT 2
                )
                SELECT today.rate_date,
                       today.currency,
                       today.rate,
                       yesterday.rate AS previous_rate,
                       ROUND((today.rate - yesterday.rate) / yesterday.rate * 100, 2) AS change_pct
                FROM exchange_rates AS today
                LEFT JOIN exchange_rates AS yesterday
                       ON yesterday.currency = today.currency
                      AND yesterday.rate_date = (SELECT MIN(rate_date) FROM last_two_dates)
                WHERE today.rate_date = (SELECT MAX(rate_date) FROM last_two_dates)
                ORDER BY today.currency
                """;

            await using var command = db.CreateCommand(sql);
            await using var reader = await command.ExecuteReaderAsync();

            // Read each row into a DailyRate
            // (columns: 0 = rate_date, 1 = currency, 2 = rate, 3 = previous_rate, 4 = change_pct)
            var results = new List<DailyRate>();
            while (await reader.ReadAsync())
            {
                results.Add(new DailyRate(
                    reader.GetFieldValue<DateOnly>(0),
                    reader.GetString(1),
                    reader.GetDecimal(2),
                    reader.IsDBNull(3) ? null : reader.GetDecimal(3),
                    reader.IsDBNull(4) ? null : reader.GetDecimal(4)));
            }

            // ASP.NET turns the list into JSON
            return results;
        });


        // GET the rates of one currency between two dates (both included),
        app.MapGet("/rates/{code}/{from}/{to}", async (string code, DateOnly from, DateOnly to, NpgsqlDataSource db) =>
        {
            // LAG takes the rate from the row before (the previous published day).
            // The first row of the period has no row before it, so its previous_rate and change_pct are NULL.
            const string sql = """
                WITH history AS (
                    SELECT rate_date, currency, rate,
                           LAG(rate) OVER (ORDER BY rate_date) AS previous_rate
                    FROM exchange_rates
                    WHERE currency = $1
                      AND rate_date BETWEEN $2 AND $3
                )
                SELECT rate_date,
                       currency,
                       rate,
                       previous_rate,
                       ROUND((rate - previous_rate) / previous_rate * 100, 2) AS change_pct
                FROM history
                ORDER BY rate_date
                """;

            await using var command = db.CreateCommand(sql);
            command.Parameters.AddWithValue(code.ToUpperInvariant());   // $1: currency code
            command.Parameters.AddWithValue(from);                      // $2: first date
            command.Parameters.AddWithValue(to);                        // $3: last date
            await using var reader = await command.ExecuteReaderAsync();

            // Read each row into a DailyRate
            // (columns: 0 = rate_date, 1 = currency, 2 = rate, 3 = previous_rate, 4 = change_pct)
            var results = new List<DailyRate>();
            while (await reader.ReadAsync())
            {
                results.Add(new DailyRate(
                    reader.GetFieldValue<DateOnly>(0),
                    reader.GetString(1),
                    reader.GetDecimal(2),
                    reader.IsDBNull(3) ? null : reader.GetDecimal(3),
                    reader.IsDBNull(4) ? null : reader.GetDecimal(4)));
            }

            // ASP.NET turns the list into JSON
            return results;
        });
    }
}
