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

/**
 * Share (CopyField `share`). The text is the message itself; `url` is added
 * only when the text does not already carry it, so a share sheet or a chat
 * app never shows the address twice. Nothing here logs or stores the text.
 *
 * @param {string} text
 * @param {{url?: string|null, title?: string|null}} [opts]
 * @returns {{text: string, url?: string, title?: string}}
 */
export function shareData(text, { url = null, title = null } = {}) {
  const out = asText(text);
  /** @type {{text: string, url?: string, title?: string}} */
  const data = { text: out };
  if (url && !out.includes(url)) data.url = url;
  if (title) data.title = title;
  return data;
}

/**
 * Whether the browser's own share sheet takes this data (`navigator.share`,
 * and `canShare` when the browser has it): mobile, Safari, Edge. Elsewhere
 * CopyField opens its menu (WhatsApp, Email, Copy).
 *
 * @param {{text: string, url?: string, title?: string}} data
 * @param {{navigator?: any}} [env]
 */
export function canShareNatively(data, env = {}) {
  const nav = "navigator" in env ? env.navigator : globalThis.navigator;
  if (!nav || typeof nav.share !== "function") return false;
  if (typeof nav.canShare !== "function") return true;
  try {
    return Boolean(nav.canShare(data));
  } catch {
    return false;
  }
}

/**
 * The menu's addresses: WhatsApp (`wa.me`, the person is picked there) and
 * Email (`mailto:`, subject when given). The body is the text with the url
 * on its own line when the text does not carry it already.
 *
 * @param {string} text
 * @param {{url?: string|null, title?: string|null}} [opts]
 * @returns {{whatsapp: string, email: string}}
 */
export function shareLinks(text, opts = {}) {
  const data = shareData(text, opts);
  const body = data.url ? `${data.text}\n\n${data.url}` : data.text;
  const subject = data.title
    ? `subject=${encodeURIComponent(data.title)}&`
    : "";
  return {
    whatsapp: `https://wa.me/?text=${encodeURIComponent(body)}`,
    email: `mailto:?${subject}body=${encodeURIComponent(body)}`,
  };
}

/**
 * Opens the share sheet. Resolves `"shared"`, or `"cancelled"` when the
 * person closed the sheet (AbortError); rejects on any other refusal, so the
 * caller can offer the menu instead. Must run inside the click: the text is
 * already known (the field shows it), nothing is awaited before `share`.
 *
 * @param {{text: string, url?: string, title?: string}} data
 * @param {{navigator?: any}} [env]
 * @returns {Promise<"shared"|"cancelled">}
 */
export async function shareNatively(data, env = {}) {
  const nav = "navigator" in env ? env.navigator : globalThis.navigator;
  if (!nav || typeof nav.share !== "function")
    throw new Error("share_unavailable");
  try {
    await nav.share(data);
    return "shared";
  } catch (error) {
    if (error && /** @type {any} */ (error).name === "AbortError")
      return "cancelled";
    throw error;
  }
}
