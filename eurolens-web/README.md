# EuroLens Web

Frontend of EuroLens: shows the latest euro exchange rates from the ECB,
read from the EuroLens API.

Built with React, TypeScript and Vite.

> See the [main README](../README.md) for the whole project (importer, database and API).

## Features

- **Overview:** one card per currency with its flag, name and the latest rate
- **Converter:** change the amount in the title ("Worth of 100 EUR") and every card is recalculated
- **Daily change:** change of the euro's rate since the previous published day (▲ / ▼)
- **Sort** by the biggest rise or fall of the euro
- **Search** by currency name or code

## How to run

Requirements: [Node.js](https://nodejs.org/) and the **EuroLens API running** on `http://localhost:5267`
(see the main README to start the database and the API).

```
npm install
npm run dev
```

Then open the address Vite shows (usually `http://localhost:5173`).

In development, Vite forwards the `/rates` and `/currencies` requests to the API
(see `vite.config.ts`), so the browser only talks to one address.

## Structure

```
src/
├── main.tsx            entry point
├── App.tsx             page layout: header + page
├── index.css           base styles for the whole site
├── currencyInfo.ts     name and country of each currency code
├── components/
│   ├── Header          top navigation bar
│   └── CurrencyFlag    round flag of a currency
└── pages/
    └── Overview        latest rates: cards, converter, search and sort
```
