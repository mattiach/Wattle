import type { CSSProperties } from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { clamp, easeIn, snap } from "../theme";

interface Props {
  /** Frame the first word starts rising. */
  readonly delay?: number;
  readonly duration?: number;
  /** Frame the line drops away, if it leaves. */
  readonly out?: number;
  /** Frames between consecutive words. */
  readonly stagger?: number;
  readonly style?: CSSProperties;
  readonly text: string;
}

const OUT_FRAMES = 7;
const TILT_DEG = 7;
/** Far enough for a word to be out of its own mask, in percent of it. */
const HIDDEN = 130;

/** Every word rises from behind its own baseline, a little tilted. */
export const RevealText = ({
  delay = 0,
  duration = 18,
  out,
  stagger = 2,
  style,
  text,
}: Props) => {
  const frame = useCurrentFrame();
  const left =
    out === undefined
      ? 0
      : interpolate(frame, [out, out + OUT_FRAMES], [0, 1], {
          ...clamp,
          easing: easeIn,
        });

  return (
    <div style={style}>
      {text.split(" ").map((word, index) => {
        const start = delay + index * stagger;
        const arrived = interpolate(frame, [start, start + duration], [0, 1], {
          ...clamp,
          easing: snap,
        });
        return (
          // biome-ignore lint/suspicious/noArrayIndexKey: words can repeat and never reorder; position is their identity.
          <span key={`${index}-${word}`}>
            {index > 0 && " "}
            <span
              style={{
                display: "inline-block",
                margin: "-0.2em -0.06em",
                overflow: "hidden",
                padding: "0.2em 0.06em",
                verticalAlign: "top",
              }}
            >
              <span
                style={{
                  display: "inline-block",
                  rotate: `${(1 - arrived) * TILT_DEG}deg`,
                  transformOrigin: "0 100%",
                  translate: `0 ${(1 - arrived - left) * HIDDEN}%`,
                  // A tail can still reach into the mask from out there.
                  visibility:
                    arrived === 0 || left === 1 ? "hidden" : undefined,
                }}
              >
                {word}
              </span>
            </span>
          </span>
        );
      })}
    </div>
  );
};
