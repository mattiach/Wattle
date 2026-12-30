import { useEffect, useState } from "react";
import { AbsoluteFill, useCurrentFrame, useDelayRender } from "remotion";
import type { Ground } from "../theme";
import { fonts, grounds } from "../theme";
import { onBeat } from "../timeline";
import { Dot } from "./dot";
import { RevealText } from "./reveal-text";
import type { Point } from "./spread";
import { Spread } from "./spread";
import { Wash } from "./wash";

export interface Sentence {
  /** Beat its full stop lands on. */
  readonly beat: number;
  readonly ground: Ground;
  /** Without the full stop, which is the dot. */
  readonly text: string;
}

interface Props {
  readonly sentences: readonly Sentence[];
  readonly size: number;
  /** Top of the line, in pixels. */
  readonly top: number;
}

const FLIGHT_FRAMES = 13;
const WEIGHT = 600;
const TRACKING = -0.04;
const LINE_HEIGHT = 1.1;
/** The full stop, in ems. */
const DOT_RADIUS = 0.085;
const DOT_GAP = 0.035;

/** Where each sentence ends, which only the typeface knows. */
const measure = (
  sentences: readonly Sentence[],
  size: number,
  top: number
): Point[] => {
  const context = document.createElement("canvas").getContext("2d");
  if (!context) {
    throw new Error("No canvas to measure the sentences on");
  }
  context.font = `${WEIGHT} ${size}px ${fonts.sans}`;
  context.letterSpacing = `${TRACKING * size}px`;
  return sentences.map(({ text }) => {
    const { fontBoundingBoxAscent, fontBoundingBoxDescent, width } =
      context.measureText(text);
    const leading =
      LINE_HEIGHT * size - fontBoundingBoxAscent - fontBoundingBoxDescent;
    const whole = width + (DOT_GAP + 2 * DOT_RADIUS) * size;
    return {
      x: (1920 + whole) / 2 - DOT_RADIUS * size,
      y: top + leading / 2 + fontBoundingBoxAscent - DOT_RADIUS * size,
    };
  });
};

/**
 * Short sentences in one place, one after another, sharing one full stop. It
 * jumps from the end of each to the end of the next, and where it lands the
 * next colour spreads.
 */
export const Sentences = ({ sentences, size, top }: Props) => {
  const frame = useCurrentFrame();
  const { continueRender, delayRender } = useDelayRender();
  const [handle] = useState(() => delayRender("Measuring the sentences"));
  const [stops, setStops] = useState<Point[] | null>(null);

  useEffect(() => {
    const load = async () => {
      await document.fonts.load(`${WEIGHT} ${size}px Commissioner`);
      setStops(measure(sentences, size, top));
      continueRender(handle);
    };
    load();
  }, [continueRender, handle, sentences, size, top]);

  const [first] = sentences;
  if (!(stops && first)) {
    return null;
  }
  const landings = sentences.map(({ beat }) => onBeat(beat));
  const current = landings.findLastIndex(
    (landing) => frame >= landing - FLIGHT_FRAMES
  );
  const to = stops[Math.max(0, current)] as Point;
  const lands = landings[Math.max(0, current)] as number;

  return (
    <AbsoluteFill>
      <Wash tones={grounds[first.ground]} />
      {sentences.slice(1).map(({ ground, text }, index) => (
        <Spread
          at={landings[index + 1]}
          from={stops[index + 1] as Point}
          key={text}
          tones={grounds[ground]}
        >
          <Wash tones={grounds[ground]} />
        </Spread>
      ))}
      {sentences.map(({ ground, text }, index) => {
        const next = landings[index + 1];
        return (
          <RevealText
            delay={(landings[index] as number) - 12}
            key={text}
            out={next === undefined ? undefined : next - FLIGHT_FRAMES - 5}
            stagger={3}
            style={{
              color: grounds[ground].ink,
              fontSize: size,
              fontWeight: WEIGHT,
              // The line is centred with its full stop, so it starts further left.
              left: 0,
              letterSpacing: `${TRACKING}em`,
              lineHeight: LINE_HEIGHT,
              position: "absolute",
              right: (DOT_GAP + 2 * DOT_RADIUS) * size,
              textAlign: "center",
              top,
              whiteSpace: "nowrap",
            }}
            text={text}
          />
        );
      })}
      <Dot
        arc={current > 0 ? 240 : 0}
        from={current > 0 ? (stops[current - 1] as Point) : { x: to.x, y: -80 }}
        lands={lands}
        radius={DOT_RADIUS * size}
        starts={lands - FLIGHT_FRAMES}
        to={to}
      />
    </AbsoluteFill>
  );
};
