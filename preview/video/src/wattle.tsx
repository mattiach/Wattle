import { Audio } from "@remotion/media";
import type { ReactNode } from "react";
import {
  AbsoluteFill,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";
import type { Point } from "./components/spread";
import { SPREAD_FRAMES, Spread } from "./components/spread";
import { Wash } from "./components/wash";
import { SCENES, TOTAL_FRAMES } from "./scenes";
import type { Ground } from "./theme";
import { clamp, easeInOut, fonts, grounds } from "./theme";
import { SceneStart } from "./timeline";

const MUSIC_FADE_OUT = 30;
const MUSIC_LEVEL = 0.8;

const musicVolume = (frame: number) =>
  MUSIC_LEVEL *
  interpolate(
    frame,
    [TOTAL_FRAMES - MUSIC_FADE_OUT, TOTAL_FRAMES],
    [1, 0],
    clamp
  );

/** A scene on its pastel. */
export const Scene = ({
  children,
  ground,
}: {
  readonly children: ReactNode;
  readonly ground: Ground;
}) => (
  <AbsoluteFill
    style={{
      color: grounds[ground].ink,
      fontFamily: fonts.sans,
      overflow: "hidden",
    }}
  >
    <Wash tones={grounds[ground]} />
    {children}
  </AbsoluteFill>
);

/** Moves in on the point the next scene is about to spread from. */
const Leaving = ({
  at,
  children,
  towards,
}: {
  readonly at: number;
  readonly children: ReactNode;
  readonly towards?: Point;
}) => {
  const frame = useCurrentFrame();
  if (!towards || frame < at) {
    return <AbsoluteFill>{children}</AbsoluteFill>;
  }
  return (
    <AbsoluteFill
      style={{
        scale: interpolate(frame, [at, at + SPREAD_FRAMES], [1, 1.12], {
          ...clamp,
          easing: easeInOut,
        }),
        transformOrigin: `${towards.x}px ${towards.y}px`,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

/**
 * Every scene spreads out of the last thing that happened in the one before it:
 * a click, or a full stop landing. The old one stays under it until covered.
 */
export const Wattle = () => (
  <AbsoluteFill>
    <Audio src={staticFile("audio/music.wav")} volume={musicVolume} />
    {SCENES.map(
      ({ component: Content, from, ground, id, length, start }, index) => {
        const next = SCENES[index + 1];
        const scene = (
          <Leaving at={length} towards={next?.from}>
            <Scene ground={ground}>
              <Content />
            </Scene>
          </Leaving>
        );
        return (
          <Sequence
            durationInFrames={length + (next ? SPREAD_FRAMES : 0)}
            from={start}
            key={id}
            name={id}
          >
            <SceneStart.Provider value={start}>
              {index === 0 ? (
                scene
              ) : (
                <Spread from={from} tones={grounds[ground]}>
                  {scene}
                </Spread>
              )}
            </SceneStart.Provider>
          </Sequence>
        );
      }
    )}
  </AbsoluteFill>
);
