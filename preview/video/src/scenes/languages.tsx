import { interpolate, useCurrentFrame } from "remotion";
import { Capture } from "../components/capture";
import { Pitch } from "../components/pitch";
import { Raised } from "../components/raised";
import { Tilt } from "../components/tilt";
import { copy } from "../copy";
import facts from "../generated/facts.json";
import { clamp, easeInOut, grounds, PAPER, paper, pop } from "../theme";
import { lengthOf, onBeat } from "../timeline";

const SCROLL = [onBeat(1), onBeat(6.5)] as const;

/** The captured list: 176 pixels wide, its rows 36 high, 4 around them. */
const MENU_WIDTH = 640;
const SCALE = MENU_WIDTH / 176;
const ROW = 36 * SCALE;
const ROWS_SHOWN = 7;
const HEIGHT = (ROWS_SHOWN * 36 + 8) * SCALE;

/** The one chosen in the capture, which stops in the middle. */
const CHOSEN = facts.languages.findIndex(({ code }) => code === "it");
const REST = (CHOSEN - Math.floor(ROWS_SHOWN / 2)) * ROW;

/** Its row, in the list once that has stopped. */
const CHOSEN_ROW = {
  height: ROW,
  left: 4 * SCALE,
  top: 4 * SCALE + Math.floor(ROWS_SHOWN / 2) * ROW,
  width: MENU_WIDTH - 8 * SCALE,
} as const;
const LIFT = onBeat(6.75);

/** The list of languages, from the last of them back to the chosen one. */
export const Languages = () => {
  const frame = useCurrentFrame();
  const end = (facts.languages.length - ROWS_SHOWN) * ROW;
  const scrolled = interpolate(frame, [...SCROLL], [end, REST], {
    ...clamp,
    easing: easeInOut,
  });

  const lifted = interpolate(frame, [LIFT, LIFT + 24], [0, 1], {
    ...clamp,
    easing: pop,
  });

  return (
    <>
      <Pitch
        {...copy.languages}
        ground="sky"
        style={{ left: 110, top: 383, width: 880 }}
      />
      <Tilt
        duration={lengthOf("languages")}
        radius={32}
        style={{ height: HEIGHT, left: 1170, top: 70, width: MENU_WIDTH }}
        turn={[-22, -7]}
      >
        <div
          style={{
            ...paper("sky"),
            borderRadius: 32,
            inset: 0,
            position: "absolute",
          }}
        >
          <Capture
            shot="film/languages"
            style={{ translate: `0 ${-scrolled}px` }}
          />
          {/* Where the row was, once it is off the list. */}
          {frame >= LIFT && (
            <div
              style={{
                ...CHOSEN_ROW,
                backgroundColor: PAPER,
                position: "absolute",
              }}
            />
          )}
        </div>
        {frame >= LIFT && (
          <Raised
            amount={lifted}
            box={CHOSEN_ROW}
            height={150}
            scale={1.12}
            shift={{ x: -46, y: 0 }}
            tones={grounds.sky}
            turn={6}
          >
            <div
              style={{ borderRadius: 26, height: "100%", overflow: "hidden" }}
            >
              <Capture
                shot="film/languages"
                style={{
                  translate: `${-CHOSEN_ROW.left}px ${-REST - CHOSEN_ROW.top}px`,
                  width: MENU_WIDTH,
                }}
              />
            </div>
          </Raised>
        )}
      </Tilt>
    </>
  );
};
