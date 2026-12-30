import { vi } from "vitest";

import { initializeI18n } from "../src/languages/i18n";

// jsdom lays nothing out, so it has no sizes to watch. A test that cares about
// one replaces this with its own.
globalThis.ResizeObserver ??= class {
  disconnect = vi.fn();
  observe = vi.fn();
  unobserve = vi.fn();
};

await initializeI18n("en");
