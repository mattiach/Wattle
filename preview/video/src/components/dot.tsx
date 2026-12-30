import { interpolate, useCurrentFrame } from "remotion";
import { clamp, easeIn, easeInOut, YELLOW } from "../theme";
import type { Point } from "./spread";

interface Props {
  /** Pixels it jumps, on its way. Without a jump it falls. */
  readonly arc?: number;
  readonly from: Point;
  readonly lands: number;
  readonly radius: number;
  readonly starts: number;
  readonly to: Point;
}

/** The yellow full stop of the wordmark, on its way to the end of a sentence. */
export const Dot = ({ arc = 0, from, lands, radius, starts, to }: Props) => {
  const frame = useCurrentFrame();
  if (frame < starts) {
    return null;
  }
  const share = interpolate(frame, [starts, lands], [0, 1], clamp);
  const across = easeInOut(share);
  const down = arc > 0 ? across : easeIn(share);
  // Flat as it hits, then two smaller and smaller wobbles.
  const since = Math.max(0, frame - lands);
  const squash =
    frame < lands ? 0 : 0.42 * Math.exp(-since / 5) * Math.cos(since / 2.2);

  return (
    <div
      style={{
        backgroundColor: YELLOW,
        borderRadius: "50%",
        height: radius * 2,
        left: from.x + (to.x - from.x) * across - radius,
        position: "absolute",
        scale: `${1 + squash} ${1 - squash}`,
        top:
          from.y +
          (to.y - from.y) * down -
          4 * arc * share * (1 - share) -
          radius,
        transformOrigin: "50% 100%",
        width: radius * 2,
      }}
    />
  );
};
