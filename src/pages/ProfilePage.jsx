import React, { useEffect, useState } from 'react';
import {
  Save,
  Sparkles,
  Upload,
  CheckCircle2,
  AlertCircle,
  Trash2,
  Wand2,
} from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { extractProfileFromCvText } from '../utils/cvParser.js';
import { extractTextFromPdfFile } from '../utils/pdfExtractor.js';
import { normalizeStringList } from '../utils/storage.js';

function toFormState(profile) {
  return {
    fullName: profile.fullName || '',
    education: profile.education || '',
    graduationYear: profile.graduationYear || '',
    skillsText: (profile.skills || []).join(', '),
    workExperience: profile.workExperience || '',
    internshipExperience: profile.internshipExperience || '',
    projects: profile.projects || '',
    interestsText: (profile.interests || []).join(', '),
    preferredRolesText: (profile.preferredRoles || []).join(', '),
    preferredLocationsText: (profile.preferredLocations || []).join(', '),
    shortIntro: profile.shortIntro || '',
    cvText: profile.cvText || '',
  };
}

export default function ProfilePage() {
  const { profile, updateProfile, loadDemoProfile, resetProfile } = useApp();
  const [form, setForm] = useState(() => toFormState(profile));
  const [statusMsg, setStatusMsg] = useState(null);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [extractedPreview, setExtractedPreview] = useState(null);

  useEffect(() => {
    setForm(toFormState(profile));
  }, [profile]);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSave = (e) => {
    e.preventDefault();
    const payload = {
      fullName: form.fullName.trim(),
      education: form.education.trim(),
      graduationYear: form.graduationYear.trim(),
      skills: normalizeStringList(form.skillsText),
      workExperience: form.workExperience.trim(),
      internshipExperience: form.internshipExperience.trim(),
      projects: form.projects.trim(),
      interests: normalizeStringList(form.interestsText),
      preferredRoles: normalizeStringList(form.preferredRolesText),
      preferredLocations: normalizeStringList(form.preferredLocationsText),
      shortIntro: form.shortIntro.trim(),
      cvText: form.cvText.trim(),
    };
    updateProfile(payload, `Saved profile for ${payload.fullName || 'Candidate'}`);
    setStatusMsg({
      type: 'success',
      text: 'Profile saved to localStorage. Match rankings and email drafts are now updated.',
    });
  };

  const handleExtractFromCvText = () => {
    if (!form.cvText.trim()) {
      setStatusMsg({
        type: 'warning',
        text: 'Paste your CV text or upload a PDF first before running extraction.',
      });
      return;
    }

    const parsed = extractProfileFromCvText(form.cvText);
    setExtractedPreview(parsed);
    setForm((prev) => ({
      ...prev,
      skillsText:
        parsed.skills.length > 0
          ? Array.from(
              new Set([...normalizeStringList(prev.skillsText), ...parsed.skills])
            ).join(', ')
          : prev.skillsText,
      graduationYear: prev.graduationYear || parsed.graduationYear,
      education: prev.education || parsed.education,
      preferredRolesText:
        prev.preferredRolesText || parsed.preferredRoles.join(', '),
      interestsText: prev.interestsText || parsed.interests.join(', '),
      projects: prev.projects || parsed.projects,
      internshipExperience: prev.internshipExperience || parsed.internshipExperience,
      workExperience: prev.workExperience || parsed.workExperience,
    }));
    setStatusMsg({
      type: 'success',
      text: `Extracted ${parsed.skills.length} skill(s) locally from CV text. Review the fields below and click Save Profile.`,
    });
  };

  const processPdfFile = async (file) => {
    if (!file) return;
    setPdfLoading(true);
    setStatusMsg(null);
    try {
      const text = await extractTextFromPdfFile(file);
      if (!text) {
        setStatusMsg({
          type: 'warning',
          text: 'PDF loaded, but no selectable text was found (it may be a scanned image). Please paste CV text manually.',
        });
      } else {
        const parsed = extractProfileFromCvText(text);
        setExtractedPreview(parsed);
        setForm((prev) => ({
          ...prev,
          cvText: text,
          skillsText:
            parsed.skills.length > 0
              ? Array.from(
                  new Set([...normalizeStringList(prev.skillsText), ...parsed.skills])
                ).join(', ')
              : prev.skillsText,
          graduationYear: prev.graduationYear || parsed.graduationYear,
          education: prev.education || parsed.education,
          preferredRolesText:
            prev.preferredRolesText || parsed.preferredRoles.join(', '),
          interestsText: prev.interestsText || parsed.interests.join(', '),
          projects: prev.projects || parsed.projects,
          internshipExperience: prev.internshipExperience || parsed.internshipExperience,
          workExperience: prev.workExperience || parsed.workExperience,
        }));
        setStatusMsg({
          type: 'success',
          text: `Extracted text from "${file.name}" locally in your browser. Review the populated fields and save.`,
        });
      }
    } catch (err) {
      setStatusMsg({
        type: 'error',
        text: err.message || 'Could not extract text from PDF.',
      });
    } finally {
      setPdfLoading(false);
    }
  };

  const handlePdfUpload = async (e) => {
    const file = e.target.files?.[0];
    await processPdfFile(file);
    e.target.value = '';
  };

  const handleDrop = async (e) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer?.files?.[0];
    await processPdfFile(file);
  };

  const handleLoadDemo = () => {
    loadDemoProfile();
    setExtractedPreview(null);
    setStatusMsg({
      type: 'success',
      text: 'Loaded sample early-career candidate profile (Aarav Sharma).',
    });
  };

  const handleReset = () => {
    resetProfile();
    setExtractedPreview(null);
    setStatusMsg({
      type: 'info',
      text: 'Cleared profile fields.',
    });
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>My Profile & CV</h1>
          <p>
            All data stays locally in your browser (<code>localStorage</code>). Your profile drives
            startup matching scores and grounded email drafts.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.55rem', flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-secondary" onClick={handleLoadDemo}>
            <Sparkles size={15} /> Load Sample Profile
          </button>
          <button type="button" className="btn btn-danger-outline" onClick={handleReset}>
            <Trash2 size={15} /> Clear Profile
          </button>
        </div>
      </div>

      {statusMsg && (
        <div className={`banner banner-${statusMsg.type}`} role="status">
          {statusMsg.type === 'error' ? (
            <AlertCircle size={18} style={{ flexShrink: 0 }} />
          ) : (
            <CheckCircle2 size={18} style={{ flexShrink: 0 }} />
          )}
          <span>{statusMsg.text}</span>
        </div>
      )}

      {/* CV Input & Local PDF Upload */}
      <section className="card" style={{ marginBottom: '1.25rem' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '0.75rem',
            marginBottom: '0.75rem',
          }}
        >
          <div>
            <h3 className="card-title" style={{ margin: 0 }}>
              CV Text & Local PDF Extraction
            </h3>
            <p style={{ margin: '0.2rem 0 0', fontSize: '0.83rem', color: 'var(--ink-600)' }}>
              Upload a selectable-text PDF (parsed locally via <code>pdf.js</code>) or paste your
              resume text. Local extraction identifies: <strong>skills, graduation year, education,
              target roles, interests, internships, and projects</strong> for your review.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.55rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-navy btn-sm"
              onClick={handleExtractFromCvText}
            >
              <Wand2 size={14} /> Extract Details from CV Text
            </button>
          </div>
        </div>

        <div
          className={`cv-dropzone ${dragActive ? 'drag-active' : ''}`}
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={handleDrop}
        >
          <div className="cv-dropzone-icon">
            <Upload size={20} />
          </div>
          <div style={{ fontWeight: 600, fontSize: '0.94rem', color: 'var(--ink-900)' }}>
            {pdfLoading ? 'Extracting PDF text locally...' : 'Drop your PDF resume here, or browse'}
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--ink-500)', margin: '0.2rem 0 0.75rem' }}>
            Runs 100% in your browser via pdf.js · Zero server uploads
          </div>
          <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer' }}>
            <Upload size={14} />
            <span>{pdfLoading ? 'Extracting PDF...' : 'Upload PDF Resume'}</span>
            <input
              type="file"
              accept="application/pdf,.pdf"
              onChange={handlePdfUpload}
              disabled={pdfLoading}
              style={{ display: 'none' }}
            />
          </label>
        </div>

        <div className="form-field">
          <label htmlFor="cvText">CV / Resume Text</label>
          <textarea
            id="cvText"
            className="textarea"
            rows={4}
            placeholder="Paste your resume summary, education, skills, internships, and projects here..."
            value={form.cvText}
            onChange={handleChange('cvText')}
          />
        </div>

        {extractedPreview && (
          <div
            style={{
              marginTop: '0.85rem',
              padding: '0.75rem',
              borderRadius: 'var(--radius-sm)',
              background: 'var(--slate-50)',
              border: '1px solid var(--slate-200)',
              fontSize: '0.84rem',
            }}
          >
            <strong>Review Extracted Highlights:</strong>{' '}
            <span>
              {extractedPreview.skills.length} skills detected
              {extractedPreview.graduationYear ? ` · Grad Year: ${extractedPreview.graduationYear}` : ''}
              {extractedPreview.preferredRoles.length > 0
                ? ` · Roles: ${extractedPreview.preferredRoles.join(', ')}`
                : ''}
            </span>
          </div>
        )}
      </section>

      {/* Main Profile Form */}
      <form className="card" onSubmit={handleSave}>
        <h3 className="card-title">Candidate Profile Details</h3>
        <div className="form-grid">
          <div className="form-field">
            <label htmlFor="fullName">Full Name</label>
            <input
              id="fullName"
              type="text"
              className="input"
              placeholder="e.g., Aarav Sharma"
              value={form.fullName}
              onChange={handleChange('fullName')}
            />
          </div>

          <div className="form-field">
            <label htmlFor="graduationYear">Graduation Year</label>
            <input
              id="graduationYear"
              type="text"
              className="input"
              placeholder="e.g., 2026"
              value={form.graduationYear}
              onChange={handleChange('graduationYear')}
            />
          </div>

          <div className="form-field full-width">
            <label htmlFor="education">Education</label>
            <input
              id="education"
              type="text"
              className="input"
              placeholder="e.g., B.Tech in Computer Science & Engineering, NIT Bengaluru"
              value={form.education}
              onChange={handleChange('education')}
            />
          </div>

          <div className="form-field full-width">
            <label htmlFor="skillsText">Skills (comma-separated)</label>
            <input
              id="skillsText"
              type="text"
              className="input"
              placeholder="e.g., React, JavaScript, TypeScript, Node.js, Python, PostgreSQL"
              value={form.skillsText}
              onChange={handleChange('skillsText')}
            />
            <span className="field-hint">
              Used directly to compute transparent stack overlap with Indian startups.
            </span>
          </div>

          <div className="form-field">
            <label htmlFor="preferredRolesText">Preferred Roles (comma-separated)</label>
            <input
              id="preferredRolesText"
              type="text"
              className="input"
              placeholder="e.g., Software Engineer, Full-Stack Engineer, SDE Intern"
              value={form.preferredRolesText}
              onChange={handleChange('preferredRolesText')}
            />
          </div>

          <div className="form-field">
            <label htmlFor="preferredLocationsText">Preferred Locations (comma-separated)</label>
            <input
              id="preferredLocationsText"
              type="text"
              className="input"
              placeholder="e.g., Bengaluru, Hyderabad, Mumbai, Remote"
              value={form.preferredLocationsText}
              onChange={handleChange('preferredLocationsText')}
            />
          </div>

          <div className="form-field full-width">
            <label htmlFor="interestsText">Interests / Target Domains (comma-separated)</label>
            <input
              id="interestsText"
              type="text"
              className="input"
              placeholder="e.g., Fintech, Developer Tools, AI, B2B SaaS, Open Source"
              value={form.interestsText}
              onChange={handleChange('interestsText')}
            />
          </div>

          <div className="form-field full-width">
            <label htmlFor="shortIntro">Short Personal Introduction</label>
            <textarea
              id="shortIntro"
              className="textarea"
              rows={2}
              placeholder="2-sentence intro used in your cold email drafts..."
              value={form.shortIntro}
              onChange={handleChange('shortIntro')}
            />
          </div>

          <div className="form-field">
            <label htmlFor="internshipExperience">Internship Experience</label>
            <textarea
              id="internshipExperience"
              className="textarea"
              rows={3}
              placeholder="Describe relevant internships or leave blank if none..."
              value={form.internshipExperience}
              onChange={handleChange('internshipExperience')}
            />
          </div>

          <div className="form-field">
            <label htmlFor="workExperience">Work / Open-Source Experience</label>
            <textarea
              id="workExperience"
              className="textarea"
              rows={3}
              placeholder="Part-time roles, open-source contributions, or campus tech work..."
              value={form.workExperience}
              onChange={handleChange('workExperience')}
            />
          </div>

          <div className="form-field full-width">
            <label htmlFor="projects">Key Projects</label>
            <textarea
              id="projects"
              className="textarea"
              rows={3}
              placeholder="Summarize 1–2 real projects you built and the technologies used..."
              value={form.projects}
              onChange={handleChange('projects')}
            />
          </div>
        </div>

        <div
          style={{
            marginTop: '1.25rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '0.75rem',
          }}
        >
          <span style={{ fontSize: '0.8rem', color: 'var(--slate-500)' }}>
            {profile.updatedAt
              ? `Last saved: ${new Date(profile.updatedAt).toLocaleString()}`
              : 'Not saved yet'}
          </span>
          <button type="submit" className="btn btn-primary">
            <Save size={16} /> Save Profile
          </button>
        </div>
      </form>
    </div>
  );
}
