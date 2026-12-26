import logo from "../assets/logo_dark_cropped.png";
import "./Header.css"

// Top bar shown on every page: logo on the left, links to the pages on the right
function Header() {

    return (
        <nav className="nav">
            {/* Clicking the logo goes back to the home page */}
            <a href="/" className="nav-home">
                <img className="nav-logo" src={logo} alt="EuroLens logo" />
            </a>

            {/* The links are a list: one <li> per link (only Overview exists for now) */}
            <ul className="nav-links">
                <li><a href="/">Overview</a></li>
                <li><a href="#">History</a></li>
                <li><a href="#">About</a></li>
            </ul>
        </nav>
    );
}

export default Header;
