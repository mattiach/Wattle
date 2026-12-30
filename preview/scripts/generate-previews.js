// @ts-check
// biome-ignore-all lint/performance/noAwaitInLoops: one page at a time, so each settles undisturbed.
/**
 * Prints the Microsoft Store pictures.
 *
 *   pnpm generate:previews             all of them
 *   pnpm generate:previews 03 05       only those whose name starts so
 *
 *   preview/src/<name>.html -> preview/renders/<name>.png  3840x2160
 *
 * The pages are served by Vite, because they wear the application's stylesheet
 * and read its themes and languages. The application on them comes from
 * `preview/screenshots/`: run `pnpm generate:screenshots` first.
 */
import { mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

import { launchBrowser } from "./lib/browser.js";
import { startServer } from "./lib/server.js";

const SOURCE = resolve("preview", "src");
const OUTPUT = resolve("preview", "renders");
/** Laid out at 1920 and printed at twice that: the largest the Store takes. */
const SIZE = { height: 1080, scale: 2, width: 1920 };

/** What a Store listing takes for desktop. */
const STORE_LIMIT = 10;

/** The pictures are numbered; `logo.html` beside them is not one. */
const PICTURE = /^\d{2}-.+\.html$/u;

const pictures = readdirSync(SOURCE).filter((file) => PICTURE.test(file));
if (pictures.length > STORE_LIMIT) {
  throw new Error(
    `The Store takes ${STORE_LIMIT} screenshots, and there are ${pictures.length}`
  );
}

const wanted = process.argv.slice(2);
const chosen = pictures.filter(
  (file) =>
    wanted.length === 0 || wanted.some((prefix) => file.startsWith(prefix))
);

mkdirSync(OUTPUT, { recursive: true });
const server = await startServer();
const browser = await launchBrowser();

try {
  for (const picture of chosen) {
    const page = await browser.open(
      `${server.url}/preview/src/${picture}`,
      SIZE
    );
    await page.waitFor(`document.documentElement.dataset.ready === "true"`);
    const name = picture.replace(".html", ".png");
    writeFileSync(join(OUTPUT, name), await page.screenshot());
    process.stdout.write(`${name}\n`);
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
