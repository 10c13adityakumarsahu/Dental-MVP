/**
 * AurasmileLanding.jsx
 * Refined Dentiva experience:
 * - Clean hairline borders, zero heavy shadows or border glows
 * - Seamless native-navy 3D molar with separated SVG orbital ring & 4-point sparkles
 * - Calm vertical float (no to-and-fro crown wobble)
 * - Geometric Dentiva brand mark
 * - Interactive Results Carousel + Operatory Photo Carousel with redesigned inner templates
 */

import React, { useEffect, useRef, useState } from 'react';

const LANDING_CSS = `
  *, *::before, *::after { box-sizing: border-box; }
  html { scroll-behavior: smooth; }
  html, body, #root { margin: 0; padding: 0; width: 100%; overflow-x: hidden; }

  .dt-root {
    width: 100%;
    min-height: 100vh;
    background-color: #ffffff;
    color: #0f172a;
    font-family: 'DM Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    overflow-x: hidden;
    -webkit-font-smoothing: antialiased;
  }

  .dt-root h1, .dt-root h2, .dt-root h3, .dt-root h4, .dt-brand {
    font-family: 'Domine', Georgia, serif;
    font-weight: 700;
  }

  /* ── Clean Buttons (Flat/Crisp, No Heavy Glows) ── */
  .dt-btn-primary {
    background-color: #0d254b;
    color: #ffffff;
    border: 1px solid #0d254b;
    border-radius: 999px;
    padding: 13px 28px;
    font-size: 0.94rem;
    font-weight: 600;
    font-family: 'DM Sans', sans-serif;
    cursor: pointer;
    transition: transform 180ms cubic-bezier(0.22, 1, 0.36, 1), background-color 160ms ease;
    white-space: nowrap;
  }
  .dt-btn-primary:hover {
    background-color: #16376b;
    transform: translateY(-1px);
  }
  .dt-btn-primary:active {
    transform: scale(0.97);
  }

  .dt-btn-white {
    background-color: #ffffff;
    color: #0d254b;
    border: 1px solid #ffffff;
    border-radius: 999px;
    padding: 12px 26px;
    font-size: 0.9rem;
    font-weight: 700;
    font-family: 'DM Sans', sans-serif;
    cursor: pointer;
    transition: transform 180ms cubic-bezier(0.22, 1, 0.36, 1), background-color 160ms ease;
    white-space: nowrap;
  }
  .dt-btn-white:hover {
    background-color: #f8fafc;
    transform: translateY(-1px);
  }
  .dt-btn-white:active {
    transform: scale(0.97);
  }

  .dt-btn-header {
    background-color: #0d254b;
    color: #ffffff;
    border: 1px solid rgba(255, 255, 255, 0.32);
    border-radius: 999px;
    padding: 9px 20px;
    font-size: 0.84rem;
    font-weight: 600;
    font-family: 'DM Sans', sans-serif;
    cursor: pointer;
    transition: background-color 160ms ease, transform 180ms cubic-bezier(0.22, 1, 0.36, 1);
    white-space: nowrap;
  }
  .dt-btn-header:hover {
    background-color: #163a70;
    transform: translateY(-1px);
  }
  .dt-btn-header:active {
    transform: scale(0.97);
  }

  .dt-nav-link {
    text-decoration: none;
    color: #475569;
    font-size: 0.9rem;
    font-weight: 500;
    transition: color 160ms ease;
  }
  .dt-nav-link:hover {
    color: #0d254b;
  }

  .dt-demo-link {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    text-decoration: none;
    color: #334155;
    font-size: 0.9rem;
    font-weight: 600;
    padding: 8px 12px;
    border-radius: 999px;
    transition: background-color 160ms ease, color 160ms ease;
  }
  .dt-demo-link:hover {
    background-color: #f1f5f9;
    color: #0d254b;
  }

  /* ── Calm Steady Vertical Float (No Rocking/Wobble) ── */
  @keyframes gentleLevitate {
    0%, 100% { transform: translateY(0px); }
    50%      { transform: translateY(-8px); }
  }
  .dt-tooth-calm {
    animation: gentleLevitate 4.8s ease-in-out infinite;
    will-change: transform;
  }

  /* ── Hero Orbital Ring Draw-In on Initial Load ── */
  @keyframes drawHeroRing {
    0%   { stroke-dashoffset: 440; opacity: 0; }
    15%  { opacity: 1; }
    100% { stroke-dashoffset: 0;   opacity: 1; }
  }
  .dt-hero-ring-path {
    stroke-dasharray: 440;
    stroke-dashoffset: 440;
    animation: drawHeroRing 1.15s cubic-bezier(0.22, 1, 0.36, 1) 0.2s forwards;
  }

  /* ── Privacy Section Scroll-Triggered Ring & Lock Animation ── */
  @keyframes drawPrivacyRing {
    0%   { stroke-dashoffset: 620; opacity: 0; }
    15%  { opacity: 1; }
    100% { stroke-dashoffset: 0;   opacity: 1; }
  }
  @keyframes lockShackleSnap {
    0%   { transform: translateY(-7px); }
    60%  { transform: translateY(1px); }
    100% { transform: translateY(0px); }
  }
  @keyframes lockBadgePulse {
    0%   { transform: scale(0.92); opacity: 0; }
    50%  { transform: scale(1.04); opacity: 1; }
    100% { transform: scale(1);    opacity: 1; }
  }
  .dt-privacy-ring-active {
    stroke-dasharray: 620;
    stroke-dashoffset: 620;
    animation: drawPrivacyRing 1.1s cubic-bezier(0.22, 1, 0.36, 1) forwards;
  }
  .dt-privacy-shackle-active {
    animation: lockShackleSnap 0.65s cubic-bezier(0.22, 1, 0.36, 1) 0.45s both;
  }
  .dt-privacy-badge-active {
    animation: lockBadgePulse 0.6s cubic-bezier(0.22, 1, 0.36, 1) 0.35s both;
  }

  /* ── Delicate 4-Point Tooth Sparkles ── */
  @keyframes twinkle {
    0%, 100% { opacity: 0.25; transform: scale(0.75) rotate(0deg); }
    50%      { opacity: 1;    transform: scale(1.12) rotate(12deg); }
  }
  .dt-sparkle-1 { animation: twinkle 2.8s ease-in-out infinite; }
  .dt-sparkle-2 { animation: twinkle 3.4s ease-in-out 0.9s infinite; }
  .dt-sparkle-3 { animation: twinkle 3.1s ease-in-out 1.7s infinite; }

  /* ── Hero 100svh Viewport Framing ── */
  .dt-hero-stage {
    position: relative;
    width: 100%;
    min-height: 100svh;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    overflow: hidden;
    background-color: #ffffff;
    border-bottom: 1px solid #e2e8f0;
  }
  .dt-header {
    position: relative;
    z-index: 10;
    width: 100%;
    max-width: 1200px;
    margin: 0 auto;
    padding: 1.5rem 2rem;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .dt-nav {
    display: flex;
    align-items: center;
    gap: 2.5rem;
  }
  .dt-hero-grid {
    position: relative;
    z-index: 5;
    width: 100%;
    max-width: 1200px;
    margin: auto;
    padding: 1.5rem 2rem 4rem;
    display: grid;
    grid-template-columns: 1.05fr 0.95fr;
    align-items: center;
    gap: 2rem;
  }

  /* ── Section 2: How It Works ── */
  .dt-steps-section {
    width: 100%;
    background-color: #f1f5f9;
    padding: 5.5rem 2rem;
    border-bottom: 1px solid #e2e8f0;
  }
  .dt-steps-grid {
    display: grid;
    grid-template-columns: 1fr auto 1fr auto 1fr;
    align-items: stretch;
    gap: 1.25rem;
  }
  .dt-step-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1.25rem;
    background-color: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 20px;
    padding: 1.75rem 1.5rem;
    box-shadow: 0 2px 10px rgba(15, 23, 42, 0.03);
    transition: border-color 180ms ease, transform 220ms cubic-bezier(0.22, 1, 0.36, 1);
  }
  .dt-step-item:hover {
    border-color: #cbd5e1;
  }
  .dt-step-copy {
    flex: 0 0 108px;
  }
  .dt-step-arrow-h {
    color: #94a3b8;
    font-size: 1.4rem;
    font-weight: 400;
    display: flex;
    align-items: center;
  }

  /* ── Section 3: Instant Results Carousel ── */
  .dt-results-section {
    width: 100%;
    background-color: #ffffff;
    padding: 5.5rem 1.5rem;
    border-bottom: 1px solid #e2e8f0;
  }
  .dt-results-card {
    max-width: 1200px;
    margin: 0 auto;
    background-color: #0d254b;
    color: #ffffff;
    border-radius: 24px;
    padding: 3.75rem 3.5rem;
    display: grid;
    grid-template-columns: 1fr 0.9fr 1.1fr;
    align-items: center;
    gap: 2.5rem;
  }
  .dt-carousel-card {
    background-color: #ffffff;
    color: #0f172a;
    border: 1px solid #e2e8f0;
    border-radius: 18px;
    padding: 1.75rem;
    transition: opacity 220ms ease;
  }
  .dt-carousel-btn {
    width: 32px;
    height: 32px;
    border-radius: 50%;
    border: 1px solid #e2e8f0;
    background-color: #f8fafc;
    color: #0d254b;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    font-size: 0.9rem;
    transition: background-color 160ms ease, border-color 160ms ease;
  }
  .dt-carousel-btn:hover {
    background-color: #e2e8f0;
  }

  /* ── Section 4: Privacy ── */
  .dt-privacy-section {
    width: 100%;
    background-color: #f8fafc;
    padding: 5.5rem 2rem;
    border-bottom: 1px solid #e2e8f0;
  }
  .dt-privacy-grid {
    max-width: 1200px;
    margin: 0 auto;
    display: grid;
    grid-template-columns: 0.85fr 1.15fr;
    align-items: center;
    gap: 4rem;
  }
  .dt-privacy-pillars {
    display: flex;
    align-items: center;
    gap: 1.75rem;
  }
  .dt-privacy-divider {
    width: 1px;
    height: 32px;
    background-color: #cbd5e1;
  }

  /* ── Section 5: FAQ & Operatory Photo Carousel ── */
  .dt-faq-section {
    width: 100%;
    background-color: #ffffff;
    padding: 5.5rem 2rem;
    border-bottom: 1px solid #e2e8f0;
  }
  .dt-faq-grid {
    max-width: 1200px;
    margin: 0 auto;
    display: grid;
    grid-template-columns: 1fr 1.05fr;
    gap: 3.5rem;
    align-items: center;
  }
  .dt-faq-item {
    background-color: #f8fafc;
    border: 1px solid #e2e8f0;
    border-radius: 12px;
    padding: 1.1rem 1.35rem;
    cursor: pointer;
    transition: background-color 180ms ease, border-color 180ms ease;
  }
  .dt-faq-item:hover {
    background-color: #ffffff;
    border-color: #cbd5e1;
  }
  .dt-faq-answer-wrap {
    display: grid;
    grid-template-rows: 0fr;
    transition: grid-template-rows 260ms cubic-bezier(0.22, 1, 0.36, 1);
  }
  .dt-faq-answer-wrap.open {
    grid-template-rows: 1fr;
  }
  .dt-faq-answer-inner {
    overflow: hidden;
  }

  .dt-operatory-card {
    border-radius: 20px;
    overflow: hidden;
    background-color: #f8fafc;
    border: 1px solid #e2e8f0;
    display: grid;
    grid-template-columns: 1.05fr 1fr;
    align-items: stretch;
    min-height: 290px;
  }
  .dt-operatory-img-wrap {
    position: relative;
    min-height: 290px;
    background-color: #e2e8f0;
    overflow: hidden;
  }
  .dt-operatory-body {
    padding: 2rem 1.75rem;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }

  /* ── Section 6: Bottom CTA & Footer ── */
  .dt-banner-section {
    width: 100%;
    background-color: #f1f5f9;
    padding: 4.5rem 1.5rem;
  }
  .dt-banner-card {
    max-width: 1200px;
    margin: 0 auto;
    background-color: #0d254b;
    color: #ffffff;
    border-radius: 24px;
    padding: 4rem 3.5rem;
    position: relative;
    overflow: hidden;
    display: flex;
    justify-content: center;
    align-items: center;
    text-align: center;
  }
  .dt-banner-tooth {
    position: absolute;
    right: 40px;
    bottom: -12px;
    z-index: 2;
    pointer-events: none;
  }
  .dt-footer-wrap {
    width: 100%;
    background-color: #ffffff;
    border-top: 1px solid #e2e8f0;
  }
  .dt-footer {
    width: 100%;
    max-width: 1200px;
    margin: 0 auto;
    padding: 1.75rem 2rem;
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 0.85rem;
    color: #64748b;
  }

  @media (prefers-reduced-motion: reduce) {
    .dt-tooth-calm, .dt-sparkle-1, .dt-sparkle-2, .dt-sparkle-3 { animation: none !important; }
    .dt-btn-primary, .dt-btn-white, .dt-step-item, .dt-faq-answer-wrap { transition: none !important; }
  }

  /* ── Responsive Breakpoints ─────────────────────────────────────────── */
  @media (max-width: 1080px) {
    .dt-steps-grid {
      grid-template-columns: 1fr;
      gap: 1.25rem;
    }
    .dt-step-arrow-h { display: none; }
    .dt-step-item {
      max-width: 480px;
      margin: 0 auto;
      width: 100%;
    }
  }

  @media (max-width: 960px) {
    .dt-hero-stage { min-height: auto; }
    .dt-hero-grid {
      grid-template-columns: 1fr;
      padding: 1.5rem 1.5rem 3.5rem;
      gap: 2.5rem;
    }
    .dt-results-card {
      grid-template-columns: 1fr;
      padding: 2.75rem 2rem;
      text-align: center;
    }
    .dt-results-card p { margin-left: auto; margin-right: auto; }
    .dt-carousel-card { text-align: left; max-width: 400px; margin: 0 auto; }
    .dt-privacy-grid {
      grid-template-columns: 1fr;
      gap: 2.5rem;
      text-align: center;
    }
    .dt-privacy-grid p { margin-left: auto; margin-right: auto; }
    .dt-privacy-pillars { justify-content: center; flex-wrap: wrap; }
    .dt-faq-grid { grid-template-columns: 1fr; gap: 2.5rem; }
    .dt-banner-tooth { display: none; }
  }

  @media (max-width: 640px) {
    .dt-header { padding: 1rem 1.25rem; }
    .dt-nav { display: none; }
    .dt-btn-header { display: none; }
    .dt-hero-svg { display: none; }
    .dt-hero-stage { background: #ffffff; }
    .dt-hero-grid { padding: 0.75rem 1.25rem 2.25rem; gap: 1.5rem; }
    .dt-hero-grid > div { min-width: 0; max-width: 100%; }
    .dt-btn-primary { padding: 12px 20px; font-size: 0.88rem; }
    .dt-hero-tooth-box {
      background-color: #0d254b;
      border-radius: 22px;
      padding: 1.25rem 1rem;
      width: 100%;
    }
    .dt-hero-tooth-box img {
      max-width: 220px !important;
    }
    .dt-steps-section { padding: 3.5rem 1.25rem; }
    .dt-step-item { flex-direction: column; text-align: center; padding: 1.75rem 1.25rem; }
    .dt-step-copy { flex: none; }
    .dt-results-section { padding: 3rem 1rem; }
    .dt-results-card { border-radius: 20px; padding: 2.25rem 1.25rem; gap: 2rem; }
    .dt-privacy-section { padding: 3.5rem 1.25rem; }
    .dt-privacy-pillars { flex-direction: column; align-items: center; gap: 1rem; }
    .dt-privacy-divider { display: none; }
    .dt-faq-section { padding: 3.5rem 1.25rem; }
    .dt-operatory-card { grid-template-columns: 1fr; min-height: auto; }
    .dt-operatory-img-wrap { min-height: 200px; height: 200px; }
    .dt-operatory-body { padding: 1.5rem; text-align: center; align-items: center; }
    .dt-operatory-dots { justify-content: center; }
    .dt-banner-section { padding: 3rem 1rem; }
    .dt-banner-card { border-radius: 20px; padding: 2.75rem 1.5rem; }
    .dt-footer { flex-direction: column; gap: 1rem; text-align: center; padding: 1.5rem 1.25rem 2.25rem; }
  }
`;

/* Refined geometric Dentiva brand logo */
function DentivaLogo({ size = 28 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="#0d254b" />
      <path
        d="M9.5 11.5C9.5 9.8 11 8.5 12.8 8.5C14.2 8.5 15 9.4 16 9.4C17 9.4 17.8 8.5 19.2 8.5C21 8.5 22.5 9.8 22.5 11.5C22.5 16.5 20.5 22.5 18.6 22.5C17.4 22.5 17 19.3 16 19.3C15 19.3 14.6 22.5 13.4 22.5C11.5 22.5 9.5 16.5 9.5 11.5Z"
        fill="#ffffff"
      />
      <path
        d="M12.5 13.5C13.6 14.8 18.4 14.8 19.5 13.5"
        stroke="#0d254b"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

/* Crisp 4-point star sparkle SVG */
function Sparkle({ className, style }) {
  return (
    <svg
      className={className}
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      style={{ position: 'absolute', pointerEvents: 'none', ...style }}
    >
      <path
        d="M12 2L14.2 9.8L22 12L14.2 14.2L12 22L9.8 14.2L2 12L9.8 9.8L12 2Z"
        fill="#e0f2fe"
      />
    </svg>
  );
}

const RESULT_SLIDES = [
  {
    status: 'Mild Cavity Risk',
    dotColor: '#f59e0b',
    confidence: 94,
    barColor: '#f59e0b',
    finding: 'Occlusal fissure demineralization detected on lower molar crown.',
    nextStep: 'Schedule a diagnostic dental check-up',
  },
  {
    status: 'Gingival Inflammation',
    dotColor: '#ef4444',
    confidence: 88,
    barColor: '#ef4444',
    finding: 'Localized marginal erythema along the lower anterior gumline.',
    nextStep: 'Book a periodontal hygiene cleaning',
  },
  {
    status: 'Healthy Baseline',
    dotColor: '#16a34a',
    confidence: 96,
    barColor: '#16a34a',
    finding: 'No visible enamel lesions, ulcers, or gingival inflammation.',
    nextStep: 'Continue routine 6-month recall',
  },
  {
    status: 'Enamel Discoloration',
    dotColor: '#3b82f6',
    confidence: 82,
    barColor: '#3b82f6',
    finding: 'Extrinsic surface staining observed with intact enamel contour.',
    nextStep: 'Discuss polishing or whitening options',
  },
];

const OPERATORY_SLIDES = [
  {
    src: '/images/dental-chair-hd.jpg',
    alt: 'Modern blue dental operatory chair',
    tag: 'Chairside Setup',
    title: 'A healthier smile is just a scan away.',
  },
  {
    src: '/images/clinical-capture.jpg',
    alt: 'Clinician capturing intraoral photo with smartphone',
    tag: 'Mobile Capture',
    title: 'Screen directly from any smartphone camera.',
  },
  {
    src: '/images/clinic-interior.jpg',
    alt: 'Clean modern architectural dental clinic',
    tag: 'Practice Ready',
    title: 'Built for everyday hygiene and recall visits.',
  },
];

export default function AurasmileLanding({ onEnterTerminal }) {
  const [openFaq, setOpenFaq] = useState(-1);
  const [resultIdx, setResultIdx] = useState(0);
  const [opIdx, setOpIdx] = useState(0);
  const [privacyVisible, setPrivacyVisible] = useState(false);
  const privacyRef = useRef(null);

  useEffect(() => {
    if (!document.getElementById('dt-landing-css')) {
      const style = document.createElement('style');
      style.id = 'dt-landing-css';
      style.textContent = LANDING_CSS;
      document.head.appendChild(style);
    }

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setPrivacyVisible(true);
      return;
    }

    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setPrivacyVisible(true);
          obs.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    if (privacyRef.current) obs.observe(privacyRef.current);

    const timer = setInterval(() => {
      setResultIdx((prev) => (prev + 1) % RESULT_SLIDES.length);
      setOpIdx((prev) => (prev + 1) % OPERATORY_SLIDES.length);
    }, 4500);

    return () => {
      obs.disconnect();
      clearInterval(timer);
    };
  }, []);

  const currentResult = RESULT_SLIDES[resultIdx];
  const currentOp = OPERATORY_SLIDES[opIdx];

  const faqs = [
    {
      q: 'Is this a diagnosis?',
      a: 'No. Dentiva is an optical screening aid that highlights potential concerns and provides confidence scores. Final diagnosis and treatment decisions always remain with a licensed dentist.',
    },
    {
      q: 'How does camera screening work?',
      a: 'Our vision model analyses a standard intraoral photograph for common signs of caries, gingivitis, oral ulcers, discoloration, and hypodontia in seconds.',
    },
    {
      q: 'What happens to my images?',
      a: 'Images are encrypted in transit, processed ephemerally for your screening report, and never shared with third parties. You can delete session data at any time.',
    },
  ];

  return (
    <div className="dt-root">
      {/* ── 01 — HERO STAGE (100svh) ── */}
      <div className="dt-hero-stage">
        <svg
          className="dt-hero-svg"
          aria-hidden="true"
          viewBox="0 0 1440 760"
          preserveAspectRatio="none"
          style={{
            position: 'absolute',
            top: 0,
            right: 0,
            width: '100%',
            height: '100%',
            pointerEvents: 'none',
            zIndex: 0,
          }}
        >
          <path
            d="M 885 0 L 1440 0 L 1440 490 C 1340 465, 1265 545, 1210 630 C 1030 640, 840 520, 815 280 C 805 175, 835 75, 885 0 Z"
            fill="#0d254b"
          />
          <path
            d="M 0 690 Q 540 620 1440 685 L 1440 760 L 0 760 Z"
            fill="#f1f5f9"
          />
        </svg>

        {/* ── TOP NAVIGATION BAR ── */}
        <header className="dt-header">
          <a
            href="/"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              textDecoration: 'none',
              color: '#0d254b',
            }}
          >
            <DentivaLogo size={30} />
            <span className="dt-brand" style={{ fontSize: '1.25rem', fontWeight: '800', letterSpacing: '-0.02em' }}>
              Dentiva
            </span>
          </a>

          <nav className="dt-nav">
            <a href="#how-it-works" className="dt-nav-link">How it works</a>
            <a href="#results" className="dt-nav-link">About</a>
            <a href="#faq" className="dt-nav-link">FAQ</a>
          </nav>

          <button className="dt-btn-header" onClick={onEnterTerminal}>
            Start Screening →
          </button>
        </header>

        {/* ── HERO CONTENT ── */}
        <section className="dt-hero-grid">
          <div>
            <h1
              style={{
                fontSize: 'clamp(2.35rem, 4.6vw, 3.8rem)',
                fontWeight: '800',
                color: '#0d254b',
                lineHeight: '1.08',
                letterSpacing: '-0.03em',
                margin: '0 0 1.15rem',
              }}
            >
              A smarter way <br />
              to care for your <br />
              oral health.
            </h1>
            <p
              style={{
                fontSize: '0.975rem',
                color: '#64748b',
                lineHeight: '1.6',
                maxWidth: '390px',
                margin: '0 0 2.25rem',
              }}
            >
              Get instant insights about teeth with the power of AI.
            </p>

            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
              <button className="dt-btn-primary" onClick={onEnterTerminal}>
                Start Screening →
              </button>

              <a href="#how-it-works" className="dt-demo-link">
                <span
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    backgroundColor: '#f1f5f9',
                    border: '1px solid #e2e8f0',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="#0d254b">
                    <polygon points="6 3 20 12 6 21 6 3" />
                  </svg>
                </span>
                Watch Demo
              </a>
            </div>
          </div>

          {/* Seamless Native-Navy 3D Tooth + Separated Orbital Ring + Sparkles */}
          <div
            className="dt-hero-tooth-box"
            style={{
              position: 'relative',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <div
              className="dt-tooth-calm"
              style={{
                position: 'relative',
                width: '340px',
                maxWidth: '100%',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              {/* Crisp 4-point sparkles */}
              <Sparkle className="dt-sparkle-1" style={{ top: '26px', left: '42px', width: '18px', height: '18px', zIndex: 4 }} />
              <Sparkle className="dt-sparkle-2" style={{ top: '62px', right: '32px', width: '22px', height: '22px', zIndex: 4 }} />
              <Sparkle className="dt-sparkle-3" style={{ bottom: '68px', left: '34px', width: '14px', height: '14px', zIndex: 4 }} />

              {/* Native-navy 3D molar blended smoothly into #0d254b */}
              <img
                src="/images/hero-molar-navy.jpg"
                alt="3D porcelain molar tooth"
                style={{
                  width: '310px',
                  maxWidth: '100%',
                  height: 'auto',
                  display: 'block',
                  maskImage: 'radial-gradient(circle at center, black 54%, transparent 73%)',
                  WebkitMaskImage: 'radial-gradient(circle at center, black 54%, transparent 73%)',
                }}
              />

              {/* Separated translucent SVG orbital ring */}
              <svg
                aria-hidden="true"
                viewBox="0 0 400 200"
                style={{
                  position: 'absolute',
                  width: '112%',
                  height: 'auto',
                  top: '40%',
                  left: '-6%',
                  transform: 'rotate(-14deg)',
                  pointerEvents: 'none',
                  zIndex: 3,
                }}
              >
                <defs>
                  <linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#93c5fd" stopOpacity="0.15" />
                    <stop offset="50%" stopColor="#e0f2fe" stopOpacity="0.85" />
                    <stop offset="100%" stopColor="#93c5fd" stopOpacity="0.2" />
                  </linearGradient>
                </defs>
                {/* Front arc of separated orbital ring — draws on initial load */}
                <path
                  className="dt-hero-ring-path"
                  d="M 28 96 A 172 48 0 0 0 372 96"
                  fill="none"
                  stroke="url(#ringGrad)"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>
        </section>

        <div style={{ height: '1.25rem' }} />
      </div>

      {/* ── 02 & 03 — HOW IT WORKS: JUST 3 SIMPLE STEPS ── */}
      <section id="how-it-works" className="dt-steps-section">
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '3.25rem' }}>
            <p
              style={{
                fontSize: '0.72rem',
                fontWeight: '700',
                textTransform: 'uppercase',
                letterSpacing: '0.12em',
                color: '#2563eb',
                margin: '0 0 0.5rem',
              }}
            >
              HOW IT WORKS
            </p>
            <h2
              style={{
                fontSize: 'clamp(1.8rem, 3.5vw, 2.4rem)',
                fontWeight: '800',
                color: '#0d254b',
                letterSpacing: '-0.02em',
                margin: 0,
              }}
            >
              Just 3 Simple Steps
            </h2>
          </div>

          <div className="dt-steps-grid">
            {/* 01 Capture */}
            <div className="dt-step-item">
              <div className="dt-step-copy">
                <p style={{ color: '#2563eb', fontSize: '0.85rem', fontWeight: '700', margin: '0 0 4px' }}>01</p>
                <h3 style={{ fontSize: '1.2rem', fontWeight: '800', color: '#0d254b', margin: '0 0 6px' }}>Capture</h3>
                <p style={{ fontSize: '0.84rem', color: '#64748b', lineHeight: '1.45', margin: 0 }}>
                  Take a clear photo of your teeth.
                </p>
              </div>

              <div
                style={{
                  width: '122px',
                  height: '214px',
                  backgroundColor: '#111827',
                  borderRadius: '20px',
                  padding: '6px',
                  border: '1px solid #334155',
                  transform: 'rotate(-4deg)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  flexShrink: 0,
                }}
              >
                <div style={{ width: '34px', height: '8px', backgroundColor: '#000', borderRadius: '999px', margin: '3px auto 5px' }} />
                <div style={{ flex: 1, borderRadius: '12px', overflow: 'hidden', backgroundColor: '#000' }}>
                  <img
                    src="/images/dentiva-teeth-macro.png"
                    alt="Macro teeth capture on smartphone"
                    style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                  />
                </div>
                <div style={{ padding: '6px 0 3px', display: 'flex', justifyContent: 'center' }}>
                  <div style={{ width: '22px', height: '22px', borderRadius: '50%', backgroundColor: '#ffffff', border: '2px solid #94a3b8' }} />
                </div>
              </div>
            </div>

            <div className="dt-step-arrow-h">→</div>

            {/* 02 Analyze */}
            <div className="dt-step-item">
              <div className="dt-step-copy">
                <p style={{ color: '#2563eb', fontSize: '0.85rem', fontWeight: '700', margin: '0 0 4px' }}>02</p>
                <h3 style={{ fontSize: '1.2rem', fontWeight: '800', color: '#0d254b', margin: '0 0 6px' }}>Analyze</h3>
                <p style={{ fontSize: '0.84rem', color: '#64748b', lineHeight: '1.45', margin: 0 }}>
                  Our Model checks for common issues.
                </p>
              </div>

              <div
                style={{
                  position: 'relative',
                  width: '176px',
                  height: '176px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: '#f8fafc',
                  borderRadius: '14px',
                  border: '1px solid #e2e8f0',
                  flexShrink: 0,
                }}
              >
                <span style={{ position: 'absolute', top: '10px', left: '10px', width: '14px', height: '14px', borderTop: '2px solid #60a5fa', borderLeft: '2px solid #60a5fa', borderRadius: '3px 0 0 0' }} />
                <span style={{ position: 'absolute', top: '10px', right: '10px', width: '14px', height: '14px', borderTop: '2px solid #60a5fa', borderRight: '2px solid #60a5fa', borderRadius: '0 3px 0 0' }} />
                <span style={{ position: 'absolute', bottom: '10px', left: '10px', width: '14px', height: '14px', borderBottom: '2px solid #60a5fa', borderLeft: '2px solid #60a5fa', borderRadius: '0 0 0 3px' }} />
                <span style={{ position: 'absolute', bottom: '10px', right: '10px', width: '14px', height: '14px', borderBottom: '2px solid #60a5fa', borderRight: '2px solid #60a5fa', borderRadius: '0 0 3px 0' }} />

                <img
                  src="/images/wireframe-molar-refined.png"
                  alt="3D tooth wireframe mesh scan"
                  style={{ width: '138px', height: '138px', objectFit: 'contain', display: 'block' }}
                />

                <div
                  style={{
                    position: 'absolute',
                    left: '20px',
                    right: '20px',
                    top: '48%',
                    height: '2px',
                    backgroundColor: '#3b82f6',
                    opacity: 0.55,
                  }}
                />
              </div>
            </div>

            <div className="dt-step-arrow-h">→</div>

            {/* 03 Get Results */}
            <div className="dt-step-item">
              <div className="dt-step-copy">
                <p style={{ color: '#2563eb', fontSize: '0.85rem', fontWeight: '700', margin: '0 0 4px' }}>03</p>
                <h3 style={{ fontSize: '1.2rem', fontWeight: '800', color: '#0d254b', margin: '0 0 6px' }}>Get Results</h3>
                <p style={{ fontSize: '0.84rem', color: '#64748b', lineHeight: '1.45', margin: 0 }}>
                  Understand your oral health instantly.
                </p>
              </div>

              <div
                style={{
                  backgroundColor: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  borderRadius: '14px',
                  padding: '1.1rem',
                  width: '196px',
                  textAlign: 'left',
                  flexShrink: 0,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                  <span
                    style={{
                      width: '18px',
                      height: '18px',
                      borderRadius: '50%',
                      backgroundColor: '#16a34a',
                      color: '#ffffff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '0.68rem',
                      fontWeight: '700',
                      flexShrink: 0,
                    }}
                  >
                    ✓
                  </span>
                  <span style={{ fontSize: '0.86rem', fontWeight: '700', color: '#0f172a' }}>
                    Healthy Smile
                  </span>
                </div>
                <p style={{ fontSize: '0.72rem', color: '#64748b', margin: '0 0 0.85rem', paddingLeft: '26px' }}>
                  No major issues detected
                </p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '5px' }}>
                  <span style={{ fontSize: '0.7rem', color: '#64748b' }}>Confidence</span>
                  <span style={{ fontSize: '0.95rem', fontWeight: '800', color: '#0d254b' }}>96%</span>
                </div>
                <div style={{ height: '6px', borderRadius: '999px', backgroundColor: '#e2e8f0', overflow: 'hidden' }}>
                  <div style={{ width: '96%', height: '100%', backgroundColor: '#2563eb', borderRadius: '999px' }} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 04 — INSTANT RESULTS: INTERACTIVE MULTI-CONDITION CAROUSEL ── */}
      <section id="results" className="dt-results-section">
        <div className="dt-results-card">
          <div>
            <span
              style={{
                fontSize: '0.72rem',
                fontWeight: '700',
                letterSpacing: '0.1em',
                color: '#94a3b8',
                display: 'block',
                marginBottom: '0.75rem',
              }}
            >
              INSTANT RESULTS
            </span>
            <h2
              style={{
                fontSize: 'clamp(1.85rem, 3.2vw, 2.45rem)',
                fontWeight: '800',
                lineHeight: '1.14',
                letterSpacing: '-0.02em',
                margin: '0 0 1rem',
              }}
            >
              Know what <br />
              your smile needs
            </h2>
            <p
              style={{
                fontSize: '0.94rem',
                color: '#cbd5e1',
                lineHeight: '1.6',
                margin: '0 0 1.75rem',
                maxWidth: '300px',
              }}
            >
              Explore real screening outputs with confidence scores and clear clinical next steps.
            </p>
            <button className="dt-btn-white" onClick={onEnterTerminal}>
              Try It Now →
            </button>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <img
              src="/images/dentiva-jaw-clean.png"
              alt="3D anatomical dental model of teeth and gums"
              style={{
                maxWidth: '250px',
                width: '100%',
                height: 'auto',
                display: 'block',
              }}
            />
          </div>

          {/* Redesigned Crisp Result Carousel Card (No Urgency/Flag Pills) */}
          <div className="dt-carousel-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: currentResult.dotColor }} />
                <span style={{ fontSize: '0.75rem', fontWeight: '600', color: '#64748b' }}>
                  Screening example
                </span>
              </div>

              <div style={{ display: 'flex', gap: '6px' }}>
                <button
                  type="button"
                  aria-label="Previous condition example"
                  className="dt-carousel-btn"
                  onClick={() => setResultIdx((resultIdx - 1 + RESULT_SLIDES.length) % RESULT_SLIDES.length)}
                >
                  ‹
                </button>
                <button
                  type="button"
                  aria-label="Next condition example"
                  className="dt-carousel-btn"
                  onClick={() => setResultIdx((resultIdx + 1) % RESULT_SLIDES.length)}
                >
                  ›
                </button>
              </div>
            </div>

            <h3 style={{ fontSize: '1.15rem', fontWeight: '800', color: '#0d254b', margin: '0 0 0.5rem' }}>
              {currentResult.status}
            </h3>

            <div style={{ marginBottom: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: '#64748b', marginBottom: '5px' }}>
                <span>Model confidence</span>
                <strong style={{ color: '#0f172a' }}>{currentResult.confidence}%</strong>
              </div>
              <div style={{ height: '6px', borderRadius: '999px', backgroundColor: '#e2e8f0', overflow: 'hidden' }}>
                <div
                  style={{
                    width: `${currentResult.confidence}%`,
                    height: '100%',
                    backgroundColor: currentResult.barColor,
                    borderRadius: '999px',
                    transition: 'width 350ms cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                />
              </div>
            </div>

            <p style={{ fontSize: '0.84rem', color: '#475569', lineHeight: '1.5', margin: '0 0 1.1rem' }}>
              {currentResult.finding}
            </p>

            <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '0.85rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
              <button
                onClick={onEnterTerminal}
                style={{
                  background: 'none',
                  border: 'none',
                  padding: 0,
                  color: '#0d254b',
                  fontSize: '0.82rem',
                  fontWeight: '700',
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
              >
                → {currentResult.nextStep}
              </button>

              <div style={{ display: 'flex', gap: '4px', flexShrink: 0 }}>
                {RESULT_SLIDES.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    aria-label={`Slide ${idx + 1}`}
                    onClick={() => setResultIdx(idx)}
                    style={{
                      width: idx === resultIdx ? '14px' : '6px',
                      height: '6px',
                      borderRadius: '999px',
                      border: 'none',
                      padding: 0,
                      cursor: 'pointer',
                      backgroundColor: idx === resultIdx ? '#0d254b' : '#cbd5e1',
                      transition: 'width 200ms ease, background-color 200ms ease',
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 05 — PRIVACY: SAFE. SECURE. YOURS. ── */}
      <section ref={privacyRef} className="dt-privacy-section">
        <div className="dt-privacy-grid">
          <div style={{ position: 'relative', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <img
              src="/images/privacy-shield-refined.png"
              alt="3D cobalt-blue security shield with embossed padlock on pedestal"
              style={{
                width: '100%',
                maxWidth: '295px',
                height: 'auto',
                display: 'block',
              }}
            />

            {/* Scroll-triggered lock snap-shut badge */}
          </div>

          <div>
            <span
              style={{
                fontSize: '0.72rem',
                fontWeight: '700',
                letterSpacing: '0.1em',
                color: '#2563eb',
                display: 'block',
                marginBottom: '0.5rem',
              }}
            >
              YOUR PRIVACY, OUR PRIORITY
            </span>
            <h2
              style={{
                fontSize: 'clamp(1.9rem, 3.5vw, 2.5rem)',
                fontWeight: '800',
                color: '#0d254b',
                letterSpacing: '-0.02em',
                margin: '0 0 0.85rem',
              }}
            >
              Safe. Secure. Yours.
            </h2>
            <p style={{ fontSize: '1rem', color: '#64748b', lineHeight: '1.6', margin: '0 0 2rem', maxWidth: '480px' }}>
              Your photos are encrypted and never shared without your consent.
            </p>

            <div className="dt-privacy-pillars">
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0d254b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
                <span style={{ fontSize: '0.85rem', fontWeight: '700', color: '#0d254b', lineHeight: '1.3' }}>
                  End-to-End Encryption
                </span>
              </div>

              <div className="dt-privacy-divider" />

              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0d254b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  <path d="m9 12 2 2 4-4" />
                </svg>
                <span style={{ fontSize: '0.85rem', fontWeight: '700', color: '#0d254b', lineHeight: '1.3' }}>
                  Your Data Stays Private
                </span>
              </div>

              <div className="dt-privacy-divider" />

              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0d254b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="3 6 5 6 21 6" />
                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                </svg>
                <span style={{ fontSize: '0.85rem', fontWeight: '700', color: '#0d254b', lineHeight: '1.3' }}>
                  Delete Anytime
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── FAQ & OPERATORY IMAGE CAROUSEL CARD ── */}
      <section id="faq" className="dt-faq-section">
        <div className="dt-faq-grid">
          <div>
            <h2 style={{ fontSize: '1.8rem', fontWeight: '800', color: '#0d254b', margin: '0 0 0.4rem' }}>
              Frequently Asked Questions
            </h2>
            <p style={{ fontSize: '0.92rem', color: '#64748b', margin: '0 0 1.75rem' }}>
              Find answers to common questions about our AI screening.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {faqs.map((f, i) => {
                const isOpen = openFaq === i;
                return (
                  <div
                    key={i}
                    className="dt-faq-item"
                    onClick={() => setOpenFaq(isOpen ? -1 : i)}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <h4 style={{ fontSize: '0.94rem', fontWeight: '600', color: '#0f172a', margin: 0 }}>
                        {f.q}
                      </h4>
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#64748b"
                        strokeWidth="2"
                        style={{
                          transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                          transition: 'transform 240ms cubic-bezier(0.22, 1, 0.36, 1)',
                          flexShrink: 0,
                        }}
                      >
                        <polyline points="6 9 12 15 18 9" />
                      </svg>
                    </div>
                    <div className={`dt-faq-answer-wrap ${isOpen ? 'open' : ''}`}>
                      <div className="dt-faq-answer-inner">
                        <p style={{ fontSize: '0.85rem', color: '#64748b', lineHeight: '1.6', margin: '0.75rem 0 0' }}>
                          {f.a}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Redesigned Multi-Image Operatory Carousel Card */}
          <div className="dt-operatory-card">
            <div className="dt-operatory-img-wrap">
              <img
                src={currentOp.src}
                alt={currentOp.alt}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  display: 'block',
                }}
              />
            </div>

            <div className="dt-operatory-body">
              <div>
                <span
                  style={{
                    display: 'inline-block',
                    fontSize: '0.72rem',
                    fontWeight: '700',
                    color: '#2563eb',
                    backgroundColor: '#e0ecff',
                    padding: '4px 10px',
                    borderRadius: '999px',
                    marginBottom: '0.85rem',
                  }}
                >
                  {currentOp.tag}
                </span>
                <h3 style={{ fontSize: '1.25rem', fontWeight: '800', color: '#0d254b', margin: '0 0 1.25rem', lineHeight: '1.3' }}>
                  {currentOp.title}
                </h3>
              </div>

              <div>
                <button className="dt-btn-primary" style={{ padding: '11px 22px', fontSize: '0.85rem', marginBottom: '1.1rem' }} onClick={onEnterTerminal}>
                  Start Screening →
                </button>

                <div className="dt-operatory-dots" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  {OPERATORY_SLIDES.map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      aria-label={`Clinic preview ${idx + 1}`}
                      onClick={() => setOpIdx(idx)}
                      style={{
                        width: idx === opIdx ? '18px' : '6px',
                        height: '6px',
                        borderRadius: '999px',
                        border: 'none',
                        padding: 0,
                        cursor: 'pointer',
                        backgroundColor: idx === opIdx ? '#0d254b' : '#cbd5e1',
                        transition: 'width 200ms ease, background-color 200ms ease',
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── BOTTOM BANNER WITH SPARKLING TOOTH ── */}
      <section className="dt-banner-section">
        <div className="dt-banner-card">
          <svg
            aria-hidden="true"
            viewBox="0 0 1200 280"
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}
          >
            <path
              d="M 620 280 Q 950 130 1220 125"
              fill="none"
              stroke="rgba(255,255,255,0.22)"
              strokeWidth="1.5"
            />
          </svg>

          <div style={{ position: 'relative', zIndex: 2, maxWidth: '580px' }}>
            <h2
              style={{
                fontSize: 'clamp(1.65rem, 3.2vw, 2.35rem)',
                fontWeight: '800',
                letterSpacing: '-0.02em',
                margin: '0 0 0.5rem',
              }}
            >
              Take control of your oral health today.
            </h2>
            <p style={{ fontSize: '0.95rem', color: '#cbd5e1', margin: '0 0 2rem' }}>
              Quick. Easy. Reliable.
            </p>
            <button className="dt-btn-white" onClick={onEnterTerminal}>
              Start Screening →
            </button>
          </div>

          <div className="dt-banner-tooth">
            <div className="dt-tooth-calm" style={{ position: 'relative' }}>
              <Sparkle className="dt-sparkle-1" style={{ top: '16px', left: '16px', width: '16px', height: '16px', zIndex: 4 }} />
              <Sparkle className="dt-sparkle-2" style={{ top: '28px', right: '14px', width: '20px', height: '20px', zIndex: 4 }} />
              <Sparkle className="dt-sparkle-3" style={{ bottom: '48px', left: '10px', width: '13px', height: '13px', zIndex: 4 }} />
              <img
                src="/images/hero-molar-navy.jpg"
                alt="3D porcelain molar tooth"
                style={{
                  width: '185px',
                  height: 'auto',
                  display: 'block',
                  maskImage: 'radial-gradient(circle at center, black 52%, transparent 72%)',
                  WebkitMaskImage: 'radial-gradient(circle at center, black 52%, transparent 72%)',
                }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* ── CLEAN FOOTER ── */}
      <div className="dt-footer-wrap">
        <footer className="dt-footer">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <DentivaLogo size={24} />
            <span className="dt-brand" style={{ fontWeight: '800', color: '#0d254b' }}>Dentiva</span>
          </div>

          <div style={{ display: 'flex', gap: '2rem' }}>
            <a href="#how-it-works" className="dt-nav-link" style={{ fontSize: '0.85rem', color: '#64748b' }}>How it works</a>
            <a href="#results" className="dt-nav-link" style={{ fontSize: '0.85rem', color: '#64748b' }}>About</a>
            <a href="#faq" className="dt-nav-link" style={{ fontSize: '0.85rem', color: '#64748b' }}>FAQ</a>
          </div>

          <div>© 2026 Dentiva. All rights reserved.</div>
        </footer>
      </div>
    </div>
  );
}
