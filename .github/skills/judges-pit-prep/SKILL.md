---
name: judges-pit-prep
description: Prepare concise pit judge Q&A sheets, 2-minute elevator pitches, mock-interview drills, and award-specific evidence cheat sheets grounded strictly in verified team records.
---

# Judges & Pit Interview Prep (`judges-pit-prep`)

Use this skill before Regional, District, or Championship events to help every student in the pit—not just captains—answer *FIRST* judges clearly, honestly, and consistently across both robot and non-robot awards.

## Core Data Sources

Read via `memory.read`:
- `knowledge/team-profile.md` — Verified founding year, rookie year, subteam structure, mission, and season summary.
- `knowledge/impact/evidence-matrix.md` & `knowledge/outreach/events.csv` — Verified outreach stories and `ID-###` metrics.
- `knowledge/sponsors/impact-ledger.csv` & `knowledge/sponsors/tiers.md` — Funding diversification, sponsor retention, and sustainability facts.
- `knowledge/projects/robot-specs.md` & `knowledge/projects/wiring-map.md` (if present) — Verified robot specs, design iterations, and test evidence.

## Preparation Outputs

1. **Pit 1-Pager & 60-Second Elevator Pitch:**
   - Tailor short, natural talking points (not stiff memorized scripts!) by student role: Mechanical, Controls/Software, PR/Business, Impact Presenters, and Safety Captain.
   - Keep facts 100% consistent across all subteams (same team founding/rookie dates, same verified outreach counts, same budget/sustainability story).
2. **Award-Specific Judge Prep:**
   - ***FIRST* Impact & Engineering Inspiration:** 3-year longitudinal arc, official *FIRST* Definition accuracy (`Started` / `Sustained` / `Mentored` / `Provided Published Resources` / `Hosted` / `Supported` / `Reached` / `Advocated`), honest ripple attribution, and tough follow-up Q&As (*"How do you measure sustained impact?"*, *"How does this survive when seniors graduate?"*).
   - **Team Sustainability Award:** Multi-year sponsor retention, cash vs grant vs in-kind diversification, recruitment pipeline, and mentor continuity.
   - **Technical Awards (Autonomous, Controls, Industrial Design, Innovation in Control, Quality, Gracious Professionalism):** Highlight real design trade-offs, documented failures & iterations, and honest evidence distinctions (**CAD** vs **simulation** vs **bench test** vs **on-robot match performance**).
3. **Interactive Mock Judge Drill:**
   - When a student asks to practice, play a constructive *FIRST* judge asking one sharp follow-up question at a time, then give brief feedback on clarity, truthfulness, concrete numbers, and avoiding buzzwords.

## Guardrails

- **Zero fabricated metrics or claims:** Every number placed on a pit sheet or Q&A card must trace back to a verified file in `knowledge/`. Flag unverified claims as `[VERIFY BEFORE EVENT]`.
- **Honesty about AI & student ownership:** Coach students to explain clearly how students led design, code, outreach, and fundraising—and how OpenTeamHQ/AI tools served purely as structured club memory and review checklists under mentor oversight.
- **Keep pit materials printable & offline-ready:** Format pit reference cards cleanly in Markdown/print-friendly tables so students can carry laminated copies in the pit without relying on venue Wi-Fi.
