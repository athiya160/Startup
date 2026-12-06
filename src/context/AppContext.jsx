import React, { createContext, useContext, useMemo, useState } from 'react';
import startupsData from '../data/startups.json';
import {
  DEFAULT_PROFILE,
  SAMPLE_PROFILE,
  deleteDraft,
  deleteOutreachRecord,
  loadActivity,
  loadDrafts,
  loadOutreach,
  loadProfile,
  loadSavedFounders,
  logActivity,
  saveDraft,
  saveProfile,
  toggleSavedFounder,
  updateOutreachStatus,
  upsertOutreachRecord,
} from '../utils/storage.js';
import { rankStartupsForProfile } from '../utils/matching.js';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [profile, setProfile] = useState(() => loadProfile());
  const [savedFounders, setSavedFounders] = useState(() => loadSavedFounders());
  const [drafts, setDrafts] = useState(() => loadDrafts());
  const [outreach, setOutreach] = useState(() => loadOutreach());
  const [activity, setActivity] = useState(() => loadActivity());

  const startups = startupsData;

  const rankedStartups = useMemo(
    () => rankStartupsForProfile(profile, startups),
    [profile, startups]
  );

  const hasProfileContent = Boolean(
    profile.fullName?.trim() ||
      profile.skills.length > 0 ||
      profile.preferredRoles.length > 0 ||
      profile.interests.length > 0 ||
      profile.cvText?.trim()
  );

  const updateProfile = (nextProfile, activityMessage = 'Updated candidate profile') => {
    const saved = saveProfile(nextProfile);
    setProfile(saved);
    setActivity(logActivity('profile', activityMessage));
    return saved;
  };

  const loadDemoProfile = () => {
    const saved = saveProfile(SAMPLE_PROFILE);
    setProfile(saved);
    setActivity(logActivity('profile', `Loaded sample profile (${SAMPLE_PROFILE.fullName})`));
    return saved;
  };

  const resetProfile = () => {
    const saved = saveProfile(DEFAULT_PROFILE);
    setProfile(saved);
    setActivity(logActivity('profile', 'Cleared candidate profile'));
    return saved;
  };

  const toggleFounderSave = (startup) => {
    const { savedFounders: next, added } = toggleSavedFounder(startup.id);
    setSavedFounders(next);
    setActivity(
      logActivity(
        'founder',
        `${added ? 'Saved' : 'Removed'} founder ${startup.founderName} (${startup.name})`
      )
    );
  };

  const saveEmailDraft = (draftInput) => {
    const { draft, drafts: nextDrafts } = saveDraft(draftInput);
    setDrafts(nextDrafts);
    const { records } = upsertOutreachRecord({
      startupId: draft.startupId,
      startupName: draft.startupName,
      founderName: draft.founderName,
      draftId: draft.id,
      subject: draft.subject,
      status: 'Draft',
    });
    setOutreach(records);
    setActivity(logActivity('draft', `Saved email draft for ${draft.startupName}`));
    return draft;
  };

  const removeDraft = (draftId) => {
    const next = deleteDraft(draftId);
    setDrafts(next);
    setActivity(logActivity('draft', 'Deleted an email draft'));
  };

  const saveOutreach = (recordInput) => {
    const { record, records } = upsertOutreachRecord(recordInput);
    setOutreach(records);
    setActivity(
      logActivity('outreach', `Updated outreach for ${record.startupName} (${record.status})`)
    );
    return record;
  };

  const changeOutreachStatus = (recordId, status, startupName) => {
    const next = updateOutreachStatus(recordId, status);
    setOutreach(next);
    setActivity(
      logActivity('outreach', `Marked ${startupName || 'startup'} outreach as "${status}"`)
    );
  };

  const removeOutreach = (recordId, startupName) => {
    const next = deleteOutreachRecord(recordId);
    setOutreach(next);
    setActivity(
      logActivity('outreach', `Removed outreach record for ${startupName || 'startup'}`)
    );
  };

  const recordCustomActivity = (type, message) => {
    setActivity(logActivity(type, message));
  };

  const value = {
    startups,
    rankedStartups,
    profile,
    hasProfileContent,
    savedFounders,
    drafts,
    outreach,
    activity,
    updateProfile,
    loadDemoProfile,
    resetProfile,
    toggleFounderSave,
    saveEmailDraft,
    removeDraft,
    saveOutreach,
    changeOutreachStatus,
    removeOutreach,
    recordCustomActivity,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used within AppProvider');
  }
  return ctx;
}
