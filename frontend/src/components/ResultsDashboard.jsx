import React from 'react';

export default function ResultsDashboard({ result, onReset }) {
  const primary = result?.primary_finding;
  const guidance = result?.clinical_guidance || {};
  const quality = result?.quality || {};
  const metrics = quality.metrics || {};
  const patient = result?.patient || {};
  const urgency = (guidance.urgency || 'Moderate').toLowerCase();
  const isHealthy = result?.recommendation === 'routine_checkup' || urgency === 'healthy';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      
      {/* Patient Intake Header */}
      <div style={{
        backgroundColor: '#ffffff',
        borderRadius: '14px',
        padding: '10px 16px',
        border: '1px solid #e2e8f0',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '8px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontWeight: '800', color: '#1e293b', fontSize: '0.95rem' }}>
            {patient.name || 'Anonymous Patient'}
          </span>
          {patient.id && (
            <span style={{ fontSize: '0.75rem', fontFamily: 'monospace', color: '#64748b', fontWeight: '700' }}>
              ({patient.id})
            </span>
          )}
          {patient.age && (
            <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
              • {patient.age} yrs
            </span>
          )}
          {patient.gender && patient.gender !== 'Unspecified' && (
            <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
              • {patient.gender}
            </span>
          )}
        </div>

        {patient.complaint && (
          <div style={{ fontSize: '0.75rem', color: '#475569', fontStyle: 'italic' }}>
            Complaint: "{patient.complaint}"
          </div>
        )}
      </div>

      {/* Main Results Grid */}
      <div className="dt-results-dash-grid">
        {/* Left Assessment Card */}
        <div className="palette-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '1.25rem' }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
              <div>
                <span style={{ fontSize: '0.7rem', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: '700' }}>
                  Classification
                </span>
                <h2 style={{ fontSize: '1.35rem', fontWeight: '800', color: '#1e293b', marginTop: '2px' }}>
                  {guidance.title || (primary ? primary.label : 'Inconclusive Result')}
                </h2>
              </div>

              <span style={{
                fontSize: '0.75rem',
                fontWeight: '700',
                padding: '4px 10px',
                borderRadius: '999px',
                backgroundColor: isHealthy ? '#dcfce7' : urgency === 'high' ? '#fee2e2' : urgency === 'low' ? '#e0f2fe' : '#fef3c7',
                color: isHealthy ? '#166534' : urgency === 'high' ? '#991b1b' : urgency === 'low' ? '#0369a1' : '#92400e'
              }}>
                {isHealthy ? 'Healthy' : `${guidance.urgency || 'Moderate'} Urgency`}
              </span>
            </div>

            {/* Confidence Bar */}
            <div style={{ marginBottom: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: '#475569', fontWeight: '600', marginBottom: '4px' }}>
                <span>Certainty</span>
                <span style={{ color: '#0d254b', fontWeight: '800' }}>
                  {primary ? `${primary.percentage}%` : '< 65%'}
                </span>
              </div>
              <div style={{ width: '100%', height: '6px', borderRadius: '999px', backgroundColor: '#eef2f9', overflow: 'hidden' }}>
                <div style={{ width: primary ? `${primary.percentage}%` : '35%', height: '100%', backgroundColor: '#2563eb' }}></div>
              </div>
            </div>

            {/* Clinical Observations */}
            <div style={{ backgroundColor: '#f8fafc', padding: '12px', borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '0.8rem' }}>
              <div style={{ color: '#0d254b', fontWeight: '700', marginBottom: '4px' }}>
                Clinical Observations
              </div>
              <p style={{ color: '#475569', lineHeight: '1.5' }}>
                {guidance.description || 'Scan inconclusive. Retake photo with clear illumination directly centered on the dental arch.'}
              </p>
              {guidance.next_steps && (
                <div style={{ marginTop: '8px', paddingTop: '8px', borderTop: '1px solid #e2e8f0', color: '#1e293b' }}>
                  <strong style={{ color: '#0d254b' }}>Recommended Care:</strong> {guidance.next_steps}
                </div>
              )}
            </div>
          </div>

          <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'flex-start' }}>
            <button
              onClick={onReset}
              style={{
                backgroundColor: '#0d254b',
                color: '#ffffff',
                border: 'none',
                borderRadius: '10px',
                padding: '10px 20px',
                fontSize: '0.85rem',
                fontWeight: '700',
                cursor: 'pointer'
              }}
            >
              ← Next Patient Scan
            </button>
          </div>
        </div>

        {/* Right Probabilities Card */}
        <div className="palette-card" style={{ padding: '1.25rem' }}>
          <h3 style={{ fontSize: '0.85rem', fontWeight: '800', color: '#1e293b', marginBottom: '0.75rem' }}>
            Condition Multi-Class Distribution
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {result?.all_probabilities && Object.entries(result.all_probabilities)
              .sort((a, b) => b[1] - a[1])
              .map(([label, prob], index) => {
                const pct = (prob * 100).toFixed(1);
                const barColor = index === 0 ? '#2563eb' : index === 1 ? '#0d254b' : '#0d9488';
                return (
                  <div key={label} style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '8px 12px',
                    borderRadius: '10px',
                    backgroundColor: '#f8fafc',
                    border: '1px solid #eef2f9'
                  }}>
                    <span style={{ fontSize: '0.8rem', fontWeight: '600', color: '#334155' }}>{label}</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', width: '160px' }}>
                      <div style={{ flex: 1, height: '5px', backgroundColor: '#e2e8f0', borderRadius: '999px', overflow: 'hidden' }}>
                        <div style={{ width: `${pct}%`, height: '100%', backgroundColor: barColor }}></div>
                      </div>
                      <span style={{ width: '42px', textAlign: 'right', color: '#1e293b', fontWeight: '700', fontSize: '0.8rem' }}>
                        {pct}%
                      </span>
                    </div>
                  </div>
                );
              })}
          </div>

          <div style={{ marginTop: '1rem', paddingTop: '8px', borderTop: '1px solid #eef2f9', display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: '#94a3b8' }}>
            <span>Latency: {result?.pure_inference_ms || 4.2} ms</span>
            <span>Sharpness: {metrics.sharpness || 'N/A'}</span>
            <span>Brightness: {metrics.brightness || 'N/A'}</span>
          </div>
        </div>
      </div>

    </div>
  );
}
