<!-- AccordionItem with leading, trailing and badge, and a summary line when `withSummary` is set: solo, or two lg flush items in an Accordion. -->
<script>
  import Accordion from '../../src/components/navigation/Accordion.svelte';
  import AccordionItem from '../../src/components/navigation/AccordionItem.svelte';

  let { withSummary = false, group = false, expanded = [], open = false } = $props();
</script>

{#snippet leading()}<span class="mark">1</span>{/snippet}
{#snippet trailing()}<span class="tag">Optional</span>{/snippet}
{#snippet summary(isOpen)}<b>2</b> products · {isOpen ? 'open' : 'folded'}{/snippet}

{#if group}
  <Accordion {expanded} flush>
    {#snippet children(accordion)}
      <AccordionItem
        {accordion}
        id="one"
        title="Products"
        size="lg"
        flush
        {leading}
        summary={withSummary ? summary : undefined}>Body one</AccordionItem
      >
      <AccordionItem {accordion} id="two" title="Send" size="lg" flush summary={withSummary ? summary : undefined}
        >Body two</AccordionItem
      >
    {/snippet}
  </Accordion>
{:else}
  <AccordionItem
    id="solo"
    title="Products"
    badge="3"
    expanded={open}
    {leading}
    {trailing}
    summary={withSummary ? summary : undefined}>Body</AccordionItem
  >
{/if}
