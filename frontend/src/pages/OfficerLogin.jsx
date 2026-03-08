import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const OfficerLogin = () => {
  const [formData, setFormData] = useState({
    id: '',
    passcode: ''
  });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = (e) => {
    e.preventDefault();
    // Simple demo authentication
    if (formData.id === 'OFFICER001' && formData.passcode === 'agri2026') {
      localStorage.setItem('isLoggedIn', 'true');
      navigate('/dashboard');
    } else {
      setError('Invalid Officer ID or Passcode. Hint: OFFICER001 / agri2026');
    }
  };

  return (
    <div className="container section-padding animate-fade-in" style={{ maxWidth: '450px' }}>
      <div className="card text-mobile-center" style={{ padding: '3rem 2.5rem' }}>
        <h2 className="mb-2">Officer Login</h2>
        <p className="description mb-8">Access the insurance verification dashboard.</p>

        {error && (
          <div className="badge-rejected w-full mb-6" style={{ padding: '12px', borderRadius: '8px', fontSize: '0.9rem' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleLogin}>
          <div className="mb-6">
            <label>Officer ID</label>
            <input 
              type="text" 
              placeholder="e.g. OFFICER001"
              value={formData.id}
              onChange={(e) => setFormData({ ...formData, id: e.target.value })}
              required
            />
          </div>

          <div className="mb-10">
            <label>Passcode</label>
            <input 
              type="password" 
              placeholder="••••••••"
              value={formData.passcode}
              onChange={(e) => setFormData({ ...formData, passcode: e.target.value })}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary btn-block" style={{ fontSize: '1.1rem' }}>
            Enter Dashboard
          </button>
        </form>
        
        <p className="text-center mt-8 text-muted" style={{ fontSize: '0.85rem' }}>
          Difficulty logging in? Contact IT at <span style={{ color: 'var(--primary)' }}>it.support@agriclaim.ai</span>
        </p>
      </div>
    </div>
  );
};

export default OfficerLogin;
