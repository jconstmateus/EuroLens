import { useNavigate, useParams } from "react-router"
import { useEffect, useState } from "react"
import { AreaChart, Area, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts"
import { currencyInfo } from "../currencyInfo"
import "./CurrencyPage.css"

type Rate = {
    date: string;
    code: string;
    value: number;
    previousValue: number | null;
    changePct: number | null;
};

// Same fields as the Currency record in the API
type Currency = {
    code: string;
    firstDate: string;
    lastDate: string;
    isActive: boolean;
};

// Quick periods to select
const periods = [
    { label: "1M", months: 1 },
    { label: "6M", months: 6 },
    { label: "1Y", months: 12 },
    { label: "5Y", months: 60 },
    { label: "All", months: null },
];

const today = () => new Date().toISOString().slice(0, 10);        // "2026-12-26", the format the API expects

// Get the previous date with the months specified
function monthsBefore(day: string, months: number) {
    const date = new Date(day);
    date.setUTCMonth(date.getUTCMonth() - months);
    return date.toISOString().slice(0, 10);
}

// Format date for under the chart
function formatDay(date: string) {
    return new Date(date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "2-digit", timeZone: "UTC" });
}

// Format date for the tooltip)
function formatFullDate(date: string) {
    return new Date(date).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}

// Format the number (1,000,000.0)
function formatValue(value: number) {
    return value.toLocaleString("en-GB", { maximumFractionDigits: 4 });
}

// History page individual for each currency
function CurrencyPage() {

    const { code = "USD" } = useParams();       // when there is no node, show USD by definition
    const navigate = useNavigate();

    const [currencies, setCurrencies] = useState<Currency[]>([]);       // For the menu in the title
    const [rates, setRates] = useState<Rate[]>([]);                     // Rates shown in the chart
    const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");     // Where the request of the rates is
    const [months, setMonths] = useState<number | null>(12);            // Quick period: starts with 1 year
    const [customDates, setCustomDates] = useState<{ from: string; to: string } | null>(null);   // Dates chosen by hand

    // The periods end today, or on the last day with a rate if the currency no longer exists
    const currency = currencies.find((item) => item.code === code);
    let lastDay = today();
    if (currency && !currency.isActive) {
        lastDay = currency.lastDate;
    }

    // Dates chosen by hand come first
    let fromDate = "1999-01-01";        // First day of the euro
    let toDate = lastDay;
    if (customDates !== null) {         // If there is selected custom dates, get them
        fromDate = customDates.from;
        toDate = customDates.to;
    } else if (months !== null) {       // Else get period fromDate to LastDay
        fromDate = monthsBefore(lastDay, months);
    }

    // List of currencies, only once
    useEffect(() => {

        async function getCurrencies() {
            const result = await fetch('/currencies');
            if (result.ok) setCurrencies(await result.json());
        }

        getCurrencies();

    }, [])

    useEffect(() => {
        let ignore = false;      // true when the currency or the dates changed before this answer arrived

        async function getCurrencyRates() {
            try {
                const result = await fetch(`/rates/${code}/${fromDate}/${toDate}`);
                if (!result.ok) throw new Error();      // If there is an error, go to the catch

                const data = await result.json();
                if (ignore) return;                     // Always after the last await
                setRates(data);
                setStatus("ready");
            } catch {
                if (ignore) return;
                setRates([]);                           // Remove the rates of the previous currency
                setStatus("error");
            }
        }

        getCurrencyRates();

        return () => { ignore = true };

    }, [code, fromDate, toDate])

    // The two groups of the menu
    const activeCurrencies = currencies.filter((item) => item.isActive);
    const oldCurrencies = currencies.filter((item) => !item.isActive);

    // Highlights of the period
    let highest = rates[0];
    let lowest = rates[0];
    let biggestRise = 0;        // In %, stays 0 if the euro never rose
    let biggestRiseDate = "";
    let biggestFall = 0;        // In %, stays 0 if the euro never fell
    let biggestFallDate = "";

    // Go through the days and keep the best ones
    for (const rate of rates) {
        if (rate.value > highest.value) highest = rate;
        if (rate.value < lowest.value) lowest = rate;

        if (rate.changePct === null) continue;      // The first day has no change

        if (rate.changePct > biggestRise) {
            biggestRise = rate.changePct;
            biggestRiseDate = rate.date;
        }
        if (rate.changePct < biggestFall) {
            biggestFall = rate.changePct;
            biggestFallDate = rate.date;
        }
    }

    return (
        <div>
            <h1 className="currency-title">
                1 EUR in{" "}
                {/* Title and currency picker */}
                <span className="currency-picker">
                    {code} <span className="currency-arrow" aria-hidden="true">▾</span>
                    <select
                        className="currency-select"
                        aria-label="Currency"
                        value={code}
                        onChange={(e) => navigate(`/currency/${e.target.value}`)} // If changed, navigate to URL and reload useEffect
                    >
                        <optgroup label="Active">
                            {activeCurrencies.map((item) => (
                                <option key={item.code} value={item.code}>
                                    {item.code} – {currencyInfo[item.code]?.name ?? item.code}
                                </option>
                            ))}
                        </optgroup>
                        <optgroup label="No longer published">
                            {oldCurrencies.map((item) => (
                                <option key={item.code} value={item.code}>
                                    {item.code} – {currencyInfo[item.code]?.name ?? item.code}
                                </option>
                            ))}
                        </optgroup>
                    </select>
                </span>
            </h1>

            {/* Select the custom dates */}
            {/* FROM */}
            <div className="currency-dates">
                <label className="currency-date">
                    From
                    <input
                        className="currency-date-input"
                        type="date"
                        value={fromDate}
                        max={toDate}
                        onChange={(e) => {
                            if (e.target.value) setCustomDates({ from: e.target.value, to: toDate });      // Ignores an empty date
                        }}
                    />
                </label>

                {/* TO */}
                <label className="currency-date">
                    To
                    <input
                        className="currency-date-input"
                        type="date"
                        value={toDate}
                        min={fromDate}
                        onChange={(e) => {
                            if (e.target.value) setCustomDates({ from: fromDate, to: e.target.value });
                        }}
                    />
                </label>

                {/* Quick periods, on the right and the chosen one is highlighted*/}
                <div className="period-buttons">
                    {periods.map((period) => {
                        const isActive = customDates === null && months === period.months;
                        let className = "period-button";
                        if (isActive) className += " active";

                        return (
                            <button
                                key={period.label}
                                className={className}
                                type="button"
                                aria-pressed={isActive}
                                onClick={() => {
                                    setMonths(period.months);
                                    setCustomDates(null);
                                }}
                            >
                                {period.label}
                            </button>
                        );
                    })}
                </div>
            </div>
            
            {/* Message to appear depending on status */}
            {status === "ready" && rates.length === 0 &&
                <p className="currency-empty">No {code} rates in this period</p>}
            {status === "loading" && <p className="currency-empty">Loading rates…</p>}
            {status === "error" && <p className="currency-empty" role="alert">Could not load the rates. Please try again later.</p>}

            {/* Chart */}
            <div className="currency-chart">
                <ResponsiveContainer width="100%" height={350}>
                    <AreaChart data={rates} margin={{ top: 10, right: 10, bottom: 0, left: 0 }}>
                        {/* Colour under the line: cyan fading to nothing */}
                        <defs>
                            <linearGradient id="chart-fill" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="var(--chart-line)" stopOpacity={0.25} />
                                <stop offset="100%" stopColor="var(--chart-line)" stopOpacity={0} />
                            </linearGradient>
                        </defs>

                        <CartesianGrid vertical={false} stroke="var(--chart-grid)" />

                        <XAxis
                            dataKey="date"
                            tickFormatter={formatDay}
                            tick={{ fill: "var(--chart-text)", fontSize: 12 }}
                            tickLine={false}
                            axisLine={false}
                            tickMargin={10}
                            minTickGap={40}
                        />
                       
                        <YAxis
                            domain={["auto", "auto"]}
                            tickFormatter={formatValue}
                            tick={{ fill: "var(--chart-text)", fontSize: 12 }}
                            tickLine={false}
                            axisLine={false}
                            width="auto"
                        />

                        {/* Box with the date and the rate when the mouse is over the chart */}
                        <Tooltip
                            cursor={{ stroke: "var(--chart-cursor)" }}
                            content={({ active, payload, label }) => {
                                if (!active || !payload?.length) return null;
                                return (
                                    <div className="chart-tooltip">
                                        <span className="chart-tooltip-date">{formatFullDate(String(label))}</span>
                                        <span className="chart-tooltip-value">1 EUR = {formatValue(Number(payload[0].value))} {code}</span>
                                    </div>
                                );
                            }}
                        />

                        <Area
                            dataKey="value"
                            stroke="var(--chart-line)"
                            strokeWidth={2}
                            fill="url(#chart-fill)"
                            activeDot={{ r: 5, stroke: "var(--chart-tooltip-bg)", strokeWidth: 2 }}
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </div>

            {/* Highlights of the period, one box each */}
            {rates.length > 0 &&
                <div className="stat-grid">
                    <div className="stat-card">
                        <span className="stat-label">Highest</span>
                        <span className="stat-value">{formatValue(highest.value)}</span>
                        <span className="stat-date">{formatFullDate(highest.date)}</span>
                    </div>

                    <div className="stat-card">
                        <span className="stat-label">Lowest</span>
                        <span className="stat-value">{formatValue(lowest.value)}</span>
                        <span className="stat-date">{formatFullDate(lowest.date)}</span>
                    </div>

                    <div className="stat-card">
                        <span className="stat-label">Euro's biggest daily rise</span>
                        {biggestRise === 0 && <span className="stat-value up">–</span>}
                        {biggestRise !== 0 && <span className="stat-value up">▲ {biggestRise.toFixed(2)}%</span>}
                        {biggestRise !== 0 && <span className="stat-date">{formatFullDate(biggestRiseDate)}</span>}
                    </div>

                    <div className="stat-card">
                        <span className="stat-label">Euro's biggest daily fall</span>
                        {biggestFall === 0 && <span className="stat-value down">–</span>}
                        {biggestFall !== 0 && <span className="stat-value down">▼ {Math.abs(biggestFall).toFixed(2)}%</span>}
                        {biggestFall !== 0 && <span className="stat-date">{formatFullDate(biggestFallDate)}</span>}
                    </div>
                </div>}
        </div>
    );
}

export default CurrencyPage;
