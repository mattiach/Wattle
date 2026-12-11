/**
 * Covers the letter composer rules that decide which direction is shown and
 * whether a draft contains anything worth sealing, including whitespace-only
 * content that should still count as empty.
 */
import { describe, expect, it } from "vitest";

import {
  LETTER_PROMPTS,
  findLetterPrompt,
} from "../../src/features/letters/functions/letter-prompts";
import {
  isLetterEmpty,
  toLetterErrorKey,
} from "../../src/features/letters/functions/letters";

describe("letter prompts", () => {
  it("finds known directions and rejects unknown ids", () => {
    expect(findLetterPrompt("ordinary")).toEqual(
      LETTER_PROMPTS.find((prompt) => prompt.id === "ordinary")
    );
    expect(findLetterPrompt("missing")).toBeNull();
  });

  it("treats blank text as empty and written text as content", () => {
    expect(isLetterEmpty({ type: "doc", content: [] })).toBe(true);
    expect(
      isLetterEmpty({
        type: "doc",
        content: [
          { type: "paragraph", content: [{ type: "text", text: "  " }] },
        ],
      })
    ).toBe(true);
    expect(
      isLetterEmpty({
        type: "doc",
        content: [
          { type: "paragraph", content: [{ type: "text", text: "Dear me" }] },
        ],
      })
    ).toBe(false);
  });

  it("maps letter failures to translation keys and unknown errors to a fallback", () => {
    expect(toLetterErrorKey("letter:notYet locked until later")).toBe(
      "letterError.notYet"
    );
    expect(toLetterErrorKey("letter:futureCode details")).toBe(
      "letterError.unknown"
    );
    expect(toLetterErrorKey(new Error("unexpected"))).toBe(
      "letterError.unknown"
    );
  });
});
