import { AbsoluteFill } from "remotion";
import type { Tones } from "../theme";
import { useFilmTime } from "../timeline";

const glow = (x: number, y: number, size: number, colour: string) =>
  `radial-gradient(${size}% ${size * 1.4}% at ${x}% ${y}%, ${colour}, transparent 70%)`;

/** A pastel with light moving over it, slowly, and never cut by a cut. */
export const Wash = ({ tones }: { readonly tones: Tones }) => {
  const time = useFilmTime();
  return (
    <AbsoluteFill
      style={{
        background: [
          glow(
            24 + 14 * Math.sin(time * 0.42),
            22 + 12 * Math.cos(time * 0.36),
            44,
            "oklch(1 0 0 / 0.5)"
          ),
          glow(
            80 + 12 * Math.cos(time * 0.34),
            84 + 12 * Math.sin(time * 0.46),
            46,
            tones.glow
          ),
          tones.paint,
        ].join(", "),
      }}
    />
  );
};
