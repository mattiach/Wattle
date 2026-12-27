import { useEffect } from "react";

const APP_NAME = "Wattle";

/**
 * Names the document after the screen it is showing.
 *
 * Nobody sees it - the window's own title belongs to Tauri - but it is the
 * first thing a screen reader says about a page, and one that said "Wattle" on
 * every route said nothing about where the reader had landed.
 *
 * `undefined` leaves the name alone, for a screen whose title is not text.
 */
export const usePageTitle = (title: string | undefined): void => {
  useEffect(() => {
    if (title !== undefined) {
      document.title = title ? `${title} - ${APP_NAME}` : APP_NAME;
    }
  }, [title]);
};
