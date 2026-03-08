import React from 'react';
import { Link } from 'react-router-dom';

const LandingPage = () => {
  return (
    <div className="landing-page">
      {/* Hero Section */}
      <section className="hero section-padding" style={{ background: 'linear-gradient(135deg, #f0fdf4 0%, #ffffff 100%)', borderBottom: '1px solid var(--border)' }}>
        <div className="container animate-fade-in text-mobile-center">
          <h1 style={{ fontSize: 'clamp(2.5rem, 8vw, 3.5rem)', fontWeight: 800, lineHeight: 1.2 }}>
            AI Powered Crop Insurance <br /><span>Claim Verification</span>
          </h1>
          <p className="description" style={{ fontSize: '1.2rem', maxWidth: '700px', fontWeight: 400 }}>
            Empowering farmers with instant, transparent, and accurate AI-driven damage assessment. 
            Skip the weeks of waiting and get your claims verified in seconds.
          </p>
          <div className="flex flex-mobile-col items-mobile-center gap-4">
            <Link to="/submit" className="btn btn-primary" style={{ padding: '16px 40px', fontSize: '1.1rem' }}>
              Start Claim Verification
            </Link>
            <Link to="/dashboard" className="btn btn-outline" style={{ padding: '16px 40px', fontSize: '1.1rem' }}>
              Officer Dashboard
            </Link>
          </div>
        </div>
      </section>

      {/* Problem Section */}
      <section className="section-padding">
        <div className="container">
          <div className="flex flex-mobile-col items-center gap-8" style={{ flexDirection: 'row-reverse' }}>
            <div style={{ flex: 1 }}>
              <h2 style={{ fontSize: '2.5rem' }}>The Problem Farmers Face</h2>
              <p className="description">
                Traditional crop insurance claims are plagued by slow manual inspections, high administrative costs, 
                and lack of transparency. Farmers often wait weeks for an officer to visit the field, 
                leaving them without financial support during critical periods.
              </p>
              <ul style={{ listStyle: 'none', padding: 0 }}>
                <li style={{ marginBottom: '12px', display: 'flex', alignItems: 'center' }}>
                  <span style={{ color: 'var(--primary)', marginRight: '10px', fontSize: '1.2rem' }}>✓</span> 
                  Slow processing times (up to 30 days)
                </li>
                <li style={{ marginBottom: '12px', display: 'flex', alignItems: 'center' }}>
                  <span style={{ color: 'var(--primary)', marginRight: '10px', fontSize: '1.2rem' }}>✓</span> 
                  Lack of objective evidence for small farmers
                </li>
                <li style={{ marginBottom: '12px', display: 'flex', alignItems: 'center' }}>
                  <span style={{ color: 'var(--primary)', marginRight: '10px', fontSize: '1.2rem' }}>✓</span> 
                  Susceptibility to fraud and human error
                </li>
              </ul>
            </div>
            <div className="card" style={{ flex: 1, height: '400px', background: '#ecfdf5', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
               <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '4rem' }}>🌾</div>
                  <h3 style={{ color: 'var(--secondary)' }}>Manual Inspection Lag</h3>
               </div>
            </div>
          </div>
        </div>
      </section>

      {/* Solutions / Features */}
      <section className="section-padding" style={{ background: '#f8fafc' }}>
        <div className="container">
          <h2 className="text-center" style={{ marginBottom: '50px' }}>How AgriClaim AI Helps</h2>
          <div className="flex gap-4" style={{ flexWrap: 'wrap' }}>
            <div className="card" style={{ flex: '1 1 300px' }}>
              <div style={{ fontSize: '2rem', marginBottom: '15px' }}>📸</div>
              <h4 className="mb-4">Instant Analysis</h4>
              <p className="text-muted">Upload photos of crop damage and receive a simulated AI audit in real-time.</p>
            </div>
            <div className="card" style={{ flex: '1 1 300px' }}>
              <div style={{ fontSize: '2rem', marginBottom: '15px' }}>⚖️</div>
              <h4 className="mb-4">Fraud Protection</h4>
              <p className="text-muted">Automatically detects duplicate image submissions to prevent fraudulent claims.</p>
            </div>
            <div className="card" style={{ flex: '1 1 300px' }}>
              <div style={{ fontSize: '2rem', marginBottom: '15px' }}>📈</div>
              <h4 className="mb-4">Smart Analytics</h4>
              <p className="text-muted">Visualizes damage severity and historical data for insurance officers.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
