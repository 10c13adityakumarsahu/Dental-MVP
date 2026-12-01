import React, { useEffect, useState } from 'react';
import { X, Calendar, Clock, CheckCircle2, AlertOctagon } from 'lucide-react';
import { API_BASE_URL } from '../config';

export default function HistoryModal({ isOpen, onClose }) {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setLoading(true);
      fetch(`${API_BASE_URL}/api/v1/history/`)
        .then(res => res.json())
        .then(data => {
          setHistory(data);
          setLoading(false);
        })
        .catch(err => {
          console.error('History fetch error:', err);
          setLoading(false);
        });
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      background: 'rgba(0, 0, 0, 0.75)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '1.5rem',
      zIndex: 100
    }}>
      <div className="sleek-card" style={{
        width: '100%',
        maxWidth: '640px',
        maxHeight: '80vh',
        display: 'flex',
        flexDirection: 'column',
        padding: '1.5rem',
        overflow: 'hidden'
      }}>
        {/* Modal Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
          <div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: '700', color: '#f8fafc' }}>
              Screening History
            </h3>
            <p style={{ fontSize: '0.75rem', color: '#64748b' }}>
              Previous scans stored in database
            </p>
          </div>
          <button
            onClick={onClose}
            style={{
              background: '#171c28',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              borderRadius: '8px',
              width: '32px',
              height: '32px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#94a3b8',
              cursor: 'pointer'
            }}
          >
            <X size={16} />
          </button>
        </div>

        {/* Scrollable Records */}
        <div style={{ overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '10px', paddingRight: '4px' }}>
          {loading && (
            <p style={{ textAlign: 'center', color: '#94a3b8', padding: '2rem 0' }}>
              Loading audit logs...
            </p>
          )}

          {!loading && history.length === 0 && (
            <p style={{ textAlign: 'center', color: '#94a3b8', padding: '2rem 0' }}>
              No previous scans found in database.
            </p>
          )}

          {!loading && history.map((record) => {
            const dateStr = new Date(record.created_at).toLocaleString();
            return (
              <div
                key={record.request_id}
                style={{
                  background: 'rgba(2, 6, 23, 0.6)',
                  border: '1px solid rgba(255, 255, 255, 0.06)',
                  borderRadius: '14px',
                  padding: '12px 16px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '12px'
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {record.accepted ? (
                      <CheckCircle2 size={16} color="#34d399" />
                    ) : (
                      <AlertOctagon size={16} color="#f87171" />
                    )}
                    <span style={{ fontWeight: '700', fontSize: '0.9rem', color: '#f8fafc' }}>
                      {record.top_condition || (record.accepted ? 'Inconclusive' : 'Quality Rejected')}
                    </span>
                    {record.confidence && (
                      <span style={{ fontSize: '0.75rem', fontFamily: "'JetBrains Mono', monospace", color: '#38bdf8' }}>
                        {(record.confidence * 100).toFixed(1)}%
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '4px' }}>
                    {dateStr} • ID: {String(record.request_id).slice(0, 8)}...
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <span style={{
                    fontSize: '0.75rem',
                    fontFamily: "'JetBrains Mono', monospace",
                    padding: '3px 8px',
                    borderRadius: '6px',
                    background: 'rgba(255, 255, 255, 0.05)',
                    color: '#94a3b8'
                  }}>
                    {record.latency_ms ? `${record.latency_ms} ms` : '-'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
