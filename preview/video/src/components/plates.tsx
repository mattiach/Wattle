interface Props {
  readonly colour?: string;
  readonly radius: number;
}

const PLATES = [1, 2, 3, 4, 5, 6, 7] as const;
const PLATE_PX = 2.5;

/** What is behind a sheet or a window, and makes it as thick as a tablet. */
export const Plates = ({ colour = "oklch(0.89 0.012 120)", radius }: Props) =>
  PLATES.map((plate) => (
    <div
      key={plate}
      style={{
        backgroundColor: colour,
        borderRadius: radius,
        inset: 0,
        position: "absolute",
        transform: `translateZ(${-plate * PLATE_PX}px)`,
      }}
    />
  ));
