import { interpolate, interpolateColors, useCurrentFrame } from "remotion";
import { Capture } from "../components/capture";
import { Cursor } from "../components/cursor";
import { Pitch } from "../components/pitch";
import { Raised } from "../components/raised";
import { Tilt } from "../components/tilt";
import { copy } from "../copy";
import { clamp, easeInOut, grounds, paper, pop } from "../theme";
import { lengthOf, onBeat } from "../timeline";

/** The capture is this wide; every measure below is in its pixels. */
const PAGE_WIDTH = 940;
const WINDOW = { height: 800, left: 280, top: 330, width: 1360 } as const;

/** What the camera frames: the whole page, two memories, then the button. */
const STOPS = {
  memories: { width: 760, x: 90, y: 292 },
  page: { width: 940, x: 0, y: 0 },
  top: { width: 760, x: 90, y: 56 },
} as const;
const MEMORIES = [
  { height: 149, side: -1, width: 354, x: 110, y: 377 },
  { height: 149, side: 1, width: 354, x: 476, y: 377 },
] as const;
const BUTTON = { height: 38, width: 118, x: 711, y: 105 } as const;
const BUTTON_HEIGHT = 80;

const TIMES = [onBeat(3), onBeat(4.75), onBeat(10), onBeat(11.5)];
const LIFT = onBeat(4.75);
const DROP = onBeat(9.25);
const DROP_FRAMES = 14;
const CLICK = onBeat(14.5);

/** The home screen: what happened on this day, then a new page. */
export const Home = () => {
  const frame = useCurrentFrame();
  const { memories, page, top } = STOPS;
  const follow = (key: "width" | "x" | "y") =>
    interpolate(
      frame,
      TIMES,
      [page[key], memories[key], memories[key], top[key]],
      { ...clamp, easing: easeInOut }
    );
  const scale = WINDOW.width / follow("width");
  const x = follow("x");
  const y = follow("y");
  const boxOf = (piece: {
    readonly height: number;
    readonly width: number;
    readonly x: number;
    readonly y: number;
  }) => ({
    height: piece.height * scale,
    left: (piece.x - x) * scale,
    top: (piece.y - y) * scale,
    width: piece.width * scale,
  });

  const dropped = interpolate(frame, [DROP, DROP + DROP_FRAMES], [1, 0], {
    ...clamp,
    easing: easeInOut,
  });
  const veil = interpolate(frame, [LIFT, LIFT + 14], [0, 1], clamp) * dropped;
  const button =
    interpolate(frame, [onBeat(11.5), onBeat(12.5)], [0, 1], {
      ...clamp,
      easing: pop,
    }) * interpolate(frame, [CLICK, CLICK + 4], [1, 0.35], clamp);

  return (
    <>
      <Pitch {...copy.home} ground="mimosa" />
      <Tilt duration={lengthOf("home")} radius={24} style={{ ...WINDOW }}>
        <div style={{ ...paper("mimosa"), inset: 0, position: "absolute" }}>
          <Capture
            shot="film/home"
            style={{
              translate: `${-x * scale}px ${-y * scale}px`,
              width: PAGE_WIDTH * scale,
            }}
          />
          <div
            style={{
              backgroundColor: interpolateColors(
                veil,
                [0, 1],
                ["rgba(255, 253, 240, 0)", "rgba(255, 253, 240, 0.6)"]
              ),
              inset: 0,
              position: "absolute",
            }}
          />
        </div>
        {MEMORIES.map((memory, index) => {
          const start = LIFT + index * 8;
          const lifted =
            interpolate(frame, [start, start + 24], [0, 1], {
              ...clamp,
              easing: pop,
            }) * dropped;
          const box = boxOf(memory);
          // The page they lie on ends where the window does. They do not.
          return box.top > WINDOW.height ? null : (
            <Raised
              amount={lifted}
              box={box}
              height={170}
              key={memory.x}
              scale={1.04}
              shift={{ x: memory.side * 92, y: -14 }}
              tones={grounds.mimosa}
              turn={memory.side * -13}
            >
              <Capture shot={`film/memories/${index + 1}`} />
            </Raised>
          );
        })}
        {button > 0 && (
          <Raised
            amount={button}
            box={boxOf(BUTTON)}
            height={BUTTON_HEIGHT}
            scale={1.14}
            tones={grounds.mimosa}
          >
            <div
              style={{
                borderRadius: 9 * scale,
                height: "100%",
                overflow: "hidden",
              }}
            >
              <Capture
                shot="film/home"
                style={{
                  translate: `${-BUTTON.x * scale}px ${-BUTTON.y * scale}px`,
                  width: PAGE_WIDTH * scale,
                }}
              />
            </div>
          </Raised>
        )}
        <Cursor
          click={CLICK}
          from={{ x: 760, y: 760 }}
          height={BUTTON_HEIGHT}
          start={onBeat(12)}
          to={{
            x: (BUTTON.x + BUTTON.width / 2 - x) * scale,
            y: (BUTTON.y + BUTTON.height / 2 - y) * scale,
          }}
        />
      </Tilt>
    </>
  );
};
