import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, ExternalLink, Mail, Search, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';

function getInitials(name = '') {
  const parts = String(name)
    .replace(/^Dr\.\s+/i, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'FC';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function FoundersPage() {
  const { startups, savedFounders, toggleFounderSave } = useApp();
  const [search, setSearch] = useState('');
  const [onlySaved, setOnlySaved] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return startups.filter((s) => {
      if (onlySaved && !savedFounders.includes(s.id)) return false;
      if (!q) return true;
      return [s.founderName, s.founderRole, s.name, s.industry, s.founderBackground]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [startups, savedFounders, search, onlySaved]);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Founder Profiles</h1>
          <p>
            Publicly sourced founder identities, roles, backgrounds, and official source links.
            Personal founder emails are never guessed or fabricated.
          </p>
        </div>
        <button
          type="button"
          className={`btn ${onlySaved ? 'btn-navy' : 'btn-secondary'}`}
          onClick={() => setOnlySaved((prev) => !prev)}
        >
          <Bookmark size={15} />
          {onlySaved ? `Showing Saved (${savedFounders.length})` : `Saved Only (${savedFounders.length})`}
        </button>
      </div>

      <div className="banner banner-info">
        <ShieldCheck size={18} style={{ flexShrink: 0, marginTop: 2 }} />
        <div>
          <strong>Data Integrity Policy:</strong> Direct founder emails are listed as{' '}
          <code>Not publicly verified</code> unless explicitly published by an official source. Where
          verified, public company/careers inboxes (e.g., <code>future@groww.in</code>,{' '}
          <code>careers@juspay.in</code>) are shown separately.
        </div>
      </div>

      <div className="card" style={{ marginBottom: '1rem' }}>
        <div className="search-box">
          <Search size={16} />
          <input
            type="text"
            className="input"
            aria-label="Search founders"
            placeholder="Search by founder name, company, industry, or background (e.g. IIT, YC)..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <h3>No founder profiles match your filter</h3>
          <p>Try clearing your search query or disabling the Saved Only filter.</p>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              setSearch('');
              setOnlySaved(false);
            }}
          >
            Show All Founders
          </button>
        </div>
      ) : (
        <div className="grid-2">
          {filtered.map((startup) => {
            const isSaved = savedFounders.includes(startup.id);
            return (
              <article
                key={startup.id}
                className="card"
                style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    gap: '0.75rem',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem', minWidth: 0 }}>
                    <span className="founder-avatar" aria-hidden="true">
                      {getInitials(startup.founderName)}
                    </span>
                    <div>
                      <h3 style={{ margin: 0, fontSize: '1.06rem' }}>{startup.founderName}</h3>
                      <div style={{ fontSize: '0.84rem', color: 'var(--accent-700)', fontWeight: 500 }}>
                        {startup.founderRole} ·{' '}
                        <Link to={`/startups/${startup.id}`}>{startup.name}</Link>
                      </div>
                    </div>
                  </div>
                  <span className="badge badge-slate">{startup.industry}</span>
                </div>

                <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--slate-600)' }}>
                  {startup.founderBackground}
                </p>

                <div style={{ fontSize: '0.82rem', color: 'var(--navy-800)' }}>
                  <strong>Relevant Experience:</strong> {startup.founderExperience}
                </div>

                <div
                  style={{
                    background: 'var(--slate-50)',
                    border: '1px solid var(--slate-200)',
                    borderRadius: 'var(--radius-sm)',
                    padding: '0.6rem 0.75rem',
                    fontSize: '0.8rem',
                  }}
                >
                  <div>
                    <strong>Public Company / Careers Contact:</strong>{' '}
                    <code>{startup.publicContactEmail}</code>
                  </div>
                  <div style={{ marginTop: '0.2rem' }}>
                    <strong>Founder Direct Email:</strong>{' '}
                    <code>{startup.founderContactEmail}</code>
                  </div>
                </div>

                <div
                  style={{
                    marginTop: 'auto',
                    paddingTop: '0.6rem',
                    borderTop: '1px solid var(--slate-100)',
                    display: 'flex',
                    flexWrap: 'wrap',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '0.5rem',
                  }}
                >
                  <a
                    href={startup.founderProfileUrl || startup.website}
                    target="_blank"
                    rel="noreferrer"
                    style={{ fontSize: '0.8rem' }}
                  >
                    Public Source <ExternalLink size={12} />
                  </a>

                  <div style={{ display: 'flex', gap: '0.45rem' }}>
                    <button
                      type="button"
                      className={`btn btn-sm ${isSaved ? 'btn-navy' : 'btn-secondary'}`}
                      onClick={() => toggleFounderSave(startup)}
                    >
                      <Bookmark size={13} />
                      {isSaved ? 'Saved' : 'Save'}
                    </button>
                    <Link
                      to={`/emails?startup=${startup.id}`}
                      className="btn btn-primary btn-sm"
                    >
                      <Mail size={13} /> Draft Email
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
