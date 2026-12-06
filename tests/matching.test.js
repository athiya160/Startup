import { describe, expect, it } from 'vitest';
import {
  getScoreTier,
  rankStartupsForProfile,
  scoreStartupMatch,
} from '../src/utils/matching.js';
import startups from '../src/data/startups.json';

describe('Explainable Matching & Ranking Engine', () => {
  const sampleProfile = {
    fullName: 'Aarav Sharma',
    skills: ['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'GraphQL'],
    preferredRoles: ['Full-Stack Engineer', 'Backend Engineer'],
    interests: ['Developer Tools', 'Open Source'],
    preferredLocations: ['Bengaluru'],
    internshipExperience: 'Built GraphQL APIs and React dashboards.',
    projects: 'PostgreSQL developer tooling project.',
  };

  it('computes high match scores with transparent dimension breakdowns', () => {
    const hasura = startups.find((s) => s.id === 'hasura');
    const result = scoreStartupMatch(sampleProfile, hasura);

    expect(result.score).toBeGreaterThanOrEqual(70);
    expect(result.tier).toBe('Strong Match');
    expect(result.matchingSkills).toEqual(
      expect.arrayContaining(['GraphQL', 'PostgreSQL', 'TypeScript', 'React'])
    );
    expect(result.breakdown.skills).toBeGreaterThan(0);
    expect(result.breakdown.roles).toBe(20);
    expect(result.breakdown.interests).toBeGreaterThan(0);
    expect(result.breakdown.experience).toBeGreaterThan(0);
    expect(result.breakdown.location).toBe(5);
    expect(result.reasons.length).toBeGreaterThan(0);
  });

  it('handles missing profile data gracefully with 0 score and guidance', () => {
    const razorpay = startups.find((s) => s.id === 'razorpay');
    const result = scoreStartupMatch({}, razorpay);

    expect(result.score).toBe(0);
    expect(result.tier).toBe('Exploratory Match');
    expect(result.matchingSkills).toEqual([]);
    expect(result.missingSkills).toEqual(razorpay.skillsRequired);
    expect(result.weakMatches.length).toBeGreaterThan(0);
    expect(result.summaryReason).toContain('Add skills');
  });

  it('handles empty skill lists without NaN or crashes while still scoring role/location', () => {
    const razorpay = startups.find((s) => s.id === 'razorpay');
    const result = scoreStartupMatch(
      {
        skills: [],
        preferredRoles: ['Backend Engineer'],
        interests: ['Fintech'],
        preferredLocations: ['Bengaluru'],
      },
      razorpay
    );

    expect(Number.isNaN(result.score)).toBe(false);
    expect(result.breakdown.skills).toBe(0);
    expect(result.breakdown.roles).toBe(20);
    expect(result.breakdown.interests).toBe(15);
    expect(result.breakdown.location).toBe(5);
    expect(result.score).toBe(40);
  });

  it('ranks higher-matching startups ahead of lower-matching startups and breaks ties alphabetically', () => {
    const ranked = rankStartupsForProfile(sampleProfile, startups);

    expect(ranked).toHaveLength(startups.length);
    for (let i = 1; i < ranked.length; i += 1) {
      const prev = ranked[i - 1];
      const curr = ranked[i];
      if (prev.match.score === curr.match.score) {
        expect(prev.startup.name.localeCompare(curr.startup.name)).toBeLessThanOrEqual(0);
      } else {
        expect(prev.match.score).toBeGreaterThan(curr.match.score);
      }
    }

    // Developer Tools startups matching React/TS/GraphQL/PostgreSQL should rank near the top
    const topFiveIds = ranked.slice(0, 5).map((r) => r.startup.id);
    expect(topFiveIds).toContain('hasura');
  });

  it('assigns expected score tiers', () => {
    expect(getScoreTier(75)).toBe('Strong Match');
    expect(getScoreTier(50)).toBe('Good Match');
    expect(getScoreTier(30)).toBe('Moderate Match');
    expect(getScoreTier(10)).toBe('Exploratory Match');
  });
});
