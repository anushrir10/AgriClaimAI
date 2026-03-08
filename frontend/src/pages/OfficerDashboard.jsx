import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import AnalyticsPanel from '../components/AnalyticsPanel';

const OfficerDashboard = () => {
  const [claims, setClaims] = useState([]);
  const [selectedClaim, setSelectedClaim] = useState(null);
  const [reviewImage, setReviewImage] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchClaims = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/claims');
      setClaims(res.data);
    } catch (err) {
      console.error('Error fetching claims:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Check auth
    if (!localStorage.getItem('isLoggedIn')) {
      navigate('/login');
    }
    fetchClaims();
  }, []);

  const handleStatusUpdate = async (id, status) => {
    try {
      await axios.put(`http://localhost:5000/api/claims/${id}/status`, { status });
      fetchClaims();
    } catch (err) {
      console.error('Error updating status:', err);
    }
  };

  const updateStatus = async (id, status) => {
    await handleStatusUpdate(id, status);
    setSelectedClaim(null); // Close the modal after update
  };

  const handleLogout = () => {
    localStorage.removeItem('isLoggedIn');
    navigate('/login');
  };

  const stats = {
    total: claims.length,
    pending: claims.filter(c => c.status === 'Pending Review').length,
    fraud: claims.filter(c => c.isFraud).length,
  };

  if (loading) return <div className="container text-center section-padding">Loading Dashboard...</div>;

  return (
    <div className="container section-padding animate-fade-in">
      <div className="flex flex-mobile-col justify-between items-center gap-8 mb-8 text-mobile-center">
        <div>
          <h1 style={{ marginBottom: '5px' }}>Insurance Officer <span style={{ color: 'var(--primary)' }}>Dashboard</span></h1>
          <button onClick={handleLogout} className="text-muted" style={{ background: 'none', border: 'none', padding: 0, textDecoration: 'underline', cursor: 'pointer', fontSize: '0.9rem' }}>Logout</button>
        </div>
        
        <div className="flex flex-mobile-col gap-4 w-full justify-center" style={{ maxWidth: '450px' }}>
           <div className="card text-center" style={{ padding: '10px 20px', minWidth: '120px' }}>
              <p className="text-muted" style={{ fontSize: '0.7rem' }}>TOTAL CLAIMS</p>
              <p style={{ fontSize: '1.2rem', fontWeight: 800 }}>{stats.total}</p>
           </div>
           <div className="card text-center" style={{ padding: '10px 20px', minWidth: '120px' }}>
              <p className="text-muted" style={{ fontSize: '0.7rem' }}>PENDING</p>
              <p style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--accent)' }}>{stats.pending}</p>
           </div>
           <div className="card text-center" style={{ padding: '10px 20px', minWidth: '120px', borderColor: stats.fraud > 0 ? '#fee2e2' : 'var(--border)' }}>
              <p className="text-muted" style={{ fontSize: '0.7rem' }}>FRAUD FLAGS</p>
              <p style={{ fontSize: '1.2rem', fontWeight: 800, color: stats.fraud > 0 ? '#ef4444' : 'var(--text-main)' }}>{stats.fraud}</p>
           </div>
        </div>
      </div>

      <div className="flex flex-mobile-col gap-8" style={{ alignItems: 'flex-start' }}>
        <div style={{ flex: 2, width: '100%' }}>
          <div className="card" style={{ padding: 0, overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '900px' }}>
              <thead style={{ background: '#f8fafc', borderBottom: '1px solid var(--border)' }}>
                <tr>
                  <th style={{ padding: '15px 20px', fontSize: '0.85rem' }}>FARMER / CROP</th>
                  <th style={{ padding: '15px 20px', fontSize: '0.85rem' }}>AI VERDICT</th>
                  <th style={{ padding: '15px 20px', fontSize: '0.85rem' }}>SEVERITY</th>
                  <th style={{ padding: '15px 20px', fontSize: '0.85rem' }}>LOCATION</th>
                  <th style={{ padding: '15px 20px', fontSize: '0.85rem' }}>STATUS</th>
                  <th style={{ padding: '15px 20px', fontSize: '0.85rem' }}>ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {claims.length === 0 ? (
                  <tr>
                    <td colSpan="6" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>No claims submitted yet.</td>
                  </tr>
                ) : (
                  claims.map((claim) => (
                    <tr key={claim.id} style={{ borderBottom: '1px solid #f1f5f9', background: claim.isFraud ? '#fff1f2' : 'none' }}>
                      <td style={{ padding: '15px 20px' }}>
                         <div className="flex items-center gap-4">
                            <img 
                              src={`http://localhost:5000${claim.imageUrls ? claim.imageUrls[0] : claim.imageUrl}`} 
                              alt="thumb" 
                              style={{ width: '40px', height: '40px', borderRadius: '4px', objectFit: 'cover' }} 
                            />
                            <div>
                               <Link to={`/report/${claim.id}`} style={{ fontWeight: 600, color: 'var(--accent)' }}>{claim.farmerName}</Link>
                               <p className="text-muted" style={{ fontSize: '0.75rem' }}>{claim.cropType}</p>
                            </div>
                         </div>
                      </td>
                      <td style={{ padding: '15px 20px' }}>
                         <p style={{ fontSize: '0.85rem' }}>{claim.damageType}</p>
                         <p className="text-muted" style={{ fontSize: '0.7rem' }}>{claim.confidenceScore}% conf.</p>
                      </td>
                      <td style={{ padding: '15px 20px' }}>
                        <span className={`badge badge-${claim.severity.toLowerCase()}`}>
                          {claim.severity}
                        </span>
                      </td>
                      <td style={{ padding: '15px 20px', fontSize: '0.85rem' }}>
                        {claim.location?.lat ? (
                          <a 
                            href={`https://www.google.com/maps?q=${claim.location.lat},${claim.location.lng}`} 
                            target="_blank" 
                            rel="noreferrer"
                            className="text-primary"
                            style={{ fontWeight: 600 }}
                          >
                            View Map 📍
                          </a>
                        ) : 'N/A'}
                      </td>
                      <td style={{ padding: '15px 20px' }}>
                        <div className={`badge badge-${claim.status.toLowerCase().replace(' ', '-')}`} style={{ fontSize: '0.75rem' }}>
                          {claim.status}
                        </div>
                        {claim.isFraud && <p style={{ fontSize: '0.6rem', color: '#ef4444', marginTop: '4px', fontWeight: 'bold' }}>FRAUD DETECTED</p>}
                      </td>
                      <td style={{ padding: '15px 20px' }}>
                        <div className="flex gap-2">
                           {claim.status === 'Pending Review' ? (
                             <button 
                               onClick={() => setSelectedClaim(claim)}
                               className="btn btn-primary" 
                               style={{ padding: '6px 12px', fontSize: '0.75rem' }}
                             >
                               Review
                             </button>
                           ) : (
                             <Link to={`/report/${claim.id}`} className="text-muted" style={{ fontSize: '0.8rem' }}>View Report</Link>
                           )}
                           <button 
                             onClick={() => setReviewImage(`http://localhost:5000${claim.imageUrls ? claim.imageUrls[0] : claim.imageUrl}`)}
                             className="btn btn-outline" 
                             style={{ padding: '6px 12px', fontSize: '0.75rem' }}
                           >
                             🖼️
                           </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div style={{ flex: 1, width: '100%' }}>
          <AnalyticsPanel claims={claims} />
          
          <div className="card text-mobile-center mt-6">
             <h4 className="mb-4">Officer Resource Center</h4>
             <ul style={{ listStyle: 'none', padding: 0 }}>
                <li style={{ borderBottom: '1px solid #f1f5f9', padding: '10px 0', fontSize: '0.85rem' }}>
                   <a href="#" style={{ color: 'var(--accent)' }}>View Payout Calculator</a>
                </li>
                <li style={{ borderBottom: '1px solid #f1f5f9', padding: '10px 0', fontSize: '0.85rem' }}>
                   <a href="#" style={{ color: 'var(--accent)' }}>Regional Damage Policy</a>
                </li>
                <li style={{ padding: '10px 0', fontSize: '0.85rem' }}>
                   <a href="#" style={{ color: 'var(--accent)' }}>Fraud Investigation Protocol</a>
                </li>
             </ul>
          </div>
        </div>
      </div>

      {/* Full Image Review Modal */}
      {reviewImage && (
        <div className="modal-overlay" onClick={() => setReviewImage(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{ background: 'transparent', boxShadow: 'none' }}>
            <button className="modal-close" onClick={() => setReviewImage(null)}>&times;</button>
            <img src={reviewImage} alt="Full Review" style={{ maxWidth: '100%', maxHeight: '85vh', borderRadius: '12px', display: 'block' }} />
          </div>
        </div>
      )}

      {/* Detail Management Modal */}
      {selectedClaim && (
        <div className="modal-overlay" onClick={() => setSelectedClaim(null)}>
          <div className="modal-content animate-fade-in" onClick={e => e.stopPropagation()} style={{ maxWidth: '800px', width: '90%' }}>
            <div style={{ padding: '30px' }}>
              <div className="flex justify-between items-center mb-6">
                <h2 style={{ marginBottom: 0 }}>Reviewing Claim <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>#{selectedClaim.id.slice(0,8)}</span></h2>
                <button className="modal-close" onClick={() => setSelectedClaim(null)} style={{ position: 'static' }}>&times;</button>
              </div>

              <div className="flex flex-mobile-col gap-8 mb-8">
                <div style={{ flex: 1.2 }}>
                   <div className="image-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: '10px' }}>
                      {(selectedClaim.imageUrls || [selectedClaim.imageUrl]).map((url, idx) => (
                        <div key={idx} className="image-item" style={{ height: '110px', cursor: 'pointer' }} onClick={() => setReviewImage(`http://localhost:5000${url}`)}>
                           <img src={`http://localhost:5000${url}`} alt="Evidence" />
                        </div>
                      ))}
                   </div>
                   <p className="text-center text-muted mt-4" style={{ fontSize: '0.75rem' }}>Click any thumbnail to enlarge</p>
                </div>
                <div style={{ flex: 1 }}>
                  <h4 className="mb-2">Claim Information</h4>
                  <p className="mb-1"><strong>Farmer:</strong> {selectedClaim.farmerName}</p>
                  <p className="mb-1"><strong>Crop:</strong> {selectedClaim.cropType}</p>
                  <p className="mb-1"><strong>Location:</strong> {selectedClaim.location?.lat ? `${selectedClaim.location.lat.toFixed(4)}, ${selectedClaim.location.lng.toFixed(4)}` : 'N/A'}</p>
                  <p className="mb-4"><strong>Farmer Notes:</strong> {selectedClaim.notes || 'No notes provided.'}</p>
                  
                  <div style={{ background: 'var(--bg-main)', padding: '15px', borderRadius: '8px' }}>
                    <p style={{ fontWeight: 700, color: 'var(--secondary)', fontSize: '0.9rem', marginBottom: '8px' }}>AI ANALYSIS VERDICT</p>
                    <p className="mb-1"><strong>Type:</strong> {selectedClaim.damageType}</p>
                    <p className="mb-1"><strong>Confidence:</strong> {selectedClaim.confidenceScore}%</p>
                    <p><strong>Severity:</strong> <span style={{ color: selectedClaim.severity === 'High' ? '#ef4444' : 'var(--primary)', fontWeight: 700 }}>{selectedClaim.severity}</span></p>
                  </div>
                </div>
              </div>

              <div className="flex gap-4">
                <button 
                  className="btn btn-primary" 
                  style={{ flex: 1, padding: '15px' }}
                  onClick={() => updateStatus(selectedClaim.id, 'Approved')}
                >
                  Approve Claim
                </button>
                <button 
                  className="btn btn-outline" 
                  style={{ flex: 1, padding: '15px', color: '#ef4444', borderColor: '#ef4444' }}
                  onClick={() => updateStatus(selectedClaim.id, 'Rejected')}
                >
                  Reject Claim
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OfficerDashboard;
