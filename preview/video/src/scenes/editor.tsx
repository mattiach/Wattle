import { interpolate, useCurrentFrame } from "remotion";
import { Capture } from "../components/capture";
import { Cursor } from "../components/cursor";
import { Pitch } from "../components/pitch";
import { Raised } from "../components/raised";
import { Tilt } from "../components/tilt";
import { copy } from "../copy";
import { clamp, grounds, PAPER, paper, pop } from "../theme";
import { lengthOf, onBeat } from "../timeline";

const WRITING = [onBeat(1.25), onBeat(6.5)] as const;
/** How soft the edge of the writing is, in percent of the page. */
const SOFTNESS = 12;
const TICK = onBeat(8);
const LIFT = onBeat(8.5);
/** The last box of the list, from the corner of the sheet. */
const BOX = { x: 97, y: 672 } as const;
/** The line it is on, with some of the paper around it. */
const LINE = { height: 74, left: 48, top: 636, width: 640 } as const;
const PADDING = { x: 76, y: 84 } as const;
const TEXT_WIDTH = 878;

/** A page that fills from the top, the way one gets written. */
export const Editor = () => {
  const frame = useCurrentFrame();
  const written = interpolate(frame, [...WRITING], [0, 100 + SOFTNESS], clamp);

  const lifted = interpolate(frame, [LIFT, LIFT + 24], [0, 1], {
    ...clamp,
    easing: pop,
  });

  return (
    <>
      <Pitch
        {...copy.editor}
        ground="mint"
        style={{ left: 90, top: 356, width: 640 }}
      />
      <Tilt
        duration={lengthOf("editor")}
        radius={24}
        style={{ height: 848, left: 780, top: 116, width: 1030 }}
        turn={[-17, -6]}
      >
        <div
          style={{
            ...paper("mint"),
            inset: 0,
            padding: "84px 76px",
            position: "absolute",
          }}
        >
          <Capture
            shot={frame >= TICK ? "film/page-ticked" : "store/page"}
            style={{
              maskImage: `linear-gradient(black ${written - SOFTNESS}%, transparent ${written}%)`,
            }}
          />
          {/* Where the line was, once it is off the page. */}
          {frame >= LIFT && (
            <div
              style={{ ...LINE, backgroundColor: PAPER, position: "absolute" }}
            />
          )}
        </div>
        {frame >= LIFT && (
          <Raised
            amount={lifted}
            box={LINE}
            height={150}
            scale={1.06}
            shift={{ x: -96, y: 22 }}
            tones={grounds.mint}
            turn={9}
          >
            <div
              style={{
                ...paper("mint"),
                borderRadius: 20,
                boxShadow: "none",
                height: "100%",
              }}
            >
              <Capture
                shot="film/page-ticked"
                style={{
                  translate: `${PADDING.x - LINE.left}px ${PADDING.y - LINE.top}px`,
                  width: TEXT_WIDTH,
                }}
              />
            </div>
          </Raised>
        )}
        <Cursor
          click={TICK}
          from={{ x: 760, y: 900 }}
          leaves={LIFT}
          start={onBeat(6)}
          to={BOX}
        />
      </Tilt>
    </>
  );
};
