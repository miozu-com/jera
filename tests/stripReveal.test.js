/**
 * ScrollStrip reveal (`src/components/layout/stripReveal.js`): the fade pad
 * and the scroll target, plus a source check that mounting reads no layout.
 * Run with `pnpm test`.
 */

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fadePad, revealLeft } from "../src/components/layout/stripReveal.js";

test("fadePad resolves rem from the cached root size and em from the strip's own", () => {
  assert.equal(fadePad("2rem", 20, 10), 40);
  assert.equal(fadePad("3em", 20, 10), 30);
  assert.equal(fadePad("30px", 20, 10), 30);
  assert.equal(fadePad("28", 20, 10), 28);
});

test("fadePad never goes under 24", () => {
  assert.equal(fadePad("1rem", 16, 16), 24);
  assert.equal(fadePad("0.5em", 16, 16), 24);
  assert.equal(fadePad("auto", 16, 16), 24);
  assert.equal(fadePad("", 16, 16), 24);
  assert.equal(fadePad(undefined, 16, 16), 24);
});

test("revealLeft scrolls left when the item starts before the pad", () => {
  assert.equal(
    revealLeft({
      left: 100,
      width: 60,
      pad: 24,
      scrollLeft: 90,
      clientWidth: 300,
    }),
    76,
  );
});

test("revealLeft scrolls right when the item ends past the pad", () => {
  // item ends at 380; 380 + 24 - 300 = 104
  assert.equal(
    revealLeft({
      left: 320,
      width: 60,
      pad: 24,
      scrollLeft: 0,
      clientWidth: 300,
    }),
    104,
  );
});

test("revealLeft answers null when the item is in view", () => {
  assert.equal(
    revealLeft({
      left: 100,
      width: 60,
      pad: 24,
      scrollLeft: 50,
      clientWidth: 300,
    }),
    null,
  );
});

/** Every `$effect(() => { ... })` body in a Svelte source, by brace matching. */
function effectBodies(src) {
  const bodies = [];
  let at = src.indexOf("$effect(");
  while (at !== -1) {
    const open = src.indexOf("{", at);
    let depth = 0;
    let i = open;
    for (; i < src.length; i++) {
      if (src[i] === "{") depth++;
      else if (src[i] === "}" && --depth === 0) break;
    }
    bodies.push(src.slice(open, i + 1));
    at = src.indexOf("$effect(", i);
  }
  return bodies;
}

test("the mount effect reads no layout", () => {
  const src = readFileSync(
    new URL("../src/components/layout/ScrollStrip.svelte", import.meta.url),
    "utf8",
  );
  const script = src.slice(src.indexOf("<script>"), src.indexOf("</script>"));
  const bodies = effectBodies(script);
  assert.ok(bodies.length >= 2, "the mount and activeKey effects are found");
  assert.match(
    bodies[0],
    /new ResizeObserver/,
    "the first effect is the mount effect",
  );
  for (const body of bodies) {
    for (const read of [
      "getComputedStyle",
      "offsetLeft",
      "offsetWidth",
      "clientWidth",
      "scrollWidth",
      "scrollTo",
      "measure(",
    ]) {
      assert.ok(!body.includes(read), `an effect body must not call ${read}`);
    }
  }
});
