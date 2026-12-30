// @ts-check
/**
 * Every capture there is: the screen, how it is dressed, and what is done to it
 * before the picture is taken.
 *
 * Those under `store/` are for the pictures in `../src/`, and the film in
 * `../video/` moves them. Those under `film/` are what it needs besides.
 */
/**
 * @typedef {import("../scripts/lib/browser.js").Page} Page
 *
 * @typedef {object} Shot
 * @property {string} name the file, without its extension
 * @property {string} path the route
 * @property {Record<string, unknown>} [settings] what differs from the defaults
 * @property {string[]} [clip] the elements to keep, when not the whole window
 * @property {string} [hide] what stands in front of them, or behind
 * @property {boolean} [bare] whether the page behind them is left out
 * @property {boolean} [arrived] whether the home screen announces a letter
 * @property {boolean} [draft] whether a letter is already being written
 * @property {[width: number, height: number]} [size] in CSS pixels
 * @property {number} [scale] device pixels per CSS pixel
 * @property {(page: Page) => Promise<void>} [prepare]
 */

const PALETTES = [
  "wattle",
  "candy",
  "clay",
  "crimson",
  "forest",
  "olive",
  "sage",
  "umber",
];

const ENTRY_TITLE = "[data-tour-step-id='entry-title']";
const MEMORY = ".bg-memory-surface";
const SUGGESTION = ".shadow-float:has(p[role='status'])";

const ASSISTED = {
  aiEnabled: true,
  aiModel: "qwen3.5:4b",
  entryLock: false,
};

/** Selects the first paragraph and asks for it to be put better. */
const askForRewrite = async (/** @type {Page} */ page) => {
  await page.click(".ProseMirror > p");
  await page.evaluate(`(() => {
    const range = document.createRange();
    range.selectNodeContents(document.querySelector(".ProseMirror > p"));
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
  })()`);
  await page.click("[aria-label='Rewrite with AI assistant']");
  await page.click(".w-64 button");
  await page.waitFor(`document.body.innerText.includes("Insert below")`);
};

/** Seven whole rows, with the chosen one in the middle of them. */
const SEVEN_ROWS = `
  list.style.maxHeight = row.offsetHeight * 7 + 8 + "px";
  list.scrollTop = row.offsetTop - row.offsetHeight * 3 - 4;
`;

/** Opens the list of languages, then fits it. */
const openLanguages =
  (/** @type {string} */ fit) => async (/** @type {Page} */ page) => {
    await page.click("[data-slot='select-trigger']:has(img)");
    await page.waitFor(`document.querySelector("[data-slot='select-item']")`);
    await page.evaluate(`(() => {
      const list = document.querySelector("[data-slot='select-content']");
      const row = list.querySelector("[data-slot='select-item'][data-selected]");
      ${fit}
    })()`);
  };

/** Keeps a thought in the box, without sending it. */
const writeSpark = async (/** @type {Page} */ page) => {
  await page.click("main textarea");
  await page.type("I like who I am on trains.");
};

/** @type {Shot[]} */
export const SHOTS = [
  // ── The film ──────────────────────────────────────────────────────────
  // Only what moves in a way the pictures below cannot give it. The rest of
  // its scenes are made of those.
  {
    // Without its two memories, which the film lifts off it.
    hide: MEMORY,
    name: "film/home",
    path: "/app",
    scale: 3,
    settings: { navigation: "header" },
    size: [940, 900],
  },
  ...[1, 2].map((place) => ({
    bare: true,
    clip: [`li:nth-child(${place}) ${MEMORY}`],
    name: `film/memories/${place}`,
    path: "/app",
    scale: 5,
    settings: { navigation: "header" },
    size: /** @type {[number, number]} */ ([940, 900]),
  })),
  {
    // The line is left empty: the film types on it.
    bare: true,
    clip: ["main [data-slot='card']"],
    hide: "main textarea",
    name: "film/spark",
    path: "/app/sparks",
    prepare: writeSpark,
    scale: 6,
    size: [520, 800],
  },
  {
    // All of the list, for the film to scroll.
    bare: true,
    clip: ["[data-slot='select-content']"],
    hide: "#root, #root *",
    name: "film/languages",
    path: "/app/settings",
    prepare: openLanguages(`list.style.maxHeight = "none"`),
    scale: 4,
    settings: { language: "it" },
    size: [1120, 3200],
  },
  {
    // The same lines as `store/passage`, before they are selected.
    bare: true,
    clip: [".ProseMirror > p"],
    name: "film/passage",
    path: "/app/entries/1",
    prepare: (page) => page.evaluate("document.activeElement.blur()"),
    scale: 5,
    settings: ASSISTED,
    size: [620, 900],
  },
  {
    // The page of `store/page`, with the last of its boxes ticked.
    bare: true,
    clip: [ENTRY_TITLE, ".ProseMirror"],
    name: "film/page-ticked",
    path: "/app/entries/1",
    prepare: async (page) => {
      await page.click(".ProseMirror li:last-child input");
      await page.evaluate("document.activeElement.blur()");
    },
    scale: 5,
    settings: { entryLock: false },
    size: [560, 900],
  },
  {
    // The passage once the suggestion has been accepted.
    bare: true,
    clip: [".ProseMirror > p"],
    name: "film/replaced",
    path: "/app/entries/1",
    prepare: async (page) => {
      await askForRewrite(page);
      await page.clickText("button", "Replace");
      await page.evaluate("document.activeElement.blur()");
    },
    scale: 5,
    settings: ASSISTED,
    size: [620, 900],
  },
  // Three days out of the list on the home screen.
  ...[
    ["slow", 2],
    ["loud", 3],
    ["between", 1],
  ].map(([name, id]) => ({
    bare: true,
    clip: [`main li a[href$='/entries/${id}']`],
    name: `film/days/${name}`,
    path: "/app",
    scale: 5,
    settings: { navigation: "header" },
    size: /** @type {[number, number]} */ ([560, 1500]),
  })),
  // Every theme, and apart from it the memory the film lifts off the window.
  ...PALETTES.flatMap((palette) =>
    ["light", "dark"].flatMap((theme) => {
      const look = {
        path: "/app",
        settings: { navigation: "bottom", palette, theme },
        size: /** @type {[number, number]} */ ([520, 900]),
      };
      return [
        {
          ...look,
          hide: `li:first-child ${MEMORY}`,
          name: `film/themes/${palette}-${theme}`,
          scale: 3,
        },
        {
          ...look,
          bare: true,
          clip: [`li:first-child ${MEMORY}`],
          name: `film/themes/${palette}-${theme}-memory`,
          scale: 4,
        },
      ];
    })
  ),

  // ── The Store pictures ────────────────────────────────────────────────
  // One object each, lifted out of its screen. All in Wattle's own theme, so
  // the set reads as one application; only `store/themes` changes clothes.
  //
  // The windows are small on purpose. A listing is looked at a few hundred
  // pixels wide, and the narrower the window, the larger its words end up.
  {
    name: "store/home",
    path: "/app",
    scale: 4,
    settings: { navigation: "header" },
    size: [940, 546],
  },
  {
    bare: true,
    clip: [ENTRY_TITLE, ".ProseMirror"],
    name: "store/page",
    path: "/app/entries/1",
    prepare: (page) => page.evaluate("document.activeElement.blur()"),
    scale: 5,
    settings: { entryLock: false },
    size: [560, 900],
  },
  {
    bare: true,
    clip: ["main h1", ".ProseMirror"],
    hide: "main button, main a",
    name: "store/letter",
    path: "/app/letters/41",
    scale: 5,
    size: [560, 900],
  },
  {
    bare: true,
    clip: ["main [data-slot='card']"],
    name: "store/spark",
    path: "/app/sparks",
    prepare: writeSpark,
    scale: 6,
    size: [520, 800],
  },
  {
    bare: true,
    clip: [SUGGESTION],
    hide: ".ProseMirror, main > *:not(:has(.ProseMirror))",
    name: "store/suggestion",
    path: "/app/entries/1",
    prepare: askForRewrite,
    scale: 5,
    settings: ASSISTED,
  },
  {
    bare: true,
    clip: [".ProseMirror > p"],
    hide: SUGGESTION,
    name: "store/passage",
    path: "/app/entries/1",
    prepare: askForRewrite,
    scale: 5,
    settings: ASSISTED,
    size: [620, 900],
  },
  {
    bare: true,
    clip: ["[data-slot='select-content']"],
    hide: "#root, #root *",
    name: "store/languages",
    path: "/app/settings",
    prepare: openLanguages(SEVEN_ROWS),
    scale: 8,
    settings: { language: "it" },
  },
  // Three of the eight, chosen to be as unlike each other as they come. The
  // window is taller than what is shown, so the navigation stays below it.
  ...[
    ["candy", "light"],
    ["forest", "dark"],
    ["clay", "light"],
  ].map(([palette, theme]) => ({
    name: `store/themes/${palette}`,
    path: "/app",
    scale: 4,
    settings: { navigation: "bottom", palette, theme },
    size: /** @type {[number, number]} */ ([520, 900]),
  })),
];
