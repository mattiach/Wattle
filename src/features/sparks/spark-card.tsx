import { SquarePen, Trash2 } from "lucide-react";
import { useCallback, useId } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { Button, ButtonLink } from "@/components/ui/button";
import { fromCalendarDate } from "@/lib/dates";
import type { EntrySummary } from "@/redux/slices/entries/entries.types";
import { paths } from "@/routing/paths";

interface SparkCardProps {
  onDelete: (spark: EntrySummary) => void;
  spark: EntrySummary;
}

/**
 * A spark as it is read back: a fragment, not a miniature entry.
 *
 * No title row, because a spark has no title, and no frame, because one line
 * does not need a box to hold it: the words in the slanted hand every spark is
 * read back in, and under them the day they were caught. The whole of it opens
 * the spark's own page, and lights up whole to say so.
 *
 * The lock that used to sit on past sparks is gone. It implied an immutability
 * nothing in the database enforced, and it sat beside an Edit button, which is
 * the worst of both: either a spark is editable or it is not, and it is.
 */
export const SparkCard = ({ onDelete, spark }: SparkCardProps) => {
  const { i18n, t } = useTranslation();
  const textId = useId();

  const handleConfirmDelete = useCallback(() => {
    onDelete(spark);
  }, [onDelete, spark]);

  // Both controls are siblings of the link, never children: an interactive
  // element cannot be nested inside an anchor.
  // The caller owns the list item, so the card can be wrapped in whatever the
  // surface needs - a plain `li` in the archive, an animated one on the sparks
  // page - without this component knowing about either.
  return (
    <div className="group/row relative h-full">
      <Link
        className="hover:bg-muted focus-visible:ring-ring -mx-3 block h-full rounded-lg px-3 py-3.5 transition-colors duration-150 outline-none focus-visible:ring-2"
        to={paths.sparks.detail.getHref(spark.id)}
      >
        <p
          className="text-body text-foreground font-serif leading-relaxed text-pretty italic"
          id={textId}
        >
          {spark.preview}
        </p>
        <p className="caption mt-1">
          {new Intl.DateTimeFormat(i18n.language, {
            day: "numeric",
            month: "short",
          }).format(fromCalendarDate(spark.entryDate))}
        </p>
      </Link>

      <div className="ease-out-soft absolute right-0 bottom-2 flex items-center gap-0.5 opacity-0 transition-opacity duration-200 group-focus-within/row:opacity-100 group-hover/row:opacity-100 focus-within:opacity-100">
        <ButtonLink
          aria-describedby={textId}
          aria-label={t("edit")}
          className="text-muted-foreground"
          size="icon-sm"
          to={paths.sparks.detail.getHref(spark.id, true)}
          variant="ghost"
        >
          <SquarePen />
        </ButtonLink>
        <ConfirmDialog
          confirmLabel={t("delete")}
          description={t("deleteSparkConfirm")}
          onConfirm={handleConfirmDelete}
          title={t("deleteSpark")}
          trigger={
            <Button
              aria-describedby={textId}
              aria-label={t("deleteSpark")}
              className="text-muted-foreground hover:text-destructive"
              size="icon-sm"
              type="button"
              variant="destructiveGhost"
            />
          }
        >
          <Trash2 />
        </ConfirmDialog>
      </div>
    </div>
  );
};
