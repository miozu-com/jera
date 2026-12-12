/**
 * Card density="compact" + collapsible: the opt-in toggleCorner (revision 7)
 * as the server renders it, and the revision 6 markup it must leave alone.
 *
 * Focus following the toggle across its two places runs in the browser
 * (`tick()` after a click on the focused button); the server render covers
 * the markup only.
 */

import "./helpers/svelte-server.js";
import { test } from "node:test";
import assert from "node:assert/strict";
import { render } from "svelte/server";

const { default: Fixture } = await import("./fixtures/CardCorner.svelte");

const html = (props) => render(Fixture, { props }).body;

/** Hydration comments and the CSS-hash class differ between builds; the DOM does not. */
const dom = (body) => body.replace(/<!--[^>]*-->/g, "").replace(/svelte-[a-z0-9]+/g, "svelte-H");

function tag(body, pattern) {
  const match = body.match(new RegExp(`<[^>]*${pattern.source}[^>]*>`));
  assert.ok(match, `no tag matching ${pattern}`);
  return match[0];
}

const attr = (tagText, name) => tagText.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1] ?? null;

test("toggleCorner open: no head row; the corner holds the status and an expanded toggle named by toggleLabel", () => {
  const body = dom(html({ toggleCorner: true }));
  assert.doesNotMatch(body, /card-compact-head/);
  assert.doesNotMatch(body, /card-compact-toggle"/);
  assert.doesNotMatch(body, /class="row"/, "the head snippet is not rendered while open");

  const root = tag(body, /id="product-a"/);
  assert.match(attr(root, "class"), /card-compact-corner-open/);
  assert.equal(attr(root, "data-collapsed"), "false");

  // The corner is the root's first child: the status, then the toggle.
  assert.match(
    body,
    /^<article[^>]*><div class="card-compact-corner[^"]*"><div class="card-compact-status[^"]*"><span class="saved">Saved<\/span><\/div> <button /,
  );
  const toggle = tag(body, /class="card-compact-corner-toggle/);
  assert.equal(attr(toggle, "type"), "button");
  assert.equal(attr(toggle, "aria-expanded"), "true");
  assert.equal(attr(toggle, "aria-label"), "Poncho rojo");
  assert.match(body, /card-compact-corner-toggle[^>]*><svg[^>]*aria-hidden="true"/);

  // Body and actions render as usual.
  assert.match(body, /<div class="card-compact-body[^"]*"><p>Body<\/p><\/div>/);
  assert.match(body, /<div class="card-compact-actions[^"]*"><button type="button">Remove<\/button><\/div>/);
});

test("toggleCorner open without status: the corner holds the toggle only; no label, no aria-label", () => {
  const body = dom(html({ toggleCorner: true, withStatus: false, toggleLabel: null }));
  assert.match(body, /<div class="card-compact-corner[^"]*"> ?<button /);
  assert.doesNotMatch(body, /card-compact-status/);
  assert.equal(attr(tag(body, /class="card-compact-corner-toggle/), "aria-label"), null);
});

test("toggleCorner folded: the head row is the toggle, as without the prop", () => {
  const withCorner = dom(html({ toggleCorner: true, collapsed: true }));
  const toggle = tag(withCorner, /class="card-compact-toggle/);
  assert.equal(attr(toggle, "aria-expanded"), "false");
  assert.doesNotMatch(withCorner, /card-compact-corner/);
  assert.equal(withCorner, dom(html({ collapsed: true })));
});

// Revision 6 markup (before `toggleCorner` existed) for the fixture's record, normalised with `dom()`.
const REV6_OPEN = '<article class="card-compact  svelte-H" data-collapsed="false" id="product-a"><div class="card-compact-head svelte-H card-compact-head-toggle"><button type="button" class="card-compact-toggle svelte-H" aria-expanded="true" aria-label="Poncho rojo"><span class="row">Poncho rojo</span></button> <div class="card-compact-status svelte-H"><span class="saved">Saved</span></div> <span class="card-compact-chevron svelte-H card-compact-chevron-open" aria-hidden="true"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"></path></svg></span></div>  <div class="card-compact-body svelte-H"><p>Body</p></div> <div class="card-compact-actions svelte-H"><button type="button">Remove</button></div></article>';
const REV6_FOLDED = '<article class="card-compact  svelte-H card-compact-collapsed" data-collapsed="true" id="product-a"><div class="card-compact-head svelte-H card-compact-head-toggle"><button type="button" class="card-compact-toggle svelte-H" aria-expanded="false" aria-label="Poncho rojo"><span class="row">Poncho rojo · 12</span></button> <div class="card-compact-status svelte-H"><span class="saved">Folded</span></div> <span class="card-compact-chevron svelte-H" aria-hidden="true"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"></path></svg></span></div> </article>';

test("no toggleCorner: the revision 6 markup", () => {
  assert.equal(dom(html({})), REV6_OPEN);
  assert.equal(dom(html({ collapsed: true })), REV6_FOLDED);
});

test("outline (revision 9): the frame's class only; the markup is otherwise the revision 6 record's", () => {
  const open = dom(html({ outline: true }));
  assert.match(attr(tag(open, /id="product-a"/), "class"), /card-compact-outline/);
  assert.equal(open.replace(" card-compact-outline", ""), REV6_OPEN);
  const folded = dom(html({ outline: true, collapsed: true }));
  assert.equal(folded.replace(" card-compact-outline", ""), REV6_FOLDED);
});
