import Overview from './pages/Overview'
import Header from './components/Header'
import CurrencyPage from './pages/CurrencyPage'

import { BrowserRouter, Routes, Route } from 'react-router'

function App() {
  return (
    <BrowserRouter>
    <Header />
      <Routes>
        <Route path="/" element={<Overview />}/>
        <Route path="/currency/:code?" element={<CurrencyPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App
