---
name: share-impact-win
description: Privacy-scrubbed, strictly opt-in pure-GitHub workflow that filters ONLY OpenTeamHQ-assisted wins from impact-ledger.csv, strips all sponsor names and PII, shows an exact mentor preview, and emits a blank or pre-filled GitHub Issue link or strict org-only Mode-B template.
---

# Share a Verified Impact Win (`share-impact-win`)

OpenTeamHQ is a free open-source tool built by FRC Team 4191 (IMC). Sharing anonymized funding, sponsorship, grant, or material wins is a kind, optional request in return that helps IMC 4191 improve the toolkit and document real *FIRST* community impact on `community/IMPACT_WALL.md`, while giving your team a printable **Reciprocal International *FIRST* Collaboration Letter** (`community/COLLABORATION_LETTER_TEMPLATE.md`) for your own Impact binder.

**Win privacy.** This skill sends no win details or personal information automatically (no sponsor names, no student names, no personal emails, and no private files). This skill never sends automatic network requests and uses no external website or server. Everything stays 100% local until you and your mentor review the sanitized text and choose to submit, and any opted-in team can delete its records anytime via `remove-team-data.yml`.

## Step 1: Strict Local Filter and Privacy Firewall

1. Read `team-hq.yaml` and `knowledge/sponsors/impact-ledger.csv` via `memory.read`.
2. **Filter ONLY OpenTeamHQ-assisted rows:**
   - Include ONLY rows where `attribution` is `direct_assist` or `workflow_assisted` (skipping any `EXAMPLE-ROW` starter lines).
   - Strictly exclude ALL `unassisted` rows (pre-existing legacy sponsors or unrelated funding). Never inflate community impact numbers.
   - Ask whether the team is submitting an incremental milestone (`is_season_cumulative: false`, filtering `shared_to_openteamhq == false`) or a full-season cumulative update (`is_season_cumulative: true`, which replaces earlier totals for `(season, team_number)` to prevent double-counting).
3. **Strip ALL private data automatically:**
   - Remove every `internal_ref`, sponsor company name, private `notes`, contact name, email, phone number, bank or invoice detail, and student name.
   - Aggregate strictly into three separate USD buckets by `type` (`cash`, `grant`, `in_kind_fmv`) with FX provenance:
     - `cash_sponsorships_usd`
     - `grants_usd`
     - `in_kind_fmv_usd`
     - `original_currency` formatted as `CURRENCY | ORIGINAL_TOTAL | FX_DATE` (e.g., `USD | 4500 | 2027-02-14`)
   - Collect generic `in_kind_categories` tags only (e.g., `cnc_aluminum_stock, banner_printing`) and an honest 1 to 3 sentence `how_hq_helped` summary with zero student PII or private sponsor contacts, crediting the adopting team's students 100%.

## Step 2: Choose Visibility Mode and Present Exact Mentor Preview

Display the exact sanitized summary table in chat and ask the student to review it with their mentor or team lead before taking any action. Present all three visibility options:

1. **Mode A: Public Spotlight (`public_credited`):** Lists `FRC Team XXXX`, country/region, aggregate USD buckets, and the 1 to 3 sentence quote on `community/IMPACT_WALL.md` (with link back to your team in `ADOPTERS.md`).
2. **Mode B: Judge-Verified Confidential (Strict Org-Only Channel, Team # Hidden Publicly):**
   - Counted publicly only as an anonymous regional aggregate (or kept completely off `community/IMPACT_WALL.md`).
   - Do NOT put your team number in a public GitHub Issue if you want Mode B.
   - For maximum KVKK, GDPR, and COPPA compliance, verify confidentially for *FIRST* judges ONLY through a non-personal organizational team channel (zero personal student or mentor emails, zero web forms, zero web servers):
     - Official team role mailbox (`info@teamXXXX.org`, `sponsors@teamXXXX.org`, or `mentors@teamXXXX.org`)
     - Official team GitHub Organization account
     - Official team Chief Delphi account post
   - Output a clean **Org-Only Mode-B Verification Block** containing ONLY `Team #`, `Season`, `Country/Region`, `Cash / Grants / In-Kind FMV USD + FX Date`, `Attribution Tier`, `Optional Workshop ID`, and `Mentor/Lead Confirmation Statement` (zero personal names or personal emails).
3. **Mode C: Fully Anonymous Aggregate (`anonymous_aggregate`):** Leaves `team_number` blank; counts only Country/Region and aggregate USD totals (tagged `unverified_anonymous` for judge transparency).

## Step 3: Emit Pure-GitHub Submission Options (Zero Auto-Submit)

Read `upstream.repo` from `team-hq.yaml` (default: `Inanc-Mechatronics-Club-4191/OpenTeamHQ`).

- **For Mode A (`public_credited`) or Mode C (`anonymous_aggregate`), output BOTH options:**
  1. **Recommended privacy-first option (Blank GitHub Issue Form + Copy-Paste Block):** Provide the plain blank Issue Form URL so aggregate totals never appear in browser URL history, followed by a clean field-by-field copy-paste block for mentor review:
     ```text
     https://github.com/Inanc-Mechatronics-Club-4191/OpenTeamHQ/issues/new?template=report-impact-win.yml
     ```
  2. **Optional 1-click Pre-Filled GitHub Issue Form URL:** Emit a URL-encoded `https://github.com/Inanc-Mechatronics-Club-4191/OpenTeamHQ/issues/new?template=report-impact-win.yml&...` link containing ONLY sanitized aggregate fields (`title`, `visibility`, `team_number`, `season`, `country`, `is_season_cumulative`, `attribution_tier`, `cash_sponsorships_usd`, `grants_usd`, `in_kind_fmv_usd`, `original_currency`, `in_kind_categories`, `estimated_hours_saved`, `workshop_id`, `how_hq_helped`).
     - GitHub Issue Form `dropdown` fields pre-select ONLY when URL-encoded with the exact verbatim option text from upstream `.github/ISSUE_TEMPLATE/report-impact-win.yml` (copied verbatim below so adopted workspaces without upstream issue templates still build valid links):
       ```text
       visibility:
         public_credited (Show our FRC Team # publicly on the Wall of Wins)
         anonymous_aggregate (Exclude Team # — count only Country/Region + USD totals)
       is_season_cumulative:
         false (Individual new milestone — add to season total)
         true (Full-season cumulative total — replaces earlier entries for this season)
       attribution_tier:
         direct_assist (Outreach pitch, sponsor packet, grant draft, or prospect list built with OpenTeamHQ)
         workflow_assisted (Pipeline follow-ups, deliverables, or renewal tracking managed in OpenTeamHQ)
       ```
     - Leave `workshop_id` blank unless the team attended a live IMC 4191 onboarding workshop or direct assistance session (self-service open-source usage is classified as `Provided Published Resources` under official *FIRST* Definitions; direct help needs a logged session plus mutual confirmation and is not a *FIRST* definition).
     - Leave all confirmation checkboxes unchecked so the mentor or team lead actively reviews and ticks them on GitHub.
- **For Mode B (Confidential Org-Only):** Output only the Org-Only Mode-B Verification Block and point the mentor to `PRIVACY.md` to confirm from an official organizational channel.

## Step 4: Reciprocal Collaboration Letter and Local Ledger Update

- Remind the team that any verified submission (or open-source contribution) qualifies for IMC 4191's printable **Reciprocal International *FIRST* Collaboration Letter** (`community/COLLABORATION_LETTER_TEMPLATE.md` in upstream `OpenTeamHQ`), which they can include in their own *FIRST* Impact or Engineering Inspiration binder.
- Only after the student or mentor confirms they submitted the milestone, update the included rows in `knowledge/sponsors/impact-ledger.csv` to `shared_to_openteamhq = true` (recording the date in `notes`) so future runs do not double-count them.

## Opting Out or Removing Previously Shared Data

Sharing is always reversible:
- **Stop local reminders:** Set `impact_reminders: false` in `team-hq.yaml`. Your local `sponsor-impact-ledger` keeps working with zero share nudges.
- **Remove previously shared team records (after opting in):** Open the 1-click GitHub Issue Form at `https://github.com/Inanc-Mechatronics-Club-4191/OpenTeamHQ/issues/new?template=remove-team-data.yml` to remove your team from `ADOPTERS.md`, `community/IMPACT_WALL.md` and `community/impact-wins.json`, or all public records. A GitHub Action processes the removal automatically.
- **Remove confidential Mode-B records:** If your team submitted a private judge-binder confirmation via an official organizational channel, reply from that same official team role mailbox (`info@teamXXXX.org`, `sponsors@teamXXXX.org`, or `mentors@teamXXXX.org`) requesting deletion from IMC 4191's private judge binder.
