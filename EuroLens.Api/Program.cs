using Npgsql;

var builder = WebApplication.CreateBuilder(args);

// Connection to the database: read from an environment variable (keeps the password out of the code)
string? connectionString = Environment.GetEnvironmentVariable("EUROLENS_DB");
if (connectionString == null)
{
    throw new InvalidOperationException("Environment variable EUROLENS_DB is not set.");
}
builder.Services.AddSingleton(NpgsqlDataSource.Create(connectionString));

// Add services to the container.
// Learn more about configuring OpenAPI at https://aka.ms/aspnet/openapi
builder.Services.AddOpenApi();

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseHttpsRedirection();

// Endpoints (each group lives in its own file in the Endpoints folder)
app.MapCurrencyEndpoints();
app.MapRatesEndpoints();
app.MapInsightsEndpoints();

app.Run();
