import { describe, expect, it } from "vitest";
import { base64Decode, base64Encode, urlDecode, urlEncode } from "./encoding";

describe("Base64", () => {
  it("encodes and decodes", () => {
    expect(base64Encode("hello", false)).toBe("aGVsbG8=");
    expect(base64Decode("aGVsbG8=")).toBe("hello");
  });

  it("handles emoji and accented letters", () => {
    const text = "Ṭẹ́st 🚀 Lagos";
    expect(base64Decode(base64Encode(text, false))).toBe(text);
  });

  it("makes URL-safe output with no +, / or =", () => {
    const encoded = base64Encode("subjects?_d>>", true);
    expect(encoded).not.toMatch(/[+/=]/);
    expect(base64Decode(encoded)).toBe("subjects?_d>>");
  });

  it("decodes text without padding", () => {
    expect(base64Decode("aGVsbG8")).toBe("hello");
  });

  it("rejects text that is not Base64", () => {
    expect(() => base64Decode("not base64!!")).toThrow();
  });
});

describe("URL encoding", () => {
  it("encodes and decodes", () => {
    expect(urlEncode("a b&c=d/é")).toBe("a%20b%26c%3Dd%2F%C3%A9");
    expect(urlDecode("a%20b%26c")).toBe("a b&c");
  });

  it("rejects broken input", () => {
    expect(() => urlDecode("%E0%A4%A")).toThrow();
  });
});
