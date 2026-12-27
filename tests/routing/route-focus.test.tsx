/**
 * Covers where the keyboard is after a navigation. A link that unmounts takes
 * the focus with it, and a reader who cannot see the page is then nowhere.
 */
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { Link, MemoryRouter, Route, Routes } from "react-router";
import { afterEach, describe, expect, it } from "vitest";

import { useRouteFocus } from "../../src/routing/hooks/use-route-focus";

afterEach(cleanup);

const Shell = () => {
  useRouteFocus();
  return (
    <>
      <nav>
        <Link to="/there">nav link</Link>
      </nav>
      <Routes>
        <Route
          element={
            <main>
              <Link to="/there">page link</Link>
            </main>
          }
          path="/"
        />
        <Route element={<main>arrived</main>} path="/there" />
      </Routes>
    </>
  );
};

const follow = (name: string) => {
  const link = screen.getByRole("link", { name });
  link.focus();
  fireEvent.click(link);
};

/** Long enough for the frame the hook waits for to have come and gone. */
const nextFrames = () =>
  new Promise((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(resolve));
  });

describe("focus after navigation", () => {
  it("moves to the new screen when the followed link is gone", async () => {
    render(
      <MemoryRouter>
        <Shell />
      </MemoryRouter>
    );
    follow("page link");

    await waitFor(() =>
      expect(document.activeElement).toBe(screen.getByText("arrived"))
    );
  });

  it("stays on a navigation link that is still there", async () => {
    render(
      <MemoryRouter>
        <Shell />
      </MemoryRouter>
    );
    follow("nav link");
    await nextFrames();

    expect(screen.getByText("arrived")).toBeTruthy();
    expect(document.activeElement).toBe(
      screen.getByRole("link", { name: "nav link" })
    );
  });

  it("takes nothing on the first screen", async () => {
    render(
      <MemoryRouter>
        <Shell />
      </MemoryRouter>
    );
    await nextFrames();

    expect(document.activeElement).toBe(document.body);
  });
});
