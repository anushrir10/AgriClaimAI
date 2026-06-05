import React from 'react';

const RISK_COLORS = {
  'Low Risk':    { bg: '#dcfce7', color: '#166534', border: '#bbf7d0', icon: '🟢' },
  'Medium Risk': { bg: '#fef9c3', color: '#854d0e', border: '#fde68a', icon: '🟡' },
  'High Risk':   { bg: '#fee2e2', color: '#991b1b', border: '#fecaca', icon: '🔴' },
};

const RiskBadge = ({ riskLevel, size = 'normal' }) => {
  const style = RISK_COLORS[riskLevel] || RISK_COLORS['Medium Risk'];
  const isLarge = size === 'large';

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        background: style.bg,
        color: style.color,
        border: `1.5px solid ${style.border}`,
        borderRadius: '20px',
        padding: isLarge ? '8px 18px' : '4px 12px',
        fontSize: isLarge ? '1rem' : '0.82rem',
        fontWeight: 700,
        letterSpacing: '0.02em',
        whiteSpace: 'nowrap',
      }}
    >
      {style.icon} {riskLevel}
    </span>
  );
};

export default RiskBadge;
