<!--
  @component Link

  A minimal link component with optional trailing icon.
  Renders as <a> with href, or <button> without.

  The default icon follows the props (one meaning per shape): `external` draws
  an up-right arrow (leaves the app), an in-app `href` a right arrow (another
  view), `onclick` only none (acts in place), `mailto:`/`tel:` none. An `icon`
  snippet or `showIcon={false}` still wins.

  @example Basic link
  <Link href="/about">Learn more</Link>

  @example Button mode
  <Link onclick={handleClick}>View details</Link>

  @example Without icon
  <Link href="/docs" showIcon={false}>Documentation</Link>

  @example Small meta link (opt-in) — a quiet trailing link in a dense row
  <Link href="/settings/" size="sm" tone="meta">Open settings</Link>

  @example Inherit (opt-in) — a link inside a headline, at the headline's size and weight, underlined
  <h2>Need even more credits? <b><Link size="inherit" showIcon={false} onclick={contact}>Contact sales</Link></b></h2>

  @example Underlined (opt-in) — a small link beside a sentence, told apart by its underline as well as its colour
  <p>Nancy's Ponchos is your only supplier. <Link size="sm" underline showIcon={false} onclick={change}>Change</Link></p>

  @example Custom icon
  <Link href="/external" external>
    {#snippet icon()}
      <ExternalIcon size={14} />
    {/snippet}
    External Link
  </Link>
-->
<script>
  let {
    href = null,
    external = false,
    showIcon = true,
    /** 'md' (default) | 'sm' | 'inherit' — sm: 12px/500, a 12px icon, tighter gap (opt-in).
        inherit: the surrounding text's font (size, weight, line height), underlined, a 1em icon (opt-in). */
    size = 'md',
    /** 'link' (default) | 'meta' — meta: quiet text (`--link-meta-color`, else base04) that darkens on hover (opt-in). */
    tone = 'link',
    /** Underline at rest (opt-in): a link not told apart by colour alone (WCAG 1.4.1). */
    underline = false,
    class: className = '',
    onclick,
    children,
    icon,
    ...rest
  } = $props();

  const target = $derived(external ? '_blank' : undefined);
  const rel = $derived(external ? 'noopener noreferrer' : undefined);
  const optIn = $derived(
    `${size === 'sm' ? ' link-sm' : ''}${size === 'inherit' ? ' link-inherit' : ''}${tone === 'meta' ? ' link-meta' : ''}${underline ? ' link-underline' : ''}`
  );
  /* One meaning per shape: external leaves the app (up-right), an in-app href
     goes to another view (right), an onclick-only link acts in place (none).
     A `mailto:`/`tel:` href draws none. An `icon` snippet still wins. */
  const defaultIcon = $derived(
    external ? 'out'
    : href && !/^(mailto|tel):/i.test(href) ? 'go'
    : null
  );
  const iconSize = $derived(
    size === 'sm' ? 12
    : size === 'inherit' ? '1em'
    : 14
  );
</script>

{#snippet arrowIcon()}
  <svg
    class="link-icon link-icon-{defaultIcon}"
    width={iconSize}
    height={iconSize}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    {#if defaultIcon === 'out'}
      <line x1="7" y1="17" x2="17" y2="7"></line>
      <polyline points="7 7 17 7 17 17"></polyline>
    {:else}
      <line x1="5" y1="12" x2="19" y2="12"></line>
      <polyline points="12 5 19 12 12 19"></polyline>
    {/if}
  </svg>
{/snippet}

{#if href}
  <a {href} {target} {rel} class="link{optIn} {className}" {onclick} {...rest}>
    {#if children}
      {@render children()}
    {/if}
    {#if showIcon}
      {#if icon}
        {@render icon()}
      {:else if defaultIcon}
        {@render arrowIcon()}
      {/if}
    {/if}
  </a>
{:else}
  <button type="button" class="link{optIn} {className}" {onclick} {...rest}>
    {#if children}
      {@render children()}
    {/if}
    {#if showIcon}
      {#if icon}
        {@render icon()}
      {:else if defaultIcon}
        {@render arrowIcon()}
      {/if}
    {/if}
  </button>
{/if}

<style>
  .link {
    display: inline-flex;
    align-items: center;
    gap: 0.375rem;
    font-size: var(--text-xs);
    font-weight: var(--font-weight-medium);
    /* One link ink everywhere: the action tones' `--action-link` (darker in
       light, 4.5:1 on the page), else base0D. `--link-color` (opt-in): a
       surface whose link role is a mixed tone (the console's `--ct-link`,
       legible at 12px in dark). */
    color: var(--link-color, var(--action-link, var(--color-base0D)));
    text-decoration: none;
    background: transparent;
    border: none;
    padding: 0;
    cursor: pointer;
    transition: color var(--duration-fast) ease;
  }

  .link:hover {
    color: color-mix(
      in srgb,
      var(--link-color, var(--action-link, var(--color-base0D))) 80%,
      transparent
    );
  }

  /* Small + meta (opt-in): a quiet trailing link in a dense row. */
  .link-sm {
    gap: 0.25rem;
    font-size: var(--text-xs);
    font-weight: var(--font-weight-medium);
    white-space: nowrap;
  }

  /* Inherit (opt-in): a link inside a headline or a sentence takes that text's
     font and says it is a link by its underline. */
  .link-inherit {
    font-family: inherit;
    font-size: inherit;
    font-weight: inherit;
    line-height: inherit;
    text-decoration: underline;
    text-underline-offset: 0.12em;
  }

  /* Underlined (opt-in): the line in a lighter mix of the link's colour, full on hover. */
  .link-underline {
    text-decoration: underline;
    text-decoration-color: color-mix(in srgb, currentColor 45%, transparent);
    text-underline-offset: 3px;
  }

  .link-underline:hover {
    text-decoration-color: currentColor;
  }

  .link-meta {
    color: var(--link-meta-color, var(--color-base04));
  }

  .link-meta:hover {
    color: var(--color-base06);
  }

  .link-meta:focus-visible {
    outline: none;
    border-radius: var(--radius-sm);
    box-shadow: var(--focus-ring-shadow, 0 0 0 2px var(--color-base0D));
  }

  .link-icon {
    flex-shrink: 0;
    transition: transform var(--duration-fast) ease;
  }

  .link:hover .link-icon-out {
    transform: translate(2px, -2px);
  }

  .link:hover .link-icon-go {
    transform: translateX(2px);
  }
</style>
