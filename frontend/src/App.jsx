import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { LanguageProvider, useLang } from './context/LanguageContext';
import RoleSelection from './pages/RoleSelection';
import ClaimForm from './pages/ClaimForm';
import ReportPage from './pages/ReportPage';
import OfficerDashboard from './pages/OfficerDashboard';
import OfficerLogin from './pages/OfficerLogin';
import ConfirmationPage from './pages/ConfirmationPage';

const LANGS = [
  { code: 'en', label: 'EN' },
  { code: 'ta', label: 'த' },
  { code: 'hi', label: 'हि' },
];

const NavBar = () => {
  const { t, lang, changeLang } = useLang();
  return (
    <nav>
      <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Link to="/" className="logo">
          AgriClaim <span>AI</span>
        </Link>
        <div className="nav-links flex gap-4 items-center" style={{ flexWrap: 'wrap' }}>
          <Link to="/" className="btn btn-outline" style={{ padding: '8px 20px', fontSize: '0.9rem', border: 'none', color: 'var(--text-muted)' }}>{t('nav_home')}</Link>
          <Link to="/submit" className="btn btn-outline" style={{ padding: '8px 20px', fontSize: '0.9rem' }}>{t('nav_start_claim')}</Link>
          <Link to="/login" className="btn btn-primary" style={{ padding: '8px 20px', fontSize: '0.9rem' }}>{t('nav_officer_login')}</Link>

          {/* Language Switcher */}
          <div style={{ display: 'flex', gap: '4px', background: 'var(--bg-main)', borderRadius: '8px', padding: '4px', border: '1px solid var(--border)' }}>
            {LANGS.map(({ code, label }) => (
              <button
                key={code}
                onClick={() => changeLang(code)}
                style={{
                  background: lang === code ? 'var(--primary)' : 'transparent',
                  color: lang === code ? '#fff' : 'var(--text-muted)',
                  border: 'none',
                  borderRadius: '5px',
                  padding: '5px 10px',
                  fontSize: '0.85rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  fontFamily: 'inherit',
                  minWidth: '32px',
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </nav>
  );
};

const Footer = () => {
  const { t } = useLang();
  return (
    <footer style={{ padding: '60px 0', borderTop: '1px solid var(--border)', background: '#fff', marginTop: '100px' }}>
      <div className="container text-center">
        <p className="logo" style={{ fontSize: '1.2rem', justifyContent: 'center', marginBottom: '1rem' }}>
          AgriClaim <span>AI</span>
        </p>
        <p className="text-muted" style={{ fontSize: '0.9rem' }}>{t('footer_copy')}</p>
      </div>
    </footer>
  );
};

function AppContent() {
  return (
    <Router>
      <div className="app-wrapper">
        <NavBar />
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
        <Footer />
      </div>
    </Router>
  );
}

function App() {
  return (
    <LanguageProvider>
      <AppContent />
    </LanguageProvider>
  );
}

export default App;
