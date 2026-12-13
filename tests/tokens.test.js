/**
 * The type and rhythm tokens of 2026-12-13 (sourcing workboard spec, phase
 * 1): each is defined once with the spec's value, and nothing that existed
 * before changed value.
 */

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (f) => readFileSync(new URL(`../src/tokens/${f}`, import.meta.url), "utf8");
const defs = (css) => {
  const out = {};
  for (const m of css.matchAll(/(--[a-z0-9-]+):\s*([^;]+);/g)) {
    assert.ok(!(m[1] in out), `${m[1]} defined twice`);
    out[m[1]] = m[2].trim();
  }
  return out;
};

test("typography: one line height per size, prose ratio, title tracking", () => {
  const t = defs(read("typography.css"));
  assert.deepEqual(
    {
      "--line-2xs": t["--line-2xs"], "--line-xs": t["--line-xs"], "--line-dense": t["--line-dense"],
      "--line-sm": t["--line-sm"], "--line-base": t["--line-base"], "--line-lg": t["--line-lg"],
      "--line-xl": t["--line-xl"], "--line-2xl": t["--line-2xl"], "--line-prose": t["--line-prose"],
      "--tracking-title": t["--tracking-title"],
    },
    {
      "--line-2xs": "1rem", "--line-xs": "1.125rem", "--line-dense": "1.125rem", "--line-sm": "1.25rem",
      "--line-base": "1.5rem", "--line-lg": "1.5rem", "--line-xl": "1.75rem", "--line-2xl": "2rem",
      "--line-prose": "1.6", "--tracking-title": "-0.01em",
    }
  );
  // Nothing existing moved.
  assert.equal(t["--text-dense"], "0.8125rem");
  assert.equal(t["--text-sm"], "0.875rem");
  assert.equal(t["--leading-normal"], "1.5");
});

test("spacing: gaps by relationship, page measures, row heights, fact label", () => {
  const s = defs(read("spacing.css"));
  assert.deepEqual(
    {
      "--gap-bind": s["--gap-bind"], "--gap-row": s["--gap-row"], "--gap-block": s["--gap-block"],
      "--gap-group": s["--gap-group"], "--gap-section": s["--gap-section"], "--page-inset": s["--page-inset"],
      "--page-measure": s["--page-measure"], "--measure-form": s["--measure-form"], "--measure-prose": s["--measure-prose"],
      "--row-height-dense": s["--row-height-dense"], "--row-height": s["--row-height"], "--fact-label": s["--fact-label"],
    },
    {
      "--gap-bind": "var(--space-2)", "--gap-row": "var(--space-4)", "--gap-block": "var(--space-6)",
      "--gap-group": "var(--space-10)", "--gap-section": "var(--space-16)", "--page-inset": "var(--space-12)",
      "--page-measure": "60rem", "--measure-form": "40rem", "--measure-prose": "65ch",
      "--row-height-dense": "2rem", "--row-height": "3rem", "--fact-label": "9rem",
    }
  );
  // The gaps resolve to 4, 8, 12, 20, 32 and the inset to 24 px.
  const px = (v) => s[v.match(/var\((--space-\d+)\)/)[1]];
  assert.deepEqual(
    ["--gap-bind", "--gap-row", "--gap-block", "--gap-group", "--gap-section", "--page-inset"].map((k) => px(s[k])),
    ["4px", "8px", "12px", "20px", "32px", "24px"]
  );
  assert.equal(s["--space-6"], "12px");
});

test("typography 2026-12-13: Geist first, reading lines", () => {
  const t = defs(read("typography.css"));
  assert.match(t["--font-sans"], /^"Geist Variable", "Geist", "Geist Fallback", ui-sans-serif/);
  assert.deepEqual(
    [t["--line-read-xs"], t["--line-read-dense"], t["--line-read-sm"], t["--line-read-base"]],
    ["1.125rem", "1.25rem", "1.375rem", "1.5rem"]
  );
});

test("colors 2026-12-13: white page, three inks, action tones in both themes", () => {
  const css = read("colors.css");
  const light = css.slice(css.indexOf('[data-theme="miozu-light"] {'));
  const l = {};
  for (const m of light.matchAll(/(--[a-z0-9-]+):\s*([^;]+);/g)) if (!(m[1] in l)) l[m[1]] = m[2].trim();
  assert.equal(l["--gray-1"], "oklch(1 0 0)");
  assert.equal(l["--gray-11"], "oklch(0.480 0.014 265)"); // 4.8:1 on gray-5 (review 2026-12-13)
  assert.equal(l["--gray-12"], "oklch(0.300 0.012 265)");
  assert.equal(l["--base06"], "oklch(0.230 0.012 265)");
  for (const t of ["go", "neutral", "danger", "review", "link"]) {
    assert.ok(css.includes(`--action-${t}:`), `--action-${t}`);
    assert.ok(css.includes(`--action-${t}-fill:`), `--action-${t}-fill`);
  }
  // Dark ink never reaches pure white.
  assert.doesNotMatch(css.slice(0, css.indexOf('[data-theme="miozu-light"]')), /--base07:\s*oklch\(0\.99/);
});
