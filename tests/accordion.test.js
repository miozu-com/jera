/**
 * Accordion / AccordionItem without context: AccordionState unit behaviour,
 * and the server render of an Accordion handing its state to each item
 * through the children snippet argument (open set, aria-expanded,
 * aria-controls -> region id, aria-labelledby -> trigger id). An item without
 * `accordion` is a solo disclosure (its own bind:expanded), as before.
 *
 * The orphan guard (an item inside <Accordion> without the prop throws in dev)
 * runs in a client $effect after mount, so it is not reachable from a server
 * render; it is covered by reading the compiled client output below.
 */

import "./helpers/svelte-server.js";
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { compile } from "svelte/compiler";
import { render } from "svelte/server";

const { AccordionState } = await import("../src/components/navigation/accordion.svelte.js");
const { AccordionState: Reexported } = await import("../src/components/navigation/Accordion.svelte");
const { default: Fixture } = await import("./fixtures/AccordionWired.svelte");
const { default: AccordionItem } = await import("../src/components/navigation/AccordionItem.svelte");

const html = (props) => render(Fixture, { props }).body;

function tag(body, pattern) {
  const match = body.match(new RegExp(`<[^>]*${pattern.source}[^>]*>`));
  assert.ok(match, `no tag matching ${pattern}`);
  return match[0];
}

const attr = (tagText, name) => tagText.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1] ?? null;

test("AccordionState single: opening one closes the other; toggle closes", () => {
  const seen = [];
  const acc = new AccordionState({ onchange: (next) => seen.push(next) });
  acc.toggle("a");
  acc.toggle("b");
  assert.deepEqual(acc.expanded, ["b"]);
  acc.toggle("b");
  assert.deepEqual(acc.expanded, []);
  assert.deepEqual(seen, [["a"], ["b"], []]);
});

test("AccordionState multiple: items open independently; open/close are idempotent", () => {
  const seen = [];
  const acc = new AccordionState({ multiple: true, onchange: (next) => seen.push(next) });
  acc.open("a");
  acc.open("b");
  acc.open("b");
  assert.deepEqual(acc.expanded, ["a", "b"]);
  assert.ok(acc.isExpanded("a"));
  acc.close("a");
  acc.close("a");
  assert.deepEqual(acc.expanded, ["b"]);
  assert.equal(seen.length, 3);
});

test("AccordionState: sync() mirrors the owner's props", () => {
  const acc = new AccordionState();
  acc.sync({ expanded: ["x"], multiple: true });
  assert.deepEqual(acc.expanded, ["x"]);
  assert.equal(acc.multiple, true);
});

test("Accordion re-exports AccordionState from its module script", () => {
  assert.equal(Reexported, AccordionState);
});

test("server render: the open item is wired trigger <-> region; closed items have no region", () => {
  const body = html({ expanded: ["b"] });
  const root = tag(body, /class="jera-accordion[^"]*"/);
  assert.match(root, /faq/);
  assert.equal(attr(root, "data-testid"), "acc");

  const a = tag(body, /id="trigger-a"/);
  assert.equal(attr(a, "aria-expanded"), "false");
  assert.equal(attr(a, "aria-controls"), "content-a");
  assert.doesNotMatch(body, /id="content-a"/);

  const b = tag(body, /id="trigger-b"/);
  assert.equal(attr(b, "aria-expanded"), "true");
  assert.equal(attr(b, "aria-controls"), "content-b");
  const region = tag(body, /id="content-b"/);
  assert.equal(attr(region, "role"), "region");
  assert.equal(attr(region, "aria-labelledby"), "trigger-b");
  assert.match(body, /Body B/);
  assert.doesNotMatch(body, /Body A/);
  // Grouped items are not solo.
  assert.doesNotMatch(body, /accordion-item-solo/);
});

test("server render: multiple renders every expanded item", () => {
  const body = html({ expanded: ["a", "b"], multiple: true });
  assert.match(body, /Body A/);
  assert.match(body, /Body B/);
});

test("solo item (no accordion prop): own expanded state, generated ids still pair up", () => {
  const body = render(AccordionItem, { props: { title: "Solo", expanded: true } }).body;
  assert.match(tag(body, /class="accordion-item[^"]*"/), /accordion-item-solo/);
  const trigger = tag(body, /class="accordion-trigger[^"]*"/);
  assert.equal(attr(trigger, "aria-expanded"), "true");
  const id = attr(trigger, "id").replace(/^trigger-/, "");
  assert.equal(attr(trigger, "aria-controls"), `content-${id}`);
  assert.equal(attr(tag(body, /role="region"/), "aria-labelledby"), `trigger-${id}`);
});

test("orphan guard: the client build throws in dev on a solo item inside the Accordion", () => {
  const source = readFileSync(new URL("../src/components/navigation/Accordion.svelte", import.meta.url), "utf8");
  const { js } = compile(source, { generate: "client" });
  assert.match(js.code, /import\.meta\.env\?\.DEV/);
  assert.match(js.code, /accordion-item-solo/);
  assert.match(js.code, /throw new Error\(/);
});

// ---------------------------------------------------------------------------
// summary (opt-in, revision 11): a meta line under the title inside the trigger
// ---------------------------------------------------------------------------

const { default: SummaryFixture } =
  await import("./fixtures/AccordionSummary.svelte");

/** Hydration comments and the CSS-hash class differ between builds; the DOM does not. */
const dom = (body) =>
  body.replace(/<!--[^>]*-->/g, "").replace(/svelte-[a-z0-9]+/g, "svelte-H");
const summaryHtml = (props) => render(SummaryFixture, { props }).body;

test("summary: a second line inside the trigger, the description and not the name", () => {
  const body = summaryHtml({ withSummary: true });
  const trigger = tag(body, /id="trigger-solo"/);
  assert.equal(attr(trigger, "aria-describedby"), "summary-solo");
  assert.match(trigger, /accordion-trigger-summary/);

  const line = tag(body, /id="summary-solo"/);
  assert.equal(attr(line, "aria-hidden"), "true");
  assert.match(line, /class="accordion-summary/);
  assert.match(
    dom(body),
    /id="summary-solo"[^>]*><b>2<\/b> products · folded<\/span>/,
  );

  // Title, badge and trailing share the title line; the summary sits under it.
  const titleLine = dom(body).match(
    /<span class="accordion-title-line[^"]*">(.*?)<\/span> <span class="accordion-summary/,
  );
  assert.ok(titleLine, "the title line precedes the summary");
  assert.match(titleLine[1], /class="accordion-title[^"]*">Products<\/span>/);
  assert.match(titleLine[1], /class="accordion-badge[^"]*">3<\/span>/);
  assert.match(titleLine[1], /<span class="tag">Optional<\/span>/);
  // Leading stays before the heading, outside it.
  assert.match(
    dom(body),
    /<span class="mark">1<\/span> <span class="accordion-heading/,
  );
});

test("summary gets the open state", () => {
  const body = summaryHtml({
    withSummary: true,
    group: true,
    expanded: ["one"],
  });
  assert.match(
    dom(body),
    /id="summary-one"[^>]*><b>2<\/b> products · open<\/span>/,
  );
  assert.match(
    dom(body),
    /id="summary-two"[^>]*><b>2<\/b> products · folded<\/span>/,
  );
  assert.equal(
    attr(tag(body, /id="trigger-one"/), "aria-describedby"),
    "summary-one",
  );
});

test("summary: every size that fixes the trigger's height lets the two lines grow", () => {
  // Server renders carry no layout, so this reads the stylesheet: a size rule
  // that fixes `.accordion-trigger`'s height beats `.accordion-trigger-summary`
  // (two classes against one) unless the size has its own summary rule, later
  // in the sheet, with `height: auto` (revision 11 missed it for sm).
  const source = readFileSync(
    new URL(
      "../src/components/navigation/AccordionItem.svelte",
      import.meta.url,
    ),
    "utf8",
  );
  const css = source.slice(source.indexOf("<style>"));
  const block = (selector) => {
    const at = css.indexOf(`\n  ${selector} {`);
    return at < 0 ? null : { at, body: css.slice(at, css.indexOf("}", at)) };
  };
  const fixed = [
    ...css.matchAll(
      /\n {2}\.accordion-item-(\w+) \.accordion-trigger \{([^}]*)\}/g,
    ),
  ]
    .filter(([, , body]) =>
      /\bheight:\s*(?!auto)[^;\s]/.test(body.replace(/min-height/g, "")),
    )
    .map(([, size]) => size);
  // The parse found the two sizes known to fix it; any size added later is checked too.
  assert.ok(fixed.includes("sm") && fixed.includes("lg"), `fixed-height sizes: ${fixed}`);
  for (const size of fixed) {
    const sizeRule = block(`.accordion-item-${size} .accordion-trigger`);
    const summaryRule = block(
      `.accordion-item-${size} .accordion-trigger-summary`,
    );
    assert.ok(summaryRule, `no summary rule for size ${size}`);
    assert.ok(
      summaryRule.at > sizeRule.at,
      `the ${size} summary rule must follow the ${size} trigger rule`,
    );
    assert.match(
      summaryRule.body,
      /\n\s+height: auto;/,
      `size ${size}: the summary trigger keeps a fixed height`,
    );
    assert.match(
      summaryRule.body,
      /padding-block:/,
      `size ${size}: the summary trigger has no block padding`,
    );
  }
});

// Revision 10 markup (before `summary` existed) for the fixture's items, normalised with `dom()`.
const REV10_SOLO_FOLDED =
  '<div class="accordion-item  svelte-H accordion-item-solo"><button type="button" id="trigger-solo" class="accordion-trigger svelte-H" aria-expanded="false" aria-controls="content-solo"><span class="mark">1</span> <span class="accordion-title svelte-H">Products</span> <span class="accordion-badge svelte-H">3</span> <span class="tag">Optional</span> <span class="accordion-indicator svelte-H"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg></span></button> </div>';
const REV10_SOLO_OPEN =
  '<div class="accordion-item  svelte-H accordion-item-solo"><button type="button" id="trigger-solo" class="accordion-trigger svelte-H accordion-trigger-open" aria-expanded="true" aria-controls="content-solo"><span class="mark">1</span> <span class="accordion-title svelte-H">Products</span> <span class="accordion-badge svelte-H">3</span> <span class="tag">Optional</span> <span class="accordion-indicator svelte-H accordion-indicator-open"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg></span></button> <div id="content-solo" class="accordion-content svelte-H" role="region" aria-labelledby="trigger-solo"><div class="accordion-body svelte-H">Body</div></div></div>';
const REV10_GROUP_LG_FLUSH =
  '<div class="jera-accordion  svelte-H jera-accordion-flush"><div class="accordion-item  svelte-H accordion-item-lg accordion-item-flush"><button type="button" id="trigger-one" class="accordion-trigger svelte-H accordion-trigger-open" aria-expanded="true" aria-controls="content-one"><span class="mark">1</span> <span class="accordion-title svelte-H">Products</span>   <span class="accordion-indicator svelte-H accordion-indicator-open"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg></span></button> <div id="content-one" class="accordion-content svelte-H" role="region" aria-labelledby="trigger-one"><div class="accordion-body svelte-H">Body one</div></div></div> <div class="accordion-item  svelte-H accordion-item-lg accordion-item-flush"><button type="button" id="trigger-two" class="accordion-trigger svelte-H" aria-expanded="false" aria-controls="content-two"> <span class="accordion-title svelte-H">Send</span>   <span class="accordion-indicator svelte-H"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg></span></button> </div></div>';

test("no summary: the revision 10 markup", () => {
  assert.equal(dom(summaryHtml({})), REV10_SOLO_FOLDED);
  assert.equal(dom(summaryHtml({ open: true })), REV10_SOLO_OPEN);
  assert.equal(
    dom(summaryHtml({ group: true, expanded: ["one"] })),
    REV10_GROUP_LG_FLUSH,
  );
  assert.doesNotMatch(
    summaryHtml({ open: true }),
    /aria-describedby|accordion-heading|accordion-summary/,
  );
});
