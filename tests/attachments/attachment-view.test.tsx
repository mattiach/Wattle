import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { configureStore } from "@reduxjs/toolkit";
import { Provider } from "react-redux";
import { afterEach, describe, expect, it, vi } from "vitest";

import { Editor } from "../../src/features/editor/editor";
import { WattleDirProvider } from "../../src/features/editor/wattle-dir-context";
import { AttachmentOwnerProvider } from "../../src/features/editor/attachment-owner-context";
import entriesReducer from "../../src/redux/slices/entries/entries.slice";
import settingsReducer from "../../src/redux/slices/settings/settings.slice";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key: string) => key, i18n: { language: "en" } }),
}));
vi.mock("@tauri-apps/api/core", () => ({
  convertFileSrc: (path: string) => path,
  invoke: vi.fn(() => Promise.resolve("C:/Wattle")),
}));
vi.mock("@/features/entries/functions/export", () => ({
  downloadAttachment: vi.fn(),
}));

afterEach(cleanup);

const renderImage = (alt: string | null, onUpdate?: () => void) => {
  const store = configureStore({
    reducer: { entries: entriesReducer, settings: settingsReducer },
  });
  return render(
    <Provider store={store}>
      <WattleDirProvider>
        <Editor
          content={{
            content: [
              {
                attrs: {
                  alt,
                  attachmentId: 7,
                  mimeType: "image/png",
                  path: "attachments/7.png",
                },
                type: "imageAttachment",
              },
            ],
            type: "doc",
          }}
          onUpdate={onUpdate}
        />
      </WattleDirProvider>
    </Provider>
  );
};

describe("image attachment node", () => {
  it("announces the stored description, and says so when there is none", async () => {
    renderImage("The pier at dusk");
    expect(
      await screen.findByRole("img", { name: "The pier at dusk" })
    ).toBeTruthy();
    cleanup();

    renderImage(null);
    expect(
      await screen.findByRole("img", { name: "imageUndescribed" })
    ).toBeTruthy();
  });

  it("writes a description into the document as it is typed", async () => {
    const onUpdate = vi.fn();
    renderImage(null, onUpdate);
    fireEvent.click(
      await screen.findByRole("button", { name: "imageDescribe" })
    );
    fireEvent.change(
      await screen.findByRole("textbox", { name: "imageDescription" }),
      { target: { value: "Snow on the bridge" } }
    );

    expect(
      await screen.findByRole("img", { name: "Snow on the bridge" })
    ).toBeTruthy();
    expect(JSON.stringify(onUpdate.mock.lastCall)).toContain(
      "Snow on the bridge"
    );
  });
});

describe("resizing an image from the keyboard", () => {
  afterEach(() => vi.restoreAllMocks());

  it("moves one step per press and never past the page or below the minimum", async () => {
    let shown = 200;
    vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(
      () => new DOMRect(0, 0, shown, 100)
    );
    vi.spyOn(Element.prototype, "clientWidth", "get").mockReturnValue(600);
    renderImage(null);
    const image = await screen.findByRole("img");
    const pressFrom = (width: number, key: string) => {
      shown = width;
      fireEvent.keyDown(screen.getByRole("button", { name: "resizeImage" }), {
        key,
      });
    };

    pressFrom(200, "ArrowRight");
    await waitFor(() => expect(image.style.width).toBe("224px"));
    pressFrom(590, "ArrowRight");
    await waitFor(() => expect(image.style.width).toBe("600px"));
    pressFrom(90, "ArrowLeft");
    await waitFor(() => expect(image.style.width).toBe("80px"));
  });
});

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

describe("attachments on a locked page", () => {
  const content = {
    content: [
      {
        attrs: { attachmentId: 7, mimeType: "image/png", path: "a/7.png" },
        type: "imageAttachment",
      },
      {
        attrs: { attachmentId: 8, mimeType: "video/mp4", path: "a/8.mp4" },
        type: "videoAttachment",
      },
      {
        attrs: {
          attachmentId: 9,
          mimeType: "application/pdf",
          path: "a/9.pdf",
        },
        type: "fileAttachment",
      },
      {
        attrs: { language: "rust" },
        content: [{ text: "fn main() {}", type: "text" }],
        type: "codeBlock",
      },
    ],
    type: "doc",
  };

  const page = (
    store: ReturnType<typeof configureStore>,
    editable: boolean
  ) => (
    <Provider store={store}>
      <WattleDirProvider>
        <Editor content={content} editable={editable} />
      </WattleDirProvider>
    </Provider>
  );

  it("offers nothing that would change the page until it is unlocked", async () => {
    const store = configureStore({
      reducer: { entries: entriesReducer, settings: settingsReducer },
    });
    const { rerender } = render(page(store, false));
    await screen.findByRole("img", { name: "imageUndescribed" });

    for (const name of [
      "removeAttachment",
      "imageDescribe",
      "resizeImage",
      "resizeVideo",
      "codeLanguage",
    ]) {
      expect(screen.queryByRole("button", { name })).toBeNull();
    }
    // Reading is not changing: a copy can still be saved.
    expect(
      screen.getByRole("button", { name: "downloadAttachment" })
    ).toBeTruthy();

    rerender(page(store, true));
    expect(
      await screen.findAllByRole("button", { name: "removeAttachment" })
    ).toHaveLength(3);
    expect(screen.getByRole("button", { name: "codeLanguage" })).toBeTruthy();
  });
});
