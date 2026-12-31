import { useEffect, useState } from "react"
import { currencyInfo } from "../../currencyInfo"
import CurrencyFlag from "../../components/CurrencyFlag"

// Same fields as the UnusualDay record in the API
type UnusualDay = {
    date: string;
    code: string;
    changePct: number;
    timesNormal: number;
};

// "2015-01-15" -> "15 Jan 2015"
function formatDate(date: string) {
    return new Date(date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}

// Section of the Insights page: the days when a currency moved far more than usual
function UnusualDays() {

    const [unusualDays, setUnusualDays] = useState<UnusualDay[]>([]);       // Already sorted by the API, most unusual first
    const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

    // Only once, when the page opens
    useEffect(() => {

        async function getUnusualDays() {
            try {
                const result = await fetch("/unusual-days");
                if (!result.ok) throw new Error();

                const data = await result.json();
                setUnusualDays(data);
                setStatus("ready");
            } catch {
                setStatus("error");
            }
        }

        getUnusualDays();

    }, [])

    return (
        <section>
            <h1 className="insights-title">
                Euro's <span className="insights-highlight">unusual days</span>
            </h1>
            <p className="insights-text">
                The 10 days since 1999 when the euro rose or fell far more than usual against a currency.
            </p>

            {/* Message to appear depending on status */}
            {status === "loading" && <p>Loading unusual days…</p>}
            {status === "error" && <p role="alert">Could not load the unusual days. Please try again later.</p>}

            {/* One line per day */}
            {unusualDays.length > 0 &&
                <table className="rate-table insights-table">
                    <thead>
                        <tr>
                            <th>Date</th>
                            <th>Currency</th>
                            <th className="number">Euro's change</th>
                            <th className="number">Times normal</th>
                        </tr>
                    </thead>
                    <tbody>
                        {unusualDays.map((day) => {
                            let direction = "up";
                            let symbol = "▲";
                            if (day.changePct < 0) {
                                direction = "down";
                                symbol = "▼";
                            }

                            return (
                                <tr key={day.code + day.date}>
                                    <td className="insights-date">{formatDate(day.date)}</td>
                                    <td>
                                        <span className="insights-currency">
                                            <CurrencyFlag code={day.code} />
                                            <span className="rate-code">{day.code}</span>
                                            <span className="rate-name">{currencyInfo[day.code]?.name}</span>
                                        </span>
                                    </td>
                                    <td className="number">
                                        <span className={`rate-change ${direction}`}>
                                            {symbol} {Math.abs(day.changePct).toFixed(2)}%
                                        </span>
                                    </td>
                                    <td className="number">{day.timesNormal.toFixed(1)}×</td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>}
        </section>
    );
}

export default UnusualDays;
