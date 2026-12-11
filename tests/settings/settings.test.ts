/**
 * Covers settings persistence and reset invariants: session-only AI download
 * state must never be saved or cleared by hydration, while unsupported stored
 * languages fall back to the app default and appearance resets retain other
 * user decisions.
 */
import { configureStore } from "@reduxjs/toolkit";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { invoke } from "@tauri-apps/api/core";

import {
  clearSettings,
  default as settingsReducer,
  hydrateSettings,
  markTourSeen,
  resetSettings,
  resetTours,
  saveSettingsThunk,
  setAiEnabled,
  setAiModel,
  setAiPulling,
  setBackupDir,
  setPalette,
} from "../../src/redux/slices/settings/settings.slice";
import { defaultSettings } from "../../src/redux/slices/settings/settings.data";

vi.mock("@/languages/languages", () => ({
  LANGUAGES: { en: {}, it: {} },
}));
vi.mock("@tauri-apps/api/core", () => ({ invoke: vi.fn() }));

describe("settings state", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(invoke).mockResolvedValue(undefined);
  });

  it("keeps AI download state through hydration and clearing", () => {
    const { aiPulling: _sessionState, ...storedSettings } = defaultSettings;
    const downloading = settingsReducer(undefined, setAiPulling(true));
    const hydrated = settingsReducer(
      downloading,
      hydrateSettings({ ...storedSettings, language: "it" })
    );
    const cleared = settingsReducer(hydrated, clearSettings());

    expect(hydrated.language).toBe("it");
    expect(hydrated.aiPulling).toBe(true);
    expect(cleared.aiPulling).toBe(true);
  });

  it("falls back when persisted settings name an unavailable language", () => {
    const { aiPulling: _sessionState, ...storedSettings } = defaultSettings;
    const hydrated = settingsReducer(
      undefined,
      hydrateSettings({ ...storedSettings, language: "not-installed" })
    );

    expect(hydrated.language).toBe(defaultSettings.language);
  });

  it("resets appearance without changing non-appearance choices", () => {
    let state = settingsReducer(undefined, setAiPulling(true));
    state = settingsReducer(state, setAiEnabled(true));
    state = settingsReducer(state, setAiModel("local-model"));
    state = settingsReducer(state, setBackupDir("D:/Backups"));
    state = settingsReducer(state, setPalette("sage"));
    state = settingsReducer(state, markTourSeen("home"));
    state = settingsReducer(state, resetSettings());

    expect(state.palette).toBe(defaultSettings.palette);
    expect(state.aiEnabled).toBe(true);
    expect(state.aiModel).toBe("local-model");
    expect(state.backupDir).toBe("D:/Backups");
    expect(state.toursSeen).toContain("home");
    expect(state.aiPulling).toBe(true);
  });

  it("keeps tour history unique and can reset it explicitly", () => {
    let state = settingsReducer(undefined, markTourSeen("calendar"));
    state = settingsReducer(state, markTourSeen("calendar"));

    expect(state.toursSeen).toEqual(["calendar"]);
    expect(settingsReducer(state, resetTours()).toursSeen).toEqual([]);
  });

  it("omits session-only AI download state from saved settings", async () => {
    const store = configureStore({ reducer: { settings: settingsReducer } });
    store.dispatch(setAiPulling(true));

    await store.dispatch(saveSettingsThunk()).unwrap();

    const savedSettings = vi.mocked(invoke).mock.calls[0]?.[1]?.settings;
    expect(savedSettings).toBeDefined();
    expect(savedSettings).not.toHaveProperty("aiPulling");
  });
});
