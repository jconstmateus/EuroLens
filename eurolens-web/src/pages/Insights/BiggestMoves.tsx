import { useEffect, useState } from "react";
import { today, monthsBefore } from "../../dates"
import { currencyInfo } from "../../currencyInfo"
import CurrencyFlag from "../../components/CurrencyFlag"

// Same fields as the BiggestMove record in the API
type BiggestMove = {
    code: string;
    changePct: number;
};

// Quick periods to select
const periods = [
    { label: "1M", months: 1 },
    { label: "6M", months: 6 },
    { label: "1Y", months: 12 },
    { label: "5Y", months: 60 },
    { label: "All", months: null },
];


// Section of the Insights page: how much the euro rose or fell against each currency, over a period
function BiggestMoves() {

    const [biggestMoves, setBiggestMoves] = useState<BiggestMove[]>([]);       // Already sorted by the API, biggest rise first
    const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
    const [months, setMonths] = useState<number | null>(12);                // Period: starts with 1 year

    const toDate = today();
    let fromDate = "1999-01-01";        // First day of the euro
    if (months !== null) {
        fromDate = monthsBefore(toDate, months);
    }

    useEffect(() => {
        let ignore = false;      // true when the period changed before this answer arrived

        async function getBiggestMoves() {
            try {
                const result = await fetch(`/biggest-moves/${fromDate}/${toDate}`);
                if (!result.ok) throw new Error();

                const data = await result.json();
                if (ignore) return;
                setBiggestMoves(data);
                setStatus("ready");

            } catch {
                if (ignore) return;
                setBiggestMoves([]);
                setStatus("error");
            }
        }

        getBiggestMoves();

        return () => { ignore = true };

    }, [fromDate, toDate])

    const rises = biggestMoves.filter((move) => move.changePct > 0).slice(0, 5);
    const falls = biggestMoves.filter((move) => move.changePct < 0).toReversed().slice(0, 5);

    return (
        <section>
            <h1 className="insights-title">
                Euro's <span className="insights-highlight">biggest moves</span>
            </h1>
            <p className="insights-text">
                The currencies against which the euro rose and fell the most over the selected period.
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
            {status === "loading" && <p>Loading biggest moves...</p>}
            {status === "error" && <p role="alert">Could not load the biggest moves. Please try again later.</p>}
            
            <div className="insights-rankings">
            {/* Table with highest raise */}
            <table className="rate-table insights-table">
                <thead>
                    <tr>
                        <th> Euro rose most </th>
                        <th className="number">Change</th>
                    </tr>
                </thead>
                
                <tbody>
                    {rises.map((move) =>
                        <tr key={move.code}>
                            <td>
                                <span className="insights-currency">
                                    <CurrencyFlag code={move.code} />
                                    <span className="rate-code">{move.code}</span>
                                    <span className="rate-name">{currencyInfo[move.code]?.name}</span>
                                </span>
                            </td>
                            <td className="number">
                                <span className="rate-change up">▲ {move.changePct.toFixed(2)}%</span>
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>

            {/* Table with lowest raise */}
            <table className="rate-table insights-table">
                <thead>
                    <tr>
                        <th> Euro rose least </th>
                        <th className="number">Change</th>
                    </tr>
                </thead>
                
                <tbody>
                    {falls.map((move) =>
                        <tr key={move.code}>
                            <td>
                                <span className="insights-currency">
                                    <CurrencyFlag code={move.code} />
                                    <span className="rate-code">{move.code}</span>
                                    <span className="rate-name">{currencyInfo[move.code]?.name}</span>
                                </span>
                            </td>
                            <td className="number">
                                <span className="rate-change up"> ▼ {move.changePct.toFixed(2)}%</span>
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
        </section>
    );
}

export default BiggestMoves;
