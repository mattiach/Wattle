/**
 * Covers the language the document declares, which is what a screen reader
 * chooses its voice by. Nothing on screen changes when it is wrong.
 */
import { afterEach, describe, expect, it } from "vitest";

import { changeAppLanguage } from "../../src/languages/i18n";

afterEach(async () => {
  await changeAppLanguage("en");
});

describe("document language", () => {
  it("follows the language the interface is switched to", async () => {
    expect(document.documentElement.lang).toBe("en");

    await changeAppLanguage("it");

    expect(document.documentElement.lang).toBe("it");
  });
});
