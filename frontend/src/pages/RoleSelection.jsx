import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLang } from '../context/LanguageContext';

const LANGUAGES = [
  { code: 'en', native: 'English', emoji: '🇬🇧', desc: 'English' },
  { code: 'ta', native: 'தமிழ்', emoji: '🌾', desc: 'Tamil' },
  { code: 'hi', native: 'हिन्दी', emoji: '🇮🇳', desc: 'Hindi' },
];

const RoleSelection = () => {
  const navigate = useNavigate();
  const { lang, changeLang, t } = useLang();
  const [hovered, setHovered] = useState(null);

  // Step 1: Language not yet chosen → show language selector
  if (!lang) {
    return (
      <div
        className="container section-padding animate-fade-in"
        style={{
          maxWidth: '700px',
          minHeight: '80vh',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          textAlign: 'center',
        }}
      >
        <div style={{ fontSize: '3.5rem', marginBottom: '1.5rem' }}>🌾</div>
        <h1
          style={{
            fontSize: 'clamp(1.8rem, 5vw, 2.8rem)',
            fontWeight: 800,
            color: 'var(--secondary)',
            marginBottom: '1rem',
          }}
        >
          AgriClaim <span style={{ color: 'var(--primary)' }}>AI</span>
        </h1>

        {/* Trilingual heading */}
        <p style={{ fontSize: '1.15rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Choose your language</p>
        <p style={{ fontSize: '1.05rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>உங்கள் மொழியை தேர்வு செய்யுங்கள்</p>
        <p style={{ fontSize: '1.05rem', color: 'var(--text-muted)', marginBottom: '2.5rem' }}>अपनी भाषा चुनें</p>

        <div className="flex gap-6" style={{ flexWrap: 'wrap', justifyContent: 'center', width: '100%' }}>
          {LANGUAGES.map(({ code, native, emoji, desc }) => (
            <button
              key={code}
              onClick={() => changeLang(code)}
              onMouseEnter={() => setHovered(code)}
              onMouseLeave={() => setHovered(null)}
              style={{
                flex: '1 1 160px',
                maxWidth: '200px',
                padding: '2rem 1.5rem',
                borderRadius: '16px',
                border: `2px solid ${hovered === code ? 'var(--primary)' : 'var(--border)'}`,
                background: hovered === code ? 'var(--primary)' : '#fff',
                color: hovered === code ? '#fff' : 'var(--text-main)',
                cursor: 'pointer',
                transition: 'all 0.25s ease',
                boxShadow: hovered === code ? 'var(--shadow)' : 'none',
                transform: hovered === code ? 'translateY(-4px)' : 'none',
              }}
            >
              <div style={{ fontSize: '2.2rem', marginBottom: '0.75rem' }}>{emoji}</div>
              <div style={{ fontSize: '1.4rem', fontWeight: 800, fontFamily: 'inherit', marginBottom: '0.25rem' }}>
                {native}
              </div>
              <div style={{ fontSize: '0.85rem', opacity: 0.75 }}>{desc}</div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  // Step 2: Language chosen → show role selection
  return (
    <div
      className="container section-padding animate-fade-in"
      style={{ maxWidth: '900px', minHeight: '80vh', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}
    >
      <div className="text-left text-mobile-center mb-12">
        <h1
          style={{ fontSize: 'clamp(2.5rem, 8vw, 4rem)', fontWeight: 800, color: 'var(--secondary)', marginBottom: '1.5rem' }}
        >
          {t('role_welcome')} <span style={{ color: 'var(--primary)' }}>AI</span>
        </h1>
        <p className="description" style={{ fontSize: '1.25rem', maxWidth: '700px', marginBottom: '3rem' }}>
          {t('role_subtitle')}
        </p>
      </div>

      <div className="flex flex-mobile-col gap-8">
        {/* Farmer Portal */}
        <div
          className="card portal-card text-center"
          style={{ flex: 1, padding: '3rem 2rem' }}
          onClick={() => navigate('/submit')}
        >
          <span className="portal-icon">🚜</span>
          <h3 className="mb-2">{t('role_farmer_title')}</h3>
          <p className="description" style={{ fontSize: '0.9rem', marginBottom: '1.5rem' }}>{t('role_farmer_desc')}</p>
          <button className="btn btn-primary w-full">{t('role_farmer_btn')}</button>
        </div>

        {/* Officer Portal */}
        <div
          className="card portal-card text-center"
          style={{ flex: 1, padding: '3rem 2rem' }}
          onClick={() => navigate('/login')}
        >
          <span className="portal-icon">🏦</span>
          <h2 style={{ marginBottom: '1rem' }}>{t('role_officer_title')}</h2>
          <p className="description" style={{ fontSize: '1rem' }}>{t('role_officer_desc')}</p>
          <button className="btn btn-outline w-full mt-4">{t('role_officer_btn')}</button>
        </div>
      </div>
    </div>
  );
};

export default RoleSelection;
