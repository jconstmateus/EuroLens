<p align="center">
  <picture>
    <img src="docs/logo_dark_noback.png" alt="EuroLens logo" width="300">
  </picture>
</p>

# EuroLens

Collects the full history of euro exchange rates from the European Central Bank,
stores it in PostgreSQL, serves it through a REST API
and shows it in a React web app.

> 🚧 Work in progress

## Screenshots

<table>
  <tr>
    <td width="50%"><img alt="Overview page with the latest rates" src="https://github.com/user-attachments/assets/558eb77f-9656-417c-9823-227df34be60b"></td>
    <td width="50%"><img alt="History page with the chart of one currency" src="https://github.com/user-attachments/assets/e549cfca-9508-4f79-8285-0b2dd5c08f55"></td>
  </tr>
  <tr>
    <td align="center"><sub><b>Overview</b>: latest rates with converter, search and sort</sub></td>
    <td align="center"><sub><b>History</b>: one currency since 1999, with its highs, lows and biggest daily changes</sub></td>
  </tr>
  <tr>
    <td width="50%"><img alt="Insights page: volatility of each currency" src="https://github.com/user-attachments/assets/2d103772-bb62-4501-b4c9-ee1f312ac006"></td>
    <td width="50%"><img alt="Insights page: most unusual days" src="https://github.com/user-attachments/assets/b5e1ad78-48fb-4605-a504-a86d6c41d16c"></td>
  </tr>
  <tr>
    <td align="center"><sub><b>Insights, volatility</b>: how much the euro typically moves against each currency in one day</sub></td>
    <td align="center"><sub><b>Insights, unusual days</b>: days since 1999 when the euro rose or fell far more than usual</sub></td>
  </tr>
  <tr>
    <td colspan="2" align="center"><img width="50%" alt="Insights page: biggest moves" src="https://github.com/user-attachments/assets/2a00f1f0-a64c-4727-a076-73d29a856502"></td>
  </tr>
  <tr>
    <td colspan="2" align="center"><sub><b>Insights, biggest moves</b>: currencies against which the euro rose and fell the most over a period</sub></td>
  </tr>
</table>

## Data source

Euro foreign exchange reference rates published by the European Central Bank (ECB),
available since 1999.

These are **reference rates**, published for information purposes only.
They are not transaction rates.

Each rate means: **1 euro = X units of the foreign currency**.
When the value goes up, the euro has strengthened against that currency.

The ECB does not publish on weekends and public holidays: the "latest" rates are those
of the last published day, and the "previous day" is the published day before it
(on a Monday, the Friday before).

## Architecture

```
ECB (ZIP with CSV)
        │
        ▼
EuroLens.Importer  (.NET console app)   downloads, cleans and loads the rates
        │
        ▼
PostgreSQL         (Docker)             exchange_rates table, 220k+ rows since 1999
        │
        ▼
EuroLens.Api       (ASP.NET Core)       REST endpoints, SQL queries with Npgsql
        │
        ▼
eurolens-web       (React + TypeScript) Overview, History, Insights and About pages
```

## Features

### Importer

1. Downloads the ECB history file (ZIP with a CSV) over HTTP.
2. Parses the CSV with the invariant culture, so results don't depend on the computer's language settings.
3. Skips missing values (`N/A`), including currencies that no longer exist (e.g. currencies replaced by the euro).
4. Converts the data from wide format (one column per currency) to long format (one row per date and currency).
5. Loads the rates into PostgreSQL:
   - **Incremental:** only dates newer than the latest one in the database are inserted.
   - **Idempotent:** `ON CONFLICT DO NOTHING` on the primary key (date + currency) means re-running never creates duplicates.
   - **Fast and safe:** parameterized, prepared statements inside a single transaction.

### REST API (`EuroLens.Api`)

| Endpoint | Returns |
|---|---|
| `GET /currencies` | Every currency: first and last date with data, and whether it is active |
| `GET /rates/latest` | The latest rate of every currency, the rate of the previous published day and the change (%) |
| `GET /rates/{code}/{from}/{to}` | The rates of one currency between two dates (both included), each with the change (%) since the previous published day |
| `GET /volatility/{from}/{to}` | The volatility of each active currency between two dates: the standard deviation of its daily change (%) |
| `GET /unusual-days` | The 10 days with the biggest daily change compared with what is normal for that currency |
| `GET /biggest-moves/{from}/{to}` | The change (%) of the euro against each currency from the start to the end of the period |

For example, `/rates/USD/2026-01-01/2026-12-24`. Both `/rates` endpoints return items like this one:

```json
{
  "date": "2026-12-24",
  "code": "BRL",
  "value": 6.041800,
  "previousValue": 6.035200,
  "changePct": 0.11
}
```

`previousValue` and `changePct` are `null` when there is no previous rate to compare with:
the currency has no rate on the previous day, or it is the first day of the chosen period.

### Web app (`eurolens-web`)

**Overview**

- The four main currencies (USD, GBP, CHF and JPY) in cards, and the others in a table
- **Converter:** change the amount in the title ("Worth of 100 EUR") and every value is recalculated
- **Daily change:** ▲ / ▼ with the change of the euro's rate since the previous published day
- **Sort** the table by the biggest rise or fall of the euro
- **Search** by currency name or code

**History**

- Chart with the rates of one currency, including those no longer published
- **Period:** 1 month, 6 months, 1 year, 5 years, all, or any two dates
- **Highlights** of the period: highest and lowest rate, and the euro's biggest daily rise and fall

**Insights**, comparing all the currencies

- **Volatility:** how much the euro typically moves against each currency in one day (standard deviation of the daily change)
- **Unusual days:** the 10 days since 1999 when a currency moved furthest from its own normal
- **Biggest moves:** the currencies against which the euro rose and fell the most over a period

**About**

- What the project is, how to read the rates and where the data comes from

See [eurolens-web/README.md](eurolens-web/README.md) for details.

## Current status

- [x] Download the ECB history file
- [x] Read and clean the CSV
- [x] Save rates to PostgreSQL
- [x] Incremental, idempotent load
- [x] REST API (ASP.NET Core): currencies, latest rates with daily change, and history of one currency
- [x] Web app (React + TypeScript): Overview page with converter, search and sort
- [x] Daily scheduled run of the importer
- [x] History page with a chart for each currency
- [x] About page
- [x] CI with GitHub Actions: lint and build on every push
- [x] Loading and error messages when the API does not answer
- [x] Insights page: volatility, unusual days and biggest moves
- [ ] Unit tests (xUnit)
- [ ] Deploy online
- [ ] Cross with World Bank and/or Eurostat data (see below)

## Roadmap: crossing with other data sources

Exchange rates alone show how much of each currency 1 euro buys, but not **what that money is worth**
in each country: "1 euro = 17,000 rupiah" only reflects the size of the currency's unit.

The next step is to cross the ECB rates with data from the **World Bank** and/or **Eurostat**, such as:

- **Purchasing power parities (PPP)** and **price level indices**: where 1 euro goes further
- **Inflation** (e.g. Eurostat's HICP): how the real value of money changes over time
- **Economic indicators** (e.g. GDP per capita): context for the currency movements

This would answer questions like *"Where does 1 € buy the most?"*, which exchange rates cannot answer on their own.

## How to run

Requirements: [.NET SDK](https://dotnet.microsoft.com/download), [Docker](https://www.docker.com/)
and [Node.js](https://nodejs.org/) (for the web app).

**1. Start PostgreSQL**

```
docker run --name eurolens-db -e POSTGRES_PASSWORD=your-password -e POSTGRES_DB=eurolens -p 5433:5432 -v eurolens-data:/var/lib/postgresql/data -d postgres:17
```

**2. Create the table** (using `db/schema.sql`)

```
docker exec -i eurolens-db psql -U postgres -d eurolens < db/schema.sql
```

**3. Set the connection string** (used by both the importer and the API)

```
setx EUROLENS_DB "Host=localhost;Port=5433;Database=eurolens;Username=postgres;Password=your-password"
```

Open a new terminal after this, so the variable is available.

**4. Run the importer**

```
dotnet run --project EuroLens.Importer
```

The first run loads the full history (220k+ rates). Later runs only add new dates.

**5. Start the API**

```
dotnet run --project EuroLens.Api
```

It listens on `http://localhost:5267`.

**6. Start the web app** (in another terminal)

```
cd eurolens-web
npm install
npm run dev
```

Then open the address Vite shows (usually `http://localhost:5173`).
In development, Vite forwards the API requests to `http://localhost:5267`.

## Project structure

```
EuroLens.Importer/   downloads the ECB file and loads it into PostgreSQL
EuroLens.Api/        REST API (Endpoints/ and Models/)
eurolens-web/        React + TypeScript web app
db/schema.sql        table definition
docs/                logos and images for the README
```
