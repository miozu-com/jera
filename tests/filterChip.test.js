/**
 * FilterChip countTone (opt-in, rev 16): "quiet" draws the count as a plain
 * base04 figure with no fill in both states; the default markup is unchanged.
 */

import "./helpers/svelte-server.js";
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { render } from "svelte/server";

const { default: FilterChip } = await import("../src/components/primitives/FilterChip.svelte");

const html = (props) => render(FilterChip, { props }).body;
const clean = (b) => b.replace(/<!--[^>]*-->/g, "").replace(/ svelte-[a-z0-9]+/g, "");

test("quiet: the chip carries the opt-in class, the count is still drawn", () => {
  for (const active of [false, true]) {
    const body = clean(html({ label: "Working with", count: 4, active, countTone: "quiet", variant: "neutral", shape: "pill" }));
    assert.match(body, /class="[^"]*filter-chip-count-quiet/);
    assert.match(body, /<span class="chip-count">4<\/span>/);
  }
});

test("default: byte-identical to a chip that never heard of countTone", () => {
  const props = { label: "Candidates", count: 2, active: true, variant: "neutral", shape: "pill", steady: true };
  assert.equal(html(props), html({ ...props, countTone: "default" }));
  assert.doesNotMatch(html(props), /count-quiet/);
});

test("CSS: the quiet count has no fill and secondary ink, chosen or not", () => {
  const src = readFileSync(new URL("../src/components/primitives/FilterChip.svelte", import.meta.url), "utf8");
  const at = src.indexOf(".filter-chip-count-quiet .chip-count,");
  assert.ok(at > src.indexOf(".filter-chip.active .chip-count {"), "the quiet rule comes after the active fill");
  const rule = src.slice(at, src.indexOf("}", at));
  assert.match(rule, /\.filter-chip-count-quiet\.active \.chip-count/);
  assert.match(rule, /background: none/);
  assert.match(rule, /color: var\(--color-base04\)/);
});
