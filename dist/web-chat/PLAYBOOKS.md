# OpenTeamHQ Playbooks: FRC Team 0000
> Compiled from your enabled `.agents/skills/*/SKILL.md` workflows for Web Chat.
> Ask your AI tool: "Run Playbook: <skill-name>"

---
## PLAYBOOK: bom-to-order

---
name: bom-to-order
description: Convert a CAD BOM CSV from Onshape, SolidWorks, Fusion, Inventor, or FreeCAD into grouped vendor carts, budget checks, and an in-kind sponsor pitch list for raw materials and fabrication.
---

# BOM-to-Order & In-Kind Sponsor Matcher

Use this skill when a mechanical or CAD lead exports a Bill of Materials (`bom.csv`) and needs clean purchase lists, stock checks, and **in-kind sponsor material requests** that bridge Mechanical straight to PR/Sponsorship.

## Universal Input Contract

Accept a BOM CSV exported from any CAD platform (placed in `raw/cad/<subsystem>/bom.csv` or pasted into chat):
- Onshape BOM export (CSV or live Onshape adapter if configured in `.agents/adapters.md`)
- SolidWorks (`adapters/cad/solidworks-export-bom.bas`)
- Autodesk Inventor (`adapters/cad/inventor-export-bom.iLogicVb`)
- Autodesk Fusion or FreeCAD CSV export

## Workflow

1. **Normalize & Deduplicate Parts:**
   - Parse part name, part number/SKU, material/spec, unit system (metric or imperial — preserve exact spec, never guess thread pitch or bore size), quantity per assembly, and vendor hint.
   - Consolidate duplicate COTS parts across subassemblies and apply a team-configured spare multiplier (typically +20–50% on bearings, belts, fasteners, and wear items; confirm with lead).

2. **Cross-Check Current Inventory (`inventory.read`):**
   - Check `knowledge/inventory/parts.csv` and `knowledge/inventory/orders.csv`.
   - **Enforce `blank ≠ zero`:** If a part is missing from `parts.csv` or its count cell is blank, mark it `VERIFY IN SHOP` rather than assuming stock is `0` and triggering a duplicate order.

3. **Group by Procurement Channel:**
   - **COTS FRC Vendors:** AndyMark, REV Robotics, West Coast Products (WCP), SDS, Thrifty Bot, CTRE, McMaster-Carr, regional/local distributors.
   - **Custom Fabrication:** CNC aluminum plates, laser/waterjet parts, bent sheet metal, 3D-printed parts (filament type + estimated print hours).
   - **Raw Stock & Hardware:** Aluminum box tubing, plate, polycarbonate/HDPE sheets, hex shaft, metric/imperial fasteners.

4. **Bridge Mechanical → PR: Flag In-Kind Sponsor Opportunities!**
   - Scan custom fabrication and raw-stock lines for high-leverage **in-kind sponsorship asks**:
     - Sheet metal / aluminum stock / polycarbonate donors
     - Local CNC, laser-cutting, waterjet, anodizing, or powder-coating shops
     - Fastener, bearing, or electronics distributors
   - Generate a ready-to-hand-off **In-Kind Request Summary** (material grade, thickness, sheet/part count, estimated retail value, needed-by date) formatted so the PR subteam can plug it straight into `sponsor-outreach-drafts` or `addons/equipment-catalog/`!

5. **Budget, Lead-Time & Customs Check:**
   - Compare estimated order totals against remaining budget notes in `knowledge/projects/robot-specs.md` or `knowledge/inventory/orders.csv`.
   - Flag long lead times, school Purchase Order (PO) approval delays, and **international shipping / customs clearance lead times** (for teams outside the vendor's country).

6. **Mentor Approval Gate:**
   - **Never place orders or finalize purchases automatically.** Output clean CSV/Markdown vendor carts (compatible with `orders.frctools.com`, spreadsheets, or `knowledge/inventory/orders.csv`) and list every spend/PO item requiring mentor sign-off before ordering.

---
## PLAYBOOK: brand-and-social

---
name: brand-and-social
description: Apply team visual identity, typography, logo padding rules, trademark boundaries, and petergyang/no-ai-slop human voice when creating or reviewing documents, decks, sponsor packets, web pages, and social posts.
---

# Brand Identity and Social Media (`brand-and-social`)

Use this skill when creating or reviewing sponsor packets, slide decks, pit flyers, posters, web pages, newsletters, or social posts so team materials stay visually consistent and read like real students wrote them.

## Step 1: Load Team Brand Profile

1. Run `memory.read("knowledge/team-profile.md")` (plus `knowledge/decisions/` for newer mentor-approved brand choices) to load:
   - Official team name, number, local/bilingual spelling, and approved short names
   - Core sRGB hex color tokens (primary, secondary, neutral background, high-contrast text)
   - Approved display, body, and monospace fonts plus fallback font
   - Logo variants, required clear-space padding, and mascot or heritage rules
   - Official social handles and website URL
2. If any token or asset path is missing from `knowledge/team-profile.md`, report the gap and ask the student rather than inventing colors or unapproved marks.

## Step 2: Visual and Trademark Rules

- **Protect logos and marks:** Keep full canvas padding and aspect ratio intact. Never crop tight to lettering, stretch a mark, or apply `object-fit: cover` to a team badge or sponsor logo. Check small team-number legibility at actual output size.
- **Clean editorial layout:** Use clear type hierarchy, generous whitespace, real student and robot photos, and simple diagrams rather than dense collages, heavy gradients, or decorative watermarks.
- **Print realism:** Use documented sRGB hex tokens for screens. Never invent approved CMYK, Pantone, or thread matches; note that physical vendor proofs are required before apparel, banner, or print production.
- **Entity and *FIRST*® / *FRC*® trademark hygiene:** Keep your school, *FIRST*®, sponsors, and project partners clearly separate. Italicize *FIRST*® where formatting allows and never imply *FIRST* endorsement of an independent team tool or campaign. Verify season numbers, awards, and robot photos against live team records instead of copying last year's templates.
- **Youth privacy (YPP and photo consent):** Before preparing any public post or gallery showing students, remind the team to verify signed school and *FIRST* Consent & Release forms and keep minor full names off public event locations or schedules.

## Step 3: Anti-AI-Slop Writing Check for PR, Web, and Social Copy

Apply the writing rules from `github.com/petergyang/no-ai-slop` (MIT License) to every caption, newsletter, slide headline, press release, and web page:
- **Cut banned buzzwords and empty filler:** Remove `delve`, `foster`, `leverage`, `utilize`, `facilitate`, `empower`, `streamline`, `robust`, `cutting-edge`, `paradigm shift`, `game changer`, `tapestry`, `realm`, `beacon`, `multifaceted`, `meticulous`, `intricate`, `paramount`, `transformative`, `elevate`, `embark`, `supercharge`, `harness` (as buzzword), `ever-evolving`, plus filler adverbs (`literally`, `simply`, `truly`, `fundamentally`, `crucially`) and padding phrases (`in today's world`, `when it comes to`, `at the end of the day`).
- **Cut AI rhetorical and structural patterns:** Remove binary contrasts (`"It's not just robotics. It's the future."`), throat-clearing openers, colon reveals (`"The result: pure magic."`), trailing `-ing` analysis (`"showcasing our passion"`, `"highlighting teamwork"`), importance puffery (`"marks a pivotal moment"`), weasel attribution, synonym cycling, dramatic one-word fragments, rhetorical questions, fake-profound kickers, and summary-recap closings.
- **Cut formatting slop:** Keep emojis out of headings, buttons, badges, and formal captions (if a casual social post uses an emoji intentionally, keep it deliberate rather than decorating every line). Do not sprinkle decorative bold mid-sentence, do not use bullet lists when two plain sentences work better, and avoid em-dash crutches (`—`). Preserve native-language diacritics and real club terminology.
- **Portability test and self-eval:** Before returning copy, ask whether any sentence could belong to a random team on the other side of the world. Replace generic praise with real build details (mechanism tested, part machined, outreach count with date, or a direct student quote) and verify zero banned words or unverified claims remain.

## Step 4: Pre-Publish Review Gate

Before delivery or handoff, check three items:
1. Logo padding, WCAG text contrast, typography, and native characters verified at target size.
2. Zero placeholder text (`[Team Name]`, `TBD`, `Lorem ipsum`) or outdated season metrics.
3. Present the exact proposed copy, visual asset, target channel, and publish timing to the mentor or authorized PR lead for approval. This skill drafts and reviews materials; it never authorizes publishing or scheduling posts externally.

---
## PLAYBOOK: cad-design-review

---
name: cad-design-review
description: Run a structured FRC CAD design review checking game-manual envelope limits, weight budget, fastener/material practicality, serviceability, and FRC Rule R303 compliance using exported specs, BOMs, and screenshots.
---

# CAD Design Review

Use this skill when a mechanical or CAD student asks for a design review of a subsystem, mechanism, or full robot assembly before releasing parts for manufacturing.

## Honest Scope & Boundaries

- **Students own the engineering and 3D geometry.** AI cannot replace physical prototyping, structural FEA verification, or mechanical mentor sign-off.
- AI excels at systematic checklists: rule-envelope math, mass-budget checks, manufacturability sanity checks, serviceability questions, and catching forgotten clearances or bumper/wiring space.
- **Never invent dimensions, masses, or rules.** If a value is missing from `raw/cad/` or the team's Game Manual notes, mark it `[UNKNOWN — verify in CAD]` instead of guessing.

## Universal Input Contract (`raw/cad/`)

This skill works with **any 3D CAD tool** (Onshape, SolidWorks, Autodesk Fusion, Autodesk Inventor, Creo, FreeCAD) using the universal drop folder `raw/cad/<subsystem>/`:
- `specs.md` — envelope dimensions (mm or in), target mass, motor/gearbox ratios, stroke/travel, material thicknesses
- `bom.csv` — exported Bill of Materials
- `views/*.png` — isometric, top, front, side, and close-up mechanism screenshots
- Optional: if a live CAD adapter is configured in `.agents/adapters.md` (e.g., Onshape MCP / REST API or Fusion MCP), fetch metadata/BOM directly; otherwise read from `raw/cad/`.

## Workflow

1. **Read Team Context (`memory.read`):**
   - Load `knowledge/projects/robot-specs.md` (weight budget, frame perimeter, battery/radio/PDH placement, unit convention — **support both metric mm/kg and imperial in/lb** without silently converting incorrectly).
   - Check `knowledge/decisions/` for active mechanical standards (e.g., standard fastener sizes, aluminum alloy stock, hex shaft sizes, local metric vs. imperial availability).

2. **Run the 7-Point FRC Design Review Checklist:**
   - **Rule & Envelope Compliance:** Frame perimeter, starting configuration, maximum extension limits, bumper zone clearance, sharp edges / entanglement risks.
   - **Mass & Center of Gravity (CG):** Compare subsystem CAD mass (+ realistic hardware/wiring/chain/belt contingency of ~10–15%) against the team's allocation in `robot-specs.md`.
   - **Power Transmission & Sizing:** Sanity-check motor choice, reduction ratio, belt/chain center-to-center math, shaft support (cantilevered vs. double-supported), and bearing retention.
   - **Manufacturability & Local Stock:** Verify hole tolerances, bend radii, sheet/tube availability, and whether the team's actual shop tools (router, mill, 3D printer, waterjet, local sponsor laser/CNC) can make each part.
   - **Serviceability & Pit Repair:** Can a student swap a broken belt, motor, sensor, or polycarbonate plate in under 5 minutes in a cramped competition pit using standard hex keys? Are bolt heads actually reachable with a wrench?
   - **Wiring, Pneumatics & Sensor Protection:** Check cable routing paths through moving joints, pinch points, and mounting space for limit switches, encoders, or cameras.
   - **FRC Rule R303 Pre-Kickoff Check:** If reusing or adapting any CAD from a previous season or off-season design stored in a **private** Team HQ repository, flag that under **FRC Rule R303**, pre-Kickoff robot CAD/code must be publicly accessible prior to Kickoff to remain legal for reuse — verify with the lead mentor.

3. **Label Verification State Explicitly:**
   - Tag every performance or fit claim using epistemic labels: `CAD` (modeled only), `sim` (calculated/simulated), `bench` (prototyped on bench), or `on-robot` (tested on actual robot).

4. **Output & Memory Handoff (`memory.write`):**
   - Produce a concise review table grouped into: **Must Fix Before Cut**, **Pit Serviceability Risks**, **Open Questions for Mechanical Mentor**, and **Missing Measurements (`[UNKNOWN]`)**.
   - Offer to log approved action items in `knowledge/open-loops.md` and record major architectural choices in `knowledge/decisions/` with `[First Name / CAD]` attribution.

---
## PLAYBOOK: cad-helper-scripts

---
name: cad-helper-scripts
description: Draft, explain, and debug parametric CAD helper utilities including Onshape FeatureScripts, Fusion Python scripts, FreeCAD macros, SolidWorks VBA macros, and Inventor iLogic rules.
---

# CAD Helper Scripts & Parametric Utilities

Use this skill when a CAD student wants to automate repetitive FRC modeling or export tasks — such as hole-pattern generators, custom gusset/tube FeatureScripts, batch STEP/DXF/BOM exports, or mass-property table dumps.

## Supported CAD Ecosystems

Check `.agents/adapters.md` and `team-hq.yaml` to match the team's CAD software:
- **Onshape:** FeatureScript (TypeScript-like geometry scripting) + optional Onshape Labs official FeatureScript/Metadata/Drawings MCPs or community Onshape MCP (`hedless/onshape-mcp`, `gpambrozio/onshape-mcp`)
- **Autodesk Fusion:** Python / C++ Fusion API scripts + optional official Autodesk Fusion MCPs
- **SolidWorks:** VBA macros (see starter `adapters/cad/solidworks-export-bom.bas`) for BOM/STEP/screenshot exports
- **Autodesk Inventor:** iLogic rules (see starter `adapters/cad/inventor-export-bom.iLogicVb`)
- **FreeCAD:** Python macros / parametric workbench scripts

## Workflow

1. **Clarify Exact Geometry, Units & Constraints First:**
   - Confirm units (**mm vs. inches** — never assume!), material thickness, fastener clearance holes (e.g., #10-32 / 0.196 in vs. M5 / 5.3 mm), and target CAD API version.
   - Check if an established FRC community tool already solves the problem (e.g., MKCad or existing FRCDesign.org FeatureScripts in Onshape) before writing custom code from scratch.

2. **Draft Clean, Heavily Commented Student-Readable Code:**
   - Write small, modular scripts with explicit input validation (guard against zero/negative lengths, invalid hole pitch, or division by zero).
   - Explain *how* the math works in plain language so the student learns parametric CAD concepts rather than blindly pasting opaque code.

3. **Verification & Safety Steps:**
   - Provide a 3-step manual verification checklist inside the CAD tool:
     1. Run on a **duplicate/sandbox part studio or test copy** — never on the master robot assembly first.
     2. Measure critical holes, pitch spacing, and bounding box with the CAD Measure tool.
     3. Verify flat-pattern / DXF scale (1:1) before sending to a CNC router, laser cutter, or waterjet.

4. **FRC Rule R303 Reminder:**
   - If a script or parametric library lives in a private team repo and generates competition-robot CAD geometry reused across seasons, remind the team about **FRC Rule R303** (pre-Kickoff robot designs/code must be public before Kickoff if reused; general tooling/export macros should be clearly distinguished and confirmed with the mentor).

5. **Save & Document (`memory.write`):**
   - Store reusable team helper scripts in `adapters/cad/` or `knowledge/projects/cad-scripts/` with usage steps so next year's CAD subteam can run them cleanly.

---
## PLAYBOOK: event-scout-brief

---
name: event-scout-brief
description: Build a pre-event FRC competition scouting brief combining The Blue Alliance and Statbotics data (via optional MCPs or offline frc_fetch.py cache) with pit-scouting priority lists.
---

# Event Scouting Brief

Use this skill 3–10 days before an FRC regional, district, or championship event to understand the field, identify top contenders and sleepers, and give pit scouts a focused interview list.

## Data Sources & Adapters (`.agents/adapters.md`)

This skill works cleanly across connected and offline setups:
- **Live MCP (if enabled):** Query `withinfocus/tba-mcp-server` (The Blue Alliance events/teams/history) and `withinfocus/statbotics-mcp-server` (EPA, auto/teleop/endgame breakdowns, win rates).
- **Offline Local Cache (recommended before travel!):** Run `python adapters/frc/frc_fetch.py --event <event_key>` before leaving for the venue to cache team lists, prior-event match histories, and Statbotics EPA snapshots into `knowledge/sources/frc-<event_key>.json` (Statbotics v3 requires no API key; TBA uses local `TBA_API_KEY` env var if set).
- **Manual CSV/Copy-Paste:** Accept an exported event team list or Statbotics/TBA CSV dropped into `raw/`.

## Workflow

1. **Validate Data Freshness & Scope:**
   - State the exact event key (e.g., `2026tuir`, `2026mimid`), season year, and timestamp of the TBA/Statbotics snapshot.
   - **Never hallucinate team numbers, EPA scores, or match histories.** If a team has not played yet this season (Week 1 or rookie team), mark current-season EPA as `NO 2026 DATA YET` and clearly separate historical prior-season context from current-season facts.

2. **Segment the Field:**
   - **Top Contenders / Likely Alliance Captains:** Highest current-season EPA (or strong multi-year consistency if Week 1) with auto/teleop/endgame role notes.
   - **High-Synergy Complement Robots:** Teams with strong specific roles (high-reliability auto, fast cycle feeder, elite defense, reliable endgame climb).
   - **Rookie & Unknown Teams (High Pit-Scout Priority):** Teams with zero current-season match data that scouts must visit during Day-1 pit scouting.

3. **Generate Focused Pit-Scouting Plan:**
   - Create a concise 6–8 question pit-scouting sheet tailored to the current game (drivetrain type, swerve/tank speed, robot weight & dimensions, preferred auto starting zones/paths, scoring targets, endgame capability, known fragility).
   - Split attending teams into balanced pit-scout zones/batches so students finish pit scouting in <2 hours.

4. **Save to Team Memory (`memory.write`):**
   - Save the brief to `knowledge/projects/event-brief-<event_key>.md` so it stays readable **100% offline in the pits**.
   - Remind the strategy lead to run `frc_fetch.py` one final time the night before load-in so the local cache is fresh.

---
## PLAYBOOK: grant-tracker

---
name: grant-tracker
description: Discover, verify eligibility, run scheduled funding/grant/event sweeps, track deadlines, and draft modular grant application components in knowledge/outreach/grants.csv for US and international/regional FRC grants with mentor approval gates.
---

# FRC Grant Radar and Application Workbench (`grant-tracker`)

Use this skill to maintain a reusable, deadline-driven grant pipeline in `knowledge/outreach/grants.csv` covering *FIRST* official grants, US national and corporate grants, and international or regional STEM funding programs.

## Core Data Sources

- `memory.read("knowledge/outreach/grants.csv")`: Canonical grant tracker.
- `memory.read("knowledge/team-profile.md")`: Verified team demographics, school or nonprofit fiscal sponsor status, founding vs rookie year, and annual budget needs.
- `memory.read("knowledge/impact/evidence-matrix.md")` and `knowledge/sponsors/impact-ledger.csv`: Verified outreach metrics and past funding proof.
- `calendar.list` (via `.agents/adapters.md`): Sync official grant deadlines at least 14 days early.

## Global and Regional Grant Coverage

Adapt grant discovery to the team's `location` in `team-hq.yaml` (never assume US-only rules):
- **Official *FIRST* and Global FRC Grants:** *FIRST* Rookie, Hardship, Equity and Access grants, *FIRST* Regional/District travel or registration grants, Gene Haas Foundation, Argosy, Boeing, NASA, Qualcomm, BAE Systems, RTX, DoD STEM, and regional *FIRST* partner grants.
- **International and Regional Programs:** National science and youth agencies, regional foundations, and local industrial zones (such as Türkiye: TÜBİTAK 4001/4004/4005, Fikret Yüksel Foundation, municipal STEM grants, OSB industrial-zone foundations; Canada: provincial STEM and NSERC PromoScience; EU/UK: Erasmus+, national robotics federations; Israel, Mexico, Brazil, and Australia equivalents).
- **Fiscal Eligibility First:** Before spending hours drafting an application, always verify the legal applicant requirement directly from the grantor's current-season rules (US 501(c)(3) or school district vs international PTA, school-parent association, registered alumni association, or university partner). Log disqualifications explicitly so future seasons do not waste time re-applying to ineligible programs.

## Scheduled Funding, Grants, and Events Sweep

Run `grant-tracker` on a recurring weekly or biweekly schedule (using your AI tool's built-in scheduler such as `/schedule`, automations, OS cron, or a weekly manual sweep) to avoid missing narrow funding windows:
1. Search live web sources matching your `location` in `team-hq.yaml` for newly opened *FIRST* and STEM grants, corporate matching cycles, local sponsor expos, and community funding or outreach events.
2. Deduplicate findings against `knowledge/outreach/grants.csv` and `knowledge/sponsors/pipeline.csv`, then append new verified leads with their official `source_url`, fiscal eligibility notes, and exact deadline.
3. Prepare reversible eligibility summaries or outreach drafts (`draft-only`) for mentor review, and surface any deadline within 21 days to `knowledge/open-loops.md` so `weekly-check` flags it early.
4. Keep every scheduled sweep strictly read-and-draft: never auto-submit grant portals, register for events, or send external emails without explicit mentor approval.

## Canonical Tracker Schema (`knowledge/outreach/grants.csv`)

Track: `grant_id`, `grant_name`, `funder`, `region_scope`, `deadline`, `status` (`researching` | `drafting` | `mentor_review` | `submitted` | `awarded` | `declined`), `award_range`, `currency`, `owner_role`, `requirements_summary` (including fiscal-sponsor eligibility and verification notes), `source_url`.

## Modular Proposal Drafting Rules

1. **Verify live eligibility and exact deadline:** Never rely on last year's cutoff date or eligibility rules; check the grantor's official current-season announcement (or flag `[VERIFY DEADLINE ON OFFICIAL PORTAL]`).
2. **Reuse verified building blocks:** Pull team history, mission, budget justification, and verified `ID-###` outreach metrics from `knowledge/team-profile.md` and `knowledge/impact/evidence-matrix.md` instead of rewriting stats from memory.
3. **Budget realism:** Tie requested grant funds to concrete line items (registration fees, competition travel, drivetrain or control parts from `knowledge/inventory/`, or workshop safety equipment from `addons/equipment-catalog/`).
4. **Authentic student voice and mentor submission gate:** Apply anti-AI-slop writing discipline (`sponsor-outreach-drafts`) so narratives reflect real student need and ownership. Never auto-submit a grant portal or sign institutional assurances; present the exact final answers, budget table, and required school or fiscal-sponsor attachments to the mentor or coach for formal review and submission.
5. **Reconcile outcomes:** After mentor-approved submission, log the confirmation ID (`submitted`). If awarded, record the confirmed grant under `type = grant` in `knowledge/sponsors/impact-ledger.csv` (never mixed with corporate `cash` sponsorships or `in_kind_fmv` materials).

---
## PLAYBOOK: impact-evidence-vault

---
name: impact-evidence-vault
description: Map team outreach, sponsorship, and sustainability records to official FIRST Impact Award Definitions and Electronic Documentation Form IDs (ID-001..N), coaching authentic student voice with petergyang/no-ai-slop checks and mandatory FIRST AI attribution while never ghostwriting essays.
---

# *FIRST* Impact Evidence Vault and Student Essay Coach (`impact-evidence-vault`)

Use this skill to organize year-round proof in `knowledge/impact/evidence-matrix.md`, prepare the Electronic *FIRST* Impact Award Documentation Form (`ID-###`), audit 3-year sustainability trends, and coach students revising their own three Impact essays.

## Non-Negotiable Student Authorship and *FIRST* AI Attribution Policy

1. **Students write the essay; never ghostwrite.** *FIRST* awards evaluate authentic student ownership and student writing.
   - **Allowed coaching:** Build verified evidence tables (`ID-###`), flag unsupported claims, verify official *FIRST* Definition compliance, count characters against the current limit, review structure, and suggest line-level edits on drafts written by students.
   - **Prohibited:** Writing a finished Impact Essay from scratch to submit as student prose, inventing metrics, or replacing a student's real voice with polished AI clichés.
2. **Mandatory *FIRST* AI attribution:** Per official *FIRST* policy, whenever AI tools assist with research organization, outlining, grammar review, translation, or data synthesis for *FIRST* award submissions, students MUST disclose and attribute that assistance transparently according to current-season *FIRST* submission rules. State this reminder whenever exporting outlines, metric tables, or documentation drafts.

## Step 1: Build and Audit the `ID-###` Evidence Matrix

Read `knowledge/outreach/events.csv`, `knowledge/sponsors/impact-ledger.csv`, `knowledge/team-profile.md`, and `knowledge/impact/evidence-matrix.md` via `memory.read`. Maintain one verifiable row per claim:

| Doc ID | 3-Year Window | Claim Summary | Official *FIRST* Definition | Quantified Proof | Mutual Confirmation / Primary Evidence | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `ID-001` | 2025-2027 | Hosted annual regional FLL kickoff workshop | `Hosted` / `Reached` | 6 teams, 48 students across 3 seasons | Coach confirmation letters archived in Drive | `verified` |

### Strict Evidence Checks
- **3-Year Window Check:** Flag single-season projects separately from multi-year programs sustained across the 3-year *FIRST* Impact window.
- **Definition Integrity Check:** Verify every `Started`, `Sustained`, and `Mentored` claim has logged mutual agreement from the other team. Keep self-service open-source downloads tagged `Provided Published Resources`. Flag any older `Assisted` record for reclassification; never convert it automatically.
- **Honest Ripple Credit:** When documenting open-source resources your team published, give adopting teams' students 100% credit for their own outcomes and describe your team's role as catalytic.
- **Dated Metrics:** Tie every student, outreach, and funding figure to its season and keep club founding year distinct from *FIRST* rookie year.

## Step 2: Student Draft Coaching and Anti-AI-Slop Audit

For 2027 the submission has three essays of up to 4,000 characters each, including spaces and punctuation, and no Executive Summary questions. *FIRST* asks teams not to use `<` or `>`. Confirm the questions, limit and deadline on the [official page](https://www.firstinspires.org/resources/library/frc/submitted-awards) each season.

When a student pastes one of their own essays:
1. Report the exact character count (including spaces) against that limit, and name the question the text answers.
2. Cross-check every factual claim against `ID-###` rows and mark any unverified statement `[NEEDS EVIDENCE]`.
3. Run a constructive **Anti-AI-Slop Check** adapted from `github.com/petergyang/no-ai-slop` (MIT License) so the draft reads like real high-schoolers talking to *FIRST* judges:
   - **Flag banned AI buzzwords and padding:** `delve`, `foster`, `leverage`, `utilize`, `facilitate`, `empower`, `streamline`, `robust`, `cutting-edge`, `paradigm shift`, `game changer`, `tapestry`, `realm`, `beacon`, `multifaceted`, `meticulous`, `intricate`, `paramount`, `transformative`, `elevate`, `embark`, `supercharge`, `harness`, `ever-evolving`, plus filler adverbs (`truly`, `fundamentally`, `crucially`, `literally`) and padding phrases (`at the end of the day`, `in today's world`, `when it comes to`, `it's worth noting`).
   - **Flag AI rhetorical clichés judges spot immediately:** Binary contrasts (`"We don't just build robots; we build leaders"`), throat-clearing openers, colon reveals (`"The outcome: lasting change"`), superficial `-ing` tails (`"highlighting our dedication"`, `"showcasing STEM access"`), importance puffery (`"stands as a testament"`, `"marks a pivotal moment"`), weasel attribution (`"many agree"`), synonym cycling, negative listing (`"Not X. Not Y. Z."`), dramatic fragments, rhetorical questions, fake-profound kickers, and `"In conclusion"` recaps.
   - **Flag formatting slop:** Zero emojis, no decorative mid-sentence bolding, no em-dash crutches (`—`), and plain prose instead of choppy bullet lists where sentences read stronger.
   - **Portability test:** Point out any sentence that could have been written by any other FRC team without changing a word, and ask the student what specific local story, date, student action, or measurable outcome replaces it.
   - **Self-eval:** Present feedback as clear coaching suggestions for the student to rewrite in their own voice, verify that your own coaching notes pass the anti-slop rules, and remind the student to review the final text with their mentor and include *FIRST* AI attribution where required.

---
## PLAYBOOK: ingest-comms

---
name: ingest-comms
description: Safely archive raw meeting notes, transcripts, email threads, chat exports, or task updates into raw/ and synthesize structured, attributed team notes into knowledge/.
---

# Ingest Communications & Notes (`ingest-comms`)

Use this skill whenever a student or mentor pastes, drops, or links a meeting transcript, sponsor email thread, chat summary (Slack, Discord, WhatsApp, Remind, Teams), task-board digest, or mentor feedback. Keeping verbatim material in `raw/` and concise digests in `knowledge/` preserves provenance without bloating the team's active context.

## Step 1 — Confirm Attribution, Date & Channel

1. Ask for or confirm the contributor tag (`[Name / Subteam]`) and the date in the team's configured timezone (`team-hq.yaml`).
2. Identify the intake channel and destination folders:
   - Meetings, standups, mentor syncs -> `raw/meetings/` + `knowledge/meetings/`
   - Emails, sponsor replies, outreach threads -> `raw/emails/` + `knowledge/comms/` (and update `knowledge/sponsors/pipeline.csv` if a sponsor status changed)
   - Chat exports (Slack/Discord/WhatsApp/Teams — especially critical if the team uses Slack Free, which hides messages after 90 days and deletes them after 1 year) -> `raw/chat/` + `knowledge/comms/` or `knowledge/meetings/`
   - Task-board or GitHub digests -> `raw/tasks/` + `knowledge/projects/` or `knowledge/open-loops.md`

## Step 2 — Privacy & Secret Redaction Gate (Mandatory)

Before writing ANY file to `raw/` or `knowledge/`:
1. Scan the text for:
   - Student personal data (phone numbers, home addresses, personal emails, government/school IDs, private DMs, photos of minors).
   - Secrets and credentials (API keys, Bearer tokens, passwords, session cookies, private cloud share capability keys, invite URLs).
2. **Redact** sensitive strings with `[REDACTED-PII]` or `[REDACTED-SECRET]` (or refuse to store raw credential blocks entirely) and inform the student what was scrubbed.
3. For chat exports (WhatsApp, Discord, Slack), strip phone numbers and replace full student names with first name/initials + subteam role where appropriate.
4. Save the sanitized raw input via `memory.write("raw/<channel>/YYYY-MM-DD-slug.md")`.

## Step 3 — Synthesize into `knowledge/`

Create a dated structured digest in `knowledge/<folder>/YYYY-MM-DD-slug.md` via `memory.write` using the `team-memory` schema:
- Write the summary in `team_language` (or the source language), keeping YAML frontmatter keys, tags, and paths in English (`ops_language`).
- Separate observations strictly by epistemic tag:
  - `[decision]` — Explicitly state **proposed** vs **mentor-approved**.
  - `[fact]` — Verified dates, measurements, sponsor replies, or delivered items (keep `sent`, `bounced`, `form_receipt`, `replied`, `pledged`, and `delivered` distinct).
  - `[open-loop]` — Concrete next step, owner, and verified deadline (distinguish external deadlines from internal team targets).
- Link related notes in `## Relations` (for example, `relates_to [[INDEX]]`, `updates [[open-loops]]`).

## Step 4 — Update Rolling Hubs & Report

1. Update `knowledge/open-loops.md` with newly opened or resolved action items (each tagged with `[Name / Subteam]`).
2. Update `knowledge/INDEX.md` only if a new recurring hub or project note was created.
3. If `tasks.add` is configured in `.agents/adapters.md`, offer a ready-to-approve list of task updates rather than auto-mutating external boards silently.
4. Reply concisely in the requester's language listing:
   - Exact files written (`raw/...` and `knowledge/...`)
   - Open loops added or closed
   - Any external send, spend, commitment, or decision that requires **mentor approval** before execution.

---
## PLAYBOOK: inventory-audit

---
name: inventory-audit
description: Audit FRC shop parts, electronics, and consumables across CSV, spreadsheets, Cheesy Parts, or FRCTools Orders while strictly enforcing blank-is-not-zero accuracy and reorder alerts.
---

# Shop Inventory Audit

Use this skill to reconcile physical shop counts, flag low-stock consumables, prevent duplicate build-season orders, and keep `knowledge/inventory/parts.csv` trustworthy across seasons.

## Core Epistemic Rule: `blank ≠ zero`

- **A blank quantity cell or missing row means `UNKNOWN / UNCOUNTED` — NEVER treat it as `0`.**
- Treating uncounted bins as `0` causes expensive duplicate COTS orders. Always separate output into:
  1. **Confirmed Low / Out of Stock** (explicit numeric count `<= reorder_point` with a verification date)
  2. **Unverified / Blank Entries** (needs physical bin check by a student before ordering)
  3. **Healthy Stock**

## Works With Any Inventory Setup (`.agents/adapters.md`)

- **Default (Zero-Setup):** Plain CSV in `knowledge/inventory/parts.csv` (editable in Excel, Google Sheets, or any text editor).
- **Spreadsheet / External Bridges:** Accepts CSV exports from Google Sheets, Excel, InvenTree, Snipe-IT, **`Team254/cheesy-parts`** (part manufacturing statuses), or **`orders.frctools.com`** (in-transit vendor orders).

## Workflow

1. **Load Current Records (`inventory.read`, `memory.read`):**
   - Read `knowledge/inventory/parts.csv` and `knowledge/inventory/orders.csv`.
   - If the student dropped a fresh export or physical bin-count note into `raw/`, parse and diff it against `parts.csv`.

2. **Reconcile & Flag Risks:**
   - **Critical Single-Point-of-Failure Spares:** Always check stock and health of high-risk FRC items: roboRIO / SystemCore, radio, PDH/PDP, VRM/RPM, batteries + chargers, motor controllers/motors, swerve gears/tread/belts, main breakers, RSL, Anderson/WAGO connectors, and fasteners.
   - **In-Transit Deduplication:** Cross-check `orders.csv` (or FRCTools Orders CSV) so items already ordered and in transit are NOT flagged for reordering.
   - **Consumables & Safety Gear:** Safety glasses, battery spill kit, zip ties, heat shrink, solder, Loctite, cutting fluid, CNC endmills, 3D printer filament.

3. **Generate Actionable Audit Report:**
   - Produce:
     - **Immediate Reorder Candidates** (confirmed low stock, not already on order)
     - **Shop Floor Count List** (blank/stale rows needing a 5-minute physical check, grouped by bin/location)
     - **In-Kind Sponsor Opportunities** (bulk raw stock, fasteners, or tools worth routing to `packs/pr-sponsors` or `addons/equipment-catalog/`)

4. **Update Records (`inventory.write`):**
   - Propose exact CSV edits with `last_verified` date and `[First Name / Subteam]` attribution. Confirm before overwriting existing verified counts.

---
## PLAYBOOK: judges-pit-prep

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

---
## PLAYBOOK: match-log-triage

---
name: match-log-triage
description: Triage FRC match anomalies, brownouts, comms drops, and mechanism failures from Driver Station or WPILib .wpilog/REV logs with strict anti-overconfidence guardrails and optional wpilog-mcp integration.
---

# Match Log & Telemetry Triage

Use this skill in the pits or shop after a failed match, sudden robot disable, brownout, autonomous miss, or intermittent mechanism glitch to systematically isolate root causes from real log evidence.

## Anti-Overconfidence & Evidence Guardrails (Inspired by FRC 2363 `wpilog-mcp`)

LLMs are notorious for sounding 100% confident about the wrong root cause during hectic competition turnarounds. Enforce these strict rules on every triage:
1. **Quote Exact Timestamps & Signals:** Every hypothesis must cite exact timestamps (match time or FPGA seconds) and measured values (battery voltage, CAN utilization, loop overrun ms, motor current, error flags).
2. **State What Is Missing:** If the required signal was NOT logged (e.g., no motor current or sensor raw value in the `.wpilog`), explicitly say **`NOT LOGGED — cannot prove from telemetry alone`** instead of guessing.
3. **Separate Observation from Hypothesis:** Always split output into **(A) Verified Log Facts**, **(B) Ranked Candidate Root Causes** (with confidence `High / Medium / Low`), and **(C) 2-Minute Physical Pit Checks** to prove or falsify each candidate.
4. **Never Deploy Unverified Fixes Straight to a Match Field:** Any code change resulting from log triage must pass local compile/simulation and physical bench/practice-field verification with a mentor/lead sign-off.

## Tool & MCP Integration (`.agents/adapters.md`)

- **With `TripleHelixProgramming/wpilog-mcp` (Optional Community MCP):** Query `.wpilog` and `.revlog` files directly via MCP tools to inspect battery voltage dips, brownout triggers, CAN errors, joystick inputs, and mechanism setpoints vs. actuals.
- **Without MCP (Offline Fallback):** Accept exported AdvantageScope CSV slices, Driver Station `.dslog`/text console dumps, or pasted error stack traces dropped into `raw/`.

## Standard 6-Check FRC Failure Triage Order

1. **Power & Brownout Check:** Did battery voltage drop below ~6.8V (or stage-1/2 brownout threshold)? Correlate dips with simultaneous high-current events (swerve acceleration + shooter spin-up + climb).
2. **Radio / FMS / DS Comms Check:** Lost packets, trip time spikes, radio reboot (~20–30s blackout), Ethernet cable disconnect, or static IP conflict?
3. **CAN Bus & Device Faults:** CAN bus utilization spikes, TX/RX timeouts, sticky motor controller faults, or loose CAN/Anderson connectors under impact?
4. **Code Loop Overruns & Exceptions:** Watchdog overruns (>0.02s), unhandled NullPointerException / crash-reboot loop, or conflicting Command requirements cancelling an active subsystem?
5. **Sensor & State-Machine Mismatch:** Inverted encoder, stale vision pose jump, triggered/unplugged limit switch, or wrong alliance-color mirroring in auto?
6. **Mechanical vs. Software Split:** Motor commanding full output while mechanism velocity stays near zero (jam, stripped gear, slipped belt/pulley, uncoupled shaft) vs. zero command output (software/input logic).

## Post-Triage Memory Handoff (`memory.write`)

- Log confirmed root causes and pit fixes in `knowledge/projects/match-triage-log.md` (`[First Name / Software]`, event + match #, root cause, fix verified `bench`/`on-robot`) so the same bug never bites the team twice at playoffs or next season.

---
## PLAYBOOK: match-strategy-card

---
name: match-strategy-card
description: Produce concise 1-minute drive-team match strategy cards using offline pit/match scouting data and cached TBA/Statbotics stats while enforcing FRC E301/R707 venue wireless rules.
---

# Competition Match Strategy Card

Use this skill at competitions (between qualification or playoff matches) to give the Drive Team and Drive Coach a crisp, scannable 1-page plan for the upcoming match.

## Venue Connectivity & FRC Rule E301 / R707 Guardrail

> **CRITICAL FRC VENUE RULE (E301 / R707):**
> **NEVER set up a team Wi-Fi router, access point, or local wireless hotspot in the pits or stands at an FRC competition venue.** Unauthorized wireless networks interfere with FMS field communications and violate Game Manual rules.
>
> This skill is designed for **100% offline pit/stand operation** using local cached files (`knowledge/sources/`, `raw/scouting/`), QR-code transfers (ScoutingPASS/QRScout), USB flash drives, or a local model running directly on the strategy laptop.

## Workflow

1. **Gather Match Roster & Local Data (`memory.read`):**
   - Input: Match number, Alliance color (Red/Blue), our 2 alliance partners, and the 3 opposing teams (plus optional live queuing info if viewing `frc.nexus` on venue-permitted cellular/ethernet).
   - Read local sources in priority order:
     1. **Live match scouting CSV / summary** from *this event* (`raw/` or `knowledge/projects/scouting-summary-*.md`) — highest weight!
     2. **Pit scouting notes** (drivetrain, starting-position preferences, auto paths, physical quirks)
     3. **Cached TBA / Statbotics baseline** (`knowledge/sources/frc-<event_key>.json`)

2. **Flag Auto Path Conflicts Immediately:**
   - Compare preferred autonomous starting zones and trajectories across all 3 alliance robots.
   - Explicitly flag potential **auto collisions** and propose clean lane separation or timed delays for the alliance pre-match huddle.

3. **Emit the 1-Page Drive-Team Match Card:**
   Keep it ultra-concise (readable in **45 seconds** while queuing!):
   - **Match Header:** Match #, Alliance Color, Partners, Opponents, Queuing notes.
   - **Alliance Role Split:** Who scores primary game pieces, who feeds/cycles, who plays defense (if any), and who handles endgame.
   - **Autonomous Plan:** Starting positions (Left / Center / Right) + conflict check + fallback if a partner's auto is unreliable.
   - **Opposing Threats & Counterplay:** Top opposing scorer to watch, likely opposing defense robot, and penalty/foul traps to avoid.
   - **Ranking Point (RP) Objective:** Exact threshold needed for bonus RP(s) — highlight whether going for the RP or guaranteeing the Win is higher priority.
   - **3 Questions to Ask Partners in the Queue:** Specific, gracious, fast confirmations (*"Which side do you start on for Auto?"*, *"Can you clear the center lane by T-11s?"*, *"Do you need the left climb station?"*).

4. **Post-Match 60-Second Debrief (Optional):**
   - After the match, accept 3 quick voice/text bullets from the drive coach (what broke, partner surprises, opponent speed) and append them to `knowledge/projects/match-notes-<event_key>.md` for alliance selection.

---
## PLAYBOOK: mechanism-doc

---
name: mechanism-doc
description: Turn CAD specs, prototyping notes, and shop updates into clear mechanism design logs, competition pit sheets, judges engineering binder pages, and Tech-to-PR build updates.
---

# Mechanism Documentation & Tech-to-PR Bridge

Use this skill to document robot subsystems so institutional knowledge survives senior graduation, competition judges see clear engineering reasoning, and the PR subteam gets accurate build updates without chasing engineers at midnight.

## Epistemic Labeling Rules (Mandatory)

Every quantitative claim (cycle time, shooter RPM, climb time, mass, current draw, accuracy) MUST carry an explicit status badge:
- **`CAD`** — designed/estimated in 3D CAD only
- **`sim`** — calculated or tested in software simulation
- **`bench`** — measured on a wooden/benchtop prototype
- **`on-robot`** — verified on the physical competition robot

Never present a `CAD` or `sim` estimate as proven competition performance.

## Supported Output Modes

Ask the student which output(s) they need (or produce the full bundle):

1. **Engineering Design Log (`knowledge/projects/<subsystem>.md`):**
   - Problem statement & game-rule constraints
   - Trade study / prototypes tested (what failed and why — judges love real iteration!)
   - Final chosen architecture, key specs (metric and/or imperial), motors/gear ratios/sensors
   - Known failure modes & pit spare parts needed
   - Author attribution (`[First Name / Mechanical]`) and date

2. **Competition Pit Spec Sheet (1-Page Judge & Alliance Summary):**
   - Crisp bullet specs for Technical Judges (Excellence in Engineering, Industrial Design, Innovation in Control) and visiting alliance-selection scouts
   - Honest status badges (`CAD`/`bench`/`on-robot`) + key photo/render slots from `raw/cad/<subsystem>/views/`

3. **Tech-to-PR Build Update (Ready for `brand-and-social` & Sponsors):**
   - Translates engineering jargon into plain, enthusiastic, **authentic student voice** (zero robotic hype or clichés)
   - Produces 3 short snippets in `team_language` (from `team-hq.yaml`):
     1. A 2–3 sentence **Social / Instagram / LinkedIn caption draft** (ready for PR review)
     2. A 3-bullet **Parent / Team Chat weekly digest**
     3. A **Sponsor Thank-You tie-in** highlighting any sponsor-donated materials, tools, or machining used on this mechanism

## Guardrails

- Remind the student to verify no sensitive/private strategy secrets or unapproved photos leave the team before external posting.
- Require mentor/lead approval before publishing external posts or sponsor updates.
- Save the canonical engineering record in `knowledge/projects/` (`memory.write`) and link it from `knowledge/INDEX.md`.

---
## PLAYBOOK: memory-lint

---
name: memory-lint
description: Audit knowledge/ and raw/ for broken wikilinks, malformed frontmatter, stale or ownerless open loops, contradictory decisions, inventory/pipeline drift, and accidental student PII or secret leaks.
---

# Team Memory Hygiene Audit (`memory-lint`)

Run this skill weekly during build season, before major sponsor pushes, or before regional/championship competitions to keep the team's Markdown brain accurate, clean, and privacy-safe.

## Checks to Run

1. **Frontmatter & Schema Validation:**
   - Inspect every Markdown note under `knowledge/` (excluding `README.md` and `knowledge/sources/`).
   - Verify valid YAML frontmatter containing `title`, `type`, `permalink`, `tags`, `updated`, and `author`, plus `## Observations` and `## Relations` sections.
2. **Wikilink & Index Integrity:**
   - Verify every `[[Target]]` wikilink in `knowledge/` resolves to an existing note title, filename, or permalink.
   - Flag broken links and orphaned domain hub notes missing from `knowledge/INDEX.md`.
3. **Open-Loop Hygiene (`knowledge/open-loops.md`):**
   - Flag items whose deadline has passed without a status update.
   - Flag active items missing an owner or a clear next action.
   - Identify completed items that should be moved into a dated resolved section or archived into their topic note.
4. **Cross-File Consistency & Drift:**
   - Check `knowledge/decisions/` against `knowledge/projects/`, `knowledge/team-profile.md`, and `knowledge/comms/source-map.md` for superseded URLs, conflicting dates (e.g., club founding year vs FRC rookie year), or outdated subteam leads.
   - Check `knowledge/sponsors/pipeline.csv` vs `knowledge/sponsors/impact-ledger.csv` to ensure every `pledged`/`delivered` sponsor with confirmed funds/materials is accurately reflected without mixing Cash, Grants, and In-Kind Fair Market Value.
   - Check `knowledge/inventory/parts.csv` for blank quantities incorrectly summarized as zero (enforce `blank != zero`).
5. **Privacy, YPP & Secret Scan (Highest Priority):**
   - Scan `knowledge/`, `raw/`, and `team-hq.yaml` for:
     - API keys, Bearer tokens, private keys, passwords, session cookies, private Google Drive share capability keys, or invitation links.
     - Student PII (personal phone numbers, home addresses, personal emails, government IDs, unredacted WhatsApp phone exports).
     - Any accidental public-repo risk (remind the team to verify their instantiated HQ repository is set to **Private** on GitHub if it contains sponsor contacts or budgets).
   - If the local verification script is available, recommend running `node scripts/verify-hq.mjs`.

## Report & Safe Fixes

- Apply low-risk structural fixes (e.g., fixing a broken `[[wikilink]]` spelling or formatting frontmatter) only when explicitly authorized; never silently delete decisions or rewrite mentor-approved records.
- Deliver a concise report in `team_language` grouped into:
  1. **Critical Privacy / Secret Findings** (fix immediately)
  2. **Stale or Ownerless Open Loops**
  3. **Broken Links & Contradictions** (flagging any conflicting decisions that need captain/mentor confirmation)
  4. **Suggested Next Cleanup Actions**.

---
## PLAYBOOK: outreach-log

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

---
## PLAYBOOK: pit-packing-checklist

---
name: pit-packing-checklist
description: Generate a tailored, subteam-assigned FRC competition pit packing checklist covering robot, spares, batteries, tools, safety gear, programming/scouting hardware, and PR/Impact materials.
---

# Competition Pit Packing Checklist

Use this skill 1–2 weeks before any regional, district, or off-season FRC competition so nothing critical (like the radio power cable, safety glasses, Impact Documentation binder, or sponsor banner) gets left behind in the shop.

## Workflow

1. **Gather Event & Robot Context (`memory.read`, `inventory.read`):**
   - Read `knowledge/projects/robot-specs.md`, `knowledge/projects/wiring-map.md`, `knowledge/inventory/parts.csv`, and `knowledge/sponsors/tiers.md` (to verify all required sponsor banners/logos/handouts are packed!).
   - Confirm competition details: event name, travel mode (van/bus/flight/trailer — **airline lithium/SLA battery & tool rules if flying!**), event dates, and whether a practice robot or spare mechanism is traveling.

2. **Generate Categorized, Owner-Assigned Checklist:**
   Organize into 7 clear bins with `[ ] Packed`, `[ ] Verified`, and `Owner` columns:
   - **1. Robot & Critical Control System Spares:** Robot, bumpers (red + blue + compliant numbers), battery cart + tested SLA batteries + chargers + Battery Beak/load tester, spare roboRIO/SystemCore, configured team radio + PoE/power cables, spare PDH/PDP, fuses/breakers, spare motor controllers & motors, spare sensors/cameras.
   - **2. Mechanical Spares & Raw Stock:** Mechanism-specific wear spares (derived from `robot-specs.md`: belts, chains, master links, gears, wheels/tread, polycarbonate/aluminum patch stock, shafts, bearings), fastener organizer (exact metric/imperial sizes on this robot!), zip ties, tape, Loctite.
   - **3. Tools & Electrical Bench:** Metric/imperial hex & wrench sets, crimpers (Anderson, ferrules, WAGO), wire strippers, soldering iron + solder, multimeter, drill + charged batteries + drill bits, rivets + riveter, power strip & heavy-duty extension cord (check venue outlet rules).
   - **4. Safety & Pit Setup:** **ANSI Z87.1 safety glasses** (bulk pack for visitors/judges + team!), first-aid kit, battery acid spill kit (baking soda, nitrile gloves, ziplock bags, safety goggles), closed-toe shoe reminder, pit banners/frame, table cloth, fire-retardant banner compliance check.
   - **5. Driver Station, Programming & Scouting:** Primary + backup Driver Station laptops (charged, offline WPILib/vendor installers + Ethernet dongle + USB-A/C cables + joysticks/controllers), USB flash drives for offline log/code transfer, offline scouting devices + QR scanner/power banks (note: **NO team Wi-Fi routers or hotspots — FRC Rule E301/R707**).
   - **6. PR, Judges & Impact Award Kit:** Impact Award presentation backup on USB + printed cue cards, Impact Documentation Form proof binder/tablet, pit spec sheets, sponsor thank-you cards/buttons/swag, business plan copies, team rosters & media release notes.
   - **7. Travel & Team Logistics:** Student/mentor emergency contact binder (kept with adult Lead Mentors only — **never commit student PII to Git!**), snacks/water plan, team shirts, load-in cart.

3. **Run Pre-Departure Audit & Save (`memory.write`):**
   - Flag any spare part currently marked `LOW` or `UNKNOWN` in `knowledge/inventory/parts.csv` so students resolve it before load-out.
   - Save the checklist to `knowledge/projects/pit-checklist-<event>.md` and link open packing blockers in `knowledge/open-loops.md`.

---
## PLAYBOOK: purchase-request

---
name: purchase-request
description: Prepare mentor-gated FRC purchase requests with inventory deduplication, budget impact, vendor cart formatting, school PO checks, and international shipping/customs lead-time warnings.
---

# Purchase Request & Procurement Gate

Use this skill whenever a student needs to buy robot parts, raw materials, tools, electronics, or PR/event supplies.

## Hard Spend Guardrail (Mentor Approval Required)

- **Students and AI NEVER place orders or commit team funds without explicit mentor/treasurer approval.**
- Every purchase request must state: exact item, SKU/URL, unit price, quantity, shipping/tax/duty estimate, currency, budget category, needed-by date, and why existing shop inventory does not cover it.

## Workflow

1. **Deduplicate First (`inventory.read`):**
   - Check `knowledge/inventory/parts.csv` and `knowledge/inventory/orders.csv`.
   - Confirm the item is neither already sitting in the shop (check `blank ≠ zero` items first!) nor already on an open order.

2. **Check In-Kind / Reuse Alternatives:**
   - For high-cost raw stock, fabrication, or tools, ask: *Can we request this in-kind from an existing or prospective local sponsor?* If yes, offer to cross-log it for the PR subteam (`sponsor-outreach-drafts` / `addons/equipment-catalog/`).

3. **Build Structured Purchase Request:**
   - Normalize vendor lines (compatible with pasting into **`orders.frctools.com`**, Google Sheets/Excel, or `knowledge/inventory/orders.csv`):
     - `request_id`, `date`, `requested_by`, `subteam`, `vendor`, `part_name`, `sku_or_url`, `qty`, `unit_price`, `currency`, `est_shipping_tax`, `total_local_and_usd`, `priority`, `needed_by`, `status: pending_mentor_approval`
   - Show **Budget Impact**: remaining subteam budget before and after this request (if budget data exists; otherwise mark `[CHECK WITH TREASURER/MENTOR]`).

4. **Lead-Time, School PO & International Customs Checks:**
   - **School District / Booster PO Teams:** Flag approved-vendor restrictions and typical 1–3 week school PO approval lead time; identify whether the order must route through a booster/nonprofit account or school procurement portal.
   - **International Teams (Outside Vendor Country):** Explicitly warn about **international freight cost, import customs duties/VAT, customs broker hold delays (often 1–3+ weeks during build season)**, and currency exchange buffers; suggest batching small vendor orders into consolidated shipments or checking local metric equivalents when urgent.

5. **Output Mentor Sign-Off Card (`memory.write`):**
   - Print a concise 5-line **Mentor Approval Summary** ready to paste into the team's approval channel (Slack/Discord/WhatsApp/Email, following YPP transparent group-channel rules).
   - Append the row to `knowledge/inventory/orders.csv` with `status: pending_mentor_approval` (and add a reminder in `knowledge/open-loops.md` if blocking robot build).

---
## PLAYBOOK: robot-code-onboarding

---
name: robot-code-onboarding
description: Guide FRC programming onboarding, robot codebase architecture, and AI-assisted PR reviews with Team 360 Ask-First safety gates, rookie no-AI learning boundaries, FRC R303 compliance, and optional community FRC MCP composition.
---

# Robot Code Onboarding & Safe AI Programming Rules

Use this skill to help programming leads and mentors onboard new students, write a clean robot-repo `AGENTS.md`/`CLAUDE.md`, review robot pull requests, and connect optional open-source FRC technical MCP servers without creating unsafe robot behavior or bypassing student learning.

## Core FRC Programming Guardrails

1. **Rookie Learning Boundary ("Robots Building Kids"):**
   - First-year programmers should solve foundational starter issues (basic commands, sensor reads, git PR flow) **by reasoning through them first** rather than pasting uncomprehended AI code.
   - When a rookie asks for help, act as a **Socratic mentor**: explain concepts, point to official WPILib docs, and ask them to trace the state machine before writing code.
   - *A student who directs an assistant, reads every line, tests in simulation, and catches bugs is learning real engineering; a student who blindly accepts code that compiles is not.*

2. **Team 360-Style "Ask First" Safety List (Mandatory Human Sign-Off):**
   Never modify or merge changes to any of the following without explicit human/mentor review and physical bench verification:
   - **CAN IDs, PWM/DIO/Analog ports, and PDH/PDP channels** (must match `knowledge/projects/wiring-map.md`)
   - **Robot disable / safety / soft-limit / current-limit behavior** (motors MUST stop safely on disable and respect physical hard stops!)
   - **Autonomous routines & trajectory paths** (physical collision risk)
   - **Vendor dependency upgrades (`vendordeps/`) or WPILib / SystemCore breaking API migrations**
   - **Folder architecture or state-machine refactors**

3. **FRC Rule R303 (Pre-Kickoff Public Code Rule):**
   - If the team keeps OpenTeamHQ in a **private** repository, **NEVER** copy private pre-Kickoff robot code snippets stored here onto the current season's competition robot unless that code was published publicly **prior to Kickoff** per FRC Rule R303. Keep competition robot code in its own dedicated robot repository and clarify public-before-Kickoff rules with the lead programming mentor.

4. **Compose Existing Community FRC MCPs (Never Guess Stale APIs):**
   Because WPILib, SystemCore, CTRE Phoenix 6, REVLib, PathPlanner, PhotonVision, and AdvantageKit change every season, LLMs relying only on stale training memory frequently generate uncompilable code. Check `.agents/adapters.md` and `adapters/mcp-presets.json` to connect proven community servers:
   - **`fikretyukselit/frc-mcp`** (MIT, Fikret Yüksel Foundation IT) — current WPILib + Phoenix 6, REVLib, PhotonVision, PathPlanner, Choreo, AdvantageKit, YAGSL docs & migration lookup
   - **`ramalamadingdong/agentic-csa`** (BSD-3) — language-filtered (Java/C++/Python) WPILib, REV, CTRE, Redux, PhotonVision documentation reference desk
   - **`CaryWang1234/delphi-mcp`** (`chief-delphi-mcp`, MIT) — read-only Chief Delphi forum context respecting `robots.txt`

## Workflow

1. **Generate or Audit a Robot-Repo Contract (`AGENTS.md` / `CLAUDE.md`):**
   Help the programming lead write a concise (<200-line) repo contract pinning: exact WPILib/Java/C++/Python version, vendor library versions, Gradle commands (`./gradlew build`, `./gradlew test`, `./gradlew simulateJava`), subsystem IO abstraction rules, CAN ID table reference, PR safety checklist, and the "Ask First" gate.
2. **First-Pass Safety PR Review:**
   Check robot PRs against safety & reliability basics: unbounded loops, null sensor handling, missing current limits or soft limits, unclosed resources, units mismatch (meters vs. inches, radians vs. degrees, rotations vs. RPM), and thread-safety.
3. **Document & Hand Off (`memory.write`):**
   Record key architecture choices in `knowledge/decisions/` and keep `knowledge/projects/robot-specs.md` synced so next season's leads inherit a living handbook instead of tribal knowledge.

---
## PLAYBOOK: scouting-csv-analyst

---
name: scouting-csv-analyst
description: Analyze offline FRC scouting CSV exports from ScoutingPASS, QRScout, or custom spreadsheets to surface clean team rankings, consistency metrics, anomaly flags, and alliance-selection picklists.
---

# Offline Scouting CSV Analyst & Picklist Builder

Use this skill to turn raw match-scouting and pit-scouting CSV exports (from **ScoutingPASS**, **QRScout**, Google Sheets, Excel, or custom offline PWAs) into transparent, verifiable picklist insights without requiring venue internet.

## Epistemic & Statistical Guardrails

- **Never fabricate numbers or extrapolate past sample size.** Always display **`n` (matches scouted)** beside every average.
- **Distinguish `blank` vs `0`:** If a scout missed a field (`blank`/`NA`), exclude it from the denominator and flag the data gap rather than silently scoring `0`.
- **Separate Raw Performance from Subjective Notes:** Keep hard counts (auto pieces, teleop cycles, climb success rate, breakdowns/disabled matches) distinct from qualitative scout comments (driver smoothness, defense skill, attitude).
- **Venue Rule Reminder (E301/R707):** Collect QR codes and transfer CSVs offline via QR scanners, USB drives, or wired links — never create a rogue pit Wi-Fi network.

## Workflow

1. **Inspect & Clean the CSV (`raw/`):**
   - Read the CSV header and first rows to auto-detect schema (ScoutingPASS JSON-to-CSV, QRScout, or custom team columns).
   - Run a **Data Hygiene Check** before ranking anyone:
     - Duplicate `(team_number, match_number)` entries
     - Impossible outliers (e.g., 99 game pieces from a fat-fingered scout input)
     - Missing matches or low-sample teams (`n < 3`)
     - Disabled / tipped / comms-loss matches (compute both **All-Match Mean** and **Healthy-Match Mean** so one blown breaker doesn't hide a strong robot, while still flagging reliability!).

2. **Compute Transparent Per-Team Metrics:**
   - **Consistency Over Peak:** Show Mean, Median, Max, and Reliability Rate (% matches functional without breakdown/comms loss).
   - **Phase Breakdown:** Auto consistency, Teleop scoring/cycling, Endgame reliability, and Defense/Penalty flags.
   - **Trend Check:** Flag teams whose last 3 matches improved sharply (fixed early Day-1 mechanical/code bugs!).

3. **Build Role-Based Alliance Selection Picklists:**
   Ask the strategy lead what our robot's strengths/weaknesses are (from `knowledge/projects/robot-specs.md`), then produce:
   - **First-Pick Candidates** (high-output, reliable scorers that complement our auto/endgame)
   - **Second-Pick Specialists** (reliable endgame, strong defense, feeder, or consistent complementary auto)
   - **Do-Not-Pick / Verify-In-Pit Flags** (chronic electrical brownouts, fragile mechanisms, unresolved penalties — always with objective evidence, maintaining *Gracious Professionalism*)

4. **Export Auditable Summary (`memory.write`):**
   - Write a clean Markdown + CSV summary to `knowledge/projects/picklist-<event_key>.md` citing exact match numbers for every outlier or breakdown claim so the human strategy team makes the final call in the alliance selection meeting.

---
## PLAYBOOK: season-archive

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

---
## PLAYBOOK: session-handoff

---
name: session-handoff
description: Close out substantive team work by recording attributed decisions, evidence labels, and next actions into knowledge/ and open-loops.md so the next teammate can resume cleanly.
---

# End-of-Session Handoff (`session-handoff`)

Run this workflow at the end of any substantive work session (unless the requester asked for a read-only check or explicitly requested not to save). High-school robotics work happens in short bursts across rotating students; a clean 60-second handoff stops institutional knowledge from walking out the door.

## Checklist

1. **Verify attribution (`[Name / Subteam]`):**
   - Confirm who ran the session. On shared lab computers (`shared_workstation_attribution: true`), always ask for `[Name / Subteam]` before recording decisions or open-loop edits.
2. **Record durable outcomes in `knowledge/` (`memory.write`):**
   - Save new technical, PR, sponsorship, outreach, or operational findings into the appropriate domain note (or a new dated file `knowledge/decisions/D-###-slug.md` or `knowledge/meetings/YYYY-MM-DD-slug.md`).
   - **Keep evidence stages strictly distinct:**
     - `[idea]` — Unapproved brainstorm or option.
     - `[decision]` — Explicitly note whether **proposed** or **mentor-approved**.
     - `[verified]` — Confirmed real-world outcome (email verified in Sent, part physically received, test passed).
   - **Engineering evidence labels:** For robot, CAD, or software work, explicitly tag whether a finding came from an **estimate**, **CAD check**, **simulation**, **bench test**, or **on-robot test**.
   - **Draft honesty:** Never mark an unsent email, unsubmitted grant, or unmerged PR as "completed" or "sent"; record it as `draft ready — pending mentor approval`.
3. **Refresh `knowledge/open-loops.md`:**
   - Mark completed items as resolved with date and `[Name / Subteam]`.
   - Add new pending actions with a single named owner, concrete next step, and deadline (clearly distinguishing official external deadlines from internal team targets).
   - If any external tool failed or was offline during the session, log the gap as an open loop so the next teammate does not assume it was checked.
4. **Sync via the configured adapter (`.agents/adapters.md`):**
   - **Git / Local Folder:** Suggest or prepare a clean commit message (`handoff: YYYY-MM-DD <topic> [Name/Subteam]`) and remind the student to pull/rebase before pushing to the team's **private** HQ repo. Never push directly to protected robot/web production branches without PR approval.
   - **Web-Chat / Manual:** Emit a single copy-pasteable `### Team Memory Update` Markdown block naming the exact destination file(s) so the student can save it in 10 seconds.
   - **Optional External Journal/Wiki Adapter:** Only if the team configured an external journal or doc adapter in `.agents/adapters.md`, prepare a 25–50 word chronological entry for review.
5. **Deliver a crisp 3-part closing summary:**
   - **What changed / was produced** (with exact file paths, drafts, or test results)
   - **What needs mentor approval** (exact action + recipient/cost/scope, or "None")
   - **Single clearest next action + owner** for the next shift.

---
## PLAYBOOK: share-impact-win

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

---
## PLAYBOOK: sponsor-deliverables

---
name: sponsor-deliverables
description: Track sponsorship tier benefits, vector logo approvals, robot/shirt/banner placement deadlines, and end-of-season thank-you packets so no promised sponsor deliverable is ever missed.
---

# Sponsor Deliverables & Renewal Readiness (`sponsor-deliverables`)

Landing a sponsor is only half the job—retaining them for 3–5+ seasons depends on fulfilling every promised benefit on time. Use this skill whenever a sponsor reaches `pledged` or `delivered` in `knowledge/sponsors/pipeline.csv`, before print/apparel deadlines, and after competition events.

## Core Data Sources

- `memory.read("knowledge/sponsors/tiers.md")` — Official benefit matrix per tier (logo size/placement on robot, pit banner, team shirts, website, social shoutouts, robot demos, thank-you plaque/report).
- `memory.read("knowledge/sponsors/pipeline.csv")` & `knowledge/sponsors/impact-ledger.csv` — Confirmed sponsors and tiers.
- `knowledge/team-profile.md` — Brand/print guidelines and official competition dates.
- `calendar.list` & `tasks.list` (via `.agents/adapters.md`) — Print vendor cutoffs and competition load-in dates.

## Deliverable Checklist per Confirmed Sponsor

When a sponsor is confirmed (`pledged` or `delivered`), generate or update a structured checklist in `knowledge/sponsors/deliverables-YYYY.md` (or linked tracker) covering:
1. **Logo & Usage Approval:**
   - High-resolution vector logo collected (`SVG` / `EPS` / `PDF`, plus light/dark background variants).
   - Written confirmation of sponsor's exact official name spelling and logo clear-space rules (never distort, recolor without permission, or scrape low-res JPEGs from Google Images).
2. **Physical Placements (Track Hard Print Deadlines!):**
   - Team shirts / hoodies (screen-print / embroidery cutoff date)
   - Pit banner & sponsor board (print proof cutoff date)
   - Robot sponsor panels (size & mounting verified with Mechanical/CAD before bag/load-in)
3. **Digital & Event Recognition:**
   - Team website & social media thank-you post (drafted via `brand-and-social`; mentor-approved before publishing)
   - Official *FIRST* Dashboard sponsor listing (exact legal/display name entered before Regional/District lock!)
   - Competition invite / VIP pit tour schedule (coordinated with mentor; YPP-compliant)
4. **Post-Season Retention Package:**
   - Season recap & thank-you letter with real robot/pit photos showing **their actual logo on the robot/banner/shirt**
   - Optional school/tax acknowledgment receipt (prepared by school/booster treasurer—never fabricated by AI)
   - Next-season warm renewal trigger logged in `knowledge/open-loops.md`.

## Guardrails

- **Never over-promise:** Verify any custom deliverable (factory demo day, custom decal, press release) against `knowledge/sponsors/tiers.md` and mentor approval before committing.
- **Print proof honesty:** Digital mockups do not guarantee screen-print, embroidery, or vinyl color/legibility—always flag physical vendor proofs before production runs.
- **No silent misses:** Surface any unfulfilled deliverable within 14 days of a print or event cutoff into `knowledge/open-loops.md` so `weekly-check` alerts leadership in time.

---
## PLAYBOOK: sponsor-impact-ledger

---
name: sponsor-impact-ledger
description: Maintain a 100% local ledger of confirmed cash sponsorships, grants, and in-kind materials (FMV + FX provenance + attribution tier) in knowledge/sponsors/impact-ledger.csv to generate the team's own Business Plan tables and a sourced fact list for the Impact essays.
---

# Local Sponsor & Impact Ledger (`sponsor-impact-ledger`)

Use this skill whenever your team confirms a cash sponsorship, competitive grant, or in-kind material/service donation, or when you need clean financial tables for your **own** FRC Business Plan, Sponsor Renewal Packet, or *FIRST* Impact Award essays.

**100% Local-First Guarantee:** Everything recorded here stays strictly inside your team's private `knowledge/sponsors/impact-ledger.csv`. Zero data ever leaves your computer or repository automatically.

## Canonical Local Schema (`knowledge/sponsors/impact-ledger.csv`)

Maintain one row per confirmed donation or grant (only after `pledged` or `delivered` in `pipeline.csv`; never log prospects or `form_receipt` auto-replies):

| Column | Required Values / Format | Why It Matters |
| :--- | :--- | :--- |
| `entry_id` | Local ID, e.g., `IL-2027-001` | Clean audit trail & anti-double-counting |
| `season` | e.g., `2027` | Supports 3-year *FIRST* sustainability tracking |
| `date` | `YYYY-MM-DD` | Exact date pledge or delivery was confirmed |
| `internal_ref` | Local sponsor ID or company/grantor ref (**LOCAL PRIVATE ONLY**) | Ties to `pipeline.csv` for your Business Plan; **automatically stripped** by `share-impact-win` |
| `type` | `cash` \| `grant` \| `in_kind_fmv` | **Strictly separates liquid Cash, Grants, and In-Kind Fair Market Value** (never mix them!) |
| `currency` | ISO code (`USD`, `TRY`, `EUR`, `CAD`, `ILS`, `MXN`, `AUD`, etc.) | Supports international FRC teams natively |
| `amount` | Numeric amount in `currency` | Original verified figure |
| `fx_rate_to_usd` | Numeric rate used (e.g., `1.0000` for USD) | Transparent currency normalization |
| `fx_date` | `YYYY-MM-DD` | Provable exchange-rate provenance |
| `usd_equivalent` | Numeric USD total | Standardized comparison |
| `attribution` | `direct_assist` \| `workflow_assisted` \| `unassisted` | Honest separation: **only** tag `direct_assist` (pitch/packet/grant/prospect list built with OpenTeamHQ) or `workflow_assisted` (follow-up/pipeline managed in OpenTeamHQ); tag pre-existing legacy sponsors `unassisted`! |
| `shared_to_openteamhq` | `false` \| `true` (or `true (YYYY-MM-DD)`) | Prevents accidental double-reporting |
| `verification_ref` | Pointer to local receipt/email/photo (no PII) | Verifiable proof for your team's Documentation Form |
| `notes` | Status (`pledged`/`delivered`), FMV basis (`"McMaster retail price"`, `"Donor invoice"`, `"Local CNC quote"`), and category tags (e.g., `cnc_aluminum_stock`) (**LOCAL PRIVATE ONLY**) | Documents judge-grade Fair Market Value basis; stripped before sharing |

## Core Local Workflows

### 1. Log a Confirmed Win
When a student reports a new confirmed sponsorship, grant, or material donation:
1. Ask for any missing required field (especially `type`: `cash` vs `grant` vs `in_kind_fmv`, FMV basis in `notes`, `currency` + `fx_date`, and honest `attribution`).
2. Check `knowledge/sponsors/impact-ledger.csv` for duplicates before appending.
3. Sync the matching row in `knowledge/sponsors/pipeline.csv` (and remind the team to run `sponsor-deliverables` if benefits are owed).
4. **Gentle Transparent Local Reminder (Zero Network Calls):**
   - Check `team-hq.yaml` (`impact_reminders`, defaults to `true`; skip if `false`).
   - If the newly logged row has `attribution` equal to `direct_assist` or `workflow_assisted`, print this short local note:
     > *Congrats to your students on the confirmed win. Win details stay in your ledger unless you and your mentor choose to share them. Whenever you and your mentor are ready, run `share-impact-win` to build a privacy-scrubbed aggregate summary (all sponsor names and PII stripped) for `community/IMPACT_WALL.md` via GitHub Issue and request a reciprocal International FIRST Collaboration Letter. Set `impact_reminders: false` in `team-hq.yaml` to turn off these local reminders.*

### 2. Generate Your Team's Own Business Plan Financial Summary (`/sponsor-summary`)
Read `knowledge/sponsors/impact-ledger.csv` across **all** attribution tiers (`direct_assist` + `workflow_assisted` + `unassisted`) for the requested season(s) and output:
- Clean Markdown table strictly separating:
  1. **Liquid Cash Sponsorships** (`pledged` vs `delivered`)
  2. **Competitive Grants** (`pledged` vs `delivered`)
  3. **In-Kind Materials, Hardware & Services (Fair Market Value)** with FMV basis notes
- Diversification metrics (count of unique sponsors, % from top sponsor, YoY sponsor retention if multi-season rows exist).

### 3. List the Funding Facts for Your Team's *FIRST* Impact Essays (`/my-impact-draft`)
List the verified funding and partnership facts with their season and source. They fit the third 2027 essay, about sustainability (up to 4,000 characters). Students write the essay themselves and disclose AI assistance per *FIRST* policy.

---
## PLAYBOOK: sponsor-outreach-drafts

---
name: sponsor-outreach-drafts
description: Draft personalized, authentic student-voiced sponsor emails, follow-ups, and in-kind hardware pitches enforcing petergyang/no-ai-slop writing rules, student-owner verification, YPP two-deep CC, and strict mentor approval gates.
---

# Sponsor Outreach Drafts (`sponsor-outreach-drafts`)

Use this skill to draft cold outreach, renewal letters, follow-ups, thank-you notes, and in-kind material or equipment requests. Every message starts as a draft and follows `adapters.email.policy` in `team-hq.yaml` (`draft-only` by default, or opt-in `approved-send` with explicit confirmation from an authorized role in `adapters.email.allowed_senders`).

## Step 1: Pre-Draft Verification

Before writing a single line:
1. Run `memory.read("knowledge/sponsors/pipeline.csv")`, `knowledge/sponsors/tiers.md`, and `knowledge/team-profile.md`.
2. Confirm `do_not_contact` is `false` (not opted out or excluded by school/alumni rules) and check `owner_role` so the existing student owner keeps the relationship.
3. Run `mail.search(company)` (or ask the student to paste the latest thread, including Sent) to check what the team last wrote, which attachment was already sent, and whether a bounce or reply arrived. Never draft a cold email to an organization with an active thread.
4. Verify club facts from `knowledge/team-profile.md`: keep club founding year distinct from *FIRST* rookie year, date all member and outreach numbers to their season, and tie requested parts or materials to real needs in `knowledge/inventory/` or `addons/equipment-catalog/`.

## Step 2: Anti-AI-Slop Student Voice Rules

Write in `team_language` from `team-hq.yaml` (or the recipient's language) so the message reads like a sharp high-school robotics student talking plainly to an engineer or manager. Follow the anti-slop rules adapted from `github.com/petergyang/no-ai-slop` (MIT License):

### Cut Banned Words and Empty Filler
- **Banned English words:** `delve`, `foster`, `leverage`, `utilize`, `facilitate`, `empower`, `streamline`, `robust`, `cutting-edge`, `paradigm shift`, `game changer`, `this is huge`, `this changes everything`, `tapestry`, `realm`, `beacon`, `multifaceted`, `meticulous`, `intricate`, `paramount`, `transformative`, `elevate`, `embark`, `supercharge`, `harness` (as a buzzword), `ever-evolving`.
- **Banned native-language equivalents** (e.g., Turkish: `"Umarım bu e-posta size iyi ulaşır"`, `"inovatif ekosistem"`, `"sinerji yaratmak"`, `"öncü vizyonumuz"`, stiff passive chains).
- **Cut empty adverbs and padding phrases** when they add no meaning: `just`, `literally`, `honestly`, `simply`, `actually`, `truly`, `fundamentally`, `importantly`, `crucially`, `inherently`, `inevitably`, `it's worth noting`, `at the end of the day`, `when it comes to`, `in today's world`, `in order to`, `going forward`.

### Cut Structural and Formatting Slop (20+ Patterns)
1. **Binary contrasts:** Cut `"This isn't just a club; it's a family"` or `"It's not X. It's Y."` State Y directly.
2. **Throat-clearing and faux-insight setups:** Cut `"I hope this email finds you well"`, `"Here's the thing"`, `"What most people miss"`. Open with why you are writing to this specific company in sentence 1.
3. **Colon reveals:** Cut `"The best part: students build it all."` Write a plain sentence.
4. **Superficial `-ing` tails:** Cut trailing `"highlighting our commitment"`, `"showcasing student leadership"`, `"underscoring..."`. State concrete cause and effect instead.
5. **Importance puffery and metadiscourse:** Cut `"stands as a testament"`, `"plays a vital role"`, `"the key point is"`. Give the concrete number or build fact and let the reader judge.
6. **Weasel attribution, synonym cycling, and fake-strong verbs:** Name the real source or cut `"studies show"`. Use plain verbs (`build`, `machine`, `need`, `ask`) and repeat clear nouns instead of cycling `"our organization / our initiative / our program"`.
7. **Negative listing, dramatic fragments, rhetorical questions, and summary kickers:** Cut `"Not X. Not Y. Z."`, `"That's it."`, `"What if...?"`, and `"In conclusion"` or mic-drop endings. Close with one clear ask.
8. **Formatting and punctuation hygiene:** Zero emojis in subject lines, headings, or email body. No decorative mid-sentence bolding. Avoid bullet lists when two plain sentences read better. Do not lean on em dashes (`—`); use commas, periods, or parentheses instead.

### Concrete Student Craft and Portability Test
- Lead with a real connection in sentence 1 or 2 (their product, plant location, or trade, e.g., `"Our students machine our drivetrain plates 15 minutes from your Gebze plant"`).
- Keep cold outreach between 120 and 180 words with one specific, low-friction ask (a 15-minute call, reviewing a 1-page equipment list, or donating specific 6061 aluminum stock).
- Keep your school, *FIRST*®, your team, project partners, and sponsors distinct.
- **Portability test:** Read every sentence back. If a sentence could be pasted into any high school's sponsor email unchanged, rewrite it with your team's real city, parts, robot work, or season numbers, or cut it.

### Mandatory Self-Eval Pass
Before showing the draft, run a quick internal pass over your text: zero banned words, zero em-dash crutches, zero emojis, zero AI openers or summary kickers, active human subjects (`"Our students machined..."`), and every claim verified against `knowledge/`.

## Step 3: Draft Delivery and YPP Two-Deep Safety

- Create the draft via `mail.draft(to, cc, subject, body, attachments)` from `.agents/adapters.md` (draft folder, `.eml` draft via `adapters/email/make-eml-draft.mjs`, or copy-paste card in `knowledge/comms/drafts/`).
- **YPP Two-Deep Communications Rule:** Every external student email MUST include the lead mentor or official team role mailbox (`info@teamXXXX.org` or `mentors@teamXXXX.org`) in `CC:` so no private 1-on-1 youth-to-adult thread occurs. Keep personal student phone numbers and home addresses out of email signatures.

## Step 4: Email Policy and Exact-Action Approval Gate

Check `adapters.email.policy` and `adapters.email.allowed_senders` in `team-hq.yaml` alongside `knowledge/people/roles.md`:
- **`draft-only` (default):** Prepare and save drafts only. Never send emails from the AI tool.
- **`approved-send` (opt-in):** Prepare the draft first, show the complete exact preview below (preserving YPP two-deep adult CC), verify the approver matches a role or subteam listed in `adapters.email.allowed_senders` (mapped in `knowledge/people/roles.md`), and send via the connected live mail plugin or Mode A MCP ONLY after that authorized person gives explicit send confirmation for that exact draft.
- **Hard limits in every mode:** Never bulk-send without reviewing each recipient and message. Never send during unattended or scheduled runs (scheduled runs always stay `draft-only`). Never auto-submit web forms or commit sponsor benefits, dollar amounts, or delivery dates.

Always present the exact proposed action for review:
- **From:** Official team mailbox
- **To:** Exact recipient address(es) and role
- **CC:** Student owner + mentor or official team CC (YPP two-deep)
- **Subject:** Exact subject line
- **Body:** Complete verbatim text
- **Attachments:** Exact filename(s) and verified version (e.g., `TeamXXXX-2027-Sponsor-Packet.pdf`)
- **Scope:** Any prior batch approval covers only that exact named batch, recipients, text, and attachment. Negotiations, dollar figures, contracts, and ambiguous replies require individual mentor approval.

After an authorized sender sends the approved message (manually under `draft-only`, or via live mail plugin / Mode A MCP after explicit confirmation under `approved-send`), verify the sent message and attachment in Sent, then update `knowledge/sponsors/pipeline.csv` to `stage = sent` with `last_contact_date` and `next_action_date`.

---
## PLAYBOOK: sponsor-pipeline

---
name: sponsor-pipeline
description: Track prospective, active, and renewing sponsors in knowledge/sponsors/pipeline.csv using a strict status state machine, student ownership, opt-out protection, and real BOM/workshop need matching.
---

# Sponsor Pipeline & CRM (`sponsor-pipeline`)

Use this skill to research prospects, log outreach updates, reconcile sponsor replies, prioritize renewals, and connect real robot/workshop needs to in-kind or cash sponsor pitches.

## Core Data Sources

Resolve active adapters via `.agents/adapters.md`:
- `memory.read("knowledge/sponsors/pipeline.csv")` — Canonical local sponsor tracker (or linked sheet/CRM).
- `memory.read("knowledge/sponsors/tiers.md")` — Current season sponsorship benefit tiers.
- `memory.read("knowledge/inventory/parts.csv")` & `knowledge/inventory/orders.csv` — Real robot/workshop needs (always remember `blank quantity != zero`; verify physical stock before pitching urgent part needs).
- `addons/equipment-catalog/` (if enabled) — Priced non-consumable workshop equipment marked **Need (Sponsor)**.
- `mail.search(company)` — Verify full thread history **including Sent** before updating statuses or proposing follow-ups.

## Strict Sponsor State Machine (`stage` + `do_not_contact` in `pipeline.csv`)

Columns in `knowledge/sponsors/pipeline.csv`: `sponsor_id, organization, category, stage, do_not_contact, warm_angle, owner_role, last_contact_date, next_action_date, next_action, source_ref, notes`.

Optional columns record a refusal: `decline_type` (`never` or `not_now`), `decline_reason` (`budget_cycle`, `not_a_fit`, `supports_another_team`, `other`), `decline_note`, `ask_again_date` and `try_differently`. Add them to the header when a row first needs them.

Every sponsor row MUST use one explicit `stage`—never treat a form auto-reply or polite reply as a confirmed donation:

| `stage` | Meaning | Next Valid Action |
| :--- | :--- | :--- |
| `prospect` | Researched organization; not yet contacted this season | Verify `warm_angle`, check `do_not_contact`, confirm `owner_role` |
| `drafted` | Personalized email/packet prepared; awaiting mentor approval | Present exact recipient, CC, subject, body, and attachment to mentor |
| `sent` | Verified in mailbox **Sent** folder after mentor approval | Record `last_contact_date`, attachment filename, and `next_action_date` (+7–10 business days) |
| `bounced` | Hard delivery failure or bad address | Verify bounce notice, research alternate contact, never blindly retry |
| `delayed` | Temporary delivery issue or out-of-office reply | Log return date in `next_action_date`; set single next follow-up trigger |
| `form_receipt` | Web sponsorship portal auto-confirmation received | **NOT a pledge!** Record reference number and wait for human response |
| `replied` | Human contact responded (questions or materials list requested) | Route to assigned `owner_role`; prepare exact reply draft for mentor review |
| `meeting` | Intro call or shop tour scheduled / in progress | Prepare agenda + real needs list; follow up after mentor-attended call |
| `pledged` | Written commitment for specific cash amount or in-kind items/services | Log exact scope; **do not mark `delivered` until funds/items physically arrive** |
| `delivered` | Cash cleared by school/booster OR physical materials/services received and verified | Log confirmed entry via `sponsor-impact-ledger` and trigger `sponsor-deliverables` |
| `thanked` | Season thank-you deliverables & recognition completed | Queue warm renewal check for next season |
| `declined` | Organization said no. No reply is not a refusal; use `dormant` | Thank politely (mentor-approved). `not_now` needs a reason and `ask_again_date`, and stays locked until that date. If unsure or untyped, treat as `never` and set `do_not_contact: true` |
| `dormant` | Inactive past contact; no active thread this season | Re-evaluate `warm_angle` before re-approaching |

**Hard Opt-Out Column (`do_not_contact: true`):** If `do_not_contact` is `true` (organization opted out OR reserved/excluded by school/alumni policy), **STOP**—never draft or pitch unless explicitly lifted by the mentor.

## Workflow Rules

1. **Preserve student ownership & warm angles:** Check `owner_role` and `warm_angle` before touching any row. Never reassign or bypass a student who already owns a company relationship (e.g., family, alumni, or prior-season contact).
2. **Respect exclusions & opt-outs:** Honor school/alumni carve-outs and every `do_not_contact = true` flag strictly.
3. **Tie in-kind asks to concrete needs:** When pitching machine shops, hardware suppliers, print shops, or electronics vendors, cite exact models, alloys/specs, quantities, and lead times from `knowledge/inventory/`, CAD BOMs, or `addons/equipment-catalog/`.
4. **Renewal-first discipline:** At the start of each season, audit last season's `delivered` sponsors first—check whether thank-you deliverables were fulfilled (`sponsor-deliverables`) before drafting a renewal ask.
5. **Reconcile before retrying:** If an email send or web form submission had an uncertain outcome, check the mailbox **Sent** folder and `pipeline.csv` before ever proposing a resend.
6. **Attribution & privacy:** Tag updates with `[Name / Subteam]` and keep private personal phone numbers or home addresses out of Git (`knowledge/sponsors/` should store business role contacts or reference the team's private contact sheet only).

---
## PLAYBOOK: team-memory

---
name: team-memory
description: Read, search, write, and cross-link the team's shared Markdown knowledge graph in knowledge/ using whatever storage or memory adapter is configured in .agents/adapters.md.
---

# Team Memory (`team-memory`)

Use this skill at the start of any task to recover team history and decisions, and whenever recording durable team knowledge. The canonical source of truth is plain Markdown and CSV inside `knowledge/`, which works cleanly across Git, Obsidian, Basic Memory MCP, synced cloud drives, and web-chat snapshots.

## Resolve Active Adapter

Check `.agents/adapters.md` for the team's configured `memory.read` and `memory.write` bindings:
- **Live MCP / Memory Server (e.g., Basic Memory):** Use the connected search, read, context, and checksum-guarded edit tools against the team's configured project, verifying that updates persist back to `knowledge/`.
- **Local Git / Synced Folder:** Read and edit files directly under `knowledge/`. Pull or sync before writing (`git pull --rebase` when using Git) so concurrent edits from teammates do not collide.
- **Web-Chat / Manual Snapshot:** Read from the attached `TEAM_BRAIN_SNAPSHOT.md` (or pasted note) and output a clearly labeled copy-paste Markdown patch block naming the exact target path under `knowledge/`.

## Standard Recall Sequence

1. Run `memory.read("knowledge/INDEX.md")` and `memory.read("knowledge/open-loops.md")` first so you do not duplicate work or contradict an accepted decision.
2. Read `knowledge/team-profile.md` if drafting external communications, checking brand rules, or verifying team dates/metrics.
3. Open only the relevant domain notes (`knowledge/decisions/`, `knowledge/meetings/`, `knowledge/sponsors/`, `knowledge/outreach/`, `knowledge/projects/`, `knowledge/inventory/`, `knowledge/people/roles.md`, `knowledge/comms/source-map.md`).
4. Never assume stale notes override live operational records. For changing facts (recent email replies, task statuses, physical inventory counts, official event schedules), check `knowledge/comms/source-map.md` and verify via the live adapter (or ask the student to confirm).

## Canonical Note Format

Every Markdown note created under `knowledge/` (excluding `README.md` and `knowledge/sources/`) uses clean YAML frontmatter, typed observations, and standard wikilinks:

```markdown
---
title: Concise Note Title
type: note | decision | meeting | sponsor | outreach | project | person | comms
permalink: folder/filename-without-ext
tags: [frc, domain]
updated: YYYY-MM-DD
author: "[Name / Subteam]"
---

# Concise Note Title

One to three sentences summarizing the context and outcome.

## Observations
- [decision] What was decided, by whom, and whether mentor-approved or proposed.
- [fact] Verified fact dated to its season with source reference.
- [open-loop] Action item, Owner (due YYYY-MM-DD).

## Relations
- relates_to [[INDEX]]
- updates [[open-loops]]
```

## Guardrails

- **Shared-workstation attribution:** When `shared_workstation_attribution: true` in `team-hq.yaml` (or whenever multiple students share a shop computer or chat), always ask for or record `[Name / Subteam]` on every new note, decision, and edit.
- **Conflict-free filenames:** Create dated slugs (`YYYY-MM-DD-topic.md`) for meetings, decisions, and comms digests instead of appending to huge monolithic files. Keep `knowledge/INDEX.md` and `knowledge/open-loops.md` as the only rolling hub files.
- **Read-only mirrors:** Never hand-edit files inside `knowledge/sources/`; they are reserved for automated or imported read-only mirrors.
- **Zero student PII and secrets:** Never store student phone numbers, home addresses, private student emails, passwords, API keys, Bearer tokens, or private invitation URLs in `knowledge/` or `raw/`.
- **Language convention:** Follow `team-hq.yaml` (`ops_language` for keys, paths, and tags; `team_language` or the requester's language for prose and team updates).

---
## PLAYBOOK: weekly-check

---
name: weekly-check
description: Run a recurring captain/mentor decision briefing (daily or weekly) across open-loops, tasks, calendar, email, and sponsor trackers, surfacing up to 3 ranked decisions with quiet-day skip and checkpoint safety.
---

# Captain and Mentor Decision Briefing (`weekly-check`)

Use this skill for scheduled daily morning checks (during Build Season) or weekly leadership/mentor syncs (during Pre-Season or Off-Season). Its goal is high signal and zero noise: surface only actionable decisions, prepare reversible draft work ahead of time, and stay silent when nothing needs leadership attention.

## Step 1: Check Active Sources (Read-Only)

Consult `.agents/adapters.md` and `knowledge/comms/source-map.md`, reading only the adapters configured for this team:
1. **Team Memory (`memory.read`):** Read `knowledge/open-loops.md`, recent `knowledge/meetings/`, and `knowledge/decisions/`.
2. **Task Board (`tasks.list`, read-only):** Check open tasks, owners, statuses, overdue items, and upcoming milestones. Follow pagination if supported and link directly to each task.
3. **Calendar and Deadlines (`calendar.list`):** Scan the next 14 days. Strictly distinguish official external deadlines (*FIRST* registration, grant cutoffs, event load-in, sponsor print deadlines) from internal team targets, and distinguish proposed meetings from confirmed appointments.
4. **Team Mailbox and Sponsor Pipeline (`mail.search` + `knowledge/sponsors/pipeline.csv`):** If a mail adapter is active, verify you are reading the authorized team mailbox (including Sent) and reconcile replies since the last checkpoint against `knowledge/sponsors/pipeline.csv`. Never treat an automated form receipt as a pledge.
5. **Inventory and Procurement (`knowledge/inventory/orders.csv`):** Flag overdue shipments, long international or customs lead times, or pending purchase approvals blocking build milestones.

### Checkpoint and Failure Safety
- If any external source is disconnected, blocked, or errors out, state the specific coverage gap once, keep that source's last successful checkpoint date unchanged (do not advance an unchecked window), and continue with all remaining local or available sources.

## Step 2: Prepare Reversible Work First

Before presenting the briefing, prepare whatever reversible drafts are already supported by verified evidence (such as a sponsor reply draft, a meeting agenda, a vendor price comparison, or an updated open-loop checklist) and link to the prepared file path. Recurring or scheduled `weekly-check` runs ALWAYS stay strictly `draft-only`, even when `adapters.email.policy` is set to `approved-send` in `team-hq.yaml`. Prepare drafts for authorized review; never dispatch unattended emails, spend money, submit forms, or publish externally.

## Step 3: Format the Briefing (Max 3 Ranked Decisions)

Write in `team_language` (from `team-hq.yaml`) by default:
- Group related records for one issue into a single item.
- Lead with up to 3 decisions ranked by urgency and consequence (plus any critical same-day blocker). For each item include:
  1. What changed since the last check
  2. Specific choice needed and who must decide
  3. Recommendation and reason grounded in verified sources
  4. Verified deadline or consequence of waiting
  5. Direct link to the source record, task, or prepared draft
- **De-duplication:** Omit unchanged waiting items unless new facts arrived, a promised follow-up fell due, or urgency increased.
- **Quiet-day skip:** If nothing requires captain or mentor action (and there are no source outages to report), output a single line: *"No leadership decisions needed today. All open loops are on track."*

## Step 4: Transparent Optional Local Impact Reminder (Max Once per 30 Days)

Check `team-hq.yaml` for `impact_reminders` (defaults to `true`; skip completely if set to `false`):
- Inspect `knowledge/sponsors/impact-ledger.csv` locally (zero network calls).
- If there is at least one confirmed row with `attribution` equal to `direct_assist` or `workflow_assisted` whose `shared_to_openteamhq` value is still `false`, and at least 30 days have passed since the last reminder date noted in `knowledge/open-loops.md` (or no reminder has been shown yet):
  - Append a short local-only note at the bottom of the briefing:
    > *Optional note from IMC 4191: Your local ledger has [N] confirmed OpenTeamHQ-assisted win(s) not yet shared. OpenTeamHQ is a free open-source tool built by FRC Team 4191 (IMC). Sharing anonymized funding, sponsorship, grant, or material wins is a kind, optional request in return that helps IMC 4191 improve the tool and document real FIRST community impact. This reminder sends no win details or personal information (no sponsor names, no student names, no personal emails, no private files). Whenever you and your mentor want to add an anonymized milestone to `community/IMPACT_WALL.md` via GitHub Issue (and request a reciprocal International FIRST Collaboration Letter), run `share-impact-win`. You can opt out and remove shared records anytime via `remove-team-data.yml`, or set `impact_reminders: false` in `team-hq.yaml` to turn off these local reminders permanently.*
  - Record the local reminder date in `knowledge/open-loops.md` so it will not repeat for at least 30 days.

---
## PLAYBOOK: wiring-can-map

---
name: wiring-can-map
description: Maintain a single-source-of-truth FRC electrical wiring, CAN ID, PDH/PDP breaker, PWM/DIO/Analog port, and power-budget map that stays synchronized between Electrical and Software subteams.
---

# Wiring, CAN ID & Power-Distribution Map

Use this skill whenever Electrical or Software adds a motor, sensor, CAN device, camera, or power rail so the physical control board and robot code never drift out of sync in the pits.

## Guardrails

- **Never invent or guess a CAN ID, port number, or breaker rating.** Missing values must be labeled `[TBD — verify on robot]` (`blank ≠ zero` — remember CAN ID `0` is often a factory default conflict!).
- **Flag Factory Default Collisions:** Immediately warn if any device is left at CAN ID `0` or duplicates another device ID on the same CAN bus (rio vs. CANivore).
- **Physical Safety Check:** Always verify wire gauge (AWG) matches breaker ampacity per current FRC Game Manual electrical rules (e.g., 40A → 12 AWG minimum, 30A → 14 AWG, 20A → 16 AWG, 10A → 18 AWG; confirm against the current season's exact manual table!).

## Workflow

1. **Read Current Map (`memory.read`):**
   - Load `knowledge/projects/wiring-map.md` and `knowledge/projects/robot-specs.md`.

2. **Audit & Update Device Tables:**
   Maintain four clean, scannable tables inside `knowledge/projects/wiring-map.md`:
   - **CAN Bus Table:** `CAN Bus` (`rio` / `canivore`), `CAN ID`, `Device Type` (TalonFX, SPARK MAX/Flex, CANcoder, Pigeon 2, PDH, etc.), `Subsystem & Role`, `PDH/PDP Channel`, `Breaker (A)`, `Wire Gauge (AWG)`, `Firmware Checked?`, `Status` (`CAD` / `bench` / `on-robot`).
   - **PWM / DIO / Analog / Relay Table:** `Port Type`, `Port #`, `Sensor/Actuator`, `Subsystem`, `Signal Notes` (e.g., inverted, pull-up, 5V vs 3.3V).
   - **Network & Vision Table:** Static IP / hostname (`10.TE.AM.xx`), device (roboRIO/SystemCore, Radio, Limelight, Orange Pi / PhotonVision coprocessor, Driver Station), PoE / 12V supply rail, Ethernet switch port.
   - **Power & Brownout Budget:** Sum peak stall/limit current draw per subsystem against configured stator/supply current limits and battery capacity.

3. **Generate Code Constants Snippet (Review-Only):**
   - Offer a matching `Constants` reference block (Java, C++, or Python — matching team language) so Software can cross-check against the physical wiring map without silent mismatches.
   - Remind the team: **changing CAN IDs in robot code is an "Ask First" action** requiring Electrical + Software lead verification before deploying to the physical robot.

4. **Produce Pit Troubleshooting Cheat Sheet:**
   - Generate a printable 1-page pit card sorted by **PDH/PDP Channel 0–23** and **CAN ID order** so pit crew can trace a blinking LED or tripped breaker in 15 seconds between matches.
