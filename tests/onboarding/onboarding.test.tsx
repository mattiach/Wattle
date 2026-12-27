import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { configureStore } from "@reduxjs/toolkit";
import { Provider } from "react-redux";
import { MemoryRouter, Route, Routes } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";

import { Onboarding } from "../../src/components/widgets/guidance/onboarding";
import profileReducer from "../../src/redux/slices/profile/profile.slice";
import settingsReducer from "../../src/redux/slices/settings/settings.slice";

vi.mock("@tauri-apps/api/core", () => ({
  invoke: vi.fn().mockResolvedValue(undefined),
}));
vi.mock("@tauri-apps/plugin-dialog", () => ({ open: vi.fn() }));
vi.mock("@/languages/language-provider", () => ({
  useLanguage: () => ({ language: "en", setLanguage: vi.fn() }),
}));
vi.mock("@/theme/theme-provider", () => ({
  useTheme: () => ({ theme: "light", setTheme: vi.fn() }),
}));
vi.mock("@/lib/backup", () => ({
  defaultBackupDir: vi.fn().mockResolvedValue("D:/Wattle"),
  runRestore: vi.fn(),
}));
vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string, values?: { step?: number; total?: number }) =>
      values ? `${key}:${values.step}/${values.total}` : key,
  }),
}));

afterEach(cleanup);

const renderOnboarding = () => {
  const store = configureStore({
    reducer: { profile: profileReducer, settings: settingsReducer },
  });
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={["/setup"]}>
        <Routes>
          <Route element={<Onboarding />} path="/setup" />
          <Route element={<p>home-screen</p>} path="/app" />
        </Routes>
      </MemoryRouter>
    </Provider>
  );
  return store;
};

describe("first-run onboarding", () => {
  it("begins at language, advances to the start choice, and can go back", () => {
    renderOnboarding();

    expect(
      screen.getByRole("heading", { name: "onboarding.language.title" })
    ).toBeTruthy();
    expect(screen.getByText("onboardingStep:1/5")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "next" }));
    expect(
      screen.getByRole("heading", { name: "onboarding.start.title" })
    ).toBeTruthy();
    expect(screen.queryByRole("button", { name: "next" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "previous" }));
    expect(
      screen.getByRole("heading", { name: "onboarding.language.title" })
    ).toBeTruthy();
  });

  it("requires a valid name, persists completion, and replaces the setup route with home", async () => {
    const store = renderOnboarding();
    fireEvent.click(screen.getByRole("button", { name: "next" }));
    const freshChoice = screen
      .getByText("onboarding.start.fresh")
      .closest("button");
    if (!freshChoice) {
      throw new Error("Fresh journal choice is missing");
    }
    fireEvent.click(freshChoice);

    const next = screen.getByRole("button", { name: "next" });
    expect((next as HTMLButtonElement).disabled).toBe(true);
    fireEvent.change(screen.getByRole("textbox", { name: "name" }), {
      target: { value: "Mira" },
    });
    expect((next as HTMLButtonElement).disabled).toBe(false);
    fireEvent.click(next);
    expect(store.getState().profile.name).toBe("Mira");
    expect(
      screen.getByRole("heading", { name: "onboarding.backup.title" })
    ).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "next" }));
    expect(
      screen.getByRole("heading", { name: "onboarding.theme.title" })
    ).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "onboardingFinish" }));

    expect(await screen.findByText("home-screen")).toBeTruthy();
    expect(store.getState().settings.onboarded).toBe(true);
  });

  it("moves the keyboard to each new question, and not on arrival", () => {
    renderOnboarding();
    expect(document.activeElement).toBe(document.body);

    fireEvent.click(screen.getByRole("button", { name: "next" }));

    expect(document.activeElement).toBe(
      screen.getByRole("heading", { name: "onboarding.start.title" })
    );
  });
});
