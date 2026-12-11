/**
 * Covers the native backup and restore boundary: `.wattle` is the only offered
 * format, selected paths reach the correct Rust command, and cancelling or a
 * failed command returns the expected outcome without a false success.
 */
import { beforeEach, describe, expect, it, vi } from "vitest";

import { invoke } from "@tauri-apps/api/core";
import { open, save } from "@tauri-apps/plugin-dialog";
import { join } from "@tauri-apps/api/path";

import { runBackup, runRestore } from "../../src/lib/backup";

const BACKUP_PATH_PATTERN =
  /^D:\/Journal\/wattle-backup-\d{4}-\d{2}-\d{2}\.wattle$/u;

vi.mock("@tauri-apps/api/core", () => ({ invoke: vi.fn() }));
vi.mock("@tauri-apps/plugin-dialog", () => ({ open: vi.fn(), save: vi.fn() }));
vi.mock("@tauri-apps/api/path", () => ({ join: vi.fn() }));
vi.mock("../../src/lib/journal-dir", () => ({ journalDir: vi.fn() }));

describe("backup and restore", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(join).mockImplementation(async (...paths) => paths.join("/"));
  });

  it("saves a backup to the selected destination", async () => {
    vi.mocked(save).mockResolvedValue("E:/Backups/journal.wattle");
    vi.mocked(invoke).mockResolvedValue(undefined);

    await expect(runBackup("D:/Journal")).resolves.toBe("saved");

    expect(save).toHaveBeenCalledWith({
      defaultPath: expect.stringMatching(BACKUP_PATH_PATTERN),
      filters: [{ extensions: ["wattle"], name: "Wattle backup" }],
    });
    expect(invoke).toHaveBeenCalledWith("create_backup", {
      destinationPath: "E:/Backups/journal.wattle",
    });
  });

  it("reports cancelled and failed backup attempts", async () => {
    vi.mocked(save).mockResolvedValue(null);
    await expect(runBackup("")).resolves.toBe("cancelled");
    expect(invoke).not.toHaveBeenCalled();

    vi.mocked(save).mockResolvedValue("E:/Backups/journal.wattle");
    vi.mocked(invoke).mockRejectedValue(new Error("disk full"));
    await expect(runBackup("")).resolves.toBe("failed");
  });

  it("restores only a selected Wattle backup", async () => {
    vi.mocked(open).mockResolvedValue("E:/Backups/journal.wattle");
    vi.mocked(invoke).mockResolvedValue(undefined);

    await expect(runRestore()).resolves.toBe("restored");

    expect(open).toHaveBeenCalledWith({
      filters: [{ extensions: ["wattle"], name: "Wattle backup" }],
      multiple: false,
    });
    expect(invoke).toHaveBeenCalledWith("restore_backup", {
      sourcePath: "E:/Backups/journal.wattle",
    });
  });

  it("reports a cancelled restore without invoking Rust", async () => {
    vi.mocked(open).mockResolvedValue(null);

    await expect(runRestore()).resolves.toBe("cancelled");
    expect(invoke).not.toHaveBeenCalled();
  });
});
