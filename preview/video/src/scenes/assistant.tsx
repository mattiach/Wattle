import { interpolate, useCurrentFrame } from "remotion";
import { Capture } from "../components/capture";
import { Cursor } from "../components/cursor";
import { Pitch } from "../components/pitch";
import { Raised } from "../components/raised";
import { Tilt } from "../components/tilt";
import { copy } from "../copy";
import { clamp, ease, easeInOut, grounds, paper, pop } from "../theme";
import { lengthOf, onBeat } from "../timeline";

/** The passage runs over three lines. */
const LINES = [0, 1, 2] as const;
const SHARE = 100 / LINES.length;

const SELECTION = onBeat(3);
const ANSWER = onBeat(6);
const ACCEPT = onBeat(13.5);
const SWEEP_FRAMES = 11;

/** The suggestion, over the page and well past its edge. */
const SUGGESTION = { height: 368, left: 370, top: 302, width: 1170 } as const;
const SUGGESTION_HEIGHT = 150;
/** "Replace", in the suggestion. */
const REPLACE = { x: SUGGESTION.left + 120, y: SUGGESTION.top + 306 } as const;

/** A capture that comes in over the passage a line at a time. */
const LineByLine = ({
  shot,
  start,
}: {
  readonly shot: string;
  readonly start: number;
}) => {
  const frame = useCurrentFrame();
  return LINES.map((line) => {
    const from = start + line * SWEEP_FRAMES;
    const swept = interpolate(frame, [from, from + SWEEP_FRAMES], [0, 100], {
      ...clamp,
      easing: easeInOut,
    });
    return (
      <div
        key={line}
        style={{
          ...paper("seafoam"),
          borderRadius: 0,
          boxShadow: "none",
          clipPath: `inset(${line * SHARE}% ${100 - swept}% ${100 - (line + 1) * SHARE}% 0)`,
          inset: 0,
          position: "absolute",
        }}
      >
        <Capture shot={shot} />
      </div>
    );
  });
};

/** A passage gets selected, a suggestion arrives, and it is accepted. */
export const Assistant = () => {
  const frame = useCurrentFrame();
  const answered = interpolate(frame, [ANSWER, ANSWER + 26], [0, 1], {
    ...clamp,
    easing: pop,
  });
  const accepted = interpolate(frame, [ACCEPT + 5, ACCEPT + 34], [0, 1], {
    ...clamp,
    easing: ease,
  });

  return (
    <>
      <Pitch {...copy.ai} ground="seafoam" />
      <Tilt
        duration={lengthOf("assistant")}
        radius={24}
        style={{
          height: 480 - 148 * accepted,
          left: 190 + 120 * accepted,
          top: 332 + 110 * accepted,
          width: 1300,
        }}
        turn={[-10, 6]}
      >
        <div
          style={{
            ...paper("seafoam"),
            inset: 0,
            padding: "72px 80px",
            position: "absolute",
          }}
        >
          <div style={{ position: "relative" }}>
            <Capture shot="film/passage" />
            <LineByLine shot="store/passage" start={SELECTION} />
            <LineByLine shot="film/replaced" start={ACCEPT + 12} />
          </div>
        </div>
        {frame >= ANSWER && accepted < 1 && (
          <Raised
            amount={answered * (1 - accepted)}
            box={SUGGESTION}
            height={SUGGESTION_HEIGHT}
            opacity={
              Math.min(1, answered * 3) * (1 - Math.min(1, accepted * 1.5))
            }
            tones={grounds.seafoam}
            turn={-5}
          >
            <Capture shot="store/suggestion" />
          </Raised>
        )}
        <Cursor
          click={ACCEPT}
          from={{ x: 1100, y: 800 }}
          height={SUGGESTION_HEIGHT}
          leaves={ACCEPT + 8}
          start={onBeat(10.5)}
          to={REPLACE}
        />
      </Tilt>
    </>
  );
};
