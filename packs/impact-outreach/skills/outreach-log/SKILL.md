---
name: outreach-log
description: Record community outreach, STEM workshops, FLL/FTC mentoring, robot demos, and advocacy activities in knowledge/outreach/events.csv with strict official FIRST Impact Definitions, non-inflated counts, and YPP privacy hygiene.
---

# Outreach Event Log (`outreach-log`)

Use this skill immediately after any demo, STEM workshop, classroom visit, FLL/FTC/FRC mentoring session, legislative/community advocacy meeting, or published open-source release so your team never scrambles to reconstruct numbers in February.

## Canonical Local Record (`knowledge/outreach/events.csv`)

Log one row per completed event or milestone using `memory.read` / `memory.write` (`event_id, season, date, title, first_category, hours, people_reached, teams_impacted, evidence_id, verification_notes`):
- `event_id` (e.g., `OUT-2027-001`)
- `season` (e.g., `2027`)
- `date` (`YYYY-MM-DD`)
- `title` — Event name & partner organization (school, library, museum, NGO, company, team #)
- `first_category` — Map strictly to official *FIRST* Impact Award Definitions (see below)
- `hours` — Total student volunteer hours
- `people_reached` — Tangible participants only (state counting method in `verification_notes`: sign-in count, class roster, or verified headcount—**never** count passive hallway passersby or raw social impressions!)
- `teams_impacted` — Exact count of FLL/FTC/FRC teams impacted (note specific team numbers in `verification_notes`)
- `evidence_id` — Linked `ID-###` row in `knowledge/impact/evidence-matrix.md`
- `verification_notes` — Counting method, mutual-confirmation status (`confirmed`/`pending`/`n/a` for `Started`/`Sustained`/`Mentored`), primary proof pointer (zero minor PII!), and `[Name / Subteam]` attribution.

## Strict Official *FIRST* Impact Definitions Gate

Never misclassify an event to inflate metrics—experienced *FIRST* judges audit these definitions rigorously:
- **`Started`:** Your team provided significant financial, organizational, or mentoring resources to launch a brand-new *FIRST* team (FLL/FTC/FRC) **AND** the started team agrees.
- **`Mentored`:** Ongoing, regular direct guidance to a *FIRST* team across a season **AND** the mentored team agrees.
- **`Sustained`:** The other team would likely not have continued to exist without your efforts, competes in an official event this season, **AND** agrees that you sustained them.
- **`Hosted`:** Your team did the majority of an event's planning and on-site work, held primary accountability, and involved both mentors and students.
- **`Supported`:** Multiple team members helped plan an event or volunteered for the entire event.
- **`Provided Published Resources`:** Created *FIRST*-program-specific technical or non-technical resources (guides, code, workshops, open-source tools) and published/presented them publicly.
- **`Reached`:** Tangible interaction or observation regarding your team's program backed by reliable logs (distinct from passive booth traffic).
- **`Advocated`:** Direct engagement with government officials, school boards, or policymakers to expand STEM/*FIRST* access, legislation, or funding.

`Assisted` is not in the August 2026 definitions. Record one-off help in `verification_notes`, and ask the team to reclassify older `Assisted` rows by what actually happened.

## Guardrails

- **Planned != Completed:** Never log a proposed pilot or scheduled future workshop as completed outreach. Put upcoming events in `knowledge/open-loops.md` and log them in `events.csv` only after they happen.
- **Youth Privacy (YPP / COPPA / GDPR / KVKK):** Never commit student attendee lists containing minors' full names, parent phone numbers, or personal emails into `knowledge/outreach/` or `raw/`. Store aggregate headcounts, school/team names, and role-level confirmation references only.
- **3-Year Continuity:** Tag recurring annual programs with a consistent program slug so `impact-evidence-vault` can demonstrate sustained multi-year impact.
