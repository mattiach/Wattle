// @ts-check
import { createServer } from "vite";

const PORT = 4179;
const TRAILING_SLASH = /\/$/u;

/**
 * Wattle's own Vite, on a port of its own.
 *
 * The captures need the application and the pictures need its stylesheet, its
 * fonts and its list of languages - all of which only exist once Vite has been
 * through them. A separate cache and port, so this can run beside `pnpm dev`.
 */
export const startServer = async () => {
  const server = await createServer({
    cacheDir: "node_modules/.vite-preview",
    logLevel: "error",
    server: {
      port: PORT,
      strictPort: true,
      watch: null,
      // `vite.config.ts` pins the page's socket to the port of `pnpm dev`.
      ws: { clientPort: PORT, host: "127.0.0.1", protocol: "ws" },
    },
  });
  await server.listen();
  const url = server.resolvedUrls?.local.at(0);
  if (!url) {
    throw new Error("Vite started without a local address");
  }
  return { close: () => server.close(), url: url.replace(TRAILING_SLASH, "") };
};
