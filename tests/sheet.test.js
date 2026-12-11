/**
 * Sheet: the markup as the server renders it. There is no DOM here, so
 * showModal()/show(), Escape, focus moves and drag-to-dismiss are not
 * exercised; these tests pin the modal and modeless contracts in the markup.
 * The modeless behaviour runs in Chromium in dash's Team chat harness
 * (tests/e2e/team-chat-sheet.spec.js: no backdrop, the page beside usable,
 * Escape inside and outside, a menu's and a nested dialog's own Escape, focus
 * in and back, a mode change while open).
 */

import "./helpers/svelte-server.js";
import { test } from "node:test";
import assert from "node:assert/strict";
import { render } from "svelte/server";
import { createRawSnippet } from "svelte";

const { default: Sheet } =
  await import("../src/components/overlays/Sheet.svelte");

const html = (props) => render(Sheet, { props }).body;
const snippet = (markup) => createRawSnippet(() => ({ render: () => markup }));

function tag(body, pattern) {
  const match = body.match(new RegExp(`<[^>]*${pattern.source}[^>]*>`));
  assert.ok(match, `no tag matching ${pattern}`);
  return match[0];
}

function attr(tagText, name) {
  const match = tagText.match(new RegExp(`\\s${name}="([^"]*)"`));
  return match ? match[1] : null;
}

test("Sheet default: a modal dialog, panel not focusable", () => {
  const body = html({
    ariaLabel: "Team chat",
    children: snippet("<p>body</p>"),
  });
  const dialog = tag(body, /dialog\s/);
  assert.equal(attr(dialog, "aria-modal"), "true");
  assert.equal(attr(dialog, "aria-label"), "Team chat");
  assert.doesNotMatch(attr(dialog, "class"), /sheet-modeless/);
  assert.equal(attr(tag(body, /class="sheet-panel/), "tabindex"), null);
  assert.match(body, /<p>body<\/p>/);
});

test("Sheet modal={true} renders exactly what the default renders", () => {
  const props = {
    ariaLabel: "Filters",
    side: "right",
    footer: snippet("<button>Done</button>"),
  };
  assert.equal(html({ ...props, modal: true }), html(props));
});

test("Sheet modal={false}: no aria-modal, the modeless class, the panel takes focus", () => {
  const body = html({ modal: false, side: "right", ariaLabel: "Team chat" });
  const dialog = tag(body, /dialog\s/);
  assert.equal(attr(dialog, "aria-modal"), null);
  assert.match(attr(dialog, "class"), /\bsheet-modeless\b/);
  assert.match(attr(dialog, "class"), /\bsheet-right\b/);
  assert.equal(
    attr(dialog, "modal"),
    null,
    "modal is a prop, not a forwarded attribute",
  );
  assert.equal(attr(tag(body, /class="sheet-panel/), "tabindex"), "-1");
});
