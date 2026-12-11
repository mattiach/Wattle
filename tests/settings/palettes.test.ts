/**
 * Covers the palette list and the fallback shown when a journal contains a
 * palette id this build does not know, protecting settings from displaying an
 * unsupported raw value after a restore or version change.
 */
import { describe, expect, it } from "vitest";

import {
  DEFAULT_PALETTE,
  PALETTES,
  knownPalette,
  provisionalName,
} from "../../src/theme/palettes";

describe("appearance palettes", () => {
  it("accepts known palette ids and falls back for unknown ids", () => {
    expect(PALETTES).toContain(DEFAULT_PALETTE);
    expect(knownPalette(DEFAULT_PALETTE)).toBe(DEFAULT_PALETTE);
    expect(knownPalette("palette-from-a-future-build")).toBe(DEFAULT_PALETTE);
  });

  it("builds a readable provisional name for an untranslated palette", () => {
    expect(provisionalName("new-theme")).toBe("New-theme");
    expect(provisionalName("")).toBe("");
  });
});
