/**
 * ScrollStrip reveal arithmetic, pure so it has a unit test. The component
 * reads the DOM (after layout, in its ResizeObserver delivery) and passes the
 * numbers in; nothing here touches the DOM.
 */

/** The least room kept between the active item and the strip's edge, in px. */
export const MIN_PAD = 24;

/**
 * The edge pad in px: the fade width resolved to px, never under MIN_PAD.
 * `rem` resolves against the root font size the strip cached, `em` against the
 * strip's own font size, a bare number or `px` is taken as px.
 *
 * @param {string} fade any CSS length the strip was given (e.g. '1.5rem')
 * @param {number} rootPx the root element's font size in px
 * @param {number} ownPx the strip's own font size in px
 * @returns {number}
 */
export function fadePad(fade, rootPx, ownPx) {
  const text = String(fade ?? "").trim();
  const n = parseFloat(text);
  let px = 0;
  if (Number.isFinite(n)) {
    if (text.endsWith("rem")) px = n * (Number(rootPx) || 0);
    else if (text.endsWith("em")) px = n * (Number(ownPx) || 0);
    else px = n;
  }
  return Math.max(MIN_PAD, Number.isFinite(px) ? px : 0);
}

/**
 * Where to scroll so the item sits clear of the pad on both sides.
 *
 * @param {{left: number, width: number, pad: number, scrollLeft: number, clientWidth: number}} box
 * @returns {number | null} the scrollLeft to go to, or null when the item is in view
 */
export function revealLeft({ left, width, pad, scrollLeft, clientWidth }) {
  if (left - pad < scrollLeft) return left - pad;
  const right = left + width;
  if (right + pad > scrollLeft + clientWidth) return right + pad - clientWidth;
  return null;
}
