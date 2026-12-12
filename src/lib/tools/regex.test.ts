import { describe, expect, it } from "vitest";
import { REGEX_SAMPLE_PATTERN, REGEX_SAMPLE_TEXT, runRegex } from "./regex";

describe("runRegex", () => {
  it("finds every match and rebuilds the text from its pieces", () => {
    const result = runRegex(REGEX_SAMPLE_PATTERN, "", REGEX_SAMPLE_TEXT);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.matches.map((m) => m.text)).toEqual([
        "ada@example.com",
        "bayo@devdesk.dev",
      ]);
      expect(result.segments.map((s) => s.text).join("")).toBe(
        REGEX_SAMPLE_TEXT,
      );
    }
  });

  it("lists capture groups", () => {
    const result = runRegex("(\\d{4})-(\\d{2})", "", "on 2026-12-01");
    expect(result.ok && result.matches[0].groups).toEqual(["2026", "12"]);
  });

  it("supports flags", () => {
    const result = runRegex("DEV", "i", "devdesk");
    expect(result.ok && result.matches).toHaveLength(1);
  });

  it("reports a broken pattern instead of crashing", () => {
    expect(runRegex("(", "", "x").ok).toBe(false);
  });

  it("copes with an empty pattern and with empty matches", () => {
    expect(runRegex("", "", "abc").ok).toBe(true);
    expect(runRegex("a*", "", "baaac").ok).toBe(true);
  });

  it("caps the number of matches it shows", () => {
    const result = runRegex("a", "", "a".repeat(2000));
    expect(result.ok && result.truncated).toBe(true);
  });

  // KNOWN weakness from the review (milestone M3 fixes it): a pattern like this
  // can freeze the tab. Skipped on purpose, because running it would freeze the test too.
  it.skip("stops a runaway pattern such as (a+)+$ before it freezes the page", () => {});
});
