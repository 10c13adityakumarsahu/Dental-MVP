import React, { useState } from 'react';

export default function ProfileView({ profile, onSaveProfile }) {
  const [name, setName] = useState(profile.name || 'Attending Clinician');
  const [license, setLicense] = useState(profile.license || 'DEN-2026-9041');
  const [clinic, setClinic] = useState(profile.clinic || 'Central Dental Health Center');
  const [email, setEmail] = useState(profile.email || 'clinician@dental.ai');
  const [department, setDepartment] = useState(profile.department || 'Oral Diagnosis & Triage');
  const [saved, setSaved] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    onSaveProfile({ name, license, clinic, email, department });
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="palette-card" style={{ maxWidth: '640px', margin: '0 auto' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: '800', color: '#1e293b' }}>
          Clinician Profile
        </h2>
        <p style={{ fontSize: '0.8rem', color: '#64748b' }}>
          Attribution details attached to screening triage reports
        </p>
      </div>

      <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div>
          <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: '700', color: '#334155', textTransform: 'uppercase', marginBottom: '6px' }}>
            Full Clinician Name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            style={{
              width: '100%',
              padding: '10px 14px',
              borderRadius: '10px',
              border: '1px solid #cbd5e1',
              backgroundColor: '#f8fafc',
              fontSize: '0.9rem',
              color: '#1e293b',
              outline: 'none'
            }}
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: '700', color: '#334155', textTransform: 'uppercase', marginBottom: '6px' }}>
              License / Registration ID
            </label>
            <input
              type="text"
              value={license}
              onChange={(e) => setLicense(e.target.value)}
              required
              style={{
                width: '100%',
                padding: '10px 14px',
                borderRadius: '10px',
                border: '1px solid #cbd5e1',
                backgroundColor: '#f8fafc',
                fontSize: '0.85rem',
                color: '#1e293b',
                fontFamily: 'monospace',
                outline: 'none'
              }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: '700', color: '#334155', textTransform: 'uppercase', marginBottom: '6px' }}>
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              style={{
                width: '100%',
                padding: '10px 14px',
                borderRadius: '10px',
                border: '1px solid #cbd5e1',
                backgroundColor: '#f8fafc',
                fontSize: '0.85rem',
                color: '#1e293b',
                outline: 'none'
              }}
            />
          </div>
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: '700', color: '#334155', textTransform: 'uppercase', marginBottom: '6px' }}>
            Clinic / Institutional Facility
          </label>
          <input
            type="text"
            value={clinic}
            onChange={(e) => setClinic(e.target.value)}
            required
            style={{
              width: '100%',
              padding: '10px 14px',
              borderRadius: '10px',
              border: '1px solid #cbd5e1',
              backgroundColor: '#f8fafc',
              fontSize: '0.9rem',
              color: '#1e293b',
              outline: 'none'
            }}
          />
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: '700', color: '#334155', textTransform: 'uppercase', marginBottom: '6px' }}>
            Department
          </label>
          <input
            type="text"
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            required
            style={{
              width: '100%',
              padding: '10px 14px',
              borderRadius: '10px',
              border: '1px solid #cbd5e1',
              backgroundColor: '#f8fafc',
              fontSize: '0.9rem',
              color: '#1e293b',
              outline: 'none'
            }}
          />
        </div>

        <button
          type="submit"
          className="btn-primary"
          style={{ marginTop: '0.5rem', padding: '12px', fontSize: '0.9rem' }}
        >
          Save Clinician Profile
        </button>

        {saved && (
          <div style={{
            padding: '10px',
            borderRadius: '10px',
            backgroundColor: '#dcfce7',
            color: '#15803d',
            fontSize: '0.85rem',
            fontWeight: '600',
            textAlign: 'center'
          }}>
            Profile updated successfully
          </div>
        )}
      </form>
    </div>
  );
}
