/**
 * Covers calendar-only date calculations used by the home screen and density
 * grids, including leap years, Monday-first month offsets, local date round
 * trips, and the shared greeting and writing-prompt time boundaries.
 */
import { describe, expect, it } from "vitest";

import {
  daysBetween,
  daysInMonth,
  fromCalendarDate,
  leadingBlanks,
  monthBounds,
  partOfDay,
  toCalendarDate,
  yearBounds,
} from "../../src/lib/dates";

describe("calendar dates", () => {
  it("round-trips local calendar dates without shifting days", () => {
    const date = fromCalendarDate("2024-02-29");

    expect(toCalendarDate(date)).toBe("2024-02-29");
  });

  it("returns leap-year month bounds and length", () => {
    expect(monthBounds(2024, 1)).toEqual({
      from: "2024-02-01",
      to: "2024-02-29",
    });
    expect(daysInMonth(2024, 1)).toBe(29);
  });

  it("counts leading cells from Monday", () => {
    expect(leadingBlanks(2024, 0)).toBe(0);
    expect(leadingBlanks(2024, 8)).toBe(6);
  });

  it("counts calendar days and returns year bounds", () => {
    expect(daysBetween("2024-03-09", "2024-03-11")).toBe(2);
    expect(yearBounds(2024)).toEqual({
      from: "2024-01-01",
      to: "2024-12-31",
    });
  });

  it("uses consistent boundaries for parts of the day", () => {
    expect(partOfDay(new Date(2024, 0, 1, 11, 59))).toBe("morning");
    expect(partOfDay(new Date(2024, 0, 1, 12))).toBe("afternoon");
    expect(partOfDay(new Date(2024, 0, 1, 18))).toBe("evening");
  });
});
