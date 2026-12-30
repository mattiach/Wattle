// @ts-check
/**
 * Hands the film everything it borrows from the application: the captures, the
 * typefaces, the wordmark, and the lists of themes and languages.
 *
 * Runs by itself before `pnpm dev` and `pnpm render` in `preview/video/`. What
 * it writes is ignored by git, so there is one copy of each thing to keep right.
 */
import {
  cpSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { basename, join } from "node:path";

import { createServer } from "vite";

// The film is started from its own folder; Vite and the paths below want ours.
process.chdir(join(import.meta.dirname, "..", ".."));

const PUBLIC = join("preview", "video", "public");
const GENERATED = join("preview", "video", "src", "generated");
const FONTS = join("node_modules", "@fontsource-variable");

const FONT_FILES = [
  "commissioner/files/commissioner-latin-wght-normal.woff2",
  "literata/files/literata-latin-wght-normal.woff2",
];

for (const folder of ["screenshots", "fonts"]) {
  rmSync(join(PUBLIC, folder), { force: true, recursive: true });
  mkdirSync(join(PUBLIC, folder), { recursive: true });
}
mkdirSync(GENERATED, { recursive: true });

cpSync(join("preview", "screenshots"), join(PUBLIC, "screenshots"), {
  recursive: true,
});
for (const file of FONT_FILES) {
  cpSync(join(FONTS, file), join(PUBLIC, "fonts", basename(file)));
}

// White counters multiply away to nothing on a coloured ground.
writeFileSync(
  join(PUBLIC, "logo.svg"),
  readFileSync("src/assets/logo/logo.svg", "utf8").replace("#e1e1e1", "#ffffff")
);

const ACCENT = /--primary:\s*oklch\(\S+ \S+ (?<hue>[\d.]+)\)/u;

/** The hue a theme is built around, off its own stylesheet. */
const hueOf = (/** @type {string} */ id) => {
  const file = id === "wattle" ? "globals.css" : `themes/${id}.css`;
  const css = readFileSync(join("src", "styles", file), "utf8");
  return Number(ACCENT.exec(css)?.groups?.hue);
};

const vite = await createServer({
  cacheDir: "node_modules/.vite-preview",
  logLevel: "error",
  server: { hmr: false, middlewareMode: true, watch: null, ws: false },
});
try {
  const { LANGUAGES } = await vite.ssrLoadModule("/src/languages/languages");
  const { PALETTES } = await vite.ssrLoadModule("/src/theme/palettes");
  const { default: en } = await vite.ssrLoadModule("/src/languages/en/en.json");

  const languages = Object.keys(LANGUAGES).map((code) => ({ code }));
  const themes = PALETTES.map((/** @type {string} */ id) => ({
    hue: hueOf(id),
    id,
    name: en.paletteName[id] ?? id,
  }));
  writeFileSync(
    join(GENERATED, "facts.json"),
    `${JSON.stringify({ languages, themes }, null, 2)}\n`
  );
} finally {
  await vite.close();
}
