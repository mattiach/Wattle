import type { CSSProperties, ReactNode } from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { clamp, snap } from "../theme";
import { Plates } from "./plates";

interface Props {
  readonly children: ReactNode;
  readonly delay?: number;
  /** Frames it keeps turning for: the length of its scene. */
  readonly duration: number;
  /** Colour of its edge, where that is not the white of paper. */
  readonly edge?: string;
  /** Of its corners. Without one it has no thickness. */
  readonly radius?: number;
  readonly style?: CSSProperties;
  /** Degrees it turns through while it is looked at, left to right. */
  readonly turn?: readonly [from: number, to: number];
}

const ENTER_FRAMES = 40;
const FADE_FRAMES = 5;

/** An object that swings up from below in depth, and goes on turning slowly. */
export const Tilt = ({
  children,
  delay = 10,
  duration,
  edge,
  radius,
  style,
  turn = [-9, 7],
}: Props) => {
  const frame = useCurrentFrame();
  const away =
    1 -
    interpolate(frame, [delay, delay + ENTER_FRAMES], [0, 1], {
      ...clamp,
      easing: snap,
    });
  const lean = interpolate(frame, [0, duration], [9, 4], clamp);
  const yaw = interpolate(frame, [0, duration], [...turn], clamp);
  const size = interpolate(frame, [0, duration], [0.985, 1.02], clamp);

  return (
    <div
      style={{
        opacity: interpolate(
          frame,
          [delay, delay + FADE_FRAMES],
          [0, 1],
          clamp
        ),
        position: "absolute",
        transform: [
          "perspective(2400px)",
          `translateY(${away * 620}px)`,
          `rotateX(${lean + away * 42}deg)`,
          `rotateY(${yaw + away * turn[0] * 3}deg)`,
          `scale(${size - away * 0.14})`,
        ].join(" "),
        transformStyle: "preserve-3d",
        ...style,
      }}
    >
      {radius === undefined ? null : <Plates colour={edge} radius={radius} />}
      {children}
    </div>
  );
};
