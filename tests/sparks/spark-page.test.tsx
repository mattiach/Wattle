import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { configureStore } from "@reduxjs/toolkit";
import { Provider } from "react-redux";
import { MemoryRouter, Route, Routes } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import { invoke } from "@tauri-apps/api/core";

import { SparkPage } from "../../src/pages/spark.page";
import entriesReducer from "../../src/redux/slices/entries/entries.slice";
import settingsReducer from "../../src/redux/slices/settings/settings.slice";

vi.mock("@tauri-apps/api/core", () => ({ invoke: vi.fn() }));
vi.mock("@/features/ai/functions/memories", () => ({ indexEntry: vi.fn() }));
vi.mock("@/components/date-field", () => ({
  DateField: ({
    "aria-label": label,
    onChange,
    value,
  }: {
    "aria-label": string;
    onChange: (value: string) => void;
    value: string;
  }) => {
    const handleClick = () => onChange("2024-06-02");
    return (
      <button onClick={handleClick} type="button">
        {label}:{value}
      </button>
    );
  },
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

const sparkWire = (text: string, entryDate = "2024-06-01") => ({
  content: JSON.stringify({
    content: [{ content: [{ text, type: "text" }], type: "paragraph" }],
    type: "doc",
  }),
  createdAt: `${entryDate}T12:00:00Z`,
  entryDate,
  id: 21,
  kind: "spark",
  preview: text,
  title: "",
  updatedAt: `${entryDate}T12:00:00Z`,
  wordCount: text.split(" ").length,
});

const renderSpark = (path = "/app/sparks/21?edit") => {
  const store = configureStore({
    reducer: { entries: entriesReducer, settings: settingsReducer },
  });
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route element={<SparkPage />} path="/app/sparks/:id" />
          <Route element={<p>spark-list</p>} path="/app/sparks" />
        </Routes>
      </MemoryRouter>
    </Provider>
  );
  return store;
};

describe("spark detail page", () => {
  it("loads an existing spark into edit mode and saves changes back to reading mode", async () => {
    vi.mocked(invoke).mockImplementation((command, args) => {
      if (command === "get_entry") {
        return Promise.resolve(sparkWire("An old thought"));
      }
      if (command === "update_entry") {
        return Promise.resolve(
          sparkWire("A changed thought", String(args?.entryDate))
        );
      }
      return Promise.resolve();
    });
    renderSpark();

    const composer = await screen.findByRole("textbox", {
      name: "sparkPlaceholder",
    });
    expect((composer as HTMLTextAreaElement).value).toBe("An old thought");
    fireEvent.change(composer, { target: { value: "A changed thought" } });
    fireEvent.click(screen.getByRole("button", { name: "save" }));

    expect(await screen.findByText("A changed thought")).toBeTruthy();
    expect(invoke).toHaveBeenCalledWith("update_entry", {
      content: JSON.stringify({
        content: [
          {
            content: [{ text: "A changed thought", type: "text" }],
            type: "paragraph",
          },
        ],
        type: "doc",
      }),
      entryDate: "2024-06-01",
      id: 21,
      title: "",
    });
  });

  it("keeps failed edits in the composer rather than discarding them", async () => {
    vi.mocked(invoke).mockImplementation((command) => {
      if (command === "get_entry") {
        return Promise.resolve(sparkWire("Keep this thought"));
      }
      if (command === "update_entry") {
        return Promise.reject(new Error("offline"));
      }
      return Promise.resolve();
    });
    renderSpark();
    const composer = await screen.findByRole("textbox", {
      name: "sparkPlaceholder",
    });
    fireEvent.change(composer, { target: { value: "Unsaved words" } });
    fireEvent.click(screen.getByRole("button", { name: "save" }));

    expect(
      (
        (await screen.findByRole("textbox", {
          name: "sparkPlaceholder",
        })) as HTMLTextAreaElement
      ).value
    ).toBe("Unsaved words");
  });

  it("shows a load error instead of leaving a spinner on a missing spark", async () => {
    vi.mocked(invoke).mockRejectedValue(new Error("missing"));
    renderSpark("/app/sparks/21");

    expect(await screen.findByText("entryNotFound")).toBeTruthy();
  });

  it("deletes a spark only after confirmation and returns to the sparks page", async () => {
    vi.mocked(invoke).mockImplementation((command) => {
      if (command === "get_entry") {
        return Promise.resolve(sparkWire("Remove this thought"));
      }
      return Promise.resolve();
    });
    renderSpark("/app/sparks/21");

    expect(await screen.findByText("Remove this thought")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "deleteSpark" }));
    expect(invoke).not.toHaveBeenCalledWith("delete_entry", { id: 21 });
    fireEvent.click(screen.getByRole("button", { name: "delete" }));

    expect(await screen.findByText("spark-list")).toBeTruthy();
    expect(invoke).toHaveBeenCalledWith("delete_entry", { id: 21 });
  });
});
