# Startup Database Source Documentation

**Dataset File:** `src/data/startups.json`  
**Total Startups:** 20 verified Indian startups (or India-originated tech startups with primary Indian engineering hubs)  
**Date Last Checked:** 2026-12-06  

## Coverage by Industry

| Industry | Count | Companies |
| --- | --- | --- |
| AI | 2 | Sarvam AI, Krutrim |
| Fintech | 5 | Razorpay, Zerodha, Groww, Juspay, Smallcase |
| Developer Tools | 6 | Postman, BrowserStack, Hasura, Appsmith, SigNoz, SuperTokens |
| SaaS | 2 | Sprinto, Zoho Corporation |
| HRTech | 2 | Darwinbox, Keka HR |
| EdTech | 1 | Scaler |
| HealthTech | 1 | Practo |
| E-commerce | 1 | Meesho |

## Verification Rules Applied

1. **Official Sources First:** Company names, descriptions, websites, and careers pages were verified against official company domains (`sarvam.ai`, `olakrutrim.com`, `razorpay.com`, `zerodha.com`, `groww.in`, `juspay.in`, `smallcase.com`, `postman.com`, `browserstack.com`, `hasura.io`, `appsmith.com`, `signoz.io`, `supertokens.com`, `sprinto.com`, `zoho.com`, `darwinbox.com`, `keka.com`, `scaler.com`, `practo.com`, `meesho.io`) and corroborated with public reference sources (Wikipedia, Y Combinator company directory, Lever job boards). Automated HTTP checks on `2026-12-07` confirmed 200 OK responses across verified URLs (with `sprinto.com` and `meesho.com` returning HTTP 403 to non-browser fetch clients due to bot protection, while `jobs.lever.co/Sprinto` and `meesho.io/jobs` return 200 OK).
2. **Founder Attribution:** Only publicly verified founders and titles are listed. Biographical notes reflect verified educational/professional history only.
3. **Contact Email Policy:**
   - **Founder personal emails:** Marked `"Not publicly verified"` across all 20 records because founders do not publish direct personal email addresses on official company pages, and guessing or fabricating patterns (e.g., `firstname@company.com`) violates data integrity rules.
   - **Company public/careers/support emails:** Included **only** when explicitly published on official company pages or recruitment portals (`future@groww.in`, `careers@juspay.in`, `work@smallcase.com`, `careers@darwinbox.com`, `team@supertokens.io`, `support@razorpay.com`, `support@zerodha.com`, `support@hasura.io`, `support@appsmith.com`, `info@postman.com`, `support@scaler.com`, `support@practo.com` — 12 verified public company inboxes, including 5 dedicated recruitment/team inboxes). All others are marked `"Not publicly verified"`.
4. **Skills & Role Tags:** `skillsRequired`, `targetRoles`, and `focusAreas` represent realistic early-career engineering stacks inferred from each company's public product architecture and engineering focus for transparent matching—distinct from verified corporate facts.
5. **Robots & Terms Compliance:** No unauthorized automated scraping or bulk email harvesting was performed. All information was manually curated from public web search and official pages.
