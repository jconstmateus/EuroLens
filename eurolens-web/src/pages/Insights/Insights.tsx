import Volatility from "./Volatility"
import UnusualDays from "./UnusualDays";
import "./Insights.css"
import { useParams, NavLink } from "react-router";


// Insights page: compares all the currencies. Each section is a component of its own, in this folder
function Insights() {

const { section = "volatility" } = useParams();     // without a section, show volatility

return (
    <div className="insights">
        <nav className="insights-tabs">
            <NavLink to="/insights" end>Volatility</NavLink>
            <NavLink to="/insights/unusual-days">Unusual days</NavLink>
        </nav>
        
        {section === "volatility" && <Volatility />}
        {section === "unusual-days" && <UnusualDays />}
    </div>
);

}

export default Insights;
