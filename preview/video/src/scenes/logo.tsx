import { Logo, stopOf } from "../components/logo";
import { RevealText } from "../components/reveal-text";
import { copy } from "../copy";
import { grounds } from "../theme";
import { onBeat } from "../timeline";

const HEIGHT = 340;
const TOP = 270;

export const LOGO_STOP = stopOf(HEIGHT, TOP);

export const LogoScene = () => (
  <>
    <Logo delay={2} height={HEIGHT} lands={onBeat(2)} top={TOP} />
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
      text={copy.logo}
    />
  </>
);
