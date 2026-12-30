// @ts-check
/**
 * What the pictures know about Wattle, asked of Wattle itself.
 *
 * How many themes there are, what they are called and how many languages it
 * speaks: all of it is read from the application's own sources, so a picture
 * cannot go on advertising a number that has changed.
 *
 * Served by Vite - see `../scripts/generate-previews.js`.
 */
import en from "/src/languages/en/en.json";
import { LANGUAGES } from "/src/languages/languages";
import { PALETTES } from "/src/theme/palettes";

const NUMBER_WORDS = [
  "Zero",
  "One",
  "Two",
  "Three",
  "Four",
  "Five",
  "Six",
  "Seven",
  "Eight",
  "Nine",
  "Ten",
  "Eleven",
  "Twelve",
];

/** @type {Record<string, string>} */
const paletteNames = en.paletteName;

/** @type {Record<string, string | number>} */
const facts = {
  languages: Object.keys(LANGUAGES).length,
  themeNames: `${new Intl.ListFormat("en-GB").format(
    PALETTES.map((palette) => paletteNames[palette] ?? palette)
  )}.`,
  themes: NUMBER_WORDS[PALETTES.length] ?? PALETTES.length,
};

for (const node of document.querySelectorAll("[data-fact]")) {
  node.textContent = String(
    facts[/** @type {HTMLElement} */ (node).dataset.fact ?? ""]
  );
}

await document.fonts.ready;
await Promise.all([...document.images].map((image) => image.decode()));
document.documentElement.dataset.ready = "true";
