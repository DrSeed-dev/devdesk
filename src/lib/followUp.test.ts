import { describe, expect, it } from "vitest";
import { getFollowUpStatus, toDateKey } from "./followUp";

const today = new Date(2026, 10, 23, 15, 0);

describe("getFollowUpStatus", () => {
  it.each([
    ["2026-11-20", "Overdue 3d", "overdue"],
    ["2026-11-23", "Follow up today", "today"],
    ["2026-11-24", "Tomorrow", "soon"],
    ["2026-11-28", "In 5 days", "soon"],
  ])("%s gives %s", (date, label, tone) => {
    expect(getFollowUpStatus(date, today)).toEqual({ label, tone });
  });

  it("shows a short date for faraway follow-ups", () => {
    expect(getFollowUpStatus("2026-12-25", today)?.tone).toBe("later");
  });

  it.each(["", undefined, "nope", "2026-13-45x"])(
    "returns nothing for %s",
    (value) => {
      expect(getFollowUpStatus(value, today)).toBeNull();
    },
  );
});

describe("toDateKey", () => {
  it("pads months and days", () => {
    expect(toDateKey(new Date(2026, 0, 5))).toBe("2026-01-05");
  });
});
