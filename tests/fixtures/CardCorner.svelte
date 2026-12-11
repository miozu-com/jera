<!-- A compact collapsible record (head, status, body, actions), with toggleCorner when set. -->
<script>
  import Card from '../../src/components/primitives/Card.svelte';

  let { collapsed = false, toggleCorner = false, toggleLabel = 'Poncho rojo', withStatus = true } = $props();
</script>

{#snippet head(folded)}<span class="row">Poncho rojo{folded ? ' · 12' : ''}</span>{/snippet}
{#snippet status(folded)}<span class="saved">{folded ? 'Folded' : 'Saved'}</span>{/snippet}
{#snippet actions()}<button type="button">Remove</button>{/snippet}

<Card
  density="compact"
  as="article"
  collapsible
  {collapsed}
  toggleCorner={toggleCorner || undefined}
  {toggleLabel}
  {head}
  status={withStatus ? status : undefined}
  {actions}
  id="product-a"
>
  <p>Body</p>
</Card>
