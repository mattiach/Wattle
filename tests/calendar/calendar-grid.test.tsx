import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { MonthGrid } from "../../src/features/calendar/month-grid";
import { YearGrid } from "../../src/features/calendar/yeargrid";

const LEAP_DAY = /February 29/u;
const NEW_YEAR = /January 1$/u;

vi.mock("react-i18next", () => ({
  useTranslation: () => ({ i18n: { language: "en" }, t: (key: string) => key }),
}));

afterEach(() => {
  cleanup();
});

describe("month calendar grid", () => {
  it("shows the correct month length, selection, and density for each writing type", () => {
    const onSelect = vi.fn();
    const { container } = render(
      <MonthGrid
        counts={{ "2024-02-29": { entries: 2, sparks: 2 } }}
        month={1}
        onSelect={onSelect}
        selected="2024-02-29"
        today="2024-02-28"
        year={2024}
      />
    );

    expect(screen.getAllByRole("button")).toHaveLength(29);
    expect(
      screen
        .getByRole("button", { name: LEAP_DAY })
        .getAttribute("aria-pressed")
    ).toBe("true");
    const density = screen
      .getByRole("button", { name: LEAP_DAY })
      .children.item(1);
    expect(density?.children).toHaveLength(3);
    expect(container.querySelectorAll(".bg-wattle")).toHaveLength(2);
    expect(container.querySelectorAll(".bg-assist")).toHaveLength(1);
  });

  it("sends the selected local calendar date to its caller", () => {
    const onSelect = vi.fn();
    render(
      <MonthGrid
        counts={{}}
        month={0}
        onSelect={onSelect}
        selected={null}
        today="2024-01-01"
        year={2024}
      />
    );

    const [firstDay] = screen.getAllByRole("button", { name: NEW_YEAR });
    if (!firstDay) {
      throw new Error("January 1 is missing from the calendar");
    }
    fireEvent.click(firstDay);
    expect(onSelect).toHaveBeenCalledWith("2024-01-01");
  });

  it("is one stop on the Tab key and moves by day and by week with the arrows", () => {
    render(
      <MonthGrid
        counts={{}}
        month={1}
        onSelect={vi.fn()}
        selected={null}
        today="2024-02-14"
        year={2024}
      />
    );
    const tabStops = () =>
      screen
        .getAllByRole("button")
        .filter((day) => day.tabIndex === 0)
        .map((day) => day.dataset.date);
    const press = (key: string) => {
      fireEvent.keyDown(document.activeElement ?? document.body, { key });
      return (document.activeElement as HTMLElement).dataset.date;
    };

    // Today, while nothing has been chosen or visited.
    expect(tabStops()).toEqual(["2024-02-14"]);
    document.querySelector<HTMLElement>("[data-date='2024-02-14']")?.focus();

    expect(press("ArrowRight")).toBe("2024-02-15");
    expect(press("ArrowDown")).toBe("2024-02-22");
    expect(press("ArrowLeft")).toBe("2024-02-21");
    expect(press("ArrowUp")).toBe("2024-02-14");
    expect(press("Home")).toBe("2024-02-12");
    expect(press("End")).toBe("2024-02-18");
    // Leaving and coming back returns to the day last visited.
    expect(tabStops()).toEqual(["2024-02-18"]);
  });

  it("stops at the edge of the month instead of losing the focus", () => {
    render(
      <MonthGrid
        counts={{}}
        month={1}
        onSelect={vi.fn()}
        selected="2024-02-29"
        today="2024-05-01"
        year={2024}
      />
    );
    const last = screen.getByRole("button", { name: LEAP_DAY });
    last.focus();
    fireEvent.keyDown(last, { key: "ArrowRight" });

    expect(document.activeElement).toBe(last);
  });

  it("crosses from one month to the next in the year view, still as one stop", () => {
    render(
      <YearGrid
        counts={{ "2024-02-01": { entries: 0, sparks: 1 } }}
        onSelect={vi.fn()}
        selected="2024-01-31"
        today="2024-05-01"
        year={2024}
      />
    );
    const days = screen.getAllByRole("button");
    expect(days).toHaveLength(366);
    expect(days.filter((day) => day.tabIndex === 0)).toHaveLength(1);

    const start = document.querySelector<HTMLElement>(
      "[data-date='2024-01-31']"
    );
    start?.focus();
    fireEvent.keyDown(start ?? document.body, { key: "ArrowRight" });

    // A day holding only a spark says so, and does not count as a page.
    expect(document.activeElement?.getAttribute("aria-label")).toBe(
      "February 1, sparkCount"
    );
  });
});
