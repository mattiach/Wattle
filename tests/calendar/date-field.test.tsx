/**
 * Covers what the date picker says rather than what it draws. Its library
 * speaks English by default, and a label on its own hides the date it labels.
 */
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { DateField } from "../../src/components/date-field";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({ i18n: { language: "it" }, t: (key: string) => key }),
}));

afterEach(cleanup);

describe("date field", () => {
  it("announces the date along with what it is for", () => {
    render(
      <DateField aria-label="entryDate" onChange={vi.fn()} value="2024-02-29" />
    );

    expect(
      screen.getByRole("button", {
        name: "entryDate: giovedì 29 febbraio 2024",
      })
    ).toBeTruthy();
  });

  it("speaks the interface language inside the calendar and returns a local date", async () => {
    const onChange = vi.fn();
    render(
      <DateField
        aria-label="entryDate"
        onChange={onChange}
        value="2024-02-29"
      />
    );
    fireEvent.click(screen.getByRole("button"));

    expect(await screen.findByRole("combobox", { name: "month" })).toBeTruthy();
    expect(screen.getByRole("combobox", { name: "year" })).toBeTruthy();
    expect(screen.getByRole("grid", { name: "febbraio 2024" })).toBeTruthy();
    fireEvent.click(
      screen.getByRole("button", { name: "mercoledì 14 febbraio 2024" })
    );

    expect(onChange).toHaveBeenCalledWith("2024-02-14");
  });
});
