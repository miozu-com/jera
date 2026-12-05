<!--
  @component Accordion

  Group container for collapsible sections. It owns one AccordionState and
  hands it to the children snippet; every AccordionItem takes it as the
  `accordion` prop (no context). An AccordionItem without the prop is a solo
  disclosure — inside an Accordion that is a mistake, and dev throws on it.

  The dev guard is a one-time DOM scan after mount (client only, Vite's
  `import.meta.env.DEV`). Blind spots: an item mounted later (async or lazily
  imported content) is never checked, and an item portaled out of the
  Accordion's subtree is invisible to it. Both render as silent solo sections.

  @example Single-open (default)
  <Accordion>
    {#snippet children(accordion)}
      <AccordionItem {accordion} title="Section 1">Content</AccordionItem>
      <AccordionItem {accordion} title="Section 2">Content</AccordionItem>
    {/snippet}
  </Accordion>

  @example Multiple open
  <Accordion bind:expanded={openIds} multiple>
    {#snippet children(accordion)}
      <AccordionItem {accordion} id="a" title="First">Content</AccordionItem>
      <AccordionItem {accordion} id="b" title="Second" badge="3">Content</AccordionItem>
    {/snippet}
  </Accordion>

  @example Flush + rail (opt-in): a numbered path inside a card that already has a fill
  <Accordion flush rail style="--accordion-rail-x: 0.75rem">
    {#snippet children(accordion)}
      <AccordionItem {accordion} title="Connect a store" size="lg" flush>
        {#snippet leading()}<span class="step">1</span>{/snippet}
        Content
      </AccordionItem>
      <AccordionItem {accordion} title="Add products" size="lg" flush>
        {#snippet leading()}<span class="step">2</span>{/snippet}
        Content
      </AccordionItem>
    {/snippet}
  </Accordion>

  Rail tokens (set on the Accordion or any ancestor): `--accordion-rail-color`
  (default base02; `transparent` hides it), `--accordion-rail-x` (the line's x
  from the item's left edge, default 0.75rem), `--accordion-rail-inset` (the gap
  kept above and below each trigger's vertical centre, default 0.875rem).
-->
<script module>
  export { AccordionState } from './accordion.svelte.js';
</script>

<script>
  import { untrack } from 'svelte';
  import { AccordionState } from './accordion.svelte.js';

  let {
    expanded = $bindable([]),
    multiple = false,
    /** Flush (opt-in): no fill, no radius, no clipping; for an accordion inside a card that already has a fill. */
    flush = false,
    /** Rail (opt-in): a static line joins each item's leading slot to the next item's (see the rail tokens above). */
    rail = false,
    /** Snippet `(accordion: AccordionState)` — pass `accordion` to each AccordionItem. */
    children,
    class: className = '',
    ...rest
  } = $props();

  // Created once with the initial props (that is what the server renders);
  // the effect below keeps it in step when the props change.
  const accordion = untrack(
    () =>
      new AccordionState({
        expanded,
        multiple,
        rail,
        onchange: (next) => {
          expanded = next;
        }
      })
  );

  $effect.pre(() => {
    accordion.sync({ expanded, multiple, rail });
  });

  let root = $state(null);

  // Dev guard for the 0.11 migration: an item left without {accordion} renders
  // as a solo disclosure and silently leaves the group. Client-only (it runs
  // after mount). Only items in the group's own flow count: a solo item nested
  // inside another item's body (its nearest item/accordion ancestor is that
  // item, not this root) is a deliberate inner disclosure.
  $effect(() => {
    if (!import.meta.env?.DEV || !root) return;
    const orphan = [...root.querySelectorAll('.accordion-item-solo')].find(
      (el) => el.parentElement?.closest('.jera-accordion, .accordion-item') === root
    );
    if (orphan) {
      throw new Error(
        'jera AccordionItem inside <Accordion> is missing the `accordion` prop. Use <Accordion>{#snippet children(accordion)}<AccordionItem {accordion} …/>{/snippet}</Accordion>.'
      );
    }
  });
</script>

<div
  bind:this={root}
  class="jera-accordion {className}"
  class:jera-accordion-flush={flush}
  {...rest}
>
  {@render children?.(accordion)}
</div>

<style>
  .jera-accordion {
    display: flex;
    flex-direction: column;
    border-radius: var(--radius-default);
    overflow: hidden;
    background: color-mix(in srgb, var(--color-base01) 60%, transparent);
  }

  /* Flush (opt-in): the card around it owns the fill; nothing clipped, so focus rings and the rail show whole. */
  .jera-accordion-flush {
    border-radius: 0;
    overflow: visible;
    background: transparent;
  }
</style>
