import React from 'react';

export default function TopStats({ lastResult }) {
  const latency = lastResult?.pure_inference_ms ? `${lastResult.pure_inference_ms} ms` : 'Standby';
  const sharpness = lastResult?.quality?.metrics?.sharpness ? `${lastResult.quality.metrics.sharpness}` : 'Optimal';
  const primaryLabel = lastResult?.primary_finding?.label || (lastResult ? 'Inconclusive' : 'Awaiting Scan');

  return (
    <div className="dt-stats-grid">
      <div className="stat-pill-card stat-pill-ochre">
        <div>
          <p style={{ fontSize: '0.72rem', fontWeight: '600', color: '#64748b' }}>Current screening</p>
          <h3 style={{ fontSize: '1.15rem', fontWeight: '700', color: '#0d254b', marginTop: '3px' }}>{primaryLabel}</h3>
        </div>
      </div>

      <div className="stat-pill-card stat-pill-spruce">
        <div>
          <p style={{ fontSize: '0.72rem', fontWeight: '600', color: '#64748b' }}>Processing latency</p>
          <h3 style={{ fontSize: '1.15rem', fontWeight: '700', color: '#0d254b', marginTop: '3px', fontVariantNumeric: 'tabular-nums' }}>{latency}</h3>
        </div>
      </div>

      <div className="stat-pill-card stat-pill-teal">
        <div>
          <p style={{ fontSize: '0.72rem', fontWeight: '600', color: '#64748b' }}>Image clarity</p>
          <h3 style={{ fontSize: '1.15rem', fontWeight: '700', color: '#0d254b', marginTop: '3px', fontVariantNumeric: 'tabular-nums' }}>{sharpness}</h3>
        </div>
      </div>
    </div>
  );
}
