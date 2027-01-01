import { useEffect, useState } from "react"
import { Link } from "react-router"
import { currencyInfo } from "../../currencyInfo"
import CurrencyFlag from "../../components/CurrencyFlag"
import "./Overview.css"

// Same fields as the DailyRate record in the API.
// previousValue and changePct are null when the currency has no rate on the previous day
type Rate = {
    date: string;
    code: string;
    value: number;
    previousValue: number | null;
    changePct: number | null;
};

// Ways to sort the rates
type SortOption = "gain" | "loss";

// Name shown on the card in case the currency is not in currencyInfo
function currencyName(code: string) {
    return currencyInfo[code]?.name ?? code;
}

// Convert value for display
function formatValue(value: number) {
    const digits = value >= 100 ? 2 : 4;    // always the same number of decimals
    return value.toLocaleString("en-GB", { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

// Main currencies, shown bigger at the top (in this order)
const mainCurrencies = ["USD", "GBP", "CHF", "JPY"];

// Change from the previous published day: green up, red down
function RateChange({ rate }: { rate: Rate }) {
    if (rate.changePct === null) return null;

    return (
        <span
            className={`rate-change ${rate.changePct > 0 ? "up" : rate.changePct < 0 ? "down" : "flat"}`}
            title={`Change of the EUR/${rate.code} rate. Previous day: 1 EUR = ${rate.previousValue} ${rate.code}`}
        >
            {rate.changePct > 0 ? "▲" : rate.changePct < 0 ? "▼" : "•"} {Math.abs(rate.changePct).toFixed(2)}%
        </span>
    );
}


function Overview() {

    // Constantes
    const [ratesData, setRatesData] = useState<Rate[]>([]);
    const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");     // Where the request to the API is
    const [sortBy, setSortBy] = useState<SortOption>("gain");     // Starts with sorting by higher gain
    const [search, setSearch] = useState("");                     // Starts empty 
    const [amountText, setAmountText] = useState("1");            // Amount of euros to convert starts with 1, text
    const amount = Number(amountText.replace(",", ".")) || 0;     // accepts "2,5" as well as "2.5", or if none it's 0


    useEffect(() => {

        async function getLatestRates() {
            try {
                const result = await fetch('/rates/latest');    // Make the request
                if (!result.ok) throw new Error();              // If there is an error, go to the catch

                const data = await result.json();               // Else, convert from json
                setRatesData(data);
                setStatus("ready");
            } catch {
                setStatus("error");
            }
        }

        getLatestRates();

    }, [])


    const searchText = search.trim().toLowerCase();
    
    // Table: without a search, every currency that is not at the top; with a search, all that match (code or name)
    const filteredRates = ratesData.filter((rate) =>
        searchText === ""
            ? !mainCurrencies.includes(rate.code)
            : currencyName(rate.code).toLowerCase().includes(searchText) ||
              rate.code.toLowerCase().includes(searchText)
    );

    // The main currencies, in the order of the list
    const mainRates = mainCurrencies.flatMap((code) => ratesData.filter((rate) => rate.code === code));

    // Sorted copy of the filtered rates 
    // Currencies with no change (null) always go to the end.
    const sortedRates = [...filteredRates].sort((a, b) => {
        if (a.changePct === null) return 1;
        if (b.changePct === null) return -1;
        // if negative it returns a first, if positive it returns b first
        return sortBy === "gain"
            ? b.changePct - a.changePct    // biggest gain first
            : a.changePct - b.changePct;   // biggest loss first
    });

    // JSX
    return (
        <div>
            {/* Header with input to convert and date of last update */}
            <div className="overview-header">
                <h1 className="overview-title">
                    Worth of{" "}
                    {/* Input */}
                    <input
                        className="amount-input"
                        type="text"
                        inputMode="decimal"
                        aria-label="Amount in euros"
                        value={amountText}
                        onChange={(e) => setAmountText(e.target.value.replace(/[^0-9.,]/g, ""))} // Replace any invalid digit with ""
                        style={{ width: `${Math.max(amountText.length, 1) + 0.5}ch` }}
                    />
                    {" "}EUR
                </h1>

                {/* Show date of latest update*/}
                {ratesData.length > 0 &&
                    <p className="overview-date">
                        Updated {ratesData[0].date.split("-").reverse().join("/")}
                    </p>}
            </div>

            <p className="overview-text">What your euros are worth at the latest rates, and the change since the previous ones.</p>

            {status === "loading" && <p className="overview-empty">Loading rates…</p>}
            {status === "error" && <p className="overview-empty" role="alert">Could not load the rates. Please try again later.</p>}

            {/* Main currencies */}
            <div className="main-grid">
                {mainRates.map((rate) =>
                    <Link to={`/currency/${rate.code}`} className="main-card" key={rate.code}>
                        <span className="main-name">
                            <CurrencyFlag code={rate.code} />
                            {currencyName(rate.code)}
                        </span>
                        <span className="main-value">
                            {formatValue(rate.value * amount)} <span className="main-code">{rate.code}</span>
                        </span>
                        <RateChange rate={rate} />
                    </Link>
                )}
            </div>

            {/* Toolbar with search and sort options, for the table */}
            <div className="sort-bar">
                {/* Search */}
                <search className="search-box">
                    <input
                        type="search"
                        className="search-input"
                        placeholder="Search currency or code…"
                        aria-label="Search currency"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </search>

                {/* Sort buttons: the chosen one is highlighted */}
                <span className="sort-label">Sort by</span>
                <button
                    className={`sort-button ${sortBy === "gain" ? "active" : ""}`}
                    title="Currencies against which the euro rose the most"
                    onClick={() => setSortBy("gain")}
                >
                    ▲ Euro up most
                </button>

                <button
                    className={`sort-button ${sortBy === "loss" ? "active" : ""}`}
                    title="Currencies against which the euro fell the most"
                    onClick={() => setSortBy("loss")}
                >
                    ▼ Euro down most
                </button>
            </div>

            {/* When nothing matches the search with ratesData already loaded*/}
            {ratesData.length > 0 && sortedRates.length === 0 &&
                <p className="overview-empty">No currency matches "{search.trim()}"</p>}

            {/* All the other currencies, one per line */}
            {sortedRates.length > 0 &&
                <table className="rate-table">
                    <thead>
                        <tr>
                            <th>Currency</th>
                            <th className="number">Rate</th>
                            <th className="number">Daily change</th>
                        </tr>
                    </thead>
                    <tbody>
                        {sortedRates.map((rate) =>
                            <tr key={rate.code}>
                                <td>
                                    {/* The link covers the whole line (see .rate-link::after) */}
                                    <Link to={`/currency/${rate.code}`} className="rate-link">
                                        <CurrencyFlag code={rate.code} />
                                        <span className="rate-code">{rate.code}</span>
                                        <span className="rate-name">{currencyName(rate.code)}</span>
                                    </Link>
                                </td>
                                <td className="number">{formatValue(rate.value * amount)}</td>
                                <td className="number"><RateChange rate={rate} /></td>
                            </tr>
                        )}
                    </tbody>
                </table>}

            {/* Footer note under the table */}
            <p className="overview-note">
                The ECB does not publish rates on weekends and public holidays: on those days the last published rates are shown.
            </p>
        </div>
    )
}

export default Overview;
