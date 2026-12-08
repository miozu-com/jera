<!-- file-size: justified -- one tag in three element shapes (removable chip, button, span) sharing one variant/tone/shape/size style sheet; the CSS is the long part. -->
<!--
  @component Badge

  Status tag with semantic color variants, optional indicator dot, and icon support.

  @example Basic
  <Badge>Default</Badge>
  <Badge variant="success">Active</Badge>
  <Badge variant="error" size="sm">3 failed</Badge>

  @example With label shorthand
  <Badge variant="warning" label="Pending" />

  @example With indicator dot
  <Badge variant="success" indicator>Connected</Badge>

  @example With inline icon
  <Badge variant="primary">
    <CheckIcon size={12} /> Verified
  </Badge>

  @example Solid, over media
  <Badge variant="success" tone="solid">Shopify</Badge>
  <Badge tone="solid">+2</Badge>

  @example Outline pill — a read-only fact in a row of facts (filters, criteria)
  <Badge tone="outline" shape="pill" size="sm">$15–$200</Badge>
  @example Label — a status or level in a settings row (4px, toned text)
  <Badge tone="label" variant="success" size="sm">Customer-facing</Badge>
  <Badge tone="label" variant="warning" size="sm">Owner only</Badge>

  @example Ink (opt-in, outline tone) — the fact that leads (strong) or a guess (muted)
  <Badge tone="outline" shape="pill" size="sm" ink="strong">suede</Badge>
  <Badge tone="outline" shape="pill" size="sm" ink="muted">~18 L ?</Badge>

  @example Plain status (opt-in) — a dot and a word, no box (list rows); ring = not running
  <Badge tone="plain" size="sm" variant="success" indicator>Active</Badge>
  <Badge tone="plain" size="sm" indicator="ring">Inactive</Badge>

  @example Removable chip — the body opens, the × removes (two buttons, never nested)
  <Badge tone="outline" shape="pill" size="sm" onclick={open} onremove={clear} removeLabel="Remove $20–$60">$20–$60</Badge>
-->
<script>
  let {
    children,
    label = '',
    variant = 'default',
    size = 'md',
    tone = 'tinted',
    shape = 'default',
    /** Outline ink (opt-in): 'strong' — base06 text, the fact that leads; 'muted' — `--badge-muted-color` (else base04), a guess. */
    ink = null,
    indicator = false,
    class: className = '',
    onclick,
    onremove,
    removeLabel = 'Remove',
    ...rest
  } = $props();

  const isInteractive = $derived(!!onclick);
  const base = $derived(
    `jera-badge jera-badge-${variant} jera-badge-${size} jera-badge-tone-${tone}${shape === 'pill' ? ' jera-badge-shape-pill' : ''}${ink ? ` jera-badge-ink-${ink}` : ''}`
  );
</script>

{#snippet body()}
  {#if indicator}
    <span class="badge-indicator{indicator === 'ring' ? ' badge-indicator-ring' : ''}"></span>
  {/if}
  {#if children}
    {@render children()}
  {:else if label}
    {label}
  {/if}
{/snippet}

{#if onremove}
  <!-- Removable: a span holding the body (a button when `onclick`) and the ×. -->
  <span class="{base} jera-badge-removable {className}" {...rest}>
    {#if onclick}
      <button type="button" class="badge-body" {onclick}>{@render body()}</button>
    {:else}
      <span class="badge-body">{@render body()}</span>
    {/if}
    <button type="button" class="badge-remove" aria-label={removeLabel} title={removeLabel} onclick={onremove}>
      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>
    </button>
  </span>
{:else if isInteractive}
  <button
    type="button"
    class="jera-badge jera-badge-{variant} jera-badge-{size} jera-badge-tone-{tone}{shape === 'pill' ? ' jera-badge-shape-pill' : ''}{ink ? ` jera-badge-ink-${ink}` : ''} {className}"
    {onclick}
    {...rest}
  >
    {#if indicator}
      <span class="badge-indicator{indicator === 'ring' ? ' badge-indicator-ring' : ''}"></span>
    {/if}
    {#if children}
      {@render children()}
    {:else if label}
      {label}
    {/if}
  </button>
{:else}
  <span
    class="jera-badge jera-badge-{variant} jera-badge-{size} jera-badge-tone-{tone}{shape === 'pill' ? ' jera-badge-shape-pill' : ''}{ink ? ` jera-badge-ink-${ink}` : ''} {className}"
    {...rest}
  >
    {#if indicator}
      <span class="badge-indicator{indicator === 'ring' ? ' badge-indicator-ring' : ''}"></span>
    {/if}
    {#if children}
      {@render children()}
    {:else if label}
      {label}
    {/if}
  </span>
{/if}

<style>
  /* Removable: the badge keeps its look; its two parts are bare buttons. */
  .jera-badge-removable {
    gap: 0.125rem;
    padding-inline-end: 0.125rem;
  }

  .badge-body,
  .badge-remove {
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
    min-width: 0;
    padding: 0;
    font: inherit;
    color: inherit;
    background: none;
    border: none;
    cursor: pointer;
  }

  .badge-body {
    overflow: hidden;
    text-overflow: ellipsis;
  }

  span.badge-body {
    cursor: default;
  }

  .badge-remove {
    flex: none;
    justify-content: center;
    width: 1rem;
    height: 1rem;
    border-radius: var(--radius-full, 999px);
    color: var(--color-base04);
  }

  /* A removable sm badge stays as tall as a plain sm badge. */
  .jera-badge-sm .badge-remove {
    width: 0.875rem;
    height: 0.875rem;
  }

  .badge-remove:hover {
    color: var(--color-base06);
    background: color-mix(in srgb, var(--color-base04) 15%, transparent);
  }

  .badge-body:focus-visible,
  .badge-remove:focus-visible {
    outline: 2px solid var(--color-base0D);
    outline-offset: 1px;
    border-radius: var(--radius-sm);
  }

  .jera-badge {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.25rem;
    font-weight: var(--font-weight-medium);
    border-radius: var(--radius-sm);
    border: var(--border-width-thin) solid;
    white-space: nowrap;
    line-height: 1;
    transition: background var(--duration-fast) ease, border-color var(--duration-fast) ease;
  }

  /* Sizes */
  /* The smallest size stays on the type scale: 11px (--text-2xs), never the
     10px literal it was — the smallest text on a page is a caption, not
     below one (settings styleguide; QA 2026-10-06, agent status chips). */
  .jera-badge-xs {
    padding: 0.0625rem 0.375rem;
    font-size: var(--text-2xs, 0.6875rem);
  }

  .jera-badge-sm {
    padding: 0.125rem 0.5rem;
    font-size: var(--text-xs);
  }

  .jera-badge-md {
    padding: 0.25rem 0.5rem;
    font-size: var(--text-xs);
  }

  .jera-badge-lg {
    padding: 0.375rem 0.75rem;
    font-size: var(--text-sm);
  }

  /* Variants — 10% bg, 30% border */
  .jera-badge-default {
    --badge-tone: var(--color-base04);
    background: color-mix(in srgb, var(--color-base04) 10%, transparent);
    color: var(--color-base04);
    border-color: color-mix(in srgb, var(--color-base04) 30%, transparent);
  }

  .jera-badge-primary {
    --badge-tone: var(--color-base0D);
    background: color-mix(in srgb, var(--color-base0D) 10%, transparent);
    color: var(--color-base0D);
    border-color: color-mix(in srgb, var(--color-base0D) 30%, transparent);
  }

  .jera-badge-secondary {
    --badge-tone: var(--color-base0C);
    background: color-mix(in srgb, var(--color-base0C) 10%, transparent);
    color: var(--color-base0C);
    border-color: color-mix(in srgb, var(--color-base0C) 30%, transparent);
  }

  .jera-badge-success {
    --badge-tone: var(--color-base0B);
    background: color-mix(in srgb, var(--color-base0B) 10%, transparent);
    color: color-mix(in oklab, var(--color-base0B) 80%, var(--color-base05));
    border-color: color-mix(in srgb, var(--color-base0B) 30%, transparent);
  }

  /* Warning is orange base09 everywhere (owner 2026-12-09: Alert, Toast and
     Badge agree; yellow stays for highlights). */
  .jera-badge-warning {
    --badge-tone: var(--color-base09);
    background: color-mix(in srgb, var(--color-base09) 10%, transparent);
    color: color-mix(in oklab, var(--color-base09) 80%, var(--color-base05));
    border-color: color-mix(in srgb, var(--color-base09) 30%, transparent);
  }

  .jera-badge-error {
    --badge-tone: var(--color-base08);
    background: color-mix(in srgb, var(--color-base08) 10%, transparent);
    color: color-mix(in oklab, var(--color-base08) 80%, var(--color-base05));
    border-color: color-mix(in srgb, var(--color-base08) 30%, transparent);
  }

  /* Info is cyan base0C, as in Alert and Toast (owner 2026-12-09); indigo
     base0D stays the primary/link colour. */
  .jera-badge-info {
    --badge-tone: var(--color-base0C);
    background: color-mix(in srgb, var(--color-base0C) 10%, transparent);
    color: color-mix(in oklab, var(--color-base0C) 80%, var(--color-base05));
    border-color: color-mix(in srgb, var(--color-base0C) 30%, transparent);
  }

  .jera-badge-accent {
    --badge-tone: var(--color-base0E);
    background: color-mix(in srgb, var(--color-base0E) 10%, transparent);
    color: var(--color-base0E);
    border-color: color-mix(in srgb, var(--color-base0E) 30%, transparent);
  }

  /* Tone. Appended after the variants so `tinted` — still the default — keeps
     rendering byte-identical for existing consumers. `solid` is the
     over-media tone: on a photo the 10% tint is the photo, so the fill is the
     full accent instead and the text is the app background (the house rule,
     same pairing as FilterChip's count pill). Base07 would be wrong here — it
     is the *darkest* gray in the light theme and lands at 1.7–3.9:1 on the
     cool accents there. The 1px shadow separates the pill from a busy image;
     it rides the tone so no consumer has to re-add it. */
  .jera-badge-tone-solid {
    box-shadow: 0 1px 2px rgb(0 0 0 / 0.35);
  }

  /* Neutral solid = scrim pill: the app background at 80%, primary text, a
     half-strength border and a blur behind, for source + neutral states. */
  .jera-badge-tone-solid.jera-badge-default,
  .jera-badge-tone-solid.jera-badge-secondary {
    background: color-mix(in srgb, var(--color-base00) 80%, transparent);
    color: var(--color-base05);
    border-color: color-mix(in srgb, var(--color-base03) 50%, transparent);
    backdrop-filter: blur(4px);
  }

  .jera-badge-tone-solid.jera-badge-primary,
  .jera-badge-tone-solid.jera-badge-info {
    background: var(--color-base0C);
    color: var(--color-base00);
    border-color: var(--color-base0C);
  }

  .jera-badge-tone-solid.jera-badge-success {
    background: var(--color-base0B);
    color: var(--color-base00);
    border-color: var(--color-base0B);
  }

  .jera-badge-tone-solid.jera-badge-warning {
    background: var(--color-base09);
    color: var(--color-base00);
    border-color: var(--color-base09);
  }

  .jera-badge-tone-solid.jera-badge-error {
    background: var(--color-base08);
    color: var(--color-base00);
    border-color: var(--color-base08);
  }

  .jera-badge-tone-solid.jera-badge-accent {
    background: var(--color-base0E);
    color: var(--color-base00);
    border-color: var(--color-base0E);
  }

  /* Light theme, green only (warning is orange since 2026-12-09: base00 text
     on it measured 4.4:1, darker text 3.5:1). Originally yellow and green: those two accents sit mid-lightness
     (L 0.62 / 0.55), where app-background text measures 3.6:1 / 4.4:1 — the
     darkest gray measures 5.7:1 / 4.7:1. Verified in Chrome 2026-09-30 against
     the rendered pixels of every variant; red/orange/cyan/indigo/violet all
     clear 4.5:1 with the app background. Same pattern as LeftBarItem's
     light-mode override. */
  :global([data-theme='miozu-light']) .jera-badge-tone-solid.jera-badge-success {
    color: var(--color-base07);
  }

  /* Label: a level or status in a settings row (the agent window's access
     levels, the knowledge page's audiences and surfaces). The house control
     radius (4px, never a pill), a 1px border at the tone's 30%, a fill at 8%
     over the app background, and text mixed 70% tone + 30% base07 so gold and
     red stay legible on the light theme's cream. Appended after the variants,
     so it overrides their 10% tint in one place via `--badge-tone`. */
  .jera-badge-tone-label {
    border-radius: var(--radius-default);
    background: color-mix(in srgb, var(--badge-tone) 8%, var(--color-base00));
    border-color: color-mix(in srgb, var(--badge-tone) 30%, transparent);
    color: color-mix(in srgb, var(--badge-tone) 70%, var(--color-base07));
  }

  /* Outline: a neutral fact, not a status. No fill, a quiet border, body-
     colour text — readable at a glance where the tinted grey reads as
     disabled (owner, 2026-10-07: "I don't like gray colored badge"). A
     coloured variant keeps its tone on the text only. */
  .jera-badge-tone-outline {
    background: transparent;
    border-color: var(--color-base02);
    color: var(--color-base05);
  }

  .jera-badge-tone-outline:not(.jera-badge-default) {
    color: color-mix(in srgb, var(--badge-tone) 75%, var(--color-base05));
  }

  /* Ink (opt-in, outline): the fact a row leads with reads strongest; a guess
     keeps its weight and recedes by colour alone (one lever). */
  .jera-badge-tone-outline.jera-badge-ink-strong {
    color: var(--color-base06);
  }

  .jera-badge-tone-outline.jera-badge-ink-muted {
    color: var(--badge-muted-color, var(--color-base04));
  }

  /* Plain: a status as a dot and a word, no box (list rows). */
  .jera-badge-tone-plain {
    padding: 0;
    gap: 0.375rem;
    border: 0;
    background: transparent;
    color: var(--color-base06);
  }

  .jera-badge-tone-plain .badge-indicator {
    width: 8px;
    height: 8px;
    color: var(--badge-tone);
  }

  /* Pill: opt-in round ends for a row of facts or filters. The house radius
     stays the default for statuses and labels. */
  .jera-badge-shape-pill {
    border-radius: var(--radius-full);
  }

  .jera-badge-shape-pill.jera-badge-xs {
    padding-inline: 0.5rem;
  }

  .jera-badge-shape-pill.jera-badge-sm {
    padding-inline: 0.625rem;
  }

  /* Indicator dot */
  .badge-indicator {
    display: inline-block;
    flex-shrink: 0;
    border-radius: var(--radius-full);
    background: currentColor;
  }

  .jera-badge-xs .badge-indicator {
    width: 5px;
    height: 5px;
  }

  .jera-badge-sm .badge-indicator {
    width: 6px;
    height: 6px;
  }

  .jera-badge-md .badge-indicator {
    width: 7px;
    height: 7px;
  }

  .jera-badge-lg .badge-indicator {
    width: 8px;
    height: 8px;
  }

  /* Ring: not running. The shape is the second cue beside the colour. */
  .badge-indicator-ring {
    box-sizing: border-box;
    background: transparent;
    border: calc(var(--border-width-thin) * 2) solid currentColor;
  }

  /* Interactive (button) */
  button.jera-badge {
    cursor: pointer;
    /* `font-family` alone, never the `font` shorthand: the shorthand reset
       font-size/line-height to the inherited 16px and — at a higher
       specificity than the size classes — silently cancelled
       `jera-badge-xs`/`-sm` on every clickable badge (found live 2026-09-30:
       the header's status badges rendered 16px/28px tall while the
       non-interactive Draft chip, a <span>, honoured its `sm` class at
       12px). The UA button font is still replaced; the size classes win. */
    font-family: inherit;
  }

  button.jera-badge:hover:not(:disabled) {
    opacity: 0.85;
  }

  button.jera-badge:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  button.jera-badge:focus-visible {
    outline: none;
    box-shadow: var(--focus-ring-shadow);
  }
</style>
