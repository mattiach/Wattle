/**
 * Covers two shared reading-list behaviors: timeline entries group under the
 * month they belong to, and search snippets render marked matches as text so
 * journal content cannot become executable HTML.
 */
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MemoryRouter } from "react-router";

import { SearchResults, Snippet } from "../../src/components/search-results";
import { groupByMonth } from "../../src/features/entries/entry-list";

import type { EntrySummary } from "../../src/redux/slices/entries/entries.types";

const entry = (id: number, entryDate: string): EntrySummary => ({
  createdAt: `${entryDate}T12:00:00.000Z`,
  entryDate,
  id,
  kind: "entry",
  preview: "",
  snippet: null,
  title: `Entry ${id}`,
  updatedAt: `${entryDate}T12:00:00.000Z`,
  wordCount: 1,
});

const ignoreDelete = () => undefined;

describe("search snippets and entry timeline", () => {
  it("groups consecutive entries by their calendar month", () => {
    const groups = groupByMonth([
      entry(1, "2024-01-31"),
      entry(2, "2024-01-04"),
      entry(3, "2024-02-01"),
    ]);

    expect(groups.map(({ key }) => key)).toEqual(["2024-01", "2024-02"]);
    expect(groups.map(({ entries }) => entries.map(({ id }) => id))).toEqual([
      [1, 2],
      [3],
    ]);
  });

  it("highlights matching text without treating journal text as markup", () => {
    const maliciousText = "<img src=x onerror=alert(1)>";
    const { container } = render(
      <Snippet snippet={`before \u0002${maliciousText}\u0003 after`} />
    );

    expect(screen.getByText(maliciousText).closest("mark")).not.toBeNull();
    expect(container.querySelector("img")).toBeNull();
    expect(container.textContent).toBe(`before ${maliciousText} after`);
  });

  it("routes each search result to the page for its writing type", () => {
    render(
      <MemoryRouter>
        <SearchResults
          entries={[
            entry(10, "2024-01-02"),
            { ...entry(11, "2024-01-03"), kind: "spark" },
            { ...entry(12, "2024-01-04"), kind: "letter" },
          ]}
          matchCount={3}
          onDelete={ignoreDelete}
        />
      </MemoryRouter>
    );

    expect(
      screen.getAllByRole("link").map((link) => link.getAttribute("href"))
    ).toEqual(["/app/entries/10", "/app/sparks/11", "/app/letters/12"]);
  });
});
