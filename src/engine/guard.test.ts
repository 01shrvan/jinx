import assert from "node:assert/strict";
import { test } from "node:test";
import { isPublicIp, resolvePublicIp } from "./guard";

const PUBLIC = [
  "4.187.247.160",
  "2a04:4e42:31::774",
  "64:ff9b::4bb:f7a0",
  "::ffff:8.8.8.8",
];

const PRIVATE = [
  "127.0.0.1",
  "10.0.0.8",
  "192.168.1.1",
  "172.16.4.2",
  "169.254.169.254",
  "100.64.0.1",
  "0.0.0.0",
  "::1",
  "fd00::1",
  "fe80::1",
  "::ffff:127.0.0.1",
  "64:ff9b::7f00:1",
  "64:ff9b::a9fe:a9fe",
  "64:ff9b::c0a8:101",
  "not an ip",
];

for (const ip of PUBLIC) {
  test(`${ip} is public`, () => assert.equal(isPublicIp(ip), true));
}

for (const ip of PRIVATE) {
  test(`${ip} is refused`, () => assert.equal(isPublicIp(ip), false));
}

test("localhost is refused", async () => {
  await assert.rejects(resolvePublicIp("localhost"));
});

test("a bracketed loopback address is refused", async () => {
  await assert.rejects(resolvePublicIp("[::1]"));
});
