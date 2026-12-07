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
import ScoreRing from '../components/ScoreRing.jsx';
import { SectorDistributionChart, TopMatchesBarChart } from '../components/DashboardCharts.jsx';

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
          <h1>
            {hasProfileContent && profile.fullName
              ? `Welcome back, ${profile.fullName.split(' ')[0]}`
              : 'Your Outreach Workspace'}
          </h1>
          <p>
            Explore 20 Indian startups in the database, review founder backgrounds, inspect match
            breakdowns, and prepare thoughtful drafts.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
          {!hasProfileContent && (
            <button type="button" className="btn btn-secondary" onClick={loadDemoProfile}>
              <Sparkles size={15} />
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
            <strong>Complete your profile to unlock personalised rankings:</strong> Add your
            skills or upload a PDF resume in <Link to="/profile">My Profile</Link> (or click{' '}
            <strong>Load Sample Profile</strong>) to compute match scores across all 20 startups.
          </div>
        </div>
      )}

      {/* Four Compact SaaS KPI Cards */}
      <div className="grid-stats">
        <div className="stat-card">
          <div className="stat-label">
            <span>Startups in Database</span>
            <span className="stat-icon-pill">
              <Building2 size={16} />
            </span>
          </div>
          <div className="stat-value">{startups.length}</div>
          <div className="stat-hint">Across 8 Indian tech sectors</div>
        </div>

        <div className="stat-card">
          <div className="stat-label">
            <span>Recommended Matches</span>
            <span className="stat-icon-pill">
              <Sparkles size={16} />
            </span>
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
            <span className="stat-icon-pill">
              <Users size={16} />
            </span>
          </div>
          <div className="stat-value">{savedFounders.length}</div>
          <div className="stat-hint">Bookmarked for research</div>
        </div>

        <div className="stat-card">
          <div className="stat-label">
            <span>Email Drafts</span>
            <span className="stat-icon-pill">
              <Mail size={16} />
            </span>
          </div>
          <div className="stat-value">{drafts.length}</div>
          <div className="stat-hint">Saved locally for review</div>
        </div>
      </div>

      {/* Animated Analytics Charts */}
      <div className="grid-2" style={{ marginBottom: '1.25rem' }}>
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
              Top Match Comparison
            </h3>
            <Link to="/matching" style={{ fontSize: '0.82rem', fontWeight: 500 }}>
              Explore formula →
            </Link>
          </div>
          <TopMatchesBarChart
            rankedStartups={rankedStartups}
            hasProfileContent={hasProfileContent}
            limit={6}
          />
        </section>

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
              Database Sector Coverage ({startups.length})
            </h3>
            <Link to="/startups" style={{ fontSize: '0.82rem', fontWeight: 500 }}>
              Filter startups →
            </Link>
          </div>
          <SectorDistributionChart startups={startups} />
        </section>
      </div>

      {/* Main Content Grid */}
      <div className="grid-2" style={{ marginBottom: '1.25rem' }}>
        <section className="card">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '1rem',
            }}
          >
            <h3 className="card-title" style={{ margin: 0 }}>
              {hasProfileContent ? 'Top Recommended Startups' : 'Featured Startups'}
            </h3>
            <Link to="/matching" style={{ fontSize: '0.84rem', fontWeight: 500 }}>
              View full ranking →
            </Link>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
            {recommended.map(({ startup, match }) => (
              <div
                key={startup.id}
                style={{
                  border: '1px solid var(--line-200)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '0.9rem 1rem',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  gap: '0.85rem',
                  background: 'var(--surface-50)',
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <Link
                      to={`/startups/${startup.id}`}
                      style={{ fontWeight: 600, color: 'var(--ink-900)' }}
                    >
                      {startup.name}
                    </Link>
                    <span className="badge badge-slate">{startup.industry}</span>
                    <span className="badge badge-blue">{startup.location}</span>
                  </div>
                  <p style={{ margin: '0.35rem 0 0', fontSize: '0.83rem', color: 'var(--ink-600)' }}>
                    {hasProfileContent ? match.summaryReason : startup.description}
                  </p>
                </div>

                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                  {hasProfileContent ? (
                    <ScoreRing score={match.score} size={46} />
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

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <section className="card">
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '1rem',
              }}
            >
              <h3 className="card-title" style={{ margin: 0 }}>
                Outreach Status Summary
              </h3>
              <Link to="/tracker" style={{ fontSize: '0.84rem', fontWeight: 500 }}>
                Open tracker →
              </Link>
            </div>

            <div className="grid-3" style={{ gap: '0.65rem' }}>
              {OUTREACH_STATUSES.map((status) => (
                <div
                  key={status}
                  style={{
                    background: 'var(--surface-50)',
                    border: '1px solid var(--line-200)',
                    borderRadius: 'var(--radius-sm)',
                    padding: '0.7rem 0.8rem',
                  }}
                >
                  <div style={{ fontSize: '0.76rem', color: 'var(--ink-600)' }}>{status}</div>
                  <div style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--ink-900)' }}>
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
                marginBottom: '0.85rem',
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
              <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--ink-500)' }}>
                No founders bookmarked yet. Save founders in{' '}
                <Link to="/founders">Founder Profiles</Link> to organize who you want to contact.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                {savedFounderRecords.slice(0, 4).map((s) => (
                  <div
                    key={s.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '0.6rem 0.78rem',
                      background: 'var(--surface-50)',
                      border: '1px solid var(--line-100)',
                      borderRadius: 'var(--radius-sm)',
                    }}
                  >
                    <div>
                      <strong style={{ fontSize: '0.88rem' }}>{s.founderName}</strong>
                      <div style={{ fontSize: '0.78rem', color: 'var(--ink-600)' }}>
                        {s.founderRole} · {s.name}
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
              marginBottom: '0.85rem',
            }}
          >
            <h3 className="card-title" style={{ margin: 0 }}>
              Saved Email Drafts
            </h3>
            <Link to="/emails" style={{ fontSize: '0.84rem', fontWeight: 500 }}>
              Open studio →
            </Link>
          </div>

          {drafts.length === 0 ? (
            <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--ink-500)' }}>
              No drafts saved yet. Open the <Link to="/emails">Email Generator</Link> to prepare a
              draft grounded in your profile.
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              {drafts.slice(0, 4).map((draft) => (
                <div
                  key={draft.id}
                  style={{
                    border: '1px solid var(--line-200)',
                    borderRadius: 'var(--radius-sm)',
                    padding: '0.75rem 0.9rem',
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
                        color: 'var(--ink-600)',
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
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '0.85rem',
            }}
          >
            <h3 className="card-title" style={{ margin: 0 }}>
              Recent Activity
            </h3>
            <Link to="/startups" style={{ fontSize: '0.84rem', fontWeight: 500 }}>
              Explore {startups.length} startups <ArrowRight size={13} style={{ verticalAlign: 'middle' }} />
            </Link>
          </div>
          {activity.length === 0 ? (
            <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--ink-500)' }}>
              Profile saves, founder bookmarks, drafts, and outreach updates will appear here.
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              {activity.slice(0, 6).map((item) => (
                <div
                  key={item.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.75rem',
                    fontSize: '0.84rem',
                    paddingBottom: '0.5rem',
                    borderBottom: '1px solid var(--line-100)',
                  }}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
                    <CheckCircle2 size={14} color="#2563eb" />
                    {item.message}
                  </span>
                  <span
                    style={{
                      fontSize: '0.75rem',
                      color: 'var(--ink-500)',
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
    </div>
  );
}
