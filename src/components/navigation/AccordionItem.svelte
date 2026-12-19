<!-- file-size: justified -- one disclosure component; the template and its tone/size CSS variants are one concern -->
<!--
  @component AccordionItem

  Collapsible content section. Works in two modes:

  **Group** — pass the `accordion` prop (the AccordionState from Accordion's
  `children(accordion)` snippet); the group decides which items are open.
  **Solo** — no `accordion` prop: manages its own state via bind:expanded.

  @example Group (inside Accordion)
  <Accordion>
    {#snippet children(accordion)}
      <AccordionItem {accordion} title="Section 1">Content</AccordionItem>
      <AccordionItem {accordion} title="Section 2" badge="5">Content</AccordionItem>
    {/snippet}
  </Accordion>

  @example Solo (standalone)
  <AccordionItem title="Settings" bind:expanded={open}>
    Content here
  </AccordionItem>

  @example Custom indicator icon
  <AccordionItem title="Details">
    {#snippet indicator(open)}<Plus size={14} class={open ? 'rotate-45' : ''} />{/snippet}
    Content here
  </AccordionItem>

  @example With leading/trailing snippets
  <AccordionItem title="Infrastructure">
    {#snippet leading()}<Activity size={14} />{/snippet}
    {#snippet trailing()}<Badge variant="success">OK</Badge>{/snippet}
    Content here
  </AccordionItem>

  @example Quiet secondary disclosure (opt-in)
  <AccordionItem title="Edit attributes" size="sm" tone="quiet">…</AccordionItem>

  @example Meta line (opt-in) — a reply's folded lookups
  <AccordionItem title="Thought 4 s · 3 lookups" size="sm" tone="meta" flush>…</AccordionItem>

  @example Flush (opt-in) — the trigger and body keep the parent's left reading line, no fill
  <AccordionItem title="Filters · 3 set" size="sm" tone="quiet" flush>…</AccordionItem>

  @example Large (opt-in) — a step row in a numbered path, 48px trigger, body-size title
  <AccordionItem {accordion} title="Find products worth buying" size="lg" flush>…</AccordionItem>

  @example Summary (opt-in): a meta line under the title inside the trigger, the trigger's description and not its name
  <AccordionItem {accordion} title="Products" size="lg" flush>
    {#snippet summary(open)}<b>2</b> products · <b>20</b> units{/snippet}
    …
  </AccordionItem>

  @example Row (opt-in, with flush): a closed settings row that says what is set. A 48px row with
  a top and bottom line, the chevron first, the title as a row title (14/20 500) and the summary at
  body size beside it (wrapping under it in a narrow item)
  <AccordionItem title="Settings" size="row" flush>
    {#snippet summary()}Any photos, at least one · page in Spanish · automation off{/snippet}
    …
  </AccordionItem>

  @example Meta (interactive content right of the title, outside the trigger button) + small
  <AccordionItem title="Competition" size="sm">
    {#snippet meta()}<Badge onremove={clear}>≤ 20 sellers</Badge>{/snippet}
    Content here
  </AccordionItem>
-->
<script>
  import { slide } from 'svelte/transition';
  import { cubicOut } from 'svelte/easing';

  let {
    /** AccordionState from Accordion's `children(accordion)` snippet; omit for a solo item. */
    accordion = null,
    id,
    title = '',
    expanded: expandedProp = $bindable(false),
    disabled = false,
    badge = null,
    ontoggle = null,
    leading,
    trailing,
    indicator,
    meta,
    /** Snippet `(open: boolean)`: a meta line under the title, inside the trigger (opt-in). */
    summary,
    size = 'md',
    /** 'default' | 'quiet' | 'meta' — quiet: a secondary disclosure, dense 500-weight base05 title, 12px chevron; meta: a 12px/400 meta line (`--accordion-meta-color`, else base04) that reads as a note, not a heading (opt-in). */
    tone = 'default',
    /** Flush (opt-in): no inline padding and no fill on trigger and body — the item keeps its container's left edge. */
    flush = false,
    children,
    class: className = '',
    ...rest
  } = $props();

  const uid = $props.id();
  const itemId = $derived(id || `acc-${uid}`);
  const inGroup = $derived(!!accordion);

  const isOpen = $derived(inGroup ? accordion.isExpanded(itemId) : expandedProp);
  const onRail = $derived(inGroup && accordion.rail);

  function handleClick() {
    if (disabled) return;
    const wasOpen = isOpen;
    if (inGroup) {
      accordion.toggle(itemId);
    } else {
      expandedProp = !expandedProp;
    }
    ontoggle?.(!wasOpen);
  }
</script>

{#snippet trigger()}
  <button
    type="button"
    id="trigger-{itemId}"
    class="accordion-trigger"
    class:accordion-trigger-open={isOpen}
    class:accordion-trigger-summary={!!summary}
    aria-expanded={isOpen}
    aria-controls="content-{itemId}"
    aria-describedby={summary ? `summary-${itemId}` : undefined}
    {disabled}
    onclick={handleClick}
  >
    {#if leading}{@render leading()}{/if}
    {#if summary}
      <!-- The summary is the trigger's description, not part of its name: hidden from the name, referenced by aria-describedby. -->
      <span class="accordion-heading">
        <span class="accordion-title-line">
          <span class="accordion-title">{title}</span>
          {#if badge != null}
            <span class="accordion-badge">{badge}</span>
          {/if}
          {#if trailing}{@render trailing()}{/if}
        </span>
        <span class="accordion-summary" id="summary-{itemId}" aria-hidden="true">{@render summary(isOpen)}</span>
      </span>
    {:else}
      <span class="accordion-title">{title}</span>
      {#if badge != null}
        <span class="accordion-badge">{badge}</span>
      {/if}
      {#if trailing}{@render trailing()}{/if}
    {/if}
    <span class="accordion-indicator" class:accordion-indicator-open={isOpen}>
      {#if indicator}
        {@render indicator(isOpen)}
      {:else}
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <polyline points="6 9 12 15 18 9"></polyline>
        </svg>
      {/if}
    </span>
  </button>
{/snippet}

<div
  class="accordion-item {className}"
  class:accordion-item-solo={!inGroup}
  class:accordion-item-disabled={disabled}
  class:accordion-item-sm={size === 'sm'}
  class:accordion-item-lg={size === 'lg'}
  class:accordion-item-row={size === 'row'}
  class:accordion-item-quiet={tone === 'quiet' || tone === 'meta'}
  class:accordion-item-meta={tone === 'meta'}
  class:accordion-item-flush={flush}
  class:accordion-item-rail={onRail}
  class:accordion-item-open={onRail && isOpen}
  {...rest}
>
  {#if meta}
    <div class="accordion-header">
      {@render trigger()}
      <div class="accordion-meta">{@render meta()}</div>
    </div>
  {:else}
    {@render trigger()}
  {/if}

  {#if isOpen}
    <div
      id="content-{itemId}"
      class="accordion-content"
      role="region"
      aria-labelledby="trigger-{itemId}"
      transition:slide={{ duration: 200, easing: cubicOut }}
    >
      <div class="accordion-body">
        {@render children?.()}
      </div>
    </div>
  {/if}
</div>

<style>
  /* Header with meta: the trigger and the meta side by side; meta is never inside the button. */
  .accordion-header {
    display: flex;
    align-items: center;
    gap: var(--space-4, 0.5rem);
    min-width: 0;
  }

  .accordion-header > .accordion-trigger {
    flex: 1 1 auto;
    min-width: 0;
    width: auto;
  }

  .accordion-meta {
    display: flex;
    flex: 0 1 auto;
    align-items: center;
    gap: var(--space-2, 0.25rem);
    min-width: 0;
    overflow: hidden;
  }

  /* Small: a 32px transparent row, chevron first, no fill, no clipping (tooltips may overhang). */
  .accordion-item-sm,
  .accordion-item-sm.accordion-item-solo {
    overflow: visible;
    background: transparent;
    border-bottom: none;
  }

  .accordion-item-sm .accordion-trigger {
    height: 2rem;
    padding: 0;
    gap: var(--space-2, 0.25rem);
    background: transparent;
    font-size: var(--text-sm);
  }

  .accordion-item-sm .accordion-trigger:hover:not(:disabled),
  .accordion-item-sm .accordion-trigger-open {
    background: transparent;
  }

  /* The disclosure chevron (ChevronDown) first: down while closed, turned
     up when open, never pointing right, which is the drill-in shape
     (ui-design-system Arrows, X18 2026-12-19). */
  .accordion-item-sm .accordion-indicator {
    order: -1;
    transform: none;
  }

  .accordion-item-sm .accordion-trigger:hover:not(:disabled) .accordion-indicator {
    transform: none;
  }

  .accordion-item-sm .accordion-indicator-open,
  .accordion-item-sm .accordion-trigger:hover:not(:disabled) .accordion-indicator-open {
    transform: rotate(180deg);
  }

  .accordion-item-sm > .accordion-content {
    background: transparent;
    border-bottom: none;
  }

  .accordion-item-sm .accordion-body {
    padding: var(--space-2, 0.25rem) 0 0;
    font-size: inherit;
    color: inherit;
    line-height: inherit;
  }

  /* Large (opt-in): a step row — 48px trigger, body-size title. */
  .accordion-item-lg .accordion-trigger {
    height: 3rem;
    gap: var(--space-5, 0.625rem);
    font-size: var(--text-sm);
  }

  /*
    Row (opt-in, meant with flush): a settings row on a read page, R6 of the
    sourcing workboard spec. 48px (--row-height), a line above and one
    closing a run of rows (stacked rows share one line), the chevron first
    (down while closed, up when open), the title a row title (14/20, 500,
    base06), the summary at body size (14/20, base04) on the same line,
    cut with an ellipsis; under 35rem of the item's own width it wraps
    under the title, aligned with it. The item is its own size container.
  */
  .accordion-item-row {
    container-type: inline-size;
    /* Inline-size containment takes no width from content: fill the parent
       (the parent must be block or stretch layout). */
    width: 100%;
    min-width: 0;
  }

  .accordion-item-row .accordion-trigger,
  .accordion-item-row .accordion-trigger-summary {
    height: auto;
    min-height: var(--row-height, 3rem);
    padding-block: var(--space-2, 0.25rem);
    gap: var(--gap-row, 0.5rem);
    font-size: var(--text-sm);
    line-height: var(--line-sm, 1.25rem);
    font-weight: var(--font-weight-medium);
    color: var(--color-base06);
    border-top: var(--border-width-thin, 1px) solid var(--color-base02);
  }

  /* One line between stacked rows: each row draws its top line, and the
     last row of a run closes it below (under its body when open). Three
     classes so it wins over flush and :last-child. */
  .accordion-item.accordion-item-row:not(:has(+ .accordion-item-row)) {
    border-bottom: var(--border-width-thin, 1px) solid var(--color-base02);
  }

  /* The disclosure chevron (ChevronDown) first: down while closed, turned
     up when open, never pointing right, which is the drill-in shape
     (ui-design-system Arrows, X18 2026-12-19). */
  .accordion-item-row .accordion-indicator {
    order: -1;
    color: var(--color-base04);
    transform: none;
  }

  .accordion-item-row .accordion-trigger:hover:not(:disabled) .accordion-indicator {
    color: var(--color-base06);
    transform: none;
  }

  .accordion-item-row .accordion-indicator-open,
  .accordion-item-row .accordion-trigger:hover:not(:disabled) .accordion-indicator-open {
    transform: rotate(180deg);
  }

  .accordion-item-row .accordion-heading {
    flex-direction: row;
    align-items: baseline;
    gap: var(--gap-row, 0.5rem);
  }

  .accordion-item-row .accordion-title-line {
    flex: none;
    max-width: 100%;
  }

  .accordion-item-row .accordion-summary {
    flex: 1 1 auto;
    min-width: 0;
    margin-left: var(--gap-row, 0.5rem);
    font-size: var(--text-sm);
    line-height: var(--line-sm, 1.25rem);
  }

  @container (max-width: 35rem) {
    .accordion-item-row .accordion-heading {
      flex-wrap: wrap;
      row-gap: 0;
    }

    .accordion-item-row .accordion-summary {
      flex-basis: 100%;
      margin-left: 0;
      white-space: normal;
    }

    .accordion-item-row .accordion-trigger,
    .accordion-item-row .accordion-trigger-summary {
      padding-block: var(--gap-row, 0.5rem);
    }
  }

  /* Three classes: wins over the flush body's padding, declared later. */
  .accordion-item-row .accordion-content .accordion-body {
    padding: var(--gap-block, 0.75rem) 0 0;
    font-size: var(--text-sm);
    line-height: var(--line-sm, 1.25rem);
  }

  /* Quiet tone (opt-in): a secondary disclosure that never outweighs a card title. */
  .accordion-item-quiet .accordion-trigger {
    height: auto;
    padding: var(--space-1) 0;
    font-size: var(--text-dense, var(--text-xs));
    font-weight: var(--font-weight-medium);
    color: var(--color-base05);
  }

  /* Meta tone (opt-in): the fold is a note line — 12px, regular, meta colour. */
  .accordion-item-meta .accordion-trigger,
  .accordion-item-meta .accordion-trigger:hover:not(:disabled) {
    font-size: var(--text-xs);
    font-weight: var(--font-weight-normal);
    color: var(--accordion-meta-color, var(--color-base04));
  }

  .accordion-item-meta .accordion-trigger:hover:not(:disabled) .accordion-title {
    color: var(--color-base06);
  }

  .accordion-item-meta .accordion-indicator {
    color: inherit;
  }

  /* Touch: the dense tones still meet the 32px tap floor. */
  @media (pointer: coarse) {
    .accordion-item-quiet .accordion-trigger,
    .accordion-item-meta .accordion-trigger {
      min-height: 2rem;
    }
  }

  .accordion-item-quiet .accordion-indicator :global(svg) {
    width: 12px;
    height: 12px;
  }

  /* Flush (opt-in): the container's reading line, no fill, no inline inset. */
  .accordion-item-flush,
  .accordion-item-flush.accordion-item-solo,
  .accordion-item-flush > .accordion-content {
    background: transparent;
    border-bottom: none;
    border-radius: 0;
    overflow: visible;
  }

  .accordion-item-flush .accordion-trigger,
  .accordion-item-flush .accordion-trigger:hover:not(:disabled),
  .accordion-item-flush .accordion-trigger-open {
    padding-inline: 0;
    background: transparent;
  }

  .accordion-item-flush .accordion-body {
    padding: var(--space-2, 0.25rem) 0 0;
  }

  /* Item container */
  .accordion-item {
    border-bottom: 1px solid var(--color-base02);
  }

  .accordion-item:last-child {
    border-bottom: none;
  }

  .accordion-item-solo {
    border-radius: var(--radius-default);
    overflow: hidden;
    background: color-mix(in srgb, var(--color-base01) 60%, transparent);
    border-bottom: none;
  }

  .accordion-item-disabled {
    opacity: 0.5;
    pointer-events: none;
  }

  /* Trigger / header */
  .accordion-trigger {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    width: 100%;
    height: 2.75rem;
    padding: 0 1rem;
    background: color-mix(in srgb, var(--color-base00) 50%, transparent);
    border: none;
    font-family: inherit;
    font-size: var(--text-xs);
    font-weight: var(--font-weight-semibold);
    color: var(--color-base06);
    cursor: pointer;
    text-align: left;
    transition: background var(--duration-fast) ease;
  }

  .accordion-trigger:hover:not(:disabled) {
    background: color-mix(in srgb, var(--color-base00) 80%, transparent);
  }

  .accordion-trigger-open {
    background: color-mix(in srgb, var(--color-base00) 90%, transparent);
  }

  /* Drawn inside the trigger: a ring outside it is clipped by any overflow:hidden parent (the default Accordion clips). */
  .accordion-trigger:focus-visible {
    outline: var(--focus-ring);
    outline-offset: calc(-1 * var(--focus-ring-width));
    box-shadow: none;
  }

  /* Title */
  .accordion-title {
    flex: 1;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  /*
    Summary (opt-in): a two-line trigger, the title line (title, badge, trailing)
    over one meta line. After the base trigger and the size rules so it wins on
    the same specificity; the sm and lg rules repeat height: auto because
    `.accordion-item-sm .accordion-trigger` fixes 2rem with no padding and
    `.accordion-item-lg .accordion-trigger` fixes 3rem: a fixed height stops
    the two lines from growing (larger text overflows it).
  */
  .accordion-trigger-summary {
    height: auto;
    min-height: 2.75rem;
    padding-block: var(--space-4);
  }

  .accordion-item-sm .accordion-trigger-summary {
    height: auto;
    min-height: 2rem;
    padding-block: var(--space-2);
  }

  .accordion-item-lg .accordion-trigger-summary {
    height: auto;
    min-height: 3.5rem;
    padding-block: var(--space-5);
    font-size: var(--text-base);
  }

  .accordion-heading {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: var(--space-1);
    min-width: 0;
  }

  .accordion-title-line {
    display: flex;
    align-items: center;
    gap: var(--space-4);
    min-width: 0;
  }

  .accordion-title-line .accordion-title {
    flex: 0 1 auto;
  }

  .accordion-summary {
    overflow: hidden;
    font-size: var(--text-xs);
    font-weight: var(--font-weight-normal);
    line-height: 1.35;
    color: var(--accordion-summary-color, var(--color-base04));
    white-space: nowrap;
    text-overflow: ellipsis;
    font-variant-numeric: tabular-nums;
  }

  /* Badge */
  .accordion-badge {
    flex-shrink: 0;
    padding: 0.0625rem 0.375rem;
    font-size: var(--text-2xs);
    font-weight: var(--font-weight-semibold);
    color: var(--color-base04);
    background: color-mix(in srgb, var(--color-base04) 10%, transparent);
    border-radius: var(--radius-default);
  }

  /* Indicator (chevron wrapper) */
  .accordion-indicator {
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    color: var(--color-base05);
    transition: transform var(--duration-base) ease;
  }

  .accordion-trigger:hover:not(:disabled) .accordion-indicator {
    color: var(--color-base06);
    transform: scale(1.125);
  }

  .accordion-indicator-open {
    transform: rotate(180deg);
  }

  .accordion-trigger:hover:not(:disabled) .accordion-indicator-open {
    transform: rotate(180deg) scale(1.125);
  }

  /* Content */
  .accordion-content {
    background: var(--color-base01);
    border-bottom: 1px solid var(--color-base02);
  }

  .accordion-item:last-child .accordion-content {
    border-bottom: none;
  }

  .accordion-body {
    padding: 1rem;
    font-size: var(--text-sm);
    color: var(--color-base05);
    line-height: 1.6;
  }

  /*
    Rail (Accordion rail, opt-in): one static line from this trigger's centre
    (less the inset) to the next trigger's centre (less the inset), so it never
    crosses a leading badge. Three pieces, none needing a known trigger height:
    the lower half of this trigger, the open body, and the upper half of the
    next trigger. --_rail-spill bridges the item's (and open body's) 1px
    bottom divider; flush and sm items have none.
  */
  .accordion-item-rail {
    --_rail-spill: var(--border-width-thin, 1px);
  }

  .accordion-item-rail.accordion-item-flush,
  .accordion-item-rail.accordion-item-sm {
    --_rail-spill: 0px;
  }

  /* The previous sibling is another instance, so it is matched with :global (this component's own class). */
  /* Child combinators only: an accordion nested in an open body draws no rail of its own unless asked. */
  .accordion-item-rail > .accordion-trigger,
  .accordion-item-rail > .accordion-header > .accordion-trigger,
  .accordion-item-rail:not(:last-child) > .accordion-content {
    position: relative;
  }

  .accordion-item-rail:not(:last-child) > .accordion-trigger::after,
  .accordion-item-rail:not(:last-child) > .accordion-header > .accordion-trigger::after,
  :global(.accordion-item-rail) + .accordion-item-rail > .accordion-trigger::before,
  :global(.accordion-item-rail) + .accordion-item-rail > .accordion-header > .accordion-trigger::before,
  .accordion-item-rail:not(:last-child) > .accordion-content::before {
    content: '';
    position: absolute;
    left: var(--accordion-rail-x, 0.75rem);
    width: var(--border-width-thin, 1px);
    background: var(--accordion-rail-color, var(--color-base02));
    pointer-events: none;
  }

  .accordion-item-rail:not(:last-child) > .accordion-trigger::after,
  .accordion-item-rail:not(:last-child) > .accordion-header > .accordion-trigger::after {
    top: calc(50% + var(--accordion-rail-inset, 0.875rem));
    bottom: calc(-1 * var(--_rail-spill));
  }

  .accordion-item-rail:not(:last-child).accordion-item-open > .accordion-trigger::after,
  .accordion-item-rail:not(:last-child).accordion-item-open > .accordion-header > .accordion-trigger::after {
    bottom: 0;
  }

  :global(.accordion-item-rail) + .accordion-item-rail > .accordion-trigger::before,
  :global(.accordion-item-rail) + .accordion-item-rail > .accordion-header > .accordion-trigger::before {
    top: 0;
    bottom: calc(50% + var(--accordion-rail-inset, 0.875rem));
  }

  .accordion-item-rail:not(:last-child) > .accordion-content::before {
    top: 0;
    bottom: calc(-2 * var(--_rail-spill));
  }
</style>
