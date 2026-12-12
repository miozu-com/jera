/**
 * One focus ring everywhere (console redesign review): the underline Tabs'
 * active tab (always the focused one, selection follows focus) and ActionRow
 * draw jera's `--focus-ring-shadow`, as Button and Link do.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { compile } from "svelte/compiler";

const css = (path) =>
  compile(readFileSync(new URL(`../src/components/${path}`, import.meta.url), "utf8"), {
    filename: path,
    css: "external",
  }).css.code.replace(/\s+/g, " ");

/** The declarations of the last rule whose selector matches `re`. */
function lastRule(code, re) {
  const rules = [...code.matchAll(/([^{}]+)\{([^}]*)\}/g)].filter((m) => re.test(m[1]));
  return rules.at(-1)?.[2] ?? "";
}

test("the underline tabs' active tab keeps the focus ring, after the rule that clears its shadow", () => {
  const code = css("navigation/Tabs.svelte");
  const clear = code.search(/\.tabs-underline[^{}]*\.tab-active(:where\([^)]*\))? \{[^}]*box-shadow: none/);
  const ring = code.search(/\.tabs-underline[^{}]*\.tab-active[^{}]*:focus-visible \{[^}]*box-shadow: var\(--focus-ring-shadow\)/);
  assert.ok(clear >= 0 && ring > clear, "the focus rule comes after the clear");
});

test("ActionRow focus is the shared ring, not a solid outline", () => {
  const decl = lastRule(css("primitives/ActionRow.svelte"), /\.action-row[^{,]*:focus-visible\s*$/);
  assert.match(decl, /box-shadow: var\(--focus-ring-shadow\)/);
  assert.doesNotMatch(decl, /outline: 2px/);
});
