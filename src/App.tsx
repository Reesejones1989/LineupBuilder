import { Routes, Route, Link } from "react-router-dom";
import RosterPage from "./pages/RosterPage";
import LineupBuilder from "./pages/LineupBuilder";
import "./App.css";

function App() {
  return (
    <div className="app">
      {/* 🔝 Navigation */}
      <nav className="nav">
        <h2>7v7 Lineup Builder</h2>

        <div className="nav-links">
          <Link to="/">Roster</Link>
          <Link to="/builder">Lineup Builder</Link>
        </div>
      </nav>

      {/* 📄 Pages */}
      <Routes>
        <Route path="/" element={<RosterPage />} />
        <Route path="/builder" element={<LineupBuilder />} />
      </Routes>
    </div>
  );
}

export default App;