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
