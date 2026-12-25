# First Mission: Optional Team Brain Refresh or New-Teammate Prompt

If you installed OpenTeamHQ using the one-prompt installer ([INSTALL.md](INSTALL.md)), your Team Brain is already researched and populated. You do not need to run this prompt after installing.

Use this prompt only if you cloned the template manually without running `INSTALL.md`, want to refresh your workspace for a new FRC season, or want a new subteam lead to walk through your team's active guardrails.

## Optional refresh or manual kickoff prompt

```text
Refresh or initialize our OpenTeamHQ Team Brain for FRC Team [XXXX] (or read our team number from `team-hq.yaml`).

1. Read `AGENTS.md`, `team-hq.yaml`, `.agents/adapters.md`, and `knowledge/INDEX.md` first without editing any files.
2. Confirm in five short bullets that you will follow our active rules:
   - Mentor approval gate: draft-only email, and no external sends, purchases, or public posts without mentor sign-off
   - Zero student PII in repository files, and YPP two-deep communication on external messages
   - Student ownership and plain human writing (no generic AI phrasing)
   - Accurate evidence labels (`blank != zero`, verified sponsor stages, and `CAD`/`sim`/`bench`/`on-robot` tags)
   - Our active language (`team_language` from `team-hq.yaml`) and installed packs/tools
3. Before asking us any questions, research our team thoroughly from public sources (`community/teams-index.json`, The Blue Alliance, Statbotics API v3, FIRST Events, our official website, GitHub org, Chief Delphi, social profiles, and public sponsor pages):
   - Official name, nickname, city/country, rookie year, experience tier, school/organization, dated awards history, and past robots/seasons
   - Website URL, social handles, 2-sentence team description, public subteam structure, and public sponsorship tiers (currency, amounts, benefits)
   - Current-season FRC calendar phase (Pre-Season, Kickoff/Build, Competition, or Off-Season) to propose 1 or 2 realistic current-month goals and 2 or 3 immediate tasks/deadlines
   Mark anything not found publicly as `[Not found publicly - confirm or add]`. Never fabricate numbers or store student PII (no student last names, personal emails, or phone numbers).
4. Draft updates to `knowledge/team-profile.md`, `knowledge/sponsors/tiers.md` (if `pr-sponsors` is enabled), `knowledge/people/roles.md` (roles and approval slots only, zero PII), and `knowledge/open-loops.md`, then show ONE short confirmation summary in our `team_language` and ask: "Does this look accurate, or what would you like to correct?"
5. Apply our corrections and suggest one concrete 10-minute task matched to our top goal.
```

## Optional local check and Adopters Registry

If Node.js is installed locally, run `npm run verify` to confirm zero symlinks, valid skill files, and zero leaked secrets or student PII.

Setup shares only your team number with IMC 4191 for public listing, and only if you choose **Yes**. Check [Adopters](ADOPTERS.md) for listing and removal options. Sponsor and Impact reporting are separate.

For free seasonal live setup clinics, see [docs/WORKSHOPS.md](docs/WORKSHOPS.md).
