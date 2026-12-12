import { describe, expect, it } from "vitest";
import { parseLinkedinUrl } from "./linkedin";

describe("parseLinkedinUrl", () => {
  it("allows an empty link", () => {
    expect(parseLinkedinUrl("   ")).toEqual({ ok: true, url: "", handle: "" });
  });

  it("cleans tracking junk and saves the canonical link", () => {
    const result = parseLinkedinUrl(
      "https://www.linkedin.com/in/ada-obi-123/?utm_source=share&x=1#top",
    );
    expect(result).toEqual({
      ok: true,
      url: "https://www.linkedin.com/in/ada-obi-123",
      handle: "in/ada-obi-123",
    });
  });

  it.each([
    ["linkedin.com/in/ada", "https://www.linkedin.com/in/ada"],
    ["https://ng.linkedin.com/in/ada", "https://www.linkedin.com/in/ada"],
    ["in/ada-obi", "https://www.linkedin.com/in/ada-obi"],
    [
      "https://www.linkedin.com/company/acme/",
      "https://www.linkedin.com/company/acme",
    ],
  ])("accepts %s", (input, expected) => {
    const result = parseLinkedinUrl(input);
    expect(result.ok && result.url).toBe(expected);
  });

  it.each([
    "https://evil.com/in/ada",
    "https://linkedin.com.evil.com/in/ada",
    "javascript:alert(1)",
    "https://www.linkedin.com/",
    "https://www.linkedin.com/feed/",
    "not a link at all",
  ])("rejects %s", (input) => {
    expect(parseLinkedinUrl(input).ok).toBe(false);
  });
});
