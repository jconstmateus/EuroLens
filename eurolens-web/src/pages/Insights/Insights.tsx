import Volatility from "./Volatility"
import UnusualDays from "./UnusualDays";
import "./Insights.css"
import { useParams, NavLink } from "react-router";
import BiggestMoves from "./BiggestMoves";


// Insights page: compares all the currencies. Each section is a component of its own, in this folder
function Insights() {

const { section = "volatility" } = useParams();     // without a section, show volatility

return (
    <div className="insights">
        <nav className="insights-tabs">
            <NavLink to="/insights" end>Volatility</NavLink>
            <NavLink to="/insights/unusual-days">Unusual days</NavLink>
            <NavLink to="/insights/biggest-moves">Biggest moves</NavLink>
        </nav>
        
        {section === "volatility" && <Volatility />}
        {section === "unusual-days" && <UnusualDays />}
        {section === "biggest-moves" && <BiggestMoves />}
    </div>
);

}

export default Insights;
