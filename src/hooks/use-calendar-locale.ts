import { useMemo } from "react";
import { useTranslation } from "react-i18next";

/**
 * Everything react-day-picker would otherwise say in English.
 *
 * Two halves of one job. `formatters` is what is drawn, `labels` is what is
 * read out - and the second was missing, so a screen reader met "Go to the Next
 * Month" and "Sunday, December 27th" in the middle of an Italian page.
 *
 * `Intl` rather than a date library's locale objects, because the catalogue
 * offers more languages than any one import would cover, and it is what every
 * other date in Wattle is already written with.
 *
 * Shared by the two places a date is picked, so they cannot drift apart.
 */
export const useCalendarLocale = () => {
  const { i18n, t } = useTranslation();

  return useMemo(() => {
    const format = (options: Intl.DateTimeFormatOptions) => {
      const formatter = new Intl.DateTimeFormat(i18n.language, options);
      return (date: Date) => formatter.format(date);
    };
    const month = format({ month: "long" });
    const year = format({ year: "numeric" });
    const caption = (date: Date) => `${month(date)} ${year(date)}`;

    return {
      formatters: {
        formatCaption: caption,
        formatMonthDropdown: format({ month: "short" }),
        formatWeekdayName: format({ weekday: "short" }),
        formatYearDropdown: year,
      },
      labels: {
        labelDayButton: format({
          day: "numeric",
          month: "long",
          weekday: "long",
          year: "numeric",
        }),
        labelGrid: caption,
        labelMonthDropdown: () => t("month"),
        labelNav: () => t("calendar"),
        labelNext: () => t("next"),
        labelPrevious: () => t("previous"),
        labelWeekday: format({ weekday: "long" }),
        labelYearDropdown: () => t("year"),
      },
    };
  }, [i18n.language, t]);
};
