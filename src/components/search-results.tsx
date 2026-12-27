import { Trash2 } from "lucide-react";
import { Fragment, useCallback, useId } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { Button } from "@/components/ui/button";
import {
  ENTRY_ROW_GRID,
  ENTRY_ROW_LINK,
  ENTRY_ROW_TITLE,
  EntryDateRail,
} from "@/features/entries/entry-list";
import { cn } from "@/lib/utils";
import type { EntrySummary } from "@/redux/slices/entries/entries.types";
import { paths } from "@/routing/paths";

/** Where a result leads, which is decided entirely by what kind of writing it
 * is. Three surfaces, one list. */
const letterAwarePath = (entry: EntrySummary): string => {
  if (entry.kind === "letter") {
    return paths.letters.detail.getHref(entry.id);
  }
  if (entry.kind === "spark") {
    return paths.sparks.detail.getHref(entry.id);
  }
  return paths.entries.detail.getHref(entry.id);
};

/**
 * The markers SQLite's `snippet()` wraps each matching run in. Control
 * characters, so nothing a person could write into their journal is mistaken
 * for a highlight.
 */
const HIGHLIGHT_OPEN = "\u0002";
const HIGHLIGHT_CLOSE = "\u0003";

/**
 * Splits a snippet into plain and matched runs.
 *
 * Splitting on the markers rather than injecting HTML: the entry's own words go
 * into the document as text, never as markup.
 */
interface SnippetPart {
  isMatch: boolean;
  /** Where the run starts in the snippet, which is its stable identity. */
  offset: number;
  text: string;
}

const toHighlightedParts = (snippet: string): SnippetPart[] => {
  const parts: SnippetPart[] = [];
  let offset = 0;

  for (const [index, chunk] of snippet.split(HIGHLIGHT_OPEN).entries()) {
    if (index === 0) {
      if (chunk) {
        parts.push({ isMatch: false, offset, text: chunk });
        offset += chunk.length;
      }
      continue;
    }
    const [matched = "", rest = ""] = chunk.split(HIGHLIGHT_CLOSE);
    parts.push({ isMatch: true, offset, text: matched });
    offset += matched.length;
    if (rest) {
      parts.push({ isMatch: false, offset, text: rest });
      offset += rest.length;
    }
  }

  return parts;
};

/**
 * A snippet with its matching runs marked. Exported because the spark archive
 * searches the same index and must highlight it the same way - one
 * implementation, two surfaces.
 */
export const Snippet = ({
  className,
  snippet,
}: {
  className?: string;
  snippet: string;
}) => (
  <p
    className={
      className ?? "text-body-sm text-muted-foreground mt-2 leading-relaxed"
    }
  >
    {toHighlightedParts(snippet).map((part) => (
      <Fragment key={part.offset}>
        {part.isMatch ? (
          <mark className="bg-primary/30 text-foreground rounded-[0.2rem] px-0.5">
            {part.text}
          </mark>
        ) : (
          part.text
        )}
      </Fragment>
    ))}
  </p>
);

/** The title at the top of a row, for the one kind of writing that has one. */
const RowHeading = ({ entry }: { entry: EntrySummary }) => {
  const { t } = useTranslation();

  if (entry.kind !== "entry") {
    return null;
  }

  return (
    <h3 className={ENTRY_ROW_TITLE}>
      {entry.title || (
        <span className="text-faint italic">{t("untitled")}</span>
      )}
    </h3>
  );
};

interface EntryResultRowProps {
  entry: EntrySummary;
  /** Left off where a list is only for reading, as the calendar's day is. */
  onDelete?: (entry: EntrySummary) => void;
}

/**
 * One entry as a row with its date rail, whatever its kind.
 *
 * Exported because the calendar's day shows the same thing a search result
 * does - an entry found by asking a question about it - and a day's results
 * should read exactly like the home screen's, down to the spacing.
 */
export const EntryResultRow = ({ entry, onDelete }: EntryResultRowProps) => {
  const { t } = useTranslation();
  const writingId = useId();
  const isSpark = entry.kind === "spark";
  // An opened letter, found by searching for what it said. It reaches this list
  // through its own index and only once it has actually been read - a sealed
  // letter has no text to find, and a draft is deliberately kept out.
  const isLetter = entry.kind === "letter";

  const handleConfirmDelete = useCallback(() => {
    onDelete?.(entry);
  }, [entry, onDelete]);

  // Neither a spark nor a letter has a title above its text, and both are
  // prose, so they are set in the face they were written in.
  const bodyClassName = cn(
    "text-body-sm",
    isSpark || isLetter
      ? "text-foreground font-serif italic"
      : "text-muted-foreground mt-1"
  );

  // Same shape as the browse list, date rail included: a result is a row of
  // the same timeline, so it is placed in time the same way rather than
  // carrying its date inside the writing. The delete control is a sibling of the
  // link, never a child, because an interactive element cannot nest inside an
  // anchor.
  return (
    <li className="group/row relative">
      <Link
        className={cn(ENTRY_ROW_LINK, ENTRY_ROW_GRID)}
        to={letterAwarePath(entry)}
      >
        <EntryDateRail entry={entry} showMonth />

        <div className="min-w-0 pr-10" id={writingId}>
          <RowHeading entry={entry} />
          {entry.snippet ? (
            <Snippet className={bodyClassName} snippet={entry.snippet} />
          ) : null}
          {/* Nothing was asked, so nothing is highlighted: the stored preview
              is the same opening words the snippet would have shown. */}
          {!entry.snippet && entry.preview ? (
            <p className={cn(bodyClassName, "line-clamp-2")}>{entry.preview}</p>
          ) : null}
          {/* Neither a spark nor a letter has a title, so each says its kind
              in a word - after what it says, which is what was searched for. */}
          {isSpark || isLetter ? (
            <p className="caption mt-1">
              {isSpark ? t("sparkResultLabel") : t("letterResultLabel")}
            </p>
          ) : null}
        </div>
      </Link>

      {/* Absent for a letter, never disabled: an opened letter cannot be
          deleted at all, and a control that only refuses is a reproach. */}
      {onDelete && !isLetter ? (
        <ConfirmDialog
          confirmLabel={t("delete")}
          description={
            isSpark ? t("deleteSparkConfirm") : t("deleteEntryConfirm")
          }
          onConfirm={handleConfirmDelete}
          title={isSpark ? t("deleteSpark") : t("deleteEntry")}
          trigger={
            <Button
              aria-describedby={writingId}
              aria-label={isSpark ? t("deleteSpark") : t("deleteEntry")}
              className="text-muted-foreground ease-out-soft hover:text-destructive absolute top-3 right-0 opacity-0 transition-opacity duration-200 group-focus-within/row:opacity-100 group-hover/row:opacity-100 focus-visible:opacity-100"
              size="icon-sm"
              type="button"
              variant="destructiveGhost"
            />
          }
        >
          <Trash2 />
        </ConfirmDialog>
      ) : null}
    </li>
  );
};

interface SearchResultsProps {
  entries: EntrySummary[];
  /** Total matches, which is more than the loaded page while scrolling. */
  matchCount: number | null;
  onDelete: (entry: EntrySummary) => void;
}

/**
 * Results are ranked by relevance, not grouped by month: the question being
 * answered is "where did I write about this", so the best match leads and the
 * snippet says why it matched.
 */
export const SearchResults = ({
  entries,
  matchCount,
  onDelete,
}: SearchResultsProps) => {
  const { t } = useTranslation();

  return (
    <div>
      <p aria-live="polite" className="caption mb-2">
        {t("searchResultCount", { count: matchCount ?? entries.length })}
      </p>
      <ul className="flex flex-col">
        {/* Keyed on the kind as well as the id: entry 4 and letter 4 are
            different rows in different tables, and a bare id would collide. */}
        {entries.map((entry) => (
          <EntryResultRow
            entry={entry}
            key={`${entry.kind}-${entry.id}`}
            onDelete={onDelete}
          />
        ))}
      </ul>
    </div>
  );
};
