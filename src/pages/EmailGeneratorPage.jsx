import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Copy,
  Check,
  RefreshCw,
  Save,
  ShieldAlert,
  Trash2,
  ExternalLink,
  MailCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { generateColdEmailDraft } from '../utils/emailGenerator.js';

export default function EmailGeneratorPage() {
  const {
    startups,
    rankedStartups,
    profile,
    drafts,
    saveEmailDraft,
    removeDraft,
    saveOutreach,
    recordCustomActivity,
  } = useApp();

  const [searchParams, setSearchParams] = useSearchParams();
  const initialStartupId =
    searchParams.get('startup') || rankedStartups[0]?.startup.id || startups[0]?.id;

  const [selectedStartupId, setSelectedStartupId] = useState(initialStartupId);
  const [tone, setTone] = useState('concise');
  const [activeDraftId, setActiveDraftId] = useState(null);
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [verifiedFacts, setVerifiedFacts] = useState([]);
  const [copied, setCopied] = useState(false);
  const [banner, setBanner] = useState(null);
  const [selfTestEmail, setSelfTestEmail] = useState('');
  const [selfTestConfirmed, setSelfTestConfirmed] = useState(false);

  const selectedStartup = useMemo(
    () => startups.find((s) => s.id === selectedStartupId) || startups[0],
    [startups, selectedStartupId]
  );

  const startupDomains = useMemo(
    () =>
      startups
        .map((s) => {
          try {
            return new URL(s.website).hostname.replace(/^www\./, '').toLowerCase();
          } catch {
            return '';
          }
        })
        .filter(Boolean),
    [startups]
  );

  const generateFresh = (startupObj, nextTone) => {
    if (!startupObj) return;
    const generated = generateColdEmailDraft(profile, startupObj, { tone: nextTone });
    setSubject(generated.subject);
    setBody(generated.body);
    setVerifiedFacts(generated.verifiedFactsUsed);
    setActiveDraftId(null);
  };

  useEffect(() => {
    const paramId = searchParams.get('startup');
    if (paramId && startups.some((s) => s.id === paramId)) {
      setSelectedStartupId(paramId);
    }
  }, [searchParams, startups]);

  useEffect(() => {
    if (!selectedStartup) return;
    const existing = drafts.find((d) => d.startupId === selectedStartup.id);
    if (existing) {
      setActiveDraftId(existing.id);
      setSubject(existing.subject);
      setBody(existing.body);
      setTone(existing.tone || 'concise');
      const generated = generateColdEmailDraft(profile, selectedStartup, {
        tone: existing.tone || 'concise',
      });
      setVerifiedFacts(generated.verifiedFactsUsed);
    } else {
      generateFresh(selectedStartup, tone);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedStartup?.id]);

  const handleStartupChange = (e) => {
    const id = e.target.value;
    setSelectedStartupId(id);
    setSearchParams({ startup: id });
    setBanner(null);
  };

  const handleRegenerate = (nextTone = tone) => {
    generateFresh(selectedStartup, nextTone);
    setBanner({
      type: 'info',
      text: 'Generated a fresh draft strictly from your saved profile and verified startup facts.',
    });
  };

  const handleCopy = async () => {
    const fullText = `Subject: ${subject}\n\n${body}`;
    try {
      await navigator.clipboard.writeText(fullText);
      setCopied(true);
      recordCustomActivity('draft', `Copied email draft for ${selectedStartup.name}`);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setBanner({
        type: 'warning',
        text: 'Clipboard access was blocked by the browser. Please select and copy the text manually.',
      });
    }
  };

  const handleSaveDraft = () => {
    if (!selectedStartup) return;
    const saved = saveEmailDraft({
      id: activeDraftId,
      startupId: selectedStartup.id,
      startupName: selectedStartup.name,
      founderName: selectedStartup.founderName,
      founderRole: selectedStartup.founderRole,
      subject: subject.trim(),
      body: body.trim(),
      tone,
    });
    setActiveDraftId(saved.id);
    setBanner({
      type: 'success',
      text: `Saved draft for ${selectedStartup.name} to localStorage and synced it to your Outreach Tracker.`,
    });
  };

  const handleSelfTestPreview = (e) => {
    e.preventDefault();
    const email = selfTestEmail.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setBanner({ type: 'error', text: 'Enter a valid personal email address for self-test preview.' });
      return;
    }
    const domain = email.split('@')[1];
    if (startupDomains.some((d) => domain === d || domain.endsWith(`.${d}`))) {
      setBanner({
        type: 'error',
        text: 'Blocked: Startup company domains are prohibited here. Test previews may only target your own personal email address.',
      });
      return;
    }
    if (!selfTestConfirmed) {
      setBanner({
        type: 'warning',
        text: 'Please check the confirmation box verifying this is your own email address.',
      });
      return;
    }

    const saved = saveEmailDraft({
      id: activeDraftId,
      startupId: selectedStartup.id,
      startupName: selectedStartup.name,
      founderName: selectedStartup.founderName,
      founderRole: selectedStartup.founderRole,
      subject: subject.trim(),
      body: body.trim(),
      tone,
    });
    setActiveDraftId(saved.id);
    saveOutreach({
      startupId: selectedStartup.id,
      startupName: selectedStartup.name,
      founderName: selectedStartup.founderName,
      draftId: saved.id,
      subject: saved.subject,
      status: 'Test sent',
      notes: `Opened personal self-test preview for ${email} (no founder contacted).`,
    });

    const mailtoUrl = `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(
      `[SELF-TEST DRAFT] ${subject}`
    )}&body=${encodeURIComponent(body)}`;
    window.open(mailtoUrl, '_blank', 'noopener,noreferrer');

    setBanner({
      type: 'success',
      text: `Opened your local mail client addressed ONLY to ${email} and marked outreach status as "Test sent".`,
    });
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Personalized Email Generator</h1>
          <p>
            Compose grounded, concise cold-email drafts using verified startup and candidate facts.
          </p>
        </div>
        <Link to="/tracker" className="btn btn-secondary">
          View Outreach Tracker ({drafts.length} drafts)
        </Link>
      </div>

      <div className="banner banner-warning">
        <ShieldAlert size={18} style={{ flexShrink: 0, marginTop: 2 }} />
        <div>
          <strong>Draft Only — Requires Human Review:</strong> Startup Connect does not send
          emails to real founders. Review every line carefully, verify recipients via official
          channels, and copy the draft into your email client when ready.
        </div>
      </div>

      {banner && (
        <div className={`banner banner-${banner.type}`} role="status">
          <span>{banner.text}</span>
        </div>
      )}

      <div className="grid-2" style={{ alignItems: 'start', marginBottom: '1.25rem' }}>
        {/* Left: Target & Verification Panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <section className="card">
            <h3 className="card-title">1. Select Target Startup</h3>
            <div className="form-field" style={{ marginBottom: '0.85rem' }}>
              <label htmlFor="startupSelect">Target Startup</label>
              <select
                id="startupSelect"
                className="select"
                value={selectedStartup?.id || ''}
                onChange={handleStartupChange}
              >
                {rankedStartups.map(({ startup, match }) => (
                  <option key={startup.id} value={startup.id}>
                    {startup.name} ({startup.industry} · Match {match.score}%)
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field" style={{ marginBottom: '0.85rem' }}>
              <label htmlFor="toneSelect">Draft Angle</label>
              <select
                id="toneSelect"
                className="select"
                value={tone}
                onChange={(e) => {
                  const nextTone = e.target.value;
                  setTone(nextTone);
                  handleRegenerate(nextTone);
                }}
              >
                <option value="concise">Concise Engineering Outreach</option>
                <option value="domain">Domain & Product Alignment</option>
              </select>
            </div>

            {selectedStartup && (
              <div
                style={{
                  background: 'var(--slate-50)',
                  border: '1px solid var(--slate-200)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '0.8rem',
                  fontSize: '0.84rem',
                  display: 'grid',
                  gap: '0.35rem',
                }}
              >
                <div>
                  <strong>Founder:</strong> {selectedStartup.founderName} (
                  {selectedStartup.founderRole})
                </div>
                <div>
                  <strong>Public Careers / Company Inbox:</strong>{' '}
                  <code>{selectedStartup.publicContactEmail}</code>
                </div>
                <div>
                  <strong>Founder Direct Email:</strong>{' '}
                  <code>{selectedStartup.founderContactEmail}</code>
                </div>
                <div>
                  <a href={selectedStartup.careersPage} target="_blank" rel="noreferrer">
                    Official Careers Portal <ExternalLink size={12} />
                  </a>
                </div>
              </div>
            )}
          </section>

          <section className="card">
            <h3 className="card-title">Verified Facts Grounding This Draft</h3>
            <ul style={{ margin: 0, paddingLeft: '1.1rem', fontSize: '0.84rem', color: 'var(--navy-800)' }}>
              {verifiedFacts.map((fact) => (
                <li key={fact} style={{ marginBottom: '0.25rem' }}>
                  {fact}
                </li>
              ))}
            </ul>
            <p style={{ margin: '0.65rem 0 0', fontSize: '0.78rem', color: 'var(--slate-500)' }}>
              Missing profile fields automatically fall back to neutral statements rather than
              inventing achievements or relationships.
            </p>
          </section>

          {/* Safe Self-Only Test Preview */}
          <section className="card">
            <h3 className="card-title">Optional Self-Only Test Preview</h3>
            <p style={{ margin: '0 0 0.75rem', fontSize: '0.82rem', color: 'var(--slate-600)' }}>
              No email provider API keys are used. You can preview the draft in your own mail
              client addressed strictly to your own email address.
            </p>
            <form onSubmit={handleSelfTestPreview} style={{ display: 'grid', gap: '0.65rem' }}>
              <input
                type="email"
                className="input"
                aria-label="Your personal email for self-test"
                placeholder="your.name@gmail.com"
                value={selfTestEmail}
                onChange={(e) => setSelfTestEmail(e.target.value)}
              />
              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  fontSize: '0.8rem',
                  color: 'var(--slate-600)',
                  cursor: 'pointer',
                }}
              >
                <input
                  type="checkbox"
                  checked={selfTestConfirmed}
                  onChange={(e) => setSelfTestConfirmed(e.target.checked)}
                />
                I confirm this is my own email address (not a founder inbox)
              </label>
              <button type="submit" className="btn btn-secondary btn-sm">
                <MailCheck size={14} /> Open Self-Test Mailto & Mark Test Sent
              </button>
            </form>
          </section>
        </div>

        {/* Right: Draft Editor */}
        <section className="card">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '0.5rem',
              marginBottom: '0.85rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <h3 className="card-title" style={{ margin: 0 }}>
                2. Review & Edit Draft
              </h3>
              <span className="badge badge-amber">Draft · Human Review Required</span>
            </div>

            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => handleRegenerate(tone)}
            >
              <RefreshCw size={14} /> Regenerate Draft
            </button>
          </div>

          <div className="form-field" style={{ marginBottom: '0.85rem' }}>
            <label htmlFor="emailSubject">Subject Line</label>
            <input
              id="emailSubject"
              type="text"
              className="input"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
            />
          </div>

          <div className="form-field" style={{ marginBottom: '1rem' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '0.5rem',
                flexWrap: 'wrap',
              }}
            >
              <label htmlFor="emailBody">Email Body</label>
              <span className="badge badge-slate">
                {body.trim() ? body.trim().split(/\s+/).length : 0} words · Target 60–140 words
              </span>
            </div>
            <textarea
              id="emailBody"
              className="textarea"
              rows={14}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              style={{ lineHeight: 1.6 }}
            />
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
            <button type="button" className="btn btn-primary" onClick={handleSaveDraft}>
              <Save size={15} /> Save Draft
            </button>
            <button type="button" className="btn btn-navy" onClick={handleCopy}>
              {copied ? <Check size={15} /> : <Copy size={15} />}
              {copied ? 'Copied!' : 'Copy Subject & Body'}
            </button>
          </div>
        </section>
      </div>

      {/* Saved Drafts List */}
      <section className="card">
        <h3 className="card-title">Saved Drafts ({drafts.length})</h3>
        {drafts.length === 0 ? (
          <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--slate-500)' }}>
            No drafts saved yet. Click <strong>Save Draft</strong> above to store a draft locally.
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            {drafts.map((d) => (
              <div
                key={d.id}
                style={{
                  border: '1px solid var(--slate-200)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '0.75rem 0.9rem',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '0.75rem',
                }}
              >
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>
                    {d.startupName} · {d.founderName}
                  </div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--slate-600)' }}>{d.subject}</div>
                  <div style={{ fontSize: '0.74rem', color: 'var(--slate-400)' }}>
                    Updated {new Date(d.updatedAt).toLocaleString()}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '0.45rem' }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => {
                      setSelectedStartupId(d.startupId);
                      setSearchParams({ startup: d.startupId });
                      setActiveDraftId(d.id);
                      setSubject(d.subject);
                      setBody(d.body);
                      setTone(d.tone || 'concise');
                    }}
                  >
                    Load into Editor
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger-outline btn-sm"
                    aria-label={`Delete draft for ${d.startupName}`}
                    onClick={() => removeDraft(d.id)}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
