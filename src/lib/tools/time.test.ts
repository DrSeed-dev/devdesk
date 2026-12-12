import { describe, expect, it } from "vitest";
import {
  formatRelative,
  parseTimestamp,
  toDateTimeLocalValue,
  toUnix,
} from "./time";

describe("timestamps", () => {
  it("reads seconds and milliseconds", () => {
    expect(parseTimestamp("1700000000")?.getTime()).toBe(1700000000000);
    expect(parseTimestamp("1700000000000")?.getTime()).toBe(1700000000000);
  });

  it("rejects things that are not whole numbers", () => {
    expect(parseTimestamp("12abc")).toBeNull();
    expect(parseTimestamp("")).toBeNull();
  });

  it("converts a date to Unix time", () => {
    expect(toUnix(new Date(1700000000123))).toEqual({
      seconds: 1700000000,
      milliseconds: 1700000000123,
    });
  });

  it("describes times relative to now", () => {
    const now = new Date(2026, 10, 23, 12, 0, 0);
    expect(formatRelative(new Date(now.getTime() - 3 * 3600_000), now)).toBe(
      "3 hours ago",
    );
    expect(formatRelative(new Date(now.getTime() + 2 * 86_400_000), now)).toBe(
      "in 2 days",
    );
  });

  it("builds the value a date-time input expects", () => {
    expect(toDateTimeLocalValue(new Date(2026, 0, 5, 9, 7))).toBe(
      "2026-01-05T09:07",
    );
  });
});
