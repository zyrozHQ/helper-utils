import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { bytesToBase64 } from "../../lib/bytes.js";
import tool from "./run.js";

const run = (input: string, show = "all") => tool.run(input, { show });
const part = (text: string) => bytesToBase64(new TextEncoder().encode(text)).replace(/=+$/, "");
const token = (payload: string, signature = "c2ln") =>
  `${part('{"alg":"HS256"}')}.${part(payload)}.${signature}`;

describe("JWT decoder", () => {
  beforeEach(() => vi.useFakeTimers({ now: Date.UTC(2026, 0, 3) }));
  afterEach(() => vi.useRealTimers());

  it("shows the header, the payload and the times, and says the signature isn't checked", () => {
    expect(run(tool.manifest.sample ?? "")).toEqual({
      ok: true,
      output: `Header
{
  "alg": "HS256",
  "typ": "JWT"
}

Payload
{
  "sub": "user_42",
  "name": "Asha",
  "role": "admin",
  "iat": 1767225600,
  "exp": 2082758400
}

Times
Issued:     2026-01-01 00:00:00 UTC (2 days ago)
Expires:    2036-01-01 00:00:00 UTC (in 9 years)`,
      note: "Expires in 9 years. Signature not checked",
    });
  });

  it("says when a token has expired, isn't valid yet or never expires", () => {
    expect(run(token('{"exp":1767398399}'))).toMatchObject({
      note: "Expired 1 second ago. Signature not checked",
    });
    expect(run(token('{"nbf":1767398460}'))).toMatchObject({
      note: "Not valid yet. No expiry date. Signature not checked",
    });
    expect(run(token("{}", ""))).toMatchObject({
      note: "No expiry date. This token has no signature",
    });
    expect(run(token('{"exp":1e300}'))).toMatchObject({ ok: true });
  });

  it("shows one part when asked, with large numbers and other scripts intact", () => {
    const payload = '{"id":12345678901234567890,"name":"தமிழ்"}';
    expect(run(token(payload), "payload")).toMatchObject({
      output: '{\n  "id": 12345678901234567890,\n  "name": "தமிழ்"\n}',
    });
    expect(run(token(payload), "header")).toMatchObject({ output: '{\n  "alg": "HS256"\n}' });
  });

  it("accepts a copied header line, quotes and line breaks", () => {
    const good = token("{}");
    for (const text of [`Authorization: Bearer ${good}`, `"${good}"`, good.replace(".", ".\n")]) {
      expect(run(text)).toMatchObject({ ok: true });
    }
  });

  it.each([
    ["abc", "A JWT has three parts with a dot between them, but this has 1."],
    ["a.b.c.d.e", "This token is encrypted (a JWE), so it can't be read without its key."],
    ["!!.e30.x", "The header of this token isn't valid Base64. Check that all of it was copied."],
    ["e30.WzFd.x", "The payload of this token isn't a JSON object, so this isn't a JWT."],
  ])("explains %j", (input, error) => {
    expect(run(input)).toEqual({ ok: false, error });
  });

  it("shows nothing for empty input", () => {
    expect(run(" ")).toEqual({ ok: true, output: "" });
  });
});
