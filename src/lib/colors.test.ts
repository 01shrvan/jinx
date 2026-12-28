import assert from "node:assert/strict";
import { test } from "node:test";
import { parseColors, readColors } from "./colors";

test("only plain colours are read", () => {
  const css = "--ink: #0c0e0b;\n--radius: 0.5rem;\n--border: var(--ink);";
  assert.deepEqual(parseColors(css), { ink: "#0c0e0b" });
});

test("the colours the preview pictures need are in globals.css", async () => {
  const colors = await readColors();
  for (const name of ["ink", "sheet", "cream", "moss", "eye", "graphite"]) {
    assert.ok(colors[name], name);
  }
});
