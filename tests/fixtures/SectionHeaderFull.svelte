<!-- SectionHeader with every snippet, or none: `full` switches meta, actions and figures on. -->
<script>
  import SectionHeader from '../../src/components/layout/SectionHeader.svelte';

  let { full = false, ...props } = $props();
</script>

{#snippet meta()}added by the supplier{/snippet}
{#snippet actions()}<button type="button" aria-label="Products menu">menu</button>{/snippet}
{#snippet figures()}<span><b>2</b>to review</span><span><b>48</b>pieces</span>{/snippet}

{#if full}
  <SectionHeader {...props} {meta} {actions} {figures} />
{:else}
  <SectionHeader {...props} />
{/if}
