import assert from "node:assert/strict";
import { test } from "node:test";
import { shorten, summarise } from "./share-summary";

const same = { match: "same" };
const part = { match: "part" };

test("the summary counts who does it and who comes close", () => {
  assert.equal(
    summarise([same, same, part, { match: "other" }]),
    "2 already do this and 1 comes close.",
  );
  assert.equal(summarise([same]), "1 already does this.");
  assert.equal(
    summarise([part, part]),
    "Nobody we found does all of it, 2 come close.",
  );
  assert.equal(summarise([]), "Nobody doing this turned up.");
});

test("a long idea is cut between words", () => {
  assert.equal(
    shorten("an app that splits bills", 40),
    "an app that splits bills",
  );
  assert.equal(
    shorten("an app that splits a restaurant bill", 22),
    "an app that splits...",
  );
  assert.equal(shorten("a".repeat(50), 20).length, 20);
});
