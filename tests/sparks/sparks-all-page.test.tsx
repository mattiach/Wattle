import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { configureStore } from "@reduxjs/toolkit";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { invoke } from "@tauri-apps/api/core";

import { SparksAllPage } from "../../src/pages/sparks-all.page";
import entriesReducer from "../../src/redux/slices/entries/entries.slice";
import settingsReducer from "../../src/redux/slices/settings/settings.slice";

vi.mock("@tauri-apps/api/core", () => ({ invoke: vi.fn() }));
vi.mock("@tauri-apps/plugin-dialog", () => ({ open: vi.fn() }));
vi.mock("react-i18next", () => ({
  useTranslation: () => ({ i18n: { language: "en" }, t: (key: string) => key }),
}));

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

beforeEach(() => {
  vi.mocked(invoke).mockReset();
});

const spark = (id: number, preview: string) => ({
  createdAt: "2024-06-01T12:00:00Z",
  entryDate: "2024-06-01",
  id,
  kind: "spark" as const,
  preview,
  snippet: null,
  title: "",
  updatedAt: "2024-06-01T12:00:00Z",
  wordCount: 2,
});

const renderArchive = () => {
  const store = configureStore({
    reducer: { entries: entriesReducer, settings: settingsReducer },
  });
  render(
    <Provider store={store}>
      <MemoryRouter>
        <SparksAllPage />
      </MemoryRouter>
    </Provider>
  );
  return store;
};

describe("all sparks archive", () => {
  it("loads an empty archive and lets a search recover from it", async () => {
    vi.useFakeTimers();
    vi.mocked(invoke)
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([spark(2, "Found thought")]);
    renderArchive();

    await act(async () => vi.advanceTimersByTimeAsync(220));
    expect(screen.getByText("emptySparksTitle")).toBeTruthy();
    fireEvent.change(screen.getByRole("searchbox", { name: "searchSparks" }), {
      target: { value: "found" },
    });
    await act(async () => vi.advanceTimersByTimeAsync(220));

    expect(screen.getByText("Found thought")).toBeTruthy();
    expect(invoke).toHaveBeenLastCalledWith("list_entries", {
      kind: "spark",
      limit: 100,
      offset: 0,
      query: "found",
    });
  });

  it("appends another page and removes a row from the visible archive after deletion", async () => {
    const firstPage = Array.from({ length: 100 }, (_, index) =>
      spark(index + 1, `thought ${index + 1}`)
    );
    vi.mocked(invoke)
      .mockResolvedValueOnce(firstPage)
      .mockResolvedValueOnce([spark(101, "older thought")]);
    vi.useFakeTimers();
    const store = renderArchive();

    await act(async () => vi.advanceTimersByTimeAsync(220));
    vi.useRealTimers();
    fireEvent.click(screen.getByRole("button", { name: "loadOlder" }));
    expect(await screen.findByText("older thought")).toBeTruthy();
    expect(invoke).toHaveBeenCalledWith("list_entries", {
      kind: "spark",
      limit: 100,
      offset: 100,
      query: "",
    });

    const [deleteButton] = screen.getAllByRole("button", {
      name: "deleteSpark",
    });
    if (!deleteButton) {
      throw new Error("Spark delete action is missing");
    }
    fireEvent.click(deleteButton);
    fireEvent.click(screen.getByRole("button", { name: "delete" }));
    await waitFor(() => expect(screen.queryByText("thought 1")).toBeNull());
    expect(invoke).toHaveBeenCalledWith("delete_entry", { id: 1 });
    expect(store.getState().entries.list).toHaveLength(0);
  });
});
