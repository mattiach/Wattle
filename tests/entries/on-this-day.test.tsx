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
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

beforeEach(() => {
  stubLayoutObservers();
  vi.useFakeTimers();
  vi.setSystemTime(new Date(2026, 5, 15));
});

/** What the carousel measures itself with, none of which jsdom has. */
const stubLayoutObservers = () => {
  class Observer {
    disconnect = vi.fn();
    observe = vi.fn();
    unobserve = vi.fn();
  }
  vi.stubGlobal("IntersectionObserver", Observer);
  vi.stubGlobal("ResizeObserver", Observer);
  vi.stubGlobal("matchMedia", () => ({
    addEventListener: vi.fn(),
    matches: false,
    removeEventListener: vi.fn(),
  }));
};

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

  it("shows two memories at once, and adds controls only from the third", () => {
    const memories = [
      memory,
      { ...memory, entryDate: "2023-06-15", id: 9, title: "Another" },
      { ...memory, entryDate: "2022-06-15", id: 10, title: "A third" },
    ];
    const block = (count: number) => (
      <MemoryRouter>
        <OnThisDay memories={memories.slice(0, count)} onDismiss={vi.fn()} />
      </MemoryRouter>
    );
    const { rerender } = render(block(2));

    expect(screen.getAllByRole("link")).toHaveLength(2);
    expect(screen.queryByRole("button", { name: "memoryNext" })).toBeNull();

    rerender(block(3));

    expect(screen.getAllByRole("link")).toHaveLength(3);
    expect(screen.getByRole("button", { name: "memoryNext" })).toBeTruthy();
  });
});
