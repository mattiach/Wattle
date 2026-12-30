import type { ReactNode } from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import type { Tones } from "../theme";
import { clamp, easeInOut } from "../theme";

export interface Point {
  readonly x: number;
  readonly y: number;
}

interface Props {
  readonly at?: number;
  readonly children: ReactNode;
  /** Where it starts: what was just clicked, or just landed. */
  readonly from: Point;
  readonly tones: Tones;
}

export const SPREAD_FRAMES = 38;
const RIM_FRAMES = 6;
/** From one corner of the frame to the opposite one. */
const REACH = 2210;

/** A new colour, spreading over the last one from a single point. */
export const Spread = ({ at = 0, children, from, tones }: Props) => {
  const frame = useCurrentFrame() - at;
  if (frame < 0) {
    return null;
  }
  const circle = (start: number) => {
    const radius = interpolate(
      frame,
      [start, start + SPREAD_FRAMES - RIM_FRAMES],
      [0, REACH],
      { ...clamp, easing: easeInOut }
    );
    return radius < REACH
      ? `circle(${radius}px at ${from.x}px ${from.y}px)`
      : undefined;
  };

  return (
    <>
      {frame < SPREAD_FRAMES && (
        <AbsoluteFill style={{ background: tones.rim, clipPath: circle(0) }} />
      )}
      <AbsoluteFill style={{ clipPath: circle(RIM_FRAMES) }}>
        {children}
      </AbsoluteFill>
    </>
  );
};
