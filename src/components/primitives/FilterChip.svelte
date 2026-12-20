<!--
  @component FilterChip

  A toggleable chip for filtering content.
  Supports icons, counts, and multiple selection modes.

  @example Basic filter chip
  <FilterChip
    label="Active"
    active={filters.active}
    onclick={() => toggleFilter('active')}
  />

  @example With icon and count
  <FilterChip
    label="Critical"
    active={showCritical}
    count={criticalCount}
    variant="error"
  >
    {#snippet icon()}
      <AlertIcon size={14} />
    {/snippet}
  </FilterChip>

  @example Compact pill (opt-in): a question chip on a dense card
  <FilterChip size="sm" shape="pill" label="Real size?" title="What are its real dimensions?" />

  @example Dashed (opt-in): an unanswered gap, not a fact
  <FilterChip size="sm" shape="pill" dashed label="Real size?" />

  @example Neutral (opt-in): a job chip, chosen as ink on a light grey fill, never blue
  <FilterChip shape="pill" variant="neutral" label="Suppliers" active={open === 'suppliers'} />

  @example Steady (opt-in): the label reserves its chosen (500) width, so a row of centred chips never moves on a press
  <FilterChip shape="pill" variant="neutral" steady label="Suppliers" active={open === 'suppliers'} />

  @example Quiet count (opt-in): the count as a plain tabular figure in secondary ink, no fill, in both states
  <FilterChip shape="pill" variant="neutral" steady countTone="quiet" label="Working with" count={4} active />

  @example Group of filters
  <div class="filter-group">
    {#each filters as filter}
      <FilterChip
        label={filter.label}
        active={activeFilters.includes(filter.id)}
        onclick={() => toggleFilter(filter.id)}
      />
    {/each}
  </div>
-->
<script>
  import { cn } from '../../utils/cn.svelte.js';

  let {
    label = '',
    active = false,
    count = null,
    variant = 'default',
    disabled = false,
    /** 'md' (default) | 'sm' — dense-row chip, --text-dense, 24px tall (opt-in). */
    size = 'md',
    /** 'default' (radius-lg) | 'pill' — fully rounded (opt-in). */
    shape = 'default',
    /** Dashed border while inactive — an empty slot to fill (opt-in). */
    dashed = false,
    /** Reserve the chosen (500) label width so pressing never changes the width (opt-in). */
    steady = false,
    /** 'default' (filled count pill) | 'quiet' — the count as a plain base04 figure, no fill, in both states (opt-in). */
    countTone = 'default',
    class: className = '',
    icon,
    onclick,
    ...rest
  } = $props();
</script>

<button
  type="button"
  {...rest}
  class={cn('filter-chip', `filter-chip-${variant}`, className)}
  class:filter-chip-sm={size === 'sm'}
  class:filter-chip-pill={shape === 'pill'}
  class:filter-chip-dashed={dashed}
  class:filter-chip-steady={steady}
  class:filter-chip-count-quiet={countTone === 'quiet'}
  class:active
  class:disabled
  {disabled}
  {onclick}
  aria-pressed={active}
>
  {#if icon}
    <span class="chip-icon">
      {@render icon()}
    </span>
  {/if}
  <span class="chip-label" data-text={steady ? label : undefined}>{label}</span>
  {#if count !== null}
    <span class="chip-count">{count}</span>
  {/if}
</button>

<style>
  .filter-chip {
    display: inline-flex;
    align-items: center;
    gap: var(--space-4);
    padding: var(--space-2) var(--space-6);
    font-size: var(--text-sm);
    /* A chip is an option, not an action: 400 at rest, 500 when selected
       (typography audit 2026-12-13). */
    font-weight: var(--font-weight-normal);
    background: transparent;
    border: var(--border-width-default) solid var(--color-base02);
    border-radius: var(--radius-lg);
    color: var(--color-base04);
    cursor: pointer;
    transition: var(--transition-colors);
  }

  .filter-chip-sm {
    gap: var(--space-2);
    min-height: 1.5rem;
    padding: 0 var(--space-3);
    font-size: var(--text-dense, var(--text-xs));
  }

  .filter-chip-dashed:not(.active) {
    border-style: dashed;
  }

  .filter-chip-pill {
    border-radius: var(--radius-full, 999px);
  }

  .filter-chip:hover:not(.disabled):not(.active) {
    border-color: var(--color-base03);
    color: var(--color-base05);
    background: var(--color-base01);
  }

  .filter-chip:focus-visible {
    outline: none;
    box-shadow: var(--focus-ring-shadow);
  }

  .filter-chip.disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  /* Active states by variant: each variant sets a fill accent (tint and
     border) and a text ink. The ink is a text role, never the raw accent:
     raw light yellow is 3.6:1 and raw green 4.3:1 on white (review
     2026-12-13). The count pill fills with the ink, so its page-colour
     number clears 4.5:1 too. */
  .filter-chip-default.active { --chip-accent: var(--color-base0D); --chip-ink: var(--action-link); }
  .filter-chip-error.active   { --chip-accent: var(--color-base08); --chip-ink: var(--action-danger); }
  .filter-chip-warning.active { --chip-accent: var(--color-base0A); --chip-ink: var(--tone-fair-text); }
  .filter-chip-success.active { --chip-accent: var(--color-base0B); --chip-ink: var(--action-go); }
  .filter-chip-info.active    { --chip-accent: var(--color-base0C); --chip-ink: color-mix(in oklab, var(--color-base0C) 80%, var(--color-base05)); }
  .filter-chip-accent.active  { --chip-accent: var(--color-base0E); --chip-ink: color-mix(in oklab, var(--color-base0E) 80%, var(--color-base05)); }

  .filter-chip-neutral.active { --chip-accent: var(--color-base04); --chip-ink: var(--color-base06); }

  .filter-chip.active {
    background: color-mix(in srgb, var(--chip-accent) 10%, transparent);
    border-color: color-mix(in srgb, var(--chip-accent) 40%, transparent);
    color: var(--chip-ink, var(--chip-accent));
    font-weight: var(--font-weight-medium);
  }

  /* Neutral (opt-in, 2026-12-13): a chip is an option, not a link, so the
     chosen one is ink on a light grey fill and keeps the row's hairline;
     blue stays for links, selection focus and the focus ring. */
  .filter-chip-neutral.active {
    border-color: var(--color-base02);
  }

  .chip-icon {
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .chip-label {
    line-height: 1;
  }

  /* Steady (opt-in, 2026-12-13): an invisible copy of the label at 500 sits
     under it at zero height, so the chip is always as wide as its chosen
     state and a press never moves its neighbours. */
  /* Both layers centred: the visible 400 text sits in the middle of the 500
     width it reserves, so a press does not shift it sideways (rev 15). */
  .filter-chip-steady .chip-label {
    display: inline-flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
  }

  .filter-chip-steady .chip-label::after {
    content: attr(data-text);
    height: 0;
    visibility: hidden;
    overflow: hidden;
    font-weight: var(--font-weight-medium);
  }

  .chip-count {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 1.25rem;
    height: 1.25rem;
    padding: 0 var(--space-2);
    font-size: var(--text-xs);
    font-weight: var(--font-weight-normal);
    font-variant-numeric: tabular-nums;
    background: var(--color-base02);
    color: var(--color-base05);
    border-radius: var(--radius-default);
    transition: var(--transition-colors);
  }

  /* Inverted count pill: solid accent fill, page-background text.
     NOTE: never use `background: currentColor` here — currentColor resolves
     against this element's own `color`, so fill and text collapse to one value. */
  .filter-chip.active .chip-count {
    background: var(--chip-ink, var(--chip-accent));
    color: var(--color-base00);
  }

  /* Quiet count (opt-in, rev 16): a plain tabular figure in secondary ink
     beside the label, no pill and no fill, chosen or not, so no count ever
     sits on a filled square (sourcing suppliers redesign 2026-12-20). */
  .filter-chip-count-quiet .chip-count,
  .filter-chip-count-quiet.active .chip-count {
    min-width: 0;
    height: auto;
    padding: 0;
    font-size: inherit;
    line-height: var(--line-sm);
    background: none;
    color: var(--color-base04);
    border-radius: 0;
  }
</style>
