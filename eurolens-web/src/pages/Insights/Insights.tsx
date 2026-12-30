import Volatility from "./Volatility"
import "./Insights.css"

// Insights page: compares all the currencies. Each section is a component of its own, in this folder
function Insights() {
    return (
        <div className="insights">
            <Volatility />
        </div>
    );
}

export default Insights;
