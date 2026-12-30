using Npgsql;

public static class InsightsEndpoints
{
    // Endpoints about insights values. Program.cs turns them on with app.MapInsightsEndpoints();
    public static void MapInsightsEndpoints(this WebApplication app)
    {
        // GET /volatility/from/to: get volatility for each currency, between two custom dates
        app.MapGet("/volatility/{from}/{to}", async (DateOnly from, DateOnly to, NpgsqlDataSource db) =>
        {
            // changes: change (%) of each currency since its previous published day.
            const string sql = """
                WITH changes AS (
                    SELECT rate_date,
                           currency,
                           rate_date - LAG(rate_date) OVER (PARTITION BY currency ORDER BY rate_date) AS days_between,
                           (rate / LAG(rate) OVER (PARTITION BY currency ORDER BY rate_date) - 1) * 100 AS change_pct
                    FROM exchange_rates
                    WHERE rate_date BETWEEN $1 AND $2
                )
                SELECT currency,
                       ROUND(STDDEV(change_pct), 2) AS volatility
                FROM changes
                WHERE days_between <= 7     -- ignore long gaps without rates (ISK, 2008 to 2018)
                GROUP BY currency
                HAVING MAX(rate_date) = (SELECT MAX(rate_date) FROM changes)    -- only currencies still published
                   AND COUNT(*) > 1     -- STDDEV needs at least two changes
                ORDER BY volatility DESC
                """;

            
            await using var command = db.CreateCommand(sql);
            command.Parameters.AddWithValue(from);                      // $1: first date
            command.Parameters.AddWithValue(to);                        // $2: last date
            await using var reader = await command.ExecuteReaderAsync();

            var results = new List<Volatility>();
            while (await reader.ReadAsync())
            {
                results.Add(new Volatility(
                    reader.GetString(0),
                    reader.GetDecimal(1)));
            }

            // ASP.NET turns the list into JSON
            return results;

        });

        // GET /unusual-days: the days when a currency moved far more than usual
        app.MapGet("/unusual-days", async (NpgsqlDataSource db) => {
            
            const string sql = """
                WITH changes AS (           -- one line per day: change (%) since the previous published day
                    SELECT rate_date,
                           currency,
                           rate_date - LAG(rate_date) OVER (PARTITION BY currency ORDER BY rate_date) AS days_between,
                           (rate / LAG(rate) OVER (PARTITION BY currency ORDER BY rate_date) - 1) * 100 AS change_pct
                    FROM exchange_rates
                ),
                normal_changes AS (         -- one line per currency: how much it typically moves in one day
                    SELECT currency,
                           STDDEV(change_pct) AS volatility
                    FROM changes
                    WHERE days_between <= 7         -- ignore long gaps without rates (ISK, 2008 to 2018)
                    GROUP BY currency
                    HAVING STDDEV(change_pct) > 0   -- EEK never moved: it would divide by zero
                )
                SELECT changes.rate_date,
                       changes.currency,
                       ROUND(changes.change_pct, 2) AS change_pct,
                       ROUND(ABS(changes.change_pct) / normal_changes.volatility, 1) AS times_normal
                FROM changes
                JOIN normal_changes ON normal_changes.currency = changes.currency
                WHERE changes.days_between <= 7
                  AND ABS(changes.change_pct) >= 1      -- ignore tiny moves of currencies that almost never move (BGN, DKK)
                ORDER BY times_normal DESC
                LIMIT 10
                """;

            
            await using var command = db.CreateCommand(sql);
            await using var reader = await command.ExecuteReaderAsync();

            // Read each row into an UnusualDay
            // (columns: 0 = rate_date, 1 = currency, 2 = change_pct, 3 = times_normal)
            var results = new List<UnusualDay>();
            while (await reader.ReadAsync())
            {
                results.Add(new UnusualDay(
                    reader.GetFieldValue<DateOnly>(0),
                    reader.GetString(1),
                    reader.GetDecimal(2),
                    reader.GetDecimal(3)));
            }

            // ASP.NET turns the list into JSON
            return results;

        });
        
    }

}