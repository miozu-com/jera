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

const { copyToClipboard, COPIED_MS } = await import("../src/components/forms/copyField.js");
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
