/**
 * NavBarBrand: the leading mark (an avatar) in place of the icon, the
 * trigger's accessible name from brand.ariaLabel, and a label that stays on
 * one line at every width.
 */

import "./helpers/svelte-server.js";
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { render } from "svelte/server";
import { createRawSnippet } from "svelte";

const { default: NavBarBrand } =
  await import("../src/components/navigation/NavBarBrand.svelte");
const { default: NavBar } =
  await import("../src/components/navigation/NavBar.svelte");

const clean = (b) =>
  b.replace(/<!--[^>]*-->/g, "").replace(/ svelte-[a-z0-9]+/g, "");
const html = (props, C = NavBarBrand) => clean(render(C, { props }).body);

const renderIcon = createRawSnippet((name) => ({
  render: () => `<i class="icon">${name()}</i>`,
}));
const leading = createRawSnippet((agent) => ({
  render: () => `<b class="face">${agent().name}</b>`,
}));

const panel = {
  breadcrumbs: [{ label: "Acme", href: "/w/acme/" }, { label: "Workforce" }],
};
const ROSTER = { icon: "bot", label: "Workforce", ...panel };
const AGENT = {
  icon: "bot",
  label: "Market Scout",
  ariaLabel: "Market Scout, agent in Workforce",
  leading: {
    id: "w1",
    kind: "worker",
    role: "analyst",
    name: "Market Scout",
    avatar: null,
  },
  ...panel,
};

test("leading replaces the icon only when brand.leading is set", () => {
  const agent = html({ brand: AGENT, renderIcon, leading });
  assert.match(
    agent,
    /<span class="brand-leading"><b class="face">Market Scout<\/b><\/span>/,
  );
  assert.doesNotMatch(agent, /class="icon"/);

  // No brand.leading: the icon, as before, even with the snippet given.
  const roster = html({ brand: ROSTER, renderIcon, leading });
  assert.match(roster, /<i class="icon">bot<\/i>/);
  assert.doesNotMatch(roster, /brand-leading|class="face"/);

  // brand.leading without the snippet: the icon too.
  const bare = html({ brand: AGENT, renderIcon });
  assert.match(bare, /<i class="icon">bot<\/i>/);
  assert.doesNotMatch(bare, /brand-leading/);

  // NavBar forwards its brandLeading snippet.
  const bar = html({ brand: AGENT, renderIcon, brandLeading: leading }, NavBar);
  assert.match(
    bar,
    /<span class="brand-leading"><b class="face">Market Scout<\/b><\/span>/,
  );
});

test("aria-label is set from brand.ariaLabel", () => {
  const agent = html({ brand: AGENT, renderIcon, leading });
  const button =
    agent.match(/<button[^>]*class="navbar-brand[^"]*"[^>]*>/)?.[0] ?? "";
  assert.match(button, /aria-label="Market Scout, agent in Workforce"/);
  assert.doesNotMatch(button, /title=/);
  assert.match(agent, /<span class="brand-label">Market Scout<\/span>/);

  const roster = html({ brand: ROSTER, renderIcon });
  const plain =
    roster.match(/<button[^>]*class="navbar-brand[^"]*"[^>]*>/)?.[0] ?? "";
  assert.doesNotMatch(plain, /aria-label=/);

  const long = html({
    brand: { ...AGENT, title: "A very long agent name for a line" },
  });
  assert.match(long, /<button[^>]*title="A very long agent name for a line"/);
});

test("the label truncates on one line", () => {
  const source = readFileSync(
    new URL("../src/components/navigation/NavBarBrand.svelte", import.meta.url),
    "utf8",
  );
  const css = source.slice(source.indexOf("<style>"));
  // The rule outside any media block: it holds at every width.
  const top = css.replace(/@media[^{]*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, "");
  const rule = top.match(/\.brand-label\s*\{([^}]*)\}/)?.[1] ?? "";
  assert.match(rule, /min-width:\s*0/);
  assert.match(rule, /overflow:\s*hidden/);
  assert.match(rule, /text-overflow:\s*ellipsis/);
  assert.match(rule, /white-space:\s*nowrap/);
  assert.match(
    rule,
    /max-inline-size:\s*var\(--navbar-brand-label-max,\s*16rem\)/,
  );
  // The leading mark is held to the label's line box: the trigger keeps its height.
  assert.match(top, /\.brand-leading\s*\{[^}]*block-size:\s*var\(--line-sm\)/);
  assert.match(
    top,
    /\.navbar-brand\s*\{[^}]*min-block-size:\s*calc\(var\(--line-sm\) \+ var\(--space-3\) \* 2\)/,
  );
});
