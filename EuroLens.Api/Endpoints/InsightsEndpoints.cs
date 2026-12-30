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
            // PARTITION BY keeps each currency apart, so LAG never compares two different currencies.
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
        
    }

}