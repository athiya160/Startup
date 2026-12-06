# Final Submission Checklist — Startup Connect

## Repository & Deployment Readiness

- [x] **Project Directory:** `proofr-cold-email-tool` (existing workspace projects untouched).
- [x] **Core Workflow:** Profile & CV input → Startup Discovery → Founder Profiles → Explainable Matching & Ranking → Grounded Cold Email Drafts → Outreach Tracker (`localStorage`).
- [x] **Startup Database:** 20 Indian startups in `src/data/startups.json` across 8 industries + `DATA_SOURCES.md`.
- [x] **Contact Data Integrity:** 0 verified personal founder emails (all 20 marked `"Not publicly verified"`); 12 verified public company/careers/support inboxes kept strictly separate.
- [x] **Safety & Security:** No real founder emails sent; zero API keys, secrets, or private CVs committed; `.gitignore` ignores `node_modules/`, `dist/`, and `.env*`.
- [x] **Hosting Config:** `vercel.json` SPA rewrite configured for React Router routes.

---

## Proofr Submission Form — Exact Reference Answers

### Project & Methodology Fields

- **Project Name & Description:**  
  **Startup Connect** (*Find the right startups. Connect with the right people.*) — An original cold-emailing and founder-discovery web tool for early-career technology job seekers targeting Indian startups, featuring CV/PDF parsing, a 20-startup database, founder profiles, explainable rule-based matching, fact-grounded email draft generation, and local outreach tracking.
- **Tool URL:** `[Deploy dist/ on Vercel and paste your live URL]`
- **GitHub Repository URL:** `[Create public repo startup-connect-proofr, push code, and paste URL]`
- **Methodology Google Docs URL:** `[Copy METHODOLOGY.md into Google Docs, set General access → Anyone with the link → Viewer, and paste URL]`
- **Number of Startups:** **20** Indian startups in the database across 8 industries (AI: 2, Fintech: 5, Developer Tools: 6, SaaS: 2, HRTech: 2, EdTech: 1, HealthTech: 1, E-commerce: 1).
- **How Startups Were Sourced:** Manually curated from official company websites, official About/Careers pages, official ATS boards (Lever), Wikipedia, and Y Combinator company directories (`dateChecked: 2026-12-06`, live URL HTTP audit `2026-12-07`), with zero unauthorized scraping.
- **Founder Email Discovery & Verification Approach:** Check official company contact/careers pages and public founder channels first; treat domain email patterns strictly as unverified hypotheses rather than facts; distinguish email syntax validation vs. DNS MX record checks (which do not prove an individual mailbox exists) vs. actual SMTP/mailbox verification; keep all 20 personal founder emails marked `"Not publicly verified"` and separate from the 12 public company/careers/support inboxes; zero real founders contacted.
- **Cost per 1,000 Contacts:** Checked `2026-12-06` against published pricing: **NeverBounce** `$8.00 / 1,000` pay-as-you-go (`$4.90 / 1,000` on 10k/mo Growth plan); **ZeroBounce** `$19.50 / 1,000` at 2k pack (`$12.90 / 1,000` at 10k pack); **Hunter.io** `$11.00 / 1,000` API verification packages (`~$4.18–$12.25 / 1,000` on bundled plans). Current prototype runtime cost is **$0**.
- **Tech Stack:** React 19, Vite 6, React Router DOM 7, CSS3, Lucide React, `pdfjs-dist` (local PDF text extraction), static JSON (`src/data/startups.json`), browser `localStorage`, and Vitest.
- **AI Tools Used:** Antigravity (Gemini 4 Hydrogen High) was used during development as a coding and research assistant; the shipped Startup Connect application uses **no runtime AI/LLM APIs** and relies exclusively on deterministic JavaScript matching and template rules.
- **Limitations:** Draft-only workflow (no outbound sending), browser-local `localStorage` persistence only, static JSON snapshot rather than live scraped job feeds, heuristic skill matching without semantic embeddings, selectable-text PDF parsing only, and 0 verified direct personal founder emails.
- **Future Product Improvements:** Automated official careers/ATS monitoring, ethical DNS MX + opt-in verification helper, hybrid explainable matching (rule rubric + normalized skill graph), structured CV section parsing with OCR fallback, follow-up reminders & analytics, and privacy/anti-spam guardrails.

### Personal Fields (Complete Yourself)

- **Full Name & Contact Information:** `[Your full name, email, and phone]`
- **College & Graduation Year:** `[Your college and graduation year]`
- **LinkedIn URL:** `[Your LinkedIn URL]`
- **Portfolio Links:** `[Your portfolio / project links]`
- **Actual Hours Spent:** `[Your actual hours spent]`
- **About-You Questions:** `[Your personal responses]`
