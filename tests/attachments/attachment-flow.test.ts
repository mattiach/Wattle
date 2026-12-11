import { describe, expect, it } from "vitest";

import {
  addAttachment,
  fetchAttachments,
  removeAttachment,
  default as entriesReducer,
} from "../../src/redux/slices/entries/entries.slice";
import { defaultEntriesState } from "../../src/redux/slices/entries/entries.data";

const attachment = {
  createdAt: "2024-01-01T12:00:00Z",
  entryId: 3,
  filename: "photo.png",
  id: 12,
  mimeType: "image/png",
  path: "attachments/photo.png",
  size: 128,
};

describe("entry attachments", () => {
  it("stores attachments returned for the requested entry", () => {
    const loaded = entriesReducer(
      defaultEntriesState,
      fetchAttachments.fulfilled([attachment], "request", 3)
    );

    expect(loaded.activeEntryAttachments).toEqual([attachment]);
  });

  it("stores an attachment returned for the requested entry", () => {
    const args = {
      entryId: 3,
      sourcePath: "E:/photo.png",
    };
    expect(
      entriesReducer(
        defaultEntriesState,
        addAttachment.fulfilled(attachment, "request", args)
      ).activeEntryAttachments
    ).toEqual([attachment]);
  });

  it("removes only the selected attachment and leaves failure state untouched", () => {
    const state = {
      ...defaultEntriesState,
      activeEntryAttachments: [attachment],
    };
    expect(
      entriesReducer(state, removeAttachment.fulfilled(12, "request", 12))
        .activeEntryAttachments
    ).toEqual([]);

    const rejected = entriesReducer(
      state,
      addAttachment.rejected(new Error("disk full"), "request", {
        entryId: 3,
        sourcePath: "E:/photo.png",
      })
    );
    expect(rejected.activeEntryAttachments).toEqual([attachment]);
  });
});
