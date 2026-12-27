import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { configureStore } from "@reduxjs/toolkit";
import { Provider } from "react-redux";
import { MemoryRouter, Route, Routes } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { EntryPage } from "../../src/pages/entry.page";
import entriesReducer from "../../src/redux/slices/entries/entries.slice";
import settingsReducer from "../../src/redux/slices/settings/settings.slice";
import { setEntryLock } from "../../src/redux/slices/settings/settings.slice";

const { destroy, onCloseRequested } = vi.hoisted(() => ({
  destroy: vi.fn(),
  onCloseRequested: vi.fn(),
}));

vi.mock("@tauri-apps/api/core", () => ({ invoke: vi.fn() }));
vi.mock("@tauri-apps/api/window", () => ({
  getCurrentWindow: () => ({ destroy, onCloseRequested }),
}));
vi.mock("@tauri-apps/plugin-dialog", () => ({ open: vi.fn() }));
vi.mock("@/features/ai/functions/memories", () => ({ indexEntry: vi.fn() }));
vi.mock("@/features/entries/functions/export", () => ({
  exportEntry: vi.fn(),
}));
vi.mock("@/features/ai/title-suggestion", () => ({
  TitleSuggestion: () => null,
}));
vi.mock("@/features/editor/editor-scale-popover", () => ({
  EditorScalePopover: () => null,
}));
vi.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key: string) => key, i18n: { language: "en" } }),
}));

const entryDto = (overrides: Record<string, unknown> = {}) => ({
  content: JSON.stringify({
    content: [
      { content: [{ text: "Stored words", type: "text" }], type: "paragraph" },
    ],
    type: "doc",
  }),
  createdAt: "2024-06-01T12:00:00Z",
  entryDate: "2024-06-01",
  id: 18,
  kind: "entry",
  preview: "Stored words",
  title: "First draft",
  updatedAt: "2024-06-01T12:00:00Z",
  wordCount: 2,
  ...overrides,
});

const renderPage = (entryLock = false) => {
  const store = configureStore({
    reducer: { entries: entriesReducer, settings: settingsReducer },
  });
  store.dispatch(setEntryLock(entryLock));
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={["/app/entries/18"]}>
        <Routes>
          <Route element={<EntryPage />} path="/app/entries/:id" />
        </Routes>
      </MemoryRouter>
    </Provider>
  );
  return store;
};

describe("entry page integration", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    onCloseRequested.mockResolvedValue(vi.fn());
    destroy.mockResolvedValue(undefined);
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it("loads an existing entry and autosaves title edits with its stored date", async () => {
    const { invoke } = await import("@tauri-apps/api/core");
    vi.mocked(invoke).mockImplementation((command, args) => {
      if (command === "get_entry") {
        return Promise.resolve(entryDto());
      }
      if (command === "list_attachments") {
        return Promise.resolve([]);
      }
      if (command === "adjacent_entries") {
        return Promise.resolve({ next: null, previous: null });
      }
      if (command === "update_entry") {
        return Promise.resolve(
          entryDto({ ...args, content: JSON.stringify(args?.content) })
        );
      }
      return Promise.resolve(undefined);
    });
    const store = renderPage();

    await act(async () => Promise.resolve());
    expect(screen.getByDisplayValue("First draft")).toBeTruthy();
    expect(screen.getByText("Stored words")).toBeTruthy();
    expect(
      document.querySelector(".ProseMirror")?.getAttribute("contenteditable")
    ).toBe("true");

    fireEvent.change(screen.getByPlaceholderText("entryTitlePlaceholder"), {
      target: { value: "Revised title" },
    });
    await act(async () => vi.advanceTimersByTimeAsync(1500));

    expect(vi.mocked(invoke)).toHaveBeenCalledWith("update_entry", {
      content: entryDto().content,
      entryDate: "2024-06-01",
      id: 18,
      title: "Revised title",
    });
    expect(store.getState().entries.activeEntryStatus).toBe("loaded");
  });

  it("locks written entries when the preference is on and lets the reader unlock", async () => {
    const { invoke } = await import("@tauri-apps/api/core");
    vi.mocked(invoke).mockImplementation((command) => {
      if (command === "get_entry") {
        return Promise.resolve(entryDto());
      }
      if (command === "list_attachments") {
        return Promise.resolve([]);
      }
      if (command === "adjacent_entries") {
        return Promise.resolve({ next: null, previous: null });
      }
      return Promise.resolve(undefined);
    });
    renderPage(true);

    await act(async () => Promise.resolve());
    expect(
      document.querySelector(".ProseMirror")?.getAttribute("contenteditable")
    ).toBe("false");
    fireEvent.click(screen.getByRole("button", { name: "unlockEntry" }));
    expect(
      document.querySelector(".ProseMirror")?.getAttribute("contenteditable")
    ).toBe("true");
  });

  it("names the page and offers a way only to neighbours that exist", async () => {
    const { invoke } = await import("@tauri-apps/api/core");
    vi.mocked(invoke).mockImplementation((command) => {
      if (command === "get_entry") {
        return Promise.resolve(entryDto());
      }
      if (command === "list_attachments") {
        return Promise.resolve([]);
      }
      if (command === "adjacent_entries") {
        return Promise.resolve({ next: null, previous: 17 });
      }
      return Promise.resolve(undefined);
    });
    renderPage();
    await act(async () => Promise.resolve());

    expect(
      screen.getByRole("heading", { level: 1, name: "First draft" })
    ).toBeTruthy();
    expect(document.title).toBe("First draft - Wattle");
    expect(
      screen.getByRole("link", { name: "previousEntry" }).getAttribute("href")
    ).toBe("/app/entries/17");
    expect(screen.queryByRole("link", { name: "nextEntry" })).toBeNull();
    expect(
      (screen.getByRole("button", { name: "nextEntry" }) as HTMLButtonElement)
        .disabled
    ).toBe(true);
  });
});
