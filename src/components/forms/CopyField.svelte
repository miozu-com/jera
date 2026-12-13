<!--
  @component CopyField

  A read-only field (a link, a code) with a button joined at its edge that
  copies it. The button says "Copied" (or "Could not copy") for two seconds,
  and a polite live region announces it, again on a repeat copy. While a
  fetched value is on its way the button says "Copying" (it stays enabled, so
  focus stays on it; clicks meanwhile are ignored). Built on
  ButtonInput.

  `value` is the text, a promise of it, or a function returning either: a
  function is called inside the click, so a row can fetch the address only
  when it is copied. The clipboard write starts inside the click either way
  (`ClipboardItem` with the promise), so Safari accepts it.

  `variant`: `solid` when copying is the reader's step now (one filled button
  per block), `outline` otherwise.

  @example
  <CopyField value={url} label="Link for Nancy's Ponchos" buttonLabel="Copy link" variant="solid" oncopy={markCopied} />

  @example Fetched on click (the field shows the placeholder until it is known)
  <CopyField value={() => fetchLink(id)} label="Supplier link" placeholder="Link hidden until copied" />
-->
<script>
  import { tick } from 'svelte';
  import ButtonInput from './ButtonInput.svelte';
  import { copyToClipboard, COPIED_MS } from './copyField.js';

  let {
    /** string | Promise<string> | () => string | Promise<string> */
    value = '',
    /** The field's accessible name (it has no visible label of its own). */
    label = '',
    /** 'outline' | 'solid' */
    variant = 'outline',
    /** The button's words. */
    buttonLabel = 'Copy',
    /** The button's words (and the announcement) after a copy. */
    copiedLabel = 'Copied',
    /** The button's words (and the announcement) after a failed copy. */
    failedLabel = 'Could not copy',
    /** The button's words while a fetched value is on its way. */
    pendingLabel = 'Copying',
    /** Shown in the field while the text is not known (a pending promise, a function). */
    placeholder = '',
    disabled = false,
    /** (text: string) => void, after the clipboard took the text. */
    oncopy = null,
    /** (error: Error) => void, when the copy failed. */
    onerror = null,
    class: className = '',
    ...rest
  } = $props();

  let resolved = $state('');
  let copied = $state(false);
  let failed = $state(false);
  let busy = $state(false);
  let announcement = $state('');
  let timer = null;

  /* What the field shows: the string itself, or what a promise or a copy
     resolved to. */
  $effect(() => {
    const source = value;
    resolved = '';
    if (source && typeof source.then === 'function') {
      let live = true;
      Promise.resolve(source).then(
        (text) => {
          if (live) resolved = text == null ? '' : String(text);
        },
        () => {}
      );
      return () => {
        live = false;
      };
    }
  });

  /* A fetched value takes a moment: the button says so. It is not disabled
     (that would drop keyboard focus); `busy` ignores clicks meanwhile. */
  const pending = $derived(busy && typeof value !== 'string' && typeof value !== 'number');

  const shown = $derived(
    typeof value === 'string' || typeof value === 'number' ? String(value) : resolved
  );

  $effect(() => () => clearTimeout(timer));

  /* Says `words` in the live region. Cleared first and set on the next tick,
     so a second copy inside the two seconds is announced again. */
  async function announce(words) {
    announcement = '';
    await tick();
    announcement = words;
  }

  /* The button shows the outcome for two seconds, then says its words again. */
  function settle() {
    clearTimeout(timer);
    timer = setTimeout(() => {
      copied = false;
      failed = false;
      announcement = '';
    }, COPIED_MS);
  }

  async function copy() {
    if (busy || disabled) return;
    busy = true;
    copied = false;
    failed = false;
    clearTimeout(timer);
    try {
      const text = await copyToClipboard(value);
      if (typeof value === 'function') resolved = text;
      copied = true;
      announce(copiedLabel);
      settle();
      oncopy?.(text);
    } catch (error) {
      failed = true;
      announce(failedLabel);
      settle();
      onerror?.(error);
    } finally {
      busy = false;
    }
  }

  function selectAll(event) {
    event.currentTarget?.select?.();
  }
</script>

<div
  class="jera-copy-field {className}"
  data-variant={variant === 'solid' ? 'solid' : 'outline'}
  aria-busy={pending || undefined}
>
  <ButtonInput
    value={shown}
    readonly
    spellcheck="false"
    aria-label={label || undefined}
    {placeholder}
    buttonVariant={variant === 'solid' ? 'solid' : 'outline'}
    buttonSize="sm"
    buttonDisabled={disabled}
    onsubmit={copy}
    onfocus={selectAll}
    class="copy-input"
    {...rest}
  >
    {#if copied}
      <svg
        class="glyph"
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
        <path d="M20 6 9 17l-5-5" />
      </svg>
      {copiedLabel}
    {:else if failed}
      {failedLabel}
    {:else if pending}
      {pendingLabel}
    {:else}
      <svg
        class="glyph"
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
        <rect x="9" y="9" width="13" height="13" rx="2" />
        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
      </svg>
      {buttonLabel}
    {/if}
  </ButtonInput>
  <span class="announce" role="status" aria-live="polite">{announcement}</span>
</div>

<style>
  /* Its own size container, so the narrow-pane size follows the width the
     field has (the pane), never the window. Containment takes no width from
     content: it fills its parent. */
  .jera-copy-field {
    container-type: inline-size;
    display: flex;
    width: 100%;
    min-width: 0;
  }

  /* The address: mono 13 on 18, a 32 px field, cut with an ellipsis. */
  .jera-copy-field :global(.copy-input) {
    height: 2rem;
    padding: 0 var(--space-5, 0.625rem);
    font-family: var(--font-mono);
    font-size: var(--text-dense);
    line-height: var(--line-dense, 1.125rem);
    color: var(--color-base05);
    text-overflow: ellipsis;
  }

  .jera-copy-field :global(.attached-btn) {
    min-height: 2rem;
    gap: var(--space-3, 0.375rem);
    white-space: nowrap;
  }

  /* An outline button joined to the field takes the field's border. */
  .jera-copy-field[data-variant='outline'] :global(.attached-btn) {
    border-color: var(--color-base02);
  }

  .glyph {
    flex-shrink: 0;
  }

  /* Every control 40 px tall in a narrow pane (R8), and on touch. */
  @container (max-width: 35rem) {
    .jera-copy-field :global(.copy-input),
    .jera-copy-field :global(.attached-btn) {
      height: 2.5rem;
      min-height: 2.5rem;
    }
  }

  @media (pointer: coarse) {
    .jera-copy-field :global(.copy-input),
    .jera-copy-field :global(.attached-btn) {
      height: 2.5rem;
      min-height: 2.5rem;
    }
  }

  .announce {
    position: absolute;
    width: 1px;
    height: 1px;
    margin: -1px;
    padding: 0;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
    border: 0;
  }
</style>
