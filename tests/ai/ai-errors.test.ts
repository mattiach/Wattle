/**
 * Covers the frontend mapping for Rust AI failures: known codes must select a
 * translation key, keep diagnostic details separate, and identify cancellation
 * as a normal outcome. Unknown codes must remain readable without inventing a
 * translation.
 */
import { describe, expect, it } from "vitest";

import { toAiFailure } from "../../src/features/ai/functions/ai-errors";

describe("AI failures", () => {
  it("maps known failure codes and preserves their detail", () => {
    expect(toAiFailure("ai:noModel Ollama has no model")).toEqual({
      detail: "Ollama has no model",
      messageKey: "aiError.noModel",
      wasCancelled: false,
    });
  });

  it("marks cancellation separately and allows missing detail", () => {
    expect(toAiFailure("ai:cancelled")).toEqual({
      detail: null,
      messageKey: "aiError.cancelled",
      wasCancelled: true,
    });
  });

  it("keeps unknown failures available as detail", () => {
    expect(toAiFailure(new Error("unexpected"))).toEqual({
      detail: "Error: unexpected",
      messageKey: "aiError.unknown",
      wasCancelled: false,
    });
    expect(toAiFailure("ai:futureCode details").messageKey).toBe(
      "aiError.unknown"
    );
  });
});
