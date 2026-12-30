import { interpolate, useCurrentFrame } from "remotion";
import { Capture } from "../components/capture";
import { Plates } from "../components/plates";
import type { Sentence } from "../components/sentences";
import { Sentences } from "../components/sentences";
import { copy } from "../copy";
import { clamp, easeIn, paper, snap } from "../theme";
import { onBeat } from "../timeline";

const [loud, slow, between, keep] = copy.opening;

const SENTENCES: readonly Sentence[] = [
  { beat: 1, ground: "rose", text: loud },
  { beat: 5, ground: "sky", text: slow },
  { beat: 9, ground: "peach", text: between },
  { beat: 13, ground: "mint", text: keep },
];

const DAYS = ["loud", "slow", "between"] as const;
const BEATS_SHOWN = 3;

/** A day out of the journal, thrown on the table under its sentence. */
const Day = ({
  index,
  shot,
}: {
  readonly index: number;
  readonly shot: string;
}) => {
  const frame = useCurrentFrame();
  const { beat, ground } = SENTENCES[index] as Sentence;
  const start = onBeat(beat) + 3;
  const end = onBeat(beat + BEATS_SHOWN) - 2;
  const side = index % 2 === 0 ? 1 : -1;
  const away =
    1 -
    interpolate(frame, [start, start + 28], [0, 1], { ...clamp, easing: snap });
  const gone = interpolate(frame, [end, end + 10], [0, 1], {
    ...clamp,
    easing: easeIn,
  });
  const drift = interpolate(frame, [start, end], [-1, 1], clamp);
  if (frame < start || gone === 1) {
    return null;
  }

  return (
    <div
      style={{
        left: 350,
        position: "absolute",
        top: 590,
        transform: [
          "perspective(1800px)",
          `translate(${side * (away * 1100 - gone * 1500)}px, ${away * 200}px)`,
          `rotateY(${side * (away * -50 + drift * 9)}deg)`,
          "rotateX(10deg)",
          `rotate(${side * (-2 + away * 12 + drift * 0.6)}deg)`,
        ].join(" "),
        transformStyle: "preserve-3d",
        width: 1220,
      }}
    >
      <Plates radius={32} />
      <div style={{ ...paper(ground), borderRadius: 32, padding: "20px 28px" }}>
        <Capture shot={`film/days/${shot}`} />
      </div>
    </div>
  );
};

/** Three kinds of day, and what to do with them. */
export const Opening = () => (
  <>
    <Sentences sentences={SENTENCES} size={190} top={300} />
    {DAYS.map((shot, index) => (
      <Day index={index} key={shot} shot={shot} />
    ))}
  </>
);
