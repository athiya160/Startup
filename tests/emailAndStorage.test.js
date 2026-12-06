import { describe, expect, it, beforeEach } from 'vitest';
import { generateColdEmailDraft } from '../src/utils/emailGenerator.js';
import {
  OUTREACH_STATUSES,
  loadDrafts,
  loadOutreach,
  loadProfile,
  saveDraft,
  saveProfile,
  updateOutreachStatus,
  upsertOutreachRecord,
} from '../src/utils/storage.js';
import startups from '../src/data/startups.json';

function createMemoryStorage() {
  const store = new Map();
  return {
    getItem: (key) => (store.has(key) ? store.get(key) : null),
    setItem: (key, val) => store.set(key, String(val)),
    removeItem: (key) => store.delete(key),
    clear: () => store.clear(),
  };
}

describe('Email Personalization & LocalStorage Persistence', () => {
  let memoryStorage;

  beforeEach(() => {
    memoryStorage = createMemoryStorage();
  });

  it('personalizes cold email draft using verified startup, founder, and matching skills', () => {
    const hasura = startups.find((s) => s.id === 'hasura');
    const profile = {
      fullName: 'Priya Nair',
      education: 'B.Tech CS, VIT Vellore',
      graduationYear: '2026',
      skills: ['GraphQL', 'PostgreSQL', 'TypeScript'],
      preferredRoles: ['Backend Engineer'],
      projects: 'Built a schema-driven API gateway',
      shortIntro: 'I enjoy building database developer tools.',
    };

    const draft = generateColdEmailDraft(profile, hasura);

    expect(draft.requiresHumanReview).toBe(true);
    expect(draft.subject).toContain('Hasura');
    expect(draft.body).toContain('Hi Tanmai,');
    expect(draft.body).toContain('Priya Nair');
    expect(draft.body).toContain('GraphQL');
    expect(draft.body).toContain('https://hasura.io/careers');
  });

  it('uses neutral fallback sentences when profile details are missing without fabricating facts', () => {
    const sarvam = startups.find((s) => s.id === 'sarvam-ai');
    const draft = generateColdEmailDraft({}, sarvam);

    expect(draft.requiresHumanReview).toBe(true);
    expect(draft.body).toContain('Hi Dr. Vivek,');
    expect(draft.body).toContain('[Your Name]');
    expect(draft.body).toContain('early-career technology candidate');
    expect(draft.body).not.toContain('undefined');
    expect(draft.verifiedFactsUsed).toContain(
      'No overlapping skills listed yet (neutral sentence used)'
    );
  });

  it('saves and loads candidate profile from storage', () => {
    const saved = saveProfile(
      {
        fullName: 'Rohan Verma',
        skills: ['React', 'Node.js', 'React'],
        interests: 'Fintech, SaaS',
      },
      memoryStorage
    );

    expect(saved.skills).toEqual(['React', 'Node.js']);
    const loaded = loadProfile(memoryStorage);
    expect(loaded.fullName).toBe('Rohan Verma');
    expect(loaded.interests).toEqual(['Fintech', 'SaaS']);
  });

  it('saves, updates, and loads email drafts from storage', () => {
    const { draft } = saveDraft(
      {
        startupId: 'razorpay',
        startupName: 'Razorpay',
        founderName: 'Harshil Mathur',
        subject: 'SDE Intern inquiry',
        body: 'Hi Harshil, ...',
      },
      memoryStorage
    );

    const loaded = loadDrafts(memoryStorage);
    expect(loaded).toHaveLength(1);
    expect(loaded[0].id).toBe(draft.id);
    expect(loaded[0].requiresHumanReview).toBe(true);

    saveDraft(
      {
        ...draft,
        subject: 'Updated SDE Intern inquiry',
      },
      memoryStorage
    );

    const updated = loadDrafts(memoryStorage);
    expect(updated).toHaveLength(1);
    expect(updated[0].subject).toBe('Updated SDE Intern inquiry');
  });

  it('creates and updates outreach tracker statuses and notes', () => {
    const { record } = upsertOutreachRecord(
      {
        startupId: 'signoz',
        startupName: 'SigNoz',
        founderName: 'Pranay Prateek',
        status: 'Draft',
        notes: 'Check OpenTelemetry Go issues',
      },
      memoryStorage
    );

    expect(loadOutreach(memoryStorage)).toHaveLength(1);

    for (const status of OUTREACH_STATUSES) {
      updateOutreachStatus(record.id, status, memoryStorage);
      const current = loadOutreach(memoryStorage)[0];
      expect(current.status).toBe(status);
    }

    expect(() => updateOutreachStatus(record.id, 'InvalidStatus', memoryStorage)).toThrow();
  });
});
