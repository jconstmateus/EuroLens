import { useParams } from "react-router"
import { useEffect, useState } from "react"
import { AreaChart, Area, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts"
import "./CurrencyPage.css"

type Rate = {
    date: string;
    code: string;
    value: number;
    previousValue: number | null;
    changePct: number | null;
};

// "2026-12-24" -> "24 Dec 26" (under the chart)
function formatDay(date: string) {
    return new Date(date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "2-digit", timeZone: "UTC" });
}

// "2026-12-24" -> "Thu, 24 Dec 2026" (in the tooltip)
function formatFullDate(date: string) {
    return new Date(date).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}

function formatValue(value: number) {
    return value.toLocaleString("en-GB", { maximumFractionDigits: 4 });
}

// History page individual for each currency
function CurrencyPage() {

    const [ratesData, setRatesData] = useState<Rate[]>([]);
    const { code } = useParams();

    // Shows the last months in the chart, until today
    function showLastMonths(months: number) {
        const date = new Date();
        setToDate(date.toISOString().slice(0, 10));
        date.setMonth(date.getMonth() - months);
        setFromDate(date.toISOString().slice(0, 10));
    }


    const [fromDate, setFromDate] = useState(() => {              // Starts 1 year ago
        const date = new Date();
        date.setFullYear(date.getFullYear() - 1);
        return date.toISOString().slice(0, 10);                   // The format the API expects
    });

    const [toDate, setToDate] = useState(() => new Date().toISOString().slice(0, 10));   // Starts today

    useEffect(() => {

        async function getCurrencyRates() {
            const result = await fetch(`/rates/${code}/${fromDate}/${toDate}`);
            const data = await result.json();
            setRatesData(data);
        }

        getCurrencyRates();

    }, [code, fromDate, toDate])

    return (
        <div>
            <h1 className="currency-title">1 EUR in <span className="currency-highlight">{code}</span></h1>

            {/* Period shown in the chart */}
            <div className="currency-dates">
                <label className="currency-date">
                    From
                    <input
                        className="currency-date-input"
                        type="date"
                        value={fromDate}
                        max={toDate}
                        onChange={(e) => 
                            { if (e.target.value) 
                                setFromDate(e.target.value) }}   // Ignores an empty date
                    />
                </label>

                <label className="currency-date">
                    To
                    <input
                        className="currency-date-input"
                        type="date"
                        value={toDate}
                        min={fromDate}
                        onChange={(e) => 
                            { if (e.target.value) 
                                setToDate(e.target.value) }}
                    />
                </label>

                {/* Quick periods, on the right */}
                <div className="period-buttons">
                    <button 
                        className="period-button"
                        type="button" onClick={() => 
                            showLastMonths(1)}>
                        1M
                    </button>

                    <button 
                        className="period-button"
                        type="button" onClick={() => 
                            showLastMonths(6)}>
                        6M
                    </button>

                    <button 
                        className="period-button"
                        type="button" onClick={() => 
                            showLastMonths(12)}>
                        1Y
                    </button>

                    <button 
                        className="period-button"
                        type="button" onClick={() => 
                            showLastMonths(60)}>
                        5Y
                    </button>

                    <button
                        className="period-button"
                        type="button"
                        onClick={() => {
                            setFromDate("1999-01-01");
                            setToDate(new Date().toISOString().slice(0, 10));
                        }}
                    >
                        All
                    </button>
                </div>
            </div>

            <div className="currency-chart">
                <ResponsiveContainer width="100%" height={350}>
                    <AreaChart data={ratesData} margin={{ top: 10, right: 10, bottom: 0, left: 0 }}>
                        {/* Colour under the line: cyan fading to nothing */}
                        <defs>
                            <linearGradient id="chart-fill" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="var(--chart-line)" stopOpacity={0.25} />
                                <stop offset="100%" stopColor="var(--chart-line)" stopOpacity={0} />
                            </linearGradient>
                        </defs>

                        {/* Horizontal lines only, very faint */}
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
                        {/* domain auto: starts near the lowest rate instead of 0, otherwise the line looks flat */}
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
                            content={({ active, payload, label }) =>
                                active && payload?.length ? (
                                    <div className="chart-tooltip">
                                        <span className="chart-tooltip-date">{formatFullDate(String(label))}</span>
                                        <span className="chart-tooltip-value">1 EUR = {formatValue(Number(payload[0].value))} {code}</span>
                                    </div>
                                ) : null
                            }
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
        </div>
    );
}

export default CurrencyPage;
