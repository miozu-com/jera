/**
 * The status glyphs shared by Alert and Toast (owner 2026-12-09: one icon per
 * status everywhere). Lucide shapes in a 24 viewBox, drawn with
 * `fill="none" stroke="currentColor" stroke-width="2"` and round caps/joins,
 * the same family as the app's icons.
 *
 * info = circle with "i", success = circle with a check, warning = triangle
 * with "!", error = circle with "!" (not an X: an X next to a dismiss button
 * reads as "close"). The X here is only the dismiss glyph.
 *
 * Inner SVG markup (trusted, static): render with `{@html}` inside an
 * `<svg viewBox="0 0 24 24" …>`.
 */
export const STATUS_ICONS = Object.freeze({
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
  success: '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
  warning:
    '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
  error:
    '<circle cx="12" cy="12" r="10"/><path d="M12 8v4"/><path d="M12 16h.01"/>',
});

export const DISMISS_ICON = '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>';

/** Screen-reader role per status: problems interrupt, news waits its turn. */
export function statusRole(variant) {
  return variant === "error" || variant === "warning" ? "alert" : "status";
}
