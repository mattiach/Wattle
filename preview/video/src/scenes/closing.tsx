import { Logo } from "../components/logo";
import { RevealText } from "../components/reveal-text";
import { copy } from "../copy";
import { grounds } from "../theme";
import { onBeat } from "../timeline";

export const Closing = () => (
  <>
    <Logo delay={2} height={340} lands={onBeat(2)} top={270} />
    <RevealText
      delay={onBeat(2.5)}
      style={{
        color: grounds.mimosa.quiet,
        fontSize: 60,
        fontWeight: 500,
        left: 0,
        letterSpacing: "-0.02em",
        position: "absolute",
        right: 0,
        textAlign: "center",
        top: 720,
      }}
      text={copy.closing}
    />
  </>
);
