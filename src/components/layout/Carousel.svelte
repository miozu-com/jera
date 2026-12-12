<!--
  @component Carousel

  A horizontal scroll-snap track with one active slide. It has no pager of its
  own: wire jera `Tabs` to it (`idPrefix` here is the tabs' `panelId` stem,
  `tabIdPrefix` the tabs' `idPrefix`), so every slide is named on screen and
  none hides behind a dot.

  - `scroll-snap-type: x mandatory`, `scroll-snap-stop: always`, no visible
    scrollbar; slides stretch to one height.
  - Every slide but the active one is `inert`: out of the tab order and the
    accessibility tree.
  - A swipe is read by one IntersectionObserver rooted on the track
    (threshold 0.6), disconnected on destroy. No scroll listener, no timer, no
    animation frame loop, and no autoplay: nothing moves on its own.
  - Setting `active` scrolls there, smoothly, or at once under reduced motion.
  - Server render: the first slide is in view at scroll position 0.

  @example
  <Tabs tabs={jobs} bind:active idPrefix="job-tab" label="Jobs" />
  <Carousel items={jobs} bind:active idPrefix="job" tabIdPrefix="job-tab" label="Jobs" peek="16px">
    {#snippet slide(item, {active})}<JobCard {item} />{/snippet}
  </Carousel>
-->
<script>
  /**
   * @type {{
   *   items: Array<{id: string, label?: string}>,
   *   active?: string,
   *   slide: import('svelte').Snippet<[any, {active: boolean, index: number}]>,
   *   label: string,
   *   idPrefix?: string,
   *   tabIdPrefix?: string,
   *   peek?: string,
   *   gap?: string,
   *   onchange?: (id: string) => void,
   *   class?: string,
   *   [key: string]: unknown
   * }}
   */
  let {
    items = [],
    active = $bindable(),
    slide,
    label,
    idPrefix = '',
    tabIdPrefix = '',
    peek = '0px',
    gap = 'var(--space-4, 1rem)',
    onchange = undefined,
    class: className = '',
    ...rest
  } = $props();

  let track = $state(null);

  const current = $derived(
    items.some(item => item.id === active) ? active : (items[0]?.id ?? undefined)
  );

  const slideId = id => (idPrefix ? `${idPrefix}-${id}` : undefined);

  /** The slide the track was last sent to or settled on. */
  let seen = undefined;
  /** A slide the track is scrolling to for `active`: slides passed on the way are not a swipe. */
  let heading = null;

  function reducedMotion() {
    return (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true
    );
  }

  // `active` → the track's position. The first run (no `seen` yet) jumps: the
  // page opens on that slide, it does not slide there.
  $effect(() => {
    const id = current;
    if (!track || id === undefined) return;
    const first = seen === undefined;
    if (id === seen) return;
    seen = id;
    const index = items.findIndex(item => item.id === id);
    const el = track.children[index];
    if (!el) return;
    const left = el.offsetLeft - track.offsetLeft;
    if (Math.abs(track.scrollLeft - left) < 1) return;
    heading = id;
    track.scrollTo({left, behavior: first || reducedMotion() ? 'auto' : 'smooth'});
  });

  // A swipe → `active`. One observer on the track; a slide 60% in view is the one.
  $effect(() => {
    if (!track || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      records => {
        for (const record of records) {
          if (!record.isIntersecting) continue;
          const id = /** @type {HTMLElement} */ (record.target).dataset.slideId;
          if (heading !== null) {
            // On the way to `active`: only its arrival counts, and it ends the trip.
            if (id === heading) heading = null;
            continue;
          }
          if (!id || id === seen) continue;
          seen = id;
          active = id;
          onchange?.(id);
        }
      },
      {root: track, threshold: 0.6}
    );
    for (const child of track.children) io.observe(child);
    return () => io.disconnect();
  });
</script>

<div
  class="carousel {className}"
  role="region"
  aria-label={label}
  style:--carousel-peek={peek}
  style:--carousel-gap={gap}
  bind:this={track}
  {...rest}
>
  {#each items as item, index (item.id)}
    {@const on = item.id === current}
    <div
      class="carousel-slide"
      id={slideId(item.id)}
      data-slide-id={item.id}
      data-active={on || undefined}
      role={tabIdPrefix ? 'tabpanel' : 'group'}
      aria-labelledby={tabIdPrefix ? `${tabIdPrefix}-${item.id}` : undefined}
      aria-roledescription={tabIdPrefix ? undefined : 'slide'}
      aria-label={tabIdPrefix ? undefined : item.label}
      inert={!on}
    >
      {@render slide(item, {active: on, index})}
    </div>
  {/each}
</div>

<style>
  .carousel {
    display: grid;
    grid-auto-flow: column;
    grid-auto-columns: calc(100% - var(--carousel-peek, 0px));
    gap: var(--carousel-gap);
    align-items: stretch;
    min-width: 0;
    overflow-x: auto;
    overflow-y: hidden;
    overscroll-behavior-x: contain;
    scroll-snap-type: x mandatory;
    scrollbar-width: none;
  }

  .carousel::-webkit-scrollbar {
    display: none;
  }

  .carousel-slide {
    display: flex;
    flex-direction: column;
    min-width: 0;
    scroll-snap-align: start;
    scroll-snap-stop: always;
  }

  /* A slide's content fills it, so every slide in the track has one height. */
  .carousel-slide > :global(*) {
    flex: 1 1 auto;
  }
</style>
