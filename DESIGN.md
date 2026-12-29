---
name: OpenTeamHQ Desktop
description: A local writing and review workspace for student robotics teams.
colors:
  wine: "#722f37"
  dark: "#5b222c"
  accent: "#853743"
  tint: "#f3e8e9"
  nav-current: "#e9e9ed"
  blocker: "#ffe5e7"
  check: "#fff0c8"
  tip: "#e1ecff"
  green: "#226047"
  warn: "#a1343d"
  ink: "#1f1f25"
  draft: "#303038"
  dim: "#595a64"
  quiet: "#65656e"
  edge: "#d7d6dc"
  line: "#e3e2e5"
  pale: "#f6f6f7"
  sidebar: "#f6f6f8"
  rail: "#f9f9fa"
  faint: "#fafafb"
  paper: "#ffffff"
typography:
  draft-title:
    fontFamily: "Plex, Arial, sans-serif"
    fontSize: "clamp(1.7rem, 2.02vw, 2.24rem)"
    fontWeight: 600
    lineHeight: 1.15
    letterSpacing: "-0.032em"
  headline:
    fontFamily: "Plex, Arial, sans-serif"
    fontSize: "1.9rem"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "-0.032em"
  section:
    fontFamily: "Plex, Arial, sans-serif"
    fontSize: "1.2rem"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "-0.018em"
  finding:
    fontFamily: "Plex, Arial, sans-serif"
    fontSize: "1rem"
    fontWeight: 600
    lineHeight: 1.35
  draft:
    fontFamily: "Plex, Arial, sans-serif"
    fontSize: "1.067rem"
    fontWeight: 400
    lineHeight: 1.58
    letterSpacing: "0.002em"
  body:
    fontFamily: "Plex, Arial, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.45
  navigation:
    fontFamily: "Plex, Arial, sans-serif"
    fontSize: "0.933rem"
    fontWeight: 400
    lineHeight: 1.35
  button:
    fontFamily: "Plex, Arial, sans-serif"
    fontSize: "0.933rem"
    fontWeight: 600
    lineHeight: 1.2
  input:
    fontFamily: "Plex, Arial, sans-serif"
    fontSize: "0.933rem"
    fontWeight: 400
    lineHeight: 1.35
  hint:
    fontFamily: "Plex, Arial, sans-serif"
    fontSize: "0.867rem"
    fontWeight: 400
    lineHeight: 1.45
rounded:
  mark: "3px"
  tag: "6px"
  control: "10px"
  finding: "14px"
  dialog: "16px"
spacing:
  tight: "4px"
  compact: "6px"
  icon: "8px"
  row: "9px"
  group: "12px"
  card: "16px"
  rail: "18px"
  section: "24px"
components:
  button-primary:
    typography: "{typography.button}"
    rounded: "{rounded.control}"
    padding: "9px 13px"
    backgroundColor: "{colors.wine}"
    textColor: "{colors.paper}"
  button-primary-hover:
    backgroundColor: "{colors.dark}"
  button-line:
    typography: "{typography.button}"
    rounded: "{rounded.control}"
    padding: "9px 13px"
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
  button-line-hover:
    backgroundColor: "{colors.pale}"
  button-plain:
    typography: "{typography.button}"
    rounded: "{rounded.control}"
    padding: "9px 13px"
    textColor: "{colors.ink}"
  button-quiet:
    typography: "{typography.button}"
    rounded: "{rounded.control}"
    padding: "9px 5px"
    textColor: "{colors.wine}"
  button-quiet-hover:
    backgroundColor: "{colors.tint}"
  button-icon:
    textColor: "{colors.dim}"
    rounded: "{rounded.control}"
    size: "32px"
  field:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.input}"
    rounded: "{rounded.control}"
    padding: "9px 12px"
  navigation-item:
    typography: "{typography.navigation}"
    rounded: "{rounded.control}"
    padding: "8px 11px"
  navigation-item-current:
    backgroundColor: "{colors.nav-current}"
    textColor: "{colors.ink}"
  draft-status:
    rounded: "{rounded.tag}"
    padding: "5px 9px"
  review-card:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.finding}"
  review-card-heading:
    typography: "{typography.finding}"
    padding: "{spacing.card}"
  review-quote:
    backgroundColor: "{colors.check}"
    textColor: "{colors.draft}"
    typography: "{typography.draft}"
    rounded: "{rounded.mark}"
    padding: "1px 0"
  review-quote-blocker:
    backgroundColor: "{colors.blocker}"
  review-quote-tip:
    backgroundColor: "{colors.tip}"
---

# Design System: OpenTeamHQ Desktop

## Overview

**Creative North Star: "The Editorial Review Desk"**

The student’s draft sits on a white page. A reviewer can follow a highlighted phrase to its comment, check the source and compare a proposed edit while the surrounding paragraph stays in view. The writing has more breathing room than the controls around it.

The same restraint carries into team records. Short labels, aligned dates and thin rules make it easy to scan a list for the next action or a contact hold. English controls surround writing in the team’s own language. The workspace switcher identifies the team whose files are open.

**Key Characteristics:**

- A centered document with an independently scrolling review panel.
- Numbered comments linked to exact passages through color, underlining and quoted text.
- Compact controls, with tables, lists and summary counts in bordered cards, and visible owners, dates and sources.
- Separate identities for OpenTeamHQ, the active team and the fictional demo.

## Colors

IMC burgundy anchors the controls. Pale highlights carry editorial meaning against cool gray panels and white paper.

### Primary

**IMC burgundy** marks primary actions, the current page, the active review tab and the text caret. Dark burgundy appears on primary button hover. Focus burgundy outlines keyboard targets. The selected navigation row is gray with a semibold label.

### Secondary

**Blocker pink**, **Check amber** and **Suggestion blue** connect a passage to its numbered comment. The text stays in draft ink. Replacements pair a red deletion with a green insertion. The same warning red calls attention to overdue dates and contact holds.

**The Severity Rule.** Pair each review color with a number and a written severity in the panel. Keep the source visible beside them.

### Neutral

**Interface ink** carries headings and controls. **Draft ink** carries the student’s prose. Use explanation gray for details and metadata gray for source names, hints and counts. The sidebar and review panel use distinct cool grays. A control border is slightly darker than the dividers between rows.

## Typography

The bundled IBM Plex Sans files register as Plex, with Arial and sans-serif fallbacks. Regular text (400) carries the writing and most navigation. Semibold (600) identifies headings, selected rows and actions. Bold (700) appears in the product name and initials. Tabular figures align counts and dates.

### Hierarchy

- **One scale.** Interface text uses the size variables in `style.css` (12, 13, 14, 15, 16, 18 and 20px at the desktop root). Add no sizes in between. Only page titles, the draft title and the welcome screen sit outside it.
- **Draft title** scales with the window. Its button inherits the heading’s close tracking and uses a shorter line height (1.15). Titles wrap within the available width.
- **Page and section headings** introduce records, notes and settings. Use the smaller comment title for an issue that can expand in place.
- **Draft text** has more leading than the interface body. The desktop root (15px) sets the scale for both. Keep field labels and reviewer notes subordinate to the writing.
- **Print** uses A4 pages, vertical and horizontal margins (18mm and 20mm), a regular body (11pt at 1.5) and semibold headings (21pt and 14pt). A burgundy rule separates the header from the document.

**The Quotation Rule.** Preserve the author’s font, size and line spacing inside highlighted text. A comment should never change the paragraph’s line breaks.

## Layout

The desktop window contains a navigation column and a work area. The editor divides that area between a flexible document and a right panel. The top bar and both footers stay in place as the text and comments scroll. Hiding navigation or review returns its width to the work area. The centered document retains its maximum width (880px), including its gutters.

| Window width | Navigation | Document side padding | Review panel |
| --- | --- | --- | --- |
| Above 1320px | 246px | clamp(32px, 4.1vw, 78px) | clamp(335px, 26.4vw, 415px) |
| 1111–1320px | 230px | 34px | 322px |
| Up to 1110px | Icons only with review open, otherwise 230px | 22px | 300px |

At the narrow breakpoint, navigation becomes an icon column while review is open. The root size falls to 14.5px. At 960px and below, the top bar omits the save label. When navigation is hidden or reduced to icons, the demo indicator moves to the top bar.

Short windows (870px or less) reduce the top bar and footers to minimum heights of 56px and 52px. Draft line height tightens to 1.51. Recent drafts yield space before the main navigation does. Record tables scroll horizontally when their columns need more room.

Within each group, keep icons close to their labels and use a larger gap between groups. Dialog forms use two flexible columns with full-width rows for longer fields. The AI review dialog places the exact prompt beside the choices that determine its contents.

## Elevation & Depth

The work area is an inset sheet with a light shadow beside the sidebar. Inside it, the document, panels, record cards and comments sit flat. A fine divider (1px) separates adjacent surfaces. The active Open or Closed segment has a small shadow. Menus and notifications share a softer shadow. Modal dialogs have the deepest shadow, a dim backdrop and a scrollable body between a fixed heading and actions.

**The Selection Rule.** Show the active comment with a border tinted to its severity and a stronger underline in the document. Keep the card in the same plane as its neighbors.

## Shapes

Use small corners for inline marks, counts and status controls. Inputs and buttons share the control radius. Review cards have a broader curve, with the largest corners reserved for dialogs. Status dots and comment numbers are circular. Tables and lists sit in rounded cards; tab underlines have square ends. Standard line icons (17px, stroke 1.8) use the surrounding text color or a quieter gray.

## Components

### Identity and navigation

The OpenTeamHQ icon and wordmark identify the app. The workspace switcher below them shows the team name and number. For Team 4191 and the settings attribution, use the [padded compact badge](desktop/assets/brand/imc.svg). The approved reconstruction preserves the full canvas (660 × 576) and its clear space (110 units on each side). Fit it inside the switcher (39px square) or show it at attribution size (120px wide). Other teams use their own name and initials. The fictional Northstar Robotics workspace reads “Demo workspace” or “Demo” when space is tight.

The current destination combines a gray row with a semibold label. Every destination has an icon, which stays with a tooltip when the sidebar shrinks. Review, Sources and History use an underline (2px) for the active tab. The Open and Closed controls display counts in a separate segmented control.

### Buttons and fields

Primary buttons use white text on burgundy. Outlined buttons keep actions such as Export visible. Plain buttons handle Cancel and Dismiss. Quiet burgundy links lead to related evidence. Icon buttons carry accessible names. A standard button has a minimum height (36px). The review card uses smaller actions (30px minimum) that wrap when necessary.

Labeled fields use a white fill and a fine border. Email headers share horizontal dividers and let longer values wrap. Give the subject semibold weight. Standard keyboard focus uses a burgundy outline (2px with a 2px offset). Inside a comment, move the outline inward to clear the clipped edge.

Controls change color over 160ms and shrink slightly (0.97) while pressed. Highlight changes and an opening comment take 180ms. Dialogs fade in over 170ms from a short vertical offset (6px). Menus grow from their button over 140ms and close in 90ms. Search opens from the keyboard, so it appears without motion. Respect reduced motion by removing transitions and animations.

The controls come from shadcn/ui (the Base UI edition) and live in `src/ui/kit`. Add one with `npx shadcn@latest add <name>` before writing it by hand. `kit.css` maps its color, type and radius tokens to this system and sets the layer order: base, app, components, utilities, fit. App styles go in `app`; a rule that must override the kit goes in `fit`. Rules for CodeMirror and Sonner stay outside the layers in `injected.css`, because both add unlayered styles.

Sonner handles notifications, cmdk search, Base UI menus and NumberFlow counts that change.

### Anchored comments

A collapsed comment shows its title, number, severity, source and up to two lines of context. Opening it reveals the explanation and available actions. Selecting a passage brings its comment into view. Selecting a comment scrolls to the matching text when the quote still exists. Field issues can take the reviewer directly to the affected field.

Show the original and suggested wording together before Apply. Resolve and Dismiss remain distinct actions. Earlier wording belongs with closed comments. Keep the human review step available after the last local check clears.

### Records and review dialogs

Use a card with a shaded header, thin row dividers, a row icon and a semibold record name. Put the stage in a badge, in words beside its dot. A held sponsor has a lock and a visible contact hold. The weekly view opens with four summary cards (overdue, today, coming up, mentor review) and groups its rows by urgency. AI connections and settings use one card per topic. Keep the source file and count below the records table.

The review dialog shows the wording and evidence above the reviewer field and confirmation. The separate AI dialog shows a selectable prompt preview, its exclusions and the sharing confirmation. Long content scrolls within the dialog.

## Do's and Don'ts

### Do

- **Do** keep the selected words readable in their original paragraph.
- **Do** show the source and severity beside each comment number.
- **Do** preserve the badge’s full padding and the active team’s identity.
- **Do** keep the demo label visible when the sidebar collapses.

### Don't

- **Don't** use color alone to describe a review issue or record stage.
- **Don't** turn a local review status into permission to send or publish.
- **Don't** replace a team’s own name with the project attribution.
- **Don't** stretch a draft across the window when a panel closes.
