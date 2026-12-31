import Overview from './pages/Overview/Overview'
import Header from './components/Header'
import CurrencyPage from './pages/Currency/CurrencyPage'
import About from './pages/About/About'
import EurosWorth from './pages/EurosWorth/EurosWorth'
import Insights from './pages/Insights/Insights'

import { BrowserRouter, Routes, Route } from 'react-router'

function App() {
  return (
    <BrowserRouter>
    <Header />
      <Routes>
        <Route path="/" element={<Overview />}/>
        <Route path="/currency/:code?" element={<CurrencyPage />} />
        <Route path="/about" element={<About />} />
        <Route path="/insights/:section?" element={<Insights />} />
        <Route path="/eurosworth" element={<EurosWorth />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App
