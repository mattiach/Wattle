import { useEffect, useState } from "react";

import { useAppSelector } from "@/redux/hooks";

/** The default palette's corner, for a document that cannot be measured. */
const FALLBACK_RADIUS_PX = 10;
/** The bar's own padding, which is what separates its corner from the pill's. */
const BAR_PADDING_PX = 4;

const readRadius = (): number => {
  const root = getComputedStyle(document.documentElement);
  const rem = Number.parseFloat(root.getPropertyValue("--radius"));
  const rootSize = Number.parseFloat(root.fontSize);
  const radius = rem * rootSize;
  return Number.isNaN(radius) ? FALLBACK_RADIUS_PX : radius;
};

/**
 * The floating bar's two corners, in pixels, from the palette in force.
 *
 * Pixels because Motion can only keep a corner true while it scales a box if
 * the radius is a number it can divide - a `var()` it has to leave alone, and
 * the pill arrives squashed. Measured rather than listed, so a palette with
 * square corners gets a square bar without anything here knowing its name.
 *
 * Read a frame after the palette changes: the attribute that carries it is
 * written by a provider above this, whose effect runs after this one's.
 */
export const useNavRadius = () => {
  const palette = useAppSelector((state) => state.settings.palette);
  const [radius, setRadius] = useState(readRadius);

  // biome-ignore lint/correctness/useExhaustiveDependencies: the palette is not read here, it is what makes the measurement stale
  useEffect(() => {
    const frame = requestAnimationFrame(() => setRadius(readRadius()));
    return () => cancelAnimationFrame(frame);
  }, [palette]);

  return { bar: radius + BAR_PADDING_PX, pill: radius };
};
