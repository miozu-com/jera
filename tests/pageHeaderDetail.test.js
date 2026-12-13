/**
 * PageHeader compact detail head: the menu sits on the title's line, the
 * status line under the title, and `flush` drops the frame. A plain compact
 * header renders as before (no title line, no status, no detail class).
 */

import "./helpers/svelte-server.js";
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { render } from "svelte/server";

const { default: Fixture } = await import("./fixtures/PageHeaderDetail.svelte");
const clean = (b) => b.replace(/<!--[^>]*-->/g, "").replace(/ svelte-[a-z0-9]+/g, "");
const html = (props) => clean(render(Fixture, { props }).body);

test("menu on the title line after the title; status under it", () => {
  const body = html({ detail: true });
  assert.match(body, /<div class="title-line"><h1 class="page-title">Ponchos December<\/h1>\s*<div class="title-menu"><button type="button" aria-label="Shipment menu">/);
  assert.match(body, /<\/div><\/div>\s*<div class="page-status"><span class="words">Photos to review<\/span><span>Asked Dec 13<\/span><\/div>/);
  assert.match(body, /<header class="page-header page-header-compact [^"]*page-header-detail/);
});

test("plain compact is unchanged: no title line, no status, no detail class", () => {
  const body = html({});
  assert.doesNotMatch(body, /title-line|page-status|page-header-detail|page-header-flush/);
  assert.match(body, /<h1 class="page-title">Ponchos December<\/h1>/);
});

test("flush adds its class; its CSS drops padding, fill and the bottom line", () => {
  assert.match(html({ detail: true, flush: true }), /page-header-flush/);
  const src = readFileSync(new URL("../src/components/layout/PageHeader.svelte", import.meta.url), "utf8");
  assert.match(src, /\.page-header-flush \{\s*padding: 0;\s*background: transparent;\s*border-bottom: none;/);
  assert.match(src, /\.page-header-compact\.page-header-detail \.page-title \{\s*line-height: var\(--line-xl/);
});

test("level sets the heading element (h1 default, 2 to 4; anything else is h1)", () => {
  assert.match(html({ detail: true, level: 3 }), /<div class="title-line"><h3 class="page-title">Ponchos December<\/h3>/);
  assert.match(html({ detail: true, level: 2 }), /<h2 class="page-title">/);
  assert.match(html({ detail: true, level: 9 }), /<h1 class="page-title">/);
  assert.match(html({ detail: true }), /<h1 class="page-title">/);
});
