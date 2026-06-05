import React, { useEffect, useState, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import ProgressTimeline from '../components/ProgressTimeline';
import SeverityGauge from '../components/SeverityGauge';
import RiskBadge from '../components/RiskBadge';
import { useLang } from '../context/LanguageContext';

const ReportPage = () => {
  const { t } = useLang();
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

  if (loading) return <div className="container text-center section-padding">{t('report_loading')}</div>;
  if (!claim) return <div className="container text-center section-padding">{t('report_not_found')}</div>;

  return (
    <div className="container section-padding animate-fade-in" style={{ maxWidth: '1000px' }}>
      <div className="flex flex-mobile-col justify-between items-center gap-4 mb-6">
        <Link to="/submit" className="text-muted text-mobile-center w-full" style={{ fontWeight: 600 }}>
          ← {t('report_new_claim')}
        </Link>
        <button onClick={downloadPDF} className="btn btn-primary btn-block-mobile" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span>📥</span> {t('report_download_pdf')}
        </button>
      </div>

      {claim.isFraud && (
        <div className="badge-rejected mb-6 p-4" style={{ borderRadius: '12px', border: '1px solid #fee2e2', display: 'flex', gap: '15px', alignItems: 'center', background: '#fef2f2' }}>
          <span style={{ fontSize: '1.5rem' }}>⚠️</span>
          <div>
            <strong style={{ display: 'block', fontSize: '1.1rem', color: '#b91c1c' }}>{t('report_fraud_alert_prefix')}</strong> 
            <span style={{ color: '#7f1d1d' }}>{t('report_fraud_alert_body').replace('{id}', claim.duplicateClaimId?.substring(0, 8))}</span>
          </div>
        </div>
      )}

      <div ref={reportRef} style={{ background: 'transparent' }}>
        {/* Header Section */}
        <div className="card mb-6" style={{ padding: '30px', borderLeft: '6px solid var(--primary)' }}>
          <div className="flex flex-mobile-col justify-between items-start gap-4">
            <div>
              <h1 style={{ color: 'var(--secondary)', marginBottom: '5px', fontSize: '2rem' }}>
                {t('report_title')} <span style={{ color: 'var(--primary)' }}>{t('report_title_span')}</span>
              </h1>
              <p className="description" style={{ marginBottom: 0, fontWeight: 500 }}>
                ID: <span style={{ fontFamily: 'monospace', color: 'var(--primary)' }}>{claim.id}</span> | {new Date(claim.submittedAt).toLocaleString()}
              </p>
            </div>
            <div className="flex flex-col gap-2 items-end items-mobile-center">
              <div className={`badge badge-${claim.status.toLowerCase().replace(' ', '-')}`} style={{ padding: '8px 20px', fontSize: '1rem', borderRadius: '30px' }}>
                {t(`status_${claim.status.toLowerCase()}`)}
              </div>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}><strong>{t('report_farmer_name')}</strong> {claim.farmerName}</p>
            </div>
          </div>
        </div>

        {/* Dashboard Grid */}
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', 
          gap: '24px',
          marginBottom: '30px'
        }}>
          
          {/* Card 1: AI Analysis Results */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column' }}>
            <h3 className="mb-4" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span>🤖</span> {t('report_analysis_section')}
            </h3>
            <div style={{ flex: 1 }}>
              <div className="mb-4 text-center">
                <SeverityGauge severity={claim.severity} />
              </div>
              <div className="flex flex-col gap-3">
                <div style={{ background: 'var(--bg-main)', padding: '12px', borderRadius: '8px' }}>
                  <p className="text-muted" style={{ fontSize: '0.75rem', fontWeight: 700, marginBottom: '4px' }}>{t('report_damage_type')}</p>
                  <p style={{ fontWeight: 700, fontSize: '1.1rem', color: 'var(--secondary)', margin: 0 }}>{claim.damageType}</p>
                </div>
                <div style={{ background: 'var(--bg-main)', padding: '12px', borderRadius: '8px' }}>
                  <p className="text-muted" style={{ fontSize: '0.75rem', fontWeight: 700, marginBottom: '4px' }}>{t('report_ai_confidence')}</p>
                  <p style={{ fontWeight: 700, color: 'var(--primary)', margin: 0 }}>{claim.confidenceScore}%</p>
                </div>
                <div>
                  <p className="text-muted" style={{ fontSize: '0.75rem', fontWeight: 700, marginBottom: '4px' }}>{t('report_possible_cause')}</p>
                  <p style={{ fontSize: '0.9rem', lineHeight: '1.4' }}>{claim.possibleCause}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Card 2: Farmer Risk Assessment */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column' }}>
            <h3 className="mb-4">{t('risk_section_title')}</h3>
            <div style={{ flex: 1 }}>
              <div className="mb-6 p-4 text-center" style={{ background: 'var(--bg-main)', borderRadius: '12px' }}>
                <p className="text-muted mb-2" style={{ fontSize: '0.8rem', fontWeight: 700 }}>{t('risk_level')}</p>
                <RiskBadge riskLevel={claim.riskLevel || 'Low'} />
              </div>
              <div style={{ padding: '0 10px' }}>
                <p className="text-muted" style={{ fontSize: '0.75rem', fontWeight: 700, marginBottom: '4px' }}>{t('risk_reason_label')}</p>
                <p style={{ fontSize: '0.9rem', lineHeight: '1.5', color: 'var(--text-main)' }}>
                  {claim.riskReason || 'N/A'}
                </p>
              </div>
            </div>
          </div>

          {/* Card 3: Regional Climate Risk */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column' }}>
            <h3 className="mb-4">{t('climate_section_title')}</h3>
            <div style={{ flex: 1 }}>
              {claim.location?.lat ? (
                <>
                  <div className="mb-4 p-4" style={{ background: '#eff6ff', borderRadius: '12px', border: '1px solid #dbeafe' }}>
                    <div className="flex items-center gap-3 mb-2">
                      <span style={{ fontSize: '1.2rem' }}>📍</span>
                      <div>
                        <p style={{ fontSize: '0.75rem', fontWeight: 700, color: '#1e40af', margin: 0 }}>{t('climate_zone_label')}</p>
                        <p style={{ fontWeight: 700, color: '#1e3a8a', margin: 0 }}>{claim.location.lat.toFixed(2)}, {claim.location.lng.toFixed(2)}</p>
                      </div>
                    </div>
                  </div>
                  <div style={{ padding: '0 10px' }}>
                    <p className="text-muted" style={{ fontSize: '0.75rem', fontWeight: 700, marginBottom: '8px' }}>{t('climate_indicator_label')}</p>
                    <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                      <span style={{ color: '#f59e0b', fontSize: '1.1rem' }}>⚠️</span>
                      <p style={{ fontSize: '0.9rem', lineHeight: '1.5', margin: 0 }}>
                        {claim.climateRisk || 'No specific regional risks detected at this time.'}
                      </p>
                    </div>
                  </div>
                </>
              ) : (
                <div className="text-center p-8 text-muted">
                  <p style={{ fontSize: '2rem', marginBottom: '10px' }}>📍</p>
                  <p>{t('climate_no_gps')}</p>
                </div>
              )}
            </div>
          </div>

          {/* Card 4: Preventive Suggestions */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column' }}>
            <h3 className="mb-4">{t('prevent_section_title')}</h3>
            <div style={{ flex: 1 }}>
              {claim.preventiveSuggestions && claim.preventiveSuggestions.length > 0 ? (
                <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {claim.preventiveSuggestions.map((sug, i) => (
                    <li key={i} style={{ display: 'flex', gap: '12px', background: '#f0fdf4', padding: '12px', borderRadius: '10px', border: '1px solid #dcfce7' }}>
                      <span style={{ color: '#16a34a', fontWeight: 'bold' }}>✓</span>
                      <span style={{ fontSize: '0.9rem', color: '#14532d' }}>{sug}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-muted text-center p-4">{t('ai_disclaimer')}</p>
              )}
            </div>
          </div>

          {/* Card 5: Financial Impact Estimate */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column' }}>
            <h3 className="mb-4">{t('finance_section_title')}</h3>
            <div style={{ flex: 1 }}>
              <div className="mb-4">
                <p className="text-muted" style={{ fontSize: '0.75rem', fontWeight: 700, marginBottom: '4px' }}>{t('finance_estimate_label')}</p>
                <div style={{ background: '#fffbeb', padding: '15px', borderRadius: '10px', border: '1px solid #fef3c7' }}>
                   <p style={{ fontSize: '0.95rem', margin: 0, color: '#92400e' }}>
                    {claim.financialImpact?.estimate || 'N/A'}
                   </p>
                </div>
              </div>
              <div>
                <p className="text-muted" style={{ fontSize: '0.75rem', fontWeight: 700, marginBottom: '4px' }}>{t('finance_recommendation_label')}</p>
                <p style={{ fontSize: '0.9rem', lineHeight: '1.5', padding: '0 5px' }}>
                  {claim.financialImpact?.recommendation || 'N/A'}
                </p>
              </div>
            </div>
          </div>

          {/* Card 6: Claim Status & Timeline */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column' }}>
            <h3 className="mb-4" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              📋 {t('report_claim_status_section')}
            </h3>
            <div style={{ flex: 1 }}>
              <div style={{ marginBottom: '25px', overflowX: 'auto' }}>
                <ProgressTimeline timeline={claim.timeline} />
              </div>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textAlign: 'center', marginTop: 'auto' }}>
                {t('report_ai_disclaimer')}
              </p>
            </div>
          </div>

        </div>

        {/* Evidence Section */}
        <div className="card mb-8">
          <h3 className="mb-6" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span>📸</span> {t('report_evidence_section')}
          </h3>
          <div className="image-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '16px' }}>
            {(claim.imageUrls || [claim.imageUrl]).map((url, idx) => (
              <div 
                key={idx} 
                className="image-item animate-fade-in" 
                style={{ height: '200px', cursor: 'zoom-in', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }} 
                onClick={() => window.open(`http://localhost:5000${url}`, '_blank')}
              >
                <img src={`http://localhost:5000${url}`} alt={`Evidence ${idx}`} style={{ transition: 'transform 0.3s ease' }} />
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};

export default ReportPage;
