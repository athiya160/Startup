/**
 * Explainable, deterministic JavaScript matching & ranking engine.
 * Never pretends to be an AI model. Computes transparent scores out of 100
 * across five documented dimensions:
 *   1. Skills Overlap (0–45 pts)
 *   2. Role Alignment (0–20 pts)
 *   3. Domain & Interest Alignment (0–15 pts)
 *   4. Experience & Project Relevance (0–15 pts)
 *   5. Location Preference Match (0–5 pts)
 */

const SKILL_ALIASES = {
  js: 'javascript',
  ts: 'typescript',
  reactjs: 'react',
  nodejs: 'node.js',
  postgres: 'postgresql',
  rest: 'rest apis',
  ml: 'machine learning',
  ai: 'generative ai',
  k8s: 'kubernetes',
  golang: 'go',
};

export function normalizeToken(value) {
  const cleaned = String(value || '')
    .trim()
    .toLowerCase();
  return SKILL_ALIASES[cleaned] || cleaned;
}

function toNormalizedList(values) {
  if (!Array.isArray(values)) return [];
  return Array.from(new Set(values.map(normalizeToken).filter(Boolean)));
}

function findTokenMatches(sourceTokens, targetOriginalList) {
  const matched = [];
  const missing = [];
  for (const rawTarget of targetOriginalList || []) {
    const normTarget = normalizeToken(rawTarget);
    const hit = sourceTokens.some(
      (src) => src === normTarget || src.includes(normTarget) || normTarget.includes(src)
    );
    if (hit) {
      matched.push(rawTarget);
    } else {
      missing.push(rawTarget);
    }
  }
  return { matched, missing };
}

function extractExperienceEvidence(profile, startup) {
  const experienceText = [
    profile.workExperience,
    profile.internshipExperience,
    profile.projects,
    profile.shortIntro,
    profile.cvText,
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  if (!experienceText.trim()) {
    return {
      score: 0,
      relevantSnippets: [],
      matchedKeywords: [],
    };
  }

  const candidateKeywords = [
    ...(startup.skillsRequired || []),
    ...(startup.focusAreas || []),
    startup.industry,
  ].filter(Boolean);

  const matchedKeywords = [];
  for (const kw of candidateKeywords) {
    const norm = normalizeToken(kw);
    if (norm && experienceText.includes(norm) && !matchedKeywords.includes(kw)) {
      matchedKeywords.push(kw);
    }
  }

  const relevantSnippets = [];
  if (profile.internshipExperience && matchedKeywords.some((k) => profile.internshipExperience.toLowerCase().includes(normalizeToken(k)))) {
    relevantSnippets.push(`Internship experience mentions ${matchedKeywords.filter((k) => profile.internshipExperience.toLowerCase().includes(normalizeToken(k))).slice(0, 3).join(', ')}`);
  }
  if (profile.projects && matchedKeywords.some((k) => profile.projects.toLowerCase().includes(normalizeToken(k)))) {
    relevantSnippets.push(`Projects demonstrate ${matchedKeywords.filter((k) => profile.projects.toLowerCase().includes(normalizeToken(k))).slice(0, 3).join(', ')}`);
  }
  if (profile.workExperience && matchedKeywords.some((k) => profile.workExperience.toLowerCase().includes(normalizeToken(k)))) {
    relevantSnippets.push(`Work background aligns with ${matchedKeywords.filter((k) => profile.workExperience.toLowerCase().includes(normalizeToken(k))).slice(0, 3).join(', ')}`);
  }

  const score = Math.min(15, matchedKeywords.length * 4 + (relevantSnippets.length > 0 ? 3 : 0));
  return {
    score,
    relevantSnippets,
    matchedKeywords,
  };
}

export function getScoreTier(score) {
  if (score >= 70) return 'Strong Match';
  if (score >= 45) return 'Good Match';
  if (score >= 25) return 'Moderate Match';
  return 'Exploratory Match';
}

export function scoreStartupMatch(profile = {}, startup = {}) {
  const userSkills = toNormalizedList(profile.skills);
  const userRoles = toNormalizedList(profile.preferredRoles);
  const userInterests = toNormalizedList(profile.interests);
  const userLocations = toNormalizedList(profile.preferredLocations);

  const requiredSkills = startup.skillsRequired || [];
  const targetRoles = startup.targetRoles || [];
  const domainTags = [startup.industry, ...(startup.focusAreas || [])].filter(Boolean);

  // 1. Skills Overlap (0–45)
  const { matched: matchingSkills, missing: missingSkills } = findTokenMatches(
    userSkills,
    requiredSkills
  );
  const skillScore =
    requiredSkills.length > 0 && userSkills.length > 0
      ? Math.round((matchingSkills.length / requiredSkills.length) * 45)
      : 0;

  // 2. Role Alignment (0–20)
  const { matched: matchingRoles } = findTokenMatches(userRoles, targetRoles);
  let roleScore = 0;
  if (userRoles.length > 0) {
    if (matchingRoles.length > 0) {
      roleScore = 20;
    } else {
      // Partial keyword overlap (e.g., "Intern" or "Engineer" or "Frontend")
      const userRoleWords = userRoles.flatMap((r) => r.split(/\s+/)).filter((w) => w.length > 3);
      const targetRoleWords = targetRoles
        .map((r) => r.toLowerCase())
        .flatMap((r) => r.split(/\s+/))
        .filter((w) => w.length > 3);
      const partialOverlap = userRoleWords.some((w) => targetRoleWords.includes(w));
      roleScore = partialOverlap ? 10 : 0;
    }
  }

  // 3. Domain & Interest Alignment (0–15)
  const { matched: matchingInterests } = findTokenMatches(userInterests, domainTags);
  const interestScore =
    userInterests.length > 0
      ? Math.min(15, matchingInterests.length * 8)
      : 0;

  // 4. Experience & Project Relevance (0–15)
  const experienceEvidence = extractExperienceEvidence(profile, startup);
  const experienceScore = experienceEvidence.score;

  // 5. Location Preference Match (0–5)
  const startupLocation = normalizeToken(startup.location);
  const locationMatched =
    userLocations.length > 0 &&
    (userLocations.includes(startupLocation) ||
      userLocations.includes('remote') ||
      userLocations.includes('any'));
  const locationScore = locationMatched ? 5 : 0;

  const totalScore = Math.min(
    100,
    skillScore + roleScore + interestScore + experienceScore + locationScore
  );

  // Build honest, factual recommendation reasons
  const reasons = [];
  if (matchingSkills.length > 0) {
    reasons.push(`Matches ${matchingSkills.length}/${requiredSkills.length} listed stack skills (${matchingSkills.join(', ')})`);
  }
  if (matchingRoles.length > 0) {
    reasons.push(`Aligns with your preferred role (${matchingRoles[0]})`);
  }
  if (matchingInterests.length > 0) {
    reasons.push(`Matches your domain interest in ${matchingInterests.join(', ')}`);
  }
  if (experienceEvidence.relevantSnippets.length > 0) {
    reasons.push(experienceEvidence.relevantSnippets[0]);
  }
  if (locationMatched && startup.location) {
    reasons.push(`Located in ${startup.location} (matches your location preference)`);
  }

  const weakMatches = [];
  if (userSkills.length === 0) {
    weakMatches.push('Add skills to your profile to calculate technical stack overlap');
  } else if (missingSkills.length > 0) {
    weakMatches.push(`Missing or unlisted stack skills: ${missingSkills.slice(0, 4).join(', ')}`);
  }
  if (userRoles.length > 0 && matchingRoles.length === 0) {
    weakMatches.push(`Preferred roles do not directly match listed target roles (${targetRoles.slice(0, 2).join(', ')})`);
  }
  if (userInterests.length > 0 && matchingInterests.length === 0) {
    weakMatches.push(`No direct overlap between your interests and ${startup.industry}`);
  }
  if (userLocations.length > 0 && !locationMatched) {
    weakMatches.push(`Headquartered in ${startup.location}, outside your preferred locations`);
  }

  const summaryReason =
    reasons.length > 0
      ? reasons.join('. ') + '.'
      : 'Add skills, roles, or interests to your profile to generate a tailored match explanation.';

  return {
    startupId: startup.id,
    startupName: startup.name,
    score: totalScore,
    tier: getScoreTier(totalScore),
    breakdown: {
      skills: skillScore,
      roles: roleScore,
      interests: interestScore,
      experience: experienceScore,
      location: locationScore,
    },
    matchingSkills,
    missingSkills,
    matchingRoles,
    matchingInterests,
    relevantExperience: experienceEvidence.relevantSnippets,
    reasons,
    weakMatches,
    summaryReason,
  };
}

export function rankStartupsForProfile(profile = {}, startups = []) {
  return startups
    .map((startup) => ({
      startup,
      match: scoreStartupMatch(profile, startup),
    }))
    .sort((a, b) => {
      if (b.match.score !== a.match.score) {
        return b.match.score - a.match.score;
      }
      return (a.startup.name || '').localeCompare(b.startup.name || '');
    });
}
