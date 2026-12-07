import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  LayoutDashboard,
  Mail,
  Menu,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { rankStartupsForProfile } from '../utils/matching.js';
import { generateColdEmailDraft } from '../utils/emailGenerator.js';
import { SAMPLE_PROFILE } from '../utils/storage.js';
import ScoreRing from '../components/ScoreRing.jsx';
import { SectorDistributionChart, TopMatchesBarChart } from '../components/DashboardCharts.jsx';

const STEPS = [
  {
    num: '01',
    icon: FileText,
    title: 'Build your professional profile',
    desc: 'Upload a local PDF resume or paste CV text; review skills, projects, and target roles.',
  },
  {
    num: '02',
    icon: Building2,
    title: 'Discover relevant startups and people',
    desc: 'Explore 20 Indian startups across 8 sectors alongside publicly sourced founder profiles.',
  },
  {
    num: '03',
    icon: BarChart3,
    title: 'Understand your matching score',
    desc: 'Inspect transparent 0–100 scores across skills, roles, interests, experience, and city.',
  },
  {
    num: '04',
    icon: Mail,
    title: 'Prepare personalised emails',
    desc: 'Draft short, honest outreach grounded only in verifiable facts and flagged for review.',
  },
  {
    num: '05',
    icon: ClipboardCheck,
    title: 'Track your outreach',
    desc: 'Manage draft readiness, notes, follow-up dates, and replies locally in your browser.',
  },
];

const FEATURES = [
  {
    icon: FileText,
    title: 'CV and profile analysis',
    desc: 'Parse selectable-text PDF resumes locally via pdf.js or extract skills and education from pasted CV text.',
    to: '/profile',
    cta: 'Open Profile & CV',
  },
  {
    icon: Building2,
    title: 'Indian startup discovery',
    desc: 'Filter startups by industry and city, inspect official careers portals, and review source links.',
    to: '/startups',
    cta: 'Explore Startups',
  },
  {
    icon: Users,
    title: 'Founder background exploration',
    desc: 'Read verified founder roles and backgrounds with clear separation between public inboxes and unverified personal emails.',
    to: '/founders',
    cta: 'Browse Founders',
  },
  {
    icon: BarChart3,
    title: 'Explainable matching',
    desc: 'Deterministic 100-point rubric showing exact skill matches, experience evidence, and missing skills.',
    to: '/matching',
    cta: 'View Match Ranking',
  },
  {
    icon: Mail,
    title: 'Personalised email drafting',
    desc: 'Editable subject and body with live word count, one-click copy, and zero hallucinated claims.',
    to: '/emails',
    cta: 'Open Email Studio',
  },
  {
    icon: ClipboardCheck,
    title: 'Outreach tracking',
    desc: 'Six structured pipeline states persisted in localStorage with inline notes and follow-up dates.',
    to: '/tracker',
    cta: 'Open Tracker',
  },
];

export default function LandingPage() {
  const { startups } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [previewTab, setPreviewTab] = useState('matching');

  const previewRankedAll = useMemo(
    () => rankStartupsForProfile(SAMPLE_PROFILE, startups),
    [startups]
  );
  const previewRanked = previewRankedAll.slice(0, 3);

  const previewDraft = useMemo(() => {
    const topStartup = previewRanked[0]?.startup || startups[0];
    return generateColdEmailDraft(SAMPLE_PROFILE, topStartup);
  }, [previewRanked, startups]);

  return (
    <div className="lp-page">
      {/* 1. Premium Navigation Bar */}
      <header className="lp-nav-wrap">
        <div className="lp-container lp-nav">
          <Link to="/" className="lp-brand">
            <span className="brand-icon" aria-hidden="true">SC</span>
            <span>Startup Connect</span>
          </Link>

          <nav className="lp-nav-links" aria-label="Landing navigation">
            <a href="#product">Product</a>
            <a href="#how-it-works">How it works</a>
            <a href="#features">Features</a>
            <a href="#about">About</a>
          </nav>

          <div className="lp-nav-actions">
            <Link to="/startups" className="btn btn-secondary btn-sm">
              Explore Startups
            </Link>
            <Link to="/dashboard" className="btn btn-primary btn-sm">
              Launch Workspace <ArrowRight size={14} />
            </Link>
          </div>

          <button
            type="button"
            className="lp-mobile-btn"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
          >
            {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>

        <div className={`lp-mobile-menu ${mobileMenuOpen ? 'open' : ''}`}>
          <a href="#product" onClick={() => setMobileMenuOpen(false)}>Product</a>
          <a href="#how-it-works" onClick={() => setMobileMenuOpen(false)}>How it works</a>
          <a href="#features" onClick={() => setMobileMenuOpen(false)}>Features</a>
          <a href="#about" onClick={() => setMobileMenuOpen(false)}>About</a>
          <Link
            to="/dashboard"
            className="btn btn-primary"
            onClick={() => setMobileMenuOpen(false)}
          >
            Launch Workspace <ArrowRight size={15} />
          </Link>
        </div>
      </header>

      {/* 2. Hero Section */}
      <section className="lp-hero">
        <div className="lp-container lp-hero-grid">
          <div>
            <div className="lp-eyebrow">
              <Sparkles size={14} />
              <span>Find the right startups. Connect with the right people.</span>
            </div>
            <h1>
              Your next opportunity starts with the{' '}
              <span className="lp-hero-gradient-text">right connection.</span>
            </h1>
            <p className="lp-hero-sub">
              Discover Indian startups, find relevant founders, understand your fit, and prepare
              thoughtful personalised outreach.
            </p>
            <div className="lp-hero-ctas">
              <Link to="/startups" className="btn btn-primary btn-lg">
                Explore Startups <ArrowRight size={16} />
              </Link>
              <a href="#how-it-works" className="btn btn-secondary btn-lg">
                See How It Works
              </a>
            </div>
            <div className="lp-hero-meta">
              <span>
                <CheckCircle2 size={15} color="#2563eb" /> 20 startups in the database
              </span>
              <span>
                <CheckCircle2 size={15} color="#4f46e5" /> Explainable 100-pt matching
              </span>
              <span>
                <ShieldCheck size={15} color="#2563eb" /> Drafts require human review
              </span>
            </div>
          </div>

          {/* Layered Live Workspace Mockup */}
          <div className="lp-preview-frame" aria-label="Startup Connect product preview">
            <div className="lp-preview-chrome">
              <div className="lp-dots" aria-hidden="true">
                <span />
                <span />
                <span />
              </div>
              <span>Startup Connect · Workspace Preview</span>
              <span className="badge badge-blue">Sample Profile</span>
            </div>

            <div className="lp-mockup-shell">
              <div className="lp-mockup-rail" aria-hidden="true">
                <div className="lp-mockup-rail-item">
                  <LayoutDashboard size={13} /> Dashboard
                </div>
                <div className="lp-mockup-rail-item">
                  <UserCheck size={13} /> Profile
                </div>
                <div className="lp-mockup-rail-item">
                  <Building2 size={13} /> Startups
                </div>
                <div className="lp-mockup-rail-item active">
                  <BarChart3 size={13} /> Matching
                </div>
                <div className="lp-mockup-rail-item">
                  <Mail size={13} /> Emails
                </div>
                <div className="lp-mockup-rail-item">
                  <ClipboardCheck size={13} /> Tracker
                </div>
              </div>

              <div className="lp-preview-body">
                {previewRanked.map(({ startup, match }, index) => (
                  <div key={startup.id} className="lp-preview-row">
                    <div style={{ minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
                        <strong style={{ fontSize: '0.88rem' }}>
                          #{index + 1} {startup.name}
                        </strong>
                        <span className="badge badge-slate">{startup.industry}</span>
                        <span className="badge badge-slate">{startup.location}</span>
                      </div>
                      <div style={{ fontSize: '0.77rem', color: 'var(--ink-600)', marginTop: '0.2rem' }}>
                        {startup.founderName} · {match.matchingSkills.slice(0, 3).join(', ')}
                      </div>
                    </div>
                    <ScoreRing score={match.score} size={42} strokeWidth={4} />
                  </div>
                ))}

                <div
                  style={{
                    background: 'var(--surface-50)',
                    border: '1px solid var(--line-200)',
                    borderRadius: 'var(--radius-sm)',
                    padding: '0.7rem 0.85rem',
                    fontSize: '0.78rem',
                    color: 'var(--ink-700)',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '0.3rem',
                      gap: '0.4rem',
                      flexWrap: 'wrap',
                    }}
                  >
                    <strong>Grounded Draft Preview</strong>
                    <span className="badge badge-amber">Draft · Human Review Required</span>
                  </div>
                  <div style={{ color: 'var(--ink-600)' }}>
                    Subject: <em>{previewDraft.subject}</em>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. How It Works */}
      <section id="how-it-works" className="lp-section">
        <div className="lp-container">
          <div className="lp-section-head">
            <p className="lp-section-kicker">How it works</p>
            <h2>Five structured steps from resume to thoughtful outreach</h2>
            <p>
              Built specifically for early-career software, product, and AI candidates targeting
              Indian startups.
            </p>
          </div>

          <div className="lp-steps-grid">
            {STEPS.map(({ num, icon: Icon, title, desc }) => (
              <div key={num} className="lp-step-card">
                <div className="lp-step-top">
                  <span className="lp-step-icon">
                    <Icon size={17} />
                  </span>
                  <span className="lp-step-num">{num}</span>
                </div>
                <h3>{title}</h3>
                <p>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Features Section */}
      <section id="features" className="lp-section lp-section-alt">
        <div className="lp-container">
          <div className="lp-section-head">
            <p className="lp-section-kicker">Features</p>
            <h2>Everything you need to research, match, and draft honestly</h2>
            <p>
              Every module in the workspace runs locally in your browser with zero paid API keys or
              fabricated contact claims.
            </p>
          </div>

          <div className="lp-features-grid">
            {FEATURES.map(({ icon: Icon, title, desc, to, cta }) => (
              <div key={title} className="lp-feature-card">
                <div className="lp-feature-icon">
                  <Icon size={19} />
                </div>
                <h3>{title}</h3>
                <p>{desc}</p>
                <div>
                  <Link to={to} style={{ fontSize: '0.86rem', fontWeight: 600 }}>
                    {cta} →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Interactive Product Preview */}
      <section id="product" className="lp-section">
        <div className="lp-container">
          <div className="lp-section-head">
            <p className="lp-section-kicker">Product preview</p>
            <h2>Inspect the workspace before you launch</h2>
            <p>
              Switch views below to preview the real matching logic, email studio, and outreach
              tracker powered by our 20-startup dataset.
            </p>
          </div>

          <div style={{ textAlign: 'center' }}>
            <div className="lp-tab-bar" role="tablist" aria-label="Product feature preview tabs">
              <button
                type="button"
                role="tab"
                aria-selected={previewTab === 'matching'}
                className={`lp-tab-btn ${previewTab === 'matching' ? 'active' : ''}`}
                onClick={() => setPreviewTab('matching')}
              >
                Explainable Matching
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={previewTab === 'analytics'}
                className={`lp-tab-btn ${previewTab === 'analytics' ? 'active' : ''}`}
                onClick={() => setPreviewTab('analytics')}
              >
                Match &amp; Sector Charts
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={previewTab === 'emails'}
                className={`lp-tab-btn ${previewTab === 'emails' ? 'active' : ''}`}
                onClick={() => setPreviewTab('emails')}
              >
                Email Draft Studio
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={previewTab === 'tracker'}
                className={`lp-tab-btn ${previewTab === 'tracker' ? 'active' : ''}`}
                onClick={() => setPreviewTab('tracker')}
              >
                Outreach Tracker
              </button>
            </div>
          </div>

          <div className="lp-preview-frame" style={{ maxWidth: 920, margin: '0 auto' }}>
            <div className="lp-preview-chrome">
              <div className="lp-dots" aria-hidden="true">
                <span />
                <span />
                <span />
              </div>
              <span>
                {previewTab === 'matching'
                  ? 'Startup Connect · /matching'
                  : previewTab === 'analytics'
                    ? 'Startup Connect · /dashboard (Analytics)'
                    : previewTab === 'emails'
                      ? 'Startup Connect · /emails'
                      : 'Startup Connect · /tracker'}
              </span>
              <Link
                to={previewTab === 'analytics' ? '/dashboard' : `/${previewTab}`}
                style={{ fontSize: '0.78rem', fontWeight: 600 }}
              >
                Open live view →
              </Link>
            </div>

            <div className="lp-preview-body" style={{ padding: '1.5rem' }}>
              {previewTab === 'matching' && (
                <div style={{ display: 'grid', gap: '0.85rem' }}>
                  {previewRanked.slice(0, 2).map(({ startup, match }) => (
                    <div
                      key={startup.id}
                      style={{
                        border: '1px solid var(--line-200)',
                        borderRadius: 'var(--radius-sm)',
                        padding: '1rem',
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          marginBottom: '0.65rem',
                          gap: '0.75rem',
                          flexWrap: 'wrap',
                        }}
                      >
                        <div>
                          <strong>{startup.name}</strong>{' '}
                          <span className="badge badge-blue">{startup.industry}</span>
                          <div style={{ fontSize: '0.8rem', color: 'var(--ink-600)', marginTop: '0.15rem' }}>
                            {startup.founderName} ({startup.founderRole})
                          </div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                          <span className="badge badge-green">{match.tier}</span>
                          <ScoreRing score={match.score} size={46} />
                        </div>
                      </div>
                      <div className="tag-list">
                        <span className="tag">Skills {match.breakdown.skills}/45</span>
                        <span className="tag">Roles {match.breakdown.roles}/20</span>
                        <span className="tag">Interests {match.breakdown.interests}/15</span>
                        <span className="tag">Experience {match.breakdown.experience}/15</span>
                        <span className="tag">Location {match.breakdown.location}/5</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {previewTab === 'analytics' && (
                <div className="grid-2" style={{ gap: '1.5rem' }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.92rem', marginBottom: '0.75rem' }}>
                      Top 6 Match Scores (Sample Profile)
                    </div>
                    <TopMatchesBarChart rankedStartups={previewRankedAll} limit={6} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.92rem', marginBottom: '0.75rem' }}>
                      20 Startups Across 8 Sectors
                    </div>
                    <SectorDistributionChart startups={startups} />
                  </div>
                </div>
              )}

              {previewTab === 'emails' && (
                <div style={{ display: 'grid', gap: '0.75rem' }}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: '0.5rem',
                    }}
                  >
                    <strong>Target: {previewDraft.startupName} ({previewDraft.founderName})</strong>
                    <span className="badge badge-amber">Draft · Human Review Required</span>
                  </div>
                  <div
                    style={{
                      padding: '0.6rem 0.85rem',
                      border: '1px solid var(--line-200)',
                      borderRadius: 'var(--radius-sm)',
                      background: 'var(--surface-50)',
                      fontSize: '0.88rem',
                    }}
                  >
                    <strong>Subject:</strong> {previewDraft.subject}
                  </div>
                  <pre
                    style={{
                      margin: 0,
                      padding: '0.9rem',
                      border: '1px solid var(--line-200)',
                      borderRadius: 'var(--radius-sm)',
                      background: 'var(--surface-0)',
                      whiteSpace: 'pre-wrap',
                      fontFamily: 'inherit',
                      fontSize: '0.86rem',
                      color: 'var(--ink-800)',
                    }}
                  >
                    {previewDraft.body}
                  </pre>
                </div>
              )}

              {previewTab === 'tracker' && (
                <div style={{ display: 'grid', gap: '0.65rem' }}>
                  {[
                    {
                      company: 'Smallcase',
                      founder: 'Vasanth Kamath',
                      status: 'Ready to review',
                      badge: 'badge-blue',
                      note: 'Reviewed React & Node.js skill match and work@smallcase.com inbox.',
                    },
                    {
                      company: 'Hasura',
                      founder: 'Tanmai Gopal',
                      status: 'Draft',
                      badge: 'badge-slate',
                      note: 'Saved GraphQL/PostgreSQL draft for personal review before applying.',
                    },
                    {
                      company: 'Razorpay',
                      founder: 'Harshil Mathur',
                      status: 'Follow-up needed',
                      badge: 'badge-amber',
                      note: 'Check open early-career SDE roles on razorpay.com/jobs/.',
                    },
                  ].map((row) => (
                    <div
                      key={row.company}
                      className="lp-preview-row"
                      style={{ alignItems: 'flex-start' }}
                    >
                      <div>
                        <strong>{row.company}</strong> ·{' '}
                        <span style={{ color: 'var(--ink-600)', fontSize: '0.84rem' }}>
                          {row.founder}
                        </span>
                        <div style={{ fontSize: '0.8rem', color: 'var(--ink-500)', marginTop: '0.2rem' }}>
                          {row.note}
                        </div>
                      </div>
                      <span className={`badge ${row.badge}`}>{row.status}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 6. Responsible Outreach & Data Honesty */}
      <section id="about" className="lp-section lp-section-alt">
        <div className="lp-container lp-trust-grid">
          <div>
            <p className="lp-section-kicker">Responsible outreach</p>
            <h2
              style={{
                margin: '0 0 0.85rem',
                fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif",
                fontSize: 'clamp(1.55rem, 2.5vw, 2rem)',
                letterSpacing: '-0.025em',
                lineHeight: 1.2,
              }}
            >
              Built for thoughtful outreach — never automated spam
            </h2>
            <p style={{ margin: '0 0 1rem', color: 'var(--ink-600)' }}>
              Every generated message is strictly labeled as a <strong>draft requiring human
              review</strong>. Startup Connect never sends emails to real founders, never fabricates
              personal founder email addresses, and keeps public company/careers/support inboxes
              clearly separated from founder identities.
            </p>
            <ul
              style={{
                margin: 0,
                paddingLeft: '1.15rem',
                color: 'var(--ink-700)',
                fontSize: '0.92rem',
                display: 'grid',
                gap: '0.45rem',
              }}
            >
              <li>All 20 personal founder emails remain marked &ldquo;Not publicly verified&rdquo;.</li>
              <li>12 verified public company/careers/support inboxes are listed separately.</li>
              <li>Deterministic matching explains every point without pretending to be AI.</li>
            </ul>
          </div>

          <div className="lp-fact-grid">
            <div className="lp-fact-card">
              <div className="lp-fact-num">{startups.length}</div>
              <div className="lp-fact-label">Indian startups in the database across 8 sectors</div>
            </div>
            <div className="lp-fact-card">
              <div className="lp-fact-num">0</div>
              <div className="lp-fact-label">Verified personal founder emails (never guessed)</div>
            </div>
            <div className="lp-fact-card">
              <div className="lp-fact-num">12</div>
              <div className="lp-fact-label">Public company, careers, or support inboxes</div>
            </div>
            <div className="lp-fact-card">
              <div className="lp-fact-num">$0</div>
              <div className="lp-fact-label">Runtime API cost (100% local in browser)</div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Final CTA */}
      <section className="lp-section">
        <div className="lp-container">
          <div className="lp-cta-box">
            <h2>Start exploring opportunities</h2>
            <p>
              Launch the workspace to upload your CV, inspect transparent match scores, and prepare
              thoughtful outreach for Indian startups.
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
              <Link to="/dashboard" className="btn btn-primary btn-lg">
                Launch Workspace <ArrowRight size={16} />
              </Link>
              <Link
                to="/startups"
                className="btn btn-secondary btn-lg"
                style={{ background: 'rgba(255,255,255,0.1)', color: '#fff', borderColor: 'rgba(255,255,255,0.2)' }}
              >
                Explore Startups
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 8. Professional Footer */}
      <footer className="lp-footer">
        <div className="lp-container">
          <div className="lp-footer-grid">
            <div>
              <div className="lp-brand" style={{ marginBottom: '0.6rem' }}>
                <span className="brand-icon" aria-hidden="true">SC</span>
                <span>Startup Connect</span>
              </div>
              <p style={{ margin: 0, maxWidth: 280 }}>
                Find the right startups. Connect with the right people.
              </p>
            </div>

            <div>
              <h4>Product</h4>
              <ul>
                <li><Link to="/dashboard">Launch Workspace</Link></li>
                <li><Link to="/startups">Discover Startups</Link></li>
                <li><Link to="/matching">Matching &amp; Ranking</Link></li>
              </ul>
            </div>

            <div>
              <h4>Features</h4>
              <ul>
                <li><Link to="/profile">Profile &amp; CV Upload</Link></li>
                <li><Link to="/founders">Founder Profiles</Link></li>
                <li><Link to="/emails">Email Generator</Link></li>
                <li><Link to="/tracker">Outreach Tracker</Link></li>
              </ul>
            </div>

            <div>
              <h4>About Project</h4>
              <p style={{ margin: 0 }}>
                Built for the Proofr Founding Full-Stack Tech Internship assignment using React,
                Vite, React Router, localStorage, and pdf.js. No real emails are sent.
              </p>
            </div>
          </div>

          <div
            style={{
              paddingTop: '1.25rem',
              borderTop: '1px solid var(--line-200)',
              display: 'flex',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '0.5rem',
              fontSize: '0.8rem',
            }}
          >
            <span>Startup Connect · Client-Side Prototype</span>
            <span>20 startups in database · 0 real founder emails contacted</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
