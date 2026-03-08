import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const ClaimForm = () => {
  const [formData, setFormData] = useState({
    farmerName: '',
    cropType: 'Rice',
    notes: '',
  });
  const [location, setLocation] = useState({ lat: null, lng: null });
  const [locLoading, setLocLoading] = useState(false);
  const [locError, setLocError] = useState(null);
  
  const [images, setImages] = useState([]);
  const [previews, setPreviews] = useState([]);
  
  // Workflow steps: 'form' | 'analyzing' | 'review'
  const [step, setStep] = useState('form');
  const [aiResult, setAiResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [finalClaimId, setFinalClaimId] = useState(null);
  
  const navigate = useNavigate();

  const handleDetectLocation = () => {
    if (!("geolocation" in navigator)) {
      setLocError("Geolocation is not supported by your browser.");
      return;
    }

    setLocLoading(true);
    setLocError(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude
        });
        setLocLoading(false);
      },
      (err) => {
        console.error("Geolocation error:", err);
        setLocError("Location access denied. Please enable GPS permissions in your browser settings to continue.");
        setLocLoading(false);
      },
      { timeout: 10000 }
    );
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    if (files.length > 0) {
      const newImages = [...images, ...files].slice(0, 5); // Limit to 5
      setImages(newImages);
      
      const newPreviews = newImages.map(file => URL.createObjectURL(file));
      setPreviews(newPreviews);
    }
  };

  const removeImage = (index) => {
    const newImages = images.filter((_, i) => i !== index);
    setImages(newImages);
    const newPreviews = previews.filter((_, i) => i !== index);
    setPreviews(newPreviews);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (images.length === 0) {
      setError('Please upload at least one crop image.');
      return;
    }

    setStep('analyzing');
    setError(null);

    const data = new FormData();
    data.append('farmerName', formData.farmerName);
    data.append('cropType', formData.cropType);
    data.append('notes', formData.notes);
    images.forEach(img => data.append('images', img));
    if (location.lat) data.append('latitude', location.lat);
    if (location.lng) data.append('longitude', location.lng);

    try {
      // Simulate/Trigger AI Analysis
      const response = await axios.post('http://localhost:5000/api/claims', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      // Simulation delay for "Analyzing" feel
      await new Promise(resolve => setTimeout(resolve, 2500));
      
      setAiResult(response.data);
      setFinalClaimId(response.data.id);
      setStep('review');
    } catch (err) {
      console.error(err);
      setError('Failed to submit claim. Make sure the backend is running.');
      setStep('form');
    }
  };

  const proceedToConfirmation = () => {
    navigate(`/confirmation/${finalClaimId}`);
  };

  // Render Logic based on Step
  if (step === 'analyzing') {
    return (
      <div className="flex items-center justify-center animate-fade-in" style={{ height: '70vh', flexDirection: 'column' }}>
        <div className="loader" style={{ 
          width: '60px', 
          height: '60px', 
          border: '5px solid #f3f3f3', 
          borderTop: '5px solid var(--primary)', 
          borderRadius: '50%', 
          animation: 'spin 1s linear infinite' 
        }}></div>
        <h2 className="mt-8">Analyzing crop damage using AI...</h2>
        <p className="text-muted mt-2">Correlating metadata and visual patterns</p>
        <style>{`
          @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
        `}</style>
      </div>
    );
  }

  if (step === 'review' && aiResult) {
    return (
      <div className="container section-padding animate-fade-in" style={{ maxWidth: '600px' }}>
        <div className="card text-center" style={{ padding: '3rem 2rem' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🤖</div>
          <h2 className="mb-2">AI Analysis Complete</h2>
          <p className="description mb-8">Our vision model has generated a preliminary report based on your submission.</p>
          
          <div className="card mb-8" style={{ background: 'var(--bg-main)', textAlign: 'left', border: 'none', padding: '25px' }}>
            <div className="flex flex-col gap-4">
               <div>
                  <p style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '5px' }}>DETECTED DAMAGE TYPE</p>
                  <p style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--secondary)' }}>{aiResult.damageType}</p>
               </div>
               <div>
                  <p style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '5px' }}>POSSIBLE CAUSE</p>
                  <p style={{ fontSize: '0.95rem' }}>{aiResult.possibleCause}</p>
               </div>
               <div className="flex justify-between items-center" style={{ borderTop: '1px solid #e2e8f0', paddingTop: '15px' }}>
                  <div>
                    <p style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '5px' }}>CONFIDENCE SCORE</p>
                    <p style={{ fontWeight: 800, color: 'var(--primary)' }}>{aiResult.confidenceScore}%</p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <p style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '5px' }}>SEVERITY LEVEL</p>
                    <span className={`badge badge-${aiResult.severity.toLowerCase()}`}>{aiResult.severity}</span>
                  </div>
               </div>
            </div>
          </div>

          <button onClick={proceedToConfirmation} className="btn btn-primary btn-block" style={{ padding: '15px' }}>
            Accept & Finalize Submission
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container section-padding" style={{ maxWidth: '650px' }}>
      <div className="card animate-fade-in">
        <h2 className="mb-2">Submit Crop Insurance Claim</h2>
        <p className="description mb-8">Upload damage images and details to initiate AI verification.</p>
        
        {error && <div className="badge badge-rejected w-full mb-6" style={{ padding: '12px', borderRadius: '4px' }}>{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="mb-6">
            <label>Farmer Name *</label>
            <input 
              type="text" 
              required
              value={formData.farmerName}
              onChange={(e) => setFormData({ ...formData, farmerName: e.target.value })}
              placeholder="Full name as per ID"
            />
          </div>

          <div className="mb-6">
            <label>Crop Type *</label>
            <select 
              value={formData.cropType}
              onChange={(e) => setFormData({ ...formData, cropType: e.target.value })}
            >
              <option value="Rice">Rice</option>
              <option value="Wheat">Wheat</option>
              <option value="Maize">Maize</option>
              <option value="Cotton">Cotton</option>
            </select>
          </div>

          <div className="mb-8">
            <label>GPS Location Detection</label>
            <div className="card" style={{ background: '#f8fafc', padding: '20px', borderStyle: 'dashed' }}>
               <div className="flex flex-mobile-col items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span style={{ fontSize: '1.5rem' }}>📍</span>
                    {location.lat ? (
                      <div>
                        <p style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--primary)' }}>Location Secured</p>
                        <p style={{ fontSize: '0.8rem' }} className="text-muted">{location.lat.toFixed(4)}, {location.lng.toFixed(4)}</p>
                      </div>
                    ) : (
                      <p style={{ fontSize: '0.9rem' }} className="text-muted">No location detected yet.</p>
                    )}
                  </div>
                  <button 
                    type="button" 
                    className="btn btn-outline" 
                    style={{ fontSize: '0.85rem', padding: '8px 16px' }}
                    onClick={handleDetectLocation}
                    disabled={locLoading}
                  >
                    {locLoading ? "Detecting..." : "Detect Location"}
                  </button>
               </div>
               {locError && <p style={{ fontSize: '0.8rem', color: '#ef4444', marginTop: '12px', textAlign: 'center' }}>{locError}</p>}
            </div>
          </div>

          <div className="mb-8">
            <label>Crop Damage Images * (Max 5)</label>
            
            {previews.length > 0 && (
              <div className="image-grid">
                {previews.map((src, index) => (
                  <div key={index} className="image-item animate-fade-in">
                    <img src={src} alt={`Preview ${index}`} />
                    <div className="remove-btn" onClick={() => removeImage(index)}>&times;</div>
                  </div>
                ))}
              </div>
            )}

            <div 
              style={{ 
                border: '2px dashed var(--border)', 
                borderRadius: 'var(--radius)', 
                padding: '30px', 
                textAlign: 'center',
                position: 'relative',
                background: previews.length >= 5 ? '#f1f5f9' : 'transparent',
                pointerEvents: previews.length >= 5 ? 'none' : 'auto'
              }}
            >
              <div style={{ fontSize: '2rem', marginBottom: '10px' }}>📸</div>
              <p className="text-muted" style={{ fontSize: '0.9rem' }}>
                {previews.length >= 5 ? "Maximum images reached" : "Click to upload or drag & drop"}
              </p>
              <input 
                type="file" 
                multiple
                accept="image/*" 
                onChange={handleImageChange}
                style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', opacity: 0, cursor: 'pointer' }}
              />
            </div>
            {previews.length > 0 && previews.length < 5 && (
               <div className="flex justify-center mt-4">
                  <button type="button" className="text-primary" style={{ background: 'none', fontWeight: 600, fontSize: '0.9rem', cursor: 'pointer' }}>
                    + Upload More Images
                  </button>
               </div>
            )}
          </div>

          <div className="mb-8">
            <label>Additional Notes (Optional)</label>
            <textarea 
              style={{ minHeight: '80px' }}
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="Any additional details for the officer..."
            />
          </div>

          <button type="submit" className="btn btn-primary btn-block" style={{ padding: '15px' }}>
            Submit Claim for AI Review
          </button>
        </form>
      </div>
    </div>
  );
};

export default ClaimForm;
