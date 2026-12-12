import { describe, expect, it } from "vitest";
import { parseBackup, restoreBackup, summarizeBackup } from "./backup";

const backup = (data: object, app = "devdesk") =>
  JSON.stringify({ app, version: 1, data });

describe("parseBackup", () => {
  it("accepts a normal backup", () => {
    const result = parseBackup(backup({ "devdesk-weather-city": "Lagos" }));
    expect(result.ok).toBe(true);
  });

  it.each([
    ["text that isn't JSON", "not json{"],
    ["a list instead of an object", "[1,2]"],
    ["a backup from another app", backup({}, "other")],
    ["a backup with no DevDesk data", backup({ unknown: 1 })],
  ])("refuses %s", (_name, text) => {
    expect(parseBackup(text).ok).toBe(false);
  });

  it("refuses data in the wrong format", () => {
    expect(parseBackup(backup({ "devdesk-todos": [{ id: 1 }] })).ok).toBe(
      false,
    );
  });

  it("ignores unknown keys instead of storing them", () => {
    const result = parseBackup(
      backup({ "devdesk-weather-city": "X", evil: 1 }),
    );
    expect(result.ok && "evil" in result.data).toBe(false);
  });

  it("survives a hand-made file that uses the name __proto__", () => {
    const result = parseBackup(
      '{"app":"devdesk","data":{"__proto__":{"x":1},"devdesk-weather-city":"Abuja"}}',
    );
    expect(result.ok && Object.keys(result.data)).toEqual([
      "devdesk-weather-city",
    ]);
  });
});

describe("summarizeBackup", () => {
  it("describes what is inside", () => {
    const todos = [{ id: "1", title: "A", isCompleted: false }];
    expect(summarizeBackup({ "devdesk-todos": todos })).toBe("1 task");
    expect(summarizeBackup({ "devdesk-weather-city": "X" })).toBe(
      "your saved settings",
    );
  });
});

describe("restoreBackup", () => {
  it("replaces what is saved and clears what the backup doesn't contain", () => {
    localStorage.setItem("devdesk-todos", "[]");
    restoreBackup({ "devdesk-weather-city": "Abuja" });
    expect(localStorage.getItem("devdesk-weather-city")).toBe('"Abuja"');
    expect(localStorage.getItem("devdesk-todos")).toBeNull();
  });
});
