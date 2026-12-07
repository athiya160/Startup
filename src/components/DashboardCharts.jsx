import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

/**
 * Animated horizontal bar chart showing real sector distribution across the 20 startups.
 */
export function SectorDistributionChart({ startups = [] }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const countsMap = startups.reduce((acc, s) => {
    const key = s.industry || 'Other';
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});

  const entries = Object.entries(countsMap).sort((a, b) => b[1] - a[1]);
  const maxVal = entries[0]?.[1] || 1;

  return (
    <div className="chart-bar-list" role="img" aria-label="Startup distribution across 8 industries">
      {entries.map(([industry, count], idx) => {
        const pct = Math.round((count / maxVal) * 100);
        return (
          <div key={industry} className="chart-bar-row">
            <div className="chart-bar-meta">
              <span className="chart-bar-label">{industry}</span>
              <span className="chart-bar-value">
                {count} {count === 1 ? 'startup' : 'startups'}
              </span>
            </div>
            <div className="chart-bar-track">
              <div
                className="chart-bar-fill"
                style={{
                  width: mounted ? `${pct}%` : '0%',
                  transitionDelay: `${idx * 45}ms`,
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

/**
 * Animated vertical/column match comparison chart for top ranked startups.
 */
export function TopMatchesBarChart({ rankedStartups = [], hasProfileContent = true, limit = 6 }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(id);
  }, [rankedStartups]);

  const topItems = rankedStartups.slice(0, limit);

  if (!hasProfileContent) {
    return (
      <div className="chart-empty-box">
        <p style={{ margin: '0 0 0.65rem', fontSize: '0.86rem', color: 'var(--ink-600)' }}>
          Complete your profile or load the sample profile to visualize match scores across top
          Indian startups.
        </p>
        <Link to="/profile" className="btn btn-secondary btn-sm">
          Open My Profile
        </Link>
      </div>
    );
  }

  return (
    <div className="vchart-wrap" role="img" aria-label="Top startup match scores chart">
      <div className="vchart-grid">
        {topItems.map(({ startup, match }, idx) => {
          const heightPct = Math.max(8, match.score);
          const tierClass =
            match.score >= 70
              ? 'vchart-fill-high'
              : match.score >= 45
                ? 'vchart-fill-mid'
                : 'vchart-fill-low';

          return (
            <Link
              key={startup.id}
              to={`/startups/${startup.id}`}
              className="vchart-col"
              title={`${startup.name}: ${match.score}% (${match.tier})`}
            >
              <span className="vchart-val">{match.score}%</span>
              <div className="vchart-track">
                <div
                  className={`vchart-fill ${tierClass}`}
                  style={{
                    height: mounted ? `${heightPct}%` : '0%',
                    transitionDelay: `${idx * 60}ms`,
                  }}
                />
              </div>
              <span className="vchart-name">{startup.name}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
