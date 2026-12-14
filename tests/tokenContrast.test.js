/**
 * Text tokens clear 4.5:1 (WCAG 1.4.3) on every surface they may sit on, not
 * only on the page (review 2026-12-13). Values are read from colors.css and
 * converted OKLCH -> sRGB -> WCAG relative luminance, so a token change that
 * breaks a pair fails here.
 *
 * Surfaces: gray-1 page, gray-2 raised, gray-3 component, gray-4 hover,
 * gray-5 selected. Plain buttons are also checked on their 16% press tint
 * over gray-3 (color-mix in srgb, composited in gamma space).
 */

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const css = readFileSync(
  new URL("../src/tokens/colors.css", import.meta.url),
  "utf8",
).replace(/\/\*[\s\S]*?\*\//g, "");

/** Top-level blocks in source order: [{ selector, decls }] */
const blocks = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(
  ([, sel, body]) => ({
    selector: sel.trim(),
    decls: Object.fromEntries(
      [...body.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)].map(([, k, v]) => [
        k,
        v.trim(),
      ]),
    ),
  }),
);

/** Declarations that apply to an element with this theme (cascade by order). */
function themeMap(theme) {
  const map = {};
  for (const { selector, decls } of blocks) {
    const sels = selector.split(",").map((s) => s.trim());
    const applies = sels.some(
      (s) =>
        s === ":root" ||
        s === "[data-theme]" ||
        (theme === "light" && s === '[data-theme="miozu-light"]'),
    );
    if (applies) Object.assign(map, decls);
  }
  return map;
}

function resolve(map, name, depth = 0) {
  assert.ok(depth < 10, `var cycle at ${name}`);
  const v = map[name];
  assert.ok(v, `${name} is not declared`);
  const ref = v.match(/^var\((--[\w-]+)\)$/);
  return ref ? resolve(map, ref[1], depth + 1) : v;
}

function oklchToLinear(value) {
  const m = value.match(/^oklch\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)\s*\)$/);
  assert.ok(m, `not an oklch literal: ${value}`);
  const [L, C, H] = m.slice(1).map(Number);
  const h = (H * Math.PI) / 180;
  const a = C * Math.cos(h);
  const b = C * Math.sin(h);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const mm = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * mm + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * mm - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * mm + 1.707614701 * s,
  ].map((x) => Math.min(1, Math.max(0, x)));
}

const encode = (x) =>
  x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055;
const decode = (x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4);
const tint = (fg, bg, p) =>
  fg.map((v, i) => decode(encode(v) * p + encode(bg[i]) * (1 - p)));
const lum = ([r, g, b]) => 0.2126 * r + 0.7152 * g + 0.0722 * b;
const ratio = (x, y) => {
  const [hi, lo] = [lum(x), lum(y)].sort((p, q) => q - p);
  return (hi + 0.05) / (lo + 0.05);
};

const ACTIONS = ["go", "neutral", "danger", "review", "link"];
const STATUSES = ["needs", "waiting", "done", "off"];

for (const theme of ["dark", "light"]) {
  const map = themeMap(theme);
  const color = (name) => oklchToLinear(resolve(map, name));
  const surface = (n) => color(`--gray-${n}`);

  const check = (ink, upTo) => {
    for (let n = 1; n <= upTo; n++) {
      const r = ratio(color(ink), surface(n));
      assert.ok(r >= 4.5, `${theme} ${ink} on gray-${n} is ${r.toFixed(2)}:1`);
    }
  };

  test(`${theme}: body, title and secondary ink clear 4.5:1 on gray-1 to gray-5`, () => {
    for (const ink of ["--color-base04", "--color-base05", "--color-base06"])
      check(ink, 5);
  });

  test(`${theme}: action text clears 4.5:1 on gray-1 to gray-5 and on its press tint`, () => {
    for (const tone of ACTIONS) {
      const ink = `--action-${tone}`;
      check(ink, 5);
      const pressed = tint(color(ink), surface(3), 0.16);
      const r = ratio(color(ink), pressed);
      assert.ok(
        r >= 4.5,
        `${theme} ${ink} on its press tint over gray-3 is ${r.toFixed(2)}:1`,
      );
    }
  });

  test(`${theme}: status tones clear 4.5:1 on gray-1 to gray-5`, () => {
    for (const tone of STATUSES) check(`--status-${tone}`, 5);
  });

  test(`${theme}: status hues read apart: needs orange, waiting amber, only done green`, () => {
    // Owner 2026-12-14: "isn't green the done state?" Hue in OKLCH degrees.
    const hue = (tone) => {
      const v = resolve(map, `--status-${tone}`);
      const m = v.match(/^oklch\(\s*[\d.]+\s+[\d.]+\s+([\d.]+)\s*\)$/);
      assert.ok(m, `--status-${tone} is not an oklch literal: ${v}`);
      return Number(m[1]);
    };
    const [needs, waiting, done] = ["needs", "waiting", "done"].map(hue);
    assert.ok(
      needs >= 30 && needs <= 55,
      `${theme} needs hue ${needs} is not orange`,
    );
    assert.ok(
      waiting >= 65 && waiting <= 95,
      `${theme} waiting hue ${waiting} is not amber`,
    );
    assert.ok(
      waiting - needs >= 25,
      `${theme} needs and waiting are only ${waiting - needs} degrees apart`,
    );
    assert.ok(
      done >= 125 && done <= 170,
      `${theme} done hue ${done} is not green`,
    );
  });

  test(`${theme}: white text clears 4.5:1 on every solid action fill`, () => {
    const white = oklchToLinear(resolve(map, "--color-on-accent"));
    for (const tone of ["go", "danger", "review", "link"]) {
      const r = ratio(white, color(`--action-${tone}-fill`));
      assert.ok(
        r >= 4.5,
        `${theme} on-accent on --action-${tone}-fill is ${r.toFixed(2)}:1`,
      );
    }
  });
}

test("light: tertiary and placeholder greys clear 4.5:1 through gray-3", () => {
  const map = themeMap("light");
  for (const ink of ["--gray-9", "--gray-10"]) {
    for (let n = 1; n <= 3; n++) {
      const r = ratio(
        oklchToLinear(resolve(map, ink)),
        oklchToLinear(resolve(map, `--gray-${n}`)),
      );
      assert.ok(r >= 4.5, `light ${ink} on gray-${n} is ${r.toFixed(2)}:1`);
    }
  }
});

test("every action tone is declared in the light block, so nested themes resolve their own", () => {
  const light = blocks.filter(
    (b) => b.selector === '[data-theme="miozu-light"]',
  );
  for (const tone of ACTIONS) {
    assert.ok(
      light.some((b) => `--action-${tone}` in b.decls),
      `--action-${tone} missing in light`,
    );
  }
});
