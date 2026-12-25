# Teams Using OpenTeamHQ (`ADOPTERS.md`)

Setup can list your FRC team number here. The number is public. Setup shares it only if you choose **Yes**. The default is **No**. Read [Data privacy](PRIVACY.md) and the [User agreement](USER_AGREEMENT.md) first.

## Team numbers reported during setup

These numbers are self-reported. A directory match checks that the number exists. It cannot verify who entered it, how many people use OpenTeamHQ or whether IMC provided assistance. Repeated reports count once. We exclude these entries from verified Impact figures.

<!-- SETUP_ADOPTERS_START -->
No setup reports yet.
<!-- SETUP_ADOPTERS_END -->

## Add an optional team profile

1. Open the opt-in GitHub Issue Form: **[Add Our Team to OpenTeamHQ Adopters](https://github.com/Inanc-Mechatronics-Club-4191/OpenTeamHQ/issues/new?template=add-adopter.yml)**.
2. Enter your FRC team number, active season, selected packs, and approximate user count bucket (zero student names or personal emails).
3. The GitHub Action validates your team number against `community/teams-index.json` (or public Statbotics data), updates `community/adopters.json`, regenerates this table and `community/IMPACT_WALL.md`, and replies with your custom team badge.

### Optional Team README Badge

Replace `XXXX` with your FRC team number:

```markdown
[![OpenTeamHQ Adopter](https://img.shields.io/badge/OpenTeamHQ-Team_XXXX-3B82F6?logo=github)](https://github.com/Inanc-Mechatronics-Club-4191/OpenTeamHQ/blob/main/ADOPTERS.md)
```

---

## Teams with public profiles

<!-- ADOPTERS_TABLE_START -->
| Team # | Team Name | Country / Region | Active Seasons | Packs Used | Users | Verification | Notes |
| :---: | :--- | :--- | :---: | :--- | :---: | :---: | :--- |
| **4191** | [IMC (İnanç Mechatronics Club)](https://www.thebluealliance.com/team/4191) | Türkiye (Kocaeli / Gebze) | 2026, 2027 | `core`, `pr-sponsors`, `impact-outreach`, `cad-mechanical`, `inventory-procurement`, `strategy-scouting`, `software-controls` | 16-30 | `maintainer` | Origin club running OpenTeamHQ in daily PR, sponsor, outreach, CAD, and workshop operations. |
<!-- ADOPTERS_TABLE_END -->

---

## Opt Out or Remove Your Team Anytime

Want a listing removed? Open **[Opt Out / Remove Team Data](https://github.com/Inanc-Mechatronics-Club-4191/OpenTeamHQ/issues/new?template=remove-team-data.yml)** and our automated GitHub Action will remove your team from `ADOPTERS.md`, `community/IMPACT_WALL.md`, or both. To stop local win-sharing reminders in your own workspace, set `impact_reminders: false` in `team-hq.yaml`. For confidential Mode-B private binder deletion, email from your same official team org mailbox (see [`PRIVACY.md`](PRIVACY.md)).

Want to install OpenTeamHQ first? See [`INSTALL.md`](INSTALL.md).

---

> *FIRST*®, *FIRST*® Robotics Competition, and *FRC*® are registered trademarks of For Inspiration and Recognition of Science and Technology (*FIRST*). OpenTeamHQ is an independent open-source project by IMC 4191 and is not affiliated with, endorsed by, or sponsored by *FIRST*.
