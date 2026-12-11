import { describe, expect, it } from "vitest";

import {
  dismissMemories,
  dismissSparkEcho,
  fetchEntries,
  fetchOnThisDay,
  fetchSparkEcho,
  default as entriesReducer,
  removeEntry,
} from "../../src/redux/slices/entries/entries.slice";
import { defaultEntriesState } from "../../src/redux/slices/entries/entries.data";

describe("entry state and reads", () => {
  it("keeps loaded rows when a later page fails and stops pagination", () => {
    const firstPage = {
      ...defaultEntriesState,
      hasMore: true,
      list: [
        {
          createdAt: "2024-01-01T12:00:00Z",
          entryDate: "2024-01-01",
          id: 1,
          kind: "entry" as const,
          preview: "A memory",
          snippet: null,
          title: "",
          updatedAt: "2024-01-01T12:00:00Z",
          wordCount: 2,
        },
      ],
      listStatus: "loaded" as const,
    };

    const failed = entriesReducer(
      firstPage,
      fetchEntries.rejected(new Error("offline"), "request", { offset: 20 })
    );

    expect(failed.list).toEqual(firstPage.list);
    expect(failed.listStatus).toBe("loaded");
    expect(failed.hasMore).toBe(false);
  });

  it("stores search results and counts on the initial page", () => {
    const result = {
      createdAt: "2024-01-01T12:00:00Z",
      entryDate: "2024-01-01",
      id: 2,
      kind: "spark" as const,
      preview: "A garden",
      snippet: "A \u0002garden\u0003",
      title: "",
      updatedAt: "2024-01-01T12:00:00Z",
      wordCount: 2,
    };
    const loaded = entriesReducer(
      defaultEntriesState,
      fetchEntries.fulfilled(
        { entries: [result], matchCount: 4, offset: 0, query: "garden" },
        "request",
        { query: "garden" }
      )
    );

    expect(loaded.list).toEqual([result]);
    expect(loaded.matchCount).toBe(4);
    expect(loaded.query).toBe("garden");
    expect(loaded.listStatus).toBe("loaded");
  });

  it("stores and clears resurfacing results through their read outcomes", () => {
    const memory = {
      entryDate: "2023-02-28",
      id: 3,
      imagePath: null,
      preview: "A memory",
      title: "A day",
      yearsAgo: 1,
    };
    const echo = {
      daysAgo: 9,
      entryDate: "2024-01-01",
      id: 7,
      preview: "A thought",
    };
    const withMemory = entriesReducer(
      defaultEntriesState,
      fetchOnThisDay.fulfilled([memory], "memory-request", "2024-02-29")
    );
    const withEcho = entriesReducer(
      withMemory,
      fetchSparkEcho.fulfilled(echo, "echo-request", "2024-02-29")
    );
    const cleared = entriesReducer(
      withEcho,
      fetchOnThisDay.rejected(new Error("offline"), "retry", "2024-02-29")
    );

    expect(withMemory.memories).toEqual([memory]);
    expect(withEcho.sparkEcho).toEqual(echo);
    expect(cleared.memories).toEqual([]);
    expect(cleared.sparkEcho).toEqual(echo);
  });

  it("clears a deleted active spark and dismisses each resurfacing block independently", () => {
    const state = {
      ...defaultEntriesState,
      sparkEcho: {
        daysAgo: 9,
        entryDate: "2024-01-01",
        id: 7,
        preview: "A thought",
      },
    };

    const deleted = entriesReducer(
      state,
      removeEntry.fulfilled(7, "request", 7)
    );
    expect(deleted.sparkEcho).toBeNull();
    expect(entriesReducer(state, dismissMemories()).memoriesDismissed).toBe(
      true
    );
    expect(entriesReducer(state, dismissSparkEcho()).sparkEchoDismissed).toBe(
      true
    );
  });
});
