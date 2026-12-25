---
name: season-archive
description: Run the annual post-season & senior-graduation handoff ritual to capture retiring student knowledge, reconcile final sponsor/outreach ledgers, archive the season cleanly, and prepare next year's rookie-ready baseline.
---

# Annual Season Archive & Senior Handoff (`season-archive`)

Use this skill after your final competition of the season (typically April–June) before seniors graduate and summer begins. Preventing institutional amnesia when seniors leave is the #1 predictor of long-term FRC sustainability.

## Step 1: Senior Graduation Knowledge Capture Interview

Run structured 15-minute exit interviews with graduating leads (PR, Sponsorship, Impact, Mechanical/CAD, Controls/Software, Strategy, Operations) and archive sanitized notes via `ingest-comms`:
- **Sponsor & Community Relationships:** Document every warm contact angle, sponsor preference, renewal timing, and school/booster paperwork quirk, and explicitly reassign `owner_role` in `knowledge/sponsors/pipeline.csv` to a returning underclassman.
- **Handover list:** If `knowledge/people/handover.csv` exists (`role_id, role, person, leaving_season, backup, handed_over_from, handover_date`), start from the roles with a `leaving_season` and no `backup`. First names or initials only. List the work, never rate the person.
- **What Worked vs Never Repeat:** Record top 5 season wins and top 5 painful mistakes (vendor lead times, customs delays, mechanism reliability lessons, print cutoffs) into `knowledge/decisions/YYYY-season-retrospective.md`.
- **Credentials & Accounts Inventory (Zero Secrets in Git):** Verify with the lead mentor that club-owned accounts (GitHub org, official team email, CAD org, cloud drive, domain renewals, *FIRST* Dashboard) are owned by permanent club or mentor roles, never stranded on a graduating senior's personal school email.

## Step 2: Reconcile Final Season Ledgers

1. Run `memory-lint` to close or roll over stale items in `knowledge/open-loops.md` and verify zero PII/secrets entered the repository.
2. Finalize `knowledge/sponsors/impact-ledger.csv` for the closed season (verify every `pledged` sponsor was reconciled to `delivered` or updated, confirm FMV bases, and run `sponsor-impact-ledger` `/sponsor-summary` to save `knowledge/sponsors/season-YYYY-summary.md`).
3. Verify `sponsor-deliverables` end-of-season thank-you letters and robot-logo photos were sent (mentor-approved) to every sponsor.
4. Finalize `knowledge/outreach/events.csv`, `knowledge/outreach/grants.csv`, and `knowledge/impact/evidence-matrix.md` so next season's 3-year *FIRST* Impact window starts cleanly pre-populated.
5. Update `knowledge/team-profile.md` with dated season results, official *FIRST* awards, and incoming subteam leads (`knowledge/people/roles.md`).

## Step 3: Freeze Season Snapshot & Clean Slate

- Create a concise `knowledge/decisions/YYYY-season-archive.md` linking the season's sponsor summary, outreach totals, robot specs, and top lessons learned, and add it to `knowledge/INDEX.md`.
- Reset `knowledge/open-loops.md` to off-season priorities (summer sponsor renewals, fall grant deadlines, rookie training schedule, domain/software renewals).

## Step 4: Optional End-of-Season Community Impact Check-In (100% Local & Opt-In)

Check `team-hq.yaml` (`impact_reminders`, defaults to `true`; skip completely if `false`):
- Inspect `knowledge/sponsors/impact-ledger.csv` locally for any `direct_assist` or `workflow_assisted` wins from the completed season.
- If any exist, append this transparent closing reminder (zero automatic network calls):
  > *End-of-season note: Congrats on wrapping up the season. Win details stay in your ledger unless you and your mentor choose to share them. If OpenTeamHQ helped your students land sponsors, grants, or in-kind materials this season, consider running `share-impact-win` (`is_season_cumulative: true`) with your mentor to share an anonymized season summary to `community/IMPACT_WALL.md` via GitHub Issue (zero sponsor names or student PII) and request a printable Reciprocal International FIRST Collaboration Letter for next year's Impact binder. Set `impact_reminders: false` in `team-hq.yaml` to silence this reminder permanently.*
