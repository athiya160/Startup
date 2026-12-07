import React from 'react';
import { Link } from 'react-router-dom';
import { Info, Mail, Sparkles, ArrowUpRight } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import ScoreRing from '../components/ScoreRing.jsx';

export default function MatchingPage() {
  const { rankedStartups, hasProfileContent, loadDemoProfile } = useApp();

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Matching & Ranking</h1>
          <p>
            Deterministic, explainable startup ranking based on your skills, preferred roles,
            interests, experience keywords, and preferred locations.
          </p>
        </div>
        {!hasProfileContent && (
          <button type="button" className="btn btn-primary" onClick={loadDemoProfile}>
            <Sparkles size={15} /> Load Sample Profile to Preview Scores
          </button>
        )}
      </div>

      <div className="banner banner-info">
        <Info size={18} style={{ flexShrink: 0, marginTop: 2 }} />
        <div>
          <strong>Transparent Rule-Based Formula (100 points total — Not an AI score):</strong>{' '}
          Skills Overlap (<strong>45 pts</strong>) + Role Alignment (<strong>20 pts</strong>) +
          Domain/Interest Alignment (<strong>15 pts</strong>) + Experience & Project Keywords (
          <strong>15 pts</strong>) + Location Match (<strong>5 pts</strong>).
        </div>
      </div>

      {!hasProfileContent && (
        <div className="banner banner-warning">
          <span>
            Your profile is currently empty, so all startups score 0. Complete{' '}
            <Link to="/profile">My Profile</Link> or click <strong>Load Sample Profile</strong>{' '}
            above to see live rankings.
          </span>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {rankedStartups.map(({ startup, match }, index) => (
          <article key={startup.id} className="card">
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                flexWrap: 'wrap',
                gap: '0.75rem',
                marginBottom: '0.75rem',
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <span className="badge badge-navy">#{index + 1}</span>
                  <h3 style={{ margin: 0, fontSize: '1.12rem' }}>
                    <Link to={`/startups/${startup.id}`} style={{ color: 'var(--navy-900)' }}>
                      {startup.name}
                    </Link>
                  </h3>
                  <span className="badge badge-blue">{startup.industry}</span>
                  <span className="badge badge-slate">{startup.location}</span>
                </div>
                <div style={{ fontSize: '0.84rem', color: 'var(--slate-600)', marginTop: '0.25rem' }}>
                  Founder: <strong>{startup.founderName}</strong> ({startup.founderRole})
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <ScoreRing score={match.score} size={50} />
                <span
                  className={`badge ${
                    match.score >= 65
                      ? 'badge-green'
                      : match.score >= 40
                        ? 'badge-blue'
                        : 'badge-slate'
                  }`}
                >
                  {match.tier}
                </span>
                <Link to={`/emails?startup=${startup.id}`} className="btn btn-primary btn-sm">
                  <Mail size={14} /> Draft Email
                </Link>
              </div>
            </div>

            <div className="progress-track" style={{ marginBottom: '0.85rem' }}>
              <div className="progress-fill" style={{ width: `${match.score}%` }} />
            </div>

            {/* Score Dimension Bars */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                gap: '0.65rem',
                marginBottom: '1rem',
              }}
            >
              {[
                { label: 'Skills', val: match.breakdown.skills, max: 45 },
                { label: 'Roles', val: match.breakdown.roles, max: 20 },
                { label: 'Interests', val: match.breakdown.interests, max: 15 },
                { label: 'Experience', val: match.breakdown.experience, max: 15 },
                { label: 'Location', val: match.breakdown.location, max: 5 },
              ].map((dim) => (
                <div
                  key={dim.label}
                  style={{
                    background: 'var(--surface-50)',
                    border: '1px solid var(--line-200)',
                    borderRadius: 'var(--radius-sm)',
                    padding: '0.5rem 0.65rem',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: '0.76rem',
                      color: 'var(--ink-700)',
                      marginBottom: '0.3rem',
                    }}
                  >
                    <span>{dim.label}</span>
                    <strong>
                      {dim.val}/{dim.max}
                    </strong>
                  </div>
                  <div className="progress-track" style={{ height: 5 }}>
                    <div
                      className="progress-fill"
                      style={{ width: `${Math.round((dim.val / dim.max) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="grid-2">
              <div>
                <div style={{ fontSize: '0.82rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                  Why Recommended
                </div>
                {match.reasons.length > 0 ? (
                  <ul
                    style={{
                      margin: 0,
                      paddingLeft: '1.1rem',
                      fontSize: '0.84rem',
                      color: 'var(--navy-800)',
                    }}
                  >
                    {match.reasons.map((reason) => (
                      <li key={reason}>{reason}</li>
                    ))}
                  </ul>
                ) : (
                  <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--slate-500)' }}>
                    {match.summaryReason}
                  </p>
                )}

                {match.matchingSkills.length > 0 && (
                  <div className="tag-list" style={{ marginTop: '0.5rem' }}>
                    {match.matchingSkills.map((skill) => (
                      <span key={skill} className="tag tag-match">
                        {skill}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <div style={{ fontSize: '0.82rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                  Missing Skills or Weaker Matches
                </div>
                {match.weakMatches.length > 0 ? (
                  <ul
                    style={{
                      margin: 0,
                      paddingLeft: '1.1rem',
                      fontSize: '0.84rem',
                      color: 'var(--slate-600)',
                    }}
                  >
                    {match.weakMatches.map((gap) => (
                      <li key={gap}>{gap}</li>
                    ))}
                  </ul>
                ) : (
                  <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--green-700)' }}>
                    No major gaps detected across your profile dimensions.
                  </p>
                )}

                <div style={{ marginTop: '0.55rem' }}>
                  <Link to={`/startups/${startup.id}`} style={{ fontSize: '0.82rem' }}>
                    Inspect full startup & sources <ArrowUpRight size={13} />
                  </Link>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
