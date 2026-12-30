import logo from "../assets/logo_dark_cropped.png";
import "./Header.css"
import { Link, NavLink } from "react-router";

// Top bar shown on every page: logo on the left, links to the pages on the right
function Header() {

    return (
        <nav className="nav">
            {/* Clicking the logo goes back to the home page */}
            <Link to = "/" className="nav-home">
                <img className="nav-logo" src={logo} alt="EuroLens logo" />
            </Link>

            <ul className="nav-links">
                <li><NavLink to="/">Overview</NavLink></li>
                <li><NavLink to="/currency">History</NavLink></li>      
                <li><NavLink to="/insights">Insights</NavLink></li>
                <li><NavLink to="/eurosworth">Euro's worth</NavLink></li>
                <li><NavLink to="/about">About</NavLink></li>
            </ul>
        </nav>
    );
}

export default Header;
 