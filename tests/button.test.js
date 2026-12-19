/**
 * Button: fill (`variant`) and meaning (`tone`) are separate props
 * (typography audit 2026-12-13). Existing calls render as before.
 */

import "./helpers/dev-env.js";
import "./helpers/svelte-server.js";
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { render } from "svelte/server";
import { compile } from "svelte/compiler";

const { default: Button } =
  await import("../src/components/primitives/Button.svelte");
const cls = (props) => {
  const { body } = render(Button, { props });
  return body
    .match(/class="([^"]*)"/)[1]
    .split(/\s+/)
    .filter((c) => c && !c.startsWith("svelte-"));
};

test("no variant and no tone: primary md, as before", () => {
  assert.deepEqual(cls({}), ["jera-btn", "primary", "md"]);
  assert.deepEqual(cls({ variant: "ghost", size: "sm" }), [
    "jera-btn",
    "ghost",
    "sm",
  ]);
});

test("a tone without a variant is plain", () => {
  assert.deepEqual(cls({ tone: "go", size: "sm" }), [
    "jera-btn",
    "plain",
    "sm",
    "tone",
    "tone-go",
  ]);
  assert.deepEqual(cls({ variant: "solid", tone: "go" }), [
    "jera-btn",
    "solid",
    "md",
    "tone",
    "tone-go",
  ]);
});

test("an unknown tone is ignored", () => {
  assert.deepEqual(cls({ tone: "purple" }), ["jera-btn", "primary", "md"]);
});

test("modifiers and consumer class still land", () => {
  assert.deepEqual(
    cls({
      tone: "danger",
      size: "xs",
      iconOnly: true,
      shape: "round",
      fullWidth: true,
      class: "mine",
    }),
    [
      "jera-btn",
      "plain",
      "xs",
      "tone",
      "tone-danger",
      "full-width",
      "icon-only",
      "round",
      "mine",
    ],
  );
});

test("css: plain and every tone ship, sm is 32 px on desktop, 40 px only on touch or a phone", () => {
  const source = readFileSync(
    new URL("../src/components/primitives/Button.svelte", import.meta.url),
    "utf8",
  );
  const { css } = compile(source, {
    filename: "Button.svelte",
    css: "external",
  });
  const code = css.code;
  for (const t of ["go", "neutral", "danger", "review", "link"]) {
    assert.match(
      code,
      new RegExp(`\\.tone-${t}\\.svelte-[a-z0-9]+\\s*\\{`),
      `tone-${t}`,
    );
  }
  assert.match(
    code,
    /\.plain\.svelte-[a-z0-9]+\s*\{[^}]*background-color:\s*transparent/,
  );
  assert.match(code, /\.sm\.svelte-[a-z0-9]+\s*\{[^}]*min-height:\s*2rem/);
  // The 40 px pane rule sits inside the coarse pointer / phone width query,
  // and the pane's own width never decides it (X15: one height across tabs).
  const media = code.indexOf("@media (pointer: coarse), (max-width: 40rem)");
  const container = code.indexOf("@container pane (min-width: 0)");
  assert.ok(
    media >= 0 && container > media,
    "pane rule is gated by pointer or width",
  );
  assert.doesNotMatch(code, /@container pane \(max-width/, "no pane-width arm");
});
