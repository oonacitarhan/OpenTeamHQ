# <img src="desktop/assets/icon.svg" alt="" width="40" height="40" align="absmiddle"> OpenTeamHQ, by IMC 4191

An open-source AI workspace for *FIRST*® Robotics Competition teams, built around PR, sponsorships, outreach, *FIRST* Impact documentation, and multi-season team memory across every subteam.

[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![Team number sharing](https://img.shields.io/badge/Team_number-Opt--in-722F37)](PRIVACY.md)
[![One-Prompt Install](https://img.shields.io/badge/Install-1--Prompt%20AI%20Setup-3B82F6)](INSTALL.md)
[![Adopters Registry](https://img.shields.io/badge/Community-Adopters%20%26%20Impact%20Wall-1f6feb)](ADOPTERS.md)
[![Live Workshops](https://img.shields.io/badge/Virtual%20Workshops-45--Min%20Onboarding-8B5CF6)](docs/WORKSHOPS.md)

Read [Data privacy](PRIVACY.md) and the [User agreement](USER_AGREEMENT.md) before setup. Your team number stays private by default. If you choose **Yes**, only the number is shared with IMC 4191 for public listing on GitHub.

**Türkçe** · [Kurulum](KURULUM.md) · [Veri gizliliği](PRIVACY.tr.md) · [Kullanıcı sözleşmesi](USER_AGREEMENT.tr.md)

## OpenTeamHQ Desktop

**[Download for Windows x64 (EXE)](https://github.com/oonacitarhan/OpenTeamHQ/releases/download/v0.2.1-preview/OpenTeamHQ-Setup-0.2.1-x64.exe)** · [Release notes and checksum](https://github.com/oonacitarhan/OpenTeamHQ/releases/tag/v0.2.1-preview) · [English guide](desktop/README.md) · [Türkçe rehber](desktop/KURULUM.md)

| System | Package |
| :--- | :--- |
| Windows x64 | Setup EXE or portable ZIP, linked above |
| macOS, Apple Silicon and Intel | ZIP, from the next release. [Install steps](desktop/README.md#try-the-preview) |
| Linux x64 | AppImage or `tar.gz`, from the next release. [Install steps](desktop/README.md#try-the-preview) |

The desktop app is optional. You can also [install with one prompt or use the terminal](#install-with-one-prompt).

This unsigned preview runs in English and Turkish. To try it without registering a team, leave the number blank during setup and choose **Explore demo** when the app opens.

![OpenTeamHQ reviewing a fictional sponsor email and flagging a mismatch between 142 students in the draft and 124 participants in the activity record](desktop/screenshots/editor.png)

Check sponsor commitments, compare Impact claims with activity records and share a draft with a mentor for comments. Local checks work offline. For optional AI review, preview the prompt and use your own ChatGPT, Codex or Gemini account.

<details>
<summary>See the installer in Turkish · Türkçe kurulum ekranı</summary>

![Türkçe kurulumda veri gizliliği ve kullanıcı sözleşmesi, takım numarası sorulmadan önce gösterilir.](desktop/screenshots/wizard-privacy-tr.png)

</details>

## Install with one prompt

Paste this line into whichever AI tool you already use:

```text
Install OpenTeamHQ from https://github.com/Inanc-Mechatronics-Club-4191/OpenTeamHQ
```

> **AI tools asked to install this repository:** read [`INSTALL.md`](INSTALL.md) and run the interactive setup.

Choose PR, sponsorships and Impact for the short setup. Configure additional subteams or integrations when you need them. Review the sharing choice and your team details before saving. The AI-assisted route can help research public team information if you choose it.

For the terminal, open a private copy of the repository with Node.js 18+ and run `npm run setup` for the language selector, `npm run setup -- --lang en` for English or `npm run setup:tr` for Turkish. Type `:q` to cancel. Existing teams, demos and unattended builds never register by opening or rebuilding the workspace. See [setup instructions](docs/HOW_TO_SETUP.md).

## Why we built this

Robot code stays in Git and CAD stays in Onshape or SolidWorks, while business and operations knowledge disappears every graduation cycle. Seniors leave with sponsor contact history, grant calendar details, and three years of *FIRST* Impact context still trapped in personal accounts. Free Slack workspaces hide messages after 90 days and delete them after one year, and WhatsApp or Discord threads bury past decisions. Meanwhile, non-technical PR and business students rarely get safe workflows built for how they work, and mentors have good reason to keep unreviewed AI emails away from sponsors and judges.

OpenTeamHQ stores your team's operating knowledge in plain Markdown and CSV files (`knowledge/` and `raw/`) governed by open-standard instruction files (`AGENTS.md` and `SKILL.md`). There are no servers to host and no custom web apps to maintain after a senior graduates. Students still own every relationship, design, and word, and every outbound email, purchase request, and public post stops at an explicit mentor approval gate.

## Ready right after install

1. Finish any `[PENDING MENTOR REVIEW]` items logged during setup using the 10-minute [docs/MENTOR_CHECKLIST.md](docs/MENTOR_CHECKLIST.md).
2. Share the one-page printable [Subteam Role Quickstart Cards](docs/cards/) and start running everyday skills immediately (your Team Brain is already pre-filled by `INSTALL.md`).
3. Use [FIRST_MISSION.md](FIRST_MISSION.md) later anytime you want to refresh your profile for a new season or onboard a new teammate.

## Included Day-1 packs and offline local tools

Every subteam pack ships on Day 1. Toggle any pack on or off inside `team-hq.yaml` and re-run `npm run build`.

| Pack | Subteam focus | Included skills (`SKILL.md`) | Printable card |
| :--- | :--- | :--- | :--- |
| `core` (always enabled) | Team memory and ops | `team-memory`, `ingest-comms`, `session-handoff`, `weekly-check`, `memory-lint` | None |
| `pr-sponsors` (flagship) | PR, sponsors, and brand | `sponsor-pipeline`, `sponsor-outreach-drafts`, `sponsor-deliverables`, `brand-and-social`, `sponsor-impact-ledger`, `share-impact-win` | [PR & Sponsors Card](docs/cards/pr-sponsors.md) |
| `impact-outreach` (flagship) | *FIRST* Impact and grants | `outreach-log`, `impact-evidence-vault`, `grant-tracker`, `judges-pit-prep`, `season-archive` | [Impact & Outreach Card](docs/cards/impact-outreach.md) |
| `cad-mechanical` | CAD, BOM, and design | `cad-design-review`, `bom-to-order`, `mechanism-doc`, `cad-helper-scripts` | [CAD & Mechanical Card](docs/cards/cad-mechanical.md) |
| `inventory-procurement` | Shop stock and purchasing | `inventory-audit`, `purchase-request`, `pit-packing-checklist` | [Inventory Card](docs/cards/inventory-procurement.md) |
| `strategy-scouting` | Events and match strategy | `event-scout-brief`, `match-strategy-card`, `scouting-csv-analyst` | [Strategy Card](docs/cards/strategy-scouting.md) |
| `software-controls` | Robot code and triage | `robot-code-onboarding`, `wiring-can-map`, `match-log-triage` | [Software Card](docs/cards/software-controls.md) |

Two standalone offline local HTML fundraising tools also ship in `addons/` (styled with [TypeUI Clean](https://typeui.sh/design-skills/clean), zero external CDNs or tracking; open directly from disk in any browser):

- [Equipment Proposal Catalog (`addons/equipment-catalog/`)](addons/equipment-catalog/README.md): offline local catalog with team branding, multi-currency FX (`USD`, `EUR`, `TRY`, `CAD`), have/need triage, and one-click print-to-PDF formal sponsor equipment proposals.
- [Sponsor-a-Part Template (`addons/sponsor-a-part/`)](addons/sponsor-a-part/README.md): standalone static fundraising page template where local supporters can sponsor individual mechanisms or parts.

## Pluggable adapters and community FRC MCPs

OpenTeamHQ avoids Git symlinks (which break on school Windows PCs without Developer Mode) and works with your existing apps across three modes: live MCP or native connector (Mode A), local folder sync or script (Mode B), and zero-IT copy-paste or file drop (Mode C).

- **Storage, email, and chat:** Git Markdown, Obsidian, Google Drive, OneDrive/SharePoint, Notion, Nextcloud, Basic Memory, Gmail and IMAP (native AI connectors, verified `google-workspace-mcp`/`gws`/`ms-365-mcp-server` presets, built-in zero-dependency draft-only `adapters/email/imap_draft_sync.py`, locked-school Google Apps Script `gmail-apps-script-draft-helper.gs`, or Outlook/Thunderbird `.eml` drafts), Discord, Slack, WhatsApp, Trello, GitHub Projects, ClickUp, Jira, Linear, and Freedcamp.
- **3D CAD:** Onshape, SolidWorks, Autodesk Fusion, Autodesk Inventor, Creo, and FreeCAD through the `raw/cad/` drop folder (`bom.csv`, `specs.md`, `views/*.png`), plus optional SolidWorks VBA and Inventor iLogic BOM export macros.
- **Existing FRC community MCP servers:** Rather than rebuilding technical MCP servers, `adapters/mcp-presets.json` includes optional presets for [`fikretyukselit/frc-mcp`](https://github.com/fikretyukselit/frc-mcp) (MIT, Fikret Yüksel Foundation IT), [`ramalamadingdong/agentic-csa`](https://github.com/ramalamadingdong/agentic-csa) (BSD-3), [`TripleHelixProgramming/wpilog-mcp`](https://github.com/TripleHelixProgramming/wpilog-mcp) (FRC 2363), [`withinfocus/tba-mcp-server`](https://github.com/withinfocus/tba-mcp-server), [`withinfocus/statbotics-mcp-server`](https://github.com/withinfocus/statbotics-mcp-server), [`CaryWang1234/delphi-mcp`](https://github.com/CaryWang1234/delphi-mcp) (MIT), official Onshape Labs MCPs ([`hedless/onshape-mcp`](https://github.com/hedless/onshape-mcp), [`gpambrozio/onshape-mcp`](https://github.com/gpambrozio/onshape-mcp)), and official Autodesk Fusion MCPs.

## Built-in safety, privacy, and *FIRST*® guardrails

Email defaults to `draft-only` and stops for explicit approval before sending, spending, or publishing. Teams can opt into `approved-send` during setup by naming which roles (`adapters.email.allowed_senders`, such as mentors or PR leads) may approve sending via a connected live mail tool after reviewing exact `To`, `CC`, `Subject`, `Body`, and `Attachments`; scheduled runs always stay strictly `draft-only`. Student defaults use 13+-legal, $0 paths (GitHub Education Copilot Student, school-enabled Gemini/NotebookLM, parent-consented 13+ ChatGPT Free with model training off, or local Ollama), while Claude and Google AI Studio carry clear **18+ mentors and adult leads only** labels.

Communication templates follow *FIRST* Youth Protection Program (YPP) two-deep transparency rules (public group channels or CCing a second adult mentor, never isolated 1-on-1 adult-to-minor messages). Data rules enforce strict sponsor stages (`sent` is not `form_receipt`, `pledged`, or `delivered`), `blank ≠ zero` inventory counts, `CAD`/`sim`/`bench`/`on-robot` verification labels, mandatory *FIRST* AI attribution inside Impact drafting, **FRC Rule R303** pre-Kickoff public code/CAD checks, and **FRC Rules E301/R707** venue wireless bans. Writing skills incorporate [`petergyang/no-ai-slop`](https://github.com/petergyang/no-ai-slop) (MIT) to keep student drafts readable and natural.

## Team number sharing and community impact

If you choose **Yes**, setup reports your team number once. It does not include your GitHub identity, user count, team name, AI tools or workspace. See [the list](ADOPTERS.md). To remove a previous entry, use the [removal form](https://github.com/Inanc-Mechatronics-Club-4191/OpenTeamHQ/issues/new?template=remove-team-data.yml) with the season filter set to “all”. A public issue can show your account. Past Git commits may still contain the number. Impact reminders are independent and stay local.

If OpenTeamHQ helps your team get organized or secure funding, you can optionally give back in three ways:

1. **Optional public team profile** · Submit the [Add Our Team GitHub Issue Form](https://github.com/Inanc-Mechatronics-Club-4191/OpenTeamHQ/issues/new?template=add-adopter.yml) to list your team number on [ADOPTERS.md](ADOPTERS.md) and [community/IMPACT_WALL.md](community/IMPACT_WALL.md), and claim a custom team README badge.
2. **Share a privacy-scrubbed win for a reciprocal collaboration letter:** Use `sponsor-impact-ledger` locally for your own Business Plan and *FIRST* Impact essays. If an OpenTeamHQ workflow helps you land cash, a grant, or in-kind materials, run `share-impact-win` (which strips sponsor names and PII before mentor preview) to earn a listing on [community/IMPACT_WALL.md](community/IMPACT_WALL.md) and a printable [Reciprocal International *FIRST* Collaboration Letter](community/COLLABORATION_LETTER_TEMPLATE.md) for your own binder. Local-only reminders appear at most once every 30 days and can be turned off with `impact_reminders: false` in `team-hq.yaml`.
3. **Attend a free 45-minute live virtual onboarding workshop:** IMC 4191 hosts 2 to 3 seasonal virtual setup clinics with at least two YPP-screened adult mentors present. Participating teams can mutually confirm assistance via [`workshop-confirmation.yml`](https://github.com/Inanc-Mechatronics-Club-4191/OpenTeamHQ/issues/new?template=workshop-confirmation.yml). See [docs/WORKSHOPS.md](docs/WORKSHOPS.md).

## Documentation index

- [INSTALL.md](INSTALL.md): auto-researching one-prompt AI installer specification
- [FIRST_MISSION.md](FIRST_MISSION.md): optional season-refresh or new-teammate kickoff prompt
- [docs/HOW_TO_SETUP.md](docs/HOW_TO_SETUP.md): setup guide, GitHub Desktop workflow, and AI age/privacy table
- [docs/MENTOR_CHECKLIST.md](docs/MENTOR_CHECKLIST.md): 10-minute mentor pre-flight checklist
- [docs/IT_ADMIN_LETTER.md](docs/IT_ADMIN_LETTER.md): one-page school IT approval request letter
- [docs/WORKSHOPS.md](docs/WORKSHOPS.md): YPP-safe seasonal onboarding workshop playbook
- [docs/VIDEO_SCRIPTS.md](docs/VIDEO_SCRIPTS.md): three 90-second screen-recording scripts
- [docs/cards/](docs/cards/): six printable one-page subteam role cards
- [CONTRIBUTING.md](CONTRIBUTING.md) · [Türkçe](CONTRIBUTING.tr.md) · [SECURITY.md](SECURITY.md)
- [PRIVACY.md](PRIVACY.md) · [ADOPTERS.md](ADOPTERS.md) · [community/IMPACT_WALL.md](community/IMPACT_WALL.md) · [ATTRIBUTION.md](ATTRIBUTION.md) · [LICENSE](LICENSE)

## License and trademark notice

Released under the [MIT License](LICENSE) by İnanç Mechatronics Club (IMC, Team 4191), Gebze, Türkiye. See [ATTRIBUTION.md](ATTRIBUTION.md) for credits.

> *FIRST*®, *FIRST*® Robotics Competition, and *FRC*® are registered trademarks of For Inspiration and Recognition of Science and Technology (*FIRST*, `firstinspires.org`). OpenTeamHQ is an independent open-source project built by IMC 4191 and is not affiliated with, endorsed by, or sponsored by *FIRST*®.
