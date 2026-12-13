/**
 * SectionHeader: the heading level, the quiet count (0 drawn, null not), and
 * the meta, actions and figures snippets in their places.
 */

import "./helpers/svelte-server.js";
import { test } from "node:test";
import assert from "node:assert/strict";
import { render } from "svelte/server";

const { default: SectionHeader } = await import("../src/components/layout/SectionHeader.svelte");
const { default: Full } = await import("./fixtures/SectionHeaderFull.svelte");

const clean = (b) => b.replace(/<!--[^>]*-->/g, "").replace(/ svelte-[a-z0-9]+/g, "");
const html = (props) => clean(render(SectionHeader, { props }).body);

test("h3 by default; level picks h2 to h5; anything else falls back to h3", () => {
  assert.match(html({ title: "Products" }), /<h3 class="title">Products<\/h3>/);
  assert.match(html({ title: "Products", level: "h4", headingId: "p-h" }), /<h4 class="title" id="p-h">Products<\/h4>/);
  assert.match(html({ title: "Products", level: "div" }), /<h3 class="title">/);
});

test("count: drawn as a quiet note, 0 included, null not", () => {
  assert.match(html({ title: "Products", count: 3 }), /<span class="note count">3<\/span>/);
  assert.match(html({ title: "Products", count: 0 }), /<span class="note count">0<\/span>/);
  assert.doesNotMatch(html({ title: "Products" }), /note/);
});

test("meta beside the title, actions at the end of the line, figures under it", () => {
  const body = clean(render(Full, { props: { full: true, title: "Products", count: 3, level: "h4" } }).body);
  const line = body.match(/<div class="line">([\s\S]*?)<\/div>\s*<div class="figures">/);
  assert.ok(line, "the title line precedes the figures");
  assert.match(line[1], /<h4 class="title">Products<\/h4>\s*<span class="note count">3<\/span>\s*<span class="note">added by the supplier<\/span>/);
  assert.match(line[1], /<div class="actions"><button type="button" aria-label="Products menu">/);
  assert.match(body, /<div class="figures"><span><b>2<\/b>to review<\/span>/);
});

test("without snippets: no actions or figures wrappers; rest reaches the root", () => {
  const body = clean(render(Full, { props: { title: "Products", "data-testid": "sh" } }).body);
  assert.doesNotMatch(body, /class="actions"|class="figures"/);
  assert.match(body, /class="jera-section-header[^"]*" data-testid="sh"/);
});
