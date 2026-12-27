import { useEffect, useRef } from "react";
import { useLocation } from "react-router";

/**
 * Puts the keyboard back on the page after a link has taken itself away.
 *
 * Following a link inside a page unmounts the link, and focus falls back to the
 * document: the next Tab starts from the top and a screen reader says nothing
 * at all. When that has happened, and only then, the new screen's `main` takes
 * it. A destination in the navigation bar is still there after it is used, so
 * it keeps the focus it has, and so does an editor that has claimed the caret.
 */
export const useRouteFocus = (): void => {
  const { pathname } = useLocation();
  const previousPath = useRef(pathname);

  useEffect(() => {
    if (previousPath.current === pathname) {
      return;
    }
    previousPath.current = pathname;
    const frame = requestAnimationFrame(() => {
      if (document.activeElement !== document.body) {
        return;
      }
      const main = document.querySelector("main");
      main?.setAttribute("tabindex", "-1");
      main?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [pathname]);
};
