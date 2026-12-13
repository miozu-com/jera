/**
 * CopyField's clipboard write, kept apart from the component so it can be
 * tested with a fake clipboard.
 *
 * `source` is a string, a promise of a string, or a function returning
 * either. A function is called inside the click, so a row can fetch the text
 * on demand. When the text is not known yet (a promise), the write must still
 * start inside the user's gesture or Safari refuses it: the promise goes into
 * a `ClipboardItem`, which the browser resolves itself. Where `ClipboardItem`
 * or `clipboard.write` is missing or refuses the item, the text is awaited and
 * written with `writeText` (Chromium and Firefox keep the gesture across one
 * await).
 *
 * Resolves to the text written; rejects when there is no clipboard, the text
 * is empty, or the browser refuses.
 */

/** @param {unknown} value */
function asText(value) {
  if (value === null || value === undefined) return "";
  return String(value);
}

/**
 * @param {string | Promise<string> | (() => string | Promise<string>)} source
 * @param {{clipboard?: any, ClipboardItem?: any}} [env]
 * @returns {Promise<string>}
 */
export async function copyToClipboard(source, env = {}) {
  const clipboard = env.clipboard ?? globalThis.navigator?.clipboard;
  const Item =
    "ClipboardItem" in env ? env.ClipboardItem : globalThis.ClipboardItem;
  if (!clipboard) throw new Error("clipboard_unavailable");

  const value = typeof source === "function" ? source() : source;

  if (value && typeof value.then === "function") {
    const text = Promise.resolve(value).then((resolved) => {
      const out = asText(resolved);
      if (!out) throw new Error("empty_value");
      return out;
    });
    if (Item && typeof clipboard.write === "function") {
      const blob = text.then((out) => new Blob([out], { type: "text/plain" }));
      try {
        await clipboard.write([new Item({ "text/plain": blob })]);
        return await text;
      } catch {
        /* A browser can have `write` and still refuse a promised item. When
           the text itself failed (empty, fetch refused), that error stands:
           `await text` rethrows it. Otherwise fall back to writeText. */
        const out = await text;
        await clipboard.writeText(out);
        return out;
      }
    }
    const out = await text;
    await clipboard.writeText(out);
    return out;
  }

  const out = asText(value);
  if (!out) throw new Error("empty_value");
  await clipboard.writeText(out);
  return out;
}

/** How long the button says "Copied", in ms. */
export const COPIED_MS = 2000;
