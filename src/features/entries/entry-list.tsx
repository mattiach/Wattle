import { Trash2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useId } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { Button } from "@/components/ui/button";
import { fromCalendarDate } from "@/lib/dates";
import { springTransition } from "@/lib/motion";
import { cn } from "@/lib/utils";
import type { EntrySummary } from "@/redux/slices/entries/entries.types";
import { paths } from "@/routing/paths";

/**
 * A row arriving and a row leaving, the same way a spark does on its own page.
 *
 * Enter rises; exit fades and settles back, and the rows below glide up to
 * close the gap rather than jumping into it. Both read correctly as pure
 * opacity when the operating system asks for reduced motion.
 */
const rowInitial = { opacity: 0, y: 8 };
const rowAnimate = { opacity: 1, y: 0 };
const rowExit = { opacity: 0, scale: 0.97 };

/**
 * Consecutive entries split into the months they belong to.
 *
 * Exported because the spark archive groups the same way: one pattern, two
 * lists, and the same `YYYY-MM` key feeding the same month heading.
 */
export const groupByMonth = (entries: EntrySummary[]) => {
  const groups: { entries: EntrySummary[]; key: string }[] = [];
  for (const entry of entries) {
    const key = entry.entryDate.slice(0, 7);
    const currentGroup = groups.at(-1);
    if (currentGroup?.key === key) {
      currentGroup.entries.push(entry);
    } else {
      groups.push({ entries: [entry], key });
    }
  }
  return groups;
};

/**
 * The date rail every list of entries is read against: the day at reading
 * size, and the finer detail under it.
 *
 * Exported because search results are the same list answering a different
 * question - one rail, so a row is placed in time the same way whether it was
 * browsed to or searched for.
 */
export const EntryDateRail = ({
  entry,
  repeated = false,
  showMonth = false,
}: {
  entry: EntrySummary;
  /**
   * True when the row above this one is already filed under the same day. A day
   * is written once and then held: repeating "19 / Tuesday" down a column of
   * entries written on the same afternoon is the list saying the same thing
   * three times. The rail keeps its width, so the writing stays in one line.
   */
  repeated?: boolean;
  /**
   * Ranked results are not grouped under a month heading, so there the rail
   * has to name the month itself - a bare day number would place a row in no
   * particular one.
   */
  showMonth?: boolean;
}) => {
  const { i18n } = useTranslation();

  if (repeated) {
    return <div />;
  }

  const date = fromCalendarDate(entry.entryDate);

  // No clock. The hour an entry was last touched is not how anyone finds it
  // again, and it made a second entry on the same day look like a different
  // day at a glance.
  const caption = new Intl.DateTimeFormat(
    i18n.language,
    showMonth ? { month: "short", year: "numeric" } : { weekday: "long" }
  ).format(date);

  return (
    <div>
      <p className="font-heading text-foreground text-title leading-none font-semibold tabular-nums">
        {new Intl.DateTimeFormat(i18n.language, { day: "numeric" }).format(
          date
        )}
      </p>
      {/* The date rail never wraps: a two-line weekday would make a row taller
          than the writing in it. */}
      <p className="caption mt-1.5 truncate first-letter:uppercase">
        {caption}
      </p>
    </div>
  );
};

/** The grid a row is laid out on: the date rail, then the writing. */
export const ENTRY_ROW_GRID =
  "grid grid-cols-[4.75rem_minmax(0,1fr)] gap-4 sm:grid-cols-[6rem_minmax(0,1fr)]";

/**
 * A row of the journal, wherever it is listed.
 *
 * Neither boxed nor ruled: a page of a diary is one sheet with days written
 * down it, and the numerals in the rail already say where each one starts. The
 * row lights up whole under the pointer, because the whole of it is the link;
 * its surface reaches past the column so the writing never moves off the edge.
 */
export const ENTRY_ROW_LINK =
  "group -mx-3 rounded-lg px-3 py-4 outline-none transition-colors duration-150 hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring";

export const ENTRY_ROW_TITLE =
  "font-serif font-semibold text-foreground text-section text-pretty";

interface EntryRowProps {
  entry: EntrySummary;
  onDelete: (entry: EntrySummary) => void;
  /** The row above is filed under the same day, so this one does not say it. */
  repeated?: boolean;
}

const EntryRow = ({ entry, onDelete, repeated }: EntryRowProps) => {
  const { t } = useTranslation();
  const titleId = useId();

  const handleConfirmDelete = useCallback(() => {
    onDelete(entry);
  }, [entry, onDelete]);

  // The delete control is a sibling of the link, never a child: an interactive
  // element cannot be nested inside an anchor. It sits in the row's top-right
  // corner, which the writing keeps clear with its own right padding.
  return (
    <motion.li
      animate={rowAnimate}
      className="group/row relative"
      exit={rowExit}
      initial={rowInitial}
      // `layout="position"` rather than full layout: only the offsets are
      // animated when a neighbour leaves, so a long timeline never re-measures
      // every card's box on every frame.
      layout="position"
      transition={springTransition}
    >
      <Link
        className={cn(ENTRY_ROW_LINK, ENTRY_ROW_GRID)}
        to={paths.entries.detail.getHref(entry.id)}
      >
        <EntryDateRail entry={entry} repeated={repeated} />

        <div className="min-w-0 pr-10">
          <h3 className={ENTRY_ROW_TITLE} id={titleId}>
            {entry.title || (
              <span className="text-faint italic">{t("untitled")}</span>
            )}
          </h3>
          {entry.preview ? (
            <p className="text-body-sm text-muted-foreground mt-1 line-clamp-2">
              {entry.preview}
            </p>
          ) : null}
        </div>
      </Link>

      <ConfirmDialog
        confirmLabel={t("delete")}
        description={t("deleteEntryConfirm")}
        onConfirm={handleConfirmDelete}
        title={t("deleteEntry")}
        trigger={
          <Button
            aria-describedby={titleId}
            aria-label={t("deleteEntry")}
            className="text-muted-foreground ease-out-soft hover:text-destructive absolute top-3 right-0 opacity-0 transition-opacity duration-200 group-focus-within/row:opacity-100 group-hover/row:opacity-100 focus-visible:opacity-100"
            size="icon-sm"
            type="button"
            variant="destructiveGhost"
          />
        }
      >
        <Trash2 />
      </ConfirmDialog>
    </motion.li>
  );
};

interface EntryListProps {
  entries: EntrySummary[];
  onDelete: (entry: EntrySummary) => void;
}

export const EntryList = ({ entries, onDelete }: EntryListProps) => {
  const { i18n } = useTranslation();

  return (
    <div className="flex flex-col gap-10">
      {groupByMonth(entries).map((group) => (
        <section key={group.key}>
          <h2 className="section-title mb-2 first-letter:uppercase">
            {new Intl.DateTimeFormat(i18n.language, {
              month: "long",
              year: "numeric",
            }).format(new Date(`${group.key}-01T00:00:00`))}
          </h2>
          <ul className="flex flex-col">
            {/* `initial={false}`: a page of entries that was already there
                does not animate in. Only what actually arrives or leaves
                afterwards moves, which is the only thing worth saying. */}
            <AnimatePresence initial={false}>
              {group.entries.map((entry, index) => (
                <EntryRow
                  entry={entry}
                  key={entry.id}
                  onDelete={onDelete}
                  repeated={
                    group.entries[index - 1]?.entryDate === entry.entryDate
                  }
                />
              ))}
            </AnimatePresence>
          </ul>
        </section>
      ))}
    </div>
  );
};
