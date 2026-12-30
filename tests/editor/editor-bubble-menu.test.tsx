import { act, cleanup, render } from "@testing-library/react";
import { configureStore } from "@reduxjs/toolkit";
import { Editor } from "@tiptap/core";
import StarterKit from "@tiptap/starter-kit";
import { Provider } from "react-redux";
import { afterEach, describe, expect, it, vi } from "vitest";

import { EditorBubbleMenu } from "../../src/features/editor/editor-bubble-menu";
import settingsReducer from "../../src/redux/slices/settings/settings.slice";

const MENU_PLUGIN_KEY = "editorBubbleMenu";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("editor bubble menu", () => {
  it("finds its place again when its contents change size, leaving the page alone", () => {
    const resized: (() => void)[] = [];
    const watched: Element[] = [];
    vi.stubGlobal(
      "ResizeObserver",
      class {
        disconnect = vi.fn();
        observe = vi.fn((element: Element) => watched.push(element));
        unobserve = vi.fn();
        constructor(callback: () => void) {
          resized.push(callback);
        }
      }
    );
    const editor = new Editor({
      content: "<p>A passage to rewrite</p>",
      element: document.createElement("div"),
      extensions: [StarterKit],
    });
    const store = configureStore({ reducer: { settings: settingsReducer } });
    render(
      <Provider store={store}>
        <EditorBubbleMenu editor={editor} />
      </Provider>
    );

    // The menu listens under this name; a signal sent to another is lost.
    const isRegistered = editor.state.plugins.some((plugin) =>
      (plugin as unknown as { key: string }).key.startsWith(MENU_PLUGIN_KEY)
    );
    expect(isRegistered).toBe(true);
    expect(watched).toHaveLength(1);

    const signals: unknown[] = [];
    const handleUpdate = vi.fn();
    editor.on("transaction", ({ transaction }) => {
      signals.push(transaction.getMeta(MENU_PLUGIN_KEY));
    });
    editor.on("update", handleUpdate);
    act(() => resized.at(0)?.());

    expect(signals).toEqual(["updatePosition"]);
    expect(handleUpdate).not.toHaveBeenCalled();

    cleanup();
    editor.destroy();
  });
});
