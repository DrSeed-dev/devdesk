import { describe, expect, it } from "vitest";
import { findDueAlarms, type StoredAlarm } from "./alarmTime";

const alarm = (time: string, enabled = true): StoredAlarm => ({
  id: "a",
  time,
  label: "",
  enabled,
});
const at = (h: number, m: number, s = 0, day = 10) =>
  new Date(2026, 6, day, h, m, s);
const LATE = 10 * 60 * 1000;

describe("findDueAlarms", () => {
  it("rings when the minute arrives", () => {
    expect(
      findDueAlarms([alarm("11:02")], at(11, 1, 59), at(11, 2, 0), LATE),
    ).toHaveLength(1);
  });

  it("does not ring twice", () => {
    expect(
      findDueAlarms([alarm("11:02")], at(11, 2, 1), at(11, 2, 2), LATE),
    ).toHaveLength(0);
  });

  it("still rings after a slow background tab", () => {
    expect(
      findDueAlarms([alarm("11:02")], at(11, 0, 30), at(11, 3, 30), LATE),
    ).toHaveLength(1);
  });

  it("skips an alarm that is hours late, like after the laptop slept", () => {
    expect(
      findDueAlarms([alarm("11:02")], at(8, 0), at(11, 30), LATE),
    ).toHaveLength(0);
  });

  it("does not miss a midnight alarm", () => {
    expect(
      findDueAlarms(
        [alarm("00:00")],
        at(23, 59, 59, 10),
        at(0, 0, 1, 11),
        LATE,
      ),
    ).toHaveLength(1);
  });

  it("ignores disabled alarms, future alarms and bad times", () => {
    const quiet = [alarm("11:02", false), alarm("18:00"), alarm("xx:yy")];
    expect(
      findDueAlarms(quiet, at(11, 1, 59), at(11, 2, 0), LATE),
    ).toHaveLength(0);
  });

  it("stays silent for an alarm added after its minute passed", () => {
    expect(
      findDueAlarms([alarm("11:02")], at(11, 2, 29), at(11, 2, 30), LATE),
    ).toHaveLength(0);
  });
});
