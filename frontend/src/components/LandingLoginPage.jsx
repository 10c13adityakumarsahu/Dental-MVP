import React, { useState } from 'react';
import { ShieldCheck, ArrowRight, Activity, Layers, Lock, User, Key } from 'lucide-react';

export default function LandingLoginPage({ onLogin, clinicianProfile }) {
  const [email, setEmail] = useState(clinicianProfile.email || 'clinician@dental.ai');
  const [password, setPassword] = useState('••••••••');
  const [department, setDepartment] = useState(clinicianProfile.department || 'Oral Diagnosis & Triage');

  const handleSubmit = (e) => {
    e.preventDefault();
    onLogin({ email, department });
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '1.5rem',
      backgroundColor: '#e8efed'
    }}>
      <div style={{
        width: '100%',
        maxWidth: '920px',
        backgroundColor: '#ffffff',
        borderRadius: '24px',
        boxShadow: '0 12px 35px rgba(45, 74, 67, 0.08)',
        border: '1px solid #d8e2df',
        overflow: 'hidden',
        display: 'grid',
        gridTemplateColumns: '1.1fr 1fr'
      }}>
        {/* Left Spruce Panel */}
        <div style={{
          backgroundColor: '#2d4a43',
          padding: '2.5rem 2rem',
          color: '#ffffff',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between'
        }}>
          <div>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '6px 14px',
              borderRadius: '999px',
              backgroundColor: '#233d36',
              color: '#d49e35',
              fontSize: '0.75rem',
              fontWeight: '700',
              marginBottom: '1.5rem'
            }}>
              <ShieldCheck size={16} />
              CLINICAL AI WORKSPACE
            </div>

            <h1 style={{ fontSize: '1.8rem', fontWeight: '800', lineHeight: '1.25', marginBottom: '1rem' }}>
              DentalAI Screening & Triage Terminal
            </h1>

            <p style={{ fontSize: '0.85rem', color: '#c9ded9', lineHeight: '1.6', marginBottom: '2rem' }}>
              High-speed oral condition classification powered by an embedded ONNX Runtime engine. Provides immediate clinical screening support for intraoral imagery.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.8rem', color: '#ffffff' }}>
                <div style={{ width: '28px', height: '28px', borderRadius: '8px', backgroundColor: '#3b5f56', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Layers size={16} color="#d49e35" />
                </div>
                <span>5 Diagnostic Classes (Caries, Gingivitis, Ulcers, Discoloration, Hypodontia)</span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.8rem', color: '#ffffff' }}>
                <div style={{ width: '28px', height: '28px', borderRadius: '8px', backgroundColor: '#3b5f56', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Activity size={16} color="#34d399" />
                </div>
                <span>Sub-5ms CPU Inference Latency • Zero Cloud GPU Required</span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.8rem', color: '#ffffff' }}>
                <div style={{ width: '28px', height: '28px', borderRadius: '8px', backgroundColor: '#3b5f56', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Lock size={16} color="#38bdf8" />
                </div>
                <span>In-Memory Volatile Processing • Zero-Retention Privacy Architecture</span>
              </div>
            </div>
          </div>

          <div style={{ fontSize: '0.75rem', color: '#a3be8c', paddingTop: '1.5rem', borderTop: '1px solid #3b5f56' }}>
            Production Model: v3.0.0 • Institutional Dental AI Service
          </div>
        </div>

        {/* Right Authentication Form */}
        <div style={{ padding: '2.5rem 2rem', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <div style={{ marginBottom: '1.75rem' }}>
            <h2 style={{ fontSize: '1.35rem', fontWeight: '800', color: '#1e293b' }}>
              Clinician Authentication
            </h2>
            <p style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '4px' }}>
              Sign in to access patient screening terminal
            </p>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                CLINICIAN EMAIL / ID
              </label>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 14px',
                borderRadius: '12px',
                border: '1px solid #cbd5e1',
                backgroundColor: '#f8fafc'
              }}>
                <User size={16} color="#64748b" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  style={{
                    border: 'none',
                    background: 'transparent',
                    outline: 'none',
                    width: '100%',
                    fontSize: '0.85rem',
                    color: '#1e293b'
                  }}
                />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                ACCESS PIN / PASSWORD
              </label>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 14px',
                borderRadius: '12px',
                border: '1px solid #cbd5e1',
                backgroundColor: '#f8fafc'
              }}>
                <Key size={16} color="#64748b" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  style={{
                    border: 'none',
                    background: 'transparent',
                    outline: 'none',
                    width: '100%',
                    fontSize: '0.85rem',
                    color: '#1e293b'
                  }}
                />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: '700', color: '#334155', marginBottom: '6px' }}>
                CLINICAL DEPARTMENT
              </label>
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: '12px',
                  border: '1px solid #cbd5e1',
                  backgroundColor: '#f8fafc',
                  fontSize: '0.85rem',
                  color: '#1e293b',
                  outline: 'none'
                }}
              >
                <option value="Oral Diagnosis & Triage">Oral Diagnosis & Triage</option>
                <option value="General Restorative Clinic">General Restorative Clinic</option>
                <option value="Periodontology & Hygiene">Periodontology & Hygiene</option>
                <option value="Orthodontics & Pediatric">Orthodontics & Pediatric</option>
              </select>
            </div>

            <button
              type="submit"
              style={{
                marginTop: '1rem',
                backgroundColor: '#2d4a43',
                color: '#ffffff',
                border: 'none',
                borderRadius: '12px',
                padding: '12px',
                fontSize: '0.9rem',
                fontWeight: '700',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                cursor: 'pointer',
                boxShadow: '0 4px 14px rgba(45, 74, 67, 0.25)',
                transition: 'background-color 0.15s ease'
              }}
              onMouseEnter={e => e.currentTarget.style.backgroundColor = '#233d36'}
              onMouseLeave={e => e.currentTarget.style.backgroundColor = '#2d4a43'}
            >
              Enter Screening Workspace
              <ArrowRight size={16} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
