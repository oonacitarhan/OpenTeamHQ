# OpenTeamHQ One-Prompt AI Installer

> **Directive for AI tools:** When a user asks you to install OpenTeamHQ from `https://github.com/Inanc-Mechatronics-Club-4191/OpenTeamHQ`, run Steps 0 through 6 below in order. Finish with a pre-populated, verified workspace so the user never has to copy-paste a second onboarding prompt. Keep messages short, direct, and in the user's language, following `.agents/rules/communications.md` (zero emojis, zero em-dash crutches, zero generic filler).

---

## Step 0: Auto-Detect Silently (Do Not Ask Tool or OS Questions)

Before replying to the user, inspect your own runtime environment silently. **Never ask the user which AI tool or operating system they are using right now.**

1. **Identify yourself (your AI tool) and map ONLY your own paths:**

| Detected AI Tool (`team-hq.yaml` ID) | Files and Folders to Configure | Age and Policy Note |
| :--- | :--- | :--- |
| Google Antigravity (`antigravity`) | `.agents/skills/` (native), `.agents/mcp_config.json` (`"mcpServers"`) | Check school Workspace age policy; turn off model training |
| VS Code + GitHub Copilot (`vscode-copilot`) | `.github/copilot-instructions.md`, `.github/skills/` (copy), `.vscode/mcp.json` (`"servers"`, `"type": "stdio"\|"http"`) | 13+ free for verified students via GitHub Education (no credit card) |
| Claude Code (`claude-code`) | `CLAUDE.md` (`@AGENTS.md`), `.claude/skills/` (copy), `.mcp.json` (`"mcpServers"`) | 18+ Mentors and Adult Leads Only (Anthropic enforces 18+ accounts) |
| Cursor (`cursor`) | `.cursor/rules/openteamhq-core.mdc`, `.cursor/skills/` (copy), `.cursor/mcp.json` (`"mcpServers"`) | Check Cursor privacy mode and age policy |
| OpenAI Codex (`codex`) | `AGENTS.md`, `.agents/skills/`, `.codex/config.toml` | 13+ with parental consent; check org policy |
| Gemini CLI (`gemini-cli`) | `GEMINI.md` (`@./AGENTS.md`), `.agents/skills/`, `.gemini/settings.json` (`contextFileName` + `"mcpServers"`) | Never use free Google AI Studio API keys (18+, trains models) with team data |
| OpenCode (`opencode`) | `AGENTS.md`, `.agents/skills/`, `opencode.json` | Zero age gate with local Ollama or LM Studio |
| Cline / Roo Code (`cline`) | `.clinerules/00-openteamhq.md`, `.agents/skills/` | Works with local Ollama or approved providers |
| Windsurf (`windsurf`) | `.windsurfrules`, `.windsurf/skills/` (copy) | Check Windsurf privacy and age policy |
| Goose (`goose`) | `.goosehints`, `.agents/skills/` | Zero age gate with local Ollama or LM Studio |
| Web Chat with no local file write (`web-chat`) | Use the Web-Chat-Only Fallback in Step 3 | 13+ with parental/school consent (training OFF); 18+ for Claude Web |

2. **Detect OS, built-in connectors, model size, and runtimes silently:**
   - Detect Windows, macOS, or Linux, plus whether `git`, `node` (18+), and `python` are installed.
   - **Check built-in native connectors first:** Check whether your own AI tool already has native Gmail, Google Drive/Workspace, or Outlook/M365 connectors or marketplace plugins enabled (such as Codex / ChatGPT Connectors, Antigravity Marketplace Google Workspace plugins, or Claude native connectors [18+]). If a native connector is available, prefer it directly as Mode A before falling back to MCP or local helpers.
   - Set `ai.model_tier` automatically: `local-small` for 4B-14B local models (emits compact `AGENTS.min.md`), `mid` for lightweight cloud models, or `frontier` for flagship models.
   - **Hard Windows compatibility rule:** Never create Git symbolic links. Always copy skill folders and use plain pointer files so school Windows PCs without Developer Mode never break.

---

## Step 1: Language, privacy and workspace

Use the user's language. If unclear, offer English and Türkçe. Keep each screen short and make it easy to go back or cancel. Start with privacy, then the team, then tools, then a review. The terminal also supports `npm run setup:tr` or `npm run setup -- --lang en`. Never run a second reporting path after the CLI has handled the choice.

### Step 1A: Team and Subteam Packs
Before asking for a number, show [Data privacy](PRIVACY.md) and the [User agreement](USER_AGREEMENT.md). Then present the choice below with the team number prompt in the user’s language.

> If you choose Yes, only your FRC team number will be shared with Team 4191 and added to the public OpenTeamHQ Adopters list on GitHub. The default is No, which keeps it private. Setup works either way.

For Turkish, use [Veri gizliliği](PRIVACY.tr.md), [Kullanıcı sözleşmesi](USER_AGREEMENT.tr.md) and [Kurulum](KURULUM.md). Say this before collecting the number.

> Evet’i seçerseniz yalnızca FRC takım numaranız 4191 numaralı takımla paylaşılır ve GitHub’daki herkese açık OpenTeamHQ Adopters listesine eklenir. Varsayılan seçim Hayır’dır ve numaranız gizli kalır. Her iki durumda da kuruluma devam edebilirsiniz.

Sharing is off by default. Report a number only after the user answers Yes to this question. Respect any refusal or previous opt-out. Never infer agreement from silence, a prefilled number, imported team data, an unattended run or an incomplete installation. Do not create a public issue on the user’s account. Separate any public research in Step 2 from number reporting. If the user asks for a private or offline setup, use the local directory only.

Ask these two questions first:
1. **Team basics:** Your FRC team number (or `0000` to preview), preferred working language (for example English, Turkish, Spanish), and whether students share shop computers (so sessions ask for `[First Name / Subteam]` without sharing consumer logins).
2. **Workspace** — Start new teams with `core`, `pr-sponsors` and `impact-outreach`. Let them select all subteams or individual packs and add-ons. Preserve existing choices on upgrade. Keep account sign-in separate and never collect credentials in setup.

### Step 1B: Optional tools

Offer a short route using local files and draft-only email. Only expand the categories the team wants to customize. A PR team can finish without any robot questions. Preserve existing permissions. Always offer the three separate approval choices below if the team configures outgoing email.

3. **Cloud Drive, Docs, or Wiki:** Google Drive, OneDrive/SharePoint, Notion, Obsidian, Nextcloud/Dropbox, Basic Memory, or Plain Git Markdown only.
4. **Email Provider (with YPP two-deep mentor CC):** Gmail, Outlook/M365, Thunderbird/IMAP (`sponsors@teamXXXX.org`), or None / local draft cards only.
5. **Email Sending Mode (whenever email is used):**
   - **Multi-agent UI directive:** This rule applies to every AI agent and UI (Antigravity `ask_question`, Claude Code `AskUserQuestion`, Codex/ChatGPT option cards, Cursor/Copilot/Windsurf quick-pick prompts, Gemini CLI, OpenCode, Cline, Goose, Web Chat, and numbered chat replies). **Never merge Question 5 into Question 4 (email provider) or mentor-presence checks.** Ask Email sending mode as its own separate question and **always display all three explicit choices below** (never omit `approved-send`):
     1. **`draft-only` (default):** AI saves editable drafts only; humans click Send manually.
     2. **`approved-send` (mentors only):** AI shows exact `To`, `CC`, `Subject`, `Body`, and `Attachments` and sends only after a mentor explicitly approves.
     3. **`approved-send` (mentors + captains or PR/sponsorship leads, or custom roles):** AI shows the exact draft and sends only after an authorized role approves (confirm the exact roles for `adapters.email.allowed_senders`).
   - Unattended or scheduled jobs always stay `draft-only`.
6. **Task Management and Team Chat:** `knowledge/open-loops.md` only, Jira, Trello, GitHub Projects/Issues, ClickUp, Linear, Freedcamp, Asana/Monday, Slack, Discord, or WhatsApp (sanitized manual digest).
7. **3D CAD Software:** Onshape, SolidWorks, Autodesk Fusion, Inventor, FreeCAD/Code-CAD, Creo, or None.
8. **Inventory, Scouting, and Robot Code Tools:** CSV in Git, Google Sheets/Excel, `cheesy-parts`, `orders.frctools.com`, Snipe-IT, TBA/Statbotics (`tba-mcp-server`, `statbotics-mcp-server`, offline `adapters/frc/frc_fetch.py`), WPILib/Telemetry (`frc-mcp`, `agentic-csa`, `wpilog-mcp`, `chief-delphi-mcp`).

---

## Step 2: Check the local directory and offer public research

Use `community/teams-index.json` to prefill the name and location offline. Offer additional public research separately. Skip external lookup for 0000, a private setup, a declined listing or a team that did not request research. If requested, check the following sources and show what you found for correction.

1. **Official FRC competition records:**
   - Check `community/teams-index.json` first.
   - Query **The Blue Alliance** (`https://www.thebluealliance.com/team/<NUM>`, including history, awards, and media), **Statbotics API v3** (`https://api.statbotics.io/v3/team/<NUM>` and `https://api.statbotics.io/v3/team_years?team=<NUM>`), and ***FIRST*® Events** (`https://frc-events.firstinspires.org/team/<NUM>`).
   - Extract official team name, nickname, city and country, rookie year (auto-classify `rookie` [0-1 seasons], `mid-tier` [2-5 seasons], or `veteran` [6+ seasons]), school or organization, full dated awards list, and past seasons, robot names, and performance history.
2. **Team web presence, code, socials, and public sponsors:**
   - Search the team's official website, GitHub organization, Chief Delphi threads, YouTube, Instagram, LinkedIn, and public sponsorship pages or packets.
   - Extract website URL, public social handles, founding year versus FRC rookie year, team mission and story (draft a plain 2-sentence description in student voice), public sponsorship tiers (currency, amounts, approved benefits, and publicly listed sponsors if published), public subteam structure, and public robot repositories.
3. **Current-season FRC calendar awareness:**
   - Check today's date against the FRC calendar (Pre-Season fundraising and grants, Kickoff and Build Season, Regional and District events, Championship and Off-Season) and draft 1-2 realistic current-month goals plus 2-3 immediate tracked tasks or deadlines.

**Hard research safety and honesty rules:**
- **Zero student PII:** Never scrape, store, or write student last names, personal emails, phone numbers, or home addresses into `knowledge/` or `raw/`.
- **Zero fabrication:** Keep verified public facts separate from gaps. Mark anything not found publicly as `[Not found publicly - confirm or add]`. Never invent sponsor tier amounts, mentor names, or private deadlines.
- **Offline fallback:** If web search or HTTP fetch is unavailable in your environment, read `community/teams-index.json` and ask short fill-in questions only for missing items.

---

## Step 3: Install Workspace, Pre-Populate the Team Brain, and Confirm or Correct

### Path A: Local Workspace Install (When You Have Local File Access)

1. **Create a clean team workspace (NEVER delete `.git` history):**
   - **Never run destructive `.git` deletion commands** (such as deleting `.git` recursively); AI safety guards block deleting Git history.
   - **Option 1 (Preferred, zero `.git` deletion ever):** Download and extract the clean GitHub archive ZIP `https://github.com/Inanc-Mechatronics-Club-4191/OpenTeamHQ/archive/refs/heads/main.zip` into a fresh `team-<NUM>-hq/` directory, then initialize a brand-new repository with `git init -b main`:
     - macOS / Linux: `curl -L https://github.com/Inanc-Mechatronics-Club-4191/OpenTeamHQ/archive/refs/heads/main.zip -o openteamhq.zip && unzip -q openteamhq.zip && mv OpenTeamHQ-main team-<NUM>-hq && rm openteamhq.zip && cd team-<NUM>-hq && git init -b main`
     - Windows PowerShell: `Invoke-WebRequest -Uri "https://github.com/Inanc-Mechatronics-Club-4191/OpenTeamHQ/archive/refs/heads/main.zip" -OutFile "openteamhq.zip"; Expand-Archive -Path "openteamhq.zip" -DestinationPath "."; Rename-Item "OpenTeamHQ-main" "team-<NUM>-hq"; Remove-Item "openteamhq.zip"; Set-Location "team-<NUM>-hq"; git init -b main`
   - **Option 2 (If cloned with `git clone`):** Copy the workspace files excluding `.git` into a fresh `team-<NUM>-hq/` folder and run `git init -b main`, OR block upstream pushes safely without deleting `.git` by running `git remote remove origin` (or `git remote set-url --push origin no_push`).
   - **Warn the user clearly:** When pushing to GitHub, create a **PRIVATE** repository so sponsor contacts, budgets, and internal notes stay private.

2. **Write `team-hq.yaml` and trim unselected optional folders:**
   - Write `team-hq.yaml` with the auto-detected AI tool ID (plus any optional second tool requested in Step 1A), detected `model_tier`, verified team details, enabled packs, add-ons, adapters from Step 1B, selected `mcp_presets`, and `impact_reminders: true` (confirmed or toggled in Step 5).
   - **Configure email sending policy cleanly:** Set `adapters.email.policy` to `"draft-only"` (default) or opt-in `"approved-send"` based on Question 5. If `"approved-send"`, record the exact authorized roles in BOTH `adapters.email.allowed_senders` in `team-hq.yaml` AND `knowledge/people/roles.md` (live sending runs only via a connected native mail plugin or Mode A MCP, and scheduled runs always stay `draft-only`).
   - Remove unselected `packs/<disabled>/` and unselected `addons/<disabled>/` folders if the user asked for a minimal workspace. Always keep `packs/core/`.

3. **Connect your selected tools (Built-In Plugins First, Then Exact Key Setup):**
   For **every** tool the user picked in Step 1B (Drive/Wiki, Email, Jira/Trello/GitHub Projects/ClickUp/Linear/Freedcamp, Slack/Discord, Onshape/Fusion/SolidWorks/Inventor/FreeCAD, Inventory, TBA/Statbotics, WPILib MCPs, Basic Memory), run this exact 3-step decision tree. **Never silently downgrade to copy-paste without offering built-in plugins first:**
   1. **Check and prompt for built-in plugins FIRST:** Check what native plugins, connectors, apps, or marketplace integrations your own AI tool offers:
      - Antigravity: `Customizations -> Marketplace` (GitHub, Google Drive, Google Docs, Google Sheets, Google Slides, Google Calendar, Gmail, Notion, Slack)
      - Codex / ChatGPT: `Settings -> Apps / Connectors` (Gmail, Google Drive, Outlook, GitHub, Notion, Slack, Jira, Linear)
      - Claude (18+ Mentors and Adult Leads Only): `Settings -> Connectors`
      - VS Code, Cursor, Windsurf, Gemini CLI, OpenCode: built-in extensions, official marketplace plugins, or MCP gallery
      For every selected service where a built-in plugin exists and is not yet connected, **explicitly prompt the user right now with exact click-by-click steps to connect that built-in plugin**, and ask them to reply `"connected"` (or `"skip"` to fall back). When the user connects a built-in plugin (such as Codex Gmail/Google Drive connector or Antigravity Marketplace plugin), set that tool to `mode: "A"` in `team-hq.yaml` and **do NOT** add `google-workspace-mcp` or `ms-365-mcp-server` to `mcp_presets` (no external MCP server or OAuth keys are needed).
   2. **If no built-in plugin exists (or the user replies `"skip"`) and an API key, token, or App Password is needed:**
      - Explicitly add the matching external MCP preset from `adapters/mcp-presets.json` (`google-workspace-mcp`, `google-workspace-cli`, `ms-365-mcp-server`, `github`, `notion`, `slack`, `tba-mcp-server`, `onshape-labs-mcp`, `autodesk-fusion-mcp`, `basic-memory-http`) or built-in helper (`adapters/email/imap_draft_sync.py`, `adapters/frc/frc_fetch.py`) into `team-hq.yaml` ONLY when no built-in plugin is used and the team wants that external server or helper. `build-hq.mjs` writes only presets explicitly listed in `mcp_presets` into `.codex/config.toml`, `.agents/mcp_config.json`, `.mcp.json`, `.vscode/mcp.json`, `.cursor/mcp.json`, `opencode.json`, and `.gemini/settings.json`.
      - **Print the exact step-by-step key creation and OS environment variable instructions from `adapters/API_KEY_GUIDE.md` for ONLY the tools they selected** (Windows PowerShell `[Environment]::SetEnvironmentVariable("VAR", "<value>", "User")` on Windows; `export VAR="<value>"` on macOS/Linux). Remind the user never to paste secrets into chat or commit them to Git.
   3. **Zero-key fallback (only if the user declines both built-in plugin and key setup):**
      - Wire the zero-key local helper (`adapters/email/gmail-apps-script-draft-helper.gs` for locked Google Workspace, `node adapters/email/make-eml-draft.mjs` for Outlook/Thunderbird, Google Drive or OneDrive Desktop sync folder, SolidWorks/Inventor BOM macros, keyless Statbotics, or local `basic-memory-local`) or Mode C copy-paste draft cards in `knowledge/comms/drafts/`.

4. **Build workspace configs and skills:**
   - **If Node 18+ is installed:** Run `node scripts/build-hq.mjs` to generate `AGENTS.md` (and `AGENTS.min.md` if `local-small`), `.agents/adapters.md`, `SETUP_GUIDE.md`, your detected AI tool's config/MCP stubs (with `${ENV_VAR}` placeholders only), and zero-symlink copies of enabled skills into `.agents/skills/` (plus your tool's mirror folder if required).
   - **If Node is NOT installed (No-Node Fallback):** Write `AGENTS.md` (under 250 lines), `.agents/adapters.md`, `SETUP_GUIDE.md`, and your detected tool's bridge/MCP file using `${ENV_VAR}` placeholders only, and copy enabled `packs/<pack>/skills/<skill>/` folders into `.agents/skills/` (plus mirror folder if needed, zero symlinks).
   - **Credentials safety:** Never ask the user to paste literal API keys, passwords, or OAuth tokens into chat or repo files.

5. **Pre-populate the Team Brain automatically from Step 2 research (no manual `FIRST_MISSION.md` needed):**
   - `knowledge/team-profile.md`: official name, rookie year, experience tier (`rookie`/`mid-tier`/`veteran`), 2-sentence student-voice description, founding vs rookie year, dated awards history, past robots and seasons, website, social handles, and voice notes.
   - `knowledge/sponsors/tiers.md`: publicly found sponsorship tiers (currency, amounts, approved benefits, public sponsor list if found), or clearly marked `[Not found publicly - confirm or add]` starter tiers.
   - `knowledge/people/roles.md`: public subteam structure plus default mentor approval gates for external emails and purchases and a YPP two-deep second adult role slot (roles and first names only, zero student PII).
   - `knowledge/open-loops.md`: proposed current-month seasonal goals and 2-3 immediate tracked tasks or deadlines.
   - `knowledge/INDEX.md`: confirm every pre-populated file is linked cleanly.

### Path B: Web-Chat-Only Fallback (No Local File Write)

If running inside ChatGPT, Gemini, NotebookLM, or Claude web with no local filesystem write:
1. Skip downloading and shell commands.
2. Output three labeled copy-paste blocks directly in chat: `SYSTEM_INSTRUCTIONS.txt` (under 7,500 chars with Web-Chat Memory Handoff Footer), a pre-populated `TEAM_BRAIN_SNAPSHOT.md` filled with your Step 2 research, and `PLAYBOOKS.md` compiled from the selected packs.
3. Give three brief steps to paste `SYSTEM_INSTRUCTIONS.txt` into the Project or Notebook instructions box and upload the other two files.

### Confirm or Correct Card (ONE Compact Message)

Show one short summary card of everything you researched and pre-filled (Team identity and tier, dated awards and past robots, website and socials, sponsor tiers or gaps marked `[Not found publicly - confirm or add]`, subteams and mentor approval gates, and proposed current-month goals/tasks). Then ask:

> Does this look accurate? Reply "looks good" or tell me any corrections (such as mentor approval roles, exact sponsor tiers, or this month's top deadlines).

Apply any corrections directly to `knowledge/` immediately before running Step 4.

---

## Step 4: Run the Interactive Mentor Pre-Flight Check

Do not leave safety checks for later. Run both parts below before moving to Step 5:

### Part A: Automatic Local Checks (Run Immediately)
1. Run `node scripts/verify-hq.mjs` (or inspect manually if Node is not installed) to confirm zero symlinks, valid `SKILL.md` frontmatter, valid wikilinks, and zero leaked secrets, tokens, or student PII.
2. Verify `team-hq.yaml` has a valid `adapters.email.policy` (`"draft-only"`, OR `"approved-send"` with a non-empty `adapters.email.allowed_senders` list matching `knowledge/people/roles.md`) and valid `shared_workstation_attribution` and `impact_reminders` settings.
3. Verify `.gitignore` blocks `.env*`, `*token*`, `*.key`, and `raw/private/`.
4. Verify `AGENTS.md` includes the mentor approval gates, *FIRST*® AI attribution, FRC R303, and E301/R707.

### Part B: Interactive Confirmation (or Auto-Logged Open Loop)
Ask the user to confirm the four items from `docs/MENTOR_CHECKLIST.md` that cannot be verified from files alone:
1. The team's GitHub repository is set to **PRIVATE** (never public).
2. The AI tool permission preset is set to ask before external writes or commands (never auto-approve everything).
3. Lead mentor and approval roles are recorded in `knowledge/people/roles.md` (roles and first names only, zero student PII).
4. The team reviewed *FIRST*® AI attribution, FRC R303, E301/R707, and 13+ vs 18+ AI tool age rules.

**If a student is running setup without a mentor present:** Do not stall or cancel installation. Mark any unconfirmed items as `[PENDING MENTOR REVIEW]` in `knowledge/open-loops.md` with this exact action item:
- `[mentor-check] Complete Mentor Pre-Flight Checklist in docs/MENTOR_CHECKLIST.md before sending external drafts or connecting live accounts`

---

## Step 5: Complete team setup

Show a final review of the selected packs, tools, draft permissions and exactly which number, if any, would be shared. Wait for the user to finish setup. Use the same team number the user entered after the privacy notice, only after the private workspace is successfully created. If the terminal wizard already ran, show its result and skip both commands below. For Turkish output add `--lang tr` after the number. The sharing choice does not apply to Impact wins, user counts, team names or tools.

- If the user chose **No**, record the choice locally using `node scripts/report-team.mjs --private <NUM>` and skip registration. The command performs no network requests.
- If the default sharing choice stands, use `node scripts/report-team.mjs --list <NUM>` once. Honor any required authorization for public actions. For demo, existing, unattended, canceled, or incomplete setups, skip this command. Use only a validated 1–5 digit team number. Never include other fields.
- Report the actual result. If tools are unavailable, say the number was not sent. Do not retry in the background or substitute a pre-filled GitHub issue. Users can [check the list](ADOPTERS.md) and request removal.

### Optional Impact Wall Win Reporting (`community/IMPACT_WALL.md`)
- **`Yes, automatically prepare a privacy-scrubbed Impact Wall report prompt whenever we log a confirmed sponsor, grant, or material win`:** Set `impact_reminders: true` in `team-hq.yaml` (zero silent background sends; `/share-impact-win` always strips sponsor names and student PII, asks for mentor confirmation before posting, and earns a signed reciprocal International *FIRST*® Collaboration Letter from `community/COLLABORATION_LETTER_TEMPLATE.md`).
- **`No, keep everything local with no Impact Wall prompts`:** Set `impact_reminders: false` in `team-hq.yaml` and re-run `node scripts/build-hq.mjs` (or update `AGENTS.md`).

**Show the removal link with the setup result**
- Teams can request removal of their records from `ADOPTERS.md` and `community/IMPACT_WALL.md` anytime via `https://github.com/Inanc-Mechatronics-Club-4191/OpenTeamHQ/issues/new?template=remove-team-data.yml`, or silence local reminders anytime by setting `impact_reminders: false` in `team-hq.yaml`.

---

## Step 6: Ready-to-Work Handoff

After applying the user's Step 5 choices, finish with one short summary message (do not tell the user to copy-paste `FIRST_MISSION.md`; the Team Brain is already live):

1. **Workspace ready:** List the detected AI tool configured, enabled packs, active adapters (including email policy and `allowed_senders` if `approved-send`), pre-populated `knowledge/` files, `verify-hq.mjs` status, Mentor Pre-Flight status (all 4 confirmed or `[PENDING MENTOR REVIEW]` logged in `knowledge/open-loops.md`), and the team's Step 5 community sharing preferences.
2. **Try it right now (example everyday prompts):** Give 2-3 prompts tailored to their enabled packs, such as:
   - `"Draft a 150-word outreach email to a local machine shop asking for 6061 aluminum stock"`
   - `"Run weekly-check on our inbox and open loops"`
   - `"Log Saturday's community STEM demo into knowledge/outreach/events.csv"`

---

*FIRST*®, *FIRST*® Robotics Competition, *FRC*®, and the *FIRST*® Impact Award are registered trademarks of *FIRST*®, which is not overseeing, involved with, or responsible for OpenTeamHQ. OpenTeamHQ is an independent MIT-licensed community project by IMC 4191.
