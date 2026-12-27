import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { MonthGrid } from "../../src/features/calendar/month-grid";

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
});
