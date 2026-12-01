import React, { useState } from 'react';

export default function LandingPage({ onEnterTerminal, clinicianProfile }) {
  const [clinicianName, setClinicianName] = useState(clinicianProfile.name || '');
  const [department, setDepartment] = useState(clinicianProfile.department || 'Oral Diagnosis & Triage');

  const handleLaunch = (e) => {
    e.preventDefault();
    onEnterTerminal({
      name: clinicianName.trim() || 'Attending Clinician',
      department: department
    });
  };

  return (
    <div style={{ backgroundColor: '#e8efed', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      
      {/* Top Navbar */}
      <nav className="landing-navbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            width: '36px',
            height: '36px',
            borderRadius: '10px',
            backgroundColor: '#2d4a43',
            color: '#ffffff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: '800',
            fontSize: '1rem'
          }}>
            D
          </div>
          <div>
            <span style={{ fontSize: '1.15rem', fontWeight: '800', color: '#1e293b', letterSpacing: '-0.02em' }}>
              DentalAI
            </span>
            <span style={{ display: 'block', fontSize: '0.7rem', color: '#64748b', fontWeight: '500' }}>
              Clinical Triage Platform
            </span>
          </div>
        </div>

        <div className="landing-nav-links">
          <a href="#conditions">Conditions Evaluated</a>
          <a href="#workflow">Clinical Workflow</a>
          <a href="#privacy">Privacy & Compliance</a>
          <button
            onClick={() => onEnterTerminal({ name: clinicianName || 'Attending Clinician', department })}
            className="btn-primary"
            style={{ padding: '9px 18px', fontSize: '0.85rem' }}
          >
            Open Screening Terminal
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="landing-hero">
        <div>
          <div style={{
            display: 'inline-block',
            padding: '5px 14px',
            borderRadius: '999px',
            backgroundColor: '#d8e4e0',
            color: '#2d4a43',
            fontSize: '0.75rem',
            fontWeight: '700',
            letterSpacing: '0.04em',
            textTransform: 'uppercase',
            marginBottom: '1.25rem'
          }}>
            Chairside Intraoral Decision Support
          </div>

          <h1 style={{
            fontSize: '2.6rem',
            fontWeight: '800',
            color: '#1e293b',
            lineHeight: '1.2',
            letterSpacing: '-0.03em',
            marginBottom: '1.25rem'
          }}>
            Automated Oral Condition Screening for Modern Dental Practice
          </h1>

          <p style={{
            fontSize: '1.05rem',
            color: '#475569',
            lineHeight: '1.65',
            marginBottom: '2rem'
          }}>
            Instant preliminary classification across 5 critical oral conditions directly from patient imagery. Built for dental chairs, hygiene check-ins, and outpatient pre-screening without hardware delays.
          </p>

          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginBottom: '2.5rem' }}>
            <button
              onClick={() => onEnterTerminal({ name: clinicianName || 'Attending Clinician', department })}
              className="btn-primary"
              style={{ padding: '14px 28px', fontSize: '0.95rem' }}
            >
              Launch Screening Terminal
            </button>
            <a
              href="#conditions"
              className="btn-secondary"
              style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', padding: '14px 24px', fontSize: '0.95rem' }}
            >
              View Clinical Scope
            </a>
          </div>

          {/* Key Facts Row */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '1.5rem',
            paddingTop: '1.5rem',
            borderTop: '1px solid #d1deda'
          }}>
            <div>
              <div style={{ fontSize: '1.35rem', fontWeight: '800', color: '#2d4a43' }}>5 Classes</div>
              <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '2px' }}>Caries to Hypodontia</div>
            </div>
            <div>
              <div style={{ fontSize: '1.35rem', fontWeight: '800', color: '#2d4a43' }}>Sub-50ms</div>
              <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '2px' }}>Rapid CPU Classification</div>
            </div>
            <div>
              <div style={{ fontSize: '1.35rem', fontWeight: '800', color: '#2d4a43' }}>RAM Only</div>
              <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '2px' }}>Zero-Retention Privacy</div>
            </div>
          </div>
        </div>

        {/* Right Form Card: Clinician Terminal Access */}
        <div className="palette-card" style={{ padding: '2rem' }}>
          <div style={{ marginBottom: '1.5rem' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: '700', color: '#1e293b' }}>
              Screening Terminal Sign-In
            </h2>
            <p style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '4px' }}>
              Enter attending clinician details to initiate patient intake
            </p>
          </div>

          <form onSubmit={handleLaunch} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: '700', color: '#334155', textTransform: 'uppercase', marginBottom: '6px' }}>
                Clinician Full Name
              </label>
              <input
                type="text"
                placeholder="e.g. Dr. Jane Smith"
                value={clinicianName}
                onChange={(e) => setClinicianName(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: '10px',
                  border: '1px solid #cbd5e1',
                  backgroundColor: '#f8faf9',
                  fontSize: '0.9rem',
                  outline: 'none',
                  color: '#1e293b'
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: '700', color: '#334155', textTransform: 'uppercase', marginBottom: '6px' }}>
                Clinical Department
              </label>
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: '10px',
                  border: '1px solid #cbd5e1',
                  backgroundColor: '#f8faf9',
                  fontSize: '0.85rem',
                  outline: 'none',
                  color: '#1e293b'
                }}
              >
                <option value="Oral Diagnosis & Triage">Oral Diagnosis & Triage</option>
                <option value="General Restorative Clinic">General Restorative Clinic</option>
                <option value="Periodontology & Hygiene">Periodontology & Hygiene</option>
                <option value="Pediatric & Orthodontic">Pediatric & Orthodontic</option>
              </select>
            </div>

            <div style={{
              backgroundColor: '#f4f7f6',
              borderRadius: '10px',
              padding: '10px 12px',
              fontSize: '0.75rem',
              color: '#475569',
              lineHeight: '1.5',
              border: '1px solid #e2e8e6'
            }}>
              Session records will be attributed to this clinician profile and stored in the persistent audit database.
            </div>

            <button
              type="submit"
              className="btn-primary"
              style={{
                width: '100%',
                padding: '12px',
                fontSize: '0.9rem',
                marginTop: '0.5rem'
              }}
            >
              Enter Screening Workspace →
            </button>
          </form>
        </div>
      </section>

      {/* Conditions Section */}
      <section id="conditions" style={{ maxWidth: '1200px', margin: '0 auto', padding: '4rem 2rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <span style={{ fontSize: '0.75rem', fontWeight: '700', color: '#d49e35', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Diagnostic Taxonomy
          </span>
          <h2 style={{ fontSize: '2rem', fontWeight: '800', color: '#1e293b', marginTop: '6px' }}>
            5 Clinical Conditions Evaluated
          </h2>
          <p style={{ fontSize: '0.95rem', color: '#64748b', maxWidth: '640px', margin: '8px auto 0' }}>
            Trained on multi-source clinical datasets with strict validation floors and confidence calibration.
          </p>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '1.25rem'
        }}>
          {/* 1. Caries */}
          <div className="palette-card">
            <div style={{ display: 'inline-block', padding: '4px 10px', borderRadius: '6px', backgroundColor: '#fee2e2', color: '#991b1b', fontSize: '0.7rem', fontWeight: '700', marginBottom: '10px' }}>
              High Urgency
            </div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: '#1e293b', marginBottom: '6px' }}>Dental Caries</h3>
            <p style={{ fontSize: '0.8rem', color: '#64748b', lineHeight: '1.6' }}>
              Demineralization of hard tooth structure by cariogenic biofilm acids. Detects enamel breakdown and cavitations.
            </p>
          </div>

          {/* 2. Gingivitis */}
          <div className="palette-card">
            <div style={{ display: 'inline-block', padding: '4px 10px', borderRadius: '6px', backgroundColor: '#fef3c7', color: '#92400e', fontSize: '0.7rem', fontWeight: '700', marginBottom: '10px' }}>
              Moderate Urgency
            </div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: '#1e293b', marginBottom: '6px' }}>Gingivitis</h3>
            <p style={{ fontSize: '0.8rem', color: '#64748b', lineHeight: '1.6' }}>
              Inflammation confined to the marginal soft tissues. Identifies erythema, edema, and bleeding indicators along gums.
            </p>
          </div>

          {/* 3. Ulcers */}
          <div className="palette-card">
            <div style={{ display: 'inline-block', padding: '4px 10px', borderRadius: '6px', backgroundColor: '#fef3c7', color: '#92400e', fontSize: '0.7rem', fontWeight: '700', marginBottom: '10px' }}>
              Moderate Urgency
            </div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: '#1e293b', marginBottom: '6px' }}>Oral Ulcers</h3>
            <p style={{ fontSize: '0.8rem', color: '#64748b', lineHeight: '1.6' }}>
              Painful mucosal erosions with necrotic fibrinous bases and inflammatory red halos (canker sores, trauma).
            </p>
          </div>

          {/* 4. Discoloration */}
          <div className="palette-card">
            <div style={{ display: 'inline-block', padding: '4px 10px', borderRadius: '6px', backgroundColor: '#e0f2fe', color: '#0369a1', fontSize: '0.7rem', fontWeight: '700', marginBottom: '10px' }}>
              Low Urgency
            </div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: '#1e293b', marginBottom: '6px' }}>Tooth Discoloration</h3>
            <p style={{ fontSize: '0.8rem', color: '#64748b', lineHeight: '1.6' }}>
              Chromogenic staining across enamel surfaces from tannins, chromogenic bacteria, or intrinsic fluorosis bands.
            </p>
          </div>

          {/* 5. Hypodontia */}
          <div className="palette-card">
            <div style={{ display: 'inline-block', padding: '4px 10px', borderRadius: '6px', backgroundColor: '#fef3c7', color: '#92400e', fontSize: '0.7rem', fontWeight: '700', marginBottom: '10px' }}>
              Moderate Urgency
            </div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: '#1e293b', marginBottom: '6px' }}>Hypodontia</h3>
            <p style={{ fontSize: '0.8rem', color: '#64748b', lineHeight: '1.6' }}>
              Congenitally absent permanent or deciduous teeth leading to arch gaps, diastemas, and abnormal spacing.
            </p>
          </div>
        </div>
      </section>

      {/* Workflow Section */}
      <section id="workflow" style={{ backgroundColor: '#ffffff', borderTop: '1px solid #d1deda', borderBottom: '1px solid #d1deda', padding: '4rem 2rem' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: '700', color: '#2d4a43', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Operational Pipeline
            </span>
            <h2 style={{ fontSize: '2rem', fontWeight: '800', color: '#1e293b', marginTop: '6px' }}>
              How Chairside Screening Operates
            </h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '2rem' }}>
            <div style={{ padding: '1.5rem', backgroundColor: '#f8faf9', borderRadius: '16px', border: '1px solid #e2e8e6' }}>
              <div style={{ fontSize: '1.5rem', fontWeight: '800', color: '#d49e35', marginBottom: '8px' }}>01</div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: '#1e293b', marginBottom: '6px' }}>Patient Framing</h3>
              <p style={{ fontSize: '0.85rem', color: '#64748b', lineHeight: '1.6' }}>
                Clinician or patient aligns teeth arch inside the targeted viewfinder guide, or uploads a clinical macro photograph.
              </p>
            </div>

            <div style={{ padding: '1.5rem', backgroundColor: '#f8faf9', borderRadius: '16px', border: '1px solid #e2e8e6' }}>
              <div style={{ fontSize: '1.5rem', fontWeight: '800', color: '#2d4a43', marginBottom: '8px' }}>02</div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: '#1e293b', marginBottom: '6px' }}>Automated Quality Gate</h3>
              <p style={{ fontSize: '0.85rem', color: '#64748b', lineHeight: '1.6' }}>
                Image brightness and Laplacian edge variance are checked before inference to reject blurry or glare-compromised photos.
              </p>
            </div>

            <div style={{ padding: '1.5rem', backgroundColor: '#f8faf9', borderRadius: '16px', border: '1px solid #e2e8e6' }}>
              <div style={{ fontSize: '1.5rem', fontWeight: '800', color: '#148c84', marginBottom: '8px' }}>03</div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: '#1e293b', marginBottom: '6px' }}>Immediate Triage Report</h3>
              <p style={{ fontSize: '0.85rem', color: '#64748b', lineHeight: '1.6' }}>
                Full multi-class distribution and recommended care pathways are rendered instantly and logged to the patient audit record.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer id="privacy" style={{ padding: '2.5rem 2rem', textAlign: 'center', backgroundColor: '#e8efed' }}>
        <p style={{ fontSize: '0.8rem', color: '#64748b', maxWidth: '720px', margin: '0 auto', lineHeight: '1.6' }}>
          <strong>Regulatory Notice:</strong> DentalAI is an investigational decision-support aid intended for licensed oral healthcare professionals. It does not provide an independent diagnostic conclusion. All clinical judgments remain the responsibility of the attending dentist.
        </p>
      </footer>

    </div>
  );
}
