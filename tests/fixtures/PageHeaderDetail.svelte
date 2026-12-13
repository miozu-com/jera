<!-- PageHeader compact with a status line and a menu (`detail`), or plain compact. -->
<script>
  import PageHeader from '../../src/components/layout/PageHeader.svelte';

  let { detail = false, flush = false, level = undefined } = $props();
</script>

{#snippet menu()}<button type="button" aria-label="Shipment menu">menu</button>{/snippet}
{#snippet status()}<span class="words">Photos to review</span><span>Asked Dec 13</span>{/snippet}

{#if detail}
  <PageHeader size="compact" {flush} {level} title="Ponchos December" {menu} {status} />
{:else}
  <PageHeader size="compact" {flush} title="Ponchos December" />
{/if}
