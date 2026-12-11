import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { configureStore } from "@reduxjs/toolkit";
import { Provider } from "react-redux";
import { afterEach, describe, expect, it, vi } from "vitest";
import { invoke } from "@tauri-apps/api/core";

import { listen } from "@tauri-apps/api/event";
import { AiPanel } from "../../src/features/ai/ai-panel";
import entriesReducer from "../../src/redux/slices/entries/entries.slice";
import settingsReducer from "../../src/redux/slices/settings/settings.slice";

vi.mock("@tauri-apps/api/core", () => ({ invoke: vi.fn() }));
vi.mock("@tauri-apps/api/event", () => ({
  listen: vi.fn().mockResolvedValue(vi.fn()),
}));
vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string, values?: { percent?: number }) =>
      values ? `${key}:${values.percent}` : key,
  }),
}));

afterEach(() => {
  cleanup();
});

const model = {
  contextTokens: 4096,
  descriptionKey: "modelDescription",
  displayName: "Local Writer",
  downloadBytes: 512_000_000,
  fits: true,
  id: "local:writer",
  installed: false,
  pullCommand: "local:writer",
  recommended: true,
};

const status = (
  state: "running" | "notInstalled" | "installed",
  catalog = [model]
) => ({
  catalog,
  installing: false,
  pulling: null,
  state,
  unmanaged: [],
  version: state === "notInstalled" ? null : "1.0",
});

const renderPanel = () => {
  const store = configureStore({
    reducer: { entries: entriesReducer, settings: settingsReducer },
  });
  render(
    <Provider store={store}>
      <AiPanel />
    </Provider>
  );
  return store;
};

describe("AI settings panel", () => {
  it("starts with assistance off and probes status without exposing model controls", async () => {
    vi.mocked(invoke).mockResolvedValue(status("running"));
    renderPanel();

    expect(await screen.findByText("aiDescription")).toBeTruthy();
    expect(invoke).toHaveBeenCalledWith("ai_status");
    expect(screen.queryByRole("button", { name: "aiInstall" })).toBeNull();
  });

  it("shows preparation failure when enabling assistance cannot start the runtime", async () => {
    vi.mocked(invoke).mockImplementation((command) => {
      if (command === "ai_status") {
        return Promise.resolve(status("installed"));
      }
      if (command === "save_settings") {
        return Promise.resolve();
      }
      if (command === "ai_start_ollama") {
        return Promise.reject("ai:unavailable service stopped");
      }
      return Promise.resolve();
    });
    renderPanel();

    await screen.findByText("aiDescription");
    fireEvent.click(screen.getByRole("button", { name: "on" }));

    expect(await screen.findByText("aiError.unknown")).toBeTruthy();
    expect(invoke).not.toHaveBeenCalledWith("ai_install_ollama");
  });

  it("reports a failed model pull with its diagnostic while clearing busy state", async () => {
    let statusCalls = 0;
    vi.mocked(invoke).mockImplementation((command) => {
      if (command === "ai_status") {
        statusCalls += 1;
        return Promise.resolve(status("running"));
      }
      if (command === "save_settings") {
        return Promise.resolve();
      }
      if (command === "ai_pull_model") {
        return Promise.reject("ai:noModel model missing");
      }
      return Promise.resolve();
    });
    const store = renderPanel();
    await screen.findByText("aiDescription");
    fireEvent.click(screen.getByRole("button", { name: "on" }));
    const install = await screen.findByRole("button", { name: "aiInstall" });
    fireEvent.click(install);

    expect(await screen.findByText("aiError.noModel")).toBeTruthy();
    expect(screen.getByText("model missing")).toBeTruthy();
    expect(statusCalls).toBeGreaterThanOrEqual(3);
    expect(store.getState().settings.aiPulling).toBe(false);
    expect(listen.mock.calls.length).toBeGreaterThanOrEqual(2);
  });
});
