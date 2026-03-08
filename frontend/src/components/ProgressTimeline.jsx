import React from 'react';

const ProgressTimeline = ({ timeline }) => {
  return (
    <div className="flex justify-between items-center mt-8 mb-4" style={{ position: 'relative', width: '100%', padding: '0 20px' }}>
      {/* Background Line */}
      <div style={{ position: 'absolute', top: '15px', left: '40px', right: '40px', height: '2px', background: '#e2e8f0', zIndex: 0 }}></div>
      
      {timeline.map((step, index) => {
        const isCompleted = !!step.completedAt;
        return (
          <div key={index} style={{ position: 'relative', zIndex: 1, textAlign: 'center', flex: 1 }}>
            <div 
              style={{ 
                width: '30px', 
                height: '30px', 
                borderRadius: '50%', 
                background: isCompleted ? 'var(--primary)' : '#fff', 
                border: `2px solid ${isCompleted ? 'var(--primary)' : '#cbd5e1'}`,
                margin: '0 auto',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: isCompleted ? '#fff' : '#94a3b8',
                fontSize: '0.8rem',
                fontWeight: 'bold',
                transition: 'all 0.3s ease'
              }}
            >
              {isCompleted ? '✓' : index + 1}
            </div>
            <p style={{ fontSize: '0.75rem', marginTop: '8px', fontWeight: isCompleted ? 600 : 400, color: isCompleted ? 'var(--secondary)' : 'var(--text-muted)' }}>
              {step.step}
            </p>
            {step.completedAt && (
              <p style={{ fontSize: '0.6rem', color: 'var(--text-muted)' }}>
                {new Date(step.completedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default ProgressTimeline;
