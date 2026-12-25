# OpenTeamHQ Community Registry and Impact Ledger (`community/`)

This folder holds the permanent, Git-auditable, zero-PII ledger behind `ADOPTERS.md`, `community/IMPACT_WALL.md`, live Shields.io badges, offline team lookup during `INSTALL.md`, and the Electronic *FIRST* Impact Award Documentation Form exporter.

## Files

| File | Purpose | Updated By |
| :--- | :--- | :--- |
| `IMPACT_WALL.md` | Native GitHub Markdown dashboard of summary KPIs, country counts, public Wall of Wins, and workshops. | `.github/workflows/process-adopter.yml` and `process-impact-win.yml` |
| `teams-index.json` | Compact FRC team index (`[nickname, city, state_prov, country]`) read locally by AI tools during `INSTALL.md` with zero API keys. | `.github/workflows/build-teams-index.yml` |
| `adopters.json` | `setup_reports` contains public team numbers from setup, where the team chose Yes. `teams` contains optional profiles. Only profiles supply data to country and user estimates. |
| `impact-wins.json` | Sanitized, mentor-reviewed sponsorship, grant, and in-kind milestones (Cash, Grants, and Fair Market Value separated). | `.github/workflows/process-impact-win.yml` |
| `workshops.json` | Log of live YPP-supervised virtual onboarding workshops and mutual confirmations of direct help. | Maintainers and `workshop-confirmation.yml` |
| `stats.json` | Aggregated counts and Shields.io endpoint badge JSON regenerated on every update. | Workflows |
| `COLLABORATION_LETTER_TEMPLATE.md` | Printable reciprocal International *FIRST* Collaboration and Open-Source Impact Letter for both teams' Impact binders. | Static template |

## Data Integrity and Judging Rules

1. **Zero student PII:** Never commit student names, personal emails, phone numbers, IP addresses, or private sponsor contact lists into this folder. See [`../PRIVACY.md`](../PRIVACY.md).
2. **Strict *FIRST* Impact Award Definitions:** Self-reported GitHub Issue wins default to `Provided Published Resources`. Direct help is recorded separately, only when linked to a documented `workshop_id` or direct-aid record in `workshops.json` and `direct_assistance_confirmed: true`.
3. **Anti-double-counting:** Adopters deduplicate by `team_number` (appending new seasons to `active_seasons`). Milestones use `milestone_id` plus `is_season_cumulative` so an end-of-season roll-up replaces mid-season entries for the same `(season, team_number)`.
4. **Outlier review:** Any single milestone over $25,000 USD total or $10,000 USD in-kind FMV is recorded with `status: "pending_mentor_review"` and excluded from headline totals until verified via an official team channel.
5. **Financial separation:** Cash sponsorships, competitive grants, and Fair Market Value (FMV) in-kind materials or services stay in three separate fields with original currency and FX date provenance.

## Generating the Judge Evidence Dossier

Run locally (zero dependencies, Node 18+):

```bash
node scripts/export-impact-dossier.mjs
```

This writes a judge-ready Markdown dossier mapped to sequential Documentation IDs (`ID-001` through `ID-NNN`) in `community/IMPACT_DOSSIER.md` (or `--out <path>`).
