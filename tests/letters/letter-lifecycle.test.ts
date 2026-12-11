import { beforeEach, describe, expect, it, vi } from "vitest";
import { invoke } from "@tauri-apps/api/core";

import {
  addLetterAttachment,
  createLetter,
  deleteLetter,
  listLetterAttachments,
  listLetters,
  letterStatus,
  openLetter,
  reconcileLetterAttachments,
  saveLetterDraft,
  sealLetter,
} from "../../src/features/letters/functions/letters";

vi.mock("@tauri-apps/api/core", () => ({ invoke: vi.fn() }));

describe("letter lifecycle commands", () => {
  beforeEach(() => vi.resetAllMocks());

  it("creates a draft from its chosen prompt", async () => {
    vi.mocked(invoke).mockResolvedValue({ id: 5, promptId: "ordinary" });

    await expect(createLetter("ordinary")).resolves.toEqual({
      id: 5,
      promptId: "ordinary",
    });
    expect(invoke).toHaveBeenCalledWith("create_letter", {
      promptId: "ordinary",
    });
  });

  it("saves draft content, date, and prompt together", async () => {
    vi.mocked(invoke).mockResolvedValue({ id: 5 });
    const content = '{"type":"doc","content":[]}';

    await saveLetterDraft(5, content, "2027-01-01", "ordinary");

    expect(invoke).toHaveBeenCalledWith("save_letter_draft", {
      content,
      id: 5,
      promptId: "ordinary",
      unlockOn: "2027-01-01",
    });
  });

  it("lists summaries and current availability without changing the open gate", async () => {
    vi.mocked(invoke).mockResolvedValueOnce([]).mockResolvedValueOnce({
      arrived: [],
      waiting: null,
    });

    await expect(listLetters()).resolves.toEqual([]);
    await expect(letterStatus()).resolves.toEqual({
      arrived: [],
      waiting: null,
    });

    expect(invoke).toHaveBeenNthCalledWith(1, "list_letters");
    expect(invoke).toHaveBeenNthCalledWith(2, "letter_status");
  });

  it("seals with the chosen unlock date and opens only by letter id", async () => {
    vi.mocked(invoke).mockResolvedValueOnce({ id: 5, status: "sealed" });
    await sealLetter(5, "2030-04-03");
    vi.mocked(invoke).mockResolvedValueOnce({ id: 5, content: "{}" });
    await openLetter(5);

    expect(invoke).toHaveBeenNthCalledWith(1, "seal_letter", {
      id: 5,
      unlockOn: "2030-04-03",
    });
    expect(invoke).toHaveBeenNthCalledWith(2, "open_letter", { id: 5 });
  });

  it("keeps availability failures visible to the caller", async () => {
    vi.mocked(invoke).mockRejectedValue(new Error("letter:notYet locked"));

    await expect(openLetter(5)).rejects.toThrow("letter:notYet locked");
  });

  it("keeps letter attachments on their own command boundary", async () => {
    vi.mocked(invoke)
      .mockResolvedValueOnce({ id: 9 })
      .mockResolvedValueOnce([]);

    await addLetterAttachment(5, "E:/scan.pdf");
    await listLetterAttachments(5);
    await reconcileLetterAttachments(5);
    await deleteLetter(5);

    expect(invoke).toHaveBeenNthCalledWith(1, "add_letter_attachment", {
      letterId: 5,
      sourcePath: "E:/scan.pdf",
    });
    expect(invoke).toHaveBeenNthCalledWith(2, "list_letter_attachments", {
      letterId: 5,
    });
    expect(invoke).toHaveBeenNthCalledWith(3, "reconcile_letter_attachments", {
      letterId: 5,
    });
    expect(invoke).toHaveBeenNthCalledWith(4, "delete_letter", { id: 5 });
  });
});
