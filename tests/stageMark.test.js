/**
 * StageMark: the 16 px status mark. Server render: the pie's share per step,
 * the finished mark, the tones, and the two ways it is named (decorative
 * beside its words, role="img" with a label alone).
 */

import "./helpers/svelte-server.js";
import { test } from "node:test";
import assert from "node:assert/strict";
import { render } from "svelte/server";

const { default: StageMark } = await import("../src/components/primitives/StageMark.svelte");

const html = (props = {}) => render(StageMark, { props }).body;
const svg = (body) => body.match(/<svg[^>]*>/)[0];
const attr = (t, name) => t.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1] ?? null;
const CIRC = 2 * Math.PI * 2.125;

test("step 0 is an empty ring: no pie, no check", () => {
  const body = html({ step: 0, label: "Link to make" });
  assert.match(body, /<circle cx="8" cy="8" r="6.5"/);
  assert.doesNotMatch(body, /stroke-dasharray/);
  assert.doesNotMatch(body, /class="check/);
});

test("the pie fills by step over of", () => {
  for (const [step, of] of [[1, 4], [2, 4], [3, 4], [1, 3]]) {
    const dash = ((step / of) * CIRC).toFixed(3);
    assert.match(html({ step, of }), new RegExp(`stroke-dasharray="${dash} 100"`), `${step}/${of}`);
  }
});

test("step at or past of, or tone done, draws the filled check", () => {
  for (const props of [{ step: 4 }, { step: 9 }, { step: 1, tone: "done" }]) {
    const body = html(props);
    assert.match(body, /r="7.25" fill="currentColor"/);
    assert.match(body, /class="check/);
    assert.doesNotMatch(body, /stroke-dasharray/);
  }
});

test("tones: needs, waiting and done are named on the svg; anything else is default", () => {
  assert.equal(attr(svg(html({ tone: "needs" })), "data-tone"), "needs");
  assert.equal(attr(svg(html({ tone: "waiting" })), "data-tone"), "waiting");
  assert.equal(attr(svg(html({ tone: "done" })), "data-tone"), "done");
  assert.equal(attr(svg(html({ tone: "loud" })), "data-tone"), "default");
});

test("decorative: hidden from assistive tech, no role, no name", () => {
  const t = svg(html({ step: 1, decorative: true, label: "ignored" }));
  assert.equal(attr(t, "aria-hidden"), "true");
  assert.equal(attr(t, "role"), null);
  assert.equal(attr(t, "aria-label"), null);
});

test("alone: role img with the label, or a step fallback", () => {
  const named = svg(html({ step: 1, label: "Photos to review" }));
  assert.equal(attr(named, "role"), "img");
  assert.equal(attr(named, "aria-label"), "Photos to review");
  assert.equal(attr(named, "aria-hidden"), null);
  assert.equal(attr(svg(html({ step: 2 })), "aria-label"), "Step 2 of 4");
  assert.equal(attr(svg(html({ tone: "done" })), "aria-label"), "Done");
});

test("rest is forwarded and no animation is declared", async () => {
  assert.equal(attr(svg(html({ "data-testid": "mark" })), "data-testid"), "mark");
  const { readFileSync } = await import("node:fs");
  const src = readFileSync(new URL("../src/components/primitives/StageMark.svelte", import.meta.url), "utf8");
  const style = src.slice(src.indexOf("<style>"));
  assert.doesNotMatch(style, /animation|@keyframes|transition/);
});

test("each tone reads its status token, so words beside the mark can share it", async () => {
  const { readFileSync } = await import("node:fs");
  const src = readFileSync(new URL("../src/components/primitives/StageMark.svelte", import.meta.url), "utf8");
  for (const tone of ["needs", "waiting", "done", "off"]) assert.match(src, new RegExp(`--status-${tone}`));
});

test("a label is the hover text too: an svg <title>, never on a decorative mark", () => {
  assert.match(html({ step: 2, label: "Step 2 of 4: photos reviewed" }), /<title>Step 2 of 4: photos reviewed<\/title>/);
  assert.doesNotMatch(html({ step: 2, decorative: true, label: "x" }), /<title>/);
  assert.doesNotMatch(html({ step: 2 }), /<title>/);
});
