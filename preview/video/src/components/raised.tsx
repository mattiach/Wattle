import type { ReactNode } from "react";
import type { Tones } from "../theme";
import type { Point } from "./spread";

export interface Box {
  readonly height: number;
  readonly left: number;
  readonly top: number;
  readonly width: number;
}

interface Props {
  /** From lying flat, at 0, to all the way up, at 1. */
  readonly amount: number;
  /** Where it lies when it is flat, in the window it belongs to. */
  readonly box: Box;
  readonly children: ReactNode;
  /** How far up, in pixels towards whoever is looking. */
  readonly height: number;
  readonly opacity?: number;
  /** How much larger it gets, on top of being nearer. */
  readonly scale?: number;
  /** Where it moves meanwhile: past the edge of its window, if need be. */
  readonly shift?: Point;
  readonly tones: Tones;
  /** Degrees it turns around its upright axis. */
  readonly turn?: number;
}

/** The same thing again behind itself, darker, is what gives it an edge. */
const LAYERS = [6, 5, 4, 3, 2, 1] as const;
const LAYER_PX = 2.5;
const NOWHERE: Point = { x: 0, y: 0 };

/**
 * A piece of a window that comes off it. It has a thickness, it throws a shadow
 * on what is under it, and nothing cuts it where the window ends.
 *
 * What holds it has to preserve depth, as `Tilt` does.
 */
export const Raised = ({
  amount,
  box,
  children,
  height,
  opacity = 1,
  scale = 1,
  shift = NOWHERE,
  tones,
  turn = 0,
}: Props) => {
  const x = shift.x * amount;
  const y = shift.y * amount;
  const up = Math.max(0, amount);

  return (
    <>
      <div
        style={{
          ...box,
          backgroundColor: tones.shade(0.42),
          borderRadius: 40,
          filter: `blur(${8 + 26 * up}px)`,
          opacity: Math.min(1, up) * opacity,
          position: "absolute",
          transform: `translate3d(${x * 0.85}px, ${y * 0.85 + 46 * up}px, 1px) scale(${1 + (scale - 1) * up})`,
        }}
      />
      <div
        style={{
          ...box,
          opacity: opacity < 1 ? opacity : undefined,
          position: "absolute",
          transform: [
            `translate3d(${x}px, ${y}px, ${2 + height * amount}px)`,
            `rotateY(${turn * amount}deg)`,
            `rotateX(${3 * amount}deg)`,
            `scale(${1 + (scale - 1) * amount})`,
          ].join(" "),
          transformStyle: "preserve-3d",
        }}
      >
        {up > 0 &&
          LAYERS.map((layer) => (
            <div
              key={layer}
              style={{
                filter: "brightness(0.84) saturate(1.3)",
                inset: 0,
                position: "absolute",
                transform: `translateZ(${-layer * LAYER_PX * Math.min(1, up)}px)`,
              }}
            >
              {children}
            </div>
          ))}
        <div style={{ inset: 0, position: "absolute" }}>{children}</div>
      </div>
    </>
  );
};
