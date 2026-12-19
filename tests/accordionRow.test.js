/**
 * AccordionItem size="row" (with flush): the closed settings row of a read
 * page. The class is set, the summary renders beside the title inside the
 * trigger as its description, and the CSS gives the row its 48 px height,
 * one line between stacked rows, the chevron first and the summary at body size.
 */

import "./helpers/svelte-server.js";
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { render } from "svelte/server";

const { default: Fixture } = await import("./fixtures/AccordionRow.svelte");
const clean = (b) => b.replace(/<!--[^>]*-->/g, "").replace(/ svelte-[a-z0-9]+/g, "");

test("closed: the row class, flush, the summary as the trigger's description, no body", () => {
  const body = clean(render(Fixture, { props: {} }).body);
  assert.match(body, /class="accordion-item [^"]*accordion-item-row/);
  assert.match(body, /accordion-item-flush/);
  const trigger = body.match(/<button[^>]*id="trigger-settings"[^>]*>/)[0];
  assert.match(trigger, /aria-expanded="false"/);
  assert.match(trigger, /aria-describedby="summary-settings"/);
  assert.match(body, /<span class="accordion-title">Settings<\/span>/);
  assert.match(body, /id="summary-settings" aria-hidden="true">Any photos, at least one · page in Spanish<\/span>/);
  assert.doesNotMatch(body, /id="content-settings"/);
});

test("open: the body region is drawn", () => {
  const body = clean(render(Fixture, { props: { open: true } }).body);
  assert.match(body, /id="content-settings"[^>]*role="region"/);
  assert.match(body, /Options/);
});

test("CSS: 48 px row between two lines, chevron first, title 14/20 500, summary at body size beside it", () => {
  const src = readFileSync(new URL("../src/components/navigation/AccordionItem.svelte", import.meta.url), "utf8");
  const block = (sel) => {
    const i = src.indexOf(`${sel} {`);
    assert.ok(i >= 0, `missing ${sel}`);
    return src.slice(i, src.indexOf("}", i));
  };
  const trig = block(".accordion-item-row .accordion-trigger,\n  .accordion-item-row .accordion-trigger-summary");
  assert.match(trig, /min-height: var\(--row-height, 3rem\)/);
  assert.match(trig, /font-size: var\(--text-sm\)/);
  assert.match(trig, /line-height: var\(--line-sm/);
  assert.match(trig, /font-weight: var\(--font-weight-medium\)/);
  assert.match(trig, /border-top: .*var\(--color-base02\)/);
  assert.doesNotMatch(trig, /border-bottom/, "stacked rows share one line");
  assert.match(block(".accordion-item.accordion-item-row:not(:has(+ .accordion-item-row))"), /border-bottom: .*var\(--color-base02\)/);
  assert.match(block(".accordion-item-row .accordion-indicator"), /order: -1/);
  assert.match(block(".accordion-item-row .accordion-heading"), /flex-direction: row/);
  const sum = block(".accordion-item-row .accordion-summary");
  assert.match(sum, /font-size: var\(--text-sm\)/);
  assert.match(src, /@container \(max-width: 35rem\)/);
});

test("CSS: the row and sm chevrons are the disclosure shape: down while closed, up when open, never right (X18)", () => {
  const src = readFileSync(new URL("../src/components/navigation/AccordionItem.svelte", import.meta.url), "utf8");
  for (const k of ["row", "sm"]) {
    const i = src.indexOf(`.accordion-item-${k} .accordion-indicator {`);
    assert.ok(i >= 0, k);
    assert.match(src.slice(i, src.indexOf("}", i)), /transform: none/, `${k} closed`);
    const o = src.indexOf(`.accordion-item-${k} .accordion-indicator-open,`);
    assert.match(src.slice(o, src.indexOf("}", o)), /transform: rotate\(180deg\)/, `${k} open`);
  }
  assert.doesNotMatch(src, /rotate\(-90deg\)/, "no chevron turned to point right");
});
