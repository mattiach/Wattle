import { beforeAll, describe, expect, it, vi } from "vitest";
import { matchRoutes } from "react-router";

import type { RouteObject } from "react-router";

let app: RouteObject[];

beforeAll(async () => {
  vi.stubGlobal("__DEV_TOOLS__", false);
  ({ app } = await import("../../src/routing/app/routes"));
});

describe("application routes", () => {
  it("resolves static archive and composer paths ahead of dynamic detail routes", () => {
    expect(matchRoutes(app, "/app/sparks/all")?.at(-1)?.route.path).toBe(
      "/app/sparks/all"
    );
    expect(matchRoutes(app, "/app/letters/new")?.at(-1)?.route.path).toBe(
      "/app/letters/new"
    );
  });

  it("matches known detail routes and leaves unknown application paths unmatched", () => {
    expect(matchRoutes(app, "/app/entries/42")?.at(-1)?.route.path).toBe(
      "/app/entries/:id"
    );
    expect(matchRoutes(app, "/app/not-a-page")).toBeNull();
  });
});
