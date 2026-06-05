import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { useLang } from '../context/LanguageContext';

const ConfirmationPage = () => {
  const { t } = useLang();
  const { id } = useParams();
  const [claim, setClaim] = useState(null);
  const [loading, setLoading] = useState(true);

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

  if (loading) return <div className="container section-padding text-center">{t('confirm_loading')}</div>;
  if (!claim) return <div className="container section-padding text-center">{t('confirm_not_found')}</div>;

  return (
    <div className="container section-padding animate-fade-in" style={{ maxWidth: '700px' }}>
      <div className="card text-center" style={{ padding: '4rem 2rem' }}>
        <div style={{ fontSize: '4rem', marginBottom: '1.5rem' }}>✅</div>
        <h1 className="mb-4" style={{ textAlign: 'center !important' }}>{t('confirm_title')}</h1>
        <p className="description mb-8" style={{ fontSize: '1.1rem', textAlign: 'center' }}>
          {t('confirm_subtitle')}
        </p>

        <div className="card mb-8" style={{ background: 'var(--bg-main)', textAlign: 'left', border: 'none' }}>
          <div className="flex flex-col gap-3">
            <p className="mb-0"><strong>{t('confirm_claim_id')}</strong> <span className="text-muted" style={{ fontSize: '0.9rem' }}>{claim.id}</span></p>
            <p className="mb-0"><strong>{t('confirm_timestamp')}</strong> <span className="text-muted">{new Date(claim.submittedAt).toLocaleString()}</span></p>
            <p className="mb-0"><strong>{t('confirm_status')}</strong> <span className="badge badge-pending">{t('confirm_pending')}</span></p>
          </div>
        </div>

        <div className="flex flex-mobile-col gap-4 justify-center">
          <Link to="/" className="btn btn-outline" style={{ flex: 1 }}>{t('confirm_return_home')}</Link>
          <Link to={`/report/${claim.id}`} className="btn btn-primary" style={{ flex: 1 }}>{t('confirm_view_status')}</Link>
        </div>
      </div>
    </div>
  );
};

export default ConfirmationPage;
