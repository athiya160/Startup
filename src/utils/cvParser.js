/**
 * Deterministic client-side CV text parser.
 * Extracts candidate skills, graduation year, education hints, roles, and project/experience lines
 * using transparent keyword and pattern matching (no external AI calls).
 */

const KNOWN_SKILLS = [
  'JavaScript',
  'TypeScript',
  'React',
  'Vue.js',
  'Angular',
  'Node.js',
  'Express',
  'Next.js',
  'Python',
  'Django',
  'FastAPI',
  'Java',
  'Spring Boot',
  'Go',
  'Rust',
  'C++',
  'C#',
  '.NET',
  'PHP',
  'Ruby',
  'Ruby on Rails',
  'Haskell',
  'PureScript',
  'SQL',
  'PostgreSQL',
  'MySQL',
  'MongoDB',
  'ClickHouse',
  'GraphQL',
  'REST APIs',
  'APIs',
  'Docker',
  'Kubernetes',
  'AWS',
  'Azure',
  'Linux',
  'Git',
  'PyTorch',
  'Machine Learning',
  'NLP',
  'LLMs',
  'OpenTelemetry',
  'Kafka',
  'Android',
  'HTML',
  'CSS',
  'Electron',
  'System Design',
  'Automated Testing',
  'Distributed Systems',
  'Cloud Security',
  'Authentication',
];

const KNOWN_ROLES = [
  'Software Engineer',
  'Software Development Engineer',
  'Full-Stack Engineer',
  'Frontend Engineer',
  'Backend Engineer',
  'SDE Intern',
  'AI Engineer',
  'ML Engineer',
  'ML Intern',
  'Product Engineer',
  'DevOps Engineer',
  'QA Automation Engineer',
  'Data Engineer',
  'Data Scientist',
  'Mobile Engineer',
  'Engineering Intern',
];

const KNOWN_INTERESTS = [
  'AI',
  'Generative AI',
  'Fintech',
  'Payments',
  'Developer Tools',
  'Open Source',
  'SaaS',
  'B2B SaaS',
  'EdTech',
  'HealthTech',
  'HRTech',
  'E-commerce',
  'Cloud',
  'Observability',
  'Security',
  'APIs',
];

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function matchVocabulary(text, vocabulary) {
  const lower = text.toLowerCase();
  return vocabulary.filter((term) => {
    const pattern = new RegExp(`(^|[^a-z0-9+])${escapeRegex(term.toLowerCase())}([^a-z0-9+]|$)`, 'i');
    return pattern.test(lower);
  });
}

export function extractProfileFromCvText(cvText) {
  const text = String(cvText || '').trim();
  if (!text) {
    return {
      skills: [],
      graduationYear: '',
      education: '',
      preferredRoles: [],
      interests: [],
      projects: '',
      internshipExperience: '',
      workExperience: '',
    };
  }

  const lines = text
    .split(/\r?\n|\s*\|\s*/)
    .map((l) => l.trim())
    .filter(Boolean);

  const skills = matchVocabulary(text, KNOWN_SKILLS);
  const preferredRoles = matchVocabulary(text, KNOWN_ROLES);
  const interests = matchVocabulary(text, KNOWN_INTERESTS);

  // Extract 4-digit graduation year (2015-2032)
  const yearMatch = text.match(/\b(20(?:1[5-9]|2[0-9]|3[0-2]))\b/);
  const graduationYear = yearMatch ? yearMatch[1] : '';

  // Education line heuristic
  const educationLine =
    lines.find((line) =>
      /\b(b\.?tech|b\.?e\.?|m\.?tech|b\.?sc|m\.?sc|bca|mca|university|institute|college|iit|nit|iiit|bits)\b/i.test(
        line
      )
    ) || '';

  // Internship line heuristic
  const internshipLines = lines.filter((line) => /\bintern(ship)?\b/i.test(line));
  const internshipExperience = internshipLines.slice(0, 2).join(' | ');

  // Project line heuristic
  const projectLines = lines.filter((line) => /\b(project|built|developed|created)\b/i.test(line));
  const projects = projectLines.slice(0, 2).join(' | ');

  // Work experience line heuristic (excluding internship-only lines)
  const workLines = lines.filter(
    (line) =>
      /\b(experience|worked|engineer|developer|contributor)\b/i.test(line) &&
      !/\bintern(ship)?\b/i.test(line)
  );
  const workExperience = workLines.slice(0, 2).join(' | ');

  return {
    skills,
    graduationYear,
    education: educationLine,
    preferredRoles,
    interests,
    projects,
    internshipExperience,
    workExperience,
  };
}
