/**
 * Covers the optional AI question shown beside the letter editor: valid prompt
 * ids pass only their configured theme to Rust, while missing prompts and AI
 * failures quietly return an empty result so writing can continue unaided.
 */
import { beforeEach, describe, expect, it, vi } from "vitest";

import { invoke } from "@tauri-apps/api/core";

import { askLetterQuestion } from "../../src/features/letters/functions/letter-question";

vi.mock("@tauri-apps/api/core", () => ({ invoke: vi.fn() }));

describe("letter question assistance", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("sends the selected prompt theme and language to the local AI", async () => {
    vi.mocked(invoke).mockResolvedValue("What do you hope to reach?");

    await expect(askLetterQuestion("goals", "en")).resolves.toBe(
      "What do you hope to reach?"
    );
    expect(invoke).toHaveBeenCalledWith("ai_letter_prompt", {
      language: "en",
      theme: "what they are trying to reach, and why it matters to them now",
    });
  });

  it("skips invalid prompts and absorbs unavailable-AI failures", async () => {
    await expect(askLetterQuestion("unknown", "en")).resolves.toBe("");
    expect(invoke).not.toHaveBeenCalled();

    vi.mocked(invoke).mockRejectedValue(new Error("Ollama is offline"));
    await expect(askLetterQuestion("goals", "en")).resolves.toBe("");
  });
});
