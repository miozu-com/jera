# @miozu/jera - Component Library

Zero-dependency, AI-first component library for Svelte 5.

## Architecture

5-layer design for portability and AI-assisted development:

1. **W3C Design Tokens (DTCG)** - `tokens.json` as single source of truth
2. **CSS Custom Properties** - Generated from tokens
3. **Pure Modern CSS** - Framework-agnostic component styles
4. **Svelte 5 Wrappers** - Thin components using native runes
5. **AI Documentation** - llms.txt standard

**Key Principles:** CSS is the library | Zero dependencies | Theme-agnostic | AI-first

## Project Structure

```
jera/
├── src/
│   ├── tokens/           # colors.css, spacing.css, typography.css
│   ├── utils/            # cn.svelte.js, reactive.svelte.js (ThemeState)
│   ├── actions/          # clickOutside, focusTrap, portal, escapeKey
│   └── components/       # primitives/, forms/, feedback/, overlays/, navigation/
└── llms.txt
```

## Color System

Uses Base16 naming: `base00`-`base0F` (hex digits).

**Full reference:** `knowledge/curated/ai-context/base16-colors.md`

## Component API Quick Reference

**Button:** `variant` (primary|secondary|ghost|outline|plain|tint|solid|danger|success|warning|info|accent), `tone` (go|neutral|danger|review|link), `size` (xs|sm|md|lg), `disabled`, `loading`, `href`, `fullWidth`, `iconOnly`, `shape`

- **tone** (2026-12-13) — what the action does, separate from fill and size: `go` (try, run, approve, send: green), `neutral` (cancel, back, not now: ink grey), `danger` (delete, reject, discard: red), `review` (review, fix: orange), `link` (open, view: blue). Blue is for links, selection and focus, never a go action. A tone with no `variant` gives **plain**. `plain`, `solid`, `tint`, `outline`, `ghost` read the tone; the colour variants ignore it. Colours: `--action-<tone>` (text, 4.5:1+ in both themes) and `--action-<tone>-fill` (solid, `--color-on-accent` text).
- **plain** — no border, no fill: icon and word in the tone colour, 10% tint on hover. The chat and card button: `<Button tone="go" size="sm">Try it</Button>`, `<Button tone="neutral" size="xs">Not now</Button>`. At most one `<Button variant="solid" tone="go">` per pane. In chat and cards only `sm` or `xs`.
- Heights: xs 26, sm 32, md 40, lg 48. Inside a container named `pane`, xs and sm grow to 40 only on a coarse pointer or a viewport under 40rem, whatever the pane's own width; with a mouse a desktop pane of any width keeps 32 (X15, 2026-12-19).

- **primary** — Tinted blue (10% bg), main CTAs (Create, Save, Publish)
- **secondary** — Tinted gray, neutral actions
- **outline** — Bordered, secondary actions (Edit, View)
- **ghost** — Transparent, no border, minimal
- **success** — Tinted green, confirm actions
- **danger** — Tinted red, destructive actions
- **warning** — Tinted yellow, caution actions

**Input:** `bind:value`, `type`, `placeholder`, `disabled`, `required`

**Select:** `options=[{value, label}]`, `bind:value`, `placeholder`, `size` (xs|sm|md|lg), `onchange(option)`

**Badge:** `variant` (default|primary|secondary|success|warning|error|info|accent), `size` (sm|md|lg)

**Modal:** `bind:open`, `title`, `size` (sm-xl), `variant`, `fill`, `footer` (snippet)

- **fill** — Anchors dialog to stable height (80dvh). Prevents collapse when content changes (empty states, search results). Uses flex column: header/footer pinned, body stretches + scrolls.

**Toast:** Singleton — `getToastState()` from any file (browser: one shared instance; SSR: fresh per call). Dual progress: `'ring'` (default) or `'bar'`. Title-first convenience: `toast.success('Saved', 'Changes applied')`. Error default 6s. Pause-on-hover. Svelte `fly` transitions. Popover top-layer.

**Tabs:** `tabs=[{id, label, badge?, icon?, panelId?}]`, `bind:active`, `variant` (default|segment|underline|pills), `size` (sm|md|lg), `fullWidth`, `onchange`

- **default** — Pill bg indicator slides between tabs
- **segment** — iOS-style segmented control with capsule shadow (use for compact sidebar tabs)
- **underline** — Bottom border slides between tabs
- **pills** — Outlined pills, no sliding indicator
- Sliding indicator animates via CSS transitions + ResizeObserver; respects `prefers-reduced-motion`

**Checkbox:** `bind:checked`, `disabled`, `error`, `name`, `onchange`, children snippet for label

**ChoiceGrid / ChoiceList (beta):** one selection model (`forms/choice.rules.js`) — `items`, `key(item)`, `bind:selected` (array of keys), `min`, `max`, `disabled(item)`, `onselect(item, next)` returning `false` vetoes, `onchange(next)`.

- **ChoiceGrid** — square tiles; `mode` multi (checkbox group) | single (APG radio group, arrows pick; `min` defaults to 1); roving tabindex with 2-D arrows; `tile(item, {selected, disabled, index})` snippet (default `<img src={item}>`), `addTile` + `onadd` dashed action tile; name it via `aria-label`/`aria-labelledby`.
- **ChoiceList** — titled card of rows; `mode` multi (Checkbox rows) | none (plain rows + `actions(item)`); snippets `leading`, `rowLabel`, `footer({selected, count})`; `bare`, `framed`, `maxHeight`, `thumbSize`. A refused pick never flips the box (click `preventDefault`).
- Image sizing, copy and app rules stay in the consumer (snippets, `onselect`).

**Which choice control:** one value from a few text options → RadioGroup + Radio (`variant="segmented"` for 2–4 short ones). One value where each option needs a title and a sentence of consequence (role, plan) → CardRadioGroup. Pick from pictures, several at once, or with `min`/`max`, a veto (`onselect` → `false`) or an add tile → ChoiceGrid. A titled list of rows to tick, or rows that only carry actions → ChoiceList. OptionCard is a bare selectable button you wire yourself; prefer the groups above, which own the keyboard model. ChoiceGrid `single` is not built on RadioGroup on purpose: it shares one key-array selection model (`min`/`max`/veto) with `multi`, and its tiles need 2-D roving arrows across a grid, which native radio arrow keys (one line, wrapping) do not give.

**ToolPanel (beta):** `label`, `panelLabel`, `count` (+ sr `countLabel`), `hideLabel`, `compactLabel`, `size`, `variant`, `width`, `align` (end|start), `bind:open`, `sheet`, `hideTrigger`; snippets `icon`, `extra`, `children`, `footer(close)`, `trigger(attrs)`; `ontoggle(open)`; `bind:this` → `close()`. Native `popover="auto"` (top layer, light dismiss, Escape, focus return), anchor positioning with a JS fallback.

**HoverCard (beta):** one card per container — `frame`, `resolve(el)`, `selector` (default `[data-hover-card]`), `focusSelector` (default `th`), `width`, `align` (start|end|fn), `delays {open, next, close}`, snippet `body({detail, width, close})`, `onopen`/`onclose`. `body` must be non-interactive (role `tooltip`, top layer, closes on focus leaving the target): actions go on the cell or in a Popover. Opens on keyboard focus only (`:focus-visible`); closes on scrolls that move the target; Escape is consumed (capture), so it never also closes an enclosing Modal.

**Which overlay:** ToolPanel = a toolbar button opening a form panel (fixed width, scrolling body, pinned footer). Popover `trigger="click"` = a small action panel on a trigger you render yourself (badge, inline status). Popover hover / Tooltip = a hint on one element. HoverCard = one explanatory card for many cells. Dropdown = a `role="menu"` of actions. Modal / Sheet = modal tasks. Sheet `modal={false}` = a side panel or drawer the page stays usable beside (no backdrop; Escape while focus is inside).

**LeftBar:** `bind:collapsed`, `initialCollapsed` (SSR cookie), `persistKey`, `cookieKey`, `popoverMap`, optional `bar` (a `LeftBarState`, exported from the LeftBar module; created when absent); snippets `header(bar)`, `navigation(bar)`, `footer(bar)` — the snippet argument is the bar's state.

**LeftBar children** (LeftBarItem, LeftBarSection, LeftBarGroup, LeftBarToggle, LeftBarPopover): required `bar` prop from that snippet argument — `{#snippet navigation(bar)} <LeftBarItem {bar} … />`. Missing `bar`: throws in dev, renders nothing in prod (`utils/requireInstance.js`). A wrapper component of your own takes `bar` and forwards it. Collapse-aware components outside the family take a boolean: `DropdownContainer isCollapsed={bar.collapsed}`, `WorkspaceMenu collapsed={bar.collapsed}`, `NavigationContainer collapsed={bar.collapsed}` (it passes `navigationState` + `collapsed` to its blocks as props). The Sidebar family is archived (`_archive/`, 0.11.0).

**LeftBarItem:** `bar`, `href`, `label`, `icon`, `active`, `badge`, `expandable`, `subroutes`

**SettingCard:** `title`, `variant` (default|danger), `actions` snippet (right of the title row, e.g. an icon button). Title is 18/600 on a 2rem line so it fills a row holding 32px buttons.

**SettingItem:** `label`, `description`, `stacked`, snippets `leading` (icon → 2.25rem accent tile, centred on label+description), `badge` (after the label: "Early alpha"), `action`. Reference look and rhythm: `knowledge/curated/guides/settings-panel-styleguide-guide.md`.

**Read-page parts (beta, 2026-12-13):** type and rhythm tokens `--line-*` (one line height per `--text-*`: write `font-size: var(--text-sm); line-height: var(--line-sm);`), `--line-read-xs|dense|sm|base` (12/18, 13/20, 14/22, 16/24: text that wraps), `--line-prose`, `--tracking-title`, `--gap-bind|row|block|group|section` (4/8/12/20/32), `--page-inset`, `--page-measure`, `--measure-form`, `--measure-prose`, `--row-height` (48), `--row-height-dense` (32), `--fact-label`.

- **SectionHeader**: `title`, `count`, `level` (h2 to h5, default h3), `headingId`; snippets `meta`, `actions`, `figures`. 16/24 600 title, 13px grey note.
- **FactList**: `items=[{label, value, tone?, source?}]`, `labelWidth`, snippet `value(item)`. A `dl`; an item with no value is dropped; 7rem label column under 35rem of its own width.
- **StageMark**: `step`, `of` (4), `tone` (default|needs|waiting|done), `label`, `decorative`. The one drawing of a status, beside its words (`decorative`); never a Badge for a status. Tone by who acts next (owner 2026-12-14): `needs` the reader's step (strong orange), `waiting` a supplier or carrier acts (amber; never green, green means done only), `done` finished (muted green), `default` off or stopped (grey). Colour the words beside it with the same token, `--status-needs|waiting|done|off` (text roles, 4.5:1 in both themes).
- **CopyField**: `value` (string, promise, or function called inside the click), `label`, `variant` (outline|solid), `buttonLabel`, `copiedLabel`, `failedLabel`, `pendingLabel`, `placeholder`, `oncopy`, `onerror`. Read-only ButtonInput; "Copied" or "Could not copy" for 2s, announced (again on a repeat); 40px controls under 35rem of its own width (container) or on touch; `ClipboardItem` keeps a fetched value inside the gesture. `{...rest}` goes to the input. `multiline` (rev 3): the whole text in a raised read-only block (14/22, wraps, Show all past `lines`), plain neutral Copy at its right, `{...rest}` to the block. `share`: a plain go Share after Copy (`navigator.share`, else a menu of WhatsApp, Email, Copy), disabled until the text is known; `shareUrl`, `shareTitle`, `onshare(how)`; the live region says `sharedLabel` (default Shared) or Opened WhatsApp / Opened Email after a share (rev 4). `extra` (rev 6, multiline): other texts sent with the main one (`[{value, label, buttonLabel, mono}]`), each the same raised block above it, their Copy buttons first in the one action row (`Copy link · Copy message · Share`); no button inside a block. `mono`: the block in the mono face.
- **AccordionItem `size="row"` + `flush`**: a 48px settings row, chevron first, row title with its `summary` at body size beside it.
- **PageHeader `size="compact"`**: snippets `status` (line under the title) and `menu` (end of the title line); `flush` drops padding, fill and bottom line; `level` (1 to 4) sets the title's heading element for a tab head inside a page.

**ScrollStrip:** horizontal overflow row for tabs/chips — no scrollbar (no height jump), edge fades only where content continues, mouse drag-to-scroll, wheel scrolls sideways, `activeSelector` + `activeKey` keep the active item in view.

**Avatar:** `src`, `seed` (generated avatar, stable per id), `name` (initials fallback), `size` (xs|sm|md|lg|xl), `radius`. Use `seed={entity.id}` for agents/items without an image.

**BottomPanel:** `bind:open`, `bind:minimized`, `bind:height`, `minHeight`, `maxHeight`, `minimizedHeight`, `offsetLeft`, `resizable`, `onresize`

- Fixed bottom slide-up panel with drag-to-resize
- Snippets: `header` (always visible), `sidebar` (optional left column), `children` (main content)
- Consumer provides close/minimize buttons in header snippet
- Stateless — no persistence, consumer manages state

## Design System (CRITICAL)

The type, ink, colour, border and spacing system every jera component follows, and through the tokens every consumer (dash, admin, the miozu.com component docs). Approved 2026-12-13. It is numeric on purpose: write the token, never the number. A component that needs a value outside this section changes a token or adds one; it does not type a literal.

**Type.** The product face is Geist: `--font-sans` names `'Geist Variable'` first, then the metric-matched `'Geist Fallback'`, then the system stack. jera ships no font file; the consumer ships `geist-var-latin.woff2` and declares both faces (no `size-adjust` on the real face; fallback on Arial at 103%, ascent 94%, descent 24%). A component never names a family, and a size never travels without its line token.

| Role                               | Size / line                             | Weight | Ink              |
| ---------------------------------- | --------------------------------------- | ------ | ---------------- |
| Page title                         | `--text-xl` / `--line-xl` (20/28)       | 600    | `--color-base06` |
| Section title                      | `--text-base` / `--line-base` (16/24)   | 600    | `--color-base06` |
| Card or row title                  | `--text-sm` / `--line-sm` (14/20)       | 500    | `--color-base06` |
| Body, control text                 | `--text-sm` / `--line-sm` (14/20)       | 400    | `--color-base05` |
| Dense body                         | `--text-dense` / `--line-dense` (13/18) | 400    | `--color-base05` |
| Label (column header, field label) | `--text-xs` / `--line-xs` (12/18)       | 500    | `--color-base05` |
| Meta, help                         | `--text-xs` / `--line-xs` (12/18)       | 400    | `--color-base04` |
| Tag (caps, 2 words at most)        | `--text-2xs` / `--line-2xs` (11/16)     | 500    | per tone         |

- Text that wraps (descriptions, notes, card bodies) uses `--line-read-xs|dense|sm|base`. No literal `line-height` (no `1.4`, no `1.25rem`); `1` is allowed on a tag or an icon box. Reason: whole-pixel lines on one grid make rows align, and wrapped lines need white between them.
- Nothing read under 12 px; 11 px is the tag role only.
- **Weight: 400 is the default.** 500 for the current or selected item (nav item, tab, chip), the one name of a row, button labels, column and field labels. 600 for page and section titles. Inactive tabs, chips, nav items, counts and badges inside controls are 400. One 500 per line. No 300, no 700. Reason: on a 1x screen a 500 stem is two pixels wide, so medium already reads as bold and has to be rare.
- No fixed height on anything that holds text: `min-height` and padding.

**Ink and paper** (light theme values; dark is tuned on its own, never mirrored).

| Role                       | Token            | Light   | On white              |
| -------------------------- | ---------------- | ------- | --------------------- |
| Title                      | `--color-base06` | #1a1d23 | 16.9:1                |
| Body                       | `--color-base05` | #2b2e34 | 13.6:1                |
| Secondary, meta            | `--color-base04` | #5a5e66 | 6.5:1 (4.8 on gray-5) |
| Placeholder, disabled only | `--gray-9`       | #686c73 | 5.3:1 (4.6 on gray-3) |
| Page                       | `--color-base00` | #ffffff |                       |
| Raised surface             | `--color-base01` | #f6f7f9 |                       |
| Hairline, hover fill       | `--color-base02` | #e4e6ea | decorative            |

- Three text inks. `--color-base07` is the one strongest thing on a page or nothing. `--color-base03` is a border colour and never text.
- Every text pair is 4.5:1 or more in both themes, measured on the darkest surface it may sit on (gray-5 for secondary and action text, gray-3 for placeholder), not only on white. `tests/tokenContrast.test.js` locks the token pairs.
- Coloured text uses a text role (`--action-*`, `--tone-*-text`), never a raw accent: raw `base0B` and `base09` are under 4.5:1 on white.

**Action tones** (`src/tokens/colors.css`, ACTION TONES; Button `tone` above). What the action does decides its colour: `go` green, `neutral` ink grey, `danger` red, `review` orange, `link` blue. Blue (`base0D`) is links, the current or selected item, and focus; a go action is never blue. Colour is never the only cue: a coloured action has a verb, a status has a word or a StageMark. Verdict tones (`--tone-good|fair|weak|bad`, `data-verdict`) judge data and are not for buttons.

**Status tones** (`--status-*`, owner 2026-12-14): a status is coloured by who acts next, on the StageMark and its words alike. `needs` strong orange (the reader's step), `waiting` amber (a supplier or carrier acts: the universal pending colour; never teal or green, since green means done only, never blue, which is a link, never a verdict), `done` muted green, `off` grey (stopped, cancelled). Words always stay; colour is never alone.

**Buttons in a thread or a card.** `size="sm"` or `size="xs"` only, `plain` (a `tone`, no variant), icon and word. At most one `solid` per pane. Actions end at the right edge. A component that renders its own action row follows this by default.

**Borders.** One separator per container: a hairline or a tonal fill, never both; no border inside a border; no border plus fill plus shadow. One neutral border colour, `--color-base02` at `--border-width-default`; `--color-base03` only on a control's hover; focus is `--focus-ring-shadow`. No per-component `color-mix` greys. A control that is not an input (chip, tab, plain button) has no box.

**Spacing.** 4 px grid. Gaps between things use the five named tokens only: `--gap-bind` 4 (lines of one item), `--gap-row` 8 (rows, items on a line, icon to label), `--gap-block` 12 (a title to its content), `--gap-group` 20, `--gap-section` 32. The 2 px steps of `--space-N` (2, 6, 10, 14) are optical nudges inside one control. Row heights `--row-height-dense` (32) and `--row-height` (48).

**Empty states.** One line saying why it is empty and the one action that fills it; no illustration larger than its text; no sample rows.

**Arrows and chevrons: one meaning per shape** (owner 2026-12-13). Each shape says one thing and points where it acts. jera inlines the lucide paths; consumers use their icon files.

| Shape                  | Meaning                                                        | Examples                                                  | Never                                               |
| ---------------------- | -------------------------------------------------------------- | --------------------------------------------------------- | --------------------------------------------------- |
| `ArrowUp` in round btn | Send                                                           | Composer send                                             | Upload, scroll to top                               |
| `ArrowRight`           | Go to another view or tab in the app; next wizard step         | Door links, LinkCard to a page, Continue                  | In-place actions, external links                    |
| `ArrowUpRight`         | Leaves the app (new browser tab, other site)                   | `Link external`, Stripe, Amazon                           | In-app links; the `ExternalLink` box icon (retired) |
| `ArrowUpLeft`          | Puts this text into the box above; the chosen row stays marked | `ActionRow` of kind prefill, ask chips                    | Rows that run in place                              |
| `ArrowLeft`            | Back (the one back shape)                                      | Back links and buttons                                    | `ChevronLeft` for back                              |
| `ChevronRight`         | Drill in: a row or card opens its own detail; a submenu        | `DropdownSub`, list rows                                  | A link to a different view                          |
| `ChevronDown`/`Up`     | Expand or collapse in place, open a menu                       | `Select`, `AccordionItem`, `LeftBarGroup`, `Card` compact | Sort direction, reorder                             |
| `ChevronLeft`/`Right`  | Previous or next item or page; fold a side panel its way       | `DatePicker` months, `ScrollNav`, `LeftBarToggle`         | Back                                                |
| `ArrowUp`/`Down`       | Move: reorder, sort direction, jump to latest                  | Column sort, move up/down                                 | Chevrons or triangle glyphs for these               |
| `ArrowUpDown`          | Sort menu                                                      | Toolbars                                                  |                                                     |
| `CornerUpLeft`         | Reply or undo                                                  | Message reply                                             | Any other action                                    |
| none                   | Acts in place                                                  | Save, choose, request                                     | Any arrow                                           |
| text `→ › ↑ ↓`         | Data, not pressable                                            | "Off → On", funnel "200 found › 78 picks", trends         | Typed arrows in button or link labels               |

- `Link` default icon follows its props: `external` → `ArrowUpRight`, `href` → `ArrowRight`, `onclick` only → none (an `icon` snippet or `showIcon={false}` still wins). Inside a sentence pass `showIcon={false}`; `mailto:` gets no arrow.
- `ActionRow` trailing arrow follows the row's kind: `arrow="fill"` → `ArrowUpLeft` (prefill; pair with a chosen mark), `arrow="go"` → `ArrowRight` (door/panel), `arrow={false}` for rows that act in place. Never one hardcoded right arrow for all kinds.
- Labels carry no typed arrow (`'Import ->'`): render the icon.

**Check.** `bash /home/ng/prod/.claude/scripts/type-lint.sh <files>` flags size, weight, line-height and tracking literals and `base03` as text. Full rules with reasons: `.claude/rules/ui-design-system.md` and the `product-ui` skill (`typography.md`, `color.md`).

## Edit in place, dialogs for confirmations (CRITICAL)

Owner 2026-12-13: **Edit in place; dialogs only for confirmations, destructive
or irreversible steps, and focused flows (upload, media).** `Modal` and `Sheet`
are never the way to edit a field, a section or a row: the consumer turns the
section into jera form controls where it stands (`FactList` layout, labels
left, Cancel and Save as small plain buttons at the section's right, Escape
cancels, Enter in a one-line field saves, optimistic save with a per-section
pending and error state). `ConfirmDialog` is for a destructive or irreversible
step; `Modal` for a focused flow (file upload, media viewer, OAuth, checkout).
dash's implementation: `src/lib/components/workboard/InlineSection.svelte`
(`InlineEdit`, `InlineFields`), a candidate for jera once a second consumer
needs it (ask first, per the lifecycle rule).

## Form Component Border Standard (CRITICAL)

All form components (Input, Select, SearchInput, Checkbox) share identical border rendering:

| Property          | Value                                                                                  | Token                   |
| ----------------- | -------------------------------------------------------------------------------------- | ----------------------- |
| Border width      | `var(--border-width-default)` (1px)                                                    | border-width-default    |
| Border color      | `var(--color-base02)`                                                                  | base02                  |
| Border radius     | `var(--radius-default)` / `var(--radius-md)` (4px in dash — its `theme.css` pins both) | radius-default          |
| Background        | `var(--color-base00)`                                                                  | base00                  |
| Hover border      | `var(--color-base03)`                                                                  | base03                  |
| Focus ring        | `box-shadow: var(--focus-ring-shadow)`                                                 | focus-ring-shadow       |
| Error focus ring  | `box-shadow: var(--focus-ring-shadow-error)`                                           | focus-ring-shadow-error |
| Error border      | `var(--color-base08)`                                                                  | base08                  |
| Divider/separator | `var(--border-width-thin)` (1px)                                                       | border-width-thin       |
| Checkbox box      | `1.125rem` (18px), `var(--radius-default)` (4px)                                       | —                       |

**Size scale** (Select, SearchInput):

| Size | Height          | Font     | Radius               |
| ---- | --------------- | -------- | -------------------- |
| xs   | 1.625rem (26px) | 0.75rem  | radius-default (4px) |
| sm   | 2rem (32px)     | 0.75rem  | radius-md (6px)      |
| md   | 2.5rem (40px)   | 0.875rem | radius-md (6px)      |
| lg   | 3rem (48px)     | 1rem     | radius-lg (8px)      |

**Anti-pattern:** Never wrap jera form components in a div that has its own `border`, `background`, or `padding`. This creates double borders. Jera components handle their own chrome.

## Theme Management

Singleton pattern with `miozu-theme` storage key.

**Full reference:** `knowledge/curated/ai-context/theme-management.md`

**ThemeToggle:** Accessible toggle with animated sun/moon icons

```svelte
import ThemeToggle from '@miozu/jera/components/primitives/ThemeToggle';
<ThemeToggle />
<ThemeToggle size="sm" variant="outline" />
```

**ThemeSelect:** Three-option selector (light/dark/system)

```svelte
import ThemeSelect from '@miozu/jera/components/primitives/ThemeSelect';
<ThemeSelect />
<ThemeSelect variant="dropdown" />
```

**ThemeState API:**

```javascript
import { getTheme } from "@miozu/jera/utils";
const theme = getTheme();
theme.init(); // Call once in root onMount
theme.toggle(); // Switch dark/light
theme.set("system"); // Follow OS preference
theme.isDark; // boolean reactive property
```

**Cookie consent:** jera's two preference cookies (`miozu-theme`, the LeftBar `cookieKey`) are functional cookies. An app with a cookie banner registers its rule once at start: `setCookiePolicy(({ name, category }) => allowed)` from `@miozu/jera/utils` (`src/utils/cookiePolicy.js`, module state, no context). No rule = write as before. A refused cookie is just not set: the preference still applies and stays in localStorage. Deleting (`max-age=0`) is always allowed.

## Import Style (CRITICAL)

**Always use deep-path imports.** Never barrel imports (`from '@miozu/jera'`).

```javascript
// CORRECT — deep-path imports (used by dash + admin)
import Button from "@miozu/jera/components/primitives/Button";
import Input from "@miozu/jera/components/forms/Input";
import Modal from "@miozu/jera/components/overlays/Modal";
import Toast, { getToastState } from "@miozu/jera/components/feedback/Toast";

// Utilities and actions have their own entry points
import { cn, cv } from "@miozu/jera/utils";
import { getTheme } from "@miozu/jera/utils";
import { clickOutside, focusTrap } from "@miozu/jera/actions";
import "@miozu/jera/tokens";

// WRONG — barrel imports (slow dev server, poor tree-shaking)
import { Button, Input, Modal } from "@miozu/jera";
```

**Why deep-path:** Barrel files force Vite to parse 90+ re-exports on every HMR update. Deep imports load only the component you need, giving faster dev server cold starts and reliable tree-shaking.

### Path patterns

| Category     | Deep path                                         |
| ------------ | ------------------------------------------------- |
| Primitives   | `@miozu/jera/components/primitives/{Name}`        |
| Forms        | `@miozu/jera/components/forms/{Name}`             |
| Feedback     | `@miozu/jera/components/feedback/{Name}`          |
| Overlays     | `@miozu/jera/components/overlays/{Name}`          |
| Navigation   | `@miozu/jera/components/navigation/{Name}`        |
| Nav blocks   | `@miozu/jera/components/navigation/blocks/{Name}` |
| Layout       | `@miozu/jera/components/layout/{Name}`            |
| Docs         | `@miozu/jera/components/docs/{Name}`              |
| Utilities    | `@miozu/jera/utils`                               |
| Actions      | `@miozu/jera/actions`                             |
| Tokens (CSS) | `@miozu/jera/tokens`                              |

## Svelte 5 Patterns

**Full reference:** `knowledge/curated/ai-context/svelte5-patterns.md`

```svelte
<script>
  let { variant = 'default', class: className = '', ...rest } = $props();
  const classes = $derived(/* ... */);
</script>

<div class={classes} {...rest}>
  {@render children?.()}
</div>
```

## Class Variants (cv)

```javascript
export const buttonStyles = cv({
  base: "inline-flex items-center justify-center rounded-lg font-medium",
  variants: {
    variant: {
      primary: "bg-base0D text-base07",
      ghost: "bg-transparent text-base05 hover:bg-base02",
    },
    size: { sm: "h-8 px-3 text-sm", md: "h-10 px-4" },
  },
  defaults: { variant: "primary", size: "md" },
});
```

## Actions

```svelte
<div use:clickOutside={() => isOpen = false}>
<dialog use:focusTrap={{ enabled: isOpen }}>
<div use:portal={'body'}>
<div use:escapeKey={() => close()}>
```

## Stateful Component Philosophy (CRITICAL)

All jera components with persistent state follow the **singleton reactive class** pattern. This matches the Selify platform architecture where every feature area uses a reactive state class.

### Pattern

```javascript
// In the component's <script module>
export class FooController {
  items = $state.raw([]); // $state.raw for arrays/objects (no deep proxy)
  config = $state("default"); // $state for primitives
  // ...methods
}

let _instance = null;
export function getFooState(config) {
  if (!_instance) {
    _instance = new FooController(); /* apply config */
  }
  return _instance;
}
export function resetFooState() {
  _instance = null;
}
```

### Current Singletons

| Component | Getter            | Controller        |
| --------- | ----------------- | ----------------- |
| **Toast** | `getToastState()` | `ToastController` |
| **Theme** | `getTheme()`      | `ThemeState`      |

### Rules

1. **Singleton, not context** — callable from any `.js` file, reactive state class, or component
2. **`$state.raw()`** for arrays/objects — avoids deep proxy overhead on frequent updates
3. **`$state()`** for primitives only (strings, numbers, booleans)
4. **Convenience methods** — `toast.success(title, msg?)` not just `toast.show({...})`
5. **Reset function** — `resetXState()` for testing / cleanup
6. **No context, no shims** — jera has no `setContext`/`getContext` (0.11.0). A module singleton is only for one-per-app state (Toast, Theme). The missing-instance dev throw (`utils/requireInstance.js`) and the Accordion orphan guard read `import.meta.env?.DEV`, which only Vite (or a bundler that defines it) provides — without it they are **silent** and a missing instance just renders nothing. Tests set it via `tests/helpers/dev-env.js`
7. **SSR-safe** — the getter returns the cached instance only when `isBrowser()` (`src/utils/env.js`); on the server every call gets a fresh, never-cached instance, so one request's state never reaches the next

### Animation Rules

1. **Svelte transitions** (`fly`, `fade`, `slide`) — not CSS `@keyframes`. Svelte manages DOM lifecycle (keeps element for out-transition)
2. **Direction-aware** — `fly` params derived from component position (left/right/top/bottom)
3. **Entry + exit consistent** — same direction, exit is shorter duration
4. **`prefers-reduced-motion`** — `{duration: 0}` for all transitions, `setTimeout` fallback for timed dismiss
5. **rAF for continuous animation** (progress rings/bars) — not `setInterval`. Pauses in hidden tabs.
6. **Compositor-only properties** — animate `opacity`, `transform` only. Use `scaleX()` for bar progress.

### Rendering

1. **`popover="manual"`** for overlay components (Toast, Dropdown) — native top-layer, no z-index wars
2. **Inline SVG** for icons — no imported icon components in library code
3. **`color-mix()`** for variant tinting — `color-mix(in srgb, var(--color-base0B) 10%, var(--color-base00))`

## Rules for AI

1. Svelte 5 runes only - no legacy syntax
2. Single `$props()` call per component
3. Use `cv()` for variants
4. Semantic colors from Base16
5. Accessibility first (ARIA, keyboard)
6. Pure JavaScript (no TypeScript)
7. Singleton reactive class for stateful components (see above)
8. Follow the Design System section: tokens only, a line token with every size, 400 by default, action tones for buttons, one separator per container

## Component Lifecycle

Components progress through maturity stages tracked in `components.json` (v2 schema).

### Stage Definitions

| Stage        | Meaning                                     | Agent Behavior                                         |
| ------------ | ------------------------------------------- | ------------------------------------------------------ |
| `draft`      | Under development, API may change           | ASK USER before using in any consumer                  |
| `beta`       | Functional, not yet in production consumers | Use freely, add `<!-- beta: ComponentName -->` comment |
| `stable`     | Production-ready, used by consumers         | Use directly, no caveats                               |
| `deprecated` | Replaced, will be removed                   | NEVER use. Check `replacedBy` for the replacement      |

### When Editing a Component

1. Bump `revision` in `components.json`
2. Update `lastReviewed` to today's date
3. If props changed, update the `props` object in `components.json`
4. If breaking change, add entry to `breaking` array
5. Run `node scripts/audit.js` to verify no drift

### When Creating a Component

1. Add entry to `components.json` with `stage: "draft"`
2. Export from `src/index.js`
3. Run `node scripts/audit.js` to verify
4. Create docs page only after promoting to `beta`

### Doc Level Requirements

| Stage        | Min docLevel | Required Sections                                   |
| ------------ | ------------ | --------------------------------------------------- |
| `stable`     | `standard`   | Playground, header, variants, props, usage examples |
| `beta`       | `minimal`    | Playground, header, props                           |
| `draft`      | `none`       | No docs page required                               |
| `deprecated` | `none`       | Remove docs if exists                               |
