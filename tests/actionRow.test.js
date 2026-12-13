/**
 * ActionRow as the server renders it: the element it chooses, its classes and
 * the attributes it forwards. Hover and focus colours are CSS, checked in a
 * render; the markup is what a consumer relies on.
 */

import "./helpers/svelte-server.js";
import { test } from "node:test";
import assert from "node:assert/strict";
import { render } from "svelte/server";

const { default: Fixture } = await import("./fixtures/ActionRowWired.svelte");

const html = (props = {}) =>
  render(Fixture, { props })
    .body.replace(/<!--[^>]*-->/g, "")
    .replace(/svelte-[a-z0-9]+/g, "svelte-H");

test("without href it is a button of type button", () => {
  const body = html();
  assert.match(body, /^<button type="button" class="action-row /);
  assert.doesNotMatch(body, /<a /);
  assert.match(body, /<span class="action-row-words[^"]*">See all 13 actions<\/span>/);
});

test("with href it is a link", () => {
  const body = html({ href: "/workspace/x/" });
  assert.match(body, /^<a href="\/workspace\/x\/" class="action-row /);
});

test("a disabled row with href is a disabled button, never a live link", () => {
  const body = html({ href: "/x/", disabled: true });
  assert.match(body, /^<button type="button"[^>]* disabled/);
});

test("the arrow is drawn at rest and hidden from assistive tech; arrow=false drops it", () => {
  assert.match(html(), /<svg class="action-row-arrow[^"]*"[^>]*aria-hidden="true"/);
  assert.doesNotMatch(html({ arrow: false }), /action-row-arrow/);
});

test("surface, size and hang are classes", () => {
  const body = html({ surface: "card", size: "sm", hang: true });
  const cls = body.match(/class="(action-row [^"]*)"/)[1];
  assert.match(cls, /action-row-sm/);
  assert.match(cls, /action-row-on-card/);
  assert.match(cls, /action-row-hang/);
  assert.match(html().match(/class="(action-row [^"]*)"/)[1], /action-row-on-page/);
});

test("the glyph column exists only with an icon or while busy", () => {
  assert.match(html(), /action-row-glyphed/);
  assert.doesNotMatch(html({ withIcon: false }), /action-row-glyph/);
  const busy = html({ withIcon: false, busy: true });
  assert.match(busy, /action-row-glyphed/);
  assert.match(busy, /aria-busy="true"/);
});

test("a hint is drawn before the arrow", () => {
  assert.match(html({ hint: "Write" }), /<span class="action-row-hint[^"]*">Write<\/span>\s*<svg class="action-row-arrow/);
});

test("rest is forwarded and class is appended", () => {
  const body = html({ class: "mine", "data-testid": "row", "aria-label": "Open" });
  assert.match(body, /class="action-row [^"]* mine[^"]*"/);
  assert.match(body, /data-testid="row"/);
  assert.match(body, /aria-label="Open"/);
});

test("wrap is opt-in: one line by default, a class when asked", () => {
  assert.doesNotMatch(html(), /action-row-wrap/);
  assert.match(html({ wrap: true }).match(/class="(action-row [^"]*)"/)[1], /action-row-wrap/);
});

test("the arrow follows the kind: go (default) right, fill up-left, false none", () => {
  assert.match(html(), /action-row-arrow-go/);
  assert.match(html({ arrow: "go" }), /action-row-arrow-go[^>]*>\s*<line x1="5" y1="12" x2="19" y2="12">/);
  const fill = html({ arrow: "fill" });
  assert.match(fill, /action-row-arrow-fill/);
  assert.match(fill, /<path d="M7 17V7h10">/);
  assert.doesNotMatch(html({ arrow: false }), /action-row-arrow/);
});

test("chosen keeps the row marked with a class; off by default", () => {
  assert.doesNotMatch(html(), /action-row-chosen/);
  assert.match(html({ arrow: "fill", chosen: true }).match(/class="(action-row [^"]*)"/)[1], /action-row-chosen/);
});
