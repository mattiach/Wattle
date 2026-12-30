import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Capture } from "../components/capture";
import { Pitch } from "../components/pitch";
import { Raised } from "../components/raised";
import { RevealText } from "../components/reveal-text";
import { Tilt } from "../components/tilt";
import { Wash } from "../components/wash";
import { copy } from "../copy";
import facts from "../generated/facts.json";
import { clamp, easeInOut, paper, pastel, pop } from "../theme";
import { lengthOf, onBeat } from "../timeline";

const nameOf = (id: string) => {
  const theme = facts.themes.find((candidate) => candidate.id === id);
  if (!theme) {
    throw new Error(`There is no theme called ${id}`);
  }
  return theme;
};

/** The first is given the time to be seen arriving. */
const DAY_STARTS = 3;
const DAY_BEATS = 1.25;
const NIGHT_STARTS = 12;
const NIGHT_BEATS = 2.5;

/** All of them by day, then a few by night, and the beat each comes in on. */
const LOOKS = [
  ...facts.themes.map((theme, index) => ({
    ...theme,
    beat: index === 0 ? 0 : DAY_STARTS + (index - 1) * DAY_BEATS,
    mode: "light",
  })),
  ...["forest", "candy", "wattle"].map((id, index) => ({
    ...nameOf(id),
    beat: NIGHT_STARTS + index * NIGHT_BEATS,
    mode: "dark",
  })),
];

const CHANGE_FRAMES = 14;
/** How far the edge of the next one leans, in percent of the window. */
const LEAN = 16;

/** The first memory, off the window's left edge. */
const MEMORY = { height: 224, left: 36, top: 481, width: 708 } as const;
const LIFT = onBeat(1.5);

/** One window that keeps changing clothes, and the room with it. */
export const Themes = () => {
  const frame = useCurrentFrame();
  const current = Math.max(
    0,
    LOOKS.findLastIndex(({ beat }) => frame >= onBeat(beat))
  );
  const look = LOOKS[current];
  const last = LOOKS[current - 1];
  if (!look) {
    return null;
  }
  const change = interpolate(
    frame - onBeat(look.beat),
    [0, CHANGE_FRAMES],
    [0, 1],
    { ...clamp, easing: easeInOut }
  );
  const edge = -LEAN + change * (100 + 2 * LEAN);
  const tones = pastel({ hue: look.hue });
  const lifted = interpolate(frame, [LIFT, LIFT + 26], [0, 1], {
    ...clamp,
    easing: pop,
  });
  // The memory is on the left, where the next look comes from.
  const worn = last && change < 0.4 ? last : look;

  return (
    <>
      {last ? <Wash tones={pastel({ hue: last.hue })} /> : null}
      <AbsoluteFill style={{ opacity: last ? change : 1 }}>
        <Wash tones={tones} />
      </AbsoluteFill>
      <Pitch
        ground="lilac"
        style={{ left: 110, top: 300, width: 840 }}
        title={copy.themes.title}
      />
      <RevealText
        delay={onBeat(look.beat) - (current > 0 ? 2 : -20)}
        duration={12}
        key={`${look.id}-${look.mode}`}
        style={{
          color: `oklch(0.5 0.13 ${look.hue})`,
          fontSize: 92,
          fontWeight: 600,
          left: 110,
          letterSpacing: "-0.03em",
          lineHeight: 1.1,
          position: "absolute",
          top: 600,
        }}
        text={look.name}
      />
      <Tilt
        duration={lengthOf("themes")}
        edge={worn.mode === "dark" ? "oklch(0.32 0.02 200)" : undefined}
        radius={24}
        style={{ height: 1040, left: 1020, top: 100, width: 780 }}
        turn={[-20, -7]}
      >
        <div style={{ ...paper("lilac"), inset: 0, position: "absolute" }}>
          {last ? (
            <Capture
              shot={`film/themes/${last.id}-${last.mode}`}
              style={{ position: "absolute" }}
            />
          ) : null}
          <Capture
            shot={`film/themes/${look.id}-${look.mode}`}
            style={{
              clipPath:
                last && change < 1
                  ? `polygon(0 0, ${edge + LEAN}% 0, ${edge - LEAN}% 100%, 0 100%)`
                  : undefined,
              position: "absolute",
            }}
          />
        </div>
        <Raised
          amount={lifted}
          box={MEMORY}
          height={150}
          scale={1.03}
          shift={{ x: -120, y: 0 }}
          tones={tones}
          turn={8}
        >
          <Capture shot={`film/themes/${worn.id}-${worn.mode}-memory`} />
        </Raised>
      </Tilt>
    </>
  );
};
