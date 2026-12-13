<!--
  @component ActionRow

  One frameless clickable row: a glyph, the words, an optional quiet hint and
  an arrow. It holds the one hover rule for a whole clickable surface that is
  not a Button, so no consumer writes a hover again:

  - one wash, `--color-base01` on the page and `--color-base02` on a base01
    card (`surface="card"`): the two values jera's ghost Button uses for hover
    and press. The ink does not change.
  - the arrow is drawn at rest in a quiet ink (`--action-row-arrow`, else
    base04); on hover or focus it takes `--action-row-arrow-hover` (else
    base0D) and steps 2px the way it points. The glyph is never recoloured.
  - the arrow says what the press does (one meaning per shape):
    `arrow="fill"` draws an up-left arrow (the row puts its text into the box
    above; the consumer keeps the chosen row marked, e.g. with `aria-current`
    or a class), `arrow="go"` (or `true`, the default) a right arrow (goes to
    another view or opens a panel), `arrow={false}` none (acts in place).
  - `chosen` (opt-in) keeps the row marked: the quiet wash and the arrow in
    its hover ink, for the fill row whose text is in the box.
  - focus is jera's one ring (`--focus-ring-shadow`, as Button, Link and
    Tabs draw it); transitions are 120ms on background-color,
    color and transform, none under reduced motion.

  With `href` it is an `<a>`, without one a `<button type="button">`. The
  words stay on one line, cut with an ellipsis, the full text in `title`
  (pass `title`, or the row uses `label` when given). `wrap` (opt-in) lets
  the words run onto more lines instead, for a short list of asks in a narrow
  column where a cut sentence says less than a taller row. `hang` hangs the
  inline padding outside, so the words sit on the parent's reading line.

  @example
  <ActionRow onclick={ask} hint="Write">
    {#snippet icon()}<PencilLine size={14} />{/snippet}
    See all 13 actions
  </ActionRow>
-->
<script>
  import Spinner from '../feedback/Spinner.svelte';

  /**
   * @type {{
   *   href?: string,
   *   icon?: import('svelte').Snippet,
   *   children: import('svelte').Snippet,
   *   hint?: string,
   *   arrow?: boolean | 'go' | 'fill',
   *   chosen?: boolean,
   *   size?: 'sm' | 'md',
   *   surface?: 'page' | 'card',
   *   hang?: boolean,
   *   wrap?: boolean,
   *   busy?: boolean,
   *   disabled?: boolean,
   *   class?: string,
   *   [key: string]: unknown
   * }}
   */
  let {
    href = undefined,
    icon = undefined,
    children,
    hint = undefined,
    arrow = true,
    chosen = false,
    size = 'md',
    surface = 'page',
    hang = false,
    wrap = false,
    busy = false,
    disabled = false,
    class: className = '',
    ...rest
  } = $props();

  const arrowKind = $derived(
    arrow === 'fill' ? 'fill'
    : arrow ? 'go'
    : null
  );
  const classes = $derived(
    `action-row action-row-${size} action-row-on-${surface}${hang ? ' action-row-hang' : ''}${wrap ? ' action-row-wrap' : ''}${icon || busy ? ' action-row-glyphed' : ''}${chosen ? ' action-row-chosen' : ''} ${className}`.trim()
  );
</script>

{#snippet inner()}
  {#if icon || busy}
    <span class="action-row-glyph" aria-hidden="true">
      {#if busy}<Spinner size="xs" />{:else}{@render icon?.()}{/if}
    </span>
  {/if}
  <span class="action-row-words">{@render children()}</span>
  {#if hint}<span class="action-row-hint">{hint}</span>{/if}
  {#if arrowKind}
    <svg
      class="action-row-arrow action-row-arrow-{arrowKind}"
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      {#if arrowKind === 'fill'}
        <path d="M7 17V7h10"></path>
        <path d="M17 17 7 7"></path>
      {:else}
        <line x1="5" y1="12" x2="19" y2="12"></line>
        <polyline points="12 5 19 12 12 19"></polyline>
      {/if}
    </svg>
  {/if}
{/snippet}

{#if href && !disabled}
  <a {href} class={classes} aria-busy={busy || undefined} {...rest}>{@render inner()}</a>
{:else}
  <button type="button" class={classes} {disabled} aria-busy={busy || undefined} {...rest}
    >{@render inner()}</button
  >
{/if}

<style>
  .action-row {
    --_pad: var(--space-3, 0.75rem);
    --_wash: var(--color-base01);
    --_press: var(--color-base02);
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto auto;
    align-items: center;
    column-gap: var(--space-3, 0.75rem);
    box-sizing: border-box;
    width: 100%;
    min-height: 2.25rem;
    margin: 0;
    padding: var(--space-1, 0.25rem) var(--_pad);
    border: none;
    border-radius: var(--radius-default, 4px);
    background: none;
    color: var(--color-base06);
    font: inherit;
    font-size: var(--text-sm, 0.875rem);
    line-height: var(--leading-snug, 1.375);
    text-align: start;
    text-decoration: none;
    cursor: pointer;
    transition: background-color 120ms ease;
  }

  .action-row-glyphed {
    grid-template-columns: 1rem minmax(0, 1fr) auto auto;
  }

  .action-row-sm {
    min-height: 2rem;
    font-size: var(--text-dense, 0.8125rem);
  }

  /* On a base01 card a base01 wash is invisible: the next step. */
  .action-row-on-card {
    --_wash: var(--color-base02);
    --_press: var(--color-base03);
  }

  .action-row-hang {
    width: calc(100% + 2 * var(--_pad));
    margin-inline: calc(-1 * var(--_pad));
  }

  @media (pointer: coarse) {
    .action-row,
    .action-row-sm {
      min-height: 2.75rem;
    }
  }

  .action-row:hover:not(:disabled) {
    background-color: var(--_wash);
  }

  .action-row:active:not(:disabled) {
    background-color: var(--_press);
  }

  .action-row:focus-visible {
    outline: none;
    box-shadow: var(--focus-ring-shadow);
  }

  .action-row:disabled {
    cursor: default;
    opacity: 0.5;
  }

  .action-row-glyph {
    display: inline-flex;
    color: var(--color-base04);
  }

  .action-row-words {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  /* Opt-in: the words wrap and the row grows from its minimum height. */
  .action-row-wrap .action-row-words {
    overflow: visible;
    text-overflow: clip;
    white-space: normal;
    overflow-wrap: anywhere;
  }

  .action-row-hint {
    font-size: var(--text-xs, 0.75rem);
    color: var(--action-row-arrow, var(--color-base04));
    white-space: nowrap;
  }

  .action-row-arrow {
    color: var(--action-row-arrow, var(--color-base04));
    transform: translateX(-2px);
    transition:
      color 120ms ease,
      transform 120ms ease;
  }

  .action-row-arrow-fill {
    transform: translate(2px, 2px);
  }

  /* The chosen fill row: its text is in the box. Quiet wash, arrow in its hover ink. */
  .action-row-chosen {
    background-color: var(--_wash);
  }

  .action-row:hover:not(:disabled) .action-row-arrow,
  .action-row:focus-visible .action-row-arrow,
  .action-row-chosen .action-row-arrow {
    color: var(--action-row-arrow-hover, var(--color-base0D));
    transform: none;
  }

  @media (prefers-reduced-motion: reduce) {
    .action-row,
    .action-row-arrow {
      transition: none;
    }
  }
</style>
