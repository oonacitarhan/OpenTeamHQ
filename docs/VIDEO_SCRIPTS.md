# 90-Second Walkthrough Video Scripts

Three short screen-recording scripts IMC 4191 students can record using **Team 0000** sample data only (never real private sponsor or student screens) for the README and Chief Delphi thread.

## Video 1: One-prompt install from zero to first sponsor draft in 90 seconds

- **Audience:** Any FRC captain, PR lead, or mentor seeing OpenTeamHQ for the first time.
- **Screen prep:** Open an empty workspace folder inside a 13+-safe AI client (such as VS Code + GitHub Copilot Student). Use Team 0000.

| Time | On-screen action | Spoken script |
| :---: | :--- | :--- |
| 0:00 to 0:15 | Show a locked 90-day Slack history notice and an empty September folder, then switch to the AI chat prompt | "Every FRC season, seniors graduate and sponsor contacts, grant calendars, and Impact records disappear. OpenTeamHQ stores your team's operating memory in plain Markdown files and AI skills with no website or server to manage." |
| 0:15 to 0:35 | Show the privacy notes, local team lookup and choice of packs. | "Start with PR and Impact, or choose the other subteams you need. You can run setup in English or Turkish." |
| 0:35 to 0:55 | Show the compact "Does this look accurate?" pre-filled confirmation card, type "looks good", and watch the clean private repo + automatic Mentor Pre-Flight Check pass `npm run verify` | "Instead of a long questionnaire, you confirm what it found in one message. It builds a clean local Git repo, pre-fills your Team Brain, runs the Mentor Pre-Flight Check, and checks for leaked secrets." |
| 0:55 to 0:80 | Immediately ask for a mentor-reviewed outreach draft for a fictional local CNC shop (no second setup prompt); highlight the YPP mentor CC line and Mentor Approval stop banner | "No second setup prompt needed. PR students can draft a plain human sponsor email right away in their team's language with YPP mentor CC and a hard Mentor Approval stop before anything sends." |
| 0:80 to 0:90 | Show Data privacy, the User agreement, both sharing choices and the removal link. | "Your team number stays private unless you choose Yes. Then only the number goes to Team 4191 and the public GitHub Adopters list." |

## Video 2: From sponsor research to an Equipment Proposal PDF in 90 seconds

- **Audience:** PR, sponsorship, and business subteam students.
- **Screen prep:** Open a demo Team 0000 HQ with `pr-sponsors` enabled and open `addons/equipment-catalog/index.html` directly from disk in a browser tab.

| Time | On-screen action | Spoken script |
| :---: | :--- | :--- |
| 0:00 to 0:15 | Show `knowledge/sponsors/pipeline.csv` and `knowledge/sponsors/tiers.md` | "PR subteams need sponsor follow-ups that never slip and emails that sound like real high-school students wrote them." |
| 0:15 to 0:40 | Run `sponsor-outreach-drafts` for a fictional local CNC shop; show the pipeline check, plain draft text, YPP mentor CC line, and Mentor Approval stop banner | "When a student asks to contact a local CNC shop, OpenTeamHQ checks our pipeline history first, drafts a short human email in our team's language, adds the YPP mentor CC line, and stops for mentor approval. Nothing sends automatically." |
| 0:40 to 0:65 | Switch to `addons/equipment-catalog/index.html`, filter to Needed items, switch currency between USD and EUR/TRY, and click Print / Save PDF Formal Sponsor Proposal | "Asking for raw aluminum or shop tools instead of cash? Open the included offline Equipment Catalog locally in your browser, pick what your shop needs, switch currency, and export a branded Sponsor Equipment Proposal PDF in one click." |
| 0:65 to 0:90 | Show `sponsor-impact-ledger` updating the Cash and In-Kind FMV summary table, then preview `share-impact-win` stripping sponsor names | "Confirmed cash and in-kind parts feed straight into your Business Plan and Impact Executive Summary. If you choose to share a privacy-scrubbed win later via GitHub Issues, IMC 4191 sends back a signed International Collaboration Letter for your binder." |

## Video 3: Mentor 60-second safety and privacy check

- **Audience:** Adult mentors, faculty advisors, and school IT administrators.
- **Screen prep:** Open terminal showing `npm run verify`, `docs/MENTOR_CHECKLIST.md`, and `PRIVACY.md`.

| Time | On-screen action | Spoken script |
| :---: | :--- | :--- |
| 0:00 to 0:20 | Show the GitHub Private Repo setting and `PRIVACY.md` | "Mentors usually ask three questions about AI tools: is student data safe, can a student email a sponsor by mistake, and do the AI accounts follow school age rules?" |
| 0:20 to 0:45 | Scroll `AGENTS.md` (draft-only default + opt-in role-gated `approved-send`, YPP two-deep CC) and the age table in `docs/HOW_TO_SETUP.md` | "OpenTeamHQ lives in your private repo with zero phone-home code. Email defaults to draft-only, with opt-in role-gated approved-send for authorized mentors or leads, YPP two-deep CC is built in, and students default to free 13+-legal tools like GitHub Education Copilot rather than 18+-only accounts." |
| 0:45 to 0:70 | Run `npm run verify` showing zero warnings, then show `docs/IT_ADMIN_LETTER.md` | "Running `npm run verify` checks the workspace for leaked tokens, student PII, symlinks, and broken links. If your school blocks GitHub or CAD domains, send the included one-page School IT letter." |
| 0:70 to 0:90 | Show `docs/MENTOR_CHECKLIST.md` and `docs/WORKSHOPS.md` | "Finish the 10-minute Mentor Checklist, or join one of IMC 4191's free YPP-supervised virtual onboarding workshops." |
