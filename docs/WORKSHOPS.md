# Live Virtual Onboarding Workshops Playbook

IMC 4191 runs 2 to 3 live 45-minute virtual onboarding workshops each FRC season to help adopting teams set up their PR, sponsorship, *FIRST* Impact, and subteam headquarters with live Q&A.

Under official *FIRST*® Impact Award Definitions, downloading a public GitHub repository counts as **Provided Published Resources**. Joining a live interactive session with direct setup help and mutual confirmation is recorded as direct help. The August 2026 definitions no longer include `Assisted`, and one session does not meet **Mentored**. It also earns your team a printable [Reciprocal International *FIRST* Collaboration Letter](../community/COLLABORATION_LETTER_TEMPLATE.md) for your own Impact binder.

## Youth Protection Program (YPP) and privacy rules

Every virtual workshop follows *FIRST* Youth Protection Program (YPP) and KVKK/GDPR/COPPA zero-PII safeguards:

1. **Two-deep screened adult presence:** At least two YPP-screened adult mentors remain visibly present in the call from start to finish.
2. **Group communication only:** Private 1-on-1 direct messages are disabled during calls; follow-up questions happen in public GitHub Discussions or our Chief Delphi thread.
3. **Zero student PII:** Teams RSVP through an organizational channel (team number, official role mailbox such as `info@teamXXXX.org`, team GitHub org, or adult mentor attendance). We never collect student personal emails, phone numbers, or full legal names, and we never record student faces without consent.
4. **Team 0000 sample data only:** All live screen shares use Team 0000 demo templates rather than private team data.

## Seasonal workshop cadence (3 sessions, 45 minutes each)

| Session | Timing | Audience | Concrete 45-minute outcome |
| :--- | :--- | :--- | :--- |
| Workshop 1: Pre-Season PR, Sponsors, and Grants Kickstart | October to November | PR/Business leads and mentors | Run the auto-researching one-prompt AI install ([INSTALL.md](../INSTALL.md)) live, confirm the pre-filled Team Brain, seed `knowledge/sponsors/pipeline.csv` and `knowledge/outreach/grants.csv`, and print a sample PDF from `addons/equipment-catalog/`. |
| Workshop 2: Build-Season Cross-Subteam and Impact Ledger Sync | January to February | Captains, Impact, CAD, Inventory, and Software leads | Set up the `mechanism-doc` Tech-to-PR loop, `bom-to-order` in-kind sponsor matching, `impact-evidence-vault` (`ID-###` proof mapping), and `robot-code-onboarding` safety checks. |
| Workshop 3: Competition and Senior-Graduation Handoff Clinic | March to May | Strategy, Impact, and incoming next-year leads | Configure offline `frc_fetch.py` and `scouting-csv-analyst`, run `season-archive` for graduating seniors, and review optional sanitized Impact win sharing. |

## Standard 45-minute run of show

| Time | Segment | Details |
| :---: | :--- | :--- |
| 0:00 to 0:05 | Welcome and YPP intro | Introduce the two YPP-screened adult mentors and IMC 4191 student hosts; review team number sharing and the privacy rules. |
| 0:05 to 0:15 | Live one-prompt install demo | Paste `Install OpenTeamHQ from https://github.com/Inanc-Mechatronics-Club-4191/OpenTeamHQ` for Team 0000, walk through the team, pack, tool-by-tool, and optional sharing prompts, review the auto-researched confirmation card and automatic Mentor Pre-Flight Check, and cover 13+-safe AI defaults. |
| 0:15 to 0:30 | Hands-on sprint | Each attending team installs privately on their own computer, confirms their auto-populated Team Brain, and finishes one real task (sponsor brief, equipment PDF, or outreach log entry). |
| 0:30 to 0:42 | Live troubleshooting and Q&A | Resolve team-specific school IT, Drive/OneDrive, CAD BOM, WhatsApp/Slack, or Impact questions live. |
| 0:42 to 0:45 | Wrap-up and confirmation link | Share the session `workshop_id` (for example, `WS-2027-01`) and link to [`workshop-confirmation.yml`](https://github.com/Inanc-Mechatronics-Club-4191/OpenTeamHQ/issues/new?template=workshop-confirmation.yml). |

## Mutual confirmation of direct help

After attending a workshop and receiving live setup help, teams can optionally submit the 20-second [Workshop Confirmation Issue](https://github.com/Inanc-Mechatronics-Club-4191/OpenTeamHQ/issues/new?template=workshop-confirmation.yml) referencing the session's `workshop_id` (with zero student names or personal emails). Once both teams confirm, `community/workshops.json` logs `direct_assistance_confirmed: true` and IMC 4191 provides a signed [Reciprocal International *FIRST* Collaboration Letter](../community/COLLABORATION_LETTER_TEMPLATE.md) for both teams' Impact documentation.

To request a live session for your regional alliance or rookie cohort (in English or Turkish), open a GitHub Discussion on [`Inanc-Mechatronics-Club-4191/OpenTeamHQ`](https://github.com/Inanc-Mechatronics-Club-4191/OpenTeamHQ) or reply on our Chief Delphi thread.
