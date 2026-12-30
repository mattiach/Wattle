// @ts-check
// biome-ignore-all lint/performance/noAwaitInLoops: one page at a time, so each settles undisturbed.
/**
 * Photographs Wattle with an invented journal in it.
 *
 *   pnpm generate:screenshots             every capture
 *   pnpm generate:screenshots home themes only those whose name starts so
 *
 * The interface is the real one, run by Vite in headless Edge. Behind it is
 * `preview/capture/backend.js` instead of Rust, so no journal on this computer
 * is read. What is captured, and how, is `preview/capture/shots.js`.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";

import { installBackend } from "../capture/backend.js";
import * as journal from "../capture/journal.js";
import { SHOTS } from "../capture/shots.js";
import { launchBrowser } from "./lib/browser.js";
import { startServer } from "./lib/server.js";

const OUTPUT = resolve("preview", "screenshots");
const DEFAULT_SIZE = [1120, 780];
/** Long enough for every entrance to finish; nothing in Wattle moves for more. */
const SETTLE_MS = 1200;

const wanted = process.argv.slice(2);
const shots = SHOTS.filter(
  ({ name }) =>
    wanted.length === 0 || wanted.some((prefix) => name.startsWith(prefix))
);

const server = await startServer();
const browser = await launchBrowser();

try {
  for (const shot of shots) {
    const [width, height] = shot.size ?? DEFAULT_SIZE;
    const page = await browser.open(`${server.url}${shot.path}`, {
      height,
      scale: shot.scale ?? 2,
      script: `(${installBackend})(${JSON.stringify({ ...journal })}, ${JSON.stringify(shot)})`,
      width,
    });
    await page.waitFor(`document.querySelector("main")`);
    // The strip kept free for a scrollbar is an empty edge in a picture.
    await page.evaluate(
      `document.documentElement.style.scrollbarGutter = "auto"`
    );
    await sleep(SETTLE_MS);
    if (shot.bare) {
      await page.strip();
    }
    await shot.prepare?.(page);
    await page.evaluate("document.fonts.ready.then(() => true)");
    await sleep(SETTLE_MS);
    if (shot.hide) {
      await page.hide(shot.hide);
    }

    const file = join(OUTPUT, `${shot.name}.png`);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, await page.screenshot(shot.clip));
    process.stdout.write(`${shot.name}\n`);
    for (const error of page.errors) {
      process.stderr.write(`  ! ${error}\n`);
      process.exitCode = 1;
    }
    await page.close();
  }
} finally {
  await browser.close();
  await server.close();
}
