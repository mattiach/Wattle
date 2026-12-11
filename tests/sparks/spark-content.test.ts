/**
 * Covers the spark composer’s storage contract: plain text survives conversion
 * to and from the Tiptap document shape, while rich legacy entries and
 * attachments are detected and kept out of the plain-text editing path.
 */
import { describe, expect, it } from "vitest";

import {
  docToText,
  isPlainSpark,
  textToDoc,
} from "../../src/lib/spark-content";

describe("spark content", () => {
  it("preserves multiline text through document conversion", () => {
    const text = "First line\nSecond line";

    expect(docToText(textToDoc(text))).toBe(text);
  });

  it("trims trailing block breaks", () => {
    expect(docToText(textToDoc("A thought\n\n"))).toBe("A thought");
  });

  it("accepts plain paragraphs including an empty document", () => {
    expect(isPlainSpark(textToDoc("A thought\nAnother"))).toBe(true);
    expect(isPlainSpark({ type: "doc", content: [] })).toBe(true);
  });

  it("keeps formatted, non-paragraph, and attached content out of the plain composer", () => {
    expect(
      isPlainSpark({
        type: "doc",
        content: [
          {
            type: "paragraph",
            content: [
              { type: "text", text: "Bold", marks: [{ type: "bold" }] },
            ],
          },
        ],
      })
    ).toBe(false);
    expect(
      isPlainSpark({
        type: "doc",
        content: [
          { type: "heading", content: [{ type: "text", text: "Old" }] },
        ],
      })
    ).toBe(false);
    expect(
      isPlainSpark({
        type: "doc",
        content: [{ type: "paragraph", attrs: { attachmentId: "file-1" } }],
      })
    ).toBe(false);
  });
});
