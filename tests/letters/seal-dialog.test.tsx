import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { configureStore } from "@reduxjs/toolkit";
import { Provider } from "react-redux";
import { afterEach, describe, expect, it, vi } from "vitest";

import { SealDialog } from "../../src/features/letters/seal-dialog";
import entriesReducer from "../../src/redux/slices/entries/entries.slice";
import settingsReducer from "../../src/redux/slices/settings/settings.slice";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    i18n: { language: "en" },
    t: (key: string, values?: { count?: number; date?: string }) => {
      if (values?.date) {
        return `${key}:${values.date}`;
      }
      if (values?.count) {
        return `${key}:${values.count}`;
      }
      return key;
    },
  }),
}));

afterEach(cleanup);

const renderDialog = (props: React.ComponentProps<typeof SealDialog>) => {
  const store = configureStore({
    reducer: { entries: entriesReducer, settings: settingsReducer },
  });
  return render(
    <Provider store={store}>
      <SealDialog {...props} />
    </Provider>
  );
};

const baseProps = {
  attachments: [],
  content: {
    content: [
      {
        content: [{ text: "A letter to my future self", type: "text" }],
        type: "paragraph",
      },
    ],
    type: "doc",
  },
  onCancel: vi.fn(),
  onSeal: vi.fn(),
  open: true,
  unlockOn: "2030-04-03",
  wordCount: 6,
  writtenOn: "2026-12-11",
} satisfies React.ComponentProps<typeof SealDialog>;

describe("letter sealing review", () => {
  it("requires the exact unlock date before sealing and reports a failed seal", async () => {
    const onSeal = vi.fn().mockRejectedValue("letter:badDate");
    renderDialog({ ...baseProps, onSeal });

    expect(screen.getByText("letterReviewTitle")).toBeTruthy();
    expect(screen.getByText("A letter to my future self")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "continue" }));

    const seal = screen.getByRole("button", { name: "letterSealAction" });
    expect(seal.hasAttribute("disabled")).toBe(true);
    const dateField = screen.getByLabelText("letterTypeDate");
    fireEvent.change(dateField, { target: { value: "2030-04-04" } });
    expect(seal.hasAttribute("disabled")).toBe(true);
    fireEvent.change(dateField, { target: { value: "2030-04-03" } });
    expect(seal.hasAttribute("disabled")).toBe(false);
    fireEvent.click(seal);

    await vi.waitFor(() => expect(onSeal).toHaveBeenCalledOnce());
    expect(await screen.findByText("letterSealFailed")).toBeTruthy();
  });

  it("allows the reader to keep editing without sealing", () => {
    const onCancel = vi.fn();
    renderDialog({ ...baseProps, onCancel });

    fireEvent.click(screen.getByRole("button", { name: "letterKeepEditing" }));
    expect(onCancel).toHaveBeenCalledOnce();
    expect(baseProps.onSeal).not.toHaveBeenCalled();
  });
});
