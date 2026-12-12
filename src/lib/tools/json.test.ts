import { describe, expect, it } from "vitest";
import { processJson } from "./json";

describe("processJson", () => {
  it("formats with the chosen indentation", () => {
    const result = processJson('{"b":1,"a":[1]}', "format2", false);
    expect(result).toEqual({
      ok: true,
      output: '{\n  "b": 1,\n  "a": [\n    1\n  ]\n}',
    });
  });

  it("minifies", () => {
    expect(processJson('{ "a" : 1 , "b" : [1, 2] }', "minify", false)).toEqual({
      ok: true,
      output: '{"a":1,"b":[1,2]}',
    });
  });

  it("sorts keys at every depth and leaves arrays in order", () => {
    expect(processJson('{"b":1,"a":{"d":2,"c":3}}', "minify", true)).toEqual({
      ok: true,
      output: '{"a":{"c":3,"d":2},"b":1}',
    });
    expect(processJson("[3,1,2]", "minify", true)).toEqual({
      ok: true,
      output: "[3,1,2]",
    });
  });

  it("reports where broken JSON went wrong", () => {
    const result = processJson('{"a":1,}', "format2", false);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(typeof result.line).toBe("number");
    }
  });

  // This documents a KNOWN weakness found in the review (milestone M3 fixes it).
  // JavaScript cannot hold very large numbers exactly, so the formatter changes them.
  it.fails("keeps very large numbers exactly as written", () => {
    const result = processJson('{"id":12345678901234567890}', "minify", false);
    expect(result).toEqual({ ok: true, output: '{"id":12345678901234567890}' });
  });
});
