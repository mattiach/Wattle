import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { SparkComposer } from "../../src/features/sparks/spark-composer";

const COUNTER_TEXT = /^sparkCharsLeft:/u;

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    i18n: { language: "en" },
    t: (key: string, values?: { count: number }) =>
      values ? `${key}:${values.count}` : key,
  }),
}));

afterEach(cleanup);

describe("spark composer", () => {
  it("keeps submission disabled for blank text and trims submitted text", async () => {
    const onSubmit = vi.fn();
    render(<SparkComposer onSubmit={onSubmit} submitLabel="saveThought" />);

    const submit = screen.getByRole("button", { name: "saveThought" });
    expect(submit.hasAttribute("disabled")).toBe(true);

    fireEvent.change(screen.getByRole("textbox"), {
      target: { value: "  a small thought  " },
    });
    expect(submit.hasAttribute("disabled")).toBe(false);
    fireEvent.click(submit);

    await vi.waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith("a small thought")
    );
  });

  it("submits on the platform modifier shortcut and clears capture text after success", async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(
      <SparkComposer
        onSubmit={onSubmit}
        resetAfterSubmit
        submitLabel="saveThought"
      />
    );
    const textarea = screen.getByRole("textbox");
    fireEvent.change(textarea, { target: { value: "A saved thought" } });
    fireEvent.keyDown(textarea, { key: "Enter", ctrlKey: true });

    await vi.waitFor(() => expect(onSubmit).toHaveBeenCalledOnce());
    await vi.waitFor(() =>
      expect((textarea as HTMLTextAreaElement).value).toBe("")
    );
  });

  it("does not submit while busy and only cancels unchanged text with Escape", () => {
    const onSubmit = vi.fn();
    const onCancel = vi.fn();
    render(
      <SparkComposer
        busy
        initialText="already here"
        onCancel={onCancel}
        onSubmit={onSubmit}
        submitLabel="saveThought"
      />
    );
    const textarea = screen.getByRole("textbox");
    fireEvent.keyDown(textarea, { key: "Escape" });
    expect(onCancel).toHaveBeenCalledOnce();
    fireEvent.change(textarea, { target: { value: "edited" } });
    fireEvent.keyDown(textarea, { key: "Escape" });
    fireEvent.click(screen.getByRole("button", { name: "saveThought" }));
    expect(onCancel).toHaveBeenCalledOnce();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("shows the character counter only after its threshold", () => {
    render(<SparkComposer onSubmit={vi.fn()} submitLabel="saveThought" />);
    const textarea = screen.getByRole("textbox");

    expect(screen.queryByText(COUNTER_TEXT)).toBeNull();
    fireEvent.change(textarea, { target: { value: "x".repeat(225) } });
    expect(screen.getByText(COUNTER_TEXT).textContent).toBe(
      "sparkCharsLeft:55"
    );
  });
});
