import { describe, expect, it } from "vitest";
import {
  estimateEntropyBits,
  generatePassword,
  generateUuids,
  poolSize,
  strengthLabel,
  type PasswordOptions,
} from "./generators";

const all: PasswordOptions = {
  length: 16,
  lowercase: true,
  uppercase: true,
  numbers: true,
  symbols: true,
};

describe("generatePassword", () => {
  it("has the requested length", () => {
    expect(generatePassword(all)).toHaveLength(16);
  });

  it("always includes every chosen kind of character, even when short", () => {
    for (let i = 0; i < 200; i++) {
      const password = generatePassword({ ...all, length: 8 }) as string;
      expect(password).toMatch(/[a-z]/);
      expect(password).toMatch(/[A-Z]/);
      expect(password).toMatch(/\d/);
      expect(password).toMatch(/[^A-Za-z0-9]/);
    }
  });

  it("can be digits only", () => {
    const options = {
      length: 12,
      lowercase: false,
      uppercase: false,
      numbers: true,
      symbols: false,
    };
    expect(generatePassword(options)).toMatch(/^\d{12}$/);
  });

  it("returns nothing when no kind of character is chosen", () => {
    const none = {
      length: 12,
      lowercase: false,
      uppercase: false,
      numbers: false,
      symbols: false,
    };
    expect(generatePassword(none)).toBeNull();
  });

  it("never makes the same password twice in a row", () => {
    expect(generatePassword(all)).not.toBe(generatePassword(all));
  });
});

describe("strength", () => {
  it("measures the character pool and entropy", () => {
    expect(poolSize({ ...all, symbols: false })).toBe(62);
    expect(estimateEntropyBits({ ...all, symbols: false })).toBe(95);
  });

  it("labels strength", () => {
    expect([30, 50, 70, 95].map(strengthLabel)).toEqual([
      "Weak",
      "Fair",
      "Strong",
      "Very strong",
    ]);
  });
});

describe("generateUuids", () => {
  it("makes unique, well-formed version 4 UUIDs", () => {
    const ids = generateUuids(5);
    expect(new Set(ids).size).toBe(5);
    for (const id of ids) {
      expect(id).toMatch(
        /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
      );
    }
  });
});
