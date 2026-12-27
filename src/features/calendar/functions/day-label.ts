import type { TFunction } from "i18next";

/**
 * A day of the calendar as a sentence: which day, and what was written on it.
 *
 * The grid says the second half in colour and in marks, which is nothing at all
 * to somebody who cannot see them. A kind with nothing in it is left out, so a
 * quiet day is only its date and a year of them is not a year of zeroes.
 */
export const dayLabel = (
  t: TFunction,
  day: string,
  { entries, sparks }: { entries: number; sparks: number }
): string =>
  [
    day,
    entries > 0 ? t("entryCount", { count: entries }) : "",
    sparks > 0 ? t("sparkCount", { count: sparks }) : "",
  ]
    .filter(Boolean)
    .join(", ");
