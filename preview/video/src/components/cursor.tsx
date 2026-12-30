import { interpolate, useCurrentFrame } from "remotion";
import { clamp, easeInOut, YELLOW } from "../theme";
import type { Point } from "./spread";

interface Props {
  /** Frame it presses. */
  readonly click: number;
  readonly from: Point;
  /** How far above its window it moves: as far as what it presses. */
  readonly height?: number;
  /** Frame it goes away, if it does. */
  readonly leaves?: number;
  /** Frame it sets off. */
  readonly start: number;
  readonly to: Point;
}

const ARC_PX = 70;
const PRESS_FRAMES = 6;
const RIPPLE_FRAMES = 16;
const RIPPLE_PX = 130;

/** A pointer that arrives on a curve, the way a hand moves, and presses. */
export const Cursor = ({
  click,
  from,
  height = 0,
  leaves = Number.MAX_SAFE_INTEGER,
  start,
  to,
}: Props) => {
  const frame = useCurrentFrame();
  const travelled = interpolate(frame, [start, click - 4], [0, 1], {
    ...clamp,
    easing: easeInOut,
  });
  const ripple = interpolate(
    frame,
    [click, click + RIPPLE_FRAMES],
    [0, 1],
    clamp
  );
  const pressed = frame >= click && frame < click + PRESS_FRAMES;

  return (
    <div
      style={{
        left:
          from.x +
          (to.x - from.x) * travelled +
          Math.sin(travelled * Math.PI) * ARC_PX,
        opacity:
          interpolate(frame, [start, start + 6], [0, 1], clamp) *
          interpolate(frame, [leaves, leaves + 8], [1, 0], clamp),
        position: "absolute",
        top: from.y + (to.y - from.y) * travelled,
        transform: `translateZ(${height + 4}px)`,
      }}
    >
      {frame >= click && (
        <div
          style={{
            border: `6px solid ${YELLOW}`,
            borderRadius: "50%",
            boxSizing: "border-box",
            height: RIPPLE_PX,
            left: -RIPPLE_PX / 2,
            opacity: 1 - ripple,
            position: "absolute",
            scale: ripple,
            top: -RIPPLE_PX / 2,
            width: RIPPLE_PX,
          }}
        />
      )}
      <svg
        aria-hidden="true"
        height="68"
        style={{
          filter: "drop-shadow(0 8px 12px oklch(0.2 0.02 155 / 0.3))",
          left: -10,
          position: "absolute",
          scale: pressed ? 0.8 : 1,
          top: -7,
          transformOrigin: "10px 7px",
        }}
        viewBox="0 0 24 24"
        width="68"
      >
        <path
          d="M4 2.5 L4 19 L8.6 14.9 L11.6 21.4 L14.6 20 L11.7 13.6 L18 13.3 Z"
          fill="oklch(0.24 0.03 155)"
          stroke="white"
          strokeLinejoin="round"
          strokeWidth="1.5"
        />
      </svg>
    </div>
  );
};
