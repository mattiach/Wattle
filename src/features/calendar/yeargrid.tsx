import { dayLabel } from "@/features/calendar/functions/day-label";
import { useDayNavigation } from "@/features/calendar/hooks/use-day-navigation";
import { cn } from "@/lib/utils";
import { daysInMonth, leadingBlanks, toCalendarDate } from "@/lib/dates";
import { useTranslation } from "react-i18next";
import type { DayTally } from "./month-grid";
import { blankCells, EMPTY_TALLY } from "./month-grid";

/** Nothing written: the faintest wash of ink, so it is a square and not a gap. */
const EMPTY_FILL = "bg-foreground/7";

/**
 * Density as saturation, the way the month view says it with lines: three
 * entries reads as full in both, so a busy day looks the same either way.
 *
 * One colour at three alphas. `--primary` rather than `--wattle`, because this
 * is a filled area and not a mark: the default palette's yellow has to be taken
 * down to ochre to be legible as a two-pixel line, and does not here.
 *
 * The empty square is ink instead of a fourth alpha, so that a day with nothing
 * on it is a different colour from a day with a little, not a paler version of
 * the same one.
 */
const DENSITY_FILLS = [
  EMPTY_FILL,
  "bg-primary/35",
  "bg-primary/65",
  "bg-primary",
];

/**
 * The same three steps in the spark colour.
 *
 * A day holding both is painted as an entry day: entries are the longer
 * writing, and a square can only be one colour. The month view, where a day is
 * a row of lines rather than one square, is where both show at once.
 *
 * `--assist` is the second voice every theme defines, and never a chart slot:
 * those are categorical, nothing orders them by lightness, and a ramp built out
 * of them runs backwards wherever a palette happens to.
 */
const SPARK_FILLS = [EMPTY_FILL, "bg-assist/35", "bg-assist/65", "bg-assist"];

const densityFill = (tally: DayTally) => {
  const total = tally.entries + tally.sparks;
  const fills = tally.entries > 0 ? DENSITY_FILLS : SPARK_FILLS;
  return fills[Math.min(total, fills.length - 1)];
};

/** Today's mark, in whichever ink can be seen on the square it stands in. */
const todayMark = (tally: DayTally) => {
  const total = tally.entries + tally.sparks;
  if (total < 2) {
    return "bg-foreground";
  }
  return tally.entries > 0 ? "bg-primary-foreground" : "bg-background";
};

interface YearGridProps {
  counts: Record<string, DayTally>;
  onSelect: (date: string) => void;
  selected: string | null;
  today: string;
  year: number;
}

export const YearGrid = ({
  counts,
  onSelect,
  selected,
  today,
  year,
}: YearGridProps) => {
  const { i18n, t } = useTranslation();
  const monthName = new Intl.DateTimeFormat(i18n.language, { month: "long" });
  const dayName = new Intl.DateTimeFormat(i18n.language, {
    day: "numeric",
    month: "long",
  });

  const navigationFor = useDayNavigation({
    first: `${year}-01-01`,
    last: `${year}-12-31`,
    selected,
    today,
  });

  return (
    // Twelve small blocks rather than twelve wide ones: a year is read at a
    // glance, so the columns get denser instead of the squares getting bigger.
    <div
      className="grid grid-cols-[repeat(auto-fill,minmax(10.5rem,1fr))] gap-x-3 gap-y-6"
      data-day-grid
    >
      {Array.from({ length: 12 }, (_outer, month) => {
        const blanks = leadingBlanks(year, month);
        const dates = Array.from(
          { length: daysInMonth(year, month) },
          (_ignored, dayOffset) =>
            toCalendarDate(new Date(year, month, dayOffset + 1))
        );

        let total = 0;
        for (const date of dates) {
          const tally = counts[date] ?? EMPTY_TALLY;
          total += tally.entries + tally.sparks;
        }

        return (
          <section
            className="w-fit"
            key={monthName.format(new Date(year, month, 1))}
          >
            {/* The month's own total, so a year reads as a year and not just
                as twelve blocks of squares. */}
            <div className="mb-1.5 flex items-baseline justify-between gap-2">
              <h3 className="text-meta text-foreground font-medium first-letter:uppercase">
                {monthName.format(new Date(year, month, 1))}
              </h3>
              {total > 0 ? (
                <span className="caption tabular-nums">{total}</span>
              ) : null}
            </div>
            {/* Fixed tracks: the block keeps its size whatever the column it
                lands in, so the year never grows to fill the page. The track is
                the target and the square is drawn inside it, so a day is 24px to
                aim at without the squares closing up into a solid block. */}
            <div className="-mx-0.75 grid grid-cols-[repeat(7,1.5rem)]">
              {blankCells(blanks, `year-${month}`).map((blankId) => (
                <span key={blankId} />
              ))}
              {dates.map((date, dayOffset) => {
                const tally = counts[date] ?? EMPTY_TALLY;
                const handleClick = () => {
                  onSelect(date);
                };
                return (
                  <button
                    {...navigationFor(date)}
                    aria-current={today === date ? "date" : undefined}
                    aria-label={dayLabel(
                      t,
                      dayName.format(new Date(year, month, dayOffset + 1)),
                      tally
                    )}
                    aria-pressed={selected === date}
                    className="group/day flex size-6 items-center justify-center outline-none"
                    key={date}
                    onClick={handleClick}
                    type="button"
                  >
                    <span
                      className={cn(
                        "group-hover/day:ring-input group-focus-visible/day:ring-ring flex size-4.5 items-center justify-center rounded-sm transition-shadow duration-150 group-hover/day:ring-1 group-focus-visible/day:ring-2",
                        densityFill(tally),
                        // Today is a marker inside the cell and selection is a
                        // ring around it, so the two compose.
                        selected === date &&
                          "ring-foreground group-hover/day:ring-foreground ring-2 group-hover/day:ring-2"
                      )}
                    >
                      {today === date ? (
                        <span
                          className={cn(
                            "size-1.5 rounded-full",
                            todayMark(tally)
                          )}
                        />
                      ) : null}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
};
