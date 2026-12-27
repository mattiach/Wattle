import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { configureStore } from "@reduxjs/toolkit";
import { Provider } from "react-redux";
import { MemoryRouter, Route, Routes } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import { invoke } from "@tauri-apps/api/core";

import { listen } from "@tauri-apps/api/event";
import { SettingsPage } from "../../src/pages/settings.page";
import entriesReducer from "../../src/redux/slices/entries/entries.slice";
import profileReducer from "../../src/redux/slices/profile/profile.slice";
import settingsReducer from "../../src/redux/slices/settings/settings.slice";
import { defaultSettings } from "../../src/redux/slices/settings/settings.data";

vi.mock("@tauri-apps/api/core", () => ({ invoke: vi.fn() }));
vi.mock("@tauri-apps/api/event", () => ({
  listen: vi.fn().mockResolvedValue(vi.fn()),
}));
vi.mock("@tauri-apps/plugin-dialog", () => ({
  open: vi.fn(),
  save: vi.fn(),
  message: vi.fn(),
}));
vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: "en" },
  }),
}));

afterEach(() => {
  cleanup();
});

/** What Rust says to this page when nothing is wrong. */
const answerSettingsCommands = () => {
  vi.mocked(invoke).mockImplementation((command) => {
    if (command === "count_entries") {
      return Promise.resolve(1);
    }
    if (command === "get_wattle_dir") {
      return Promise.resolve("D:/Wattle");
    }
    if (command === "ai_status") {
      return Promise.resolve({
        catalog: [],
        installing: false,
        pulling: null,
        state: "disabled",
        unmanaged: [],
        version: null,
      });
    }
    return Promise.resolve();
  });
};

const renderSettings = () => {
  const store = configureStore({
    reducer: {
      entries: entriesReducer,
      profile: profileReducer,
      settings: settingsReducer,
    },
  });
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={["/app/settings"]}>
        <Routes>
          <Route element={<SettingsPage />} path="/app/settings" />
          <Route element={<p>app-home</p>} path="/app" />
        </Routes>
      </MemoryRouter>
    </Provider>
  );
  return store;
};

describe("settings page preferences", () => {
  it("renders settings, persists an appearance change, and keeps it when reset is cancelled", async () => {
    answerSettingsCommands();
    const store = renderSettings();

    expect(
      await screen.findByRole("heading", { name: "settings" })
    ).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "dark" }));
    expect(store.getState().settings.theme).toBe("dark");
    expect(invoke).toHaveBeenCalledWith(
      "save_settings",
      expect.objectContaining({
        settings: expect.objectContaining({ theme: "dark" }),
      })
    );

    fireEvent.click(screen.getByRole("button", { name: "resetAction" }));
    fireEvent.click(screen.getByRole("button", { name: "cancel" }));
    expect(store.getState().settings.theme).toBe("dark");
  });

  it("resets preferences only after confirmation and saves the restored defaults", async () => {
    answerSettingsCommands();
    const store = renderSettings();

    await screen.findByRole("heading", { name: "settings" });
    fireEvent.click(screen.getByRole("button", { name: "resetAction" }));
    const confirmations = screen.getAllByRole("button", {
      name: "resetAction",
    });
    const confirm = confirmations.at(-1);
    if (!confirm) {
      throw new Error("Reset confirmation button is missing");
    }
    fireEvent.click(confirm);

    expect(store.getState().settings).toEqual(defaultSettings);
    const { aiPulling: _sessionOnly, ...persistedDefaults } = defaultSettings;
    expect(invoke).toHaveBeenCalledWith(
      "save_settings",
      expect.objectContaining({ settings: persistedDefaults })
    );
    expect(listen.mock.calls.length).toBeGreaterThanOrEqual(2);
  });

  it("saves a switch and a theme as soon as they are changed", async () => {
    answerSettingsCommands();
    const store = renderSettings();
    const lock = await screen.findByRole("switch", { name: "entryLock" });
    expect(lock.getAttribute("aria-checked")).toBe("true");

    fireEvent.click(lock);
    expect(lock.getAttribute("aria-checked")).toBe("false");
    expect(store.getState().settings.entryLock).toBe(false);
    // Checked before anything else is changed: a later save would carry this
    // one along and hide that it had never happened.
    expect(invoke).toHaveBeenLastCalledWith("save_settings", {
      settings: expect.objectContaining({ entryLock: false }),
    });

    fireEvent.click(screen.getByRole("radio", { name: "paletteName.forest" }));
    expect(store.getState().settings.palette).toBe("forest");
    expect(invoke).toHaveBeenLastCalledWith("save_settings", {
      settings: expect.objectContaining({
        entryLock: false,
        palette: "forest",
      }),
    });
  });
});
