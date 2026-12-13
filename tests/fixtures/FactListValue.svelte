<!-- FactList with a value snippet that draws a link for items carrying an href. -->
<script>
  import FactList from '../../src/components/primitives/FactList.svelte';

  let { items = [] } = $props();
</script>

<FactList {items}>
  {#snippet value(item)}
    {#if item.href}<a href={item.href}>{item.value}</a>{:else}{item.value}{/if}
  {/snippet}
</FactList>
