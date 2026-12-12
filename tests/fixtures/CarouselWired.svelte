<!-- A Carousel of three slides, each showing its own id and state. -->
<script>
  import Carousel from '../../src/components/layout/Carousel.svelte';

  let { active = undefined, ...props } = $props();
  const items = [
    {id: 'companies', label: 'Companies'},
    {id: 'suppliers', label: 'Suppliers'},
    {id: 'quotes', label: 'Quotes'}
  ];
</script>

<Carousel {items} {active} label="What I can do" {...props}>
  {#snippet slide(item, {active: on, index})}<p class="s">{item.id}:{on}:{index}</p>{/snippet}
</Carousel>
