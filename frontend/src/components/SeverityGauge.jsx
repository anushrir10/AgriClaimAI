import React from 'react';

const SeverityGauge = ({ severity }) => {
  const getProgress = (lvl) => {
    if (lvl === 'Low') return 33;
    if (lvl === 'Medium') return 66;
    if (lvl === 'High') return 100;
    return 0;
  };

  const getColor = (lvl) => {
    if (lvl === 'Low') return '#16a34a'; // green
    if (lvl === 'Medium') return '#eab308'; // yellow
    if (lvl === 'High') return '#ef4444'; // red
    return '#ccc';
  };

  const p = getProgress(severity);
  const color = getColor(severity);
  const strokeDasharray = `${p}, 100`;

  return (
    <div style={{ textAlign: 'center' }}>
      <svg viewBox="0 0 36 36" style={{ width: '100px', transform: 'rotate(-90deg)' }}>
        <path
          d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
          fill="none"
          stroke="#eee"
          strokeWidth="3"
        />
        <path
          d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
          fill="none"
          stroke={color}
          strokeWidth="3"
          strokeDasharray={strokeDasharray}
          style={{ transition: 'stroke-dasharray 1s ease 0.5s' }}
        />
        <text x="18" y="20.35" fill={color} style={{ fontSize: '7px', fontWeight: 'bold', transform: 'rotate(90deg)', transformOrigin: 'center' }} textAnchor="middle">
          {severity}
        </text>
      </svg>
      <p style={{ fontSize: '0.8rem', fontWeight: 600, marginTop: '5px', color: 'var(--text-muted)' }}>Severity Level</p>
    </div>
  );
};

export default SeverityGauge;
