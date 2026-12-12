/**
 * Link's opt-in classes as the server renders them. `underline` (2026-12-12, the
 * proposal card's Change links) adds one class; every other markup stays as it was.
 */

import "./helpers/svelte-server.js";
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { render } from "svelte/server";

const { default: Fixture } = await import("./fixtures/LinkWired.svelte");

const html = (props = {}) =>
  render(Fixture, { props })
    .body.replace(/<!--[^>]*-->/g, "")
    .replace(/svelte-[a-z0-9]+/g, "svelte-H");

test("underline adds link-underline and nothing else", () => {
  const plain = html({ size: "sm", showIcon: false });
  const under = html({ size: "sm", showIcon: false, underline: true });
  assert.doesNotMatch(plain, /link-underline/);
  assert.match(under, /class="link link-sm link-underline /);
  assert.equal(under.replace(" link-underline", ""), plain);
});

test("without the prop the markup is byte-identical to before (no class added)", () => {
  assert.match(
    html(),
    /^<button type="button" class="link  svelte-H">Change <svg/,
  );
  assert.match(
    html({ href: "/x/" }),
    /^<a href="\/x\/" class="link  svelte-H">/,
  );
});

test("the underline rule is in the component's CSS", () => {
  const src = readFileSync(
    new URL("../src/components/primitives/Link.svelte", import.meta.url),
    "utf8",
  );
  assert.match(src, /\.link-underline \{[^}]*text-decoration: underline;/);
});
