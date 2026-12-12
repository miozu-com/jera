<!-- A Link with a text child, for the server-render tests. -->
<script>
  import Link from '../../src/components/primitives/Link.svelte';

  let props = $props();
</script>

<Link {...props}>Change</Link>
