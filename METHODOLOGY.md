# Methodology — Startup Connect

**Product:** Startup Connect  
**Tagline:** *Find the right startups. Connect with the right people.*  
**Author:** Proofr Founding Full-Stack Tech Internship Assignment  
**Last Updated:** 2026-12-06  

---

## 1. Approach

### Problem Understood
Early-career engineering candidates in India frequently rely on generic job boards where applications disappear into high-volume queues, or send untargeted cold emails built with fabricated assumptions. Conversely, effective cold outreach to early- and growth-stage startups requires four connected steps:
1. Knowing which startups align with the candidate's actual technical skills, target roles, and domain interests.
2. Identifying verified founders and official hiring channels without guessing personal contact details.
3. Writing concise, honest outreach grounded strictly in verifiable overlap.
4. Tracking draft readiness, follow-ups, and responses in a structured workflow.

### Target User
Final-year engineering students, recent graduates, and early-career technologists (0–2 years of experience) targeting software, AI, product, and full-stack roles across Indian startups.

### Product Workflow
Inspired by structured cold-outreach workflows (without copying external branding or code), Startup Connect pairs a public SaaS landing page (`/`) with an end-to-end client-side workspace (`/dashboard`):
1. **My Profile & CV** (`/profile`): Candidate enters structured profile data, pastes CV text, or uploads a local PDF resume (extracted client-side).
2. **Discover Startups** (`/startups`, `/startups/:id`): Candidate browses, searches, and filters 20 startups in the database with official websites, careers portals, and source URLs.
3. **Founder Profiles** (`/founders`): Candidate inspects publicly sourced founder backgrounds, experience, and official contact policies, and bookmarks target founders.
4. **Matching & Ranking** (`/matching`): Candidate inspects transparent 0–100 scores showing why each startup matches and which skills are missing.
5. **Email Generator & Outreach Tracker** (`/emails`, `/tracker`): Candidate generates a fact-grounded draft (explicitly flagged for human review), copies or self-tests it, and tracks status across six lifecycle states.

### Converting the Brief into a Working Product
The brief prioritized reliability, explainability, zero paid APIs, and strict anti-fabrication safeguards over unnecessary backend complexity. Accordingly, the architecture keeps all verified startup data in a version-controlled JSON dataset (`src/data/startups.json`) and persists candidate state locally in `localStorage`.

---

## 2. Data Sourcing

### Sources Used
- **Primary sources:** Official company homepages, About pages, and official Careers portals (e.g., `sarvam.ai/careers`, `razorpay.com/jobs/`, `careers.zerodha.com`, `groww.in/careers`, `juspay.io/careers`, `hasura.io/careers`, `signoz.io/careers`, `supertokens.com/careers`, `sprinto.com/careers`, `careers.zohocorp.com`, `darwinbox.com/careers`, `keka.com/careers`, `scaler.com/careers/`, `careers.practo.com`, `meesho.io/jobs`).
- **Supplementary public sources:** Official ATS boards (Lever) and established public reference pages (Wikipedia company profiles and Y Combinator company directories).

### Number of Startups in the Database
The dataset (`src/data/startups.json`) contains **20 Indian startups in the database** (or India-originated technology startups with major Indian engineering hubs) checked on **2026-12-06** (and URL-checked on **2026-12-07**), spanning **8 industries**:
- **Developer Tools (6):** Postman, BrowserStack, Hasura, Appsmith, SigNoz, SuperTokens
- **Fintech (5):** Razorpay, Zerodha, Groww, Juspay, Smallcase
- **AI (2):** Sarvam AI, Krutrim
- **SaaS (2):** Sprinto, Zoho Corporation
- **HRTech (2):** Darwinbox, Keka HR
- **EdTech (1):** Scaler
- **HealthTech (1):** Practo
- **E-commerce (1):** Meesho

Full source notes are documented in [DATA_SOURCES.md](./DATA_SOURCES.md).

### Selection Criteria
1. Relevance to early-career software, AI, and product engineering candidates in India.
2. Active public product presence and verifiable engineering roles or careers portal.
3. Publicly verifiable founder identity, role, and background.
4. Geographic diversity across Bengaluru, Hyderabad, Mumbai, and Chennai.

### Data Quality Limitations
- **Static snapshot:** Hiring status, open roles, and contact addresses reflect a manual verification snapshot on `2026-12-06` and can change over time.
- **Inferred skill tags:** `skillsRequired`, `targetRoles`, and `focusAreas` reflect publicly observable engineering stacks and product focus for matching purposes, rather than a live scrape of every active job requisition.
- **No direct founder emails:** Founders rarely publish personal email addresses on official websites; therefore, `founderContactEmail` is explicitly marked `"Not publicly verified"` across all 20 entries rather than guessed.
- **Verified public company inboxes:** 12 entries include verified public company/careers/support emails (`future@groww.in`, `careers@juspay.in`, `work@smallcase.com`, `careers@darwinbox.com`, `team@supertokens.io`, `support@razorpay.com`, `support@zerodha.com`, `support@hasura.io`, `support@appsmith.com`, `info@postman.com`, `support@scaler.com`, `support@practo.com`); the remaining 8 are marked `"Not publicly verified"`.

---

## 3. Email-Finding Method

### Ethical Discovery Workflow
To discover and verify outreach contacts ethically without unauthorized scraping or bulk harvesting:
1. **Official company contact and careers pages first:** Check `/careers`, `/jobs`, `/about`, `/contact`, and privacy/press pages for explicitly published recruitment inboxes (e.g., `careers@juspay.in`, `future@groww.in`, `work@smallcase.com`).
2. **Publicly listed founder channels:** Check official leadership bios, GitHub profiles (for open-source founders), or company press kits for any intentionally published contact handle.
3. **Permitted professional directories:** When a candidate chooses to reach out manually beyond official portals, use official LinkedIn profiles or company ATS forms rather than scraping private data.
4. **Domain-based contact discovery (hypothesis only):** Organizations commonly standardize on corporate patterns (e.g., `first@domain.com` or `first.last@domain.com`), which can inform a single targeted lookup—but a pattern guess is **never** treated as a verified email in our database.

### Verification Stages and Critical Distinctions
A production email-verification pipeline distinguishes three fundamentally different states:
1. **Valid Email Syntax:** Checks only formatting rules (presence of `@`, valid local-part characters, valid domain format). It does **not** prove the domain exists or accepts mail.
2. **Domain with DNS MX Records:** Queries DNS `MX` (Mail Exchange) records to verify that the company domain is configured with mail servers capable of receiving email. **Important:** An MX check **does not prove that an individual mailbox exists**—many corporate domains use catch-all configurations or reject unknown recipients only after initial SMTP stages.
3. **Verified Individual Mailbox:** Confirms at the mail-server/provider level (or via explicit human confirmation/reply) that a specific mailbox is deliverable and not a catch-all bounce trap.

### Recommended Verification Services & Indicative Cost per 1,000 Verifications
Checked against official/published pricing information on **2026-12-06**:
- **NeverBounce** (`https://neverbounce.com/pricing`):
  - Pay-as-you-go: **$8.00 per 1,000 credits** at the entry bracket (1,000–5,000 credits, 1 credit = 1 verification), scaling down to ~$5.00/1,000 at 10,000–50,000 credits.
  - Monthly Growth plan: **$49.00/month for up to 10,000 verifications** (**$4.90 per 1,000**).
- **ZeroBounce** (`https://www.zerobounce.net/email-validation-pricing`):
  - Pay-as-you-go: Minimum pack is 2,000 credits for $39.00 (**$19.50 per 1,000**); 10,000 credits for $129.00 (**$12.90 per 1,000**); 100,000 credits for ~$649.00 (**~$6.49 per 1,000**).
  - ZeroBounce ONE subscription: **$99.00/month** ($79.00/month billed annually) for 10,000 credits (**$9.90 per 1,000** monthly).
- **Hunter.io** (`https://hunter.io/pricing`):
  - Verification consumes **0.5 credits per email check**.
  - Dedicated API/Data Platform verification packages: **$11.00 per 1,000 verifications** (12-month upfront commitment); bundled outreach tiers equate to roughly **$4.18–$12.25 per 1,000 verifications** depending on tier and billing cycle.

**Practical recommendation:** For an early-stage job-search product, **NeverBounce pay-as-you-go ($8.00 / 1,000)** is the most cost-effective entry point with zero monthly fixed commitment. Startup Connect itself intentionally performs **zero live outbound verification or sending** to stay 100% free and compliant, and **no real founders were contacted** during development or testing.

---

## 4. Matching and Personalisation

### Explainable Scoring Formula
Startup Connect uses a deterministic, rule-based scoring engine (`src/utils/matching.js`) capped at **100 points**. It does **not** use an AI/LLM model and never disguises heuristic scoring as AI.

| Dimension | Max Weight | How Calculated |
| --- | --- | --- |
| **Skills Overlap** | 45 pts | `round((matchedSkills / startup.skillsRequired.length) * 45)` using normalized tokens and common aliases (`js`→`javascript`, `ts`→`typescript`, `postgres`→`postgresql`, `k8s`→`kubernetes`, `golang`→`go`). |
| **Role Alignment** | 20 pts | `20` pts for a direct match between `profile.preferredRoles` and `startup.targetRoles`; `10` pts for meaningful keyword overlap (e.g., `Frontend`, `Backend`, `Intern`); `0` otherwise. |
| **Domain & Interest Alignment** | 15 pts | `min(15, matchedInterestTags * 8)` comparing `profile.interests` against `startup.industry` and `startup.focusAreas`. |
| **Experience & Project Relevance** | 15 pts | Scans `workExperience`, `internshipExperience`, `projects`, `shortIntro`, and `cvText` for startup stack/domain keywords; awards `min(15, matchedKeywords * 4 + snippetBonus)`. |
| **Location Preference** | 5 pts | `5` pts if `profile.preferredLocations` includes the startup's HQ city, `"Remote"`, or `"Any"`. |

Score tiers: **Strong Match** (`70–100`), **Good Match** (`45–69`), **Moderate Match** (`25–44`), and **Exploratory Match** (`0–24`). Tie-breaking is deterministic alphabetically by company name.

### How Recommendation Reasons Are Generated
Each match returns structured arrays rather than opaque text:
- `reasons`: Factual sentences citing exact skill counts (`Matches 4/7 listed stack skills (GraphQL, PostgreSQL, TypeScript, React)`), matched role, domain overlap, experience keyword snippets, and city match.
- `weakMatches`: Explicit gap transparency (missing skills, non-matching roles, or outside preferred cities).

### How Email Drafts Use Verified Facts & Avoid Hallucinations
`src/utils/emailGenerator.js` uses template composition constrained strictly to verified fields:
- Uses `startup.founderName` only when verified; otherwise falls back to `Hello <Startup> team,`.
- References `startup.industry`, `startup.description`, and `startup.careersPage` directly from `startups.json`.
- Inserts `match.matchingSkills` only when overlap exists; if skills, projects, or internship fields are empty, inserts a neutral, honest fallback sentence (e.g., *"I am eager to learn from your engineering team and contribute to early-career software projects where I can add value."*).
- Never invents shared colleges, prior conversations, funding numbers, or founder emails.
- Every draft is flagged `requiresHumanReview: true` and visually badged in the UI.

---

## 5. Tools and AI Used

### Development, Research & Testing Tools
- **Runtime & Build:** Node.js (`v24.18.0`), npm (`11.16.0`), Vite (`^6.1.0`), React (`^19.0.0`), React Router DOM (`^7.1.5`), Lucide React (`^0.562.0`).
- **Client-side PDF Parsing:** `pdfjs-dist` (`^4.10.38`) running entirely in the browser.
- **Automated Testing:** Vitest (`^3.0.5`) running in Node test environment (`environment: 'node'` in `vite.config.js`).
- **Version Control:** Git (`2.51.2`).

### AI Coding Assistance vs. Implemented Product Functionality
- **AI coding assistant used during development:** Antigravity agent (Gemini 4 Hydrogen High) was used to scaffold code, structure documentation, research public startup facts via web search, and write automated tests. All generated dataset entries, source URLs, pricing figures, and test runs were checked against tool outputs.
- **AI functionality inside Startup Connect itself:** **None.** The shipped application uses 100% deterministic JavaScript logic (rule-based CV keyword extraction, weighted token matching, and template-based email drafting) so there are zero paid API keys, zero runtime hallucination risks, and predictable offline behavior.

---

## 6. Tech Stack and Architecture

### Frontend & Data Storage
- **Frontend:** React 19 + Vite 6 + CSS3 custom design system (dark navy `#0f172a`, crisp white cards, subtle blue `#2563eb` accents, responsive sidebar/drawer layout).
- **Backend:** None required. Keeping the prototype purely client-side eliminates hosting cost, credential exposure, and deployment friction while keeping the core workflow fast and self-contained.
- **Data Storage:**
  - `src/data/startups.json` (read-only verified startup catalog).
  - Browser `localStorage` via `src/utils/storage.js` (`startup_connect_profile_v1`, `startup_connect_saved_founders_v1`, `startup_connect_drafts_v1`, `startup_connect_outreach_v1`, `startup_connect_activity_v1`).

### Core Modules & Data Flow
- `src/context/AppContext.jsx`: Central reactive store loading `startups.json` and `localStorage` state, memoizing `rankStartupsForProfile(profile, startups)`, and exposing mutations that persist and append to the recent activity log.
- `src/utils/cvParser.js` & `src/utils/pdfExtractor.js`: Extract text locally from `.pdf` resumes and parse skills/education/year/experience into editable form fields.
- `src/utils/matching.js`: Computes per-startup match scores and breakdowns.
- `src/utils/emailGenerator.js`: Produces editable, review-required cold-email drafts.
- `src/pages/*`: Seven dedicated views (`DashboardPage`, `ProfilePage`, `StartupsPage`, `StartupDetailPage`, `FoundersPage`, `MatchingPage`, `EmailGeneratorPage`, `OutreachTrackerPage`).

### Deployment
Configured as a static Vite SPA (`npm run build` outputs to `dist/`), compatible with free static hosting on **Vercel** or **GitHub Pages** without environment secrets.

---

## 7. Costs

| Cost Category | Current Prototype | At Larger Scale (e.g., 1,000 Monthly Active Users) |
| --- | --- | --- |
| **Development** | ₹0 / $0 (open-source toolchain) | Engineering time only |
| **Hosting** | $0 (Vercel Hobby / GitHub Pages free static tier) | $0–$20/month (static CDN + serverless API routes if backend added) |
| **Database** | $0 (static JSON + browser `localStorage`) | $0–$25/month (e.g., Neon/Supabase Postgres free tier up to ~500 MB; Pro tier ~$19–$25/mo) |
| **Email Verification** | $0 (no automated SMTP verification executed) | ~$8.00 per 1,000 checks (NeverBounce PAYG) or ~$4.90/1,000 on 10k/mo Growth plan ($49/mo) |
| **LLM / AI API** | $0 (deterministic matching & templates) | Optional: $0.05–$0.30 per 1k drafts with small hosted models, or $0 keeping deterministic engine |

---

## 8. Limitations and Trade-offs

1. **No real outbound email sending:** By design, Startup Connect never emails founders automatically. Users copy drafts or open a personal self-test `mailto:` preview addressed only to their own inbox.
2. **Client-side `localStorage` persistence:** Data does not sync across devices or browsers, and clearing browser site data removes saved profiles, drafts, and tracker records.
3. **Static startup JSON dataset:** Adding or refreshing startups currently requires updating `src/data/startups.json` rather than an admin dashboard or scheduled refresh job.
4. **Heuristic CV & PDF extraction:** `pdfjs-dist` extracts selectable text only (scanned image PDFs require manual paste or OCR), and keyword matching can miss non-standard skill phrasings.
5. **Deterministic matching limits:** Rule-based matching is highly explainable and predictable, but lacks semantic understanding of nuanced project descriptions (e.g., recognizing "built a Kafka consumer" as adjacent to distributed systems if "Distributed Systems" isn't written verbatim).
6. **Public contact coverage:** Only 12 of 20 startups list public company/careers/support emails; direct personal founder emails are marked `"Not publicly verified"` across all 20 entries.

---

## 9. Beyond the product (brownie points)

If continuing as a Founding Engineer at Proofr, the highest-leverage next steps would be:
1. **Verified Startup & Job-Signal Pipeline:** Add a lightweight Node.js/Postgres backend that periodically checks official careers pages and public ATS feeds (Greenhouse, Lever, Ashby) for live early-career openings, keeping `dateChecked` fresh and flagging stale entries automatically.
2. **Domain-Level Verification Helper:** Integrate ethical DNS MX and public careers-page link health checks on the backend, alongside optional opt-in verification via NeverBounce when candidates explicitly verify a public contact address.
3. **Hybrid Explainable Matching:** Combine the deterministic 100-point rubric (kept as the primary transparent audit trail) with lightweight embeddings or normalized skill-graph expansion (e.g., `FastAPI` → `Python`, `REST APIs`) while preserving per-factor score explanations.
4. **Richer Client/Server CV Parsing:** Add structured section detection (Education vs. Experience vs. Projects) and OCR fallback for scanned PDFs, always followed by human-in-the-loop review.
5. **Follow-Up Reminders & Outreach Analytics:** Add browser/calendar reminders for `Follow-up needed` items (`followUpDate`), draft A/B reply-rate analytics, and JSON/CSV backup export so users never lose `localStorage` data.
6. **Privacy, Consent & Anti-Spam Guardrails:** Enforce per-day outreach rate guidance, clear opt-in OAuth sending (Gmail/Outlook draft creation rather than blast sending), and strict prohibition against bulk scraping or automated follow-up spam.

---

## Copying This Document into Google Docs

No Google Docs MCP plugin is connected in this environment, so this document is delivered as `METHODOLOGY.md`. To create a shareable Google Doc:
1. Open [docs.google.com](https://docs.google.com) and create a **Blank document**.
2. Open `METHODOLOGY.md` in VS Code / Markdown preview (or copy its rendered text) and paste into the Google Doc—headings and tables will preserve structure cleanly.
3. Click **Share** → **General access** → select **Anyone with the link** (Viewer) and copy the link for your submission.
