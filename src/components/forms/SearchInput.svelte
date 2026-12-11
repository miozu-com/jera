<!--
  @component SearchInput

  A search input with icon and clearable functionality.

  @example
  <SearchInput bind:value={query} placeholder="Search..." />

  @example With loading state
  <SearchInput bind:value={query} loading={isSearching} />

  @example Leading (opt-in): the chosen value's swatch in place of the magnifier; the field is then not a search landmark
  <SearchInput bind:value={colour}>
    {#snippet leading()}<ColorSwatch hex={hexOf(colour)} size="xs" aria-hidden="true" />{/snippet}
  </SearchInput>
-->
<script>
  import { cn } from '../../utils/cn.svelte.js';

  let {
    value = $bindable(''),
    placeholder = 'Search...',
    disabled = false,
    loading = false,
    error = false,
    size = 'md',
    class: className = '',
    oninput,
    onchange,
    onclear,
    // Bindable reference to the underlying <input>. Consumers can call
    // `inputEl.focus()` to programmatically take focus (e.g. for the
    // chat-route `f` keyboard shortcut). Optional — defaults to null.
    inputEl = $bindable(null),
    /** Snippet (opt-in): drawn in place of the magnifier (the loading spinner still wins); the field is
     *  then not a search landmark (a plain div), for a combobox that picks a value rather than searches. */
    leading,
    ...rest
  } = $props();

  function handleClear() {
    value = '';
    onclear?.();
  }

  function handleKeydown(e) {
    if (e.key === 'Escape' && value) {
      handleClear();
    }
  }
</script>

<!-- The icon slot, the input and the clear button, written once for both roots. -->
{#snippet field()}
  <span class="search-icon">
    {#if loading}
      <svg class="search-spinner" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <circle cx="12" cy="12" r="10" opacity="0.2" />
        <path d="M12 2a10 10 0 0 1 10 10" stroke-linecap="round" />
      </svg>
    {:else if leading}
      {@render leading()}
    {:else}
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="11" cy="11" r="8"></circle>
        <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
      </svg>
    {/if}
  </span>

  <input
    type="search"
    bind:value
    bind:this={inputEl}
    {placeholder}
    {disabled}
    class="search-field"
    onkeydown={handleKeydown}
    {oninput}
    {onchange}
    {...rest}
  />

  {#if value && !loading}
    <button
      type="button"
      class="search-clear"
      onclick={handleClear}
      aria-label="Clear search"
    >
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <line x1="18" y1="6" x2="6" y2="18"></line>
        <line x1="6" y1="6" x2="18" y2="18"></line>
      </svg>
    </button>
  {/if}
{/snippet}

{#if leading}
  <div class={cn('search-input', `search-input-${size}`, 'search-input-leading', error && 'search-input-error', className)}>
    {@render field()}
  </div>
{:else}
  <search class={cn('search-input', `search-input-${size}`, error && 'search-input-error', className)}>
    {@render field()}
  </search>
{/if}

<style>
  .search-input {
    position: relative;
    display: flex;
    align-items: center;
    width: 100%;
  }

  .search-icon {
    position: absolute;
    left: 0.75rem;
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--color-base04);
    pointer-events: none;
  }

  /* Leading (opt-in): the consumer's mark keeps its own colour. */
  .search-input-leading .search-icon {
    color: inherit;
  }

  @media (prefers-reduced-motion: no-preference) {
    .search-spinner {
      animation: spin 1s linear infinite;
    }

    @keyframes spin {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }
  }

  .search-field {
    width: 100%;
    padding: var(--space-4) var(--space-6);
    padding-left: 2.5rem;
    padding-right: 2.25rem;
    font-size: var(--text-sm);
    color: var(--color-base07);
    background: var(--color-base00);
    border: var(--border-width-thin) solid var(--color-base02);
    border-radius: var(--radius-md);
    transition: var(--transition-colors);
  }

  /* `xs` — 1.625rem/26px, the size the component's own scale documents and the
     one `Select` and `Input` already implement. Catalog was passing `sm` and
     then patching the height down to 26px from the page with
     `:global(.search-field)`, which meant the field first painted at jera's
     32px and dropped to 26px once the page's stylesheet landed — a visible
     height jump on every reload (reported 2026-09-26). */
  .search-input-xs .search-field {
    height: 1.625rem;
    padding: 0 var(--space-3);
    padding-left: 1.625rem;
    padding-right: 1.625rem;
    font-size: var(--text-xs);
  }

  .search-input-xs .search-icon {
    left: 0.4375rem;
  }

  .search-input-xs .search-icon svg {
    width: 13px;
    height: 13px;
  }

  .search-input-xs .search-clear {
    right: 0.1875rem;
  }

  .search-input-sm .search-field {
    height: 2rem;
    padding: 0 var(--space-4);
    padding-left: 1.75rem;
    padding-right: 1.75rem;
    font-size: var(--text-xs);
  }

  .search-input-sm .search-icon {
    left: 0.5rem;
  }

  .search-input-sm .search-icon svg {
    width: 14px;
    height: 14px;
  }

  .search-input-sm .search-clear {
    right: 0.25rem;
  }

  .search-input-lg .search-field {
    padding: var(--space-6) var(--space-8);
    padding-left: 3rem;
    padding-right: 2.75rem;
    font-size: var(--text-base);
  }

  .search-field::placeholder {
    color: var(--color-base04);
  }

  .search-field:focus-visible {
    outline: none;
    border-color: var(--color-base0D);
    box-shadow: var(--focus-ring-shadow);
  }

  .search-input-error .search-field {
    border-color: var(--color-base08);
  }

  .search-input-error .search-field:focus-visible {
    border-color: var(--color-base08);
    box-shadow: var(--focus-ring-shadow-error);
  }

  .search-field:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  /* Hide native search clear button */
  .search-field::-webkit-search-cancel-button {
    display: none;
  }

  .search-clear {
    position: absolute;
    right: 0.5rem;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0.25rem;
    background: transparent;
    border: none;
    border-radius: var(--radius-sm);
    color: var(--color-base04);
    cursor: pointer;
    transition: var(--transition-colors);
  }

  .search-clear:hover {
    color: var(--color-base05);
    background: var(--color-base02);
  }

  /* iOS Safari zooms the whole page when a control under 16px takes focus, and
     does not zoom back out — the page is left scrolled and oversized. On a chat
     composer that happens on every message sent from a phone. 16px is the
     documented threshold, so the rule meets it on touch pointers and leaves the
     mouse alone: `--text-sm` stays the design's size everywhere it is safe.
     Keyed on `pointer: coarse` rather than a width breakpoint, because the trap
     belongs to the input method and not to the viewport — a narrow desktop
     window has no zoom behaviour to avoid. */
  @media (pointer: coarse) {
    .search-field,
    .search-input-sm .search-field {
      font-size: max(16px, var(--text-sm));
    }
  }
</style>
