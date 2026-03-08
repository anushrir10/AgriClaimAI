import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import RoleSelection from './pages/RoleSelection';
import ClaimForm from './pages/ClaimForm';
import ReportPage from './pages/ReportPage';
import OfficerDashboard from './pages/OfficerDashboard';
import OfficerLogin from './pages/OfficerLogin';
import ConfirmationPage from './pages/ConfirmationPage';

function App() {
  return (
    <Router>
      <div className="app-wrapper">
        <nav>
          <div className="container">
            <Link to="/" className="logo">
              AgriClaim <span>AI</span>
            </Link>
            <div className="nav-links flex gap-4 items-center">
               <Link to="/" className="btn btn-outline" style={{ padding: '8px 20px', fontSize: '0.9rem', border: 'none', color: 'var(--text-muted)' }}>Home</Link>
               <Link to="/submit" className="btn btn-outline" style={{ padding: '8px 20px', fontSize: '0.9rem' }}>Start Claim Verification</Link>
               <Link to="/login" className="btn btn-primary" style={{ padding: '8px 20px', fontSize: '0.9rem' }}>Officer Login</Link>
            </div>
          </div>
        </nav>

        <main style={{ minHeight: '80vh' }}>
          <Routes>
            <Route path="/" element={<RoleSelection />} />
            <Route path="/submit" element={<ClaimForm />} />
            <Route path="/report/:id" element={<ReportPage />} />
            <Route path="/login" element={<OfficerLogin />} />
            <Route path="/dashboard" element={<OfficerDashboard />} />
            <Route path="/confirmation/:id" element={<ConfirmationPage />} />
          </Routes>
        </main>

        <footer style={{ padding: '60px 0', borderTop: '1px solid var(--border)', background: '#fff', marginTop: '100px' }}>
          <div className="container text-center">
            <p className="logo" style={{ fontSize: '1.2rem', justifyContent: 'center', marginBottom: '1rem' }}>
              AgriClaim <span>AI</span>
            </p>
            <p className="text-muted" style={{ fontSize: '0.9rem' }}>&copy; 2026 AgriClaim AI Portal – Secure Crop Insurance Verification</p>
          </div>
        </footer>
      </div>
    </Router>
  );
}

export default App;
