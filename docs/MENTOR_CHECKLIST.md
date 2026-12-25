# Mentor 10-Minute Pre-Flight Checklist

Run through this checklist before inviting students into your team's OpenTeamHQ workspace. It protects student privacy, sponsor relationships, school IT standing, and *FIRST*® competition eligibility.

## 1. Repository and data privacy (3 minutes)

- [ ] **Confirm your team repository is PRIVATE.** Sponsor lists, contact drafts, budgets, meeting notes, and unannounced robot designs must stay out of public repositories.
- [ ] **Check `.gitignore` and run `npm run verify`.** Run `npm run verify` (`node scripts/verify-hq.mjs`) before onboarding students and confirm zero warnings for tokens, API keys, `.env` files, or student PII.
- [ ] **Enforce zero student PII in Git.** Never commit student full legal names paired with phone numbers, home addresses, personal emails, medical forms, or travel records into `knowledge/` or `raw/`. Use first name and subteam role only (for example: `Maya / PR Lead`). Keep emergency binders exclusively in school-approved adult mentor channels.
- [ ] **Verify AI platform age and privacy rules.** Review the table in [docs/HOW_TO_SETUP.md](HOW_TO_SETUP.md). Default under-18 students to 13+-legal, $0 paths (GitHub Education Copilot Student, school-enabled Gemini/NotebookLM, parent-consented 13+ ChatGPT with model training off, or local Ollama). Restrict Claude and Google AI Studio to **18+ adult mentors and adult leads only**, keep free AI Studio keys away from private team docs, and never share personal consumer AI logins across students.

## 2. Permissions and approval boundaries (3 minutes)

- [ ] **Keep AI clients in `default` (ask-before-write) permission mode.** Do not enable unattended auto-approve execution on student machines.
- [ ] **Confirm your email sending policy in `team-hq.yaml`.** Keep `adapters.email.policy: "draft-only"` (default: AI writes drafts only and humans send manually) OR, if your team opts into `policy: "approved-send"`, confirm `adapters.email.allowed_senders` lists the exact authorized roles (such as `["mentors"]` or `["mentors", "pr-lead"]`) matching `knowledge/people/roles.md`. Even under `approved-send`, every send requires exact `To`/`CC`/`Subject`/`Body`/`Attachments` review by an authorized role, and scheduled/unattended runs always stay strictly `draft-only`.
- [ ] **Review the "Alone vs. Ask Mentor First" boundaries with student captains:**

| Students can do independently | Requires explicit mentor approval first |
| :--- | :--- |
| Log meeting notes, outreach events, and shop inventory counts (`knowledge/`, `raw/`) | Sending **any** email or DM to a sponsor, donor, press contact, legislator, or school official (manual send under `draft-only`, or explicit approval by an authorized role in `allowed_senders` under opt-in `approved-send`) |
| Research local companies, grants, and competition opponents (TBA/Statbotics) | Making financial commitments, signing grant applications, or placing purchase orders (`purchase-request`) |
| Draft sponsor packets, social captions, pit sheets, and *FIRST* Impact outlines | Publishing website edits, public GitHub repos, Chief Delphi posts, or external social posts |
| Run read-only `memory-lint`, `inventory-audit`, `cad-design-review`, and `match-log-triage` | Changing robot CAN IDs, safety/disable behavior, autonomous routines, or merging main robot code |
| Export local Business Plan or Impact summary tables (`sponsor-impact-ledger`) | Opting in to share a sanitized win on IMC 4191's public `ADOPTERS.md` or Wall of Wins |

## 3. *FIRST*® YPP, AI attribution, and competition rules (4 minutes)

- [ ] **Enforce *FIRST* Youth Protection Program (YPP) two-deep communication.** Every external email involving students must CC a second screened adult mentor, Lead Coach, or official team role address (`info@teamXXXX.org`). Keep Discord, Slack, and WhatsApp discussions in visible group channels rather than isolated 1-on-1 adult-to-minor DMs.
- [ ] **Brief Impact and Awards students on *FIRST* AI attribution.** Under official *FIRST* guidance (*"Expanding the FIRST Toolbox with Artificial Intelligence"*), teams may use AI to organize, edit, or translate materials provided students remain the authors and give attribution (for example: *"Draft edited for structure with [AI tool] by Team XXXX students"*). Remind students that judges evaluate authentic community impact and student voice, never fabricated claims.
- [ ] **Brief CAD and Software leads on FRC Rule R303.** Because your OpenTeamHQ repo is private, never copy private pre-Kickoff robot CAD or code stored here onto the current season's competition robot unless that material was publicly available prior to Kickoff per FRC Rule R303.
- [ ] **Brief Strategy and Pit Crew on FRC Venue Rules E301 / R707.** Never run a team Wi-Fi router or local wireless hotspot at an FRC competition venue. Cache TBA/Statbotics data before leaving (`adapters/frc/frc_fetch.py`) and move scouting CSVs via QR codes or USB.
- [ ] **Set `impact_reminders` in `team-hq.yaml`.** Team number reporting is separate. It is off unless someone chooses **Yes** during setup. Local-only reminders to optionally share an OpenTeamHQ-assisted win appear at most once every 30 days inside `weekly-check` and `sponsor-impact-ledger`, and make clear that no Impact win has been shared by the reminder. Set `impact_reminders: false` if you want no local reminders.

## Next steps

Run the read-only guardrail check in [FIRST_MISSION.md](../FIRST_MISSION.md) with your student captains, distribute the one-page [Subteam Role Quickstart Cards](cards/), and customize [docs/IT_ADMIN_LETTER.md](IT_ADMIN_LETTER.md) if your school IT department needs domain whitelist requests.
