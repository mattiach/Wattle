import { useTranslation } from "react-i18next";

import { dayLabel } from "@/features/calendar/functions/day-label";
import { useDayNavigation } from "@/features/calendar/hooks/use-day-navigation";
import { cn } from "@/lib/utils";
import { daysInMonth, leadingBlanks, toCalendarDate } from "@/lib/dates";

/** The days of a week, which is what a row of the sheet has to add up to. */
const DAYS_IN_WEEK = 7;

/** Beyond three, a busier day is just a busier day. */
const MAX_DENSITY_DOTS = 3;

/** Weekday names, Monday first, in the interface language. */
const useWeekdayLabels = (language: string) => {
  const formatter = new Intl.DateTimeFormat(language, { weekday: "short" });
  // Any known Monday will do; only the weekday is read off it.
  const monday = new Date(2024, 0, 1);
  return Array.from({ length: DAYS_IN_WEEK }, (_unused, offset) => ({
    // Labels repeat across a week, so each carries its own identity.
    id: `weekday-${offset}`,
    label: formatter.format(new Date(2024, 0, monday.getDate() + offset)),
  }));
};

/** One dot per piece of writing, each stably identified and kind-tagged. */
const dotIds = (date: string, kind: "entry" | "spark", count: number) =>
  Array.from({ length: Math.max(count, 0) }, (_unused, offset) => ({
    id: `${date}-${kind}-${offset}`,
    kind,
  }));

/** Placeholder cells either side of a month, each stably identified. */
export const blankCells = (count: number, prefix: string) =>
  Array.from(
    { length: count },
    (_unused, offset) => `${prefix}-blank-${offset}`
  );

/**
 * How much was written that day, as the depth of one colour: the same three
 * steps the year view paints, thinned until a number can be read on them.
 *
 * Pages only. A spark is a line, and a line is what it gets under the number;
 * giving it a surface of its own put two colours of tile on one sheet and left
 * the reader to work out which of them meant "busy".
 *
 * Mixed into the page rather than laid over it at an alpha, because a cell is
 * opaque: the rules between the days are the sheet showing through.
 *
 * Whole class names, because Tailwind reads them out of this file as text.
 */
const PAGE_TINTS = [
  "bg-background hover:bg-muted",
  "bg-[color-mix(in_oklab,var(--primary)_24%,var(--background))] hover:bg-[color-mix(in_oklab,var(--primary)_32%,var(--background))]",
  "bg-[color-mix(in_oklab,var(--primary)_40%,var(--background))] hover:bg-[color-mix(in_oklab,var(--primary)_48%,var(--background))]",
  "bg-[color-mix(in_oklab,var(--primary)_56%,var(--background))] hover:bg-[color-mix(in_oklab,var(--primary)_64%,var(--background))]",
];

const dayTint = (entries: number) =>
  PAGE_TINTS[Math.min(entries, PAGE_TINTS.length - 1)];

interface DayCellProps {
  date: string;
  day: number;
  /** Ordinary entries written that day. */
  entries: number;
  isSelected: boolean;
  isToday: boolean;
  /** Which day it is and what it holds, in words. */
  label: string;
  /** Focus and arrow keys, from `useDayNavigation`. */
  navigation: ReturnType<ReturnType<typeof useDayNavigation>>;
  onSelect: (date: string) => void;
  /** Sparks written that day, dotted in their own colour. */
  sparks: number;
}

const DayCell = ({
  entries,
  date,
  day,
  isSelected,
  isToday,
  label,
  navigation,
  onSelect,
  sparks,
}: DayCellProps) => {
  // Entries first, then sparks, so a day reads left to right in the same order
  // whichever it holds more of.
  const dots = [
    ...dotIds(date, "entry", entries),
    ...dotIds(date, "spark", sparks),
  ].slice(0, MAX_DENSITY_DOTS);
  const count = entries + sparks;

  const handleClick = () => {
    onSelect(date);
  };

  return (
    <button
      {...navigation}
      aria-current={isToday ? "date" : undefined}
      aria-label={label}
      aria-pressed={isSelected}
      className={cn(
        // A fixed row height, not a ratio: the column can then be as wide as
        // the composition wants without the month growing taller for it.
        "focus-visible:ring-ring relative flex h-17 flex-col items-start justify-between p-2 transition-colors duration-150 outline-none focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-inset",
        dayTint(entries),
        // A ring, because the fill is already saying how much was written, and
        // inside the cell, because the sheet has no gaps for one to sit in.
        isSelected && "ring-foreground z-10 ring-2 ring-inset"
      )}
      onClick={handleClick}
      type="button"
    >
      <span
        className={cn(
          "text-muted-foreground text-body-sm flex h-6 min-w-6 items-center justify-center rounded-md px-1 leading-none tabular-nums",
          count > 0 && "text-foreground font-medium",
          isToday && "bg-foreground text-background font-semibold"
        )}
      >
        {day}
      </span>
      {/* Density without a score: a short line for each thing written, as it
          would look from across the room. A spark's line is `--assist` rather than the journal's own accent, so
          the two kinds are told apart without a legend or a second grid. It
          used to be `--chart-3`, which is a categorical slot no theme picks
          for legibility: in clay and umber it landed within 1.2 of the page
          and the mark simply was not there. */}
      <span className="flex h-0.75 items-center gap-0.75 px-1">
        {dots.map((dot) => (
          <span
            className={cn(
              "h-0.75 w-3 rounded-full",
              dot.kind === "spark" ? "bg-assist" : "bg-wattle"
            )}
            key={dot.id}
          />
        ))}
      </span>
    </button>
  );
};

/** What a day holds, split by kind. */
export interface DayTally {
  entries: number;
  sparks: number;
}

/** Nothing written, which is most days. */
export const EMPTY_TALLY: DayTally = { entries: 0, sparks: 0 };

interface MonthGridProps {
  counts: Record<string, DayTally>;
  month: number;
  onSelect: (date: string) => void;
  selected: string | null;
  today: string;
  year: number;
}

export const MonthGrid = ({
  counts,
  month,
  onSelect,
  selected,
  today,
  year,
}: MonthGridProps) => {
  const { i18n, t } = useTranslation();
  const weekdays = useWeekdayLabels(i18n.language);
  const blanks = leadingBlanks(year, month);
  const days = daysInMonth(year, month);
  const dayName = new Intl.DateTimeFormat(i18n.language, {
    day: "numeric",
    month: "long",
    weekday: "long",
  });
  const navigationFor = useDayNavigation({
    first: toCalendarDate(new Date(year, month, 1)),
    last: toCalendarDate(new Date(year, month, days)),
    selected,
    today,
  });
  const trailing =
    (DAYS_IN_WEEK - ((blanks + days) % DAYS_IN_WEEK)) % DAYS_IN_WEEK;

  return (
    <div>
      {/* Each day says its own weekday, so the row above is for the eye. */}
      <div aria-hidden="true" className="grid grid-cols-7">
        {weekdays.map((weekday) => (
          <span
            className="caption px-3 pb-2 first-letter:uppercase"
            key={weekday.id}
          >
            {weekday.label}
          </span>
        ))}
      </div>
      {/* One ruled sheet rather than thirty tiles: the gaps are the rules, and
          a day with nothing on it is blank paper instead of a grey box. */}
      <div
        className="border-border bg-border grid grid-cols-7 gap-px overflow-hidden rounded-lg border"
        data-day-grid
      >
        {blankCells(blanks, "month").map((blankId) => (
          <span className="bg-muted" key={blankId} />
        ))}
        {Array.from({ length: days }, (_unused, dayOffset) => {
          const day = dayOffset + 1;
          const date = toCalendarDate(new Date(year, month, day));
          const tally = counts[date] ?? EMPTY_TALLY;
          return (
            <DayCell
              date={date}
              day={day}
              entries={tally.entries}
              isSelected={selected === date}
              isToday={today === date}
              key={date}
              label={dayLabel(
                t,
                dayName.format(new Date(year, month, day)),
                tally
              )}
              navigation={navigationFor(date)}
              onSelect={onSelect}
              sparks={tally.sparks}
            />
          );
        })}
        {blankCells(trailing, "month-end").map((blankId) => (
          <span className="bg-muted" key={blankId} />
        ))}
      </div>
    </div>
  );
};
