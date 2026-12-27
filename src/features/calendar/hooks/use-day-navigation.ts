import type { FocusEvent, KeyboardEvent } from "react";
import { useState } from "react";

import { fromCalendarDate, toCalendarDate } from "@/lib/dates";

const DAYS_IN_WEEK = 7;

/** Monday first, as every week in the application is drawn. */
const weekdayIndex = (date: Date) => (date.getDay() + 6) % DAYS_IN_WEEK;

/** How many days a key moves by, or `null` for a key that is not ours. */
const stepFor = (key: string, from: Date): number | null => {
  switch (key) {
    case "ArrowLeft":
      return -1;
    case "ArrowRight":
      return 1;
    case "ArrowUp":
      return -DAYS_IN_WEEK;
    case "ArrowDown":
      return DAYS_IN_WEEK;
    case "Home":
      return -weekdayIndex(from);
    case "End":
      return DAYS_IN_WEEK - 1 - weekdayIndex(from);
    default:
      return null;
  }
};

interface DayNavigationArgs {
  first: string;
  last: string;
  selected: string | null;
  today: string;
}

/**
 * One stop on the Tab key for a whole calendar, and arrows inside it.
 *
 * Every day is a button, so a year was three hundred and sixty-five presses of
 * Tab between the controls above it and the entries below. The grid is now one
 * stop - on the day last visited, else the chosen one, else today, else the
 * first - and the arrows move the way they do in every other calendar: a day
 * sideways, a week up or down, Home and End to the ends of the week.
 *
 * Spread what this returns on a day's button, which must carry its date as
 * `data-date` and stand somewhere inside an element marked `data-day-grid`.
 */
export const useDayNavigation = ({
  first,
  last,
  selected,
  today,
}: DayNavigationArgs) => {
  const [visited, setVisited] = useState<string | null>(null);

  // Calendar dates compare correctly as text, which is the point of the format.
  const isShown = (date: string | null): date is string =>
    date !== null && date >= first && date <= last;
  const tabStop = [visited, selected, today].find(isShown) ?? first;

  const handleFocus = (event: FocusEvent<HTMLButtonElement>) => {
    setVisited(event.currentTarget.dataset.date ?? null);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const { date } = event.currentTarget.dataset;
    if (!date || event.altKey || event.ctrlKey || event.metaKey) {
      return;
    }
    const target = fromCalendarDate(date);
    const step = stepFor(event.key, target);
    if (step === null) {
      return;
    }
    event.preventDefault();
    target.setDate(target.getDate() + step);
    event.currentTarget
      .closest("[data-day-grid]")
      ?.querySelector<HTMLButtonElement>(
        `[data-date="${toCalendarDate(target)}"]`
      )
      ?.focus();
  };

  return (date: string) => ({
    "data-date": date,
    onFocus: handleFocus,
    onKeyDown: handleKeyDown,
    tabIndex: date === tabStop ? 0 : -1,
  });
};
