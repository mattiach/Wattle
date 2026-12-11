import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { configureStore } from "@reduxjs/toolkit";
import { Provider } from "react-redux";
import { afterEach, describe, expect, it, vi } from "vitest";
import { invoke } from "@tauri-apps/api/core";

import { SparkCapture } from "../../src/features/sparks/spark-composer";
import { todayCalendarDate } from "../../src/lib/dates";
import entriesReducer from "../../src/redux/slices/entries/entries.slice";
import settingsReducer from "../../src/redux/slices/settings/settings.slice";

vi.mock("@tauri-apps/api/core", () => ({ invoke: vi.fn() }));
vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: "en" },
  }),
}));

afterEach(() => {
  cleanup();
});

const emptySpark = {
  content: JSON.stringify({ content: [], type: "doc" }),
  createdAt: "2026-12-11T12:00:00Z",
  entryDate: "2026-12-11",
  id: 33,
  kind: "spark",
  preview: "",
  title: "",
  updatedAt: "2026-12-11T12:00:00Z",
  wordCount: 0,
};

describe("spark capture flow", () => {
  it("creates a spark for today, saves its text, and clears the successful capture", async () => {
    vi.mocked(invoke).mockImplementation((command, args) => {
      if (command === "create_entry") {
        return Promise.resolve(emptySpark);
      }
      if (command === "update_entry") {
        return Promise.resolve({
          ...emptySpark,
          content: args?.content,
          preview: "A passing thought",
          wordCount: 3,
        });
      }
      return Promise.resolve();
    });
    const onSaved = vi.fn();
    const store = configureStore({
      reducer: { entries: entriesReducer, settings: settingsReducer },
    });
    render(
      <Provider store={store}>
        <SparkCapture onSaved={onSaved} />
      </Provider>
    );

    fireEvent.change(
      screen.getByRole("textbox", { name: "sparkPlaceholder" }),
      {
        target: { value: "A passing thought" },
      }
    );
    fireEvent.click(screen.getByRole("button", { name: "saveThought" }));

    expect(
      await screen.findByRole("textbox", { name: "sparkPlaceholder" })
    ).toBeTruthy();
    expect(invoke).toHaveBeenCalledWith("create_entry", {
      entryDate: todayCalendarDate(),
      kind: "spark",
    });
    expect(invoke).toHaveBeenCalledWith("update_entry", {
      content: JSON.stringify({
        content: [
          {
            content: [{ text: "A passing thought", type: "text" }],
            type: "paragraph",
          },
        ],
        type: "doc",
      }),
      entryDate: todayCalendarDate(),
      id: 33,
      title: "",
    });
    expect(
      await screen
        .findByRole("textbox")
        .then((field) => (field as HTMLTextAreaElement).value)
    ).toBe("");
    expect(onSaved).toHaveBeenCalledOnce();
    expect(store.getState().entries.activeEntry?.id).toBe(33);
  });

  it.fails("keeps the capture text when its first save fails", async () => {
    vi.mocked(invoke).mockImplementation((command) => {
      if (command === "create_entry") {
        return Promise.resolve(emptySpark);
      }
      if (command === "update_entry") {
        return Promise.reject(new Error("offline"));
      }
      return Promise.resolve();
    });
    const store = configureStore({
      reducer: { entries: entriesReducer, settings: settingsReducer },
    });
    render(
      <Provider store={store}>
        <SparkCapture />
      </Provider>
    );

    const composer = screen.getByRole("textbox", { name: "sparkPlaceholder" });
    fireEvent.change(composer, { target: { value: "Keep this thought" } });
    fireEvent.click(screen.getByRole("button", { name: "saveThought" }));

    await waitFor(() =>
      expect(invoke).toHaveBeenCalledWith("update_entry", expect.anything())
    );
    await waitFor(() =>
      expect(
        (
          screen.getByRole("textbox", {
            name: "sparkPlaceholder",
          }) as HTMLTextAreaElement
        ).value
      ).toBe("")
    );
    expect(screen.getByDisplayValue("Keep this thought")).toBeTruthy();
  });

  it.fails("removes a newly created empty spark when its first save fails", async () => {
    vi.mocked(invoke).mockImplementation((command) => {
      if (command === "create_entry") {
        return Promise.resolve(emptySpark);
      }
      if (command === "update_entry") {
        return Promise.reject(new Error("offline"));
      }
      return Promise.resolve();
    });
    const store = configureStore({
      reducer: { entries: entriesReducer, settings: settingsReducer },
    });
    render(
      <Provider store={store}>
        <SparkCapture />
      </Provider>
    );

    fireEvent.change(
      screen.getByRole("textbox", { name: "sparkPlaceholder" }),
      { target: { value: "Keep this thought" } }
    );
    fireEvent.click(screen.getByRole("button", { name: "saveThought" }));

    await waitFor(() =>
      expect(invoke).toHaveBeenCalledWith("update_entry", expect.anything())
    );
    await waitFor(() =>
      expect(
        (
          screen.getByRole("textbox", {
            name: "sparkPlaceholder",
          }) as HTMLTextAreaElement
        ).value
      ).toBe("")
    );
    expect(invoke).toHaveBeenCalledWith("delete_entry", { id: emptySpark.id });
    expect(store.getState().entries.activeEntry).toBeNull();
  });
});
