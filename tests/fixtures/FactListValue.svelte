<!-- FactList with a value snippet that draws a link for items carrying an href. -->
<script>
  import FactList from '../../src/components/primitives/FactList.svelte';

  let { items = [], showEmpty = false } = $props();
</script>

<FactList {items} {showEmpty}>
  {#snippet value(item)}
    {#if item.href}<a href={item.href}>{item.value}</a>{:else}{item.value}{/if}
  {/snippet}
</FactList>
