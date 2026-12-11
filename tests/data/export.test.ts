/**
 * Covers the export handoff between the native save dialog and Rust: entry
 * exports use the writer's final path, cancellation makes no write, empty
 * journals get a distinct message, and attachments keep their original file
 * extension when copied out.
 */
import { beforeEach, describe, expect, it, vi } from "vitest";

import { invoke } from "@tauri-apps/api/core";
import { message, save } from "@tauri-apps/plugin-dialog";

import {
  downloadAttachment,
  exportEntry,
} from "../../src/features/entries/functions/export";

vi.mock("@tauri-apps/api/core", () => ({ invoke: vi.fn() }));
vi.mock("@tauri-apps/plugin-dialog", () => ({
  message: vi.fn(),
  open: vi.fn(),
  save: vi.fn(),
}));
vi.mock("../../src/languages/i18n", () => ({
  default: {
    t: (key: string, values?: { path?: string }) =>
      values?.path ? `${key}:${values.path}` : key,
  },
}));

describe("entry export", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("exports using the path returned by Rust", async () => {
    vi.mocked(invoke)
      .mockResolvedValueOnce("2024-01-02-my-entry")
      .mockResolvedValueOnce("E:/Exports/actual-entry.html");
    vi.mocked(save).mockResolvedValue("E:/Exports/proposed-name.html");

    await exportEntry(42);

    expect(invoke).toHaveBeenNthCalledWith(1, "entry_export_filename", {
      id: 42,
    });
    expect(save).toHaveBeenCalledWith({
      defaultPath: "2024-01-02-my-entry.html",
      filters: [{ extensions: ["html"], name: "HTML" }],
    });
    expect(invoke).toHaveBeenNthCalledWith(2, "export_entry_html", {
      destinationPath: "E:/Exports/proposed-name.html",
      id: 42,
    });
    expect(message).toHaveBeenCalledWith(
      "exportSuccess:E:/Exports/actual-entry.html",
      { title: "export" }
    );
  });

  it("does not export after the save dialog is cancelled", async () => {
    vi.mocked(invoke).mockResolvedValue("entry");
    vi.mocked(save).mockResolvedValue(null);

    await exportEntry(42);

    expect(invoke).toHaveBeenCalledTimes(1);
    expect(message).not.toHaveBeenCalled();
  });

  it("reports an empty journal separately from export errors", async () => {
    vi.mocked(invoke)
      .mockResolvedValueOnce("entry")
      .mockRejectedValueOnce(new Error("there is nothing to export"));
    vi.mocked(save).mockResolvedValue("E:/Exports/entry.html");

    await exportEntry(42);

    expect(message).toHaveBeenCalledWith("exportEmpty", { title: "export" });
  });

  it("preserves the attachment extension and calls the copy command", async () => {
    vi.mocked(save).mockResolvedValue("E:/Exports/photo.png");
    vi.mocked(invoke).mockResolvedValue(undefined);

    await downloadAttachment(8, "photo.png");

    expect(save).toHaveBeenCalledWith({
      defaultPath: "photo.png",
      filters: [{ extensions: ["png"], name: "PNG" }],
    });
    expect(invoke).toHaveBeenCalledWith("save_attachment_as", {
      destinationPath: "E:/Exports/photo.png",
      id: 8,
    });
  });
});
