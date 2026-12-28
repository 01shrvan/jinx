import assert from "node:assert/strict";
import { test } from "node:test";
import { parseAddress } from "./address";
import {
  brandOf,
  findHome,
  findTypedAddresses,
  isHomeOf,
  nameFromHost,
  tidyName,
} from "./names";

function address(url: string) {
  const parsed = parseAddress(url);
  assert.ok(parsed);
  return parsed;
}

const noLinks = async () => [];

test("an address inside the text is found", () => {
  const hosts = (text: string) =>
    findTypedAddresses(text).map(({ host }) => host);
  assert.deepEqual(hosts("parchi.shrvan.xyz"), ["parchi.shrvan.xyz"]);
  assert.deepEqual(hosts("like https://www.contra.com/a, but for cooks"), [
    "contra.com",
  ]);
  assert.deepEqual(hosts("an app that splits a bill"), []);
});

test("an article about a product leads to the product", async () => {
  const links = async () => [
    { url: "https://twitter.com/upwork" },
    { url: "https://www.upwork.com/hire" },
  ];
  const home = await findHome(
    "Upwork",
    address("https://umbrex.com/tools/upwork"),
    links,
  );
  assert.equal(home.host, "upwork.com");
});

test("a side address leads to the main one", async () => {
  const home = await findHome(
    "Fiverr",
    address("https://block.fiverr.com/"),
    noLinks,
  );
  assert.equal(home.host, "fiverr.com");
});

test("a product on another domain is left alone", async () => {
  const home = await findHome(
    "SplitReceipt",
    address("https://merzkevin.de/"),
    noLinks,
  );
  assert.equal(home.host, "merzkevin.de");
});

test("the same product under a longer title is one brand", () => {
  assert.equal(brandOf("Tab"), brandOf("Tab - The simple bill splitter"));
  assert.equal(brandOf("Otter.ai"), brandOf("otter.ai: AI notes"));
});

test("a headline is not a name", () => {
  const title = "I built Divvy to split restaurant bills from a photo";
  assert.equal(tidyName(title, "divvyai.app"), "Divvyai");
  assert.equal(tidyName("Rocket Money", "rocketmoney.com"), "Rocket Money");
});

test("a feedback board is never a product's home", () => {
  assert.equal(isHomeOf("OpusClip", "opusclip.canny.io"), false);
  assert.equal(isHomeOf("OpusClip", "opusclip.com"), true);
});

test("a name is read out of an address", () => {
  assert.equal(nameFromHost("align-network.xyz"), "align network");
});
