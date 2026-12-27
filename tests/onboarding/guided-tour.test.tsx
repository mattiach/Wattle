/**
 * Covers the guided tour from the keyboard. It dims the page behind it, so if
 * the card does not take the focus there is no way in, and if Escape does not
 * end it there is no way out.
 */
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { TourProvider, useTour } from "../../src/components/ui/tour";

const step = (id: string, title: string) => ({
  content: `${title} body`,
  id,
  nextLabel: "next",
  previousLabel: "previous",
  title,
});

const tours = [
  {
    id: "home",
    steps: [step("first-target", "First"), step("second-target", "Second")],
  },
];

const StartButton = () => {
  const { start } = useTour();
  const handleClick = () => start("home");
  return (
    <button onClick={handleClick} type="button">
      start
    </button>
  );
};

const stepLabel = (current: number, total: number) => `${current}/${total}`;

const startTour = (onTourEnd: (id: string) => void) => {
  render(
    <TourProvider
      closeLabel="close"
      onTourEnd={onTourEnd}
      stepLabel={stepLabel}
      tours={tours}
    >
      <StartButton />
      <p data-tour-step-id="first-target">one</p>
      <p data-tour-step-id="second-target">two</p>
    </TourProvider>
  );
  fireEvent.click(screen.getByRole("button", { name: "start" }));
};

beforeEach(() => {
  // jsdom lays nothing out, and a target with no size is one that is not there.
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue(
    new DOMRect(10, 10, 100, 40)
  );
  Element.prototype.scrollIntoView = vi.fn();
  vi.stubGlobal(
    "ResizeObserver",
    class {
      disconnect = vi.fn();
      observe = vi.fn();
      unobserve = vi.fn();
    }
  );
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("guided tour", () => {
  it("names each step and puts the keyboard on the button that moves it on", async () => {
    startTour(vi.fn());

    const card = await screen.findByRole("dialog", { name: "First" });
    expect(card.textContent).toContain("First body");
    await waitFor(() =>
      expect(document.activeElement).toBe(
        screen.getByRole("button", { name: "next" })
      )
    );

    fireEvent.click(screen.getByRole("button", { name: "next" }));
    expect(await screen.findByRole("dialog", { name: "Second" })).toBeTruthy();
  });

  it("ends on Escape and is recorded as seen", async () => {
    const onTourEnd = vi.fn();
    startTour(onTourEnd);
    await screen.findByRole("dialog", { name: "First" });

    fireEvent.keyDown(screen.getByRole("button", { name: "next" }), {
      key: "Escape",
    });

    await waitFor(() => expect(onTourEnd).toHaveBeenCalledWith("home"));
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});
