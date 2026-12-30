import type { CSSProperties } from "react";
import type { Ground } from "../theme";
import { grounds } from "../theme";
import { onBeat } from "../timeline";
import { RevealText } from "./reveal-text";

interface Props {
  readonly body?: string;
  readonly ground: Ground;
  /** Where the block sits. Centred across the top, unless told otherwise. */
  readonly style?: CSSProperties;
  readonly title: string;
}

const TITLE_DELAY = 15;

const ACROSS_THE_TOP: CSSProperties = {
  left: 0,
  right: 0,
  textAlign: "center",
  top: 72,
};

/** What a scene has to say, set as on its Store picture. */
export const Pitch = ({
  body,
  ground,
  style = ACROSS_THE_TOP,
  title,
}: Props) => (
  <div style={{ position: "absolute", ...style }}>
    <RevealText
      delay={TITLE_DELAY}
      style={{
        fontSize: 116,
        fontWeight: 600,
        letterSpacing: "-0.035em",
        lineHeight: 1.04,
        textWrap: "balance",
      }}
      text={title}
    />
    {body ? (
      <RevealText
        delay={onBeat(2)}
        stagger={1}
        style={{
          color: grounds[ground].quiet,
          fontSize: 42,
          lineHeight: 1.35,
          marginTop: 24,
          textWrap: "balance",
        }}
        text={body}
      />
    ) : null}
  </div>
);
