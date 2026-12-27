/**
 * Holds every palette to the contrast `globals.css` promises for it.
 *
 * The promise is written in a comment, and a colour nudged by eye breaks it
 * without breaking anything else: the page still renders, only somebody can no
 * longer read it. So the stylesheets themselves are read and measured here.
 */
import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { DEFAULT_PALETTE, PALETTES } from "../../src/theme/palettes";

type Tokens = Record<string, string>;
type Mode = "light" | "dark";

const BODY_TEXT = 4.5;
const INK = 7;
const MARK = 3;

/** Every ground text is ever set on, the hover fill included. */
const SURFACES = [
  "background",
  "card",
  "popover",
  "muted",
  "secondary",
  "accent",
];

const DECLARATION = /--(?<name>[\w-]+):\s*(?<value>[^;]+);/gu;
const OKLCH =
  /^oklch\((?<lightness>[\d.]+) (?<chroma>[\d.]+) (?<hue>[\d.]+)\)$/u;

const read = (path: string) => readFileSync(path, "utf8");
const globals = read("src/styles/globals.css");

/** The declarations of the first block that opens at `selector`. */
const tokensAt = (css: string, selector: string): Tokens => {
  const start = css.indexOf(selector);
  if (start === -1) {
    throw new Error(`No block opens with ${selector}`);
  }
  const block = css.slice(css.indexOf("{", start), css.indexOf("}", start));
  return Object.fromEntries(
    [...block.matchAll(DECLARATION)].map(({ groups }) => [
      groups?.name,
      groups?.value,
    ])
  );
};

const DEFAULT_BLOCKS: Record<Mode, string> = {
  dark: ".dark {\n  --background",
  light: ":root {\n  --background",
};

const previewSelector = (id: string, mode: Mode) =>
  mode === "light"
    ? `[data-wattle-palette="${id}"],`
    : `:root[data-wattle-palette="${id}"].dark`;

const paletteTokens = (id: string, mode: Mode): Tokens =>
  id === DEFAULT_PALETTE
    ? tokensAt(globals, DEFAULT_BLOCKS[mode])
    : tokensAt(read(`src/styles/themes/${id}.css`), previewSelector(id, mode));

/** Relative luminance, from the numbers in the stylesheet. */
const luminance = (color: string, darkestText = 1): number => {
  const parts = OKLCH.exec(color)?.groups;
  if (!parts) {
    throw new Error(`Not a plain oklch colour: ${color}`);
  }
  const lightness = Math.min(Number(parts.lightness), darkestText);
  const chroma = Number(parts.chroma);
  const hue = (Number(parts.hue) * Math.PI) / 180;
  const a = chroma * Math.cos(hue);
  const b = chroma * Math.sin(hue);
  const l = (lightness + 0.396_337_777_4 * a + 0.215_803_757_3 * b) ** 3;
  const m = (lightness - 0.105_561_345_8 * a - 0.063_854_172_8 * b) ** 3;
  const s = (lightness - 0.089_484_177_5 * a - 1.291_485_548 * b) ** 3;
  const inGamut = (channel: number) => Math.min(1, Math.max(0, channel));
  return (
    0.2126 *
      inGamut(4.076_741_662_1 * l - 3.307_711_591_3 * m + 0.230_969_929_2 * s) +
    0.7152 *
      inGamut(
        -1.268_438_004_6 * l + 2.609_757_401_1 * m - 0.341_319_396_5 * s
      ) +
    0.0722 *
      inGamut(-0.004_196_086_3 * l - 0.703_418_614_7 * m + 1.707_614_701 * s)
  );
};

const contrast = (one: number, other: number) =>
  (Math.max(one, other) + 0.05) / (Math.min(one, other) + 0.05);

const cases = PALETTES.flatMap((id) =>
  (["light", "dark"] as const).map((mode) => ({ id, mode }))
);

describe("palette contrast", () => {
  it.each(cases)("keeps $id readable in $mode", ({ id, mode }) => {
    const tokens = paletteTokens(id, mode);
    // By day the accents are darkened before they are used as text, by the
    // `min(l, …)` in `globals.css`; by night they are used as they are.
    const isDay = mode === "light";
    const text: [name: string, value: number, floor: number][] = [
      ["foreground", luminance(tokens.foreground), INK],
      ["muted-foreground", luminance(tokens["muted-foreground"]), BODY_TEXT],
      ["destructive", luminance(tokens.destructive), BODY_TEXT],
      [
        "wattle-ink",
        luminance(tokens.wattle, isDay ? 0.47 : undefined),
        BODY_TEXT,
      ],
      [
        "assist-ink",
        luminance(tokens.assist, isDay ? 0.5 : undefined),
        BODY_TEXT,
      ],
    ];

    const failures = text.flatMap(([name, value, floor]) =>
      SURFACES.filter(
        (surface) => contrast(value, luminance(tokens[surface])) < floor
      ).map((surface) => `${name} on ${surface}`)
    );
    const background = luminance(tokens.background);
    if (contrast(luminance(tokens.wattle), background) < MARK) {
      failures.push("wattle on background");
    }
    if (contrast(luminance(tokens.ring), background) < MARK) {
      failures.push("ring on background");
    }
    if (
      contrast(
        luminance(tokens["primary-foreground"]),
        luminance(tokens.primary)
      ) < BODY_TEXT
    ) {
      failures.push("primary-foreground on primary");
    }

    expect(failures).toEqual([]);
  });

  it("darkens accents used as text exactly as far as the measurement assumes", () => {
    expect(globals).toContain(
      "--wattle-ink: oklch(from var(--wattle) min(l, 0.47) c h);"
    );
    expect(globals).toContain(
      "--assist-ink: oklch(from var(--assist) min(l, 0.5) c h);"
    );
  });

  it.each(["light", "dark"] as const)(
    "declares the same tokens in every imported palette in %s",
    (mode) => {
      const [first, ...others] = PALETTES.filter(
        (id) => id !== DEFAULT_PALETTE
      ).map((id) => Object.keys(paletteTokens(id, mode)).sort());

      for (const names of others) {
        expect(names).toEqual(first);
      }
    }
  );

  it.each(["light", "dark"] as const)(
    "previews the default palette in the colours it is worn in, in %s",
    (mode) => {
      expect(tokensAt(globals, DEFAULT_BLOCKS[mode])).toMatchObject(
        tokensAt(globals, previewSelector(DEFAULT_PALETTE, mode))
      );
    }
  );

  it("exports in the default palette's colours", () => {
    const sheet = read("src-tauri/assets/wattle-export.css");
    const { background, foreground, muted, wattle } = paletteTokens(
      DEFAULT_PALETTE,
      "light"
    );

    expect(tokensAt(sheet, ":root {\n  --background")).toMatchObject({
      background,
      foreground,
      muted,
      wattle,
    });
  });
});
