<!--
  @component ScrollStrip

  A horizontal strip for things that can outgrow their row — tabs, chips,
  filters. When they do:

  - no scrollbar, so the row never grows taller and the layout never jumps;
  - each edge fades only while there is more content past it;
  - drag with the mouse to scroll (a click that did not move still clicks; a
    drag never fires the click it ended on);
  - a vertical mouse wheel scrolls it sideways;
  - the item matching `activeSelector` is scrolled into view, clear of the
    edge fade, on mount and whenever `activeKey` changes (instantly during
    first paint, smoothly after); it is re-revealed while the strip or its
    items resize (titles resolving, the pane settling) until the user scrolls
    the strip by hand.

  Mounting forces no layout: the first measure and reveal run from the
  ResizeObserver's first delivery, after the browser laid the frame out, and a
  later `activeKey` change reveals in one animation frame.

  Touch and trackpads scroll it natively. Keyboard focus moving onto an item
  scrolls it into view by the browser's own rules. Zero deps; one
  ResizeObserver, disconnected and its pending frame cancelled on destroy.

  @example
  <ScrollStrip activeSelector="[aria-selected='true']" role="tablist">
    {#each tabs as tab (tab.id)}<button role="tab" aria-selected={tab.id === active}>{tab.label}</button>{/each}
  </ScrollStrip>
-->
<script>
  import {fadePad, revealLeft} from './stripReveal.js';

  /**
   * @type {{
   *   gap?: string,
   *   fade?: string,
   *   activeSelector?: string,
   *   activeKey?: unknown,
   *   class?: string,
   *   children?: import('svelte').Snippet,
   *   [key: string]: unknown
   * }}
   */
  let {
    /** Space between items. */
    gap = '0.25rem',
    /** Width of the edge fade. */
    fade = '1.5rem',
    /** CSS selector of the item to keep in view (e.g. `[aria-selected='true']`). */
    activeSelector = '',
    /** Change this to re-run the scroll-into-view (e.g. the active tab's id). */
    activeKey = undefined,
    class: className = '',
    children,
    ...rest
  } = $props();

  let el = $state(null);
  let atStart = $state(true);
  let atEnd = $state(true);
  let dragging = $state(false);

  function measure() {
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    atStart = el.scrollLeft <= 1;
    atEnd = el.scrollLeft >= max - 1;
  }

  // ── keep the active item in view ──
  // `touched`: the user has scrolled the strip (pointer, wheel, touch or keys),
  // so resizes stop pulling it back. Input events rather than scroll events:
  // a strip that grows clamps its scrollLeft and fires a scroll nobody made.
  let ro = null;
  let touched = false;
  // The first second after mount is still first paint (tabs restored, titles
  // resolving): reveals in it jump instead of animating.
  let settled = false;
  let last = {client: -1, left: -1, width: -1};
  // Font sizes for the fade pad, read in a ResizeObserver delivery (after
  // layout, so the read forces nothing) and only again when the strip's width
  // changed there (a zoom or viewport change). `fontClient` -1: not read yet.
  let rootPx = 16;
  let ownPx = 16;
  let fontClient = -1;
  // The pending reveal frame of an `activeKey` change.
  let frame = 0;

  function readFonts() {
    rootPx = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    ownPx = parseFloat(getComputedStyle(el).fontSize) || rootPx;
    fontClient = el.clientWidth;
  }

  function reveal(behavior) {
    if (!el || !activeSelector) return;
    const item = el.querySelector(activeSelector);
    if (!item) return;
    const left = item.offsetLeft;
    const width = item.offsetWidth;
    last = {client: el.clientWidth, left, width};
    const to = revealLeft({
      left,
      width,
      pad: fadePad(fade, rootPx, ownPx),
      scrollLeft: el.scrollLeft,
      clientWidth: el.clientWidth
    });
    if (to !== null) el.scrollTo({left: to, behavior});
  }

  // Widths settle after the first reveal: follow them until the user scrolls.
  function followActive() {
    if (touched || !el || !activeSelector) return;
    const item = el.querySelector(activeSelector);
    if (!item) return;
    if (
      el.clientWidth !== last.client ||
      item.offsetLeft !== last.left ||
      item.offsetWidth !== last.width
    ) {
      reveal('auto');
    }
  }

  // Every delivery comes after the browser laid the frame out, so the reads
  // here force no layout. The first one does the mount reveal: `followActive`
  // reveals while `last` is unset.
  function onresize() {
    if (!el) return;
    if (el.clientWidth !== fontClient) readFonts();
    measure();
    followActive();
  }

  // Mount: only creates the observer (its first delivery measures and reveals).
  // No layout read in here: the new window's DOM was just written.
  $effect(() => {
    if (!el) return;
    ro = new ResizeObserver(onresize);
    ro.observe(el);
    for (const child of el.children) ro.observe(child);
    const settle = setTimeout(() => (settled = true), 1000);
    return () => {
      clearTimeout(settle);
      cancelAnimationFrame(frame);
      frame = 0;
      ro.disconnect();
      ro = null;
    };
  });

  // Every `activeKey` change (read so a change re-runs this) reveals in one
  // frame. Before the first delivery there is nothing to do: that delivery
  // reveals whatever is active then.
  $effect(() => {
    void activeKey;
    if (!el) return;
    // Items added since mount (restored tabs) must be watched too; observing an
    // already-observed element is a no-op.
    for (const child of el.children) ro?.observe(child);
    touched = false;
    if (fontClient === -1) return;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      frame = 0;
      reveal(settled ? 'smooth' : 'auto');
    });
    return () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };
  });

  function markTouched() {
    touched = true;
  }

  // ── drag to scroll (mouse only; touch and pens scroll natively) ──
  const THRESHOLD = 4;
  let startX = 0;
  let startLeft = 0;
  let pointerId = null;
  let moved = false;

  function onpointerdown(event) {
    markTouched();
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    if (el.scrollWidth <= el.clientWidth) return;
    pointerId = event.pointerId;
    startX = event.clientX;
    startLeft = el.scrollLeft;
    moved = false;
  }

  function onpointermove(event) {
    if (event.pointerId !== pointerId) return;
    const dx = event.clientX - startX;
    if (!moved) {
      if (Math.abs(dx) < THRESHOLD) return;
      moved = true;
      dragging = true;
      el.setPointerCapture(pointerId);
    }
    el.scrollLeft = startLeft - dx;
  }

  function end(event) {
    if (event.pointerId !== pointerId) return;
    if (el.hasPointerCapture?.(pointerId)) el.releasePointerCapture(pointerId);
    pointerId = null;
    dragging = false;
  }

  // A drag must not click the item it ended on.
  function onclickcapture(event) {
    if (!moved) return;
    moved = false;
    event.preventDefault();
    event.stopPropagation();
  }

  // Links and images start the browser's own drag (a ghost image), which
  // would steal the pointer from drag-to-scroll while the strip overflows.
  function ondragstart(event) {
    if (el.scrollWidth > el.clientWidth && event.target?.closest?.('a, img')) {
      event.preventDefault();
    }
  }

  // A plain vertical wheel scrolls sideways; a trackpad's own horizontal
  // delta is left alone.
  function onwheel(event) {
    markTouched();
    if (el.scrollWidth <= el.clientWidth) return;
    if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
    const before = el.scrollLeft;
    el.scrollLeft += event.deltaY;
    if (el.scrollLeft !== before) event.preventDefault();
  }
</script>

<div
  bind:this={el}
  class="jera-scroll-strip {className}"
  class:fade-start={!atStart}
  class:fade-end={!atEnd}
  class:dragging
  style:--strip-gap={gap}
  style:--strip-fade={fade}
  onscroll={measure}
  ontouchstart={markTouched}
  onkeydown={markTouched}
  {onpointerdown}
  {onpointermove}
  onpointerup={end}
  onpointercancel={end}
  onclickcapture={onclickcapture}
  {onwheel}
  {ondragstart}
  {...rest}
>
  {@render children?.()}
</div>

<style>
  .jera-scroll-strip {
    position: relative;
    display: flex;
    align-items: stretch;
    gap: var(--strip-gap);
    min-width: 0;
    overflow-x: auto;
    overflow-y: hidden;
    overscroll-behavior-x: contain;
    scrollbar-width: none;
    --fade-l: 0px;
    --fade-r: 0px;
    mask-image: linear-gradient(
      to right,
      transparent 0,
      #000 var(--fade-l),
      #000 calc(100% - var(--fade-r)),
      transparent 100%
    );
  }

  .jera-scroll-strip::-webkit-scrollbar {
    display: none;
  }

  .jera-scroll-strip.fade-start {
    --fade-l: var(--strip-fade);
  }

  .jera-scroll-strip.fade-end {
    --fade-r: var(--strip-fade);
  }

  .jera-scroll-strip.dragging {
    cursor: grabbing;
    user-select: none;
  }

  .jera-scroll-strip.dragging :global(*) {
    cursor: grabbing;
  }

  .jera-scroll-strip > :global(*) {
    flex: none;
  }
</style>
