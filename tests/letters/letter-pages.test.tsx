import { cleanup, render, screen } from "@testing-library/react";
import { configureStore } from "@reduxjs/toolkit";
import { Provider } from "react-redux";
import { MemoryRouter, Route, Routes } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { invoke } from "@tauri-apps/api/core";

import { LettersPage } from "../../src/pages/letters.page";
import { LetterPage } from "../../src/pages/letter.page";
import entriesReducer from "../../src/redux/slices/entries/entries.slice";
import settingsReducer from "../../src/redux/slices/settings/settings.slice";

vi.mock("@tauri-apps/api/core", () => ({ invoke: vi.fn() }));
vi.mock("@/features/letters/functions/letter-export", () => ({
  exportLetter: vi.fn(),
}));
vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    i18n: { language: "en" },
    t: (key: string) => key,
  }),
}));

afterEach(() => {
  cleanup();
});

beforeEach(() => {
  vi.mocked(invoke).mockReset();
});

const waiting = (id: number) => ({
  available: false,
  id,
  openedAt: "",
  promptId: "ordinary",
  sealedAt: "2026-01-01",
  status: "sealed" as const,
  unlockOn: "2030-04-03",
  wordCount: 84,
  writtenOn: "2026-12-11",
});

describe("letter pages", () => {
  it("separates available, waiting, and draft letters while pointing eligible letters to open", async () => {
    vi.mocked(invoke).mockResolvedValue([
      { ...waiting(1), available: true },
      waiting(2),
      { ...waiting(3), status: "draft", unlockOn: "" },
    ]);
    render(
      <MemoryRouter>
        <LettersPage />
      </MemoryRouter>
    );

    expect(await screen.findByText("letterArrivedHeading")).toBeTruthy();
    expect(screen.getByText("letterWaitingHeading")).toBeTruthy();
    expect(screen.getByText("letterDraftHeading")).toBeTruthy();
    expect(
      screen.getByText("letterHasArrived").closest("a")?.getAttribute("href")
    ).toBe("/app/letters/1");
    expect(
      screen.getByText("letterDraftRow").closest("a")?.getAttribute("href")
    ).toBe("/app/letters/new");
    expect(
      screen.getByRole("button", { name: "letterContinueDraft" })
    ).toBeTruthy();
    expect(screen.getByText("letterOpensOnDate").closest("a")).toBeNull();
  });

  it("shows a settled empty state after the list request returns no letters", async () => {
    vi.mocked(invoke).mockResolvedValue([]);
    render(
      <MemoryRouter>
        <LettersPage />
      </MemoryRouter>
    );

    expect(await screen.findByText("lettersEmptyTitle")).toBeTruthy();
    expect(screen.getByRole("button", { name: "letterWrite" })).toBeTruthy();
  });

  it("opens a letter and renders its stored words read-only", async () => {
    vi.mocked(invoke).mockImplementation((command) => {
      if (command === "open_letter") {
        return Promise.resolve({
          ...waiting(9),
          available: true,
          content: JSON.stringify({
            content: [
              {
                content: [
                  { text: "A message from my past self", type: "text" },
                ],
                type: "paragraph",
              },
            ],
            type: "doc",
          }),
          openedAt: "2026-12-11T12:00:00Z",
        });
      }
      if (command === "list_letter_attachments") {
        return Promise.resolve([]);
      }
      return Promise.resolve();
    });
    const store = configureStore({
      reducer: { entries: entriesReducer, settings: settingsReducer },
    });
    render(
      <Provider store={store}>
        <MemoryRouter initialEntries={["/app/letters/9"]}>
          <Routes>
            <Route element={<LetterPage />} path="/app/letters/:id" />
          </Routes>
        </MemoryRouter>
      </Provider>
    );

    expect(await screen.findByText("A message from my past self")).toBeTruthy();
    expect(invoke).toHaveBeenCalledWith("open_letter", { id: 9 });
    expect(invoke).toHaveBeenCalledWith("list_letter_attachments", {
      letterId: 9,
    });
    expect(
      document.querySelector(".ProseMirror")?.getAttribute("contenteditable")
    ).toBe("false");
    expect(screen.queryByRole("button", { name: "edit" })).toBeNull();
  });

  it("shows a backend availability failure instead of leaving the page loading", async () => {
    vi.mocked(invoke).mockRejectedValue("letter:notYet locked");
    const store = configureStore({
      reducer: { entries: entriesReducer, settings: settingsReducer },
    });
    render(
      <Provider store={store}>
        <MemoryRouter initialEntries={["/app/letters/9"]}>
          <Routes>
            <Route element={<LetterPage />} path="/app/letters/:id" />
          </Routes>
        </MemoryRouter>
      </Provider>
    );

    expect(await screen.findByText("letterError.notYet")).toBeTruthy();
    expect(screen.queryByText("loading")).toBeNull();
  });
});
