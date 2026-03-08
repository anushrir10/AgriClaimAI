import React, { useEffect, useState, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import ProgressTimeline from '../components/ProgressTimeline';
import SeverityGauge from '../components/SeverityGauge';

const ReportPage = () => {
  const { id } = useParams();
  const [claim, setClaim] = useState(null);
  const [loading, setLoading] = useState(true);
  const reportRef = useRef();

  useEffect(() => {
    const fetchClaim = async () => {
      try {
        const res = await axios.get(`http://localhost:5000/api/claims/${id}`);
        setClaim(res.data);
      } catch (err) {
        console.error('Error fetching claim:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchClaim();
  }, [id]);

  const downloadPDF = () => {
    const input = reportRef.current;
    html2canvas(input, { scale: 2 }).then((canvas) => {
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`AgriClaim_Report_${id}.pdf`);
    });
  };

  if (loading) return <div className="container text-center section-padding">Loading analysis report...</div>;
  if (!claim) return <div className="container text-center section-padding">Claim not found.</div>;

  return (
    <div className="container section-padding animate-fade-in" style={{ maxWidth: '850px' }}>
      <div className="flex flex-mobile-col justify-between items-center gap-4 mb-4">
        <Link to="/submit" className="text-muted text-mobile-center w-full">← Submit New Claim</Link>
        <button onClick={downloadPDF} className="btn btn-primary btn-block-mobile">Download PDF Report</button>
      </div>

      {claim.isFraud && (
        <div className="badge-rejected mb-4 p-4" style={{ borderRadius: '8px', border: '1px solid #fee2e2', display: 'flex', gap: '10px', alignItems: 'center' }}>
          <span style={{ fontSize: '1.2rem' }}>⚠️</span>
          <div>
            <strong>Fraud Alert:</strong> This image has already been submitted in another claim (ID: {claim.duplicateClaimId.substring(0,8)}...). This claim will be flagged for officer review.
          </div>
        </div>
      )}

      <div className="card" ref={reportRef} style={{ padding: 'min(40px, 5vw)' }}>
        <div className="flex flex-mobile-col justify-between items-start gap-4 mb-4" style={{ borderBottom: '2px solid var(--bg-main)', paddingBottom: '20px' }}>
          <div className="text-mobile-center">
            <h1 style={{ color: 'var(--secondary)', marginBottom: '5px' }}>Crop Insurance <span style={{ color: 'var(--primary)' }}>Verification Report</span></h1>
            <p className="description" style={{ marginBottom: 0 }}>ID: {claim.id} | {new Date(claim.submittedAt).toLocaleString()}</p>
          </div>
          <div className="flex flex-col gap-2 items-end items-mobile-center">
            <div className={`badge badge-${claim.status.toLowerCase().replace(' ', '-')}`}>
              {claim.status}
            </div>
            {claim.location?.lat && (
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', background: '#f1f5f9', padding: '4px 10px', borderRadius: '4px' }}>
                📍 {claim.location.lat.toFixed(4)}, {claim.location.lng.toFixed(4)}
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-mobile-col gap-8 mb-8" style={{ borderBottom: '1px solid #f1f5f9', paddingBottom: '30px' }}>
          <div style={{ flex: 1 }}>
            {claim.imageUrls && claim.imageUrls.length > 0 ? (
              <div className="image-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))', gap: '8px' }}>
                {claim.imageUrls.map((url, idx) => (
                  <div key={idx} className="image-item" style={{ height: '80px' }}>
                    <img src={`http://localhost:5000${url}`} alt={`Evidence ${idx}`} style={{ borderRadius: '4px' }} />
                  </div>
                ))}
              </div>
            ) : (
              <img 
                src={`http://localhost:5000${claim.imageUrl}`} 
                alt="Crop Damage" 
                style={{ width: '100%', borderRadius: '12px', boxShadow: 'var(--shadow)', maxHeight: '300px', objectFit: 'cover' }} 
              />
            )}
          </div>
          <div style={{ flex: 1 }} className="text-mobile-center">
            <h3 className="mb-4">Farmer Details</h3>
            <p className="description mb-2"><strong>Farmer Name:</strong> {claim.farmerName}</p>
            <p className="description mb-2"><strong>Crop Type:</strong> {claim.cropType}</p>
            <p className="description mb-4"><strong>Farmer Notes:</strong> {claim.notes || 'No notes provided.'}</p>
            
            <div className="flex gap-4 mt-8 justify-center">
               <div style={{ background: 'var(--bg-main)', padding: '15px', borderRadius: '8px', flex: 1, textAlign: 'center' }}>
                  <p className="text-muted" style={{ fontSize: '0.7rem', marginBottom: '5px' }}>AI CONFIDENCE</p>
                  <p style={{ fontSize: '1.2rem', fontWeight: 'bold', color: 'var(--primary)', marginBottom: 0 }}>{claim.confidenceScore}%</p>
               </div>
               <div style={{ background: 'var(--bg-main)', padding: '15px', borderRadius: '8px', flex: 1, textAlign: 'center' }}>
                  <p className="text-muted" style={{ fontSize: '0.7rem', marginBottom: '5px' }}>DAMAGE TYPE</p>
                  <p style={{ fontSize: '1.1rem', fontWeight: 'bold', marginBottom: 0 }}>{claim.damageType}</p>
               </div>
            </div>
          </div>
        </div>

        <div className="flex flex-mobile-col gap-8 mb-8 items-center">
          <div style={{ flex: 0.3 }}>
            <SeverityGauge severity={claim.severity} />
          </div>
          <div style={{ flex: 0.7 }} className="text-mobile-center">
            <h3 className="mb-2">AI Analysis Verdict</h3>
            <p className="description" style={{ fontSize: '0.95rem' }}>
              Detected Damage: <span style={{ color: 'var(--text-main)', fontWeight: 600 }}>{claim.damageType}</span> with <strong>{claim.severity} Severity</strong>. 
            </p>
            <p className="description" style={{ fontWeight: 600, color: 'var(--text-main)' }}>Possible Cause:</p>
            <p className="description">{claim.possibleCause}</p>
            <p className="description" style={{ fontSize: '0.85rem' }}>
              This verdict is based on our simulated deep learning visual recognition model trained on thousands of agricultural datasets.
            </p>
          </div>
        </div>
        <div className="mb-8" style={{ borderTop: '1px solid #f1f5f9', paddingTop: '30px' }}>
          <h3 className="mb-4">Full Resolution Evidence</h3>
          <div className="image-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))' }}>
            {(claim.imageUrls || [claim.imageUrl]).map((url, idx) => (
              <div key={idx} className="image-item" style={{ height: '220px', cursor: 'zoom-in' }} onClick={() => window.open(`http://localhost:5000${url}`, '_blank')}>
                <img src={`http://localhost:5000${url}`} alt={`Evidence ${idx}`} />
              </div>
            ))}
          </div>
        </div>

        <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: '30px' }}>
          <h3 className="text-center mb-4">Claim Progress Timeline</h3>
          <ProgressTimeline timeline={claim.timeline} />
        </div>
      </div>
    </div>
  );
};

export default ReportPage;
