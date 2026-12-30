import { interpolate, useCurrentFrame } from "remotion";
import { Capture } from "../components/capture";
import { Cursor } from "../components/cursor";
import { Pitch } from "../components/pitch";
import { Raised } from "../components/raised";
import { Tilt } from "../components/tilt";
import { copy } from "../copy";
import { clamp, fonts, grounds, PAPER, paper, pop } from "../theme";
import { lengthOf, onBeat } from "../timeline";

const CARET_PERIOD = 30;
const CLICK = onBeat(10.6);
/** "Save thought", in the note. */
const BUTTON = { height: 90, left: 976, top: 337, width: 366 } as const;
const BUTTON_HEIGHT = 90;
const TYPING = [onBeat(2), onBeat(6)] as const;

/** The thought, typed over the empty line of the captured card. */
const TypedSpark = ({ text }: { readonly text: string }) => {
  const frame = useCurrentFrame();
  const shown = Math.floor(
    interpolate(frame, [...TYPING], [0, text.length], clamp)
  );
  const caretOn =
    frame % CARET_PERIOD < CARET_PERIOD / 2 ||
    (frame > TYPING[0] && shown < text.length);

  return (
    <div
      style={{
        alignItems: "center",
        color: "oklch(0.24 0.03 155)",
        display: "flex",
        fontFamily: fonts.serif,
        fontSize: 78,
        height: 100,
        left: 55,
        letterSpacing: "-0.01em",
        position: "absolute",
        top: 152,
        whiteSpace: "pre",
      }}
    >
      {text.slice(0, shown)}
      <span
        style={{
          backgroundColor: "currentColor",
          height: 92,
          marginLeft: 4,
          opacity: caretOn ? 1 : 0,
          width: 4,
        }}
      />
    </div>
  );
};

/** One thought, typed and saved. */
export const Sparks = () => {
  const frame = useCurrentFrame();
  const button =
    interpolate(frame, [onBeat(6.5), onBeat(7.75)], [0, 1], {
      ...clamp,
      easing: pop,
    }) * interpolate(frame, [CLICK, CLICK + 4], [1, 0.35], clamp);

  return (
    <>
      <Tilt
        duration={lengthOf("sparks")}
        radius={36}
        style={{ height: 485, left: 260, top: 136, width: 1400 }}
        turn={[13, -7]}
      >
        <div
          style={{
            ...paper("orchid"),
            borderRadius: 36,
            inset: 0,
            position: "absolute",
          }}
        >
          {/* Its own hairline and corners fall just outside the note's. */}
          <Capture
            shot="film/spark"
            style={{ margin: -8, width: "calc(100% + 16px)" }}
          />
          {/* Where the button was, once it is off the page. */}
          {button > 0 && (
            <div
              style={{
                ...BUTTON,
                backgroundColor: PAPER,
                position: "absolute",
              }}
            />
          )}
          <TypedSpark text={copy.sparks.example} />
        </div>
        {button > 0 && (
          <Raised
            amount={button}
            box={BUTTON}
            height={BUTTON_HEIGHT}
            scale={1.12}
            shift={{ x: 44, y: 14 }}
            tones={grounds.orchid}
          >
            <div
              style={{ borderRadius: 20, height: "100%", overflow: "hidden" }}
            >
              <Capture
                shot="film/spark"
                style={{
                  translate: `${-8 - BUTTON.left}px ${-8 - BUTTON.top}px`,
                  width: 1416,
                }}
              />
            </div>
          </Raised>
        )}
        <Cursor
          click={CLICK}
          from={{ x: 700, y: 760 }}
          height={BUTTON_HEIGHT}
          start={onBeat(8)}
          to={{ x: 1220, y: 402 }}
        />
      </Tilt>
      <Pitch
        body={copy.sparks.body}
        ground="orchid"
        style={{ left: 0, right: 0, textAlign: "center", top: 726 }}
        title={copy.sparks.title}
      />
    </>
  );
};
