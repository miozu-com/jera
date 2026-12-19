/**
 * ConfirmDialog: the confirm button's colour follows the variant's meaning
 * (2026-12-19). danger is solid red, warning solid orange (review), info,
 * success and any unknown variant solid green (go). Never the blue primary.
 */

import "./helpers/dev-env.js";
import "./helpers/svelte-server.js";
import { test } from "node:test";
import assert from "node:assert/strict";
import { render } from "svelte/server";

const { default: ConfirmDialog } = await import("../src/components/overlays/ConfirmDialog.svelte");

function confirmClasses(props) {
  const { body } = render(ConfirmDialog, { props: { open: true, confirmText: "Do it", ...props } });
  const buttons = [...body.matchAll(/<button[^>]*class="([^"]*jera-btn[^"]*)"[^>]*>([\s\S]*?)<\/button>/g)];
  const confirm = buttons.find((m) => m[2].includes("Do it"));
  assert.ok(confirm, "confirm button rendered");
  return confirm[1].split(/\s+/).filter((c) => c && !c.startsWith("svelte-"));
}

const cases = [
  ["danger", "tone-danger"],
  ["warning", "tone-review"],
  ["info", "tone-go"],
  ["success", "tone-go"],
  ["unknown", "tone-go"]
];

for (const [variant, tone] of cases) {
  test(`${variant}: solid ${tone}, not primary`, () => {
    const c = confirmClasses({ variant });
    assert.ok(c.includes("solid"), c.join(" "));
    assert.ok(c.includes("tone") && c.includes(tone), c.join(" "));
    assert.ok(!c.includes("primary"), c.join(" "));
  });
}

test("default variant is danger", () => {
  assert.ok(confirmClasses({}).includes("tone-danger"));
});
