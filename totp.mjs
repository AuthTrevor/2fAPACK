const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

export function decodeBase32(input) {
  const normalized = input.replace(/[\\s-]/g, "").toUpperCase();
  const match = normalized.match(/^([A-Z2-7]+)(=*)$/);
  if (!match) {
    throw new Error("invalid-secret");
  }

  const [, data, padding] = match;
  const paddingByRemainder = { 0: 0, 2: 6, 4: 4, 5: 3, 7: 1 };
  const expectedPadding = paddingByRemainder[data.length % 8];
  if (expectedPadding === undefined || (padding && padding.length !== expectedPadding)) {
    throw new Error("invalid-secret");
  }

  const bytes = [];
  let buffer = 0;
  let bitsInBuffer = 0;
  for (const character of data) {
    const value = alphabet.indexOf(character);
    buffer = (buffer << 5) | value;
    bitsInBuffer += 5;
    if (bitsInBuffer >= 8) {
      bitsInBuffer -= 8;
      bytes.push((buffer >> bitsInBuffer) & 0xff);
      buffer &= (1 << bitsInBuffer) - 1;
    }
  }

  if (buffer !== 0 || bytes.length === 0) {
    throw new Error("invalid-secret");
  }
  return new Uint8Array(bytes);
}

export async function generateTotp(secret, timestamp = Date.now()) {
  const counter = BigInt(Math.floor(timestamp / 30_000));
  const counterBytes = new Uint8Array(8);
  let remaining = counter;
  for (let index = counterBytes.length - 1; index >= 0; index -= 1) {
    counterBytes[index] = Number(remaining & 0xffn);
    remaining >>= 8n;
  }

  const key = await crypto.subtle.importKey(
    "raw",
    secret,
    { name: "HMAC", hash: "SHA-1" },
    false,
    ["sign"]
  );
  const digest = new Uint8Array(await crypto.subtle.sign("HMAC", key, counterBytes));
  const offset = digest[digest.length - 1] & 0x0f;
  const binary = ((digest[offset] & 0x7f) << 24)
    | (digest[offset + 1] << 16)
    | (digest[offset + 2] << 8)
    | digest[offset + 3];
  return String(binary % 1_000_000).padStart(6, "0");
}
