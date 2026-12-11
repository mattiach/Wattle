import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { configureStore } from "@reduxjs/toolkit";
import { Provider } from "react-redux";
import { afterEach, describe, expect, it, vi } from "vitest";

import { Editor } from "../../src/features/editor/editor";
import { AttachmentOwnerProvider } from "../../src/features/editor/attachment-owner-context";
import entriesReducer from "../../src/redux/slices/entries/entries.slice";
import settingsReducer from "../../src/redux/slices/settings/settings.slice";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key: string) => key, i18n: { language: "en" } }),
}));
vi.mock("@/features/entries/functions/export", () => ({
  downloadAttachment: vi.fn(),
}));

afterEach(cleanup);

describe("file attachment node", () => {
  it("shows the file label, downloads through its owner, and removes the node", () => {
    const download = vi.fn();
    const store = configureStore({
      reducer: { entries: entriesReducer, settings: settingsReducer },
    });
    render(
      <Provider store={store}>
        <AttachmentOwnerProvider
          owner={{ attachments: [{ filename: "proof.pdf", id: 12 }], download }}
        >
          <Editor
            content={{
              content: [
                {
                  attrs: {
                    attachmentId: 12,
                    mimeType: "application/pdf",
                    path: "attachments/proof.pdf",
                  },
                  type: "fileAttachment",
                },
              ],
              type: "doc",
            }}
          />
        </AttachmentOwnerProvider>
      </Provider>
    );

    expect(screen.getByText("proof.pdf")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "downloadAttachment" }));
    expect(download).toHaveBeenCalledWith(12, "proof.pdf");
    fireEvent.click(screen.getByRole("button", { name: "removeAttachment" }));
    expect(screen.queryByText("proof.pdf")).toBeNull();
  });
});
