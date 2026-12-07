# Startup Connect

> **Find the right startups. Connect with the right people.**

Startup Connect is an original cold-emailing and founder-discovery web application built for early-career technology job seekers targeting Indian startups. It combines a public SaaS landing page (`/`), a clean workspace (`/dashboard`), a 20-startup Indian dataset, publicly sourced founder profiles, an explainable rule-based matching engine, a hallucination-free cold-email draft generator, and a `localStorage`-backed outreach tracker.

---

## Features

- **Public SaaS Landing Page (`/`)**: Hero overview, live workspace preview powered by `startups.json`, 5-step workflow explanation, interactive feature tabs, and responsible outreach statement.
- **Dashboard (`/dashboard`)**: Live overview of the 20 startups in the database, recommended matches, saved founder profiles, saved drafts, outreach status counts, and recent activity.
- **My Profile & CV (`/profile`)**: Structured candidate form (education, graduation year, skills, work/internship experience, projects, interests, preferred roles/locations, intro) plus CV text extraction and **local client-side PDF resume parsing** via `pdfjs-dist`.
- **Discover Startups (`/startups` & `/startups/:id`)**: Search, filter by industry and location, sort by match score/name/industry, and inspect official websites, careers portals, and source URLs.
- **Founder Profiles (`/founders`)**: Publicly verified founder bios, roles, experience, bookmarking, and strict separation between verified public company/careers inboxes and unverified personal founder emails (`"Not publicly verified"`).
- **Matching & Ranking (`/matching`)**: Transparent 0–100 deterministic scoring across 5 dimensions (Skills 45, Roles 20, Interests 15, Experience/Projects 15, Location 5) with clear reasons and missing-skill gaps.
- **Personalized Email Generator (`/emails`)**: Fact-grounded cold-email draft composer with editable subject/body, tone toggle, copy-to-clipboard workflow, local draft saving, explicit **"Draft · Human Review Required"** warnings, and an optional **self-only** `mailto:` test preview. Never emails real founders.
- **Outreach Tracker (`/tracker`)**: Full pipeline tracking across `Draft`, `Ready to review`, `Test sent`, `Replied`, `Follow-up needed`, and `Archived` with notes, dates, search, and status filtering.

---

## Technology Stack

- **Frontend:** React 19, Vite 6, React Router DOM 7, CSS3, Lucide React
- **PDF Parsing:** `pdfjs-dist` (local browser extraction, zero server uploads)
- **Data & Persistence:** Static verified JSON (`src/data/startups.json`) + browser `localStorage`
- **Testing:** Vitest (`^3.0.5`)

---

## Screenshots

Screenshots are not checked into the Git repository to keep the repository lightweight. After running `npm run dev` (or `npm run preview`), you can inspect or capture views of:
- **Landing Page (`/`) & Dashboard (`/dashboard`)**: Hero interface preview, KPI overview, top matches, outreach summary, and recent activity.
- **Matching & Ranking (`/matching`)**: 100-point transparent score breakdown and missing-skill gaps.
- **Email Generator (`/emails`)**: Verified facts sidebar, editable draft composer, copy button, and self-only test preview.
- **Outreach Tracker (`/tracker`)**: Status dropdowns, notes, dates, and filtering.

---

## Setup & Run Instructions

```bash
cd proofr-cold-email-tool
npm install
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`).

### Production Build

```bash
npm run build
npm run preview
```

The production bundle is generated in `dist/`.

### Running Automated Tests

```bash
npm test
```

---

## Database Structure (`src/data/startups.json`)

Each entry in `src/data/startups.json` (20 verified Indian startups across 8 sectors) follows this structure:

- `id`, `name`, `website`, `industry`, `location`, `description`, `careersPage`
- `founderName`, `founderRole`, `founderBackground`, `founderExperience`, `founderProfileUrl`
- `publicContactEmail` (explicitly verified public company/careers inbox or `"Not publicly verified"`)
- `founderContactEmail` (`"Not publicly verified"` across all entries—never fabricated)
- `sourceUrls`, `dateChecked`
- `skillsRequired`, `targetRoles`, `focusAreas` (used for transparent matching)

See [DATA_SOURCES.md](./DATA_SOURCES.md) for full sourcing rules and verification notes.

---

## Matching Logic

`src/utils/matching.js` calculates a transparent 100-point score:
1. **Skills Overlap (45 pts):** Ratio of matched `skillsRequired` with alias normalization (`js` → `javascript`, `ts` → `typescript`, `postgres` → `postgresql`, etc.).
2. **Role Alignment (20 pts):** Direct match (`20`) or partial role keyword overlap (`10`) between `preferredRoles` and `targetRoles`.
3. **Interests & Domain (15 pts):** Overlap between `interests` and startup `industry` / `focusAreas`.
4. **Experience & Projects (15 pts):** Keyword matches found in `workExperience`, `internshipExperience`, `projects`, `shortIntro`, and `cvText`.
5. **Location Preference (5 pts):** Matches startup HQ city, `"Remote"`, or `"Any"`.

---

## Deployment Instructions (Static Hosting)

Because Startup Connect requires **no backend** and **no secret API keys**, `dist/` can be deployed directly to Vercel or GitHub Pages:

- **Vercel:** Connect the repository (or run `npx vercel`), set Root Directory to `proofr-cold-email-tool`, Build Command `npm run build`, Output Directory `dist`. A `vercel.json` SPA rewrite rule is included so refreshing client routes like `/matching` or `/startups/hasura` falls back cleanly to `index.html`.
- **GitHub Pages:** Build `dist/` and publish via GitHub Actions (`actions/upload-pages-artifact` + `actions/deploy-pages`), or configure `HashRouter` if serving from a subpath.

---

## Limitations (Database & Contact Data)

- **No real outbound emails:** Does not send real emails to founders (draft-only + copy-to-clipboard / self-only `mailto:` preview).
- **Contact data transparency:** Contains **0 verified personal founder email addresses** (all marked `"Not publicly verified"`) and **12 verified public company/careers/support inboxes** kept clearly separate from founder identities.
- **Local persistence:** Browser `localStorage` is local to the device/browser and does not sync across devices.
- **Static snapshot:** Startup records represent a manual verification snapshot (`2026-12-06` / URL-checked `2026-12-07`) rather than live scraped job feeds.
- **PDF extraction:** Works on selectable text-based PDFs; scanned image PDFs require pasting text manually.

See [METHODOLOGY.md](./METHODOLOGY.md) for full architectural rationale, email-verification pricing research, and future engineering roadmap.
