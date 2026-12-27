<!--
  @component TagInput
  file-size: justified -- one control: chip list, input, keyboard model and its variant styles share state; the length is the scoped CSS

  Tag/chip input with add/remove, deduplication, and variant colors.

  The field inside the chip row is a real text input with its own accessible
  name (`inputLabel`, falling back to `placeholder`), so a screen reader
  announces the group and the field separately. Adds, removals and rejected
  duplicates are announced through a polite live region.

  @example Basic usage
  <TagInput bind:tags={keywords} placeholder="Add keyword..." />

  @example Named for the surrounding setting
  <TagInput bind:tags={questions} label="Suggested questions" placeholder="Add a suggested question" />

  @example With variant and max
  <TagInput bind:tags={labels} variant="accent" maxTags={5} />

  @example Bounded per tag — an over-long tag is refused, never shortened
  <TagInput bind:tags={claims} maxTagLength={200} />

  @example With transform
  <TagInput bind:tags={tags} transform={t => t.toLowerCase().trim()} />

  @example With type-ahead suggestions (native datalist, no popover code)
  <TagInput bind:tags={materials} suggestions={['cotton', 'mesh fabric', 'polyester']} />

  @example Soft chips beside other chip fields (a quiet 12% accent tint, body text)
  <TagInput bind:tags={words} size="sm" tone="soft" placeholder="Any" filledPlaceholder="Add another" />

  Chips (2026-12-13 system, rev 9): the default variant draws a neutral chip,
  a base02 hairline on no fill, body ink at 400, the radius token, and a
  remove x centred in a target as tall as the chip with an accessible name
  (`Remove <tag>`). A colour variant keeps its 15% tint (`tone="tint"`). The
  box is the form standard: base02 border, base03 on hover, the focus ring,
  `--radius-default`; `sm` is 32 px and 40 px on a coarse pointer.
-->
<script>
  import { tagRejection } from './tagInput.rules.js';

  let {
    tags = $bindable([]),
    placeholder = 'Add tag...',
    /** The field's words once it holds a tag (e.g. `Add another`). Unset, the
        placeholder stays as it is; a placeholder such as `Any` would read as a
        value beside the chips, so a form that writes `Any` sets this. */
    filledPlaceholder = null,
    label = 'Tag input',
    inputLabel = null,
    variant = 'default',
    size = 'md',
    /** `outline`: a neutral chip, base02 hairline, no fill, body text (the
        default for `variant="default"`). `tint`: the chip in its variant
        colour at 15% with variant-coloured text (the default for a colour
        variant). `soft`: a 12% accent tint on the surface with body text, the
        chip a checklist or combobox field draws. */
    tone = null,
    maxTags = Infinity,
    maxTagLength = Infinity,
    disabled = false,
    duplicates = false,
    transform = null,
    /** Type-ahead values offered through the field's native `<datalist>` —
        e.g. an AI reading's detected materials. Picking one still goes
        through `addTag`'s own dedupe/length/limit checks; nothing about a
        suggestion bypasses them. */
    suggestions = [],
    onchange,
    class: className = '',
    ...rest
  } = $props();

  let inputValue = $state('');
  let inputRef = $state();
  /** Unique so two bounded TagInputs on one page don't share a description. */
  const lengthId = `tag-length-${crypto.randomUUID()}`;
  /** Unique per instance for the same reason — and so two TagInputs with
      different suggestion lists never share one datalist. */
  const suggestionsId = `tag-suggestions-${crypto.randomUUID()}`;
  /** Polite announcement for add / remove / a refused tag. */
  let announcement = $state('');

  const atLimit = $derived(tags.length >= maxTags);
  /** The chip surface: neutral outline unless a colour variant or a tone is asked for. */
  const chipTone = $derived(
    tone === 'soft' || tone === 'tint' || tone === 'outline' ? tone
    : variant === 'default' ? 'outline'
    : 'tint'
  );
  const fieldLabel = $derived(inputLabel || placeholder || 'Add tag');
  /** The visible placeholder: `filledPlaceholder` once a tag is in, when set. */
  const shownPlaceholder = $derived(
    tags.length > 0 && filledPlaceholder != null ? filledPlaceholder : placeholder
  );

  /**
   * The length of what the field is holding, measured as `addTag` measures it.
   *
   * Advisory. `addTag` asks `tagRejection` about the value *after* `transform`,
   * which is the one that would be stored and the one a server bound applies
   * to; a transform that changes length makes this counter and that refusal
   * disagree by exactly that much, and the refusal is the authority.
   */
  const typedLength = $derived(inputValue.trim().length);
  /**
   * A value the control would refuse for its length.
   *
   * Drawn, not enforced: there is no `maxlength` on the field below, because a
   * native one truncates pasted text to fit and says nothing, which would put
   * a silently shortened claim in the list — the exact outcome this prop was
   * added to prevent. The person can type or paste anything; the control says
   * plainly that it is past the bound, and refuses it at Enter with the two
   * numbers in the announcement.
   */
  const overLength = $derived(typedLength > maxTagLength);

  const variantColor = $derived({
    default: 'var(--color-base04)',
    accent: 'var(--color-base0E)',
    success: 'var(--color-base0B)',
    warning: 'var(--color-base0A)',
    error: 'var(--color-base08)'
  }[variant] || 'var(--color-base04)');

  function addTag() {
    let value = inputValue.trim();
    if (!value) return;
    if (transform) value = transform(value);
    if (!value) return;
    const refusal = tagRejection(value, { tags, maxTags, maxTagLength, duplicates });
    if (refusal) {
      if (refusal.clearsField) inputValue = '';
      announcement = refusal.message;
      return;
    }
    tags = [...tags, value];
    inputValue = '';
    announcement =
      tags.length >= maxTags ? `${value} added. Limit of ${maxTags} reached.` : `${value} added`;
    onchange?.(tags);
  }

  function removeTag(index) {
    const removed = tags[index];
    tags = tags.filter((_, i) => i !== index);
    announcement = `${removed} removed`;
    onchange?.(tags);
    inputRef?.focus();
  }

  function handleKeydown(e) {
    if (e.key === 'Enter') {
      e.preventDefault();
      addTag();
    } else if (e.key === 'Backspace' && !inputValue && tags.length > 0) {
      removeTag(tags.length - 1);
    }
  }
</script>

<div
  class="tag-input-container tag-input-{size} {className}"
  class:tag-input-disabled={disabled}
  class:tag-input-invalid={overLength}
  style="--_variant-color: {variantColor}"
  data-tone={chipTone}
  role="group"
  aria-label={label}
  onclick={() => inputRef?.focus()}
  {...rest}
>
  {#each tags as tag, i (tag + '-' + i)}
    <span class="tag-chip">
      <span class="tag-chip-text">{tag}</span>
      {#if !disabled}
        <button
          type="button"
          class="tag-remove"
          onclick={(e) => { e.stopPropagation(); removeTag(i); }}
          aria-label="Remove {tag}"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
      {/if}
    </span>
  {/each}

  {#if !disabled}
    <!-- The field stays mounted at the limit (readonly, not unmounted) so the
         caret does not fall back to <body> the moment the last tag is added —
         Backspace from here frees a slot. -->
    <input
      type="text"
      class="tag-field"
      bind:this={inputRef}
      bind:value={inputValue}
      onkeydown={handleKeydown}
      placeholder={atLimit ? '' : shownPlaceholder}
      readonly={atLimit}
      aria-label={fieldLabel}
      aria-invalid={overLength || undefined}
      aria-describedby={overLength ? lengthId : undefined}
      list={suggestions.length > 0 ? suggestionsId : undefined}
    />
    {#if suggestions.length > 0}
      <datalist id={suggestionsId}>
        {#each suggestions as suggestion (suggestion)}
          <option value={suggestion}></option>
        {/each}
      </datalist>
    {/if}
  {/if}

  {#if atLimit}
    <span class="tag-limit">{tags.length}/{maxTags}</span>
  {:else if overLength}
    <!-- Shown only past the bound, and showing the person's own number: they
         learn the limit at the moment it starts to matter, before they press
         Enter, and nothing was cut to produce the count. -->
    <span id={lengthId} class="tag-limit tag-limit--over">{typedLength}/{maxTagLength}</span>
  {/if}

  <span class="tag-status" role="status" aria-live="polite">{announcement}</span>
</div>

<style>
  .tag-input-container {
    display: flex;
    position: relative;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--gap-bind, 0.25rem);
    padding: var(--space-2, 0.25rem) var(--space-3, 0.375rem);
    min-height: 2.5rem;
    background-color: var(--color-base00);
    border: var(--border-width-default) solid var(--color-base02);
    border-radius: var(--radius-default, 0.25rem);
    cursor: text;
    transition: border-color var(--duration-fast), box-shadow var(--duration-fast);
  }

  .tag-input-container:hover:not(.tag-input-disabled) {
    border-color: var(--color-base03);
  }

  .tag-input-container:focus-within,
  .tag-input-container:focus-within:hover {
    border-color: var(--color-base0D);
    box-shadow: var(--focus-ring-shadow);
  }

  /* A value the control will refuse, marked the way every other jera form
     control marks one — base08 border, error focus ring. The value itself is
     untouched; only the chrome says so. */
  .tag-input-container.tag-input-invalid,
  .tag-input-container.tag-input-invalid:focus-within {
    border-color: var(--color-base08);
  }

  .tag-input-container.tag-input-invalid:focus-within {
    box-shadow: var(--focus-ring-shadow-error);
  }

  .tag-input-disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  /* Size scale. `sm` is the card and table control: 32 px, one line of 24 px
     chips inside it (1 px borders + 3 px padding-block), so it sits level with
     `Input size="sm"`. A coarse pointer gets 40 px, never a wide pane alone. */
  .tag-input-sm {
    padding: var(--space-1, 0.125rem) var(--space-2, 0.25rem);
    min-height: 2rem;
  }

  .tag-input-sm .tag-field {
    font-size: var(--text-xs, 0.75rem);
    line-height: var(--line-xs, 1.125rem);
  }

  @media (pointer: coarse) {
    .tag-input-sm {
      min-height: 2.5rem;
    }

    .tag-input-sm .tag-chip {
      min-height: 2rem;
    }

    /* 16 px, as in Input: iOS zooms the page into a smaller focused field. */
    .tag-input-sm .tag-field {
      font-size: max(16px, var(--text-sm, 0.875rem));
      line-height: var(--line-base, 1.5rem);
    }
  }

  .tag-chip {
    display: inline-flex;
    align-items: center;
    gap: 0;
    min-height: 1.5rem;
    padding: 0 0 0 var(--space-3, 0.375rem);
    border: var(--border-width-default) solid transparent;
    border-radius: var(--radius-default, 0.25rem);
    font-size: var(--text-xs, 0.75rem);
    line-height: var(--line-xs, 1.125rem);
    font-weight: var(--font-weight-normal, 400);
    background: color-mix(in srgb, var(--_variant-color) 15%, transparent);
    color: var(--_variant-color);
    /* A pasted URL or a long unbroken string must not push the chip past the
       row it shares with other chips — the row wraps, not this one chip. */
    min-width: 0;
    max-width: 100%;
  }

  .tag-input-disabled .tag-chip,
  .tag-chip:has(.tag-chip-text:only-child) {
    padding-inline-end: var(--space-3, 0.375rem);
  }

  /* Outline: the neutral chip of the 2026-12-13 system, a hairline and body
     ink, no fill. */
  [data-tone='outline'] .tag-chip {
    border-color: var(--color-base02);
    background: none;
    color: var(--color-base05);
  }

  /* Soft: the surface a checklist or combobox chip paints — a 12% accent tint
     on base00, body text, a quiet remove glyph. */
  [data-tone='soft'] .tag-chip {
    background: color-mix(in srgb, var(--color-base0D) 12%, var(--color-base00));
    color: var(--color-base05);
  }

  [data-tone='outline'] .tag-remove,
  [data-tone='soft'] .tag-remove {
    color: var(--color-base04);
    opacity: 1;
  }

  [data-tone='outline'] .tag-remove:hover,
  [data-tone='soft'] .tag-remove:hover {
    color: var(--color-base06);
    background: var(--color-base02);
  }

  .tag-chip-text {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  /* The x sits in a target as tall as the chip, its glyph on the text's
     centre line; the target keeps the chip's right edge. */
  .tag-remove {
    display: inline-flex;
    align-self: stretch;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    /* 24 px wide and at least the chip's 24 px tall: the WCAG 2.2 minimum
       target (2.5.8) without leaning on the spacing exception. */
    width: 1.5rem;
    min-height: 1.5rem;
    margin: 0;
    padding: 0;
    border: 0;
    border-radius: var(--radius-default, 0.25rem);
    background: transparent;
    color: inherit;
    cursor: pointer;
    opacity: 0.7;
    transition: opacity var(--duration-fast), background-color var(--duration-fast);
  }

  .tag-remove:hover {
    opacity: 1;
    background: color-mix(in srgb, var(--_variant-color) 20%, transparent);
  }

  .tag-remove:focus-visible {
    outline: none;
    box-shadow: var(--focus-ring-shadow);
  }

  .tag-remove svg {
    display: block;
    width: 0.75rem;
    height: 0.75rem;
  }

  .tag-field {
    flex: 1;
    min-width: 5rem;
    min-height: 1.5rem;
    padding: 0 var(--space-2, 0.25rem);
    border: 0;
    background: transparent;
    font-size: var(--text-sm, 0.875rem);
    line-height: var(--line-sm, 1.25rem);
    color: var(--color-base05);
    outline: none;
  }

  .tag-field:read-only {
    cursor: default;
  }

  .tag-field::placeholder {
    color: var(--gray-9, var(--color-base04));
  }

  .tag-limit {
    font-size: var(--text-xs, 0.75rem);
    line-height: var(--line-xs, 1.125rem);
    color: var(--color-base04);
    padding: 0 var(--space-2, 0.25rem);
    font-variant-numeric: tabular-nums;
  }

  .tag-limit--over {
    color: var(--color-base08);
  }

  /* Announcements are for assistive tech only — the chips themselves are the
     visible feedback. */
  .tag-status {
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
