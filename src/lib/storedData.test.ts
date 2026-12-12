import { describe, expect, it } from "vitest";
import {
  isKnownStorageKey,
  isValidStoredValue,
  repairStoredValue,
} from "./storedData";

const todo = { id: "1", title: "A", isCompleted: false };
const note = { id: "n", content: "hi", createdAt: "2026-01-01T00:00:00Z" };
const alarm = { id: "a", time: "07:30", label: "", enabled: true };
const contact = {
  id: "c",
  name: "Ada",
  role: "Mentor",
  note: "",
  linkedinUrl: "",
};

describe("repairStoredValue", () => {
  it("keeps healthy lists exactly as they are", () => {
    expect(repairStoredValue("devdesk-todos", [todo])).toEqual({
      status: "ok",
      value: [todo],
    });
  });

  it("drops only the broken items", () => {
    const result = repairStoredValue("devdesk-notes", [
      null,
      note,
      5,
      { id: 1 },
    ]);
    expect(result).toEqual({ status: "repaired", value: [note] });
  });

  it("drops a task whose done-or-not flag is not true or false", () => {
    const wrongFlag = { id: "2", title: "B", isCompleted: "yes" };
    const noTitle = { id: "3", isCompleted: false };
    expect(
      repairStoredValue("devdesk-todos", [todo, wrongFlag, noTitle]),
    ).toEqual({
      status: "repaired",
      value: [todo],
    });
  });

  it("refuses a list stored as the wrong kind of thing", () => {
    expect(repairStoredValue("devdesk-todos", { oops: true })).toEqual({
      status: "invalid",
    });
  });

  it("refuses unsafe links and impossible alarm times", () => {
    const unsafe = { ...contact, linkedinUrl: "javascript:alert(1)" };
    expect(repairStoredValue("devdesk-contacts", [unsafe])).toEqual({
      status: "repaired",
      value: [],
    });
    const badTime = { ...alarm, time: "99:99" };
    expect(repairStoredValue("devdesk-alarms", [badTime])).toEqual({
      status: "repaired",
      value: [],
    });
  });

  it("checks single settings", () => {
    expect(repairStoredValue("devdesk-weather-city", "Lagos").status).toBe(
      "ok",
    );
    expect(repairStoredValue("devdesk-weather-city", 5).status).toBe("invalid");
  });

  it("leaves keys without rules alone", () => {
    expect(repairStoredValue("devdesk-appearance", { anything: 1 })).toEqual({
      status: "unchecked",
    });
  });
});

describe("isValidStoredValue and isKnownStorageKey", () => {
  it("is strict: one bad item fails the whole list", () => {
    expect(isValidStoredValue("devdesk-todos", [todo, { id: 1 }])).toBe(false);
    expect(isValidStoredValue("devdesk-todos", [todo])).toBe(true);
  });

  it("accepts the optional contact fields only when they are the right type", () => {
    expect(
      isValidStoredValue("devdesk-contacts", [
        { ...contact, company: "Acme", followUpOn: "2026-11-25" },
      ]),
    ).toBe(true);
    expect(
      isValidStoredValue("devdesk-contacts", [
        { ...contact, followUpOn: "tomorrow" },
      ]),
    ).toBe(false);
    expect(
      isValidStoredValue("devdesk-contacts", [{ ...contact, company: 5 }]),
    ).toBe(false);
  });

  it("does not treat built-in object names as saved keys", () => {
    expect(isKnownStorageKey("__proto__")).toBe(false);
    expect(isKnownStorageKey("toString")).toBe(false);
    expect(isKnownStorageKey("devdesk-notes")).toBe(true);
  });
});
