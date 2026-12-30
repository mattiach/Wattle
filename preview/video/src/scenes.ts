import type { ComponentType } from "react";
import type { Point } from "./components/spread";
import { Assistant } from "./scenes/assistant";
import { Closing } from "./scenes/closing";
import { Editor } from "./scenes/editor";
import { Home } from "./scenes/home";
import { Languages } from "./scenes/languages";
import { Letters } from "./scenes/letters";
import { LOGO_STOP, LogoScene } from "./scenes/logo";
import { Opening } from "./scenes/opening";
import { Sparks } from "./scenes/sparks";
import { Themes } from "./scenes/themes";
import { Yours } from "./scenes/yours";
import type { Ground } from "./theme";
import type { SceneId } from "./timeline";
import { lengthOf } from "./timeline";

interface Scene {
  readonly component: ComponentType;
  /** Where its colour spreads from: what the scene before it ends on. */
  readonly from: Point;
  readonly ground: Ground;
  readonly id: SceneId;
}

/** The running order, which has to be that of `timeline.json`. */
const ORDER: readonly Scene[] = [
  { component: Opening, from: { x: 0, y: 0 }, ground: "rose", id: "opening" },
  // The full stop of "Keep them all."
  {
    component: LogoScene,
    from: { x: 1493, y: 469 },
    ground: "mimosa",
    id: "logo",
  },
  { component: Home, from: LOGO_STOP, ground: "mimosa", id: "home" },
  // "New page"
  {
    component: Editor,
    from: { x: 1513, y: 453 },
    ground: "mint",
    id: "editor",
  },
  // The box that was ticked
  {
    component: Letters,
    from: { x: 716, y: 815 },
    ground: "rose",
    id: "letters",
  },
  {
    component: Sparks,
    from: { x: 960, y: 1000 },
    ground: "orchid",
    id: "sparks",
  },
  // "Save thought"
  {
    component: Themes,
    from: { x: 1424, y: 520 },
    ground: "mimosa",
    id: "themes",
  },
  {
    component: Languages,
    from: { x: 1400, y: 600 },
    ground: "sky",
    id: "languages",
  },
  // "Italiano"
  {
    component: Assistant,
    from: { x: 1417, y: 535 },
    ground: "seafoam",
    id: "assistant",
  },
  { component: Yours, from: { x: 960, y: 610 }, ground: "peach", id: "yours" },
  // The full stop of "Yours."
  {
    component: Closing,
    from: { x: 1312, y: 631 },
    ground: "mimosa",
    id: "closing",
  },
];

let start = 0;
export const SCENES = ORDER.map((scene) => {
  const placed = { ...scene, length: lengthOf(scene.id), start };
  start += placed.length;
  return placed;
});

export const TOTAL_FRAMES = start;
