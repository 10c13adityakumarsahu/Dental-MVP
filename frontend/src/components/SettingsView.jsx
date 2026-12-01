import React from 'react';

export default function SettingsView() {
  return (
    <div className="palette-card" style={{ maxWidth: '680px', margin: '0 auto' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: '800', color: '#1e293b' }}>
          System Configuration
        </h2>
        <p style={{ fontSize: '0.8rem', color: '#64748b' }}>
          Diagnostic engine hyperparameters & runtime environment
        </p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        {/* Model Spec */}
        <div style={{ backgroundColor: '#f8fafc', padding: '1.25rem', borderRadius: '14px', border: '1px solid #eef2f9' }}>
          <div style={{ color: '#0d254b', fontWeight: '800', fontSize: '0.9rem', marginBottom: '8px' }}>
            Model Execution Specification
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '0.8rem' }}>
            <div><span style={{ color: '#64748b' }}>Artifact:</span> <strong style={{ color: '#1e293b' }}>dental_model_v2.0.0.onnx</strong></div>
            <div><span style={{ color: '#64748b' }}>Runtime:</span> <strong style={{ color: '#1e293b' }}>CPU Execution Provider</strong></div>
            <div><span style={{ color: '#64748b' }}>Input Dimension:</span> <strong style={{ color: '#1e293b' }}>1 × 3 × 128 × 128</strong></div>
            <div><span style={{ color: '#64748b' }}>Precision:</span> <strong style={{ color: '#1e293b' }}>FP32 Normalized</strong></div>
          </div>
        </div>

        {/* Quality Gate Guardrails */}
        <div style={{ backgroundColor: '#f8fafc', padding: '1.25rem', borderRadius: '14px', border: '1px solid #eef2f9' }}>
          <div style={{ color: '#0d254b', fontWeight: '800', fontSize: '0.9rem', marginBottom: '8px' }}>
            Quality Gate Thresholds
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '0.8rem' }}>
            <div><span style={{ color: '#64748b' }}>Sharpness Variance Floor:</span> <strong style={{ color: '#1e293b' }}>≥ 120.0</strong></div>
            <div><span style={{ color: '#64748b' }}>Confidence Floor:</span> <strong style={{ color: '#1e293b' }}>≥ 65.0%</strong></div>
            <div><span style={{ color: '#64748b' }}>Brightness Minimum:</span> <strong style={{ color: '#1e293b' }}>45.0 / 255</strong></div>
            <div><span style={{ color: '#64748b' }}>Brightness Maximum:</span> <strong style={{ color: '#1e293b' }}>225.0 / 255</strong></div>
          </div>
        </div>

        {/* Privacy & Compliance */}
        <div style={{ backgroundColor: '#f8fafc', padding: '1.25rem', borderRadius: '14px', border: '1px solid #eef2f9' }}>
          <div style={{ color: '#0d254b', fontWeight: '800', fontSize: '0.9rem', marginBottom: '8px' }}>
            Data Privacy & Retention Policy
          </div>
          <p style={{ fontSize: '0.8rem', color: '#475569', lineHeight: '1.5' }}>
            <strong>Volatile Memory Mode Active:</strong> Patient intraoral images are decoded in system RAM, evaluated by the model, and discarded immediately upon return of the result. No raw patient photos are written to persistent disks.
          </p>
        </div>
      </div>
    </div>
  );
}
