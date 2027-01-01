# OpenTeamHQ Desktop

OpenTeamHQ Desktop is a PR workspace for _FIRST_ Robotics Competition teams. Create a team workspace, open an existing one or explore a fictional sponsor review without connecting an account. Drafts stay local. The app cannot email a sponsor or submit an award entry. [Team number sharing](#team-number-sharing) is a separate setup choice.

[Türkçe masaüstü kurulumu](KURULUM.md) · [Data privacy](../PRIVACY.md) · [User agreement](../USER_AGREEMENT.md)

## Try the preview

1. Run **OpenTeamHQ-Setup-0.2.1-x64.exe** on Windows x64. Choose **English** or **Türkçe**. Read **Data privacy** and **User agreement**, then continue if you agree. Both documents work offline.
2. Enter your optional FRC number. Setup shows the team name from a local directory. Choose **No, keep my team number private** to skip public registration. Confirm the folder and the sharing summary before installing. You can leave the number blank to choose later.
3. Launch OpenTeamHQ. Create a PR workspace in a private location or use **Open existing folder** to select the folder containing `team-hq.yaml`. Keep team files separate from the application folder. Back up an existing workspace before the first edit.
4. For a trial, select **Explore demo**. The demo opens in the interface language, and each language keeps its own practice folder. In Northstar Robotics, compare the highlighted 142 students with the activity log’s 124. Select **Sources** to check the record, then **Apply**. Check the sponsor benefit separately. **History** lets you compare and restore an earlier version.
5. Use **Team brief** to add review instructions, approved benefits and verified facts. **New draft** opens an editor. Import a text-based PDF, DOCX, unsent email, Markdown or UTF-8 text. Imported mail omits address fields. Review line breaks, facts and permissions.

**Portable ZIP** — Extract the entire archive and open **OpenTeamHQ.exe**. The ZIP uses the same local profile as the installed app. On a new profile, the first screen offers the two notices, the team form, an existing folder or the demo. You can pick a private folder after reviewing the sharing choice.

**macOS (Apple Silicon or Intel)** — Extract the `mac-arm64` or `mac-x64` ZIP and move **OpenTeamHQ** to Applications. The preview is not notarized by Apple, so macOS blocks the first launch. Open it once, then choose **System Settings → Privacy & Security → Open Anyway**. Do this only if the SHA-256 matches the release list and your school allows it. Do not turn Gatekeeper off.

**Linux x64** — Make the `AppImage` executable and open it, or extract the `tar.gz` and run `openteamhq-desktop`. Some distributions need the FUSE 2 library for AppImage files. If your distribution blocks the Electron sandbox, ask your administrator to allow the app. The app closes with a message when it is started with `--no-sandbox`.

macOS and Linux have no setup wizard. The first screen of the app shows the same two notices and asks the same sharing question, with **Yes** selected. Setting up Gemini from inside the app works only on Windows x64. On other systems, **AI connections** links to Google’s guide.

**Language** — Change the interface from **Settings**. Choose the writing language separately for the team. New Turkish-language workspaces start with Turkish PR notes. Switching the interface preserves team records, drafts, incoming feedback and the text of the open demo.

The local preview is unsigned. Confirm that your school permits the build and check its SHA-256 against the checksum list supplied with your copy. The installer leaves the team workspace on disk when you uninstall. Account profiles, practice records and downloaded connectors may also remain.

## Team number sharing

Only your FRC team number will be shared with Team 4191 and added to the public [OpenTeamHQ Adopters list on GitHub](https://github.com/Inanc-Mechatronics-Club-4191/OpenTeamHQ/blob/main/ADOPTERS.md). Choose **No** to keep it private. Both choices give access to the same features. The public list records self-reports. It does not verify team identity, participation or Impact results.

- For a new team, **Yes** is initially selected. A prior refusal on the same computer is respected. The Windows installer saves the decision locally after installation. The app processes it once on first launch. If you create a team inside the app, the report happens only after the private workspace is created.
- Setup sends only `team_number` in the request body. As with any web request, network infrastructure can see connection metadata. No student, sponsor, location, account, AI prompt or draft fields are included. Local lookup, cancelled setup, a blank number, a saved refusal, silent install, opening a folder and trying the demo do not initiate a new report.
- **Settings → Team number sharing** shows the receipt. When offline, work can continue. Review the result before a manual retry. A new **No** prevents future automatic sharing. For an existing public entry, select **Request removal**, choose Adopters and all seasons, and leave private details out of the public GitHub issue. Earlier Git history can remain visible.

## Terminal or AI-assisted setup

From a private source checkout, run `npm run setup` or `npm run setup:tr` in the **repository root**, outside `desktop/`. The four steps cover the notices, team, tool choices and final review. The default pack set includes core, PR and Impact. See [the installer guide](../INSTALL.md) or [Türkçe kurulum](../KURULUM.md). The CLI configures a folder for your tools. The Windows app provides the graphical editor and independent AI connections.

## How PR work moves through the app

| Area                | Work you can do                                                                                                                                                                                                                                                                 |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Drafts              | Draft sponsor letters, social posts, press releases and grant responses. Students write their own Impact accounts. Select words to attach a comment or use the review panel to accept a suggestion, reply, resolve or dismiss with a reason.                                    |
| Sources and History | Link activity records, check attendance and hours, compare versions, read saved AI answers and restore an earlier copy. Up to 40 content snapshots are retained per draft.                                                                                                      |
| This week           | See overdue work, team targets, grant dates and drafts waiting for a mentor. **Export all dates** writes a private, date-only calendar file for all open targets. Check the exact time and time zone with each funder. Importing the file into a calendar is a separate action. |
| Sponsors            | Preserve ownership, check the latest incoming and sent correspondence, and distinguish receipts, replies, pledges and deliveries. A contact hold locks drafts. A mentor must resolve a recorded opt-out in the source pipeline.                                                 |
| Impact              | Record the date, season, participants, team counts, hours, evidence ID and counting method. A blank value stays unknown. Verify unique reach separately when people could attend twice.                                                                                         |
| Grants and Funding  | Track requirements and official dates. Record pledges and deliveries separately. Summaries group confirmed entries by season, type and original currency. In-kind values need a valuation basis.                                                                                |
| Settings            | Save a private snapshot or open the current folder. The snapshot contains the manifest, core PR notes and tables, and saved private drafts. It omits account settings, standalone attachments and unrelated team folders. Extract into a new private directory to open a copy.  |

Draft edits save automatically. Notes and record forms have explicit save buttons. If a teammate edits the file at the same time, use **Save a copy** to keep both drafts or **Reload disk** to discard the local edits. Version checks reduce collisions. Folder sync services can still create conflicting copies, so coordinate edits with teammates.

**Ctrl N** opens a new draft. **Ctrl K** searches the workspace. **Ctrl S** saves. **Ctrl E** opens draft export. Use Command on a Mac.

## Review with a mentor

**Export → Review file** creates one `.othq` file containing the title, draft type, subject, body and identifiers. Addresses from the email headers, prior conversations, comments, attachments and team tables stay out. Names and addresses written inside the body remain visible.

Share the file privately. A reviewer can open it through **Drafts → Open review file**, even from the practice team. Select a passage, write a note, choose **Add to feedback**, then **Save feedback**. The return file contains the reviewer label, draft title and identifiers, quotes and comments. It cannot approve or rewrite a draft.

Open the returned file in the original workspace, check who sent it and select comments to import. Repeated imports are detected. If the text has changed, unique quotes are located again. Missing or ambiguous passages are listed under **Closed** as earlier wording.

**Prepare for review** and **Record human review** are separate steps. Reviewers check the exact body, recipient list, supporting evidence, permissions, benefits and attachment versions. A changed draft or linked record can reopen review. A local reviewer label records the team's check and provides no identity authentication or official permission to send.

- **Review packet** saves a PDF with the complete draft, sources and review notes. **Markdown handoff** saves an editable record.
- **Plain text** and **Copy body** contain only the draft body.
- **Unsent email** is available after a human check and clearance of blocking issues. The `.eml` uses the repository’s draft adapter. Add any attachments in your mail client, then get the required approval before sending.

## Connect your own AI

All AI is optional. Open **AI connections**, choose an account, then use **Review with AI** on a draft. Ask a question, request anchored comments or compare suggested wording. For Impact work the app disables draft generation and replacement suggestions.

| Connection                            | How it works                                                                                                                                                                                                                                                                                                                                             |
| ------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ChatGPT via Codex                     | The included Codex CLI opens the official sign-in flow in your browser. This option keeps its own local profile. Use **Sign out** when you finish on a shared device.                                                                                                                                                                                    |
| Existing Codex login                  | Uses the ChatGPT session already available to Codex on this device. An API-key login is refused for this option. Your ChatGPT plan limits apply.                                                                                                                                                                                                         |
| Gemini via Antigravity                | Uses an existing Google Antigravity CLI. On Windows x64, **Set up Gemini** can download an optional 325 MB copy directly from Google into the app profile. The app checks the pinned SHA-512 before use. Check your current Google account in Antigravity. Use **Sign in with Google** when needed. Model choices depend on the account and CLI version. |
| Gemini API                            | An authorized adult can use a school-approved paid project. A key is held only in app memory until disconnected or the app quits. Model ID and key validity are first checked by Google when a request runs. Charges may apply.                                                                                                                          |
| Claude Code (18+)                     | For users aged 18 or older. Uses the sign-in of the [Claude Code](https://code.claude.com/docs/en/authentication) native install already on this computer (`claude auth login`). The app has no Claude sign-in of its own.                                                                                                                               |
| Ollama on this device                 | Uses models installed in [Ollama](https://ollama.com/download) on this computer. No account or key. Cloud models are hidden so the prompt stays on the device.                                                                                                                                                                                           |
| ChatGPT, Gemini or Copilot in browser | The app copies a reviewed prompt to the clipboard and opens the provider website. Paste it into your own session and return the complete JSON reply. This path needs no CLI or API key.                                                                                                                                                                  |

Read the exact prompt before each request. Context boxes start off. The app can include a team brief, profile, sponsor benefits, linked record, activity evidence or previous dismissal reasons only when selected. Header addresses and attached files are excluded. Review the body and excerpts for private details yourself. Treat every model reply as unverified. Accept or discard it before it is added to the draft.

Sign-in, provider retention, telemetry, quotas and eligibility are governed by the chosen service. Never share a personal account. Only use approved tools and projects. Do not put student personal information, credentials or private correspondence into team records. See [privacy and local files](../PRIVACY.md).

## Local files

- A fresh folder enables `core`, `pr-sponsors` and `impact-outreach`. Opening an existing folder leaves its other packs and tools in place. Desktop-created folders are working data folders, separate from this source distribution.
- Team records use the existing `knowledge/sponsors/pipeline.csv`, `knowledge/sponsors/impact-ledger.csv`, `knowledge/outreach/events.csv` and `knowledge/outreach/grants.csv` files. Team notes are Markdown. Extra CSV columns are retained, and known example rows are hidden from live totals.
- The app keeps drafts, review decisions, discussions and history in `raw/private/openteamhq/drafts/`. Those files are plain text. Git ignore rules do not encrypt files or restrict access to a shared drive.
- **Export draft → Share with the team** is off for every draft. It puts a read-only copy of the title, subject and body in `knowledge/comms/shared-drafts/`, without recipients, attachments, comments or history. The app never commits or pushes. It cannot see whether a repository is private, so it asks you to confirm.
- Choose **Settings → Show folder** to locate the workspace. The Windows app profile normally lives in `%APPDATA%\OpenTeamHQ`. Only the practice team uses the profile as its workspace. A personal Codex profile is separate from any team folder.
- Imports are limited to 16 MB and 50,000 characters. PDFs are limited to 60 pages and require selectable text. There is no OCR. Attachment names are a checklist. File contents are never attached automatically.
- Local checks are heuristics, including selected English and Turkish phrases. They cannot verify an entire claim, a funding decision, actual photo permissions or the state of an inbox. Check the primary source with the relationship owner.

## Build from source

Use a full OpenTeamHQ checkout. Desktop uses its own lockfile and reads the existing compiler, PR packs, email adapter, license and offline team directory from the parent repository. Node.js 24 LTS and npm 11 are the tested build tools. Keep the committed npm settings when installing.

```sh
cd desktop
npm ci
npm start
```

| Command                                                      | Result                                                                                                                                                                                                                                    |
| ------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run check`                                              | TypeScript checks, unit tests, Electron workflow tests and accessibility scans with temporary profiles. The workflow tests intercept native file dialogs, clipboard writes and browser opens. They never ask a live model for a response. |
| `npm run test:setup`                                         | On Windows x64, renders the native bilingual wizard and exercises it with a harmless test payload and isolated profiles.                                                                                                                  |
| `npm run test:bilingual`                                     | Tests Turkish and English setup, cancellation, registry requests against a local mock, stored decisions, language changes, the demo and accessibility.                                                                                    |
| `npm run dist:dir`                                           | Local unpacked build for the current host architecture.                                                                                                                                                                                   |
| `npm run dist`                                               | Packages the app with no upload or publishing step. Builds are in `node_modules/.cache/desktop-release/`. Copy them elsewhere before another clean npm install.                                                                           |
| `npm run test:packaged`                                      | Verifies isolation settings, the bundled CLI version and a hidden launch in a temporary profile. Pass an extracted Windows distribution directory after `--` to check that copy.                                                          |
| `powershell.exe -NoProfile -File tests/verify-installer.ps1` | After a Windows build, checks the actual resources and SHA-256 of the embedded installer. Extracts both the inner installer and the ZIP with 7-Zip and compares every file with the packaged app. Runs without installing.                |
| `npm run verify` from the repository root                    | Checks the shared project and its guardrails.                                                                                                                                                                                             |

The native wizard uses Windows .NET Framework and WPF. Build it with the 64-bit .NET Framework compiler and Windows PowerShell. Distribute the **Setup** executable and portable ZIP. The **Payload** file in the build directory is an internal installation resource. An unattended `/S` install runs without a registration choice or report. The host packaging script also builds a macOS ZIP on a Mac, and a `tar.gz` and an AppImage on Linux. The **Packages** workflow builds and starts every package on its own system. A version tag such as `v0.2.1-preview` collects them with `SHA256SUMS.txt` in a draft release that a maintainer checks and publishes. Mac packages carry an ad-hoc signature, which Apple Silicon needs to start an app. Developer ID signing and notarization need a paid Apple account and remain a separate maintainer decision. No automatic update channel is configured.

## References and notices

The review workflow was informed by the [CADSense discussion on Chief Delphi](https://www.chiefdelphi.com/t/introducing-cadsense-accelerating-cad-design-reviews/527310/4). This is an independent PR implementation by IMC 4191. The repository is licensed under [MIT](../LICENSE).

Provider integration references include [Codex authentication](https://learn.chatgpt.com/docs/auth), [Codex non-interactive execution](https://learn.chatgpt.com/docs/non-interactive-mode), [Google Antigravity setup](https://antigravity.google/docs/getting-started/?tab=cli), [Google headless mode](https://antigravity.google/docs/cli/headless/) and [Gemini structured output](https://ai.google.dev/gemini-api/docs/structured-output). The date export follows [iCalendar](https://www.rfc-editor.org/rfc/rfc5545).

The Windows package includes the OpenTeamHQ license, the [Codex CLI license and notices](assets/CODEX-LICENSE.txt), IBM Plex OFL, Electron and Chromium notices, and third-party library notices. Antigravity is an optional provider download from Google. OpenTeamHQ is independent of FIRST, OpenAI and Google.
