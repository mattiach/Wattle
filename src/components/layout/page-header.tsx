import { ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";

import { usePageTitle } from "@/hooks/use-page-title";
import { PageIntro } from "@/components/layout/page-intro";
import { ButtonLink } from "@/components/ui/button";

interface PageHeaderProps {
  /** Controls for the screen itself, pulled to the right of the title. */
  actions?: ReactNode;
  /** Where the way back leads, in words. Required whenever `backTo` is given. */
  backLabel?: string;
  /** Where the way back leads. Absent on a screen that is its own root. */
  backTo?: string;
  /**
   * One or two sentences on what this screen is for, under everything else.
   *
   * Every screen has one except the home screen, which opens on a greeting: an
   * application explaining its front door to someone already standing in it is
   * the definition of talking over the journal.
   */
  description?: string;
  /** Under the title, never over it. */
  subtitle?: ReactNode;
  /** Absent while a screen is still loading: the header stands empty. */
  title?: ReactNode;
  /** Anchors a guided-tour step to the title. */
  titleTourId?: string;
}

/**
 * The masthead every screen in the application opens with.
 *
 * What this is, then where it sits, then what it is for - and beside the title,
 * always in the same corner, the one thing the screen is for doing. The action
 * shares the title's line rather than the block's, so it stays level with the
 * heading however long the description under it runs in a given language.
 *
 * No rule underneath. The size of the title and the space below it already say
 * where the header ends, and a line drawn under every heading in an application
 * stops meaning anything by the third one.
 */
export const PageHeader = ({
  actions,
  backLabel,
  backTo,
  description,
  subtitle,
  title,
  titleTourId,
}: PageHeaderProps) => {
  usePageTitle(typeof title === "string" ? title : undefined);

  return (
    <PageIntro className={backTo ? "pt-7" : "pt-12"}>
      {/* Above the title and named, so that everything under it - title, date,
        description, page - starts on the one edge. An arrow on the title's own
        line pushed the title off it and left the reader to guess where it led.
        Pulled left by its own padding, so the arrow is what lands there. */}
      {backTo ? (
        <ButtonLink
          className="text-muted-foreground mb-3 -ml-3"
          size="sm"
          to={backTo}
          variant="ghost"
        >
          <ArrowLeft />
          {backLabel}
        </ButtonLink>
      ) : null}
      <div className="flex items-center justify-between gap-6">
        {title ? (
          <h1
            className="font-heading text-display text-foreground min-w-0 font-semibold text-balance wrap-break-word"
            data-tour-step-id={titleTourId}
          >
            {title}
          </h1>
        ) : null}
        {actions ? (
          <div className="ml-auto flex shrink-0 items-center gap-1">
            {actions}
          </div>
        ) : null}
      </div>
      {subtitle ? (
        <p className="text-body-sm text-muted-foreground mt-1">{subtitle}</p>
      ) : null}
      {description ? (
        <p className="text-body-sm text-muted-foreground mt-2 max-w-prose text-pretty">
          {description}
        </p>
      ) : null}
    </PageIntro>
  );
};
