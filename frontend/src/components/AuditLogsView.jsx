import React, { useEffect, useState } from 'react';
import { API_BASE_URL } from '../config';

export default function AuditLogsView() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/v1/history/`)
      .then(res => res.json())
      .then(data => {
        setHistory(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  return (
    <div className="palette-card">
      <div style={{ marginBottom: '1.25rem' }}>
        <h2 style={{ fontSize: '1.2rem', fontWeight: '800', color: '#1e293b' }}>
          Screening Audit Trail
        </h2>
        <p style={{ fontSize: '0.8rem', color: '#64748b' }}>
          Persistent records stored in database
        </p>
      </div>

      {loading && (
        <div style={{ textAlign: 'center', padding: '3rem 0', color: '#64748b' }}>
          <div className="spinner" style={{ margin: '0 auto 12px' }}></div>
          Loading audit records...
        </div>
      )}

      {!loading && history.length === 0 && (
        <div style={{ textAlign: 'center', padding: '3rem 0', color: '#64748b' }}>
          No screening logs recorded yet.
        </div>
      )}

      {!loading && history.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {history.map((record) => {
            const dateStr = new Date(record.created_at).toLocaleString();
            return (
              <div
                key={record.request_id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '12px 16px',
                  borderRadius: '12px',
                  backgroundColor: '#f8fafc',
                  border: '1px solid #eef2f9'
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{
                      display: 'inline-block',
                      width: '8px',
                      height: '8px',
                      borderRadius: '50%',
                      backgroundColor: record.accepted ? '#15803d' : '#b91c1c'
                    }}></span>
                    <span style={{ fontWeight: '700', fontSize: '0.9rem', color: '#1e293b' }}>
                      {record.patient_name || 'Anonymous Patient'}
                    </span>
                    <span style={{ fontSize: '0.8rem', color: '#64748b' }}>
                      • {record.top_condition || (record.accepted ? 'Inconclusive' : 'Quality Rejected')}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '3px' }}>
                    {dateStr} • ID: {record.patient_id || String(record.request_id).slice(0, 8)}
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  {record.confidence && (
                    <div style={{ fontSize: '0.85rem', fontWeight: '800', color: '#0d254b' }}>
                      {(record.confidence * 100).toFixed(1)}%
                    </div>
                  )}
                  <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                    {record.latency_ms ? `${record.latency_ms} ms` : '-'}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
