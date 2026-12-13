<!--
  @component SectionHeader

  The head of a section on a read page: the section title (16/24, 600), a
  quiet count or note beside it (13 px grey), actions at the end, and an
  optional line of figures under it. Put it first in a section whose own gap
  is `--gap-block`; it carries no outer margin.

  @example
  <section>
    <SectionHeader title="Products" count={3} level="h4" />
    …
  </section>

  @example Note, actions and figures
  <SectionHeader title="Products" level="h4">
    {#snippet meta()}3, added by the supplier{/snippet}
    {#snippet actions()}<Button variant="ghost" iconOnly aria-label="Products menu">…</Button>{/snippet}
    {#snippet figures()}<span><b>2</b> to review</span><span><b>48</b> pieces</span>{/snippet}
  </SectionHeader>
-->
<script>
  let {
    title = '',
    /** A quiet count beside the title (number or short string); 0 is drawn, null is not. */
    count = null,
    /** 'h2' | 'h3' | 'h4' | 'h5'. The section title's heading level. */
    level = 'h3',
    /** id on the heading, for `aria-labelledby` on the section. */
    headingId = undefined,
    /** Snippet: a note beside the title (after the count). */
    meta,
    /** Snippet: actions at the end of the title line. */
    actions,
    /** Snippet: one line of figures under the title. */
    figures,
    class: className = '',
    ...rest
  } = $props();

  const LEVELS = ['h2', 'h3', 'h4', 'h5'];
  const tag = $derived(LEVELS.includes(level) ? level : 'h3');
  const hasCount = $derived(count !== null && count !== undefined && count !== '');
</script>

<div class="jera-section-header {className}" {...rest}>
  <div class="line">
    <svelte:element this={tag} class="title" id={headingId}>{title}</svelte:element>
    {#if hasCount}
      <span class="note count">{count}</span>
    {/if}
    {#if meta}
      <span class="note">{@render meta()}</span>
    {/if}
    {#if actions}
      <div class="actions">{@render actions()}</div>
    {/if}
  </div>
  {#if figures}
    <div class="figures">{@render figures()}</div>
  {/if}
</div>

<style>
  .jera-section-header {
    display: flex;
    flex-direction: column;
    gap: var(--gap-bind, 0.25rem);
    min-width: 0;
  }

  .line {
    display: flex;
    align-items: center;
    gap: var(--gap-row, 0.5rem);
    min-width: 0;
    min-height: var(--line-base, 1.5rem);
  }

  .title {
    min-width: 0;
    margin: 0;
    font-size: var(--text-base);
    line-height: var(--line-base, 1.5rem);
    font-weight: var(--font-weight-semibold);
    color: var(--color-base06);
    overflow-wrap: anywhere;
  }

  .note {
    min-width: 0;
    font-size: var(--text-dense);
    line-height: var(--line-dense, 1.125rem);
    font-weight: var(--font-weight-normal);
    color: var(--color-base04);
    font-variant-numeric: tabular-nums;
  }

  /* Actions sit on the title's line; a 32 px icon button does not push the
     line taller than the title. */
  .actions {
    display: flex;
    align-items: center;
    gap: var(--gap-row, 0.5rem);
    margin-left: auto;
    margin-block: calc(-1 * var(--space-2, 0.25rem));
    flex-shrink: 0;
  }

  .figures {
    display: flex;
    flex-wrap: wrap;
    gap: var(--gap-bind, 0.25rem) var(--space-6, 0.75rem);
    font-size: var(--text-sm);
    line-height: var(--line-sm, 1.25rem);
    color: var(--color-base04);
  }

  .figures :global(b),
  .figures :global(strong) {
    margin-right: var(--space-2, 0.25rem);
    font-weight: var(--font-weight-semibold);
    color: var(--color-base06);
    font-variant-numeric: tabular-nums;
  }
</style>
