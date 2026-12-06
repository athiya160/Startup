/**
 * Safe localStorage persistence layer for Startup Connect.
 * Stores user profile, saved founder IDs, email drafts, outreach records, and recent activity.
 */

export const STORAGE_KEYS = {
  PROFILE: 'startup_connect_profile_v1',
  SAVED_FOUNDERS: 'startup_connect_saved_founders_v1',
  DRAFTS: 'startup_connect_drafts_v1',
  OUTREACH: 'startup_connect_outreach_v1',
  ACTIVITY: 'startup_connect_activity_v1',
};

export const OUTREACH_STATUSES = [
  'Draft',
  'Ready to review',
  'Test sent',
  'Replied',
  'Follow-up needed',
  'Archived',
];

export const DEFAULT_PROFILE = {
  fullName: '',
  education: '',
  graduationYear: '',
  skills: [],
  workExperience: '',
  internshipExperience: '',
  projects: '',
  interests: [],
  preferredRoles: [],
  preferredLocations: [],
  shortIntro: '',
  cvText: '',
  updatedAt: '',
};

export const SAMPLE_PROFILE = {
  fullName: 'Aarav Sharma',
  education: 'B.Tech in Computer Science & Engineering, NIT Bengaluru',
  graduationYear: '2026',
  skills: ['React', 'JavaScript', 'TypeScript', 'Node.js', 'Python', 'PostgreSQL', 'REST APIs', 'Git'],
  workExperience: 'Open-source contributor to developer tooling and campus placement portal maintainer.',
  internshipExperience: 'Software Engineering Intern at a B2B SaaS startup (built React dashboards and Node.js APIs).',
  projects: 'Built a real-time API latency monitor with Node.js, PostgreSQL, and React; created a GraphQL query explorer.',
  interests: ['Developer Tools', 'Fintech', 'B2B SaaS', 'Open Source', 'APIs'],
  preferredRoles: ['Software Engineer', 'Full-Stack Engineer', 'Frontend Engineer', 'SDE Intern'],
  preferredLocations: ['Bengaluru', 'Remote'],
  shortIntro: 'Final-year CS undergraduate focused on full-stack web engineering, clean API design, and developer productivity tools.',
  cvText: 'Aarav Sharma | B.Tech CSE (2026) | Skills: React, JavaScript, TypeScript, Node.js, Python, PostgreSQL, REST APIs | Internship: Software Engineering Intern building React dashboards and Express endpoints | Projects: API Latency Monitor, GraphQL Explorer',
  updatedAt: '2026-12-06T10:00:00.000Z',
};

function getStorage(storageObj) {
  if (storageObj) return storageObj;
  if (typeof window !== 'undefined' && window.localStorage) {
    return window.localStorage;
  }
  return null;
}

function readJson(key, fallback, storageObj) {
  const store = getStorage(storageObj);
  if (!store) return fallback;
  try {
    const raw = store.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeJson(key, value, storageObj) {
  const store = getStorage(storageObj);
  if (!store) return false;
  try {
    store.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function normalizeStringList(input) {
  if (Array.isArray(input)) {
    return Array.from(
      new Set(
        input
          .map((item) => String(item || '').trim())
          .filter(Boolean)
      )
    );
  }
  if (typeof input === 'string') {
    return Array.from(
      new Set(
        input
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean)
      )
    );
  }
  return [];
}

export function loadProfile(storageObj) {
  const saved = readJson(STORAGE_KEYS.PROFILE, null, storageObj);
  if (!saved || typeof saved !== 'object') {
    return { ...DEFAULT_PROFILE };
  }
  return {
    ...DEFAULT_PROFILE,
    ...saved,
    skills: normalizeStringList(saved.skills),
    interests: normalizeStringList(saved.interests),
    preferredRoles: normalizeStringList(saved.preferredRoles),
    preferredLocations: normalizeStringList(saved.preferredLocations),
  };
}

export function saveProfile(profile, storageObj) {
  const normalized = {
    ...DEFAULT_PROFILE,
    ...profile,
    skills: normalizeStringList(profile?.skills),
    interests: normalizeStringList(profile?.interests),
    preferredRoles: normalizeStringList(profile?.preferredRoles),
    preferredLocations: normalizeStringList(profile?.preferredLocations),
    updatedAt: new Date().toISOString(),
  };
  writeJson(STORAGE_KEYS.PROFILE, normalized, storageObj);
  return normalized;
}

export function loadSavedFounders(storageObj) {
  const list = readJson(STORAGE_KEYS.SAVED_FOUNDERS, [], storageObj);
  return Array.isArray(list) ? list : [];
}

export function toggleSavedFounder(startupId, storageObj) {
  const current = loadSavedFounders(storageObj);
  const exists = current.includes(startupId);
  const next = exists ? current.filter((id) => id !== startupId) : [...current, startupId];
  writeJson(STORAGE_KEYS.SAVED_FOUNDERS, next, storageObj);
  return { savedFounders: next, added: !exists };
}

export function loadDrafts(storageObj) {
  const list = readJson(STORAGE_KEYS.DRAFTS, [], storageObj);
  return Array.isArray(list) ? list : [];
}

export function saveDraft(draft, storageObj) {
  const drafts = loadDrafts(storageObj);
  const now = new Date().toISOString();
  const id = draft.id || `draft-${draft.startupId}-${Date.now()}`;
  const record = {
    id,
    startupId: draft.startupId,
    startupName: draft.startupName || '',
    founderName: draft.founderName || '',
    founderRole: draft.founderRole || '',
    subject: draft.subject || '',
    body: draft.body || '',
    tone: draft.tone || 'concise',
    requiresHumanReview: true,
    createdAt: draft.createdAt || now,
    updatedAt: now,
  };

  const existingIndex = drafts.findIndex((item) => item.id === id);
  const next =
    existingIndex >= 0
      ? drafts.map((item, idx) => (idx === existingIndex ? record : item))
      : [record, ...drafts];

  writeJson(STORAGE_KEYS.DRAFTS, next, storageObj);
  return { draft: record, drafts: next };
}

export function deleteDraft(draftId, storageObj) {
  const drafts = loadDrafts(storageObj);
  const next = drafts.filter((item) => item.id !== draftId);
  writeJson(STORAGE_KEYS.DRAFTS, next, storageObj);
  return next;
}

export function loadOutreach(storageObj) {
  const list = readJson(STORAGE_KEYS.OUTREACH, [], storageObj);
  return Array.isArray(list) ? list : [];
}

export function upsertOutreachRecord(recordInput, storageObj) {
  const records = loadOutreach(storageObj);
  const now = new Date().toISOString();
  const today = now.slice(0, 10);
  const status = OUTREACH_STATUSES.includes(recordInput.status)
    ? recordInput.status
    : 'Draft';

  const existingIndex = records.findIndex(
    (item) =>
      (recordInput.id && item.id === recordInput.id) ||
      (recordInput.startupId && item.startupId === recordInput.startupId)
  );

  const existing = existingIndex >= 0 ? records[existingIndex] : null;
  const record = {
    id: existing?.id || recordInput.id || `outreach-${recordInput.startupId}-${Date.now()}`,
    startupId: recordInput.startupId,
    startupName: recordInput.startupName || existing?.startupName || '',
    founderName: recordInput.founderName || existing?.founderName || '',
    draftId: recordInput.draftId ?? existing?.draftId ?? null,
    subject: recordInput.subject ?? existing?.subject ?? '',
    status,
    notes: recordInput.notes ?? existing?.notes ?? '',
    lastContactDate: recordInput.lastContactDate ?? existing?.lastContactDate ?? today,
    followUpDate: recordInput.followUpDate ?? existing?.followUpDate ?? '',
    createdAt: existing?.createdAt || now,
    updatedAt: now,
  };

  const next =
    existingIndex >= 0
      ? records.map((item, idx) => (idx === existingIndex ? record : item))
      : [record, ...records];

  writeJson(STORAGE_KEYS.OUTREACH, next, storageObj);
  return { record, records: next };
}

export function updateOutreachStatus(recordId, status, storageObj) {
  if (!OUTREACH_STATUSES.includes(status)) {
    throw new Error(`Invalid outreach status: ${status}`);
  }
  const records = loadOutreach(storageObj);
  const now = new Date().toISOString();
  const next = records.map((item) =>
    item.id === recordId
      ? {
          ...item,
          status,
          updatedAt: now,
        }
      : item
  );
  writeJson(STORAGE_KEYS.OUTREACH, next, storageObj);
  return next;
}

export function deleteOutreachRecord(recordId, storageObj) {
  const records = loadOutreach(storageObj);
  const next = records.filter((item) => item.id !== recordId);
  writeJson(STORAGE_KEYS.OUTREACH, next, storageObj);
  return next;
}

export function loadActivity(storageObj) {
  const list = readJson(STORAGE_KEYS.ACTIVITY, [], storageObj);
  return Array.isArray(list) ? list : [];
}

export function logActivity(type, message, storageObj) {
  const current = loadActivity(storageObj);
  const entry = {
    id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    type,
    message,
    timestamp: new Date().toISOString(),
  };
  const next = [entry, ...current].slice(0, 20);
  writeJson(STORAGE_KEYS.ACTIVITY, next, storageObj);
  return next;
}
