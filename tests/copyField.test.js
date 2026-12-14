/**
 * CopyField: the clipboard write (string, promise, function; ClipboardItem
 * inside the gesture, writeText fallback, refusals) against a fake
 * clipboard, and the server render (read-only field with its name, the
 * button's words and variant, the polite live region).
 */

import "./helpers/svelte-server.js";
import { test } from "node:test";
import assert from "node:assert/strict";
import { render } from "svelte/server";
import { readFileSync } from "node:fs";

const { copyToClipboard, COPIED_MS, shareData, canShareNatively, shareLinks, shareNatively } = await import("../src/components/forms/copyField.js");
const { default: CopyField } = await import("../src/components/forms/CopyField.svelte");

function fakeClipboard({ withWrite = true } = {}) {
  const calls = [];
  const clipboard = {
    writeText: async (text) => calls.push(["writeText", text]),
  };
  if (withWrite) {
    clipboard.write = async (items) => {
      calls.push(["write-start", items.length]);
      const blob = await items[0].parts["text/plain"];
      calls.push(["write", await blob.text()]);
    };
  }
  class Item {
    constructor(parts) {
      this.parts = parts;
    }
  }
  return { clipboard, Item, calls };
}

test("a string is written with writeText", async () => {
  const { clipboard, Item, calls } = fakeClipboard();
  assert.equal(await copyToClipboard("https://x.test/i/abc/", { clipboard, ClipboardItem: Item }), "https://x.test/i/abc/");
  assert.deepEqual(calls, [["writeText", "https://x.test/i/abc/"]]);
});

test("a promise goes into a ClipboardItem, the write starting before it resolves", async () => {
  const { clipboard, Item, calls } = fakeClipboard();
  let resolve;
  const pending = new Promise((r) => (resolve = r));
  const done = copyToClipboard(pending, { clipboard, ClipboardItem: Item });
  await Promise.resolve();
  assert.deepEqual(calls, [["write-start", 1]], "the write started inside the gesture");
  resolve("https://x.test/i/later/");
  assert.equal(await done, "https://x.test/i/later/");
  assert.deepEqual(calls.at(-1), ["write", "https://x.test/i/later/"]);
});

test("a function is called inside the click; its promise is written the same way", async () => {
  const { clipboard, Item, calls } = fakeClipboard();
  let called = 0;
  const text = await copyToClipboard(
    () => {
      called += 1;
      return Promise.resolve("fetched");
    },
    { clipboard, ClipboardItem: Item }
  );
  assert.equal(called, 1);
  assert.equal(text, "fetched");
  assert.deepEqual(calls.at(-1), ["write", "fetched"]);
});

test("without ClipboardItem the promise is awaited and written as text", async () => {
  const { clipboard, calls } = fakeClipboard({ withWrite: false });
  assert.equal(await copyToClipboard(Promise.resolve("late"), { clipboard, ClipboardItem: undefined }), "late");
  assert.deepEqual(calls, [["writeText", "late"]]);
});

test("refusals: no clipboard, an empty text, a rejected fetch", async () => {
  await assert.rejects(copyToClipboard("x", { clipboard: null }), /clipboard_unavailable/);
  const { clipboard, Item } = fakeClipboard();
  await assert.rejects(copyToClipboard("", { clipboard, ClipboardItem: Item }), /empty_value/);
  await assert.rejects(copyToClipboard(Promise.resolve(""), { clipboard, ClipboardItem: Item }), /empty_value/);
  await assert.rejects(copyToClipboard(() => Promise.reject(new Error("link_unrecoverable")), { clipboard, ClipboardItem: Item }), /link_unrecoverable/);
});

test("Copied shows for two seconds", () => {
  assert.equal(COPIED_MS, 2000);
});

const clean = (b) => b.replace(/<!--[^>]*-->/g, "").replace(/ svelte-[a-z0-9]+/g, "");

test("render: a read-only field named by label, the value shown, the button's words", () => {
  const body = clean(render(CopyField, { props: { value: "https://x.test/i/abc/", label: "Link for Nancy", buttonLabel: "Copy link" } }).body);
  const input = body.match(/<input[^>]*>/)[0];
  assert.match(input, /\sreadonly/);
  assert.match(input, /aria-label="Link for Nancy"/);
  assert.match(input, /value="https:\/\/x.test\/i\/abc\/"/);
  assert.match(input, /copy-input/);
  assert.match(body, /Copy link\s*<\/button>/);
  assert.match(body, /<span class="announce" role="status" aria-live="polite"><\/span>/);
});

test("render: variant picks the button (solid or outline, nothing else)", () => {
  const solid = clean(render(CopyField, { props: { value: "a", variant: "solid" } }).body);
  assert.match(solid, /data-variant="solid"/);
  assert.match(solid, /<button[^>]*class="jera-btn solid sm/);
  const other = clean(render(CopyField, { props: { value: "a", variant: "loud" } }).body);
  assert.match(other, /data-variant="outline"/);
  assert.match(other, /<button[^>]*class="jera-btn outline sm/);
});

test("render: a function value shows the placeholder, not the function", () => {
  const body = clean(render(CopyField, { props: { value: () => "x", placeholder: "Link hidden until copied" } }).body);
  const input = body.match(/<input[^>]*>/)[0];
  assert.match(input, /placeholder="Link hidden until copied"/);
  assert.doesNotMatch(input, /value="\(\) =>/);
});

test("a refused ClipboardItem falls back to writeText", async () => {
  const calls = [];
  const clipboard = {
    write: async () => {
      throw new Error("NotAllowedError");
    },
    writeText: async (text) => calls.push(["writeText", text]),
  };
  class Item {
    constructor(parts) {
      this.parts = parts;
    }
  }
  assert.equal(await copyToClipboard(() => Promise.resolve("fallback"), { clipboard, ClipboardItem: Item }), "fallback");
  assert.deepEqual(calls, [["writeText", "fallback"]]);
});

test("a failed fetch is not hidden by the fallback", async () => {
  const calls = [];
  const clipboard = {
    write: async (items) => {
      await items[0].parts["text/plain"];
    },
    writeText: async (text) => calls.push(["writeText", text]),
  };
  class Item {
    constructor(parts) {
      this.parts = parts;
    }
  }
  await assert.rejects(copyToClipboard(() => Promise.reject(new Error("link_unrecoverable")), { clipboard, ClipboardItem: Item }), /link_unrecoverable/);
  await assert.rejects(copyToClipboard(Promise.resolve(""), { clipboard, ClipboardItem: Item }), /empty_value/);
  assert.deepEqual(calls, []);
});

test("CSS: 40 px controls follow the field's own width (container), and touch", () => {
  const src = readFileSync(new URL("../src/components/forms/CopyField.svelte", import.meta.url), "utf8");
  assert.match(src, /\.jera-copy-field \{\s*container-type: inline-size;/);
  assert.match(src, /@container \(max-width: 35rem\) \{\s*\.jera-copy-field :global\(\.copy-input\)/);
  assert.match(src, /@media \(pointer: coarse\)/);
  assert.doesNotMatch(src, /@media \(max-width: 35rem\)/);
});

test("share data: the text, the url only when the text does not carry it, the title", () => {
  assert.deepEqual(shareData("Hola https://x.test/i/a/", { url: "https://x.test/i/a/" }), { text: "Hola https://x.test/i/a/" });
  assert.deepEqual(shareData("Hola", { url: "https://x.test/i/a/", title: "Ponchos" }), { text: "Hola", url: "https://x.test/i/a/", title: "Ponchos" });
});

test("share: the sheet only where navigator.share takes the data", () => {
  const data = { text: "Hola" };
  assert.equal(canShareNatively(data, { navigator: {} }), false, "no navigator.share: the menu");
  assert.equal(canShareNatively(data, { navigator: undefined }), false);
  assert.equal(canShareNatively(data, { navigator: { share: async () => {} } }), true);
  assert.equal(canShareNatively(data, { navigator: { share: async () => {}, canShare: () => false } }), false);
  assert.equal(canShareNatively(data, { navigator: { share: async () => {}, canShare: () => { throw new Error("x"); } } }), false);
});

test("share menu addresses: WhatsApp and Email carry the whole text, encoded", () => {
  const links = shareLinks("Hola Nancy\n\nhttps://x.test/i/a/", { title: "33 ponchos" });
  assert.equal(links.whatsapp, "https://wa.me/?text=Hola%20Nancy%0A%0Ahttps%3A%2F%2Fx.test%2Fi%2Fa%2F");
  assert.equal(links.email, "mailto:?subject=33%20ponchos&body=Hola%20Nancy%0A%0Ahttps%3A%2F%2Fx.test%2Fi%2Fa%2F");
  assert.equal(shareLinks("Hola", { url: "https://x.test/i/a/" }).email, "mailto:?body=Hola%0A%0Ahttps%3A%2F%2Fx.test%2Fi%2Fa%2F");
});

test("share sheet: shared, cancelled (AbortError), any other refusal rejects", async () => {
  const seen = [];
  assert.equal(await shareNatively({ text: "a" }, { navigator: { share: async (d) => seen.push(d) } }), "shared");
  assert.deepEqual(seen, [{ text: "a" }]);
  const abort = Object.assign(new Error("closed"), { name: "AbortError" });
  assert.equal(await shareNatively({ text: "a" }, { navigator: { share: async () => { throw abort; } } }), "cancelled");
  await assert.rejects(shareNatively({ text: "a" }, { navigator: { share: async () => { throw new Error("NotAllowedError"); } } }), /NotAllowedError/);
  await assert.rejects(shareNatively({ text: "a" }, { navigator: {} }), /share_unavailable/);
});

test("render multiline: the whole text in a read-only block, Copy plain neutral at its right", () => {
  const text = "Hola Nancy,\nfotos aqui:\nhttps://x.test/i/a/";
  const body = clean(render(CopyField, { props: { value: text, multiline: true, label: "Message to send", buttonLabel: "Copy message", lang: "es" } }).body);
  assert.match(body, /data-mode="block"/);
  assert.match(body, /role="textbox"[^>]*aria-readonly="true"[^>]*aria-multiline="true"[^>]*aria-label="Message to send"/);
  assert.match(body, /lang="es"/);
  assert.ok(body.includes(text), "the text with its line breaks");
  assert.doesNotMatch(body, /<input/);
  assert.match(body, /<button[^>]*class="jera-btn plain sm tone tone-neutral"[^>]*data-copy-button/);
  assert.match(body, /Copy message\s*<\/button>/);
  assert.doesNotMatch(body, /Show all/, "a short text is not folded");
  assert.doesNotMatch(body, /Share/);
});

test("render multiline: a long text folds with Show all", () => {
  const text = Array.from({ length: 8 }, (_, i) => `line ${i}`).join("\n");
  const body = clean(render(CopyField, { props: { value: text, multiline: true } }).body);
  assert.match(body, /class="copy-body folded"/);
  assert.match(body, /aria-expanded="false"[^>]*aria-controls="jera-copy-text-/);
  assert.match(body, /Show all/);
});

test("render share: a plain go Share button after Copy; disabled until the text is known", () => {
  const body = clean(render(CopyField, { props: { value: "Hola", multiline: true, share: true } }).body);
  const shareBtn = body.match(/<button[^>]*data-copy-share=""[^>]*>/)[0];
  assert.match(shareBtn, /plain/);
  assert.match(shareBtn, /tone-go/);
  assert.doesNotMatch(shareBtn, /disabled/);
  assert.ok(body.indexOf("data-copy-button") < body.indexOf("data-copy-share"), "Share after Copy");
  assert.doesNotMatch(body, /WhatsApp/, "the menu renders only when opened");
  const unknown = clean(render(CopyField, { props: { value: () => "x", share: true } }).body);
  assert.match(unknown.match(/<button[^>]*data-copy-share=""[^>]*>/)[0], /disabled/);
});

test("share is announced: Shared after the sheet, Opened WhatsApp or Email after a menu pick", () => {
  const src = readFileSync(new URL("../src/components/forms/CopyField.svelte", import.meta.url), "utf8");
  const native = src.slice(src.indexOf("function shareClick"), src.indexOf("function shareTo"));
  assert.match(native, /if \(outcome !== 'shared'\) return;\s*announce\(sharedLabel\);/);
  const menu = src.slice(src.indexOf("function shareTo"), src.indexOf("function copyFromMenu"));
  assert.match(menu, /announce\(how === 'whatsapp' \? 'Opened WhatsApp' : 'Opened Email'\)/);
  assert.match(src, /sharedLabel = 'Shared'/);
});

test("render extra: the address in the same raised block above the message, one action row Copy link · Copy message · Share", () => {
  const url = "https://x.test/i/a/";
  const body = clean(
    render(CopyField, {
      props: {
        value: `Hola ${url}`,
        multiline: true,
        share: true,
        buttonLabel: "Copy message",
        label: "Message to send",
        extra: [{ value: url, label: "Link", buttonLabel: "Copy link", mono: true, testid: "the-link" }],
      },
    }).body,
  );
  const blocks = body.match(/<div[^>]*role="textbox"[^>]*>/g);
  assert.equal(blocks.length, 2, "two blocks, no input");
  assert.doesNotMatch(body, /<input/);
  assert.match(blocks[0], /class="copy-text[^"]*mono/);
  assert.match(blocks[0], /aria-label="Link"/);
  assert.match(blocks[0], /data-testid="the-link"/);
  assert.match(blocks[1], /aria-label="Message to send"/);
  const link = body.indexOf("Copy link");
  const message = body.indexOf("Copy message");
  const share = body.indexOf("data-copy-share");
  assert.ok(link > 0 && link < message && message < share, "Copy link, Copy message, Share in order");
  for (const b of body.match(/<button[^>]*data-copy-button=[^>]*>/g)) assert.match(b, /plain sm tone tone-neutral/);
});

test("render extra: a fetched address shows its placeholder until copied", () => {
  const body = clean(
    render(CopyField, {
      props: { value: "Hola", multiline: true, extra: [{ value: () => "x", placeholder: "Reading the link", buttonLabel: "Copy link" }] },
    }).body,
  );
  assert.match(body, /copy-placeholder">Reading the link/);
});
