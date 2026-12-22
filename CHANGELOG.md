# Changelog

All notable changes to `@miozu/jera` are documented here.

Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).
This project is pre-1.0: breaking changes bump the **minor** version.

## [Unreleased]

### Changed: Modal, ConfirmDialog and Sheet backdrops no longer blur (2026-12-22)

The backdrop is a 60% wash of the page colour. The 3px blur is gone, so the
page behind stays readable while the dialog is open.

### Added: status tones and StageMark `waiting` (2026-12-14, StageMark rev 2)

Tokens `--status-needs|waiting|done|off` (colors.css, STATUS TONES): a status
is coloured by who acts next. `needs` orange (the reader's step), `waiting`
calm teal (a supplier or a carrier acts; not the link blue, not a verdict),
`done` muted green, `off` secondary grey. Each is a text role (4.5:1 on gray-1
to gray-5 in both themes, `tokenContrast.test.js`), so the words beside the
mark take the same token. StageMark gains `tone="waiting"`; `done` is now
muted green (was grey), `default` reads `--status-off`.

### Added: CopyField `extra` and `mono` (2026-12-14, rev 6)

Opt-in, multiline only: `extra` draws other texts sent with the main one (the
address a message carries) as the same raised read-only block above it, and
their Copy buttons join the one action row at the right, before the main Copy
and Share (`Copy link · Copy message · Share`). No button inside a block.
`mono` sets a block in the mono face.

### Fixed: CopyField multiline fold (2026-12-14, rev 5)

A folded block no longer shows half of the next line in its bottom padding:
the line clamp sits on the text (`.copy-body`) inside the padded block.

### Added: CopyField multiline and share (2026-12-14)

Opt-in on `CopyField` (rev 3 and 4, nothing existing moves): `multiline` shows
the whole text in a raised read-only block (folds past `lines` with Show all)
with Copy at its right; `share` adds a Share button after Copy (the browser's
share sheet where there is one, else a menu with WhatsApp, Email and Copy),
disabled until the text is known; `shareUrl`, `shareTitle`, `sharedLabel` and
`onshare(how)`. The live region announces Shared, Opened WhatsApp or Opened
Email after a share.

### Added: read-page type tokens and four parts (2026-12-13)

Tokens (nothing existing moves): `--line-2xs` to `--line-2xl` (one line
height per text size, as a length), `--line-prose` 1.6, `--tracking-title`
-0.01em; `--gap-bind|row|block|group|section` (4, 8, 12, 20, 32 px over
`--space-*`), `--page-inset` 24, `--page-measure` 60rem, `--measure-form`
40rem, `--measure-prose` 65ch, `--row-height-dense` 2rem, `--row-height` 3rem,
`--fact-label` 9rem.

New at beta: `SectionHeader` (section title, quiet count or note, actions,
figures), `FactList` (a `dl` of labelled facts; no value, no row),
`StageMark` (the 16 px status mark, decorative or `role="img"`), `CopyField`
(read-only ButtonInput that copies, says Copied for 2 s and announces it;
takes a promise or a function so a fetched value is written inside the click
through `ClipboardItem`).

Opt-in on existing parts: `AccordionItem size="row"` (with `flush`: a 48 px
settings row, chevron first, the summary at body size beside the title);
`PageHeader` snippets `status` and `menu` for the compact detail head, and
`flush`.

### Added: Sheet `modal={false}`

`Sheet` takes `modal` (default `true`: markup and behaviour unchanged).
`modal={false}` opens the dialog with `show()` instead of `showModal()`: no
`::backdrop`, no dim or blur, and the page beside the panel stays usable
(scroll, click, read). Escape closes it while focus is inside it (a `show()`
dialog gets no `cancel`, so the sheet reads the key; an open auto popover or a
dialog opened from the sheet keeps its own Escape); an outside press does not
close it and `closeOnBackdrop` has no meaning. Focus moves into it on open and
back to the opener on close, as the modal path does. The opener is the element
focused when the sheet opens: Safari focuses no link or button on a click, so a
trigger focuses itself before it opens the sheet (the modal path's native focus
return needs the same). A press on the panel's text keeps focus inside (the
panel is `tabindex="-1"` when modeless). Out of the top layer, it stacks above
the page at `--z-modal`, the full-screen layer lets pointer input through, and
only the panel takes it. A change of `modal` while
open (a breakpoint crossed) reopens it in the new mode with focus kept and no
`onclose`.

### Added — Combobox multiple mode

`Combobox` takes `multiple`: picks accumulate in the bindable `values` and show
as chips inside the field's one bordered frame (`role="group"`, labelled
`chipLabel`); the field clears after each pick and the list stays open, the
listbox is `aria-multiselectable` and picked rows carry the check. Picking a
chip's option again removes it; Backspace in an empty field removes the last
chip. `max` refuses further picks (`onrefuse('max')`) and makes the field
readonly; `allowCustom` + `oncustom(text) → entry|false` adds typed text when
there is no option to pick. `getLabel` names the default chip (label + Remove
button); a `chip(entry, remove)` snippet replaces it. New events `onadd`,
`onremove`, `oncustom`, `onrefuse`; `onpick` still fires per pick and vetoes
with `false`. Key decisions in `combobox.rules.js` (`multipleKey`,
`hasEntry`). Single mode is unchanged.

### Fixed — Combobox Enter on a stale list

Enter while typed text is still in the debounce or `loading` no longer picks the
older list's first option (typing "gold" + Enter picked the default list's
"silver"): it adds the text with `allowCustom`, else does nothing (`block`).
`comboboxKey` and `multipleKey` take `stale`; the component passes it.

## [0.11.0] - 2026-10-21

### BREAKING — no Svelte context

jera no longer calls `setContext`, `getContext`, `hasContext` or
`createContext` anywhere. State lives in reactive classes (`.svelte.js`,
`$state` fields, methods as the only writers). A parent hands its instance to
the children you place through a **snippet argument**
(`{#snippet children(x)}`), and each child takes it as an explicit **prop**.
There are no fallbacks: a child that needs an instance and does not get one
throws a clear error in dev (`import.meta.env.DEV`) and renders nothing in
production.

- **LeftBar family.** New `LeftBarState` class (`collapsed`, `hoverPopover`,
  `toggle()`, `expand()`, `collapse()`, `persist()`, `restore()`,
  `showPopover()`, `hidePopover()`, `keepPopoverOpen()`, `destroy()`),
  exported from `LeftBar.svelte` and the root barrel. LeftBar passes it to
  every snippet: `header(bar)`, `navigation(bar)`, `footer(bar)`,
  `children(bar)`. `LeftBarItem`, `LeftBarSection`, `LeftBarGroup`,
  `LeftBarToggle` and `LeftBarPopover` take the required `bar` prop. LeftBar
  takes an optional `bar` (it builds one from `initialCollapsed ?? collapsed`,
  `persistKey`, `cookieKey` when absent); `bind:collapsed`, `initialCollapsed`
  SSR seeding and localStorage/cookie persistence are unchanged. LeftBar
  renders the collapsed hover flyout from `popoverMap` itself. When you pass
  your own `bar`, it is the source of truth: LeftBar writes `collapsed` into
  it only if you also pass `collapsed`/`bind:collapsed`, does not call
  `bar.restore()` on mount (call it yourself), ignores LeftBar's
  `initialCollapsed`/`persistKey`/`cookieKey` (give them to `LeftBarState`),
  and reads the instance once (key the LeftBar to swap it). **One
  `LeftBarState` per LeftBar**: the state carries that bar's collapsed value,
  flyout and timers, so do not share one instance between two bars. With
  `initialCollapsed`, only the first parent -> bar sync is skipped (the SSR
  seed wins the first paint over a stale bound value); later parent writes to
  `collapsed` reach the bar.
  `LeftBarToggle` is now `type="button"` with an `aria-label` and forwards
  `...rest`; a consumer `onclick` runs first and the toggle still happens
  unless it calls `event.preventDefault()`. `LeftBarSection` forwards
  `...rest`.
- **RadioGroup / Radio.** New `RadioGroupState` (`value`, `name`, `disabled`,
  `variant`, `isChecked(v)`, `change(v)`), exported from `RadioGroup.svelte`
  and the root barrel. `children` is a snippet with one argument; `Radio`
  takes the required `group` prop. `bind:value`, `onchange`, native
  `input[name]` grouping and keyboard behaviour are unchanged; ids come from
  `$props.id()` (server and client match). **Rendered ids change**: they were
  `Math.random()` based (not hydration-safe) and are now deterministic
  (`radio-s1`, `radio-s2`, … on the server); tests or selectors that matched
  the old ids must use the label or `name`/`value` instead.
- **Accordion / AccordionItem.** New `AccordionState` (`expanded`,
  `multiple`, `isExpanded`, `toggle`, `open`, `close`), exported from
  `Accordion.svelte` and the barrels. `children` is a snippet with one
  argument; `AccordionItem` takes the `accordion` prop. Without it an item is
  a standalone section with its own `bind:expanded` (as before outside an
  Accordion); an item left without it **inside** an Accordion throws in dev
  after mount (client only: server rendering does not detect it, and in
  production such an item silently renders as a solo section). A solo item
  nested inside another item's body is a deliberate inner disclosure and is
  not flagged. The guard is a one-time DOM scan with two blind spots: an
  item mounted **after** the Accordion (async or lazily imported content) is
  never checked, and an item **portaled** out of the Accordion's subtree
  (top layer, `document.body`) is invisible to it. Both render as silent solo
  sections, so grep for `AccordionItem` without `{accordion}` when migrating.
  Accordion forwards `...rest`. ids/ARIA wiring unchanged.
- **Toast.** `createToastContext()` and `getToastContext()` are removed. Use
  `getToastState(config?)`: one shared instance in the browser; on the server
  a fresh, never-cached instance per call (no state leaks between requests).
  Config passed on the server is not kept.
- **NavigationContainer and blocks** (deprecated family). No navigation or
  Sidebar context: NavigationContainer takes a new `collapsed` prop and passes
  `navigationState` and `collapsed` to every block (and to a block's own
  `component`) as props. `NavigationCustomBlock` passes `navigationState` and
  `isCollapsed` to its component (no `sidebar` object). `NAVIGATION_CONTEXT_KEY`
  is removed.
- **WorkspaceMenu** takes a `collapsed` prop (was read from the Sidebar
  context); the unused `in-sidebar` class is gone.
- **DropdownContainer**: no API change (dropped an unused `getContext`
  import); pass `isCollapsed={bar.collapsed}` inside a LeftBar header.

### Rollout

The **merge** is the breaking event, not the npm publish. Consumers that link
jera from source (`"@miozu/jera": "link:../jera"`: dash, admin, miozu.com)
build against 0.11 the moment this lands on jera `main`, with no version pin
to protect them: every un-migrated `Radio`, `AccordionItem` or LeftBar child
throws in dev and renders nothing in production at once. Either migrate the
consumers in the same change (land their branches with the jera merge), or
pin them to `@miozu/jera@0.10.x` from npm until they are migrated.

The dev throws (and the Accordion orphan guard) read `import.meta.env.DEV`,
which Vite provides. Without it (a bundler or runtime that does not define
`import.meta.env`) they are silent: a missing instance just renders nothing.

### Removed — Sidebar family archived

`Sidebar`, `SidebarItem`, `SidebarGroup`, `SidebarSection`, `SidebarToggle`,
`SidebarPopover`, `SidebarSearch`, `SidebarAccountGroup`, `SidebarAccountItem`
and `SidebarGroupSwitcher` (marked "replaced by LeftBar" since April) moved to
`_archive/` with their git history and are no longer exported or published.
`createSidebarState` / `SIDEBAR_CONTEXT_KEY` (`utils/sidebar.svelte.js`, no
users) are archived with them. Use the LeftBar family.
`SidebarNavigationItem` was still rendered by `NavigationSection`, so it moved
to `components/navigation/blocks/NavigationItem.svelte` (context removed).

### Fixed

- `utils/navigation.svelte.js` no longer imports `$app/environment`, so
  NavigationState works outside SvelteKit (and under `node --test`).

### Migration

Apply per family. Every child that used to find its parent through context now
gets the instance from the parent's snippet argument.

**LeftBar**

```svelte
<!-- before (0.10) -->
<LeftBar bind:collapsed initialCollapsed={data.sidebarCollapsed} persistKey="sidebarCollapsed" {popoverMap}>
  {#snippet header()}<UserDropdown isCollapsed={collapsed} />{/snippet}
  {#snippet navigation()}
    <LeftBarSection title="Misc"><LeftBarItem href="/a/" label="Atlas" /></LeftBarSection>
  {/snippet}
  {#snippet footer()}<LeftBarToggle />{/snippet}
</LeftBar>

<!-- after (0.11) -->
<LeftBar bind:collapsed initialCollapsed={data.sidebarCollapsed} persistKey="sidebarCollapsed" {popoverMap}>
  {#snippet header(bar)}<UserDropdown isCollapsed={bar.collapsed} />{/snippet}
  {#snippet navigation(bar)}
    <LeftBarSection {bar} title="Misc"><LeftBarItem {bar} href="/a/" label="Atlas" /></LeftBarSection>
  {/snippet}
  {#snippet footer(bar)}<LeftBarToggle {bar} />{/snippet}
</LeftBar>
```

A component of your own that rendered LeftBar children and read
`getContext('leftbar')` must take `bar` as a prop and pass it on:

```svelte
<!-- before -->
<script>const leftbar = getContext('leftbar');</script>
<LeftBarItem href="/x/" label="X" />
<!-- after -->
<script>let { bar } = $props();</script>
<LeftBarItem {bar} href="/x/" label="X" />
<!-- caller: {#snippet navigation(bar)}<MyRows {bar} />{/snippet} -->
```

**RadioGroup**

```svelte
<!-- before -->
<RadioGroup bind:value={plan} name="plan">
  <Radio value="monthly" label="Monthly" />
  <Radio value="yearly" label="Yearly" />
</RadioGroup>
<!-- after -->
<RadioGroup bind:value={plan} name="plan">
  {#snippet children(group)}
    <Radio {group} value="monthly" label="Monthly" />
    <Radio {group} value="yearly" label="Yearly" />
  {/snippet}
</RadioGroup>
```

**Accordion** (standalone `AccordionItem` with no `Accordion` needs no change)

```svelte
<!-- before -->
<Accordion bind:expanded multiple>
  <AccordionItem id="a" title="A">…</AccordionItem>
</Accordion>
<!-- after -->
<Accordion bind:expanded multiple>
  {#snippet children(accordion)}
    <AccordionItem {accordion} id="a" title="A">…</AccordionItem>
  {/snippet}
</Accordion>
```

**Toast**

```js
// before
import { createToastContext, getToastContext } from "@miozu/jera";
const toast = createToastContext(); // or getToastContext()
// after
import { getToastState } from "@miozu/jera/components/feedback/Toast";
const toast = getToastState();
```

**Sidebar → LeftBar** (archived family)

| 0.10                   | 0.11                                                     |
| ---------------------- | -------------------------------------------------------- |
| `Sidebar`              | `LeftBar`                                                |
| `SidebarSection`       | `LeftBarSection {bar}`                                   |
| `SidebarItem`          | `LeftBarItem {bar}`                                      |
| `SidebarGroup`         | `LeftBarGroup {bar}`                                     |
| `SidebarToggle`        | `LeftBarToggle {bar}`                                    |
| `SidebarPopover`       | rendered by LeftBar from `popoverMap`                    |
| `createSidebarState()` | `new LeftBarState({ collapsed, persistKey, cookieKey })` |

**NavigationContainer / WorkspaceMenu / DropdownContainer** (inside a LeftBar)

```svelte
<!-- before -->
<Sidebar>
  {#snippet header()}<WorkspaceMenu … />{/snippet}
  <NavigationContainer navigationState={s} blocks={b} />
</Sidebar>
<!-- after -->
<LeftBar>
  {#snippet header(bar)}<WorkspaceMenu collapsed={bar.collapsed} … />{/snippet}
  {#snippet navigation(bar)}
    <NavigationContainer navigationState={s} collapsed={bar.collapsed} blocks={b} />
  {/snippet}
</LeftBar>
<!-- DropdownContainer: isCollapsed={bar.collapsed} -->
```

### Added

- `requireInstance()` (the dev-throw / prod-nothing guard the children use)
  and `isBrowser()` in `@miozu/jera/utils`.
- **LeftBarItem** sub-route icons and attention rows (r9): a `subroutes[]`
  entry takes optional `icon` (a component, drawn at 16px in base04),
  `badge` (a count in the row's colour), `variant` (`warning` | `danger` |
  `success`, the item variants' colours on text, icon and count) and
  `divider` (a thin border-token rule above it). Entries without them render
  as before. **LeftBarPopover** (r3) items take the same fields, so the
  collapsed bar's hover flyout matches.

- **LeftBarItem** split row (r8): `expandable` with `href` renders the name as
  an `<a>` (leading/icon, label, badge; `aria-current="page"` when `active`)
  and a sibling chevron `<button aria-expanded aria-controls>` that folds the
  subroutes and never navigates — middle-click, prefetch and screen readers
  keep working on the name. New `toggleLabel` names the chevron (default
  `Show {label} pages`); the lit subroute carries `aria-current="page"`.
  `expandable` without `href` keeps the single-button shape. Not breaking.
- **DropdownSub** (beta, `@miozu/jera/components/overlays/DropdownSub`): a
  cascading submenu inside a Dropdown ("Views ▸", "Sort ▸"). The item is a
  `menuitem` with `aria-haspopup="menu"` / `aria-expanded`; the nested
  `role="menu"` is named by it. ArrowRight, Enter or Space opens and focuses
  the first item; ArrowLeft or Escape closes back to the item. Hover opens
  after `openDelay` (150ms); leaving starts a `closeDelay` grace (300ms) that a
  pointer reaching the submenu cancels, and a transparent bridge spans the gap.
  Flips left near the viewport edge and shifts up near the bottom. Timers are
  cleared on unmount.
- **DropdownItem** `checked` / `checkType` (r5): `checked` true or false makes
  the item a `menuitemradio` (or `menuitemcheckbox`) with `aria-checked` and a
  fixed leading check-mark slot. Items without `checked` render as before.
- **Dropdown** (r10): ArrowUp/ArrowDown move within the menu that holds focus
  (the panel or a submenu, never across levels), Home/End jump to the ends, and
  radio/checkbox item roles take part in navigation and first-item focus.

- **Combobox** (beta, `@miozu/jera/components/forms/Combobox`): a search field
  with a listbox of results the consumer fetches (`onquery`, debounced; empty
  text fires at once) and passes back as `items`. WAI-ARIA APG list-autocomplete
  combobox: focus stays in the input, `aria-activedescendant` tracks the active
  option, ArrowDown opens (`onopen`) and moves, Enter picks (`onpick`; return
  `false` to keep the list open and browse into a branch), Escape closes and
  keeps the text before SearchInput's own Escape clears it, Tab away and a
  press outside close (`ondismiss`), a polite live region reads the result
  count. Snippets `item(item, active)`, `empty`, `header`. Rows are 44px on
  coarse pointers. Key and debounce decisions live in `combobox.rules.js`.
- **ToolPanel** (beta, `@miozu/jera/components/overlays/ToolPanel`): a toolbar
  button that opens a non-modal form panel (filters, columns, refine). Native
  `popover="auto"` (top layer, light dismiss, Escape, focus return), CSS anchor
  positioning with a JS fallback, fixed width, scrolling body, pinned
  `footer(close)`, `count` pill, a custom `trigger(attrs)` face, or a bottom
  `Sheet` on phones. The icon-only face names itself with the count ("Filters,
  3 active"); a panel with no control takes focus itself.
- **HoverCard** (beta, `@miozu/jera/components/overlays/HoverCard`): one
  explanatory card for a whole container (a data table), wired by event
  delegation, drawn in the top layer, with open/next/close delays. Opens on
  keyboard focus of headers (`:focus-visible` only), closes on scrolls that
  move the target, consumes Escape. `body` must be non-interactive.
- **ChoiceGrid** (beta, `@miozu/jera/components/forms/ChoiceGrid`): square
  tiles picked as a multi (checkbox group) or single (radio group) choice,
  2-D roving arrows, `min`/`max`, `onselect` veto, optional add tile.
- **ChoiceList** (beta, `@miozu/jera/components/forms/ChoiceList`): a titled
  card of rows, ticked (multi) or carrying actions only (none), on the same
  selection model (`choice.rules.js`) as ChoiceGrid.
- Tests can render components: `tests/helpers/svelte-server.js` compiles
  `.svelte` / `.svelte.js` on import for `svelte/server` (no new dependency).

### Changed

- **LeftBarItem** (r9): the split row (`expandable` + `href`) is a segmented
  pair — the name link and the chevron button are both full row height and
  share the row's outer radius, with a `--border-width-thin` / base02
  separator between them; hover, active and focus ring are per segment (the
  chevron is no longer an inset 24px button with margins). Item and sub-row
  radius is `--radius-default` (was a literal 0.375rem). Sub-rows are flex
  rows (icon, label, count). Not breaking for props; the split row's look
  changes in dash.

## [0.10.0] - 2026-08-23

First release since `0.8.9` (published 2026-02-09). `0.9.0` was bumped in the
repo on 2026-03-07 but never published to npm, so everything that landed under
that version is included below.

### Fixed — accessibility

- **Dropdown: Escape now closes the menu and returns focus to the trigger.**
  The component imported the `clickOutside` and `escapeKey` actions but never
  applied either, so an open menu could not be dismissed from the keyboard —
  an ARIA APG menu-button violation. Escape is handled on the open menu's own
  subtree rather than on `document`, so a Dropdown that opens a Modal from a
  menu item no longer risks swallowing that Modal's Escape.
- **Dropdown: the menu container is focusable** (`tabindex="-1"`) and is used as
  the focus fallback when a menu has no enabled items, so keyboard dismissal
  works even for an empty menu. This also clears the `a11y_interactive_supports_focus`
  compiler warning on `role="menu"`.
- **Dropdown: `aria-haspopup` / `aria-expanded` moved to the real focusable
  trigger** instead of the wrapper `<div>`, so screen readers announce menu
  state on the actual control (WCAG 4.1.2).
- **ConfirmDialog: unique element ids per instance** — multiple dialogs on one
  page previously collided.
- **Sheet: the drag handle is keyboard-operable** (`role="button"`, Enter/Space
  to close) and releases pointer capture on drag end.
- **Theme: `init()` no longer crashes** with an `UNINITIALIZED` Symbol error on
  the first call.

### Added

- **Sheet** — bottom-sheet overlay built on native `<dialog>` (top layer) with
  drag-to-dismiss. Stage: beta.
- **CardRadioGroup** — card-style radio group with title + description per
  option; clearer than a `Select` for 2–6 high-stakes choices.
- **ChecklistCard** — sequential onboarding checklist that auto-hides when all
  steps complete.
- **NavBar**, **DashCard**, **DistributionBar**, **BottomPanel**,
  **ImageDropzone**, **ButtonInput**, **OptionCard**, **TagInput**.
- **DatePicker** (draft) — see _Known issues_ below.
- **Component lifecycle system** — `components.json` schema v2 (stage,
  revision, lastReviewed, breaking, docLevel) plus `scripts/audit.js` for
  schema/drift/docs/staleness checks.
- **`./meta` export** with enriched component descriptions for AI consumers.
- **SearchInput**: bindable `inputEl` reference for programmatic focus.
- **LeftBar**: SSR-safe collapsed-state persistence.

### Changed

- **Toast is now a singleton reactive class** — `getToastState()` replaces the
  context API, with dual progress display (ring or bar), pause-on-hover, Svelte
  transitions and top-layer `popover` rendering. `createToastContext()` is kept
  as a deprecated wrapper that delegates to the singleton.
- **Dropdown rewritten** to render portaled at body level with CSS Anchor
  Positioning (and a JS fallback), viewport auto-flip, ARIA and arrow-key
  navigation. Consumers overriding `:global(.dropdown-content)` positioning
  should drop those overrides.
- **ConfirmDialog rewritten** on native `<dialog>`; **Modal** gained
  close-on-Escape and a `fill` mode that pins dialog height.
- **DatePicker migrated to the Temporal API** via `@js-temporal/polyfill`.
- **Design-token consistency passes** across every component: borders, focus
  rings, shadows, transitions, border-radius and z-index all read from tokens;
  Badge and Avatar are pure CSS on base16 tokens.
- **Tabs**: added the `segment` variant and a tinted sliding indicator.
- **Deep-path imports are the documented default**; dead barrel re-exports and
  legacy `svelte:self` usage removed for Svelte 5 compatibility.
- **Avatar**: skips generated-avatar URL fetches and renders initials locally.
- Peer `svelte` development target bumped to 5.56.3.

### Removed

- **StatusBadge** — use `Badge` with a semantic variant.
- **Drawer**, **Stepper**, **ValidatedInput**, **MultiUrlInput** — unused, no
  consumers.
- WebKit scrollbar hacks and dead barrel exports.

### Known issues

- `@js-temporal/polyfill` is still listed under runtime `dependencies`, which
  breaks the library's zero-runtime-dependency claim for npm and GitHub
  installs. It is imported only by `DatePicker.svelte` (stage: draft, no
  consumers), but the barrel `src/index.js` re-exports DatePicker and
  `Toast.svelte` imports from that barrel, so the ~214 KB polyfill is pulled
  into a consumer's dev module graph even when DatePicker is never used.
  Planned fix: move it to an optional `peerDependency`, matching how `shiki`
  is already handled for the syntax-highlighting components.

## [0.8.9] - 2026-02-09

Last version published to npm before this release.
