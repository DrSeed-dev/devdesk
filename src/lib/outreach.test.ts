import { describe, expect, it } from "vitest";
import { CONTACT_ROLES } from "../types/contact";
import { buildIntroMessage, CONNECTION_NOTE_LIMIT } from "./outreach";

describe("buildIntroMessage", () => {
  it.each(CONTACT_ROLES)(
    "%s message fits a LinkedIn connection note, even with a long name",
    (role) => {
      const message = buildIntroMessage(role, "Abcdefghijklmnopqrst Surname");
      expect(message.length).toBeLessThanOrEqual(CONNECTION_NOTE_LIMIT);
    },
  );

  it("greets by first name only", () => {
    expect(buildIntroMessage("Mentor", "Ada Obi").startsWith("Hi Ada,")).toBe(
      true,
    );
  });

  it("copes with an empty name", () => {
    expect(buildIntroMessage("Mentor", "").startsWith("Hi there,")).toBe(true);
  });
});
