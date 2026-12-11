/**
 * Covers the entry editor's empty-content guard: whitespace-only pages should
 * be discarded, but titles, written text, and non-text blocks such as images
 * must keep an entry from being mistaken for an empty draft.
 */
import { describe, expect, it } from "vitest";

import { isEntryEmpty } from "../../src/redux/slices/entries/entries.slice";

describe("entry content", () => {
  it("recognizes blank documents and whitespace-only paragraphs", () => {
    expect(isEntryEmpty("", { type: "doc", content: [] })).toBe(true);
    expect(
      isEntryEmpty("", {
        type: "doc",
        content: [
          { type: "paragraph", content: [{ type: "text", text: " \n " }] },
        ],
      })
    ).toBe(true);
  });

  it("preserves entries with a title, written text, or a meaningful block", () => {
    expect(isEntryEmpty("A title", { type: "doc", content: [] })).toBe(false);
    expect(
      isEntryEmpty("", {
        type: "doc",
        content: [
          { type: "paragraph", content: [{ type: "text", text: "A memory" }] },
        ],
      })
    ).toBe(false);
    expect(
      isEntryEmpty("", {
        type: "doc",
        content: [{ type: "image", attrs: { src: "local-image" } }],
      })
    ).toBe(false);
  });
});
