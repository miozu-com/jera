/** ProgressBar variant "neutral" (opt-in, rev 7): a base04 fill; the default stays primary. */

import "./helpers/svelte-server.js";
import { test } from "node:test";
import assert from "node:assert/strict";
import { render } from "svelte/server";

const { default: ProgressBar } = await import("../src/components/feedback/ProgressBar.svelte");

test("neutral fills with base04; primary is unchanged", () => {
  assert.match(render(ProgressBar, { props: { value: 3, max: 5, size: "xs", variant: "neutral" } }).body, /background: var\(--color-base04\)/);
  assert.match(render(ProgressBar, { props: { value: 3, max: 5 } }).body, /background: var\(--color-base0D\)/);
});
