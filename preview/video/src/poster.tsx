import { AbsoluteFill, Img, staticFile } from "remotion";
import { colors, fonts } from "./theme";

const LOGO_WIDTH = 1120;
const LOGO_HEIGHT = LOGO_WIDTH * (272 / 770);

/** A dedicated thumbnail frame with a clear, oversized Wattle wordmark. */
export const Poster = () => (
  <AbsoluteFill
    style={{
      alignItems: "center",
      backgroundColor: colors.paper,
      backgroundImage:
        "radial-gradient(ellipse at 50% 43%, oklch(0.99 0.008 85) 0%, oklch(0.967 0.005 85) 62%, oklch(0.92 0.015 82) 100%)",
      color: colors.ink,
      display: "flex",
      flexDirection: "column",
      justifyContent: "center",
      textAlign: "center",
    }}
  >
    <div
      style={{
        alignItems: "center",
        color: colors.wattleInk,
        display: "flex",
        fontFamily: fonts.sans,
        fontSize: 24,
        fontWeight: 600,
        gap: 18,
        letterSpacing: "0.24em",
        marginBottom: 44,
        textTransform: "uppercase",
      }}
    >
      <span
        style={{
          backgroundColor: colors.wattle,
          borderRadius: "50%",
          height: 12,
          width: 12,
        }}
      />
      A private journal
    </div>
    <div
      style={{
        height: LOGO_HEIGHT,
        position: "relative",
        width: LOGO_WIDTH + LOGO_HEIGHT * 0.33,
      }}
    >
      <Img
        src={staticFile("logo.svg")}
        style={{
          height: LOGO_HEIGHT,
          width: LOGO_WIDTH,
        }}
      />
      <div
        style={{
          backgroundColor: colors.wattle,
          borderRadius: "50%",
          height: LOGO_HEIGHT * 0.25,
          left: LOGO_WIDTH + LOGO_HEIGHT * 0.08,
          position: "absolute",
          top: LOGO_HEIGHT * 0.75 - (LOGO_HEIGHT * 0.25) / 2,
          width: LOGO_HEIGHT * 0.25,
        }}
      />
    </div>
    <div
      style={{
        color: colors.ink,
        fontFamily: fonts.serif,
        fontSize: 58,
        fontWeight: 400,
        letterSpacing: "-0.01em",
        marginTop: 50,
      }}
    >
      Keep the moments that make a life yours.
    </div>
    <div
      style={{
        backgroundColor: colors.wattle,
        borderRadius: 2,
        height: 5,
        marginTop: 46,
        width: 96,
      }}
    />
  </AbsoluteFill>
);
