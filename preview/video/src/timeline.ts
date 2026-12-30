import { createContext, useContext } from "react";
import { useCurrentFrame } from "remotion";
import timeline from "./timeline.json";

// Scenes are measured in bars of the soundtrack, whose script reads the same
// file, so every cut lands on a downbeat: 15 frames a beat, which is 120 BPM.
export const FPS = 30;
const BEATS_PER_BAR = 4;

export type SceneId = keyof typeof timeline.bars;

/** Frame of a scene its nth beat falls on. Beat 0 is the cut into it. */
export const onBeat = (beat: number) =>
  Math.round(beat * timeline.framesPerBeat);

/** How long a scene lasts, in frames. */
export const lengthOf = (id: SceneId) =>
  onBeat(timeline.bars[id] * BEATS_PER_BAR);

/** Frame of the film the scene being drawn starts on. */
export const SceneStart = createContext(0);

/** Seconds into the film, for what keeps moving across a cut. */
export const useFilmTime = () =>
  (useCurrentFrame() + useContext(SceneStart)) / FPS;
