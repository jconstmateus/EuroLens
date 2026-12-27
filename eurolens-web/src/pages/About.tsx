import "./About.css"
import { FaGithub, FaLinkedin } from "react-icons/fa6";

// About page: what the project is, how to read the rates and where they come from
function About() {
    return (
        <main className="about-box">
            <h1 className="about-title">About EuroLens</h1>
            <p>
                EuroLens shows the euro exchange rates published by the European Central Bank (ECB):
                the latest rate of each currency and its history since 1999.
            </p>

            <h2 className="about-subtitle">How to read the rates</h2>
            <p>
                Each rate means <strong>1 euro = X units of the other currency</strong>.
                When the value goes up, the euro has strengthened against that currency.
            </p>

            <h2 className="about-subtitle">Where the data comes from</h2>
            <p>
                The data is the ECB's{" "}
                <a href="https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html" target="_blank">
                    euro foreign exchange reference rates
                </a>.
                They are published for information purposes only and are not transaction rates,
                so a bank or an exchange office will offer a different value.
            </p>
            <p>
                There are no rates on weekends and public holidays. On those days, EuroLens shows the last published
                ones, and the daily change compares them with the published day before.
            </p>

            <h2 className="about-subtitle">How it was built</h2>
            <ul className="about-list">
                <li><strong>Importer</strong> (.NET): downloads the ECB file, cleans it and adds the new rates</li>
                <li><strong>Database</strong> (PostgreSQL): keeps more than 220,000 rates</li>
                <li><strong>API</strong> (ASP.NET Core): serves the rates to the web app</li>
                <li><strong>Web app</strong> (React and TypeScript): the pages you are seeing</li>
            </ul>
            <div className="about-links">
                <a href="https://github.com/jconstmateus/EuroLens" target="_blank" aria-label="GitHub"><FaGithub /></a>
                <a href="https://www.linkedin.com/in/jmconstantino/" target="_blank" aria-label="LinkedIn"><FaLinkedin /></a>
            </div>
        </main>
    );
}

export default About;
