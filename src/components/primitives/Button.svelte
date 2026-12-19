<!-- file-size: justified -- one button: twelve fill/colour variants (primary
     through accent, solid, tint, plain) each needing base/hover/active rules,
     the five action tones, four size classes, the round shape and the
     loading/icon-only states; the length is per-variant CSS repetition, not a
     second concern to split out. -->
<!--
  @component Button

  A polymorphic button component with variants, sizes, and loading states.
  Fill (`variant`), meaning (`tone`) and size are separate props.

  @example Basic
  <Button>Click me</Button>
  <Button variant="secondary" size="lg">Large Secondary</Button>
  <Button variant="solid">Search</Button> (the one filled call to action)
  <Button variant="tint">Choose plan</Button> (a quiet accent-tinted action beside a solid one)

  @example Action tone (2026-12-13): the colour says what the button does
  <Button tone="go" size="sm">Try it</Button>               (plain: no border, no fill, green word)
  <Button tone="neutral" size="xs">Not now</Button>          (plain, ink grey)
  <Button tone="danger" size="xs">Discard</Button>           (plain, red)
  <Button tone="review" size="xs">Review photos</Button>     (plain, orange)
  <Button variant="solid" tone="go" size="sm">Run search</Button> (the one filled commit of a pane)
  `tone` is go | neutral | danger | review | link. With a tone and no
  `variant` the button is `plain`. `plain`, `solid`, `tint`, `outline` and
  `ghost` take the tone; the colour variants (primary, secondary, success,
  danger, warning, info, accent) keep their own colour and ignore it.

  @example Round (opt-in)
  <Button iconOnly shape="round" variant="secondary" aria-label="Remove a seat">−</Button>

  @example As link
  <Button href="/about">Link Button</Button>

  @example Simple loading (boolean)
  <Button loading>Saving...</Button>

  @example Rich loader (custom icon + text)
  {#snippet spinner()}<Spinner size={14} />{/snippet}
  <Button loader={{active: saving, icon: spinner, text: 'Saving...', position: 'left'}}>
    Save
  </Button>

  @example Icon prop
  {#snippet plusIcon()}<Icon name="plus" size={14} />{/snippet}
  <Button icon={{icon: plusIcon, position: 'left'}}>Add item</Button>
-->
<script>
  let {
    children,
    /** Fill style: primary | secondary | outline | ghost | plain | tint | solid,
        or a colour variant (success | danger | warning | info | accent).
        Defaults to `plain` when a `tone` is given, else `primary`. */
    variant,
    /** What the action does, separate from fill and size:
        go | neutral | danger | review | link (null = the variant's own colour). */
    tone = null,
    size = 'md',
    disabled = false,
    loading = false,
    loader = null,
    icon = null,
    fullWidth = false,
    href,
    type = 'button',
    class: className = '',
    onclick,
    /** No text label at all — an "⋯" trigger, a lightbox close button — so the
        button is a square the same height as a text button of the same
        `size` (review 2026-09-27), instead of `size`'s asymmetric horizontal
        padding stretching it wider than it is tall. Pass a snippet-free
        `children` (the icon alone) and an `aria-label`. */
    iconOnly = false,
    /** 'default' | 'round' — round (opt-in): a full radius, so an `iconOnly`
        button is a disc and a text button a pill (stepper −/+ pairs). */
    shape = 'default',
    /** The rendered `<button>` or `<a>` (bindable), for a consumer that anchors a
        popover to it or measures it: `<Button bind:ref={opener}>`. */
    ref = $bindable(null),
    ...restProps
  } = $props();

  const TONES = ['go', 'neutral', 'danger', 'review', 'link'];
  const toneName = $derived(TONES.includes(tone) ? tone : null);
  const fill = $derived(variant ?? (toneName ? 'plain' : 'primary'));
  const classes = $derived(
    `jera-btn ${fill} ${size}${toneName ? ` tone tone-${toneName}` : ''}${fullWidth ? ' full-width' : ''}${iconOnly ? ' icon-only' : ''}${shape === 'round' ? ' round' : ''}${className ? ` ${className}` : ''}`
  );

  const isLink = $derived(!!href);
  const isLoaderActive = $derived(loader?.active ?? false);
  const isDisabled = $derived(disabled || loading || isLoaderActive);

  const spinnerSize = $derived({
    xs: 12, sm: 14, md: 16, lg: 18
  }[size] || 16);
</script>

{#snippet defaultSpinner()}
  <svg class="btn-spinner" width={spinnerSize} height={spinnerSize} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
    <circle cx="12" cy="12" r="10" opacity="0.25" />
    <path d="M12 2a10 10 0 0 1 10 10" opacity="0.75" />
  </svg>
{/snippet}

{#snippet buttonContent()}
  {#if isLoaderActive}
    <!-- Loader mode: replaces all content with custom icon + text -->
    {#if loader.position !== 'right'}
      <span class="btn-icon {loader.style || ''}">
        {#if loader.icon}{@render loader.icon()}{:else}{@render defaultSpinner()}{/if}
      </span>
    {/if}
    {#if loader.text}
      <span class="btn-text">{loader.text}</span>
    {/if}
    {#if loader.position === 'right'}
      <span class="btn-icon {loader.style || ''}">
        {#if loader.icon}{@render loader.icon()}{:else}{@render defaultSpinner()}{/if}
      </span>
    {/if}
  {:else}
    <!-- Normal mode -->
    {#if loading}
      {@render defaultSpinner()}
    {/if}
    {#if icon && icon.position !== 'right'}
      {@const IconComponent = icon.icon}
      <span class="btn-icon">
        <IconComponent size={icon.size || 16} />
      </span>
    {/if}
    {#if children}
      {@render children()}
    {/if}
    {#if icon?.position === 'right'}
      {@const IconComponent = icon.icon}
      <span class="btn-icon">
        <IconComponent size={icon.size || 16} />
      </span>
    {/if}
  {/if}
{/snippet}

{#if isLink}
  <a
    bind:this={ref}
    {href}
    class={classes}
    aria-disabled={isDisabled || undefined}
    {...restProps}
  >
    {@render buttonContent()}
  </a>
{:else}
  <button
    bind:this={ref}
    {type}
    class={classes}
    disabled={isDisabled}
    aria-busy={loading || isLoaderActive || undefined}
    {onclick}
    {...restProps}
  >
    {@render buttonContent()}
  </button>
{/if}

<style>
  /* Base button styles - matches dash.selify.ai */
  .jera-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: var(--gap-row);      /* 8: the one icon-to-label gap (2026-12-13, was 10) */
    padding: 0.5rem 1rem;     /* py-2 px-4 default */
    /* A <button> does not inherit the page face by default; it must, so a
       label is set in --font-sans like the words around it. */
    font-family: inherit;
    font-size: var(--text-sm);      /* text-sm default */
    font-weight: var(--font-weight-medium);
    cursor: pointer;
    user-select: none;
    white-space: nowrap;
    transition: all var(--duration-base) ease-out;
    background: transparent;
    border-radius: var(--radius-sm);
  }

  .jera-btn:focus-visible {
    outline: none;
    box-shadow: var(--focus-ring-shadow);
  }

  .jera-btn:disabled,
  .jera-btn[aria-disabled='true'] {
    opacity: 0.4;
    cursor: not-allowed;
    pointer-events: none;
    filter: saturate(0.5);
  }

  /* Icon + text wrappers */
  .btn-icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .btn-text {
    display: inline-flex;
    align-items: center;
    white-space: nowrap;
  }

  /* ============================================
     VARIANTS - Transparent bg + colored borders
     ============================================ */

  /* Primary - Blue accent, main CTAs */
  .primary {
    background-color: color-mix(in srgb, var(--color-base0D) 10%, transparent);
    color: var(--color-base0D);
    border: var(--border-width-thin) solid color-mix(in srgb, var(--color-base0D) 40%, transparent);
  }

  .primary:hover:not(:disabled) {
    background-color: color-mix(in srgb, var(--color-base0D) 20%, transparent);
    border-color: color-mix(in srgb, var(--color-base0D) 60%, transparent);
  }

  .primary:active:not(:disabled) {
    background-color: color-mix(in srgb, var(--color-base0D) 30%, transparent);
    border-color: color-mix(in srgb, var(--color-base0D) 80%, transparent);
    transform: scale(0.98);
  }

  /* Tint (opt-in) - an accent-tinted action in body text colour, no border:
     the quiet companion of one `solid` (a row of plan cards, Lusha-style).
     Disabled and focus come from the base rules like every variant. */
  .tint {
    background-color: color-mix(in srgb, var(--color-base0D) 10%, transparent);
    color: var(--color-base06);
    border: var(--border-width-thin) solid transparent;
  }

  .tint:hover:not(:disabled) {
    background-color: color-mix(in srgb, var(--color-base0D) 16%, transparent);
  }

  .tint:active:not(:disabled) {
    background-color: color-mix(in srgb, var(--color-base0D) 22%, transparent);
    transform: scale(0.98);
  }

  /* Solid - the one filled call to action on a screen (accent fill, app background text) */
  .solid {
    background-color: var(--color-base0D);
    color: var(--color-base00);
    border: var(--border-width-thin) solid var(--color-base0D);
  }

  .solid:hover:not(:disabled) {
    background-color: color-mix(in srgb, var(--color-base0D) 88%, var(--color-base07));
  }

  .solid:active:not(:disabled) {
    background-color: color-mix(in srgb, var(--color-base0D) 80%, var(--color-base07));
    transform: scale(0.98);
  }

  /* Plain (2026-12-13) - no border, no fill: an icon and a word in the
     action's colour, the button of chat and cards. A 10% tint of the same
     colour shows on hover, 16% on press. Without a tone it is neutral ink
     grey that darkens to body ink on hover. */
  .plain {
    background-color: transparent;
    color: var(--btn-tone, var(--action-neutral, var(--color-base04)));
    border: var(--border-width-thin) solid transparent;
  }

  .plain:hover:not(:disabled) {
    background-color: color-mix(in srgb, var(--btn-tone, var(--color-base04)) 10%, transparent);
  }

  .plain:active:not(:disabled) {
    background-color: color-mix(in srgb, var(--btn-tone, var(--color-base04)) 16%, transparent);
    transform: scale(0.98);
  }

  .plain:not(.tone):hover:not(:disabled),
  .plain.tone-neutral:hover:not(:disabled) {
    color: var(--color-base05);
  }

  /* Tones - one variable pair per action; the fill styles read it.
     `--btn-tone` is the text/icon colour, `--btn-tone-fill` the solid fill,
     `--btn-tone-on` the text on that fill. */
  .tone-go {
    --btn-tone: var(--action-go);
    --btn-tone-fill: var(--action-go-fill);
  }

  .tone-neutral {
    --btn-tone: var(--action-neutral);
    --btn-tone-fill: var(--action-neutral-fill);
    --btn-tone-on: var(--action-neutral-on);
  }

  .tone-danger {
    --btn-tone: var(--action-danger);
    --btn-tone-fill: var(--action-danger-fill);
  }

  .tone-review {
    --btn-tone: var(--action-review);
    --btn-tone-fill: var(--action-review-fill);
  }

  .tone-link {
    --btn-tone: var(--action-link);
    --btn-tone-fill: var(--action-link-fill);
  }

  .solid.tone {
    background-color: var(--btn-tone-fill);
    border-color: var(--btn-tone-fill);
    color: var(--btn-tone-on, var(--color-on-accent));
  }

  .solid.tone:hover:not(:disabled) {
    background-color: color-mix(in srgb, var(--btn-tone-fill) 88%, var(--color-base07));
  }

  .solid.tone:active:not(:disabled) {
    background-color: color-mix(in srgb, var(--btn-tone-fill) 80%, var(--color-base07));
  }

  .tint.tone {
    background-color: color-mix(in srgb, var(--btn-tone) 10%, transparent);
    color: var(--btn-tone);
  }

  .tint.tone:hover:not(:disabled) {
    background-color: color-mix(in srgb, var(--btn-tone) 16%, transparent);
  }

  .tint.tone:active:not(:disabled) {
    background-color: color-mix(in srgb, var(--btn-tone) 22%, transparent);
  }

  .outline.tone,
  .ghost.tone,
  .ghost.tone:hover:not(:disabled),
  .ghost.tone:active:not(:disabled) {
    color: var(--btn-tone);
  }

  /* Secondary - Light tinted, mirrors primary pattern */
  .secondary {
    background-color: color-mix(in srgb, var(--color-base03) 10%, transparent);
    color: var(--color-base05);
    border: var(--border-width-thin) solid var(--color-base02);
  }

  .secondary:hover:not(:disabled) {
    background-color: color-mix(in srgb, var(--color-base03) 20%, transparent);
    border-color: var(--color-base03);
  }

  .secondary:active:not(:disabled) {
    background-color: color-mix(in srgb, var(--color-base03) 30%, transparent);
    border-color: var(--color-base03);
    transform: scale(0.98);
  }

  /* Outline - Transparent with subtle border */
  .outline {
    background-color: transparent;
    color: var(--color-base05);
    /* The neutral border pair of the form standard: base02 at rest, base03
       on hover (2026-12-13, was two base03 mixes). */
    border: var(--border-width-thin) solid var(--color-base02);
  }

  .outline:hover:not(:disabled) {
    background-color: color-mix(in srgb, var(--color-base03) 15%, transparent);
    border-color: var(--color-base03);
  }

  .outline:active:not(:disabled) {
    background-color: color-mix(in srgb, var(--color-base03) 25%, transparent);
    border-color: var(--color-base03);
    transform: scale(0.98);
  }

  /* Ghost - Minimal, no border */
  .ghost {
    background-color: transparent;
    color: var(--color-base05);
    border: var(--border-width-thin) solid transparent;
  }

  .ghost:hover:not(:disabled) {
    background-color: var(--color-base01);
    color: var(--color-base06);
  }

  .ghost:active:not(:disabled) {
    background-color: var(--color-base02);
    color: var(--color-base06);
    transform: scale(0.98);
  }

  /* Success - Green accent */
  .success {
    background-color: color-mix(in srgb, var(--color-base0B) 10%, transparent);
    color: var(--color-base0B);
    border: var(--border-width-thin) solid color-mix(in srgb, var(--color-base0B) 40%, transparent);
  }

  .success:hover:not(:disabled) {
    background-color: color-mix(in srgb, var(--color-base0B) 20%, transparent);
    border-color: color-mix(in srgb, var(--color-base0B) 60%, transparent);
  }

  .success:active:not(:disabled) {
    background-color: color-mix(in srgb, var(--color-base0B) 30%, transparent);
    border-color: color-mix(in srgb, var(--color-base0B) 80%, transparent);
    transform: scale(0.98);
  }

  /* Danger - Red accent */
  .danger {
    background-color: color-mix(in srgb, var(--color-base08) 10%, transparent);
    color: var(--color-base08);
    border: var(--border-width-thin) solid color-mix(in srgb, var(--color-base08) 20%, transparent);
  }

  .danger:hover:not(:disabled) {
    background-color: color-mix(in srgb, var(--color-base08) 20%, transparent);
    border-color: color-mix(in srgb, var(--color-base08) 40%, transparent);
  }

  .danger:active:not(:disabled) {
    background-color: color-mix(in srgb, var(--color-base08) 30%, transparent);
    border-color: color-mix(in srgb, var(--color-base08) 60%, transparent);
    transform: scale(0.98);
  }

  /* Warning - Yellow/amber accent */
  .warning {
    background-color: color-mix(in srgb, var(--color-base0A) 10%, transparent);
    /* Text in the tone text token: base0A on its own tint is 3.3:1 in light. */
    color: var(--tone-fair-text, var(--color-base0A));
    border: var(--border-width-thin) solid color-mix(in srgb, var(--color-base0A) 40%, transparent);
  }

  .warning:hover:not(:disabled) {
    background-color: color-mix(in srgb, var(--color-base0A) 20%, transparent);
    border-color: color-mix(in srgb, var(--color-base0A) 60%, transparent);
  }

  .warning:active:not(:disabled) {
    background-color: color-mix(in srgb, var(--color-base0A) 30%, transparent);
    border-color: color-mix(in srgb, var(--color-base0A) 80%, transparent);
    transform: scale(0.98);
  }

  /* Info - Cyan accent */
  .info {
    background-color: color-mix(in srgb, var(--color-base0C) 10%, transparent);
    color: var(--color-base0C);
    border: var(--border-width-thin) solid color-mix(in srgb, var(--color-base0C) 40%, transparent);
  }

  .info:hover:not(:disabled) {
    background-color: color-mix(in srgb, var(--color-base0C) 20%, transparent);
    border-color: color-mix(in srgb, var(--color-base0C) 60%, transparent);
  }

  .info:active:not(:disabled) {
    background-color: color-mix(in srgb, var(--color-base0C) 30%, transparent);
    border-color: color-mix(in srgb, var(--color-base0C) 80%, transparent);
    transform: scale(0.98);
  }

  /* Accent - Violet, AI actions */
  .accent {
    background-color: color-mix(in srgb, var(--color-base0E) 10%, transparent);
    color: var(--color-base0E);
    border: var(--border-width-thin) solid color-mix(in srgb, var(--color-base0E) 40%, transparent);
  }

  .accent:hover:not(:disabled) {
    background-color: color-mix(in srgb, var(--color-base0E) 20%, transparent);
    border-color: color-mix(in srgb, var(--color-base0E) 60%, transparent);
  }

  .accent:active:not(:disabled) {
    background-color: color-mix(in srgb, var(--color-base0E) 30%, transparent);
    border-color: color-mix(in srgb, var(--color-base0E) 80%, transparent);
    transform: scale(0.98);
  }

  /* ============================================
     SIZES - matches dash.selify.ai Button exactly
     ============================================ */
  /* One height per size, the Input/Select scale (xs 1.625rem, sm 2rem, md
     2.5rem, lg 3rem). Buttons never wrap (`white-space: nowrap`), so the
     height is the size's min-height and flex centres the label: no vertical
     padding. With vertical padding a text `sm` button came out ~35px (padding
     + a 1.5 line-height + border) while an icon-only `sm` sat at the 32px
     floor, so "AI ▾" and "···" beside each other were different heights
     (owner, 2026-09-27). */
  .xs {
    padding: 0 0.5rem;
    font-size: var(--text-xs);        /* text-xs */
    line-height: var(--line-xs);
    min-height: 1.625rem;
  }

  /* On a touch screen `xs` takes the `sm` height (2rem): 26px is under the
     32px tap target (MA-4). Consumers had patched this page by page; one rule
     here covers every `xs` action. A fine pointer keeps the compact 26px. */
  @media (pointer: coarse) {
    .xs {
      min-height: 2rem;
    }
  }

  .sm {
    padding: 0 0.75rem;
    font-size: var(--text-sm);       /* text-sm */
    line-height: var(--line-sm);
    min-height: 2rem;
  }

  .md {
    padding: 0 1rem;
    font-size: var(--text-base);           /* text-base */
    line-height: var(--line-base);
    min-height: 2.5rem;
  }

  .lg {
    padding: 0 1.25rem;
    font-size: var(--text-lg);       /* text-lg */
    line-height: var(--line-lg);
    min-height: 3rem;
  }

  /* On a touch screen or a phone-wide viewport (under 40rem) every control
     inside a container named `pane` is 40 px tall: `xs` and `sm` take the
     `md` height. Opt-in by name, so a small card with its own containment
     keeps compact buttons. The pane's own width plays no part: with a mouse
     on a desktop a narrow pane (the 500 px workboard beside chat) keeps `sm`
     at 32 px, and every tab of one window grows or keeps together (owner
     2026-12-19, X15; rev 17's desktop half undone 2026-12-13). */
  @media (pointer: coarse), (max-width: 40rem) {
    @container pane (min-width: 0) {
      .xs,
      .sm {
        min-height: 2.5rem;
      }

      .xs.icon-only,
      .sm.icon-only {
        min-width: 2.5rem;
      }
    }
  }

  /* ============================================
     MODIFIERS
     ============================================ */
  .full-width {
    width: 100%;
  }

  /* Square: the size class's own min-height sets the one dimension, this
     drops the horizontal padding and pins the other to match. */
  .icon-only {
    aspect-ratio: 1;
    padding-inline: 0;
  }

  /* Round (opt-in): a disc with `icon-only`, a pill with a label. */
  .jera-btn.round {
    border-radius: var(--radius-full);
  }

  /* Spinner */
  .btn-spinner {
    flex-shrink: 0;
  }

  @media (prefers-reduced-motion: no-preference) {
    .btn-spinner {
      animation: spin 1s linear infinite;
    }

    @keyframes spin {
      to { transform: rotate(360deg); }
    }
  }
</style>
