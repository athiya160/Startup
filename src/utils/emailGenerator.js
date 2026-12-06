/**
 * Hallucination-free cold email draft generator.
 * Strictly uses verified startup/founder fields and user-provided profile fields.
 * Never fabricates relationships, alma maters, achievements, or founder emails.
 * Inserts neutral, honest sentences whenever profile or company facts are missing.
 */

import { scoreStartupMatch } from './matching.js';

function cleanFirstName(fullName) {
  const trimmed = String(fullName || '').trim();
  if (!trimmed) return '';
  const parts = trimmed.split(/\s+/);
  // Keep title if Dr.
  if (parts[0].toLowerCase() === 'dr.' && parts.length > 1) {
    return `${parts[0]} ${parts[1]}`;
  }
  return parts[0];
}

function stripTrailingPeriod(text) {
  return String(text || '').trim().replace(/[.]+$/, '');
}

function buildVerifiedProofLine(profile, match) {
  const parts = [];
  if (profile.internshipExperience && profile.internshipExperience.trim()) {
    const cleanIntern = stripTrailingPeriod(profile.internshipExperience);
    parts.push(`During my internship experience (${cleanIntern}), I worked hands-on in engineering environments.`);
  }
  if (profile.projects && profile.projects.trim()) {
    const cleanProjects = stripTrailingPeriod(profile.projects);
    parts.push(`On the project side: ${cleanProjects}.`);
  }
  if (parts.length > 0) {
    return parts.join(' ');
  }
  if (match.matchingSkills.length > 0) {
    return `I have been building practical experience with ${match.matchingSkills.slice(0, 4).join(', ')} and would welcome the chance to contribute to your engineering team.`;
  }
  return `I am eager to learn from your engineering team and contribute to early-career software projects where I can add value.`;
}

export function generateColdEmailDraft(profile = {}, startup = {}, options = {}) {
  const tone = options.tone === 'domain' ? 'domain' : 'concise';
  const match = scoreStartupMatch(profile, startup);

  const founderFull = startup.founderName && startup.founderName !== 'Not publicly verified'
    ? startup.founderName
    : '';
  const founderGreetingName = cleanFirstName(founderFull);
  const greeting = founderGreetingName ? `Hi ${founderGreetingName},` : `Hello ${startup.name || 'Team'} team,`;

  const candidateName = profile.fullName?.trim() || '[Your Name]';
  const targetRole =
    match.matchingRoles[0] ||
    profile.preferredRoles?.[0] ||
    startup.targetRoles?.[0] ||
    'an early-career engineering role';

  const educationFragment = profile.education?.trim()
    ? profile.graduationYear?.trim()
      ? `${profile.education.trim()} (Class of ${profile.graduationYear.trim()})`
      : profile.education.trim()
    : 'an early-career technology candidate';

  const subject =
    tone === 'domain'
      ? `${targetRole} interest — ${startup.name || 'Startup'} (${startup.industry || 'Tech'})`
      : `Application inquiry: ${targetRole} at ${startup.name || 'your team'}`;

  const introLine = profile.shortIntro?.trim()
    ? `I am ${candidateName}, ${educationFragment}. ${profile.shortIntro.trim()}`
    : `I am ${candidateName}, ${educationFragment} interested in ${targetRole} opportunities.`;

  let relevanceLine = '';
  if (match.matchingSkills.length > 0 && startup.industry) {
    relevanceLine = `I have been following ${startup.name}'s work in ${startup.industry} and noticed strong overlap with my experience in ${match.matchingSkills.slice(0, 4).join(', ')}.`;
  } else if (startup.description) {
    relevanceLine = `I have been following ${startup.name}'s work (${startup.description.charAt(0).toLowerCase() + startup.description.slice(1)}) and am interested in contributing to your ${startup.industry || 'technology'} team.`;
  } else {
    relevanceLine = `I am writing to express my interest in early-career technology opportunities at ${startup.name || 'your company'}.`;
  }

  const proofLine = buildVerifiedProofLine(profile, match);

  const closingLine = startup.careersPage
    ? `I would be grateful for a brief chat or guidance on applying for ${targetRole} roles (I also noted your careers portal at ${startup.careersPage}).`
    : `I would be grateful for a brief chat or guidance on any upcoming ${targetRole} openings on your team.`;

  const bodyLines = [
    greeting,
    '',
    introLine,
    '',
    relevanceLine,
    '',
    proofLine,
    '',
    closingLine,
    '',
    'Thank you for your time,',
    candidateName,
  ];

  const verifiedFactsUsed = [
    startup.name ? `Company: ${startup.name}` : null,
    startup.industry ? `Industry: ${startup.industry}` : null,
    founderFull ? `Founder: ${founderFull} (${startup.founderRole || 'Founder'})` : null,
    match.matchingSkills.length > 0
      ? `Matched skills: ${match.matchingSkills.join(', ')}`
      : 'No overlapping skills listed yet (neutral sentence used)',
  ].filter(Boolean);

  return {
    startupId: startup.id,
    startupName: startup.name || '',
    founderName: founderFull || 'Not publicly verified',
    founderRole: startup.founderRole || '',
    subject,
    body: bodyLines.join('\n'),
    tone,
    requiresHumanReview: true,
    verifiedFactsUsed,
    matchScore: match.score,
  };
}
