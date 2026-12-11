import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router";

import { OnThisDay } from "../../src/features/entries/on-this-day";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    i18n: { language: "en" },
    t: (key: string) => key,
  }),
}));

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(2026, 5, 15));
});

const memory = {
  entryDate: "2024-06-15",
  id: 8,
  imagePath: null,
  preview: "The garden was full of rain.",
  title: "A summer day",
  yearsAgo: 2,
};

describe("On This Day memories", () => {
  it("renders a memory with its date, preview, and entry destination", () => {
    render(
      <MemoryRouter>
        <OnThisDay memories={[memory]} onDismiss={vi.fn()} />
      </MemoryRouter>
    );

    expect(screen.getByText("onThisDay")).toBeTruthy();
    expect(screen.getByText("A summer day")).toBeTruthy();
    expect(screen.getByText("The garden was full of rain.")).toBeTruthy();
    expect(screen.getByRole("link").getAttribute("href")).toBe(
      "/app/entries/8"
    );
  });

  it("uses the broader heading when memories fall near the anniversary and can be dismissed", () => {
    const onDismiss = vi.fn();
    render(
      <MemoryRouter>
        <OnThisDay
          memories={[{ ...memory, entryDate: "2024-06-14" }]}
          onDismiss={onDismiss}
        />
      </MemoryRouter>
    );

    expect(screen.getByText("aroundThisTime")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "dismiss" }));
    expect(onDismiss).toHaveBeenCalledOnce();
  });

  it("renders no section when there are no memories", () => {
    const { container } = render(
      <OnThisDay memories={[]} onDismiss={vi.fn()} />
    );

    expect(container.innerHTML).toBe("");
  });
});
