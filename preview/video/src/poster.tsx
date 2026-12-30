import { AbsoluteFill, Img, staticFile } from "remotion";
import { stopOf } from "./components/logo";
import { copy } from "./copy";
import { fonts, grounds, YELLOW } from "./theme";

const HEIGHT = 390;
const TOP = 230;
const RADIUS = HEIGHT / 8;

/** The film's thumbnail: the wordmark, as large as it will go. */
export const Poster = () => {
  const stop = stopOf(HEIGHT, TOP);
  return (
    <AbsoluteFill
      style={{
        background: grounds.mimosa.paint,
        color: grounds.mimosa.quiet,
        fontFamily: fonts.sans,
        fontSize: 64,
        fontWeight: 500,
        letterSpacing: "-0.02em",
        paddingTop: 750,
        textAlign: "center",
      }}
    >
      <Img
        src={staticFile("logo.svg")}
        style={{
          height: HEIGHT,
          left: 1920 - stop.x - RADIUS,
          mixBlendMode: "multiply",
          position: "absolute",
          top: TOP,
        }}
      />
      <div
        style={{
          backgroundColor: YELLOW,
          borderRadius: "50%",
          height: RADIUS * 2,
          left: stop.x - RADIUS,
          position: "absolute",
          top: stop.y - RADIUS,
          width: RADIUS * 2,
        }}
      />
      {copy.logo}
    </AbsoluteFill>
  );
};
