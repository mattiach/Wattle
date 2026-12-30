import { Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { clamp, easeInOut } from "../theme";
import { Dot } from "./dot";

const LOGO_RATIO = 770 / 272;
const WRITE_FRAMES = 24;
const FALL_FRAMES = 14;

/** The full stop, in heights of the wordmark: `wordmark.tsx` in the app. */
const STOP = { radius: 0.125, x: 3.04, y: 0.75 } as const;

/** How wide the two are together, in heights of the wordmark. */
const WIDTH = STOP.x + STOP.radius;

/** Where a wordmark this tall has its full stop, when centred in the frame. */
export const stopOf = (height: number, top: number) => ({
  x: (1920 - WIDTH * height) / 2 + STOP.x * height,
  y: top + STOP.y * height,
});

interface Props {
  readonly delay?: number;
  readonly height: number;
  /** Frame the full stop lands. */
  readonly lands: number;
  readonly top: number;
}

/**
 * The wordmark, written left to right, then its full stop.
 *
 * Multiplied, so that its white is the ground. That only works while nothing
 * between it and the ground is transformed.
 */
export const Logo = ({ delay = 0, height, lands, top }: Props) => {
  const frame = useCurrentFrame();
  const unwritten = interpolate(
    frame,
    [delay, delay + WRITE_FRAMES],
    [100, 0],
    { ...clamp, easing: easeInOut }
  );
  const stop = stopOf(height, top);

  return (
    <>
      <Img
        src={staticFile("logo.svg")}
        style={{
          clipPath: `inset(-10% ${unwritten}% -10% 0)`,
          height,
          left: (1920 - WIDTH * height) / 2,
          mixBlendMode: "multiply",
          position: "absolute",
          top,
          width: height * LOGO_RATIO,
        }}
      />
      <Dot
        from={{ x: stop.x, y: -80 }}
        lands={lands}
        radius={STOP.radius * height}
        starts={lands - FALL_FRAMES}
        to={stop}
      />
    </>
  );
};
