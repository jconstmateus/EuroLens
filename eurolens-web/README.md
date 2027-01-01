# EuroLens Web

Frontend of EuroLens: shows the latest euro exchange rates from the ECB and their history,
read from the EuroLens API.

Built with React, TypeScript and Vite, with Recharts for the charts.

> See the [main README](../README.md) for the whole project (importer, database and API).

## Features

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

## How to run

Requirements: [Node.js](https://nodejs.org/) and the **EuroLens API running** on `http://localhost:5267`
(see the main README to start the database and the API).

```
npm install
npm run dev
```

Then open the address Vite shows (usually `http://localhost:5173`).

In development, Vite forwards the API requests (`/rates`, `/currencies`, `/volatility`...) to the API
(see `vite.config.ts`), so the browser only talks to one address.

## Structure

```
src/
├── main.tsx            entry point
├── App.tsx             header and the address of each page
├── index.css           base styles for the whole site
├── currencyInfo.ts     name and country of each currency code
├── dates.ts            dates used by more than one page
├── components/         used by more than one page
│   ├── Header          top navigation bar
│   └── CurrencyFlag    round flag of a currency
└── pages/              one folder per page, with its styles
    ├── Overview/       latest rates: cards, table, converter, search and sort
    ├── Currency/       history of one currency: chart, period and highlights
    ├── Insights/       comparison of all the currencies, one file per section
    ├── EurosWorth/     (not done yet)
    └── About/          what the project is and where the data comes from
```
