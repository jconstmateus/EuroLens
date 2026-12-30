import Overview from './pages/Overview'
import Header from './components/Header'
import CurrencyPage from './pages/CurrencyPage'
import About from './pages/About'
import EurosWorth from './pages/EurosWorth'
import Insights from './pages/Insights'

import { BrowserRouter, Routes, Route } from 'react-router'

function App() {
  return (
    <BrowserRouter>
    <Header />
      <Routes>
        <Route path="/" element={<Overview />}/>
        <Route path="/currency/:code?" element={<CurrencyPage />} />
        <Route path="/about" element={<About />} />
        <Route path="/insights" element={<Insights />} />
        <Route path="/eurosworth" element={<EurosWorth />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App
