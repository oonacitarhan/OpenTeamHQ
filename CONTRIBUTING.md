# Contributing to OpenTeamHQ

[Türkçe](CONTRIBUTING.tr.md)

## Quick start

Fork this repository, then:

```sh
git clone https://github.com/<your-account>/OpenTeamHQ.git
cd OpenTeamHQ/desktop
npm ci
npm start
```

Use Node.js 24 LTS and npm 11. Choose **Explore demo** to try your change on a fictional team, never on real team data. More in the [desktop guide](desktop/README.md).

## Repository map

| Path | Contents |
| --- | --- |
| `desktop/` | Desktop app |
| `packs/` | Source of the skills |
| `registry/` | Team-number registry service |
| `knowledge/` | Team memory template |

Do not hand-edit generated files: `.agents/skills/`, `.github/skills/`, `dist/`, `AGENTS.md`, `SETUP_GUIDE.md`, `.agents/adapters.md`. Change the source in `packs/` or `scripts/`, then run `npm run build` in the repository root.

## Branches and pull requests

- Branch from `preview/desktop-0.2.0` and open the pull request against the same branch in [oonacitarhan/OpenTeamHQ](https://github.com/oonacitarhan/OpenTeamHQ).
- One topic per pull request. Open an issue first for a large feature.
- Say what changed and how you tried it. Add a screenshot if the interface changed.

Before you open it, run in the repository root:

```sh
npm test
git status   # commit any generated files the build changed
```

If you changed the app, also run in `desktop/`:

```sh
npm run check
npx prettier --check .
```

`npm run check` opens the app for its interface tests. GitHub Actions runs the same checks on every pull request ([test.yml](.github/workflows/test.yml)).

## Rules

- Never commit personal information, real sponsor records or keys. Tests use invented data.
- The app must not send email or publish anything on its own.
- New interface text comes with its Turkish translation in `desktop/src/ui/tr.json`.
- If AI wrote code, you still read it and try it before opening the pull request.

## Security and first contributions

Report vulnerabilities privately, as described in [SECURITY.md](SECURITY.md). New here? Look for [good first issue](https://github.com/oonacitarhan/OpenTeamHQ/labels/good%20first%20issue).
