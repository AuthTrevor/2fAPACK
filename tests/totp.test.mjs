import assert from "node:assert/strict";
import { test } from "node:test";
import { webcrypto } from "node:crypto";
import { decodeBase32, generateTotp } from "../totp.mjs";

globalThis.crypto ??= webcrypto;

const secret = decodeBase32("GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ");

test("generates the RFC 6238 SHA-1 six-digit code at 59 seconds", async () => {
  assert.equal(await generateTotp(secret, 59_000), "287082");
});

test("generates the RFC 6238 SHA-1 six-digit code at 1111111109 seconds", async () => {
  assert.equal(await generateTotp(secret, 1_111_111_109_000), "081804");
});

test("accepts lowercase and padded Base32 secrets", () => {
  assert.deepEqual(decodeBase32("mzxw6==="), new TextEncoder().encode("foo"));
});

test("rejects malformed Base32 secrets", () => {
  assert.throws(() => decodeBase32("not a base32 secret!"), /invalid-secret/);
});
