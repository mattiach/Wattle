/**
 * Covers time-aware writing-prompt selection: prompts must fit the current
 * part of the day, avoid recently shown choices when possible, and still offer
 * a prompt after every suitable choice has already appeared.
 */
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  pickNudge,
  WRITING_NUDGES,
} from "../../src/features/ai/functions/writing-nudges";

describe("writing nudges", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("only selects prompts for the current time of day or any time", () => {
    vi.spyOn(Math, "random").mockReturnValue(0);

    for (const part of ["morning", "afternoon", "evening"] as const) {
      const selected = pickNudge(part);

      expect(selected).not.toBeNull();
      expect(["any", part]).toContain(selected?.when);
    }
  });

  it("avoids a recently shown prompt when another is available", () => {
    vi.spyOn(Math, "random").mockReturnValue(0);
    const first = pickNudge("evening");
    const next = pickNudge("evening", first ? [first.id] : []);

    expect(next).not.toBeNull();
    expect(next?.id).not.toBe(first?.id);
  });

  it("reuses a suitable prompt after all choices have been seen", () => {
    vi.spyOn(Math, "random").mockReturnValue(0);
    const eveningIds = WRITING_NUDGES.filter(
      (nudge) => nudge.when === "evening" || nudge.when === "any"
    ).map((nudge) => nudge.id);

    expect(pickNudge("evening", eveningIds)?.id).toBe(eveningIds[0]);
  });
});
