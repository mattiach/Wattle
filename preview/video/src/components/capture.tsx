import type { CSSProperties } from "react";
import { Img, staticFile } from "remotion";

interface Props {
  /** File in `preview/screenshots/`, without its extension. */
  readonly shot: string;
  readonly style?: CSSProperties;
}

/** A real capture of Wattle, as wide as whatever holds it. */
export const Capture = ({ shot, style }: Props) => (
  <Img
    src={staticFile(`screenshots/${shot}.png`)}
    style={{
      display: "block",
      height: "auto",
      maxWidth: "none",
      width: "100%",
      ...style,
    }}
  />
);
