import { describe, expect, it } from "vitest";
import { JWT_SAMPLE, decodeJwt } from "./jwt";

describe("decodeJwt", () => {
  it("reads the header, payload and expiry of the sample token", () => {
    const result = decodeJwt(JWT_SAMPLE);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.header).toMatchObject({ alg: "HS256" });
      expect(result.value.payload).toMatchObject({ name: "DrSeed Dev" });
      expect(result.value.expiresAt).toBeInstanceOf(Date);
      expect(result.value.times).toHaveLength(2);
    }
  });

  it("accepts a Bearer prefix", () => {
    expect(decodeJwt(`Bearer ${JWT_SAMPLE}`).ok).toBe(true);
  });

  it("rejects tokens that are the wrong shape", () => {
    expect(decodeJwt("aaa.bbb").ok).toBe(false);
    expect(decodeJwt("aGVsbG8.bm90LWpzb24.sig").ok).toBe(false);
  });
});
