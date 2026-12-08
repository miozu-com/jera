<!--
  @component Sheet

  A bottom-sheet overlay built on the native <dialog> element. Because it uses
  showModal(), the sheet renders in the browser's top layer — it always paints
  above other overlays (menus, mega-menus) with no z-index management, and is
  viewport-anchored so it never overflows the top of the screen. Mobile-first.

  Slides up from the bottom on open, slides down on close. Drag/swipe the grab
  handle down past a threshold to dismiss. ESC + backdrop click also close.
  Stateless — the consumer owns `open` (bind it).

  `footer` (optional): actions pinned under the scrolling body (Apply, Clear),
  always in reach however long the content is. Without it the markup is
  unchanged.

  `side` (opt-in, rev 5): 'right' renders a full-height panel on the inline-end
  edge, `min(26rem, 100vw)` wide, sliding in from the right, no grab handle —
  a detail drawer on a desktop screen. Below 40rem it falls back to the bottom
  sheet, so the consumer never branches. 'bottom' (default) is unchanged.

  @example
  <Sheet bind:open={showSheet} ariaLabel="Workspaces">
    <nav>…</nav>
  </Sheet>
-->
<script>
  let {
    open = $bindable(false),
    closeOnBackdrop = true,
    closeOnEscape = true,
    showHandle = true,
    side = 'bottom',
    ariaLabel = '',
    children,
    footer,
    onclose = () => {},
    class: className = '',
    ...rest
  } = $props();

  let dialogEl = $state(null);
  let dragY = $state(0); // px the panel is currently dragged down
  let dragging = $state(false);
  let startY = 0;
  let capturedEl = null;
  let capturedPointerId = null;

  // Sync the bindable `open` with the native dialog's modal state.
  $effect(() => {
    if (!dialogEl) return;
    if (open && !dialogEl.open) {
      dialogEl.showModal();
    } else if (!open && dialogEl.open) {
      dialogEl.close();
    }
  });

  // Native close event (ESC, .close(), backdrop) — reset drag + notify consumer.
  function handleClose() {
    open = false;
    dragY = 0;
    onclose();
  }

  function handleCancel(e) {
    if (!closeOnEscape) e.preventDefault();
  }

  // A click whose target is the dialog itself is a backdrop click (children
  // sit inside .sheet-panel, so they never match).
  function handleBackdropClick(e) {
    if (closeOnBackdrop && e.target === dialogEl) dialogEl.close();
  }

  function close() {
    if (dialogEl?.open) dialogEl.close();
  }

  // ── Drag-to-dismiss on the grab handle ──────────────────────────────────
  const DISMISS_THRESHOLD = 80; // px dragged down before release dismisses

  function onHandleDown(e) {
    dragging = true;
    startY = e.clientY;
    capturedEl = e.currentTarget;
    capturedPointerId = e.pointerId;
    capturedEl.setPointerCapture?.(e.pointerId);
  }
  function onHandleMove(e) {
    if (!dragging) return;
    const dy = e.clientY - startY;
    dragY = dy > 0 ? dy : 0; // downward only; no rubber-band upward
  }
  function onHandleUp() {
    if (!dragging) return;
    dragging = false;
    // Release explicitly so capture never outlives the element (e.g. if the
    // sheet unmounts on a breakpoint change mid-drag).
    capturedEl?.releasePointerCapture?.(capturedPointerId);
    capturedEl = null;
    capturedPointerId = null;
    if (dragY > DISMISS_THRESHOLD) close();
    else dragY = 0; // snap back
  }
</script>

<dialog
  bind:this={dialogEl}
  class={['sheet', className]}
  class:sheet-dragging={dragging}
  class:sheet-right={side === 'right'}
  style="--sheet-y: {dragY}px"
  aria-label={ariaLabel || undefined}
  aria-modal="true"
  onclose={handleClose}
  oncancel={handleCancel}
  onclick={handleBackdropClick}
  {...rest}
>
  <div class="sheet-panel">
    {#if showHandle}
      <div
        class="sheet-handle-zone"
        role="button"
        tabindex="0"
        aria-label="Close; drag down to dismiss"
        onpointerdown={onHandleDown}
        onpointermove={onHandleMove}
        onpointerup={onHandleUp}
        onpointercancel={onHandleUp}
        onkeydown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            close();
          }
        }}
      >
        <span class="sheet-handle"></span>
      </div>
    {/if}
    <div class="sheet-body">
      {@render children?.()}
    </div>
    {#if footer}
      <div class="sheet-footer">
        {@render footer()}
      </div>
    {/if}
  </div>
</dialog>

<style>
  /* Native dialog → top layer. Full-screen, transparent layer; the visible
     surface is .sheet-panel pinned to the bottom. */
  dialog.sheet {
    position: fixed;
    inset: 0;
    width: 100%;
    height: 100dvh;
    max-width: 100%;
    max-height: 100dvh;
    margin: 0;
    padding: 0;
    border: none;
    background: transparent;
    overflow: hidden;
  }

  .sheet-panel {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    display: flex;
    flex-direction: column;
    max-height: 85dvh;
    background: var(--color-base01);
    border-top: var(--border-width-default) solid var(--color-base03);
    border-top-left-radius: var(--radius-lg);
    border-top-right-radius: var(--radius-lg);
    box-shadow: var(--shadow-2xl);
    padding-bottom: env(safe-area-inset-bottom, 0px);
    transform: translateY(var(--sheet-y, 0px));
    transition: transform var(--duration-base) ease-out;
  }

  /* Follow the finger 1:1 while dragging (no easing lag). */
  dialog.sheet.sheet-dragging .sheet-panel {
    transition: none;
  }

  /* Slide-up on open, slide-down on close (kept in top layer via allow-discrete). */
  @starting-style {
    dialog.sheet[open] .sheet-panel {
      transform: translateY(100%);
    }
  }
  dialog.sheet:not([open]) .sheet-panel {
    transform: translateY(100%);
  }
  dialog.sheet {
    transition:
      overlay var(--duration-base) ease-out allow-discrete,
      display var(--duration-base) ease-out allow-discrete;
  }

  /* Backdrop */
  dialog.sheet::backdrop {
    /* Lighter than before (80%, owner 2026-12-08): the page stays readable behind. */
    background: color-mix(in srgb, var(--color-base00) 55%, transparent);
    backdrop-filter: blur(3px);
    /* Closed: what the exit fades to (it stayed opaque and cut off before). */
    opacity: 0;
    transition:
      opacity var(--duration-base) ease-out,
      overlay var(--duration-base) ease-out allow-discrete,
      display var(--duration-base) ease-out allow-discrete;
  }
  dialog.sheet[open]::backdrop {
    opacity: 1;
  }
  @starting-style {
    dialog.sheet[open]::backdrop {
      opacity: 0;
    }
  }

  /* side="right": a full-height drawer from 40rem up; the bottom sheet below. */
  @media (min-width: 40rem) {
    dialog.sheet.sheet-right .sheet-panel {
      top: 0;
      left: auto;
      width: min(26rem, 100vw);
      max-height: none;
      border-top: none;
      border-inline-start: var(--border-width-default) solid var(--color-base03);
      border-radius: 0;
      transform: translateX(0);
    }
    @starting-style {
      dialog.sheet.sheet-right[open] .sheet-panel {
        transform: translateX(100%);
      }
    }
    dialog.sheet.sheet-right:not([open]) .sheet-panel {
      transform: translateX(100%);
    }
    dialog.sheet.sheet-right .sheet-handle-zone {
      display: none;
    }
  }

  .sheet-handle-zone {
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    padding: 0.625rem 0;
    cursor: grab;
    touch-action: none;
  }
  .sheet-handle-zone:active {
    cursor: grabbing;
  }

  .sheet-handle {
    width: 2.25rem;
    height: 0.25rem;
    border-radius: var(--radius-full);
    background: var(--color-base03);
  }

  .sheet-body {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    overscroll-behavior: contain;
  }

  .sheet-footer {
    display: flex;
    flex-shrink: 0;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-3);
    justify-content: flex-end;
    padding: var(--space-4) var(--space-6);
    border-top: var(--border-width-thin) solid var(--color-base02);
  }

  /* Honour reduced-motion: no slide, instant show/hide. */
  @media (prefers-reduced-motion: reduce) {
    .sheet-panel,
    dialog.sheet.sheet-dragging .sheet-panel {
      transition: none;
    }
  }
</style>
