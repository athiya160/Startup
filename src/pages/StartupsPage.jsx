import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, ExternalLink, MapPin, Briefcase, User, Mail } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';

export default function StartupsPage() {
  const { rankedStartups, hasProfileContent } = useApp();
  const [search, setSearch] = useState('');
  const [industry, setIndustry] = useState('All');
  const [location, setLocation] = useState('All');
  const [sortBy, setSortBy] = useState(hasProfileContent ? 'match' : 'name');

  const industries = useMemo(
    () => ['All', ...Array.from(new Set(rankedStartups.map((r) => r.startup.industry))).sort()],
    [rankedStartups]
  );

  const locations = useMemo(
    () => ['All', ...Array.from(new Set(rankedStartups.map((r) => r.startup.location))).sort()],
    [rankedStartups]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = rankedStartups.filter(({ startup }) => {
      if (industry !== 'All' && startup.industry !== industry) return false;
      if (location !== 'All' && startup.location !== location) return false;
      if (!q) return true;
      const haystack = [
        startup.name,
        startup.description,
        startup.industry,
        startup.location,
        startup.founderName,
        ...(startup.skillsRequired || []),
        ...(startup.focusAreas || []),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'match') {
        if (b.match.score !== a.match.score) return b.match.score - a.match.score;
      }
      if (sortBy === 'industry') {
        const cmp = a.startup.industry.localeCompare(b.startup.industry);
        if (cmp !== 0) return cmp;
      }
      return a.startup.name.localeCompare(b.startup.name);
    });
  }, [rankedStartups, search, industry, location, sortBy]);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Discover Indian Startups</h1>
          <p>
            {rankedStartups.length} startups in the database across AI, Fintech, SaaS, DevTools,
            HRTech, EdTech, HealthTech, and E-commerce.
          </p>
        </div>
        <Link to="/matching" className="btn btn-secondary">
          Open Match Ranking
        </Link>
      </div>

      <div className="card" style={{ marginBottom: '1.25rem' }}>
        <div className="toolbar" style={{ marginBottom: 0 }}>
          <div className="search-box">
            <Search size={16} />
            <input
              type="text"
              className="input"
              aria-label="Search startups"
              placeholder="Search by company, founder, skill (e.g. React, Python), or domain..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            className="select"
            style={{ width: 'auto', minWidth: 155 }}
            aria-label="Filter by industry"
            value={industry}
            onChange={(e) => setIndustry(e.target.value)}
          >
            {industries.map((ind) => (
              <option key={ind} value={ind}>
                Industry: {ind}
              </option>
            ))}
          </select>

          <select
            className="select"
            style={{ width: 'auto', minWidth: 155 }}
            aria-label="Filter by location"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
          >
            {locations.map((loc) => (
              <option key={loc} value={loc}>
                Location: {loc}
              </option>
            ))}
          </select>

          <select
            className="select"
            style={{ width: 'auto', minWidth: 165 }}
            aria-label="Sort startups"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="match">Sort: Match Score</option>
            <option value="name">Sort: Company (A–Z)</option>
            <option value="industry">Sort: Industry</option>
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <h3>No matching startups found</h3>
          <p>Try clearing your search query or switching industry/location filters.</p>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              setSearch('');
              setIndustry('All');
              setLocation('All');
            }}
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid-2">
          {filtered.map(({ startup, match }) => (
            <article
              key={startup.id}
              className="card"
              style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  gap: '0.75rem',
                }}
              >
                <div>
                  <h3 style={{ margin: 0, fontSize: '1.1rem' }}>
                    <Link to={`/startups/${startup.id}`} style={{ color: 'var(--ink-900)' }}>
                      {startup.name}
                    </Link>
                  </h3>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.45rem',
                      marginTop: '0.35rem',
                      flexWrap: 'wrap',
                    }}
                  >
                    <span className="badge badge-blue">{startup.industry}</span>
                    <span className="badge badge-slate">
                      <MapPin size={12} /> {startup.location}
                    </span>
                  </div>
                </div>

                {hasProfileContent && (
                  <span
                    className={`score-pill ${
                      match.score >= 65
                        ? 'score-high'
                        : match.score >= 40
                          ? 'score-mid'
                          : 'score-low'
                    }`}
                    title="Explainable match score"
                  >
                    {match.score}% match
                  </span>
                )}
              </div>

              <p style={{ margin: 0, fontSize: '0.89rem', color: 'var(--ink-600)' }}>
                {startup.description}
              </p>

              <div style={{ fontSize: '0.84rem', color: 'var(--ink-800)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <User size={14} color="#64748b" />
                  <span>
                    <strong>Founder:</strong> {startup.founderName} ({startup.founderRole})
                  </span>
                </div>
              </div>

              <div className="tag-list">
                {(startup.skillsRequired || []).slice(0, 5).map((skill) => (
                  <span key={skill} className="tag">
                    {skill}
                  </span>
                ))}
              </div>

              <div
                style={{
                  marginTop: 'auto',
                  paddingTop: '0.75rem',
                  borderTop: '1px solid var(--line-100)',
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '0.6rem',
                }}
              >
                <div style={{ display: 'flex', gap: '0.85rem', fontSize: '0.81rem' }}>
                  <a href={startup.website} target="_blank" rel="noreferrer">
                    Website <ExternalLink size={12} style={{ verticalAlign: 'middle' }} />
                  </a>
                  {startup.careersPage && (
                    <a href={startup.careersPage} target="_blank" rel="noreferrer">
                      <Briefcase size={12} style={{ verticalAlign: 'middle' }} /> Careers
                    </a>
                  )}
                </div>

                <div style={{ display: 'flex', gap: '0.45rem' }}>
                  <Link to={`/startups/${startup.id}`} className="btn btn-secondary btn-sm">
                    Inspect Details
                  </Link>
                  <Link to={`/emails?startup=${startup.id}`} className="btn btn-primary btn-sm">
                    <Mail size={13} /> Draft Email
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
