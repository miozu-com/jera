<!-- file-size: justified -- one control, a text with its copy (and share) actions: the field and block layouts share the copy state, the live region and the share menu, so splitting them would duplicate that state -->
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

  `multiline` (rev 3; rev 5 clamps the text, not the padded block): a message to read before it is sent. The whole text in
  a quiet raised block (14 on 22, wraps, keeps its line breaks), folded to
  `lines` lines with Show all when it is longer; Copy (plain, neutral) at the
  block's right. `{...rest}` goes to the block (pass `lang` for a message in
  another language).

  `share` (rev 3): a Share button (plain, go: sharing sends it) after Copy.
  It opens the browser's share sheet where there is one (mobile, Safari,
  Edge), else a menu with WhatsApp, Email and Copy. It shares the text on
  screen, so it is disabled until the text is known (never fetched inside the
  click). `shareUrl` is added when the text does not carry it; `shareTitle` is
  the sheet's title and the email subject. The live region (rev 4) says `sharedLabel`
  once the sheet took the text, or Opened WhatsApp / Opened Email. Nothing is
  logged or stored.

  @example
  <CopyField value={url} label="Link for Nancy's Ponchos" buttonLabel="Copy link" variant="solid" oncopy={markCopied} />

  @example Fetched on click (the field shows the placeholder until it is known)
  <CopyField value={() => fetchLink(id)} label="Supplier link" placeholder="Link hidden until copied" />

  `extra` (rev 6, owner 2026-12-14 "copy link and copy message feel like
  different styles"): other texts sent with the main one (the address a
  message carries), each `{value, label, buttonLabel, mono, oncopy, onerror,
  testid}`. Multiline only. Each is drawn as the same raised read-only block,
  above the main text, and its Copy joins the one action row at the right, in
  order, before the main Copy and Share: `Copy link · Copy message · Share`.
  No button sits inside a block. `mono` draws a block in the mono face (an
  address); `value` may be a function read inside its click, like `value`.

  @example A message to send, readable, with Share
  <CopyField multiline share value={message} label="Message to send" buttonLabel="Copy message" lang="es" onshare={markSent} />

  @example The address and the message, one action row
  <CopyField multiline share value={message} buttonLabel="Copy message" extra={[{ value: url, label: 'Link', buttonLabel: 'Copy link', mono: true }]} />
-->
<script>
  import { tick } from 'svelte';
  import ButtonInput from './ButtonInput.svelte';
  import Button from '../primitives/Button.svelte';
  import Dropdown from '../overlays/Dropdown.svelte';
  import DropdownItem from '../overlays/DropdownItem.svelte';
  import {
    copyToClipboard,
    COPIED_MS,
    shareData,
    canShareNatively,
    shareLinks,
    shareNatively
  } from './copyField.js';

  let {
    /** string | Promise<string> | () => string | Promise<string> */
    value = '',
    /** The field's accessible name (it has no visible label of its own). */
    label = '',
    /** 'outline' | 'solid' (the field's joined button; the block's Copy is always plain). */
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
    /** The whole text in a readable block instead of a one-line field. */
    multiline = false,
    /** The block in the mono face (an address, a code). */
    mono = false,
    /** Other texts to copy, each its own block above the main one, its Copy in the one action row (multiline). */
    extra = [],
    /** Lines the block shows before Show all. */
    lines = 4,
    /** Show all's words, and its words once open. */
    showAllLabel = 'Show all',
    showLessLabel = 'Show less',
    /** A Share button after Copy (share sheet, else WhatsApp, Email, Copy). */
    share = false,
    shareLabel = 'Share',
    /** Announced after the share sheet took the text. */
    sharedLabel = 'Shared',
    /** Added to the share when the text does not carry it. */
    shareUrl = '',
    /** The share sheet's title and the email subject. */
    shareTitle = '',
    /** 'xs' | 'sm': the block's and Share's buttons. */
    buttonSize = 'sm',
    /** (text: string) => void, after the clipboard took the text. */
    oncopy = null,
    /** (error: Error) => void, when the copy failed. */
    onerror = null,
    /** (how: 'native' | 'whatsapp' | 'email') => void, after the text went to a share target. */
    onshare = null,
    class: className = '',
    ...rest
  } = $props();

  let resolved = $state('');
  /* Which Copy shows its outcome: 'main', or an `extra` index. */
  let copied = $state(null);
  let failed = $state(null);
  let busy = $state(null);
  /* What a fetched `extra` value resolved to, by index. */
  let extraResolved = $state.raw([]);
  let announcement = $state('');
  let expanded = $state(false);
  let shareOpen = $state(false);
  let timer = null;

  /* Same on the server and in the browser (hydration keeps the pair). */
  const uid = $props.id();
  const blockId = `jera-copy-text-${uid}`;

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
  const isText = (v) => typeof v === 'string' || typeof v === 'number';
  const pending = $derived(busy === 'main' && !isText(value));

  const extras = $derived(
    multiline && Array.isArray(extra) ? extra.filter((e) => e && typeof e === 'object') : []
  );

  /* An extra block's text: its string, or what its fetch resolved to. */
  const extraShown = (e, i) => (isText(e.value) ? String(e.value) : (extraResolved[i] ?? ''));

  /* Extra promises resolve into their blocks, like `value`. */
  $effect(() => {
    const list = extras;
    extraResolved = [];
    let live = true;
    list.forEach((e, i) => {
      if (e.value && typeof e.value.then === 'function') {
        Promise.resolve(e.value).then(
          (text) => {
            if (!live) return;
            const next = [...extraResolved];
            next[i] = text == null ? '' : String(text);
            extraResolved = next;
          },
          () => {}
        );
      }
    });
    return () => {
      live = false;
    };
  });

  const shown = $derived(
    typeof value === 'string' || typeof value === 'number' ? String(value) : resolved
  );

  /* Long enough to fold: more lines than `lines`, or about that many full lines. */
  const long = $derived(
    multiline && (shown.split('\n').length > lines || shown.length > lines * 80)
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
      copied = null;
      failed = null;
      announcement = '';
    }, COPIED_MS);
  }

  /** @param {'main' | number} key - the main text, or an `extra` index */
  async function copy(key = 'main') {
    if (busy !== null || disabled) return;
    const item = key === 'main' ? null : extras[key];
    if (key !== 'main' && !item) return;
    const source = item ? item.value : value;
    busy = key;
    copied = null;
    failed = null;
    clearTimeout(timer);
    try {
      const text = await copyToClipboard(source);
      if (typeof source === 'function') {
        if (item) {
          const next = [...extraResolved];
          next[key] = text;
          extraResolved = next;
        } else resolved = text;
      }
      copied = key;
      announce(item?.copiedLabel ?? copiedLabel);
      settle();
      (item ? item.oncopy : oncopy)?.(text);
    } catch (error) {
      failed = key;
      announce(item?.failedLabel ?? failedLabel);
      settle();
      (item ? item.onerror : onerror)?.(error);
    } finally {
      busy = null;
    }
  }

  function selectAll(event) {
    event.currentTarget?.select?.();
  }

  /* The block is not an input: focus selects its text, so a keyboard copy
     takes the whole message. */
  function selectBlock(event) {
    const sel = globalThis.getSelection?.();
    sel?.selectAllChildren?.(event.currentTarget);
  }

  const sharing = $derived(shareData(shown, { url: shareUrl, title: shareTitle }));

  /* The share sheet where there is one; the click then stops here so the
     menu stays shut. A refusal other than closing the sheet opens the menu. */
  function shareClick(event) {
    if (!shown || disabled) return;
    if (!canShareNatively(sharing)) return;
    event.stopPropagation();
    shareNatively(sharing).then(
      (outcome) => {
        if (outcome !== 'shared') return;
        announce(sharedLabel);
        settle();
        onshare?.('native');
      },
      () => {
        shareOpen = true;
      }
    );
  }

  function shareTo(how) {
    shareOpen = false;
    const links = shareLinks(shown, { url: shareUrl, title: shareTitle });
    if (how === 'whatsapp') globalThis.open?.(links.whatsapp, '_blank', 'noopener');
    else globalThis.location?.assign?.(links.email);
    announce(how === 'whatsapp' ? 'Opened WhatsApp' : 'Opened Email');
    settle();
    onshare?.(how);
  }

  function copyFromMenu() {
    shareOpen = false;
    copy('main');
  }
</script>

{#snippet copyWords(key = 'main', words = buttonLabel, item = null)}
  {#if copied === key}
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
    {item?.copiedLabel ?? copiedLabel}
  {:else if failed === key}
    {item?.failedLabel ?? failedLabel}
  {:else if busy === key && !isText(item ? item.value : value)}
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
    {words}
  {/if}
{/snippet}

{#snippet shareButton()}
  <Dropdown bind:open={shareOpen} position="bottom-end" class="copy-share">
    {#snippet trigger()}
      <Button
        tone="go"
        size={buttonSize}
        disabled={disabled || !shown}
        onclick={shareClick}
        data-copy-share=""
      >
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
          <circle cx="18" cy="5" r="3" />
          <circle cx="6" cy="12" r="3" />
          <circle cx="18" cy="19" r="3" />
          <path d="m8.59 13.51 6.83 3.98M15.41 6.51l-6.82 3.98" />
        </svg>
        {shareLabel}
      </Button>
    {/snippet}
    <DropdownItem onclick={() => shareTo('whatsapp')}>WhatsApp</DropdownItem>
    <DropdownItem onclick={() => shareTo('email')}>Email</DropdownItem>
    <DropdownItem onclick={copyFromMenu}>{buttonLabel}</DropdownItem>
  </Dropdown>
{/snippet}

{#if multiline}
  <div
    class="jera-copy-field jera-copy-block {className}"
    data-mode="block"
    aria-busy={busy !== null || undefined}
  >
    {#each extras as e, i (i)}
      {@const text = extraShown(e, i)}
      <div
        class="copy-text"
        class:mono={e.mono}
        role="textbox"
        aria-readonly="true"
        aria-label={e.label || undefined}
        tabindex="0"
        onfocus={selectBlock}
        data-testid={e.testid || undefined}
        data-copy-extra={i}
      ><span class="copy-body"
          >{#if text}{text}{:else}<span class="copy-placeholder">{e.placeholder ?? ''}</span>{/if}</span
        ></div>
    {/each}
    <div
      id={blockId}
      class="copy-text"
      class:mono
      role="textbox"
      aria-readonly="true"
      aria-multiline="true"
      aria-label={label || undefined}
      tabindex="0"
      onfocus={selectBlock}
      {...rest}
    ><span class="copy-body" class:folded={long && !expanded} style="--copy-lines: {lines}"
        >{#if shown}{shown}{:else}<span class="copy-placeholder">{placeholder}</span>{/if}</span
      ></div>
    <div class="copy-actions">
      {#if long}
        <Button
          tone="neutral"
          size="xs"
          aria-expanded={expanded}
          aria-controls={blockId}
          onclick={() => (expanded = !expanded)}
          class="copy-more"
        >
          {expanded ? showLessLabel : showAllLabel}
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
            <path d={expanded ? 'm18 15-6-6-6 6' : 'm6 9 6 6 6-6'} />
          </svg>
        </Button>
      {/if}
      <span class="copy-end">
        {#each extras as e, i (i)}
          <Button
            tone="neutral"
            size={buttonSize}
            {disabled}
            onclick={() => copy(i)}
            data-copy-button={i}
          >
            {@render copyWords(i, e.buttonLabel || 'Copy', e)}
          </Button>
        {/each}
        <Button tone="neutral" size={buttonSize} {disabled} onclick={() => copy('main')} data-copy-button="">
          {@render copyWords()}
        </Button>
        {#if share}{@render shareButton()}{/if}
      </span>
    </div>
    <span class="announce" role="status" aria-live="polite">{announcement}</span>
  </div>
{:else}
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
      onsubmit={() => copy('main')}
      onfocus={selectAll}
      class="copy-input"
      {...rest}
    >
      {@render copyWords()}
    </ButtonInput>
    {#if share}{@render shareButton()}{/if}
    <span class="announce" role="status" aria-live="polite">{announcement}</span>
  </div>
{/if}

<style>
  /* Its own size container, so the narrow-pane size follows the width the
     field has (the pane), never the window. Containment takes no width from
     content: it fills its parent. */
  .jera-copy-field {
    container-type: inline-size;
    display: flex;
    align-items: center;
    gap: var(--gap-row);
    width: 100%;
    min-width: 0;
  }

  /* The field takes the row; Share (when given) keeps its words. */
  .jera-copy-field > :global(.jera-button-input) {
    flex: 1 1 auto;
    min-width: 0;
  }

  .jera-copy-field :global(.copy-share) {
    flex-shrink: 0;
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

  /* The message block: the text to read, on the raised surface (a tonal
     fill, no border), its actions under it at the right. */
  .jera-copy-block {
    flex-direction: column;
    align-items: stretch;
    gap: var(--gap-bind);
  }

  .copy-text {
    margin: 0;
    padding: var(--space-6) var(--space-8);
    font-size: var(--text-sm);
    line-height: var(--line-read-sm);
    color: var(--color-base05);
    background: var(--color-base01);
    border-radius: var(--radius-default);
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    cursor: text;
    user-select: text;
  }

  /* An address: the mono face at the dense size, so the block reads as the
     link it is; it still wraps (never cut). */
  .copy-text.mono {
    font-family: var(--font-mono);
    font-size: var(--text-dense);
    line-height: var(--line-read-dense);
  }

  .copy-text:focus-visible {
    outline: none;
    box-shadow: var(--focus-ring-shadow);
  }

  .copy-body {
    display: block;
  }

  /* Folded to `lines` lines until Show all. The clamp sits on the text, not
     the padded block: clamped on the block, the next line showed half in its
     bottom padding (render check 2026-12-14). */
  .copy-body.folded {
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: var(--copy-lines);
    line-clamp: var(--copy-lines);
    overflow: hidden;
  }

  .copy-placeholder {
    color: var(--gray-9);
  }

  .copy-actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--gap-row);
  }

  .copy-end {
    display: inline-flex;
    align-items: center;
    gap: var(--gap-row);
    margin-left: auto;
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
