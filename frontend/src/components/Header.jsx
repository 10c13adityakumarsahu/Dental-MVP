import React from 'react';
import { History } from 'lucide-react';

export default function Header({ onToggleHistory, backendReady }) {
  return (
    <header style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingBottom: '1.75rem',
      marginBottom: '2rem',
      borderBottom: '1px solid rgba(255, 255, 255, 0.08)'
    }}>
      {/* Brand Identity */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div style={{
          width: '34px',
          height: '34px',
          borderRadius: '10px',
          backgroundColor: '#171c28',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#38bdf8',
          fontWeight: '700',
          fontSize: '1rem'
        }}>
          D
        </div>
        <div>
          <h1 style={{ fontSize: '1.15rem', fontWeight: '700', color: '#f8fafc', letterSpacing: '-0.02em', lineHeight: 1.2 }}>
            DentalAI
          </h1>
          <p style={{ fontSize: '0.75rem', color: '#64748b' }}>
            Oral Screening System
          </p>
        </div>
      </div>

      {/* Right Actions: Minimal Status & History */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        {/* Simple subtle status indicator */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', color: '#94a3b8' }}>
          <span style={{
            width: '6px',
            height: '6px',
            borderRadius: '50%',
            backgroundColor: backendReady ? '#34d399' : '#f87171'
          }}></span>
          <span>{backendReady ? 'Ready' : 'Connecting'}</span>
        </div>

        {/* Minimal History Button */}
        <button
          onClick={onToggleHistory}
          style={{
            background: '#171c28',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            borderRadius: '10px',
            color: '#cbd5e1',
            padding: '7px 12px',
            fontSize: '0.8rem',
            fontWeight: '500',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            cursor: 'pointer',
            transition: 'background-color 0.15s ease'
          }}
          onMouseEnter={e => e.currentTarget.style.backgroundColor = '#1e2434'}
          onMouseLeave={e => e.currentTarget.style.backgroundColor = '#171c28'}
        >
          <History size={14} color="#94a3b8" />
          History
        </button>
      </div>
    </header>
  );
}
