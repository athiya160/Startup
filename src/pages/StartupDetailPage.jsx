import React from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bookmark,
  ExternalLink,
  Mail,
  MapPin,
  CalendarCheck,
  ShieldAlert,
} from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';

export default function StartupDetailPage() {
  const { id } = useParams();
  const { rankedStartups, savedFounders, toggleFounderSave, hasProfileContent } = useApp();

  const entry = rankedStartups.find((r) => r.startup.id === id);

  if (!entry) {
    return (
      <div className="empty-state">
        <h3>Startup not found</h3>
        <p>The requested startup ID does not exist in the verified dataset.</p>
        <Link to="/startups" className="btn btn-primary">
          Back to Discover Startups
        </Link>
      </div>
    );
  }

  const { startup, match } = entry;
  const isSaved = savedFounders.includes(startup.id);

  return (
    <div>
      <div style={{ marginBottom: '1rem' }}>
        <Link to="/startups" className="btn btn-ghost btn-sm">
          <ArrowLeft size={15} /> Back to Discover Startups
        </Link>
      </div>

      <div className="page-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
            <h1>{startup.name}</h1>
            <span className="badge badge-blue">{startup.industry}</span>
            <span className="badge badge-slate">
              <MapPin size={12} /> {startup.location}
            </span>
          </div>
          <p>{startup.description}</p>
        </div>

        <div style={{ display: 'flex', gap: '0.55rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            className={`btn ${isSaved ? 'btn-navy' : 'btn-secondary'}`}
            onClick={() => toggleFounderSave(startup)}
          >
            <Bookmark size={15} />
            {isSaved ? 'Founder Saved' : 'Save Founder'}
          </button>
          <Link to={`/emails?startup=${startup.id}`} className="btn btn-primary">
            <Mail size={15} /> Draft Cold Email
          </Link>
        </div>
      </div>

      <div className="grid-2" style={{ marginBottom: '1.25rem' }}>
        <section className="card">
          <h3 className="card-title">Company & Verified Sources</h3>
          <dl style={{ margin: 0, display: 'grid', gap: '0.65rem', fontSize: '0.88rem' }}>
            <div>
              <dt style={{ color: 'var(--slate-500)', fontSize: '0.78rem' }}>Official Website</dt>
              <dd style={{ margin: '0.15rem 0 0' }}>
                <a href={startup.website} target="_blank" rel="noreferrer">
                  {startup.website} <ExternalLink size={12} />
                </a>
              </dd>
            </div>

            <div>
              <dt style={{ color: 'var(--slate-500)', fontSize: '0.78rem' }}>Careers Page</dt>
              <dd style={{ margin: '0.15rem 0 0' }}>
                {startup.careersPage ? (
                  <a href={startup.careersPage} target="_blank" rel="noreferrer">
                    {startup.careersPage} <ExternalLink size={12} />
                  </a>
                ) : (
                  'Not publicly verified'
                )}
              </dd>
            </div>

            <div>
              <dt style={{ color: 'var(--slate-500)', fontSize: '0.78rem' }}>
                Public Company / Careers Email
              </dt>
              <dd style={{ margin: '0.15rem 0 0' }}>
                <code>{startup.publicContactEmail}</code>
              </dd>
            </div>

            <div>
              <dt style={{ color: 'var(--slate-500)', fontSize: '0.78rem' }}>Source URLs</dt>
              <dd style={{ margin: '0.2rem 0 0' }}>
                <ul style={{ margin: 0, paddingLeft: '1.1rem' }}>
                  {(startup.sourceUrls || []).map((url) => (
                    <li key={url}>
                      <a href={url} target="_blank" rel="noreferrer">
                        {url}
                      </a>
                    </li>
                  ))}
                </ul>
              </dd>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--slate-500)', fontSize: '0.8rem' }}>
              <CalendarCheck size={14} />
              <span>Date checked: {startup.dateChecked}</span>
            </div>
          </dl>
        </section>

        <section className="card">
          <h3 className="card-title">Verified Founder Profile</h3>
          <div style={{ marginBottom: '0.75rem' }}>
            <div style={{ fontSize: '1.05rem', fontWeight: 700 }}>{startup.founderName}</div>
            <div style={{ fontSize: '0.86rem', color: 'var(--blue-700)', fontWeight: 500 }}>
              {startup.founderRole} — {startup.name}
            </div>
          </div>

          <p style={{ fontSize: '0.88rem', color: 'var(--slate-600)', margin: '0 0 0.75rem' }}>
            {startup.founderBackground}
          </p>

          <div style={{ fontSize: '0.85rem', marginBottom: '0.75rem' }}>
            <strong>Relevant Experience:</strong> {startup.founderExperience}
          </div>

          <div
            className="banner banner-info"
            style={{ marginBottom: '0.75rem', padding: '0.65rem 0.8rem', fontSize: '0.8rem' }}
          >
            <ShieldAlert size={16} style={{ flexShrink: 0, marginTop: 2 }} />
            <div>
              <strong>Founder Direct Email:</strong> {startup.founderContactEmail}.{' '}
              {startup.emailVerificationNote}
            </div>
          </div>

          {startup.founderProfileUrl && (
            <a href={startup.founderProfileUrl} target="_blank" rel="noreferrer" style={{ fontSize: '0.85rem' }}>
              Official Founder / About Source <ExternalLink size={12} />
            </a>
          )}
        </section>
      </div>

      {/* Match Analysis & Technical Stack */}
      <section className="card">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '0.85rem',
            flexWrap: 'wrap',
            gap: '0.5rem',
          }}
        >
          <h3 className="card-title" style={{ margin: 0 }}>
            Explainable Match Breakdown
          </h3>
          <span className="score-pill score-mid">
            {hasProfileContent ? `${match.score}/100 (${match.tier})` : 'Profile Incomplete'}
          </span>
        </div>

        <p style={{ margin: '0 0 0.9rem', fontSize: '0.88rem', color: 'var(--slate-600)' }}>
          {match.summaryReason}
        </p>

        <div className="grid-2">
          <div>
            <div style={{ fontSize: '0.82rem', fontWeight: 600, marginBottom: '0.4rem' }}>
              Matching Skills
            </div>
            <div className="tag-list">
              {match.matchingSkills.length > 0 ? (
                match.matchingSkills.map((skill) => (
                  <span key={skill} className="tag tag-match">
                    {skill}
                  </span>
                ))
              ) : (
                <span style={{ fontSize: '0.82rem', color: 'var(--slate-500)' }}>
                  No matching skills recorded yet.
                </span>
              )}
            </div>
          </div>

          <div>
            <div style={{ fontSize: '0.82rem', fontWeight: 600, marginBottom: '0.4rem' }}>
              Unmatched / Listed Stack Skills
            </div>
            <div className="tag-list">
              {match.missingSkills.map((skill) => (
                <span key={skill} className="tag tag-missing">
                  {skill}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
