<!--
  @component Alert

  A persistent message in the layout: a condition the reader should know
  about until it changes. Toast is for the transient result of an action; a
  message about one input belongs on its FormField (`error` / `hint`).

  Status look (owner 2026-12-09, shared with Toast via `statusIcons.js`):
  info = cyan circle-i, success = green circle-check, warning = orange
  triangle, error = red circle-!. The icon carries the colour; the title is
  base06 and the message base05, so text keeps its contrast in both themes.

  @example Basic (compact by default)
  <Alert variant="info">This is an informational message.</Alert>

  @example With title
  <Alert variant="warning" title="Check your settings">
    Please review your settings before continuing.
  </Alert>

  @example Under one hand-built field (helper-text size, reads like a FormField error)
  <Alert variant="error" plain size="xs">Enter a price above zero.</Alert>

  @example Plain: no box, for dialogs, popovers and dense rows
  <Alert variant="error" plain>Couldn't save. Try again.</Alert>

  @example Dismissible (the parent removes it in `onclose`)
  <Alert variant="error" dismissible onclose={() => (showAlert = false)}>
    An error occurred while processing your request.
  </Alert>

  @example With actions
  <Alert variant="info" title="New version available">
    A new version is available for download.
    {#snippet actions()}
      <Button size="sm" variant="primary">Update now</Button>
      <Button size="sm" variant="ghost">Later</Button>
    {/snippet}
  </Alert>
-->
<script>
  import {DISMISS_ICON, STATUS_ICONS, statusRole} from './statusIcons.js';

  let {
    variant = 'info',
    title = '',
    dismissible = false,
    size = 'sm',
    plain = false,
    role,
    class: className = '',
    onclose,
    icon,
    actions,
    children,
    ...rest
  } = $props();

  // Only used when no `onclose` is given (the old self-hiding behaviour);
  // with `onclose` the parent owns visibility.
  let hidden = $state(false);

  function handleClose() {
    if (onclose) onclose();
    else hidden = true;
  }
</script>

{#if !hidden}
  <div
    class="alert alert-{variant} alert-{size} {className}"
    class:alert-plain={plain}
    role={role ?? statusRole(variant)}
    {...rest}
  >
    <div class="alert-icon" aria-hidden="true">
      {#if icon}
        {@render icon()}
      {:else}
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          {@html STATUS_ICONS[variant] ?? STATUS_ICONS.info}
        </svg>
      {/if}
    </div>

    <div class="alert-content" class:alert-content-inline={actions && !title}>
      {#if title}
        <div class="alert-title">{title}</div>
      {/if}
      <div class="alert-message">
        {@render children?.()}
      </div>
      {#if actions}
        <div class="alert-actions">
          {@render actions()}
        </div>
      {/if}
    </div>

    {#if dismissible}
      <button type="button" class="alert-close" onclick={handleClose} aria-label="Dismiss">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          {@html DISMISS_ICON}
        </svg>
      </button>
    {/if}
  </div>
{/if}

<style>
  .alert {
    --alert-tone: var(--color-base0C);
    --alert-line: calc(var(--text-sm) * 1.5);
    --alert-icon-size: 1rem;
    display: flex;
    align-items: flex-start;
    gap: var(--space-4);
    border-radius: var(--radius-default);
    border: var(--border-width-default) solid
      color-mix(in srgb, var(--alert-tone) 25%, transparent);
    background: color-mix(in srgb, var(--alert-tone) 8%, transparent);
  }

  /* One hue per status, shared with Toast and Badge (owner 2026-12-09:
     warning is orange base09, info is cyan base0C). */
  .alert-info {
    --alert-tone: var(--color-base0C);
  }

  .alert-success {
    --alert-tone: var(--color-base0B);
  }

  .alert-warning {
    --alert-tone: var(--color-base09);
  }

  .alert-error {
    --alert-tone: var(--color-base08);
  }

  /* Sizes (sm is the default: most uses asked for it) */
  .alert-sm {
    padding: var(--space-4) var(--space-6);
  }

  /* xs: the helper-text size, for an error under one hand-built field so it
     reads the same as a FormField error. */
  .alert-xs {
    --alert-line: calc(var(--text-xs) * 1.5);
    --alert-icon-size: 0.75rem;
    padding: var(--space-2) var(--space-4);
  }

  .alert-xs .alert-title,
  .alert-xs .alert-message {
    font-size: var(--text-xs);
  }

  .alert-md {
    gap: var(--space-6);
    padding: var(--space-6) var(--space-8);
  }

  .alert-lg {
    --alert-line: calc(var(--text-base) * 1.5);
    --alert-icon-size: 1.25rem;
    gap: var(--space-6);
    padding: var(--space-8) var(--space-10);
  }

  /* Plain: icon and text only, no box. For dialogs, popovers, menus and
     dense rows, where a boxed message would add a block of height. */
  .alert.alert-plain {
    padding: 0;
    border: none;
    background: none;
    gap: var(--space-3);
  }

  .alert.alert-plain.alert-xs {
    gap: var(--space-2);
  }

  /* Icon: one text line tall, so it centres on the first line (the title,
     or the message) however many lines follow. */
  .alert-icon {
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    height: var(--alert-line);
    color: var(--alert-tone);
  }

  .alert-icon :global(svg) {
    width: var(--alert-icon-size);
    height: var(--alert-icon-size);
  }

  .alert-content {
    flex: 1;
    min-width: 0;
    /* A long URL or id wraps inside the box instead of running out of it. */
    overflow-wrap: anywhere;
  }

  /* Untitled message with actions: the actions sit at the end of the
     message line when the whole message fits beside them, and wrap under it,
     still at the end, when it doesn't. The negative block margin keeps a 2rem
     button from making the line (and the box) taller, so the icon stays on
     the text's line. */
  .alert-content-inline {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-4) var(--space-6);
  }

  .alert-content-inline .alert-message {
    flex: 1 1 auto;
  }

  .alert-content-inline .alert-actions {
    margin-top: 0;
    margin-inline-start: auto;
    margin-block: calc((var(--alert-line) - 2rem) / 2);
  }

  /* Text stays neutral: raw accents fail 4.5:1 as small text on the light
     theme (yellow 3.6:1, green 4.3:1). The icon carries the status. */
  .alert-title {
    font-size: var(--text-sm);
    font-weight: var(--font-weight-semibold);
    line-height: 1.5;
    color: var(--color-base06);
    margin-bottom: var(--space-1);
  }

  .alert-message {
    font-size: var(--text-sm);
    line-height: 1.5;
    color: var(--color-base05);
  }

  .alert-lg .alert-title,
  .alert-lg .alert-message {
    font-size: var(--text-base);
  }

  /* A plain line reads in the status's text tone, as the error lines it
     replaces did, mixed toward the body text for contrast. */
  .alert-plain .alert-message {
    color: color-mix(in oklab, var(--alert-tone) 80%, var(--color-base05));
  }

  .alert-actions {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-4);
    margin-top: var(--space-4);
  }

  .alert-md .alert-actions,
  .alert-lg .alert-actions {
    margin-top: var(--space-6);
  }

  .alert-close {
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    width: var(--alert-line);
    height: var(--alert-line);
    padding: 0;
    border: none;
    border-radius: var(--radius-default);
    background: transparent;
    color: var(--color-base04);
    cursor: pointer;
    transition:
      color var(--duration-fast) ease,
      background var(--duration-fast) ease;
  }

  .alert-close:hover {
    color: var(--color-base06);
    background: color-mix(in srgb, var(--alert-tone) 12%, transparent);
  }

  .alert-close:focus-visible {
    outline: none;
    box-shadow: var(--focus-ring-shadow);
  }

  .alert-close svg {
    width: 0.875rem;
    height: 0.875rem;
  }
</style>
