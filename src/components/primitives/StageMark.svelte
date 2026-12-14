<!--
  @component StageMark

  Where a thing stands on a short journey, drawn as one 16 px mark: a ring
  that fills as a pie, step by step, and a filled disc with a check at the
  end. It is the one drawing of a status (a shipment, an order): put the
  status words beside it, never a Badge, never colour alone.

  Tones, by who acts next (owner 2026-12-14; tokens `--status-*`):
  `needs` (the reader's step now: strong orange), `waiting` (someone else is
  acting, a supplier or a carrier: amber, never green, since green means
  done), `done` (the journey ended: the full mark, muted green), `default` (stopped or off: secondary grey). Colour the
  words beside it with the same token (`var(--status-waiting)`); colour is
  never the only cue. No animation.

  @example Beside its words (the usual case): the mark is decorative
  <span class="status"><StageMark step={1} tone="needs" decorative />Photos to review</span>

  @example Alone: the mark is an image with a name (also its hover text)
  <StageMark step={2} of={4} label="Accepted, step 2 of 4" />

  @example Beside its words, saying what the ring means: name it, no `decorative`
  <span class="status"><StageMark step={2} tone="waiting" label="Step 2 of 4: photos reviewed" />Waiting for the supplier</span>

  @example Waiting on the supplier
  <span class="status"><StageMark step={2} tone="waiting" decorative />Waiting for the supplier</span>

  @example Done
  <StageMark tone="done" decorative />
-->
<script>
  let {
    /** Steps reached, 0 to `of`. `of` or more draws the finished mark. */
    step = 0,
    /** Steps on the journey. */
    of = 4,
    /** 'default' | 'needs' | 'waiting' | 'done' */
    tone = 'default',
    /** The accessible name when the mark stands alone (role="img"); pass the status words. Falls back to "Step n of m" / "Done". */
    label = '',
    /** Beside its words: hidden from assistive tech (aria-hidden). */
    decorative = false,
    class: className = '',
    ...rest
  } = $props();

  /* The pie is a circle of radius r stroked twice as wide as r, so its dash
     length is the share of the circumference that is filled. */
  const TONES = new Set(['needs', 'waiting', 'done']);
  const PIE_R = 2.125;
  const CIRC = 2 * Math.PI * PIE_R;

  const total = $derived(Math.max(1, Math.round(Number(of) || 0)));
  const reached = $derived(Math.min(total, Math.max(0, Number(step) || 0)));
  const full = $derived(tone === 'done' || reached >= total);
  const dash = $derived(((reached / total) * CIRC).toFixed(3));
  const toneName = $derived(TONES.has(tone) ? tone : 'default');
</script>

<svg
  class="jera-stage-mark {className}"
  data-tone={toneName}
  viewBox="0 0 16 16"
  width="16"
  height="16"
  focusable="false"
  aria-hidden={decorative ? 'true' : undefined}
  role={decorative ? undefined : 'img'}
  aria-label={decorative ? undefined : label || (full ? 'Done' : `Step ${reached} of ${total}`)}
  {...rest}
>
  <!-- A named mark says its step on hover too: an svg ignores a title attribute. -->
  {#if !decorative && label}<title>{label}</title>{/if}
  {#if full}
    <circle cx="8" cy="8" r="7.25" fill="currentColor" />
    <path
      class="check"
      d="m4.9 8.3 2.1 2.1 4.1-4.4"
      fill="none"
      stroke-width="1.6"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
  {:else}
    <circle cx="8" cy="8" r="6.5" fill="none" stroke="currentColor" stroke-width="1.5" />
    {#if reached > 0}
      <circle
        cx="8"
        cy="8"
        r={PIE_R}
        fill="none"
        stroke="currentColor"
        stroke-width="4.25"
        stroke-dasharray="{dash} 100"
        transform="rotate(-90 8 8)"
      />
    {/if}
  {/if}
</svg>

<style>
  .jera-stage-mark {
    display: inline-block;
    flex: none;
    width: 1rem;
    height: 1rem;
    vertical-align: -0.1875rem;
    color: var(--stage-mark-color, var(--status-off, var(--color-base04)));
  }

  .jera-stage-mark[data-tone='needs'] {
    color: var(--stage-mark-needs-color, var(--status-needs, var(--color-base09)));
  }

  .jera-stage-mark[data-tone='waiting'] {
    color: var(--stage-mark-waiting-color, var(--status-waiting, var(--color-base0A)));
  }

  .jera-stage-mark[data-tone='done'] {
    color: var(--stage-mark-done-color, var(--status-done, var(--color-base04)));
  }

  .check {
    stroke: var(--color-base00);
  }
</style>
