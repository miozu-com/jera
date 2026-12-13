/**
 * FactList: a dl of label and value rows. Items with no value are dropped,
 * an empty list renders nothing, tone and source render, the value snippet
 * replaces the text, and the label column follows labelWidth.
 */

import "./helpers/svelte-server.js";
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { render } from "svelte/server";

const { default: FactList } = await import("../src/components/primitives/FactList.svelte");
const { default: ValueFixture } = await import("./fixtures/FactListValue.svelte");

const html = (props) => render(FactList, { props }).body;
const clean = (b) => b.replace(/<!--[^>]*-->/g, "").replace(/ svelte-[a-z0-9]+/g, "");

test("a dl with one dt and one dd per item, in order", () => {
  const body = clean(html({ items: [{ label: "Opened", value: "Not yet" }, { label: "Works until", value: "Jan 12, 2027" }] }));
  assert.match(body, /<dl class="facts">/);
  assert.deepEqual([...body.matchAll(/<dt class="label">([^<]*)<\/dt>/g)].map((m) => m[1]), ["Opened", "Works until"]);
  assert.match(body, /<span class="value-text">Not yet<\/span>/);
});

test("an item with no value is dropped; 0 is a value", () => {
  const body = clean(
    html({
      items: [
        { label: "Empty", value: "" },
        { label: "Null", value: null },
        { label: "Missing" },
        { label: "Zero", value: 0 },
      ],
    })
  );
  assert.deepEqual([...body.matchAll(/<dt class="label">([^<]*)<\/dt>/g)].map((m) => m[1]), ["Zero"]);
});

test("nothing to say renders nothing", () => {
  assert.doesNotMatch(html({ items: [{ label: "Opened", value: null }] }), /<dl/);
  assert.doesNotMatch(html({ items: [] }), /<dl/);
});

test("tone and source", () => {
  const body = clean(html({ items: [{ label: "Works until", value: "Jan 12", tone: "warning", source: "3 days left" }] }));
  assert.match(body, /<dd class="value" data-tone="warning">/);
  assert.match(body, /<span class="source">3 days left<\/span>/);
  assert.doesNotMatch(clean(html({ items: [{ label: "a", value: "b", tone: "neon" }] })), /data-tone/);
});

test("labelWidth sets the label column; rest is forwarded to the root", () => {
  const body = html({ items: [{ label: "a", value: "b" }], labelWidth: "7rem", "data-testid": "facts" });
  assert.match(body, /style="--fact-list-label: 7rem"/);
  assert.match(body, /data-testid="facts"/);
});

test("the value snippet replaces the text", () => {
  const body = clean(render(ValueFixture, { props: { items: [{ label: "Supplier", value: "Nancy", href: "/s/1/" }] } }).body);
  assert.match(body, /<span class="value-text">\s*<a href="\/s\/1\/">Nancy<\/a>/);
});

test("CSS: 14 px rows on --line-sm, 12 px apart, label grey, 7rem column under 35rem of its own width", () => {
  const src = readFileSync(new URL("../src/components/primitives/FactList.svelte", import.meta.url), "utf8");
  assert.match(src, /font-size: var\(--text-sm\);\s*line-height: var\(--line-sm/);
  assert.match(src, /gap: var\(--gap-block, 0\.75rem\)/);
  assert.match(src, /container-type: inline-size/);
  assert.match(src, /@container \(max-width: 35rem\)[\s\S]*7rem/);
  assert.match(src, /\.label \{[^}]*color: var\(--color-base04\)/);
});
