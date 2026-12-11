/**
 * Covers the editor autosave lifecycle that protects unfinished journal text:
 * edits debounce into one save, blur and app-close flush pending work, and
 * unmounting does not silently drop a dirty draft.
 */
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useAutosave } from "../../src/features/editor/hooks/use-autosave";

const { destroy, onCloseRequested } = vi.hoisted(() => ({
  destroy: vi.fn(),
  onCloseRequested: vi.fn(),
}));

vi.mock("@tauri-apps/api/window", () => ({
  getCurrentWindow: () => ({ destroy, onCloseRequested }),
}));

describe("editor autosave", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.clearAllMocks();
    onCloseRequested.mockResolvedValue(vi.fn());
    destroy.mockResolvedValue(undefined);
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it("debounces repeated edits and saves after the quiet period", async () => {
    const save = vi.fn().mockResolvedValue(undefined);
    const { result } = renderHook(() => useAutosave(save));

    act(() => result.current.scheduleSave());
    await act(async () => vi.advanceTimersByTimeAsync(1000));
    act(() => result.current.scheduleSave());
    await act(async () => vi.advanceTimersByTimeAsync(1499));
    expect(save).not.toHaveBeenCalled();

    await act(async () => vi.advanceTimersByTimeAsync(1));
    expect(save).toHaveBeenCalledTimes(1);
  });

  it("coalesces a burst of edits and uses the latest save callback", async () => {
    const firstSave = vi.fn().mockResolvedValue(undefined);
    const latestSave = vi.fn().mockResolvedValue(undefined);
    const { result, rerender } = renderHook(
      ({ save }: { save: () => Promise<unknown> }) => useAutosave(save),
      { initialProps: { save: firstSave } }
    );

    act(() => result.current.scheduleSave());
    await act(async () => vi.advanceTimersByTimeAsync(500));
    act(() => result.current.scheduleSave());
    rerender({ save: latestSave });
    await act(async () => vi.advanceTimersByTimeAsync(500));
    act(() => result.current.scheduleSave());
    await act(async () => vi.advanceTimersByTimeAsync(1499));
    expect(firstSave).not.toHaveBeenCalled();
    expect(latestSave).not.toHaveBeenCalled();

    await act(async () => vi.advanceTimersByTimeAsync(1));
    expect(firstSave).not.toHaveBeenCalled();
    expect(latestSave).toHaveBeenCalledOnce();
  });

  it("can retry a failed save after a later edit", async () => {
    const save = vi
      .fn<() => Promise<void>>()
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValueOnce(undefined);
    const { result } = renderHook(() => useAutosave(save));

    act(() => result.current.scheduleSave());
    await act(async () => vi.advanceTimersByTimeAsync(1500));
    expect(save).toHaveBeenCalledOnce();

    act(() => result.current.scheduleSave());
    await act(async () => vi.advanceTimersByTimeAsync(1500));
    expect(save).toHaveBeenCalledTimes(2);
  });

  it("flushes a pending save immediately and clears its timer", async () => {
    const save = vi.fn().mockResolvedValue(undefined);
    const { result } = renderHook(() => useAutosave(save));

    act(() => result.current.scheduleSave());
    await act(async () => result.current.flush());
    await act(async () => vi.advanceTimersByTimeAsync(1500));

    expect(save).toHaveBeenCalledTimes(1);
  });

  it("flushes dirty text when the window loses focus", () => {
    const save = vi.fn().mockResolvedValue(undefined);
    const { result } = renderHook(() => useAutosave(save));
    act(() => result.current.scheduleSave());

    act(() => window.dispatchEvent(new Event("blur")));

    expect(save).toHaveBeenCalledTimes(1);
  });

  it("saves before allowing the native window to close", async () => {
    const events: string[] = [];
    const save = vi.fn(() => {
      events.push("save");
      return Promise.resolve();
    });
    destroy.mockImplementation(() => {
      events.push("destroy");
      return Promise.resolve();
    });
    const { result } = renderHook(() => useAutosave(save));
    act(() => result.current.scheduleSave());
    const handler = onCloseRequested.mock.calls[0]?.[0] as (event: {
      preventDefault: () => void;
    }) => Promise<void>;
    const preventDefault = vi.fn();

    await act(async () => handler({ preventDefault }));

    expect(onCloseRequested).toHaveBeenCalledOnce();
    expect(preventDefault).toHaveBeenCalledOnce();
    expect(events).toEqual(["save", "destroy"]);
  });

  it("flushes dirty text when the editor unmounts", () => {
    const save = vi.fn().mockResolvedValue(undefined);
    const { result, unmount } = renderHook(() => useAutosave(save));
    act(() => result.current.scheduleSave());

    unmount();

    expect(save).toHaveBeenCalledTimes(1);
  });
});
