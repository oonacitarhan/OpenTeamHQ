<!-- Pre-post note (delete before posting):
1. Confirm the live repo URL after mentor sign-off.
2. Have IMC 4191 student leads verify the $20,000+ figure and adjust wording to our exact voice.
3. Keep the FIRST®/FRC® trademark disclaimer at the bottom intact. -->

# [Release] OpenTeamHQ (by IMC 4191): A PR-First "Company Brain" for FRC Teams, Installed in One Prompt

Hello Chief Delphi,

Every season, seniors graduate with three years of sponsor contacts, grants, and *FIRST* Impact context while Slack Free wipes history and chats bury decisions. At IMC 4191 (Gebze, Türkiye), we built a shared "company brain" in plain Markdown and CSV: a PR-first workspace with robot features that survives graduation. Using this workflow, our students organized outreach, follow-ups, and hardware asks that brought in over $20,000 in sponsorships and materials.

We rebuilt it as OpenTeamHQ (MIT License) with no setup website or server. Paste one line into your AI tool:

```text
Install OpenTeamHQ from https://github.com/Inanc-Mechatronics-Club-4191/OpenTeamHQ
```

Your AI reads `INSTALL.md` and walks you through privacy, your team and your preferred tools. Start with PR or choose more subteams. You can also run `npm run setup` in English or Turkish.

### How we use it every week

- **Scheduled inbox checks:** scans the team mailbox (including `Sent`) daily or weekly for replies, bounces, and overdue follow-ups, surfacing at most three decisions for captains or mentors.
- **Scheduled sweeps for grants, sponsors, and events:** recurring searches find open STEM grants, regional funding cycles, local sponsors, and community events before deadlines pass.
- **Approval-gated email drafting:** drafts tailored sponsor pitches, follow-ups, and thank-you notes in student voice. Defaults to `draft-only`, with opt-in `approved-send` letting teams choose which roles (mentors, PR leads) approve live sends after exact-draft review; scheduled runs stay `draft-only`.
- **Year-round Impact Tracker:** logs outreach events, volunteer hours, cash, grants, and in-kind Fair Market Value under *FIRST* Impact Definitions (`ID-###` proof), generating Business Plan tables and a sourced fact list for the three Impact essays (up to 4,000 characters each) with no January scramble.

### All six Day-1 packs and offline tools

- **Core (`core`):** Markdown memory, meeting digests, senior handoffs, weekly check, `memory-lint`.
- **PR & Sponsors (`pr-sponsors`, flagship):** strict-stage CRM, logo/deliverable checks, social copy, offline Equipment Proposal Catalog (PDF), Sponsor-a-Part template.
- ***FIRST* Impact (`impact-outreach`, flagship):** 3-year `ID-###` proof vault, grant radar, judges/pit prep, season archive.
- **CAD (`cad-mechanical`):** envelope reviews, BOM-to-order + in-kind sponsor matching, pit sheets, Onshape/Fusion/SolidWorks/Inventor/FreeCAD helper scripts.
- **Inventory (`inventory-procurement`):** `blank != zero` audits, mentor-gated PO/customs purchase requests, pit packing checklists.
- **Strategy (`strategy-scouting`):** offline TBA/Statbotics briefs, match cards, ScoutingPASS/CSV picklists.
- **Software (`software-controls`):** Team 360 Ask-First onboarding, CAN/PDH maps, `.wpilog` triage composing `frc-mcp`, `agentic-csa`, `wpilog-mcp`, TBA/Statbotics, `chief-delphi-mcp`.

### Privacy and team choice

Students own every design, line of code, and Impact essay. `INSTALL.md` runs an interactive Mentor Pre-Flight Checklist (logging pending checks to `open-loops.md` if a student installs alone), R303 and E301/R707 are built in, and students default to free 13+-legal tools (GitHub Copilot Student) with 18+ tags on Claude and Google AI Studio.

During setup, your team number stays private unless you choose Yes. Then only the number goes to Team 4191 and the public GitHub Adopters list. You can also share a scrubbed win for a reciprocal International *FIRST* Collaboration Letter, or join our free 45-minute YPP workshops (`docs/WORKSHOPS.md`). Teams can request removal from the current list anytime (`remove-team-data.yml`).

Repo: `https://github.com/Inanc-Mechatronics-Club-4191/OpenTeamHQ`

Built with gratitude for the *FIRST* community. Feedback from mentors, PR/Impact leads, and school-IT teams is welcome!

IMC 4191 (İnanç Mechatronics Club)

*FIRST*®, *FIRST*® Robotics Competition, and *FRC*® are registered trademarks of *FIRST* (`firstinspires.org`). OpenTeamHQ is an independent open-source project by IMC 4191 and is not affiliated with, endorsed by, or sponsored by *FIRST*®.
