import { describe, expect, it } from "vitest";

import { CHRISTMAS_2026, NEW_YEAR_2027, getTimeLeft } from "@/lib/countdown";

describe("countdown", () => {
  it("counts down to Christmas on Dec 25, 2026", () => {
    expect(CHRISTMAS_2026.getFullYear()).toBe(2026);
    expect(CHRISTMAS_2026.getMonth()).toBe(11);
    expect(CHRISTMAS_2026.getDate()).toBe(25);
    const now = new Date(2026, 11, 24, 14, 17, 30);
    expect(getTimeLeft(CHRISTMAS_2026, now)).toEqual({
      days: 0,
      hours: 9,
      minutes: 42,
      seconds: 30,
      done: false,
    });
  });

  it("counts down to New Year on Jan 1, 2027", () => {
    const now = new Date(2026, 11, 24, 0, 0, 0);
    expect(getTimeLeft(NEW_YEAR_2027, now)).toMatchObject({ days: 8, hours: 0, done: false });
  });

  it("is done at zero and after, never negative", () => {
    expect(getTimeLeft(NEW_YEAR_2027, new Date(2027, 0, 1, 0, 0, 0)).done).toBe(true);
    expect(getTimeLeft(NEW_YEAR_2027, new Date(2027, 0, 2))).toEqual({
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      done: true,
    });
    expect(getTimeLeft(NEW_YEAR_2027, new Date(2026, 11, 31, 23, 59, 59)).done).toBe(false);
  });
});
