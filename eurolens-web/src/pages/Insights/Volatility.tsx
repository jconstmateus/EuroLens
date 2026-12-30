import { useEffect, useState } from "react"
import { currencyInfo } from "../../currencyInfo"
import { today, monthsBefore } from "../../dates"
import { BarChart, Bar, LabelList, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts"

// Same fields as the Volatility record in the API
type CurrencyVolatility = {
    code: string;
    value: number;
};

// Quick periods to select
const periods = [
    { label: "1Y", months: 12 },
    { label: "5Y", months: 60 },
    { label: "All", months: null },
];

// Section of the Insights page: how much each currency typically moves in one day, over a period
function Volatility() {

    const [volatilities, setVolatilities] = useState<CurrencyVolatility[]>([]);     // Already sorted by the API, highest first
    const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
    const [months, setMonths] = useState<number | null>(60);                // Period: starts with 5 years

    const toDate = today();
    let fromDate = "1999-01-01";        // First day of the euro
    if (months !== null) {
        fromDate = monthsBefore(toDate, months);
    }

    useEffect(() => {
        let ignore = false;      // true when the period changed before this answer arrived

        async function getVolatilities() {
            try {
                const result = await fetch(`/volatility/${fromDate}/${toDate}`);
                if (!result.ok) throw new Error();

                const data = await result.json();
                if (ignore) return;
                setVolatilities(data);
                setStatus("ready");

            } catch {
                if (ignore) return;
                setVolatilities([]);
                setStatus("error");
            }
        }

        getVolatilities();

        return () => { ignore = true };

    }, [fromDate, toDate])

    return (
        <section>
            <h1 className="insights-title">
                Euro's <span className="insights-highlight">volatility</span>
            </h1>
            <p className="insights-text">
                How much the euro typically moves against each currency in one day.
                The higher the value, the less stable the currency has been during the selected period.
            </p>

            {/* Periods: the chosen one is highlighted */}
            <div className="insights-periods">
                {periods.map((period) => {
                    const isActive = months === period.months;
                    let className = "period-button";
                    if (isActive) className += " active";

                    return (
                        <button
                            key={period.label}
                            className={className}
                            type="button"
                            aria-pressed={isActive}
                            onClick={() => setMonths(period.months)}
                        >
                            {period.label}
                        </button>
                    );
                })}
            </div>

            {/* Message to appear depending on status */}
            {status === "loading" && <p>Loading volatility…</p>}
            {status === "error" && <p role="alert">Could not load the volatility. Please try again later.</p>}

            {/* Typical daily move of each currency, one bar each */}
            {volatilities.length > 0 &&
                <div className="insights-chart">
                    <ResponsiveContainer width="100%" height={750}>
                        <BarChart data={volatilities} layout="vertical" margin={{ top: 0, right: 60, bottom: 0, left: 0 }}>
                            {/* Hidden: each bar already has its value next to it */}
                            <XAxis type="number" hide />
                            <YAxis
                                type="category"
                                dataKey="code"
                                interval={0}
                                tick={{ fill: "var(--text-h)", fontSize: 13 }}
                                tickLine={false}
                                axisLine={false}
                                width={50}
                            />

                            {/* Box with the name of the currency when the mouse is over its bar */}
                            <Tooltip
                                cursor={{ fill: "var(--surface-strong)", stroke: "none" }}
                                content={({ active, payload, label }) => {
                                    if (!active || !payload?.length) return null;
                                    return (
                                        <div className="chart-tooltip">
                                            <span className="chart-tooltip-date">{currencyInfo[String(label)]?.name ?? label}</span>
                                            <span className="chart-tooltip-value">{Number(payload[0].value).toFixed(2)}% per day</span>
                                        </div>
                                    );
                                }}
                            />

                            <Bar dataKey="value" fill="var(--accent)" barSize={14} radius={[0, 4, 4, 0]}>
                                <LabelList
                                    dataKey="value"
                                    position="right"
                                    formatter={(value) => `${Number(value).toFixed(2)}%`}
                                    fill="var(--text)"
                                    fontSize={13}
                                />
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>}
        </section>
    );
}

export default Volatility;
