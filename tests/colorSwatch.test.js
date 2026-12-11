/**
 * ColorSwatch: the opt-in `multi` stripes (revision 2) as the server renders
 * them, and the revision 1 markup it must leave alone.
 */

import "./helpers/svelte-server.js";
import { test } from "node:test";
import assert from "node:assert/strict";
import { render } from "svelte/server";

const { default: ColorSwatch } =
  await import("../src/components/primitives/ColorSwatch.svelte");

const html = (props) => render(ColorSwatch, { props }).body;

/** Hydration comments and the CSS-hash class differ between builds; the DOM does not. */
const dom = (body) =>
  body.replace(/<!--[^>]*-->/g, "").replace(/svelte-[a-z0-9]+/g, "svelte-H");

const attr = (tagText, name) =>
  tagText.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1] ?? null;

test("multi: stripes, labelled Multicolour, never the empty hatch", () => {
  for (const hex of ["", "#1F3A5F", "not a colour"]) {
    const body = dom(html({ multi: true, hex, size: "xs" }));
    assert.match(body, /class="color-swatch color-swatch-xs [^"]*color-swatch-multi/);
    assert.doesNotMatch(body, /color-swatch-empty/, `no hatch for hex "${hex}"`);
    assert.doesNotMatch(body, /style=/, `hex "${hex}" is ignored`);
    assert.equal(attr(body, "aria-label"), "Multicolour");
    assert.equal(attr(body, "role"), "img");
  }
});

test("label overrides the multi label", () => {
  const body = html({ multi: true, label: "Multicolor" });
  assert.equal(attr(body, "aria-label"), "Multicolor");
});

// Revision 1 markup (before `multi` existed), normalised with `dom()`.
const REV1_HEX = '<span role="img" aria-label="#1F3A5F" class="color-swatch color-swatch-xs  svelte-H" aria-hidden="true" style="background-color: #1F3A5F;"></span>';
const REV1_EMPTY = '<span role="img" aria-label="No colour" class="color-swatch color-swatch-md  svelte-H color-swatch-empty"></span>';
const REV1_LABELLED = '<span role="img" aria-label="Primary" class="color-swatch color-swatch-md mine svelte-H" style="background-color: #C0FFEE;"></span>';

test("no multi: the revision 1 markup", () => {
  assert.equal(
    dom(html({ hex: "#1F3A5F", size: "xs", "aria-hidden": "true" })),
    REV1_HEX,
  );
  assert.equal(dom(html({ hex: "" })), REV1_EMPTY);
  assert.equal(
    dom(html({ hex: "c0ffee", label: "Primary", class: "mine" })),
    REV1_LABELLED,
  );
});
