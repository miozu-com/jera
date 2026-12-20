<!--
  @component FactList

  Labelled facts as a description list: a grey label column and the value
  beside it, 14 px both, 12 px between rows. Facts are rows, never a run-on
  line joined by dots. An item with no value is not drawn, so a list with
  nothing to say renders nothing at all.

  The label column is `labelWidth` (default `--fact-label`, 9rem) and 7rem when
  the list's own width is under 35rem: it never stacks.

  The list is a size container (inline-size), so it takes its width from its
  parent, not its content: put it in block or stretch layout (it sets
  `width: 100%`). In a flex row or an `auto` grid column, give it a basis or
  a column of its own.

  @example
  <FactList
    items={[
      {label: 'Opened', value: 'Not yet'},
      {label: 'Works until', value: 'Jan 12, 2027', tone: 'warning', source: '3 days left'}
    ]}
  />

  @example Every label, filled or not (opt-in): an empty value still draws its row, the `value` snippet decides what an empty one shows
  <FactList items={terms} showEmpty>
    {#snippet value(item)}
      {#if item.value}{item.value}{:else}<Button size="xs" tone="neutral">Add</Button>{/if}
    {/snippet}
  </FactList>

  @example Custom value (a link, a mark)
  <FactList items={facts}>
    {#snippet value(item)}
      {#if item.href}<a href={item.href}>{item.value}</a>{:else}{item.value}{/if}
    {/snippet}
  </FactList>
-->
<script>
  let {
    /** Array<{label: string, value: any, tone?: 'default'|'warning'|'error'|'success'|'muted', source?: string}> */
    items = [],
    /** A CSS length for the label column; default var(--fact-label, 9rem). */
    labelWidth = '',
    /** Snippet (item, index): renders the value in place of its text. */
    value: valueSnippet,
    /** Draw an item whose value is empty too (opt-in): its label stays, the value cell is the snippet's, or empty. */
    showEmpty = false,
    class: className = '',
    style = '',
    ...rest
  } = $props();

  const TONES = ['warning', 'error', 'success', 'muted'];

  const filled = (item) =>
    item.value !== null && item.value !== undefined && item.value !== '' && item.value !== false;

  const shown = $derived((items ?? []).filter((item) => item && (showEmpty || filled(item))));

  const rootStyle = $derived(
    [labelWidth ? `--fact-list-label: ${labelWidth}` : '', style].filter(Boolean).join('; ') || undefined
  );
</script>

{#if shown.length > 0}
  <div class="jera-fact-list {className}" style={rootStyle} {...rest}>
    <dl class="facts">
      {#each shown as item, index (index)}
        <dt class="label">{item.label}</dt>
        <dd class="value" data-tone={TONES.includes(item.tone) ? item.tone : undefined}>
          <span class="value-text">
            {#if valueSnippet}{@render valueSnippet(item, index)}{:else}{item.value}{/if}
          </span>
          {#if item.source}
            <span class="source">{item.source}</span>
          {/if}
        </dd>
      {/each}
    </dl>
  </div>
{/if}

<style>
  /* The wrapper is the size container, so the narrow layout follows the
     list's own width (a pane), never the window. */
  .jera-fact-list {
    container-type: inline-size;
    /* Containment takes no width from content, so fill the parent (a block
       or stretch layout; in a flex row or an auto grid column give it a
       basis or a column of its own). */
    width: 100%;
    min-width: 0;
    max-width: var(--measure-form, 40rem);
  }

  .facts {
    display: grid;
    grid-template-columns: var(--fact-list-label, var(--fact-label, 9rem)) minmax(0, 1fr);
    gap: var(--gap-block, 0.75rem) var(--space-8, 1rem);
    margin: 0;
    font-size: var(--text-sm);
    line-height: var(--line-sm, 1.25rem);
  }

  @container (max-width: 35rem) {
    .facts {
      grid-template-columns: min(var(--fact-list-label, var(--fact-label, 9rem)), 7rem) minmax(0, 1fr);
    }
  }

  .label {
    min-width: 0;
    color: var(--color-base04);
    overflow-wrap: anywhere;
  }

  .value {
    display: flex;
    flex-direction: column;
    gap: var(--gap-bind, 0.25rem);
    min-width: 0;
    margin: 0;
    color: var(--color-base06);
    overflow-wrap: anywhere;
  }

  .value[data-tone='warning'] .value-text {
    font-weight: var(--font-weight-medium);
    color: color-mix(in oklab, var(--color-base09) 80%, var(--color-base05));
  }

  .value[data-tone='error'] .value-text {
    font-weight: var(--font-weight-medium);
    color: color-mix(in oklab, var(--color-base08) 80%, var(--color-base05));
  }

  .value[data-tone='success'] .value-text {
    color: color-mix(in oklab, var(--color-base0B) 80%, var(--color-base05));
  }

  .value[data-tone='muted'] .value-text {
    color: var(--color-base04);
  }

  .source {
    font-size: var(--text-dense);
    line-height: var(--line-dense, 1.125rem);
    color: var(--color-base04);
  }
</style>
