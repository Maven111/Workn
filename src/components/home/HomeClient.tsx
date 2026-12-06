'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import PrivacyPolicyView from '@/components/legal/PrivacyPolicyView';
import TermsOfServiceView from '@/components/legal/TermsOfServiceView';
import AskAboutWorkn from '@/components/home/AskAboutWorkn';

type ViewType = 'home' | 'privacy' | 'terms';

const WORKSPACE_SPACES = [
  {
    name: 'Hot Desk — Open Atrium',
    category: 'Shared Workspace',
    rate: '₦5,000',
    unit: '/ day',
    capacity: '1 person',
    description:
      'Plug into unreserved ergonomic seating in our sunlit Zone A atrium with high-speed fiber and complimentary barista coffee.',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="4" width="20" height="12" rx="2" />
        <path d="M6 20h12" />
        <path d="M12 16v4" />
      </svg>
    ),
  },
  {
    name: 'Dedicated Resident Desk',
    category: 'Reserved Seat',
    rate: '₦85,000',
    unit: '/ month',
    capacity: '1 person',
    description:
      'Your own permanent ergonomic workstation in Pod B4 with a lockable storage pedestal, monitor support, and 24/7 keycard access.',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2L2 7l10 5 10-5-10-5z" />
        <path d="M2 17l10 5 10-5" />
        <path d="M2 12l10 5 10-5" />
      </svg>
    ),
  },
  {
    name: 'Lagos Innovation Boardroom',
    category: 'Meeting Room',
    rate: '₦12,000',
    unit: '/ hour',
    capacity: 'Up to 8',
    description:
      'Acoustic glass boardroom equipped with a 4K presentation screen, conference audio, glass whiteboards, and priority support.',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    ),
  },
  {
    name: 'Acoustic Phone & Zoom Booth',
    category: 'Focus Pod',
    rate: '₦2,500',
    unit: '/ hour',
    capacity: '1 person',
    description:
      'Sound-insulated private pods built for investor pitches, technical interviews, and uninterrupted remote client calls.',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
        <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
        <line x1="12" y1="19" x2="12" y2="23" />
        <line x1="8" y1="23" x2="16" y2="23" />
      </svg>
    ),
  },
];

const MEMBERSHIP_PLANS = [
  {
    name: 'Day Pass',
    price: '₦5,000',
    period: 'per day',
    tagline: 'Drop in whenever you need focus.',
    featured: false,
    features: [
      '1 full coworking day (8 AM – 8 PM)',
      'Dual-link fiber + Starlink Wi-Fi',
      'Uninterrupted solar inverter power',
      'Complimentary tea & brewed coffee',
    ],
  },
  {
    name: 'Flexi Nomad',
    price: '₦45,000',
    period: 'per month',
    tagline: 'Built for hybrid remote professionals.',
    featured: true,
    features: [
      '12 flexible coworking days / month',
      '2 meeting room hours included',
      'Live benefit balance tracking',
      'Instant desk booking & cancellation',
    ],
  },
  {
    name: 'Dedicated Resident',
    price: '₦85,000',
    period: 'per month',
    tagline: 'Your permanent desk in the hub.',
    featured: false,
    features: [
      '30 days access + 24/7 keycard entry',
      'Reserved ergonomic desk & locker',
      '6 meeting room hours / month',
      'Priority front-desk assistance',
    ],
  },
  {
    name: 'Executive Studio',
    price: '₦180,000',
    period: 'per month',
    tagline: 'For founders & growing teams.',
    featured: false,
    features: [
      'Full 30-day workspace suite access',
      '15 meeting room hours / month',
      'Business mailing address handling',
      'Complimentary guest day passes',
    ],
  },
];

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Choose your pass or plan',
    description:
      'Start with a single walk-in Day Pass or activate a monthly membership with coworking days and meeting room hours.',
  },
  {
    step: '02',
    title: 'Reserve spaces in real time',
    description:
      'Check live availability for hot desks, boardrooms, and call booths. Covered bookings deduct automatically with zero double-bookings.',
  },
  {
    step: '03',
    title: 'Walk in and get to work',
    description:
      'Track remaining allowances, manage cancellations, and download verified payment receipts from one clean member dashboard.',
  },
];

const INFRASTRUCTURE_PILLARS = [
  {
    label: '0ms Power Switchover',
    detail: 'Solar inverter + backup generator keeps calls live',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
      </svg>
    ),
  },
  {
    label: 'Fiber + Starlink Uplink',
    detail: 'Load-balanced redundant internet for engineers & teams',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 12.55a11 11 0 0 1 14.08 0" />
        <path d="M1.42 9a16 16 0 0 1 21.16 0" />
        <path d="M8.53 16.11a6 6 0 0 1 6.95 0" />
        <line x1="12" y1="20" x2="12.01" y2="20" />
      </svg>
    ),
  },
  {
    label: 'Lagos Hub Hours',
    detail: 'Mon – Sat, 8:00 AM – 8:00 PM (24/7 for Residents)',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <polyline points="12 6 12 12 16 14" />
      </svg>
    ),
  },
  {
    label: 'NDPA-Compliant Records',
    detail: 'Verified receipts, transparent billing & privacy controls',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        <polyline points="9 12 11 14 15 10" />
      </svg>
    ),
  },
];

function CheckMark() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ flexShrink: 0, color: 'var(--color-primary)', marginTop: '2px' }}
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

function HomeContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const queryView = searchParams.get('view');
  const [activeView, setActiveView] = useState<ViewType>(() => {
    if (queryView === 'privacy' || queryView === 'terms') {
      return queryView;
    }
    return 'home';
  });

  useEffect(() => {
    if (queryView === 'privacy' || queryView === 'terms') {
      setActiveView(queryView);
    } else if (!queryView) {
      setActiveView('home');
    }
  }, [queryView]);

  const navigateToView = (view: ViewType) => {
    setActiveView(view);
    if (view === 'home') {
      router.push('/');
    } else {
      router.push(`/?view=${view}`);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <style>{`
        .home-header {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: var(--space-4) var(--space-8);
          z-index: 100;
          background-color: color-mix(in srgb, var(--color-surface) 82%, transparent);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          border-bottom: 1px solid color-mix(in srgb, var(--color-outline-variant) 55%, transparent);
        }
        .home-nav-links {
          display: flex;
          align-items: center;
          gap: var(--space-6);
        }
        .home-nav-link {
          font-family: var(--type-label-large-font-family);
          font-size: var(--type-label-large-font-size);
          font-weight: 600;
          color: var(--color-on-surface-variant);
          text-decoration: none;
          transition: color 150ms ease;
        }
        .home-nav-link:hover {
          color: var(--color-primary);
        }
        .home-btn-outline {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: var(--space-3) var(--space-8);
          border-radius: var(--radius-md);
          border: 1.5px solid var(--color-outline-variant);
          background-color: var(--color-surface-container-lowest);
          color: var(--color-on-surface);
          font-family: var(--type-label-large-font-family);
          font-size: var(--type-label-large-font-size);
          font-weight: 600;
          text-decoration: none;
          transition: border-color 150ms ease, background-color 150ms ease, transform 100ms ease;
          cursor: pointer;
        }
        .home-btn-outline:hover {
          border-color: var(--color-primary);
          background-color: color-mix(in srgb, var(--color-primary) 6%, transparent);
          transform: translateY(-1px);
        }
        .home-btn-primary {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: var(--space-3) var(--space-8);
          border-radius: var(--radius-md);
          background-color: var(--color-primary);
          color: var(--color-on-primary);
          font-family: var(--type-label-large-font-family);
          font-size: var(--type-label-large-font-size);
          font-weight: 600;
          text-decoration: none;
          box-shadow: var(--effect-medium-shadow);
          transition: opacity 150ms ease, transform 100ms ease, box-shadow 150ms ease;
          border: none;
          cursor: pointer;
        }
        .home-btn-primary:hover {
          opacity: 0.92;
          transform: translateY(-1px);
          box-shadow: var(--effect-hard-shadow);
        }
        .hero-section {
          width: 100%;
          min-height: 76vh;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 120px var(--space-6) var(--space-12);
        }
        .hero-badge {
          display: inline-flex;
          align-items: center;
          gap: var(--space-2);
          padding: 6px 14px;
          border-radius: var(--radius-full);
          background-color: var(--color-primary-container);
          color: var(--color-on-primary-container);
          font-family: var(--type-label-medium-font-family);
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 0.02em;
          margin-bottom: var(--space-5);
        }
        .hero-subtitle {
          font-family: var(--type-title-large-font-family);
          font-size: clamp(15px, 2vw, 19px);
          font-weight: 500;
          color: var(--color-on-surface-variant);
          line-height: 1.55;
          margin-bottom: var(--space-3);
        }
        .hero-description {
          font-family: var(--type-body-large-font-family);
          font-size: clamp(0.95rem, 1.8vw, 1.08rem);
          font-weight: 400;
          color: var(--color-on-surface-variant);
          opacity: 0.85;
          line-height: 1.6;
        }
        .home-section {
          width: 100%;
          max-width: 1120px;
          margin: 0 auto;
          padding: var(--space-16) var(--space-6);
        }
        .section-eyebrow {
          display: inline-block;
          font-family: var(--type-label-medium-font-family);
          font-size: 12px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          color: var(--color-primary);
          margin-bottom: var(--space-2);
        }
        .section-heading {
          font-family: var(--type-headline-large-font-family);
          font-size: clamp(1.6rem, 3.2vw, 2.25rem);
          font-weight: 700;
          letter-spacing: -0.03em;
          line-height: 1.2;
          color: var(--color-on-surface);
          margin: 0 0 var(--space-3);
        }
        .section-subcopy {
          font-family: var(--type-body-large-font-family);
          font-size: 15.5px;
          line-height: 1.6;
          color: var(--color-on-surface-variant);
          max-width: 580px;
          margin: 0;
        }
        .pillar-strip {
          width: 100%;
          max-width: 1120px;
          margin: 0 auto var(--space-6);
          padding: 0 var(--space-6);
        }
        .pillar-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: var(--space-4);
          background-color: var(--color-surface-container-lowest);
          border: 1px solid var(--color-outline-variant);
          border-radius: var(--radius-lg);
          padding: var(--space-5);
          box-shadow: var(--effect-soft-shadow);
        }
        .pillar-item {
          display: flex;
          align-items: flex-start;
          gap: var(--space-3);
          padding: var(--space-2);
        }
        .pillar-icon {
          width: 38px;
          height: 38px;
          border-radius: var(--radius-md);
          background-color: var(--color-primary-container);
          color: var(--color-on-primary-container);
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .spaces-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: var(--space-5);
          margin-top: var(--space-8);
        }
        .space-card {
          background-color: var(--color-surface-container-lowest);
          border: 1px solid var(--color-outline-variant);
          border-radius: var(--radius-lg);
          padding: var(--space-6);
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          gap: var(--space-4);
          transition: border-color 180ms ease, box-shadow 180ms ease, transform 180ms ease;
        }
        .space-card:hover {
          border-color: var(--color-primary);
          box-shadow: var(--effect-soft-shadow);
          transform: translateY(-2px);
        }
        .steps-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: var(--space-5);
          margin-top: var(--space-8);
        }
        .step-card {
          background-color: var(--color-surface-container-low);
          border: 1px solid var(--color-outline-variant);
          border-radius: var(--radius-lg);
          padding: var(--space-6);
          display: flex;
          flex-direction: column;
          gap: var(--space-3);
        }
        .plans-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: var(--space-5);
          margin-top: var(--space-8);
          align-items: stretch;
        }
        .plan-card {
          background-color: var(--color-surface-container-lowest);
          border: 1px solid var(--color-outline-variant);
          border-radius: var(--radius-lg);
          padding: var(--space-6);
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          gap: var(--space-5);
          position: relative;
          transition: transform 160ms ease, box-shadow 160ms ease;
        }
        .plan-card.featured {
          border: 2px solid var(--color-primary);
          box-shadow: var(--effect-medium-shadow);
        }
        .plan-card:hover {
          transform: translateY(-2px);
        }
        .cta-banner {
          background-color: var(--color-surface-container-lowest);
          border: 1.5px solid var(--color-outline-variant);
          border-radius: var(--radius-xl);
          padding: var(--space-12) var(--space-8);
          text-align: center;
          box-shadow: var(--effect-soft-shadow);
          background-image: radial-gradient(ellipse 70% 80% at 50% 0%, color-mix(in srgb, var(--color-primary) 10%, transparent), transparent);
        }
        .home-footer {
          width: 100%;
          border-top: 1px solid var(--color-outline-variant);
          background-color: var(--color-surface-container-lowest);
          padding: var(--space-8) var(--space-6);
          margin-top: var(--space-10);
        }
        .home-footer-inner {
          max-width: 1120px;
          margin: 0 auto;
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: var(--space-4);
          font-family: var(--type-body-small-font-family);
          font-size: 13px;
          color: var(--color-on-surface-variant);
        }
        .footer-legal-link {
          background: transparent;
          border: none;
          color: var(--color-on-surface-variant);
          font-family: var(--type-body-small-font-family);
          font-size: 13px;
          cursor: pointer;
          text-decoration: none;
          transition: color 150ms ease, text-decoration 150ms ease;
          padding: 0;
        }
        .footer-legal-link:hover {
          color: var(--color-primary);
          text-decoration: underline;
        }

        @media (max-width: 1024px) {
          .pillar-grid {
            grid-template-columns: repeat(2, 1fr);
          }
          .plans-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }
        @media (max-width: 768px) {
          .home-header {
            padding: var(--space-3) var(--space-4);
          }
          .home-nav-links {
            display: none;
          }
          .spaces-grid,
          .steps-grid,
          .plans-grid,
          .pillar-grid {
            grid-template-columns: 1fr;
          }
          .home-section {
            padding: var(--space-10) var(--space-4);
          }
          .pillar-strip {
            padding: 0 var(--space-4);
          }
          .cta-banner {
            padding: var(--space-8) var(--space-5);
          }
          .home-footer-inner {
            flex-direction: column;
            text-align: center;
          }
        }
      `}</style>

      <main
        style={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'flex-start',
          padding: activeView === 'home' ? '0' : '100px var(--space-6) var(--space-12)',
          background: `radial-gradient(ellipse 80% 45% at 50% -2%, color-mix(in srgb, var(--color-primary) 13%, transparent), transparent)`,
          backgroundColor: 'var(--color-surface)',
          position: 'relative',
        }}
      >
        {/* Fixed top header */}
        <header className="home-header">
          <button
            onClick={() => navigateToView('home')}
            type="button"
            aria-label="Workn Home"
            style={{
              background: 'transparent',
              border: 'none',
              padding: 0,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--space-3)',
            }}
          >
            <div
              style={{
                width: '40px',
                height: '40px',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--color-primary)',
                color: 'var(--color-on-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: 'var(--type-display-large-font-family)',
                fontWeight: 700,
                fontSize: '20px',
                boxShadow: 'var(--effect-medium-shadow)',
              }}
            >
              W
            </div>
            <span
              style={{
                fontFamily: 'var(--type-headline-large-font-family)',
                fontWeight: 700,
                fontSize: '19px',
                letterSpacing: '-0.03em',
                color: 'var(--color-on-surface)',
              }}
            >
              Workn
            </span>
          </button>

          {activeView === 'home' && (
            <nav aria-label="Primary sections" className="home-nav-links">
              <a href="#spaces" className="home-nav-link">
                Spaces
              </a>
              <a href="#how-it-works" className="home-nav-link">
                How it works
              </a>
              <a href="#plans" className="home-nav-link">
                Plans
              </a>
              <a href="#ask-workn" className="home-nav-link">
                Ask Workn
              </a>
            </nav>
          )}

          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
            <Link
              href="/auth?view=login"
              className="home-nav-link"
              style={{ padding: 'var(--space-2) var(--space-3)' }}
            >
              Sign in
            </Link>
            <Link
              href="/auth?view=register"
              className="home-btn-primary"
              id="cta-get-started"
              style={{ padding: 'var(--space-2) var(--space-5)' }}
            >
              Get started
            </Link>
          </div>
        </header>

        {/* View Switching */}
        {activeView === 'home' && (
          <>
            {/* HERO SECTION */}
            <section className="hero-section">
              <div className="hero-badge">
                <span
                  style={{
                    width: '7px',
                    height: '7px',
                    borderRadius: 'var(--radius-full)',
                    backgroundColor: 'var(--color-primary)',
                    display: 'inline-block',
                  }}
                />
                Lagos Coworking &amp; Workspace Platform
              </div>

              <div
                style={{
                  textAlign: 'center',
                  width: '100%',
                  maxWidth: '820px',
                  padding: '0 var(--space-4)',
                  marginBottom: 'var(--space-10)',
                }}
              >
                <h1
                  className="type-display-large"
                  style={{
                    color: 'var(--color-on-surface)',
                    marginBottom: 'var(--space-4)',
                    lineHeight: '1.08',
                    overflowWrap: 'break-word',
                    wordBreak: 'break-word',
                    fontSize: 'clamp(1.85rem, 5.2vw, 3.4rem)',
                    letterSpacing: '-0.04em',
                  }}
                >
                  Everything, working for you.
                </h1>
                <p className="hero-subtitle">
                  <span style={{ display: 'block' }}>
                    Less time figuring out a workspace, more time getting things done.
                  </span>
                  <span style={{ display: 'block' }}>
                    Focus on the work, we&apos;ll take care of the rest.
                  </span>
                </p>
                <p className="hero-description">
                  Book desks and meeting rooms, manage your membership benefits, and track receipts — all in one place.
                </p>
              </div>

              {/* CTAs */}
              <div
                style={{
                  display: 'flex',
                  gap: 'var(--space-4)',
                  flexWrap: 'wrap',
                  justifyContent: 'center',
                  position: 'relative',
                  zIndex: 30,
                }}
              >
                <Link
                  href="/auth?view=register"
                  id="cta-register"
                  role="button"
                  prefetch={true}
                  className="home-btn-primary"
                >
                  Get started
                </Link>
                <Link
                  href="/auth?view=login"
                  id="cta-login"
                  role="button"
                  prefetch={true}
                  className="home-btn-outline"
                >
                  Sign in
                </Link>
              </div>
            </section>

            {/* 1. INFRASTRUCTURE & RELIABILITY STRIP */}
            <section aria-label="Workspace guarantees" className="pillar-strip">
              <div className="pillar-grid">
                {INFRASTRUCTURE_PILLARS.map((item) => (
                  <div key={item.label} className="pillar-item">
                    <div className="pillar-icon">{item.icon}</div>
                    <div>
                      <strong
                        style={{
                          display: 'block',
                          fontSize: '14px',
                          fontWeight: 700,
                          color: 'var(--color-on-surface)',
                          marginBottom: '2px',
                        }}
                      >
                        {item.label}
                      </strong>
                      <span
                        style={{
                          fontSize: '12.5px',
                          lineHeight: 1.45,
                          color: 'var(--color-on-surface-variant)',
                          display: 'block',
                        }}
                      >
                        {item.detail}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* 2. WORKSPACE CATALOGUE */}
            <section id="spaces" className="home-section">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-end',
                  flexWrap: 'wrap',
                  gap: 'var(--space-4)',
                }}
              >
                <div>
                  <span className="section-eyebrow">Workspace Catalogue</span>
                  <h2 className="section-heading">Spaces built for deep work and client meetings</h2>
                  <p className="section-subcopy">
                    From sunlit shared desks to soundproofed call booths and executive boardrooms, pick the setup that fits your day.
                  </p>
                </div>
                <Link
                  href="/auth?view=register"
                  className="home-btn-outline"
                  style={{ padding: 'var(--space-2) var(--space-5)', fontSize: '13px' }}
                >
                  Check live availability &rarr;
                </Link>
              </div>

              <div className="spaces-grid">
                {WORKSPACE_SPACES.map((space) => (
                  <article key={space.name} className="space-card">
                    <div>
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          marginBottom: 'var(--space-4)',
                        }}
                      >
                        <div className="pillar-icon" style={{ width: '42px', height: '42px' }}>
                          {space.icon}
                        </div>
                        <span
                          style={{
                            padding: '4px 10px',
                            borderRadius: 'var(--radius-full)',
                            backgroundColor: 'var(--color-surface-container-high)',
                            color: 'var(--color-on-surface-variant)',
                            fontSize: '12px',
                            fontWeight: 600,
                          }}
                        >
                          {space.capacity}
                        </span>
                      </div>

                      <span
                        style={{
                          fontSize: '12px',
                          fontWeight: 600,
                          color: 'var(--color-primary)',
                          display: 'block',
                          marginBottom: '4px',
                        }}
                      >
                        {space.category}
                      </span>
                      <h3
                        style={{
                          fontFamily: 'var(--type-headline-medium-font-family)',
                          fontSize: '19px',
                          fontWeight: 700,
                          color: 'var(--color-on-surface)',
                          margin: '0 0 var(--space-2)',
                          letterSpacing: '-0.02em',
                        }}
                      >
                        {space.name}
                      </h3>
                      <p
                        style={{
                          margin: 0,
                          fontSize: '14px',
                          lineHeight: 1.55,
                          color: 'var(--color-on-surface-variant)',
                        }}
                      >
                        {space.description}
                      </p>
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        paddingTop: 'var(--space-4)',
                        borderTop: '1px solid var(--color-outline-variant)',
                      }}
                    >
                      <div>
                        <span
                          style={{
                            fontFamily: 'var(--type-headline-medium-font-family)',
                            fontSize: '18px',
                            fontWeight: 700,
                            color: 'var(--color-on-surface)',
                          }}
                        >
                          {space.rate}
                        </span>
                        <span
                          style={{
                            fontSize: '13px',
                            color: 'var(--color-on-surface-variant)',
                            marginLeft: '4px',
                          }}
                        >
                          {space.unit}
                        </span>
                      </div>
                      <Link
                        href="/auth?view=register"
                        style={{
                          fontSize: '13.5px',
                          fontWeight: 700,
                          color: 'var(--color-primary)',
                          textDecoration: 'none',
                        }}
                      >
                        Book space &rarr;
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            {/* 3. HOW IT WORKS */}
            <section id="how-it-works" className="home-section">
              <div style={{ textAlign: 'center', maxWidth: '640px', margin: '0 auto' }}>
                <span className="section-eyebrow">How Workn Works</span>
                <h2 className="section-heading">From sign-up to seated in minutes</h2>
                <p className="section-subcopy" style={{ margin: '0 auto' }}>
                  No paper registers, no manual spreadsheet confusion, and no wondering how many meeting room hours you have left.
                </p>
              </div>

              <div className="steps-grid">
                {HOW_IT_WORKS.map((item) => (
                  <div key={item.step} className="step-card">
                    <span
                      style={{
                        fontFamily: 'var(--type-headline-large-font-family)',
                        fontSize: '28px',
                        fontWeight: 700,
                        color: 'var(--color-primary)',
                        lineHeight: 1,
                        letterSpacing: '-0.03em',
                      }}
                    >
                      {item.step}
                    </span>
                    <h3
                      style={{
                        fontFamily: 'var(--type-headline-small-font-family)',
                        fontSize: '18px',
                        fontWeight: 700,
                        color: 'var(--color-on-surface)',
                        margin: 0,
                      }}
                    >
                      {item.title}
                    </h3>
                    <p
                      style={{
                        margin: 0,
                        fontSize: '14px',
                        lineHeight: 1.6,
                        color: 'var(--color-on-surface-variant)',
                      }}
                    >
                      {item.description}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* 4. MEMBERSHIP PLANS */}
            <section id="plans" className="home-section">
              <div style={{ textAlign: 'center', maxWidth: '640px', margin: '0 auto' }}>
                <span className="section-eyebrow">Membership Plans</span>
                <h2 className="section-heading">Transparent pricing in NGN</h2>
                <p className="section-subcopy" style={{ margin: '0 auto' }}>
                  Pay per day or subscribe monthly for predictable coworking days and included meeting room allowances.
                </p>
              </div>

              <div className="plans-grid">
                {MEMBERSHIP_PLANS.map((plan) => (
                  <div
                    key={plan.name}
                    className={`plan-card${plan.featured ? ' featured' : ''}`}
                  >
                    <div>
                      {plan.featured && (
                        <span
                          style={{
                            position: 'absolute',
                            top: '-12px',
                            left: 'var(--space-6)',
                            padding: '3px 12px',
                            borderRadius: 'var(--radius-full)',
                            backgroundColor: 'var(--color-primary)',
                            color: 'var(--color-on-primary)',
                            fontSize: '11px',
                            fontWeight: 700,
                            letterSpacing: '0.04em',
                            textTransform: 'uppercase',
                          }}
                        >
                          Most Popular
                        </span>
                      )}

                      <h3
                        style={{
                          fontFamily: 'var(--type-headline-medium-font-family)',
                          fontSize: '18px',
                          fontWeight: 700,
                          color: 'var(--color-on-surface)',
                          margin: '0 0 4px',
                        }}
                      >
                        {plan.name}
                      </h3>
                      <p
                        style={{
                          margin: '0 0 var(--space-4)',
                          fontSize: '13px',
                          color: 'var(--color-on-surface-variant)',
                        }}
                      >
                        {plan.tagline}
                      </p>

                      <div style={{ marginBottom: 'var(--space-5)' }}>
                        <span
                          style={{
                            fontFamily: 'var(--type-headline-large-font-family)',
                            fontSize: '28px',
                            fontWeight: 700,
                            color: 'var(--color-on-surface)',
                            letterSpacing: '-0.03em',
                          }}
                        >
                          {plan.price}
                        </span>
                        <span
                          style={{
                            fontSize: '13px',
                            color: 'var(--color-on-surface-variant)',
                            marginLeft: '6px',
                          }}
                        >
                          {plan.period}
                        </span>
                      </div>

                      <ul
                        style={{
                          listStyle: 'none',
                          padding: 0,
                          margin: 0,
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 'var(--space-3)',
                        }}
                      >
                        {plan.features.map((feat) => (
                          <li
                            key={feat}
                            style={{
                              display: 'flex',
                              alignItems: 'flex-start',
                              gap: 'var(--space-2)',
                              fontSize: '13.5px',
                              lineHeight: 1.45,
                              color: 'var(--color-on-surface)',
                            }}
                          >
                            <CheckMark />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <Link
                      href="/auth?view=register"
                      className={plan.featured ? 'home-btn-primary' : 'home-btn-outline'}
                      style={{ width: '100%', padding: 'var(--space-3) var(--space-4)', fontSize: '13.5px' }}
                    >
                      Choose {plan.name}
                    </Link>
                  </div>
                ))}
              </div>
            </section>

            {/* 5. ASK ABOUT WORKN (FAQ + Custom Question) */}
            <AskAboutWorkn />

            {/* 6. CLOSING CTA BANNER */}
            <section className="home-section" style={{ paddingTop: 'var(--space-6)' }}>
              <div className="cta-banner">
                <span className="section-eyebrow">Ready When You Are</span>
                <h2
                  className="section-heading"
                  style={{ maxWidth: '540px', margin: '0 auto var(--space-3)' }}
                >
                  Claim your workspace without the friction.
                </h2>
                <p
                  className="section-subcopy"
                  style={{ margin: '0 auto var(--space-8)', maxWidth: '500px' }}
                >
                  Create your Workn account to browse live desk availability, manage your monthly benefits, and book meeting rooms in seconds.
                </p>
                <div
                  style={{
                    display: 'flex',
                    gap: 'var(--space-4)',
                    justifyContent: 'center',
                    flexWrap: 'wrap',
                  }}
                >
                  <Link href="/auth?view=register" className="home-btn-primary">
                    Create free account
                  </Link>
                  <Link href="/auth?view=login" className="home-btn-outline">
                    Member sign in
                  </Link>
                </div>
              </div>
            </section>
          </>
        )}

        {activeView === 'privacy' && (
          <PrivacyPolicyView
            onBack={() => navigateToView('home')}
            onSwitchToTerms={() => navigateToView('terms')}
          />
        )}

        {activeView === 'terms' && (
          <TermsOfServiceView
            onBack={() => navigateToView('home')}
            onSwitchToPrivacy={() => navigateToView('privacy')}
          />
        )}

        {/* Footer */}
        <footer className="home-footer">
          <div className="home-footer-inner">
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
              <strong style={{ color: 'var(--color-on-surface)' }}>Workn</strong>
              <span style={{ opacity: 0.4 }}>&bull;</span>
              <span style={{ opacity: 0.8 }}>
                &copy; {new Date().getFullYear()} Workn Technologies Ltd. Lagos, Nigeria.
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)', flexWrap: 'wrap', justifyContent: 'center' }}>
              <button
                onClick={() => navigateToView('privacy')}
                type="button"
                id="link-privacy-policy"
                className="footer-legal-link"
              >
                Privacy Policy
              </button>
              <span style={{ opacity: 0.4 }}>&bull;</span>
              <button
                onClick={() => navigateToView('terms')}
                type="button"
                id="link-terms-of-service"
                className="footer-legal-link"
              >
                Terms of Service
              </button>
            </div>
          </div>
        </footer>
      </main>
    </>
  );
}

export default function HomeClient() {
  return (
    <Suspense fallback={<div style={{ minHeight: '100vh', backgroundColor: 'var(--color-surface)' }} />}>
      <HomeContent />
    </Suspense>
  );
}
