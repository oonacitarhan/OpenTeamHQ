# Team Brain Snapshot: FRC Team 0000 (Your Team Name)
> Upload this single file into your Web Chat Project or Notebook alongside SYSTEM_INSTRUCTIONS.txt and PLAYBOOKS.md.

=== FILE: .agents/adapters.md ===
# Active Tool Adapters: Team 0000

> Auto-generated from `team-hq.yaml` by `npm run build`. Keep vendor tool names out of skill files; bind them here.

| Capability Intent | Configured Provider | Active Mode | Execution and Safety Contract |
| :--- | :--- | :--- | :--- |
| `memory.read` / `memory.write` | git-markdown | Mode B (Local Sync / CLI / Macro) | Canonical files live in `knowledge/` (`[[wikilinks]]` + CSV) |
| `drive.search` / `drive.read` | google-drive | Mode C (Zero-IT Copy-Paste / File-Drop) | See `adapters/drive-knowledge.md` (Mode B desktop sync bypasses K-12 OAuth blocks) |
| `mail.draft` / `mail.search` | gmail | Mode C (Zero-IT Copy-Paste / File-Drop) (**draft-only**) | NEVER auto-send; always include YPP two-deep mentor CC. See `adapters/email-comms.md` |
| `chat.digest` / `chat.draft` | discord | Mode C (Zero-IT Copy-Paste / File-Drop) | Public channels only; never scrape student DMs or personal phones |
| `tasks.list` / `tasks.add` | markdown-open-loops | Mode C (Zero-IT Copy-Paste / File-Drop) | Mirror active blockers and mentor decisions into `knowledge/open-loops.md` |
| `cad.review` / `cad.export_bom` | onshape | Mode C (Zero-IT Copy-Paste / File-Drop) | Universal drop folder: `raw/cad/<subsystem>/` (`bom.csv`, `specs.md`, `views/*.png`) |
| `inventory.read` / `inventory.order` | csv-in-git | Mode B (Local Sync / CLI / Macro) | Rule: blank quantity = unverified (`blank ≠ zero`) |
| `frc.lookup_team` / `frc.event` | tba-statbotics | Mode B (Local Sync / CLI / Macro) | Offline pit cache in `knowledge/sources/frc/` (`adapters/frc/frc_fetch.py`); observe E301/R707 |

- **Configured MCP Presets:** _None configured (using built-in AI tool plugins and/or zero-dependency Mode B/C workflows)_
- **Fallback Guarantee:** If a Mode A connector is unavailable or blocked by school IT, fall back to Mode B (local script or sync) or Mode C (copy-paste or `raw/` drop) so students keep working.
- **Approval Gate Invariant:** External messages, public posts, and purchases require explicit authorized sign-off in every mode. Scheduled or unattended runs ALWAYS stay strictly `draft-only`, and `imap_draft_sync.py` stays physically draft-only (live sending runs only via a connected native mail plugin or Mode A MCP under `approved-send`).

=== FILE: knowledge/comms/source-map.md ===
# Communications Source Map (`knowledge/comms/source-map.md`)

Map where your team's live communications happen so any student (or AI session) knows the authoritative source to check before acting. **Never put passwords, API tokens, or private Drive `resourcekey` URLs here.**

| Channel | Tool / Platform | Official Role Handle / Location | Who Monitors | Sync Policy |
| :--- | :--- | :--- | :--- | :--- |
| Sponsor & External Mail | _[Gmail / Outlook / Custom]_ | _[sponsors@team0000.org]_ | PR Lead + 2 Mentors (YPP) | Draft-only; log summaries in `knowledge/sponsors/pipeline.csv` |
| Team Internal Chat | _[Discord / Slack / WhatsApp]_ | _[Server or workspace name]_ | Subteam Leads + Mentors | Weekly digest via `ingest-comms` (rescues Slack Free >90d history!) |
| Shared Cloud Drive | _[Google Drive / OneDrive / Nextcloud]_ | _[Folder name]_ | All Subteams | Link canonical docs; keep `knowledge/` as Markdown index |
| Social Media | _[Instagram / LinkedIn / YouTube]_ | _[@frc0000]_ | PR Lead + Mentor | Drafts reviewed before posting |
| Task Board | _[open-loops.md / GitHub Projects / Trello]_ | [[open-loops]] | Ops Lead | Active blockers mirrored to [[open-loops]] |

=== FILE: knowledge/decisions/D-001-mentor-approval-gates.md ===
# D-001 — Mentor Exact-Action Approval Gates & Draft-Only Defaults

- **Date:** 2026-01-01
- **Status:** Active
- **Owner / Decided By:** Club Leadership & Lead Mentors
- **Related:** [[INDEX]], [[people/roles]], [[open-loops]]

## Context
High-school FRC teams balance strong student ownership with legal, financial, Youth Protection Program (YPP), and school-policy responsibilities. AI agents accelerate drafting and synthesis, but must never cross external action boundaries autonomously.

## Decision
1. **Students can act freely (Alone):** Researching prospects, updating internal Markdown/CSV notes, drafting outreach emails/letters, running BOM/CAD checklists, logging outreach events, and preparing presentations.
2. **Explicit Student + Mentor Exact-Action Approval is required before:**
   - Sending any external email, sponsor pitch, thank-you letter, or grant submission (**all AI email integrations stay strictly `draft-only`**).
   - Publishing social media posts, press releases, website deployments, or public repository pushes.
   - Placing vendor orders, signing quotes, or committing team funds.
   - Making commitments on behalf of the school, team, or sponsors.
3. **YPP Two-Deep Compliance:** External emails involving minors must copy at least two screened adult mentors or route through a mentor-monitored official team mailbox.
4. **Zero-PII Policy:** Student personal data (last names, phones, personal emails, medical/permission forms) and credentials are never stored inside this repository.

=== FILE: knowledge/decisions/README.md ===
# Team Decisions Log (`knowledge/decisions/`)

Store one short Markdown file per durable team decision so future seasons know **why** choices were made without digging through old chat history.

## Naming Convention
`D-###-short-slug.md` (e.g., `D-001-mentor-approval-gates.md`, `D-002-drivetrain-architecture.md`).

## Template
```markdown
# D-### — Decision Title

- **Date:** YYYY-MM-DD
- **Status:** Active | Superseded | Proposed
- **Owner / Decided By:** [Subteam / Role + Mentor Approval if applicable]
- **Context:** What problem or trade-off triggered this decision?
- **Decision:** Clear, concrete statement of what the team chose.
- **Consequences / Guardrails:** What changes in daily workflow?
- **Related:** [[INDEX]], [[open-loops]]
```

=== FILE: knowledge/impact/evidence-matrix.md ===
# *FIRST*® Impact Award Evidence Matrix (`knowledge/impact/evidence-matrix.md`)

> **Authorship & Attribution Policy:** Students write the *FIRST*® Impact Award essays in their own voice. Use this vault to organize verifiable facts, map evidence IDs (`ID-###`), and check clarity—never to ghostwrite essays. Disclose any AI assistance honestly under *FIRST*® AI rules.

## Official *FIRST*® Definitions Quick Check (3-Year Documentation Window)
- **Started:** Team directly initiated creation of a new *FIRST*® team (confirmed by the new team).
- **Mentored:** Regular, ongoing hands-on mentoring across a season (confirmed by the mentored team).
- **Sustained:** The other team would likely not have continued without your team, competes this season, and agrees.
- **Provided Published Resources:** Publicly shared open-source code, CAD, guides, or toolkits.
- **Hosted:** Your team did most of the planning and on-site work of an event, was accountable for it, and involved both mentors and students.
- **Supported:** Several team members helped plan the event or volunteered for all of it.
- **Reached:** Direct STEM event participants (avoid double-counting passive social media impressions).
- **Advocated:** Structured STEM/robotics advocacy with school boards, government, or industry leaders.

`Assisted` is no longer a definition (Rev. Aug. 2026). Reclassify older records by what happened; do not rename them automatically.

## Evidence Index (`ID-###`)
| Evidence ID | Season | Official *FIRST*® Category | Activity Summary | Verified Metric | Primary Proof / Link |
| :--- | :---: | :--- | :--- | :--- | :--- |
| `ID-001` | 2026 | _[Category]_ | _[Replace with first verified outreach activity from `outreach/events.csv`]_ | _[Verified count]_ | _[Photo folder / confirmation letter / URL]_ |

- **Related:** [[INDEX]], [[team-profile]], [[open-loops]]

=== FILE: knowledge/INDEX.md ===
# Team Brain Index (`knowledge/INDEX.md`)

Start here to navigate your team's institutional memory. Everything here is plain Markdown + CSV connected with `[[wikilinks]]`.

## Core Operations
- [[team-profile]] — Team identity, verified stats, boilerplate bios, and brand guidelines
- [[open-loops]] — Active tasks, blockers, and pending mentor approvals
- [[people/roles]] — Subteam leads, governance, and approval authority (**zero student PII**)
- [[decisions/D-001-mentor-approval-gates]] — Core club governance & external-action approval rules
- [[decisions/README]] — How to log dated team decisions (`D-###`)
- [[meetings/README]] — How to save dated meeting digests (`YYYY-MM-DD-topic.md`)

## PR, Sponsorships & Impact
- [[comms/source-map]] — Where your team's email, chat, drive, and social channels live
- [[sponsors/tiers]] — Sponsorship tiers, deliverables, and brand rules
- `sponsors/pipeline.csv` — Strict-state sponsorship outreach & renewal CRM
- `sponsors/impact-ledger.csv` — Verified cash, grants, and in-kind FMV ledger
- `outreach/events.csv` — Year-round outreach log mapped to official *FIRST*® Impact Definitions
- `outreach/grants.csv` — Regional, national, and corporate grant calendar
- [[impact/evidence-matrix]] — Evidence binder mapping activities to `ID-###` proof

## Robot, CAD, Inventory & Scouting
- [[projects/robot-specs]] — Season robot specifications (`CAD` / `sim` / `bench` / `on-robot` labels)
- [[projects/wiring-map]] — CAN IDs, PDH/PDP channels, PWM/DIO, and breaker map
- `inventory/parts.csv` — Shop parts catalog (**blank quantity = unverified; never assume `0`**)
- `inventory/orders.csv` — Purchase requests, POs, vendor tracking, and customs lead times
- [[sources/README]] — Read-only external caches (TBA/Statbotics offline pit data, Drive/Notion mirrors)

=== FILE: knowledge/inventory/orders.csv ===
order_id,request_date,requested_by,vendor,items_summary,currency,estimated_total,mentor_approved_by,status,expected_arrival,customs_or_shipping_notes
PO-001,2026-01-10,Mechanical Lead,REV Robotics,Example starter order row,USD,0.00,Pending Mentor,draft,,,Status values: draft | pending_mentor | ordered | in_transit | customs_hold | received | cancelled

=== FILE: knowledge/inventory/parts.csv ===
part_id,part_name,category,vendor,sku,location_bin,quantity,min_stock,unit,last_verified_date,notes
INV-001,#10-32 x 0.75in Socket Head Cap Screw,Fasteners,McMaster-Carr,91251A344,Bin A-01,,50,pcs,,"GOLDEN RULE: Blank quantity = UNVERIFIED (never assume 0! Physically count before ordering.)"

=== FILE: knowledge/meetings/README.md ===
# Dated Meeting Digests (`knowledge/meetings/`)

Save **one file per meeting** so multiple subteams can commit notes simultaneously via GitHub Desktop with zero merge conflicts.

## Naming Convention
`YYYY-MM-DD-<subteam-or-topic>.md` (e.g., `2026-01-18-pr-sponsors.md`, `2026-01-20-cad-review.md`).

## Standard Meeting Digest Template
```markdown
# YYYY-MM-DD — Meeting Topic

- **Subteam:** PR | Impact | CAD | Inventory | Strategy | Software | All-Hands
- **Recorded By:** [First Name / Subteam]
- **Raw Notes Source:** `raw/meetings/YYYY-MM-DD-notes.txt` (if saved)

## Key Takeaways (3–5 Bullets)
- ...

## Decisions Made
- Link new durable decisions: [[decisions/README]]

## Action Items (Mirror to [[open-loops]])
- [ ] Action — Owner: `[First Name / Subteam]` — Due: `YYYY-MM-DD`
```

=== FILE: knowledge/open-loops.md ===
# Open Loops & Active Blockers

Single cross-subteam roll-up of active actions, owners, deadlines, and pending mentor decisions.  
Always stamp updates with `[First Name / Subteam]` or a role title—never full student PII.

## Pending Mentor Approvals
| ID | Action Requiring Approval | Subteam | Requested By | Target Date | Source / Draft |
| :--- | :--- | :--- | :--- | :--- | :--- |
| OL-001 | Complete 10-minute `docs/MENTOR_CHECKLIST.md` & verify repo is PRIVATE | Ops | Lead Mentor | YYYY-MM-DD | [[decisions/D-001-mentor-approval-gates]] |

## Active Subteam Tasks
| ID | Task | Owner (Role / First Name) | Due Date | Status | Source Link |
| :--- | :--- | :--- | :--- | :--- | :--- |
| OL-002 | Fill out `knowledge/team-profile.md` & `knowledge/people/roles.md` via `FIRST_MISSION.md` | PR Lead | YYYY-MM-DD | Open | [[team-profile]] |
| OL-003 | Add top 5 current/prospective sponsors to `knowledge/sponsors/pipeline.csv` | PR & Sponsors | YYYY-MM-DD | Open | [[sponsors/tiers]] |

## Recently Closed (Archive Monthly)
- _(Move completed items here with completion date and outcome link.)_

=== FILE: knowledge/outreach/events.csv ===
event_id,season,date,title,first_category,hours,people_reached,teams_impacted,evidence_id,verification_notes
OUT-001,2026,2026-01-01,Example Local STEM Demo,Reached,0,0,0,ID-001,"first_category must use official FIRST Definitions: Started | Sustained | Mentored | Provided Published Resources | Hosted | Supported | Reached | Advocated"

=== FILE: knowledge/outreach/grants.csv ===
grant_id,grant_name,funder,region_scope,deadline,status,award_range,currency,owner_role,requirements_summary,source_url
GR-001,Example STEM Robotics Grant,Example Foundation,Regional / International,2026-03-01,researching,1000-5000,USD,PR Lead,"Status values: researching | drafting | mentor_review | submitted | awarded | declined. Verify eligibility & fiscal-sponsor rules first.",https://example.org/grants

=== FILE: knowledge/people/roles.md ===
# Team Roles & Approval Matrix (`knowledge/people/roles.md`)

> **ZERO STUDENT PII RULE:** List roles and **first names / initials only**. Never put student last names, personal email addresses, phone numbers, or home addresses in this file.

## Subteam Leads
| Subteam | Student Lead (First Name / Initials) | Mentor Advisor (Role / First Name) | Primary HQ Pack |
| :--- | :--- | :--- | :--- |
| Team Captain / Ops | _[First Name]_ | _[Lead Mentor]_ | `core` |
| PR & Sponsorships | _[First Name]_ | _[Business Mentor]_ | `pr-sponsors` |
| *FIRST*® Impact & Outreach | _[First Name]_ | _[Impact Mentor]_ | `impact-outreach` |
| Mechanical / 3D CAD | _[First Name]_ | _[CAD Mentor]_ | `cad-mechanical` |
| Inventory & Procurement | _[First Name]_ | _[Shop Mentor]_ | `inventory-procurement` |
| Strategy & Scouting | _[First Name]_ | _[Strategy Mentor]_ | `strategy-scouting` |
| Software & Controls | _[First Name]_ | _[Software Mentor]_ | `software-controls` |

## External Action Approvers (See [[decisions/D-001-mentor-approval-gates]])
- **Sponsor Emails & Grants:** Business Mentor + Lead Mentor (YPP two-deep CC)
- **Public Social / Web / Press:** PR Lead + Lead Mentor
- **Purchases & POs:** Team Treasurer + Lead Mentor
- **Public GitHub Releases (incl. R303 pre-Kickoff checks):** Software Lead + Lead Mentor

=== FILE: knowledge/projects/robot-specs.md ===
# Season Robot Specifications (`knowledge/projects/robot-specs.md`)

> **Epistemic Status Rule:** Tag EVERY technical metric with `CAD`, `sim`, `bench`, or `on-robot`. Never present a CAD mass estimate or simulation cycle time as measured robot performance!  
> **FRC R303 Reminder:** Flag any robot mechanism or code reused from before Kickoff so mentors verify it was publicly available.

## Robot Envelope & Weight
| Parameter | Value | Unit | Status (`CAD`/`sim`/`bench`/`on-robot`) | Last Verified | Source |
| :--- | :--- | :--- | :---: | :---: | :--- |
| Frame Perimeter (L × W) | _[TBD]_ | in / mm | `CAD` | YYYY-MM-DD | `raw/cad/` |
| Bumper-to-Bumper (L × W) | _[TBD]_ | in / mm | `CAD` | YYYY-MM-DD | `raw/cad/` |
| Max Stowed Height | _[TBD]_ | in / mm | `CAD` | YYYY-MM-DD | `raw/cad/` |
| Robot Weight (excl. Battery & Bumpers) | _[TBD]_ | lb / kg | `CAD` | YYYY-MM-DD | `raw/cad/` |

## Subsystems Summary
| Subsystem | Motors & Gear Ratio | Key Sensors | Maturity (`CAD`/`sim`/`bench`/`on-robot`) | Design Owner (Role / First Name) |
| :--- | :--- | :--- | :---: | :--- |
| Drivetrain | _[e.g., 4x Swerve Modules]_ | _[Gyro + Absolute Encoders]_ | `CAD` | _[Mechanical Lead]_ |

- **Related:** [[INDEX]], [[projects/wiring-map]], [[open-loops]]

=== FILE: knowledge/projects/wiring-map.md ===
# Robot Wiring, CAN & Breaker Map (`knowledge/projects/wiring-map.md`)

Keep this file updated whenever a motor controller, sensor, or breaker changes so Software, Electrical, and Pit Crew always share one authoritative pinout.

## CAN Bus Map
| CAN ID | Device Type | Subsystem / Function | Breaker (A) | PDH / PDP Channel | Verified On Robot? |
| :---: | :--- | :--- | :---: | :---: | :---: |
| `0` | roboRIO | Main Controller | — | Dedicated | `[ ]` |
| `1` | PDH / PDP | Power Distribution | — | Main | `[ ]` |
| `10` | _[Example Drive Motor]_ | Front-Left Drive | 40A | Ch 0 | `[ ]` |

## DIO / PWM / Analog / Solenoid Map
| Port Type | Channel | Device | Subsystem | Notes |
| :--- | :---: | :--- | :--- | :--- |
| DIO | `0` | _[Example Limit Switch]_ | _[Subsystem]_ | Normally Open / Closed |

- **Related:** [[INDEX]], [[projects/robot-specs]], [[open-loops]]

=== FILE: knowledge/sources/README.md ===
# Read-Only External Source Mirrors (`knowledge/sources/`)

This directory stores automated or manual read-only snapshots from external platforms so AI sessions and offline competition pits can reference live facts without fragile API calls:
- `knowledge/sources/frc/` — Offline Statbotics + TBA event/team caches created by `adapters/frc/frc_fetch.py`
- `knowledge/sources/drive/` — Optional read-only Markdown/CSV exports from Google Drive or OneDrive
- `knowledge/sources/notion/` — Optional Notion exports

**Rule:** Do not hand-edit mirrored files; synthesize durable decisions into `knowledge/decisions/`, `knowledge/meetings/`, or [[open-loops]].  
**Related:** [[INDEX]]

=== FILE: knowledge/sponsors/impact-ledger.csv ===
entry_id,season,date,internal_ref,type,currency,amount,fx_rate_to_usd,fx_date,usd_equivalent,attribution,shared_to_openteamhq,verification_ref,notes
IL-001,2026,2026-01-01,SP-EXAMPLE,cash,USD,0,1.0000,2026-01-01,0.00,unassisted,false,EXAMPLE-ROW-DELETE-OR-REPLACE,"type: cash | grant | in_kind_fmv. attribution: direct_assist | workflow_assisted | unassisted. Strip internal_ref and private notes before sharing."

=== FILE: knowledge/sponsors/pipeline.csv ===
sponsor_id,organization,category,stage,do_not_contact,warm_angle,owner_role,last_contact_date,next_action_date,next_action,source_ref,notes
SP-001,Example Local Machining Co,in_kind_cnc,prospect,false,Located 10 min from school; manufactures aluminum brackets,PR Lead,,2026-01-15,Draft 150-word intro email requesting 6061 aluminum offcuts,knowledge/sponsors/tiers.md,"Strict stage values: prospect | drafted | sent | form_receipt | bounced | replied | meeting | pledged | delivered | thanked | declined | dormant"

=== FILE: knowledge/sponsors/tiers.md ===
# Sponsorship Tiers & Deliverables (`knowledge/sponsors/tiers.md`)

Define ONLY verified deliverables your team and mentors have approved. Never promise tax-deductibility or logo placements not listed here.

| Tier | Suggested Contribution (Cash or In-Kind FMV) | Approved Deliverables | Logo Cutoff Date |
| :--- | :--- | :--- | :--- |
| **Title / Platinum** | _[$5,000+ / local equiv.]_ | Prominent robot panel + pit banner + shirt top tier + website + end-of-season demo invite | _[YYYY-MM-DD]_ |
| **Gold** | _[$2,500+]_ | Large robot logo + pit banner + shirt + website + seasonal progress recap | _[YYYY-MM-DD]_ |
| **Silver** | _[$1,000+]_ | Medium robot logo + shirt + website + thank-you shoutout | _[YYYY-MM-DD]_ |
| **Bronze / Supporter** | _[$250+ or Material Donation]_ | Website + social thank-you + pit sponsor board | _[YYYY-MM-DD]_ |
| **In-Kind Partner** | _[CNC machining, raw stock, fasteners, shipping, software]_ | Matched to Fair Market Value (FMV) tier above; log FMV estimate in `sponsors/impact-ledger.csv` | _[YYYY-MM-DD]_ |

## Tax / Receipt Handling
- **Fiscal Sponsor / School Accounting Contact:** _[List official office or role only — e.g., School Booster Club Treasurer]_
- **Related Links:** [[INDEX]], [[team-profile]], [[decisions/D-001-mentor-approval-gates]]

=== FILE: knowledge/team-profile.md ===
# Team Profile & Verified Facts

> Populate this file once (or run `FIRST_MISSION.md`) so every sponsor draft, grant outline, and outreach recap pulls **verified numbers** instead of generic guesses.

## Identity
- **Team Number & Name:** FRC Team 0000 — Your Team Name
- **School / Organization:** _[Your High School or Community Organization]_
- **Location:** _[City, State/Province, Country]_
- **Founded:** _[Year]_
- **Website / Official Role Mailbox:** _[https://team0000.org | info@team0000.org]_

## Verified Season Snapshot (Update Annually)
- **Active Students:** _[e.g., 28 high school students]_
- **Active Mentors:** _[e.g., 5 adult mentors]_
- **Annual Operating Budget:** _[e.g., $28,000 USD — list local currency too if applicable]_
- **Verified Outreach Reach (Last 12 Months):** _[Cite `outreach/events.csv`]_
- **Notable Awards / Milestones:** _[List verified achievements only]_

## Short Boilerplate (50–80 Words — Authentic Student Voice)
_[Replace with 2–3 plain, concrete sentences explaining who your students are, what you build, and how you serve your local community—zero buzzwords.]_

## Brand & Visual Guidelines
- **Primary Colors:** _[Hex codes]_
- **Logo Files Location:** _[Link to Drive folder or `raw/` path]_
- **Tone of Voice:** Concrete, respectful, student-authored, concise.
- **Related Links:** [[INDEX]], [[sponsors/tiers]], [[people/roles]]
