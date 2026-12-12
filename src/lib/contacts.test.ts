import { describe, expect, it } from "vitest";
import type { Contact } from "../types/contact";
import {
  avatarColorIndex,
  countDueContacts,
  filterContacts,
  getInitials,
  sortContacts,
} from "./contacts";

const person = (id: string, extra: Partial<Contact> = {}): Contact => ({
  id,
  name: `Person ${id}`,
  role: "Mentor",
  note: "",
  linkedinUrl: "",
  ...extra,
});

const people = [
  person("1"),
  person("2", {
    company: "Acme",
    note: "met at conf",
    followUpOn: "2026-11-25",
  }),
  person("3", { followUpOn: "2026-11-20" }),
  person("4", { followUpOn: "2026-11-22" }),
];

describe("getInitials", () => {
  it.each([
    ["Ada Obi", "AO"],
    ["Ada Grace Obi", "AO"],
    ["thunderclient", "TH"],
    ["  ", "?"],
  ])("%s gives %s", (name, expected) => {
    expect(getInitials(name)).toBe(expected);
  });
});

describe("avatarColorIndex", () => {
  it("is stable and always in range", () => {
    expect(avatarColorIndex("Ada")).toBe(avatarColorIndex("ada"));
    expect(avatarColorIndex("Ada")).toBeGreaterThanOrEqual(0);
    expect(avatarColorIndex("Ada")).toBeLessThan(6);
  });
});

describe("sortContacts", () => {
  it("puts due people first, oldest first, without changing the original", () => {
    const sorted = sortContacts(people, "2026-11-23").map((p) => p.id);
    expect(sorted).toEqual(["3", "4", "1", "2"]);
    expect(people[0].id).toBe("1");
  });

  it("counts how many are due", () => {
    expect(countDueContacts(people, "2026-11-23")).toBe(2);
  });
});

describe("filterContacts", () => {
  it("searches company and notes, ignoring case", () => {
    expect(filterContacts(people, "acme")).toHaveLength(1);
    expect(filterContacts(people, "CONF")).toHaveLength(1);
  });

  it("returns everyone for an empty search", () => {
    expect(filterContacts(people, " ")).toHaveLength(4);
  });
});
