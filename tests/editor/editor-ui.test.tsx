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

  it("is a named text field while it can be written in, and a document while it cannot", () => {
    const page = (editable: boolean) => (
      <Editor
        content={{
          content: [
            {
              attrs: { level: 2 },
              content: [{ text: "A heading", type: "text" }],
              type: "heading",
            },
          ],
          type: "doc",
        }}
        editable={editable}
      />
    );
    const store = configureStore({
      reducer: { entries: entriesReducer, settings: settingsReducer },
    });
    const { rerender } = render(
      <Provider store={store}>{page(false)}</Provider>
    );

    expect(screen.queryByRole("textbox")).toBeNull();
    expect(screen.getByRole("document")).toBeTruthy();

    rerender(<Provider store={store}>{page(true)}</Provider>);

    expect(
      screen.getByRole("textbox", { name: "entryContentPlaceholder" })
    ).toBeTruthy();
  });
});
