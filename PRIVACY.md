# OpenTeamHQ data privacy

23 December 2026 · Team 4191, İnanç Mechatronics Club

**Only your FRC team number will be shared with Team 4191 and added to the public OpenTeamHQ Adopters list on GitHub. Choose No to keep it private.** Sharing is on by default when you set up a team. You can install and use OpenTeamHQ either way. Read the [User agreement](USER_AGREEMENT.md) before continuing.

[Türkçe veri gizliliği](PRIVACY.tr.md) · [Türkçe kullanıcı sözleşmesi](USER_AGREEMENT.tr.md)

## 1. What setup sends

- Setup asks before it reports anything. Typing a number searches a local directory. Choosing No, leaving the installer number blank, canceling setup, opening a folder, using the demo and running unattended builds do not send a registration.
- If you leave sharing on, the Windows installer passes your choice to the app on this computer. The app checks for the registry when it first opens and sends the number once. If you set up a new workspace in the app, it reports only after the folder is created. The terminal installer waits for a successful build. Previously reported numbers do not need a second submission.
- The only application field sent to the Team 4191 registry at `https://openteamhq.imc4191.org/v1/adopters` is `team_number`. No name, location, workspace files, sponsor contacts, AI choices, usage statistics, GitHub account, device identifier or login travels in the registration. Network infrastructure necessarily handles connection details such as IP addresses. The registry application does not record them.
- A service account writes the number to [ADOPTERS.md](ADOPTERS.md) and `community/adopters.json` in the public GitHub repository. GitHub records the time of the commit. Anyone may connect a team number with its public identity. Number-only reports do not establish ownership, team size, active use or verified assistance.
- A local preference records your choice and result. If a connection fails, setup still works. The app does not queue a later retry. Check the list and use Settings to retry if needed. In a terminal, replace NUM with your own number in `node scripts/report-team.mjs --status NUM`. Use `--retry` to review the choice again. Choosing No cannot remove a prior public entry. See section 6 to request removal. Past commits, copies and public issues can remain visible.

## 2. Other information

The desktop app stores your drafts and team files locally. Keep shared folders private. There are no analytics trackers. AI review is separate from registration and shows the prompt before sending. Provider tools, browser clipboard history and cloud sync have their own privacy controls. Only send information your team has permission to share.

The detailed team profile, workshop confirmation and Impact Wall forms are separate, voluntary actions. A public GitHub issue can show the account that opened it and any information in it. Do not include any student's name, email, phone, address or private correspondence. The team-number registration does not open an issue on your behalf.

### Desktop preview

- Editing, local checks, records, the team lookup, review files and exports work offline. The app has no analytics service, automatic publication of drafts, automatic provider requests for draft content or automatic updates.
- The practice folder and recently opened folder path live in the local app profile. Team drafts, addresses and review history are plain files under `raw/private/openteamhq/drafts/`. If you share a draft with the team, a copy of its title, subject and body goes to `knowledge/comms/shared-drafts/`, which Git does not ignore. Ignore rules protect against accidental Git additions. They cannot protect a synced folder, a shared operating system login or an exported file.
- Opening AI connections or the review window checks local provider status. Sign-in uses the provider's usual flow. The optional Windows Google connector downloads an identified CLI release from Google only when requested. Provider software has its own network, retention, usage and account policies.
- A review requires the user to inspect the exact prompt and confirm permission. Direct reviews send that prompt to the chosen provider through its CLI or API. An Ollama review goes only to the Ollama service on this computer, and cloud-backed models are not offered. Browser handoff copies the prompt to the system clipboard and opens a fixed website. Clipboard history and sync may retain it. The app never auto-submits a browser conversation.
- The app excludes contact headers other than the subject, attachment files and discussions from prompts. Linked records and prior dismissals start off. A filter masks common contact and credential patterns in the selected text, but it cannot identify every private detail. Read the preview. Never include personal student information, private correspondence or secrets.
- ChatGPT sign-in uses a separate Codex profile on this computer. The existing Codex and Antigravity options use their own current accounts. A mentor's optional Gemini API key is kept in app memory for the session. Disconnect it before another operator takes over. Use separate operating system accounts on shared devices.
- A review packet can include contact fields and comments. A review exchange file includes only the selected draft's text, subject, title and file identifiers. A return file includes the reviewer label, comments and quoted passages. A private snapshot includes PR records and drafts. Choose a private destination for all of them. See the [desktop guide](desktop/README.md) for details.

### Optional Community Submissions (Organizational Data Only)
If your team voluntarily registers on `ADOPTERS.md`, shares a season win on `community/IMPACT_WALL.md`, or confirms workshop assistance:
- **Collected (team-level only):** FRC team number, public team nickname and country/region (from public *FIRST*, TBA, or Statbotics data), active season, selected packs and AI tools, approximate user count bucket (`1-5`, `6-15`, `16-30`, `30+`), voluntary aggregate totals (Cash, Grants, and In-Kind Fair Market Value with currency and FX date), in-kind category tags, and a short team quote.
- **Leave out** all personal identifiers, private sponsor details, financial documents and credentials.

---

## 3. Strict Org-Only Verification for Confidential (Mode-B) Impact Wins

Some teams want to help IMC 4191 document real ripple impact for *FIRST* Impact Award judges without showing their team number publicly on `community/IMPACT_WALL.md`.

To keep full compliance with Türkiye KVKK, GDPR, and COPPA (which regulate personal email addresses even for adults):
- **Mode A (Public Credited):** Submitted via the public GitHub Issue Form (`report-impact-win.yml`), using either the blank form with copy-pasted totals (keeps numbers out of browser URL history) or an optional pre-filled URL.
- **Mode B (Judge-Verified Confidential, team number hidden publicly):** Accepted **only** through non-personal organizational team channels:
  1. Official team role mailbox (`info@teamXXXX.org`, `sponsors@teamXXXX.org`, `mentors@teamXXXX.org`, never a personal name-based email), OR
  2. Official team GitHub Organization account, OR
  3. Public Chief Delphi post from the team's official account confirming an opaque reference ID.
- **Do not send personal emails, student names, or sponsor spreadsheets.** Any message containing personal student information is deleted immediately without logging.
- In `community/impact-wins.json`, Mode-B entries store `"team_number": null` and an opaque reference ID (such as `"PRIV-001"`). Only aggregate numbers, country/region, and verification status appear publicly.

---

## 4. Data Stored Locally Inside Your Team's Repo

When your team runs OpenTeamHQ locally (such as `knowledge/sponsors/pipeline.csv` or `knowledge/sponsors/impact-ledger.csv`):
- **Set your team's GitHub repository to PRIVATE** before adding sponsor contacts, outreach drafts, budgets, or meeting notes.
- Follow `AGENTS.md` and `docs/MENTOR_CHECKLIST.md`: keep student PII out of Markdown notes, use `[Name / Subteam]` workstation attribution without sharing personal consumer AI logins, and review every `/share-impact-win` preview with a mentor before submitting.
- Choose age-appropriate AI platforms (see `docs/HOW_TO_SETUP.md` for 13+ student-safe options versus 18+ mentor-only platforms and training opt-out steps).

---

## 5. *FIRST* Youth Protection Program (YPP) Support Rules

- All OpenTeamHQ community support happens in public channels only (Chief Delphi release thread, GitHub Issues, GitHub Discussions). IMC 4191 students and mentors never request 1-on-1 private direct messages with minors for setup help or impact verification.
- All live virtual onboarding workshops are supervised by at least two YPP-screened adult mentors (two-deep leadership), require zero student PII registration, and share presenter screens or slides only (never minor faces or names).

---

## 6. Opt Out or Remove Your Team Anytime

`ADOPTERS.md`, `community/IMPACT_WALL.md`, `community/adopters.json`, and `community/impact-wins.json` are public team-level Git records. To request removal from the current listing, choose the Adopters option and leave the season filter at “all” for a number-only entry. A public issue shows your GitHub identity. An authorized mentor may use an organizational account.

1. **Automated GitHub removal (Adopters and Impact Wall):** Open **[Opt Out / Remove Team Data](https://github.com/Inanc-Mechatronics-Club-4191/OpenTeamHQ/issues/new?template=remove-team-data.yml)**. Our GitHub Action removes matching entries from `ADOPTERS.md`, `community/adopters.json`, `community/IMPACT_WALL.md`, and `community/impact-wins.json`, recalculates `community/stats.json`, and closes the issue with confirmation.
2. **Confidential Mode-B judge binder deletion:** If your team confirmed a confidential Mode-B record via your official organizational mailbox (`info@teamXXXX.org`, `sponsors@teamXXXX.org`, or `mentors@teamXXXX.org`), reply from that same organizational mailbox requesting deletion from IMC 4191's private judge binder.
3. **Disable local share reminders:** Set `impact_reminders: false` in your local `team-hq.yaml` to turn off local-only win-sharing prompts permanently while keeping all local skills working.

---

## Trademark and Non-Affiliation Disclaimer

*FIRST*®, *FIRST*® Robotics Competition, and *FRC*® are registered trademarks of For Inspiration and Recognition of Science and Technology (*FIRST*). OpenTeamHQ is an independent, student-created open-source project by IMC 4191 and is not affiliated with, endorsed by, or sponsored by *FIRST*.
