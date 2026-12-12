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
const { readSlide, interrupt, settleAt, nearestSlide } = await import("../src/components/layout/Carousel.svelte");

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
  // The trip's end is read from the track's own one-shot events, never a scroll listener.
  assert.match(src, /onscrollend=\{settle\}/);
  assert.doesNotMatch(src, /onscroll=/);
  assert.match(script, /prefers-reduced-motion/);
});

test("a tab press, then a swipe elsewhere before arrival: the swipe wins and later swipes keep counting", () => {
  // Tab press on Quotes: the effect sets seen and heading to quotes.
  let st = { heading: "quotes", seen: "quotes" };
  st = readSlide(st, "suppliers"); // passed on the way: not a swipe
  assert.equal(st.emit, null);
  assert.equal(st.heading, "quotes");
  st = interrupt(st); // the owner's finger lands on the track
  assert.equal(st.heading, null);
  st = readSlide(st, "companies"); // and swipes back
  assert.equal(st.emit, "companies");
  st = readSlide(st, "suppliers");
  assert.equal(st.emit, "suppliers", "a later swipe still follows the track");
});

test("a trip whose scroll ends short of its slide settles where it stopped", () => {
  let st = settleAt({ heading: "quotes", seen: "quotes" }, "suppliers");
  assert.deepEqual(st, { heading: null, seen: "suppliers", emit: "suppliers" });
  st = readSlide(st, "companies");
  assert.equal(st.emit, "companies");
  // Arrived: nothing to settle, nothing announced twice.
  assert.equal(settleAt({ heading: null, seen: "quotes" }, "quotes").emit, null);
  // Taken mid-trip and put back on a slide that never left view: the rest tells it.
  st = settleAt(interrupt({ heading: "shipments", seen: "shipments" }), "companies");
  assert.deepEqual(st, { heading: null, seen: "companies", emit: "companies" });
  assert.equal(nearestSlide([0, 352, 704, 1056], 1040), 3);
  assert.equal(nearestSlide([0, 352, 704], 100), 0);
});

test("the track ends with a peek-wide padding, so the last slide snaps to the start edge", () => {
  const src = readFileSync(new URL("../src/components/layout/Carousel.svelte", import.meta.url), "utf8");
  assert.match(src, /\.carousel \{[^}]*grid-auto-columns: 100%;[^}]*padding-inline-end: var\(--carousel-peek, 0px\)/);
});
