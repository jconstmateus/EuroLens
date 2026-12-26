import { useEffect, useState } from "react"
import { Link } from "react-router"
import { currencyInfo } from "../currencyInfo"
import CurrencyFlag from "../components/CurrencyFlag"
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
    return value.toLocaleString("en-GB", { maximumFractionDigits: 4 });
}


function Overview() {

    // Constantes
    const [ratesData, setRatesData] = useState<Rate[]>([]);
    const [sortBy, setSortBy] = useState<SortOption>("gain");     // Starts with sorting by higher gain
    const [search, setSearch] = useState("");                     // Starts empty 
    const [amountText, setAmountText] = useState("1");            // Amount of euros to convert starts with 1, text
    const amount = Number(amountText.replace(",", ".")) || 0;     // accepts "2,5" as well as "2.5", or if none it's 0


    useEffect(() => {

        async function getLatestRates() {
            const result = await fetch('/rates/latest');
            const data = await result.json();
            setRatesData(data);
        }

        getLatestRates();

    }, [])


    const searchText = search.trim().toLowerCase();
    const filteredRates = ratesData.filter((rate) => // Search with the code and name of currency
        currencyName(rate.code).toLowerCase().includes(searchText) ||
        rate.code.toLowerCase().includes(searchText)
    );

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
                    {" "}<span className="overview-highlight">EUR</span>
                </h1>

                {/* Show date of latest update*/}
                {ratesData.length > 0 &&
                    <p className="overview-date">
                        Updated {ratesData[0].date.split("-").reverse().join("/")}
                    </p>}
            </div>

            {/* Toolbar with search and sort options */}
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

            {/* Display of each rates*/}
            <div className="rate-grid">
                {sortedRates.map((rate) =>
                    <Link to={`/currency/${rate.code}`} className="rate-card" key={rate.code}>
                        {/* Flag on left */}
                        <CurrencyFlag code={rate.code} />

                        {/* Name and today's rate on right*/}
                        <div className="rate-text">
                            <span className="rate-name">{currencyName(rate.code)}</span>
                            <span className="rate-value">{formatValue(rate.value * amount)} {rate.code}</span>
                        </div>

                        {/* Change from the previous published day on far right" */}
                        {rate.changePct !== null &&
                            <span
                                className={`rate-change ${rate.changePct > 0 ? "up" : rate.changePct < 0 ? "down" : "flat"}`}
                                title={`Change of the EUR/${rate.code} rate. Previous day: 1 EUR = ${rate.previousValue} ${rate.code}`}
                            >
                                {rate.changePct > 0 ? "▲" : rate.changePct < 0 ? "▼" : "•"} {Math.abs(rate.changePct).toFixed(2)}%
                            </span>}
                    </Link>
                )}
            </div>

            {/* Footer note under the boxes */}
            <p className="overview-note">
                The ECB does not publish rates on weekends and public holidays: on those days the last published rates are shown.
            </p>
        </div>
    )
}

export default Overview;
