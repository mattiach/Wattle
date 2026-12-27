/**
 * Covers the merger's knowledge of the project's own type scale. Tailwind
 * spells a size and a colour the same way, so an unnamed size is taken for a
 * colour and one of the two is silently dropped.
 */
import { describe, expect, it } from "vitest";

import { cn } from "../../src/lib/utils";

describe("class name merging", () => {
  it("keeps a custom text size beside a text colour", () => {
    expect(cn("text-body-sm", "text-muted-foreground")).toBe(
      "text-body-sm text-muted-foreground"
    );
  });

  it("lets a later size replace an earlier one", () => {
    expect(cn("text-title", "text-section")).toBe("text-section");
  });
});
