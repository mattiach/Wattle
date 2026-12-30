import type { CSSProperties, ReactNode } from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { Capture } from "../components/capture";
import { Pitch } from "../components/pitch";
import { Tilt } from "../components/tilt";
import { copy } from "../copy";
import { clamp, easeIn, easeInOut, paper, YELLOW } from "../theme";
import { lengthOf, onBeat } from "../timeline";

const UNSEAL = onBeat(3.5);
const OPENS = [onBeat(3.75), onBeat(5.5)] as const;
const RISES = [onBeat(5), onBeat(7.5)] as const;
/** How deep in the envelope the letter starts. */
const DEPTH_PX = 650;
/** How much higher the envelope is while there is only it to look at. */
const LIFT_PX = 330;
/** The fold the flap turns on, as a share of the envelope's height. */
const HINGE = "50% 43.256%";
const SEAL_PX = 104;
/** The letter can come out of the top of the envelope, not of the bottom. */
const IN_THE_ENVELOPE = "inset(-600px -200px 24px)";

const Fold = ({
  children,
  style,
}: {
  readonly children: ReactNode;
  readonly style?: CSSProperties;
}) => (
  <svg
    aria-hidden="true"
    style={{
      height: "100%",
      inset: 0,
      position: "absolute",
      width: "100%",
      ...style,
    }}
    viewBox="0 0 1120 860"
  >
    {children}
  </svg>
);

/** The envelope of `preview/src/03-letters.html`: sealed, then opened. */
export const Letters = () => {
  const frame = useCurrentFrame();
  const move = { ...clamp, easing: easeInOut };
  // It swings open towards whoever is looking.
  const flap = interpolate(frame, [...OPENS], [-180, 0], move);
  const depth = interpolate(frame, [...RISES], [DEPTH_PX, 0], move);
  const lift = interpolate(frame, [OPENS[0], RISES[1]], [LIFT_PX, 0], move);
  const closer = interpolate(
    frame,
    [RISES[1], lengthOf("letters")],
    [1, 1.1],
    move
  );
  const unsealed = interpolate(frame, [UNSEAL, UNSEAL + 9], [0, 1], {
    ...clamp,
    easing: easeIn,
  });
  const flapFold = (
    <Fold
      style={{
        filter:
          flap < -90
            ? "drop-shadow(0 -5px 10px oklch(0.5 0.1 15 / 20%))"
            : undefined,
        transform: `perspective(1800px) rotateX(${flap}deg)`,
        transformOrigin: HINGE,
      }}
    >
      <path
        d="M0 373 L500 112 Q560 82 620 112 L1120 373 Z"
        fill={flap < -90 ? "oklch(0.915 0.052 15)" : "oklch(0.79 0.09 15)"}
      />
    </Fold>
  );

  return (
    <>
      <Pitch {...copy.letters} ground="rose" />
      <Tilt
        duration={lengthOf("letters")}
        style={{ height: 968, left: 330, top: 408, width: 1260 }}
        turn={[-12, 8]}
      >
        <div
          style={{
            inset: 0,
            position: "absolute",
            scale: closer,
            transformOrigin: "50% -82px",
            translate: `0 ${-lift}px`,
          }}
        >
          <Fold>
            <path d="M0 372 H1120 V840 H0 Z" fill="oklch(0.79 0.09 15)" />
          </Fold>
          {flap >= -90 && flapFold}
          <div
            style={{
              clipPath: IN_THE_ENVELOPE,
              inset: 0,
              position: "absolute",
            }}
          >
            <div
              style={{
                ...paper("rose"),
                height: 860,
                left: 100,
                opacity: frame >= RISES[0] ? 1 : 0,
                padding: "56px 80px",
                position: "absolute",
                top: -82,
                translate: `0 ${depth}px`,
                width: 1060,
              }}
            >
              <Capture shot="store/letter" />
            </div>
          </div>
          <Fold
            style={{
              filter: "drop-shadow(0 -6px 18px oklch(0.5 0.1 15 / 14%))",
            }}
          >
            <path
              d="M0 372 L560 690 L1120 372 V836 Q1120 860 1096 860 H24 Q0 860 0 836 Z"
              fill="oklch(0.88 0.068 15)"
            />
            <path
              d="M10 853 L520 566 Q560 544 600 566 L1110 853 Q1104 860 1096 860 H24 Q16 860 10 853 Z"
              fill="oklch(0.9 0.06 15)"
              style={{
                filter: "drop-shadow(0 -3px 8px oklch(0.5 0.1 15 / 16%))",
              }}
            />
          </Fold>
          {flap < -90 && flapFold}
          <div
            style={{
              backgroundColor: YELLOW,
              borderRadius: "50%",
              boxShadow: "0 6px 14px oklch(0.5 0.1 15 / 25%)",
              height: SEAL_PX,
              left: 630 - SEAL_PX / 2,
              opacity: unsealed < 1 ? 1 : 0,
              position: "absolute",
              scale: 1 - unsealed,
              top: 712 - SEAL_PX / 2,
              width: SEAL_PX,
            }}
          />
        </div>
      </Tilt>
    </>
  );
};
