/**
 * Covers the date shown for a deleted entry’s retention deadline, ensuring the
 * UI adds the configured number of days to the stored deletion timestamp.
 */
import { describe, expect, it } from "vitest";

import { expiresOn } from "../../src/features/entries/functions/trash";

describe("trash expiry", () => {
  it("adds the retention period to the deletion date", () => {
    expect(expiresOn("2024-01-01T12:00:00.000Z", 30).toISOString()).toBe(
      "2024-01-31T12:00:00.000Z"
    );
  });
});
