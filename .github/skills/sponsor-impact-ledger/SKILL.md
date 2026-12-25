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
