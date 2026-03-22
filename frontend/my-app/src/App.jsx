import { Routes, Route } from 'react-router-dom'
import Navbar       from './components/ui/Navbar.jsx'
import HomePage     from './pages/HomePage.jsx'
import ScanPage     from './pages/ScanPage.jsx'
import ResultsPage  from './pages/ResultsPage.jsx'
import ComparePage  from './pages/ComparePage.jsx'

export default function App() {
  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: '#0d1514' }}>
      <Navbar />
      <Routes>
        <Route path="/"        element={<HomePage />}    />
        <Route path="/scan"    element={<ScanPage />}    />
        <Route path="/results" element={<ResultsPage />} />
        <Route path="/compare" element={<ComparePage />} />
      </Routes>
    </div>
  )
}