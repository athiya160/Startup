import React from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  Sparkles,
  Users,
  Mail,
  ArrowRight,
  Clock,
  CheckCircle2,
  FileText,
} from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { OUTREACH_STATUSES } from '../utils/storage.js';

export default function DashboardPage() {
  const {
    startups,
    rankedStartups,
    profile,
    hasProfileContent,
    savedFounders,
    drafts,
    outreach,
    activity,
    loadDemoProfile,
  } = useApp();

  const recommended = hasProfileContent
    ? rankedStartups.filter((item) => item.match.score >= 25).slice(0, 4)
    : rankedStartups.slice(0, 4);

  const statusCounts = OUTREACH_STATUSES.reduce((acc, status) => {
    acc[status] = outreach.filter((item) => item.status === status).length;
    return acc;
  }, {});

  const savedFounderRecords = startups.filter((s) => savedFounders.includes(s.id));

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Welcome to Startup Connect</h1>
          <p>
            Explore 20 Indian startups in the database, inspect publicly sourced founder
            backgrounds, rank matches transparently, and prepare grounded cold-email drafts.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
          {!hasProfileContent && (
            <button type="button" className="btn btn-secondary" onClick={loadDemoProfile}>
              <Sparkles size={16} />
              Load Sample Profile
            </button>
          )}
          <Link to="/profile" className="btn btn-primary">
            {hasProfileContent ? 'Edit My Profile' : 'Complete My Profile'}
          </Link>
        </div>
      </div>

      {!hasProfileContent && (
        <div className="banner banner-info">
          <FileText size={18} style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <strong>Get started in 30 seconds:</strong> Enter your skills and CV in{' '}
            <Link to="/profile">My Profile</Link> (or click <strong>Load Sample Profile</strong>)
            to unlock personalized startup match scores and tailored cold-email drafts.
          </div>
        </div>
      )}

      {/* KPI Summary Cards */}
      <div className="grid-stats">
        <div className="stat-card">
          <div className="stat-label">
            <span>Startups in Database</span>
            <Building2 size={16} color="#2563eb" />
          </div>
          <div className="stat-value">{startups.length}</div>
          <div className="stat-hint">Across 8 Indian tech sectors</div>
        </div>

        <div className="stat-card">
          <div className="stat-label">
            <span>Recommended Matches</span>
            <Sparkles size={16} color="#2563eb" />
          </div>
          <div className="stat-value">
            {hasProfileContent
              ? rankedStartups.filter((r) => r.match.score >= 45).length
              : 0}
          </div>
          <div className="stat-hint">
            {hasProfileContent ? 'Score 45+ based on your profile' : 'Complete profile to rank'}
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-label">
            <span>Saved Founder Profiles</span>
            <Users size={16} color="#2563eb" />
          </div>
          <div className="stat-value">{savedFounders.length}</div>
          <div className="stat-hint">Bookmarked for outreach</div>
        </div>

        <div className="stat-card">
          <div className="stat-label">
            <span>Email Drafts</span>
            <Mail size={16} color="#2563eb" />
          </div>
          <div className="stat-value">{drafts.length}</div>
          <div className="stat-hint">Drafts saved locally for review</div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid-2" style={{ marginBottom: '1.25rem' }}>
        {/* Recommended Startups */}
        <section className="card">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '0.85rem',
            }}
          >
            <h3 className="card-title" style={{ margin: 0 }}>
              {hasProfileContent ? 'Top Recommended Startups' : 'Featured Indian Startups'}
            </h3>
            <Link to="/matching" style={{ fontSize: '0.84rem', fontWeight: 500 }}>
              View full ranking →
            </Link>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {recommended.map(({ startup, match }) => (
              <div
                key={startup.id}
                style={{
                  border: '1px solid var(--slate-200)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '0.85rem',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  gap: '0.75rem',
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <Link
                      to={`/startups/${startup.id}`}
                      style={{ fontWeight: 600, color: 'var(--navy-900)' }}
                    >
                      {startup.name}
                    </Link>
                    <span className="badge badge-slate">{startup.industry}</span>
                    <span className="badge badge-blue">{startup.location}</span>
                  </div>
                  <p style={{ margin: '0.35rem 0 0', fontSize: '0.82rem', color: 'var(--slate-600)' }}>
                    {hasProfileContent ? match.summaryReason : startup.description}
                  </p>
                </div>

                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                  {hasProfileContent ? (
                    <span
                      className={`score-pill ${
                        match.score >= 65
                          ? 'score-high'
                          : match.score >= 40
                            ? 'score-mid'
                            : 'score-low'
                      }`}
                    >
                      {match.score}%
                    </span>
                  ) : (
                    <Link to={`/startups/${startup.id}`} className="btn btn-secondary btn-sm">
                      Inspect
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Outreach Status Summary & Saved Founders */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <section className="card">
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '0.85rem',
              }}
            >
              <h3 className="card-title" style={{ margin: 0 }}>
                Outreach Status Summary
              </h3>
              <Link to="/tracker" style={{ fontSize: '0.84rem', fontWeight: 500 }}>
                Open tracker →
              </Link>
            </div>

            <div className="grid-3" style={{ gap: '0.6rem' }}>
              {OUTREACH_STATUSES.map((status) => (
                <div
                  key={status}
                  style={{
                    background: 'var(--slate-50)',
                    border: '1px solid var(--slate-200)',
                    borderRadius: 'var(--radius-sm)',
                    padding: '0.65rem 0.75rem',
                  }}
                >
                  <div style={{ fontSize: '0.75rem', color: 'var(--slate-600)' }}>{status}</div>
                  <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--navy-900)' }}>
                    {statusCounts[status]}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="card">
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '0.75rem',
              }}
            >
              <h3 className="card-title" style={{ margin: 0 }}>
                Saved Founder Profiles
              </h3>
              <Link to="/founders" style={{ fontSize: '0.84rem', fontWeight: 500 }}>
                Browse founders →
              </Link>
            </div>

            {savedFounderRecords.length === 0 ? (
              <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--slate-500)' }}>
                No founders bookmarked yet. Save founders from the{' '}
                <Link to="/founders">Founder Profiles</Link> directory to track who you want to
                research next.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                {savedFounderRecords.slice(0, 4).map((s) => (
                  <div
                    key={s.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '0.55rem 0.7rem',
                      background: 'var(--slate-50)',
                      borderRadius: 'var(--radius-sm)',
                    }}
                  >
                    <div>
                      <strong style={{ fontSize: '0.88rem' }}>{s.founderName}</strong>
                      <div style={{ fontSize: '0.78rem', color: 'var(--slate-600)' }}>
                        {s.founderRole} at {s.name}
                      </div>
                    </div>
                    <Link to={`/emails?startup=${s.id}`} className="btn btn-secondary btn-sm">
                      Draft Email
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Bottom Row: Email Drafts & Recent Activity */}
      <div className="grid-2">
        <section className="card">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '0.75rem',
            }}
          >
            <h3 className="card-title" style={{ margin: 0 }}>
              Saved Email Drafts
            </h3>
            <Link to="/emails" style={{ fontSize: '0.84rem', fontWeight: 500 }}>
              New draft →
            </Link>
          </div>

          {drafts.length === 0 ? (
            <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--slate-500)' }}>
              No drafts saved yet. Open the <Link to="/emails">Email Generator</Link> to compose a
              fact-checked draft for any startup.
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              {drafts.slice(0, 4).map((draft) => (
                <div
                  key={draft.id}
                  style={{
                    border: '1px solid var(--slate-200)',
                    borderRadius: 'var(--radius-sm)',
                    padding: '0.7rem 0.85rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '0.75rem',
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>
                      {draft.startupName} — {draft.founderName}
                    </div>
                    <div
                      style={{
                        fontSize: '0.8rem',
                        color: 'var(--slate-600)',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {draft.subject}
                    </div>
                  </div>
                  <Link to={`/emails?startup=${draft.startupId}`} className="btn btn-secondary btn-sm">
                    Open
                  </Link>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="card">
          <h3 className="card-title">Recent Activity</h3>
          {activity.length === 0 ? (
            <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--slate-500)' }}>
              Actions such as saving your profile, bookmarking founders, generating drafts, or
              updating outreach status will appear here.
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
              {activity.slice(0, 6).map((item) => (
                <div
                  key={item.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.75rem',
                    fontSize: '0.84rem',
                    paddingBottom: '0.45rem',
                    borderBottom: '1px solid var(--slate-100)',
                  }}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
                    <CheckCircle2 size={14} color="#2563eb" />
                    {item.message}
                  </span>
                  <span
                    style={{
                      fontSize: '0.75rem',
                      color: 'var(--slate-400)',
                      whiteSpace: 'nowrap',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.25rem',
                    }}
                  >
                    <Clock size={12} />
                    {new Date(item.timestamp).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Workflow Footer Strip */}
      <div
        className="card"
        style={{
          marginTop: '1.25rem',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.75rem',
          background: 'var(--navy-900)',
          color: 'var(--white)',
        }}
      >
        <div style={{ fontSize: '0.88rem' }}>
          <strong>Recommended Workflow:</strong>{' '}
          <span style={{ color: 'var(--slate-300)' }}>
            1. My Profile → 2. Matching & Ranking → 3. Founder Profiles → 4. Email Generator → 5.
            Outreach Tracker
          </span>
        </div>
        <Link to="/startups" className="btn btn-primary btn-sm">
          Explore {startups.length} Startups <ArrowRight size={14} />
        </Link>
      </div>
    </div>
  );
}
