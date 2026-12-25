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
