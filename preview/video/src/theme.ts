import { loadFont } from "@remotion/fonts";
import type { CSSProperties } from "react";
import { Easing, staticFile } from "remotion";

interface Pastel {
  readonly hue: number;
  readonly light?: number;
  readonly tint?: number;
}

/**
 * One pastel, lit from above, and the ink that goes on it. The same recipe and
 * the same hues as the Store pictures: `preview/src/pictures.css`.
 */
export const pastel = ({ hue, light = 0.94, tint = 0.045 }: Pastel) => ({
  glow: `oklch(${light - 0.03} ${tint * 1.8} ${hue} / 0.75)`,
  ink: `oklch(0.27 0.05 ${hue})`,
  paint: `linear-gradient(oklch(${light + 0.02} ${tint * 0.8} ${hue}), oklch(${light - 0.015} ${tint * 1.2} ${hue}))`,
  /** Runs ahead of the pastel when it spreads. */
  rim: `oklch(${light - 0.035} ${tint * 1.75} ${hue})`,
  quiet: `oklch(0.38 0.055 ${hue})`,
  shade: (alpha: number) => `oklch(0.42 0.09 ${hue} / ${alpha})`,
});

export type Tones = ReturnType<typeof pastel>;

export const grounds = {
  lilac: pastel({ hue: 305 }),
  mimosa: pastel({ hue: 97, light: 0.955, tint: 0.07 }),
  mint: pastel({ hue: 150 }),
  orchid: pastel({ hue: 330 }),
  peach: pastel({ hue: 42 }),
  rose: pastel({ hue: 15 }),
  seafoam: pastel({ hue: 190 }),
  sky: pastel({ hue: 235 }),
} as const;

export type Ground = keyof typeof grounds;

/** `--primary` in Wattle's own theme, and the full stop of its wordmark. */
export const YELLOW = "oklch(0.86 0.172 92)";

/** `--card` in Wattle's own theme: the white its captures are cut out of. */
export const PAPER = "oklch(0.995 0.004 120)";

/** Paper on the pastel: a hairline, a close shadow and a wide one. */
export const paper = (ground: Ground): CSSProperties => {
  const { shade } = grounds[ground];
  return {
    backgroundColor: PAPER,
    borderRadius: 24,
    boxShadow: `0 0 0 1px ${shade(0.07)}, 0 3px 8px ${shade(0.08)}, 0 36px 80px -20px ${shade(0.32)}`,
    boxSizing: "border-box",
    overflow: "hidden",
  };
};

// Serif is what *you* wrote; sans is the app talking. Same rule as the app.
export const fonts = {
  sans: "Commissioner, 'Segoe UI', sans-serif",
  serif: "Literata, Georgia, serif",
} as const;

loadFont({
  family: "Commissioner",
  url: staticFile("fonts/commissioner-latin-wght-normal.woff2"),
  weight: "100 900",
});
loadFont({
  family: "Literata",
  url: staticFile("fonts/literata-latin-wght-normal.woff2"),
  weight: "200 900",
});

// Fast out, long settle. `pop` is the only one that overshoots, for what lands.
export const ease = Easing.bezier(0.16, 1, 0.3, 1);
export const easeIn = Easing.bezier(0.7, 0, 0.84, 0);
export const pop = Easing.bezier(0.34, 1.45, 0.64, 1);
export const snap = Easing.bezier(0.2, 0.9, 0.1, 1);
export const easeInOut = Easing.bezier(0.65, 0, 0.35, 1);

export const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;
