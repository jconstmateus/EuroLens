using Npgsql;

// Endpoints about currencies. Program.cs turns them on with app.MapCurrencyEndpoints();
public static class CurrencyEndpoints
{
    public static void MapCurrencyEndpoints(this WebApplication app)
    {
        // GET /currencies: list all currencies, with their first and last date and whether they are still active
        app.MapGet("/currencies", async (NpgsqlDataSource db) =>
        {
            const string sql = """
                SELECT currency,
                       MIN(rate_date) AS first_date,
                       MAX(rate_date) AS last_date,
                       MAX(rate_date) = (SELECT MAX(rate_date) FROM exchange_rates) AS is_active
                FROM exchange_rates
                GROUP BY currency
                ORDER BY currency
                """;

            await using var command = db.CreateCommand(sql);
            await using var reader = await command.ExecuteReaderAsync();

            // Read each row into a Currency
            var results = new List<Currency>();
            while (await reader.ReadAsync())
            {
                results.Add(new Currency(
                    reader.GetString(0),
                    reader.GetFieldValue<DateOnly>(1),
                    reader.GetFieldValue<DateOnly>(2),
                    reader.GetBoolean(3)));
            }

            // ASP.NET turns the list into JSON
            return results;
        });
    }
}
