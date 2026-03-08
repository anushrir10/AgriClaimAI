import React from 'react';
import { useNavigate } from 'react-router-dom';

const RoleSelection = () => {
  const navigate = useNavigate();

  return (
    <div className="container section-padding animate-fade-in" style={{ maxWidth: '900px', minHeight: '80vh', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
      <div className="text-left text-mobile-center mb-12">
        <h1 style={{ fontSize: 'clamp(2.5rem, 8vw, 4rem)', fontWeight: 800, color: 'var(--secondary)', marginBottom: '1.5rem' }}>
          Welcome to AgriClaim <span style={{ color: 'var(--primary)' }}>AI</span>
        </h1>
        <p className="description" style={{ fontSize: '1.25rem', maxWidth: '700px', marginBottom: '3rem' }}>
          Sustainable agriculture through intelligent insurance verification. 
          Please select your role to continue.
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
          <h3 className="mb-2">Farmer</h3>
          <p className="description" style={{ fontSize: '0.9rem', marginBottom: '1.5rem' }}>Submit a new crop insurance claim with AI damage verification.</p>
          <button className="btn btn-primary w-full">Start Claim Verification</button>
        </div>

        {/* Officer Portal */}
        <div 
          className="card portal-card text-center" 
          style={{ flex: 1, padding: '3rem 2rem' }}
          onClick={() => navigate('/login')}
        >
          <span className="portal-icon">🏦</span>
          <h2 style={{ marginBottom: '1rem' }}>I am an Officer</h2>
          <p className="description" style={{ fontSize: '1rem' }}>
            Login to the administration dashboard to review, approve, or reject pending insurance claims.
          </p>
          <button className="btn btn-outline w-full mt-4">Officer Login</button>
        </div>
      </div>
    </div>
  );
};

export default RoleSelection;
