<!-- AccordionItem size="row" flush: the closed settings row with its summary. -->
<script>
  import AccordionItem from '../../src/components/navigation/AccordionItem.svelte';

  let { open = false } = $props();
</script>

{#snippet summary()}Any photos, at least one · page in Spanish{/snippet}

<AccordionItem id="settings" title="Settings" size="row" flush expanded={open} {summary}>Options</AccordionItem>
