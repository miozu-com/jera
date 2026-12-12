/**
 * Carousel as the server renders it. Scrolling to `active`, a swipe read by
 * the IntersectionObserver and its disconnect run in a browser (the dash's
 * render check); here: the slides' roles, ids and which one is live.
 */

import "./helpers/svelte-server.js";
import { test } from "node:test";
import assert from "node:assert/strict";
import { render } from "svelte/server";
import { readFileSync } from "node:fs";

const { default: Fixture } = await import("./fixtures/CarouselWired.svelte");

const html = (props = {}) =>
  render(Fixture, { props })
    .body.replace(/<!--[^>]*-->/g, "")
    .replace(/svelte-[a-z0-9]+/g, "svelte-H");

const slides = (body) => [...body.matchAll(/<div class="carousel-slide[^"]*"([^>]*)>/g)].map((m) => m[1]);

test("the track is a named region; without tabs each slide is a labelled group with the slide role description", () => {
  const body = html();
  assert.match(body, /<div class="carousel[^"]*" role="region" aria-label="What I can do"/);
  const all = slides(body);
  assert.equal(all.length, 3);
  assert.match(all[1], /role="group"/);
  assert.match(all[1], /aria-roledescription="slide"/);
  assert.match(all[1], /aria-label="Suppliers"/);
});

test("with no active the first slide is live and every other one is inert", () => {
  const all = slides(html());
  assert.doesNotMatch(all[0], /inert/);
  assert.match(all[0], /data-active="true"/);
  assert.match(all[1], /inert/);
  assert.match(all[2], /inert/);
  assert.match(html(), /companies:true:0/);
  assert.match(html(), /suppliers:false:1/);
});

test("active picks the live slide; an unknown id falls back to the first", () => {
  const all = slides(html({ active: "quotes" }));
  assert.match(all[0], /inert/);
  assert.doesNotMatch(all[2], /inert/);
  assert.doesNotMatch(slides(html({ active: "nope" }))[0], /inert/);
});

test("wired to tabs: tabpanels with ids and labelled by the tab ids", () => {
  const all = slides(html({ idPrefix: "guide", tabIdPrefix: "guide-tab" }));
  assert.match(all[0], /id="guide-companies"/);
  assert.match(all[0], /role="tabpanel"/);
  assert.match(all[0], /aria-labelledby="guide-tab-companies"/);
  assert.doesNotMatch(all[0], /aria-roledescription/);
});

test("peek and gap are custom properties on the track; rest is forwarded", () => {
  const body = html({ peek: "16px", "data-testid": "track" });
  assert.match(body, /--carousel-peek: 16px/);
  assert.match(body, /data-testid="track"/);
});

test("CPU rule: one observer with a disconnect, no timer, no animation frame loop, no scroll listener, no autoplay", () => {
  const src = readFileSync(new URL("../src/components/layout/Carousel.svelte", import.meta.url), "utf8");
  const script = src.split("<script>")[1].split("</script>")[0];
  assert.equal(script.match(/new IntersectionObserver/g)?.length, 1);
  assert.match(script, /io\.disconnect\(\)/);
  assert.doesNotMatch(script, /setInterval|setTimeout|requestAnimationFrame|addEventListener|onscroll|autoplay/i);
  assert.match(script, /prefers-reduced-motion/);
});
