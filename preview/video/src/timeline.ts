// Scene lengths in frames at 30 fps. Transitions overlap neighbouring scenes,
// so the video is the sum of scenes minus one transition per cut.
export const FPS = 30;
export const TRANSITION = 16;

export const scenes = {
  ai: 132,
  closing: 132,
  letters: 132,
  opening: 132,
  pages: 150,
  privacy: 132,
  sparks: 120,
} as const;

const sceneCount = Object.keys(scenes).length;

export const TOTAL_FRAMES =
  Object.values(scenes).reduce((sum, d) => sum + d, 0) -
  TRANSITION * (sceneCount - 1);
