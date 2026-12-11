import { cleanup, render, screen } from "@testing-library/react";
import { configureStore } from "@reduxjs/toolkit";
import { Provider } from "react-redux";
import { afterEach, describe, expect, it, vi } from "vitest";

import { Editor } from "../../src/features/editor/editor";
import entriesReducer from "../../src/redux/slices/entries/entries.slice";
import settingsReducer from "../../src/redux/slices/settings/settings.slice";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key: string) => key, i18n: { language: "en" } }),
}));

afterEach(cleanup);

const renderEditor = (editor: React.ReactNode) => {
  const store = configureStore({
    reducer: { entries: entriesReducer, settings: settingsReducer },
  });
  return render(<Provider store={store}>{editor}</Provider>);
};

describe("entry editor surface", () => {
  it("renders stored document text read-only without exposing formatting controls", () => {
    renderEditor(
      <Editor
        content={{
          content: [
            {
              content: [{ text: "A saved entry", type: "text" }],
              type: "paragraph",
            },
          ],
          type: "doc",
        }}
        editable={false}
      />
    );

    const surface = screen.getByText("A saved entry").closest(".ProseMirror");
    expect(surface).toBeTruthy();
    expect(surface?.getAttribute("contenteditable")).toBe("false");
    expect(surface?.getAttribute("spellcheck")).toBe("false");
    expect(screen.queryByRole("button", { name: "bold" })).toBeNull();
  });

  it("shows the supplied writing nudge as a placeholder, not document text", () => {
    renderEditor(
      <Editor
        content={{ type: "doc", content: [{ type: "paragraph" }] }}
        editable={false}
        placeholder="A gentle prompt"
      />
    );

    expect(screen.queryByText("A gentle prompt")).toBeNull();
    expect(document.querySelector(".ProseMirror")).toBeTruthy();
  });
});
