<!-- An ActionRow with a glyph, a hint and forwarded attributes. -->
<script>
  import ActionRow from '../../src/components/primitives/ActionRow.svelte';
  import Glyph from './Glyph.svelte';

  let { withIcon = true, ...props } = $props();
</script>

{#snippet icon()}<Glyph size={14} />{/snippet}

<ActionRow icon={withIcon ? icon : undefined} {...props}>See all 13 actions</ActionRow>
