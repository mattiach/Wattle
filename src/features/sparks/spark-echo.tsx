import { X } from "lucide-react";
import { motion } from "motion/react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { relativeDaysAgo } from "@/lib/dates";
import {
  arrivalAnimate,
  arrivalInitial,
  arrivalTransition,
} from "@/lib/motion";
import type { SparkEcho as SparkEchoModel } from "@/redux/slices/entries/entries.types";
import { paths } from "@/routing/paths";

interface SparkEchoProps {
  echo: SparkEchoModel | null;
  onDismiss: () => void;
}

/**
 * One older spark, returned.
 *
 * Deliberately not On This Day. A memory is about a date coming round again
 * and says "one year ago"; this is about something a person left for
 * themselves and says how long ago in plain relative time. Two mechanisms, two
 * meanings - and never both on the same screen, so the home page cannot turn
 * into a wall of looking back.
 *
 * It recedes: the memory foreground on a barely-tinted surface, and the slant
 * every spark is read back in, so it is still visibly a spark. It arrives once, on mount, with a fade
 * and six pixels of rise - which is meaningful when reduced motion strips the
 * movement away and leaves the fade.
 */
export const SparkEcho = ({ echo, onDismiss }: SparkEchoProps) => {
  const { i18n, t } = useTranslation();

  if (!echo) {
    return null;
  }

  return (
    <motion.section
      animate={arrivalAnimate}
      initial={arrivalInitial}
      transition={arrivalTransition}
    >
      <div className="mb-3 flex items-center justify-between gap-4">
        <h2 className="section-title">{t("sparkEchoLead")}</h2>
        <Button
          aria-label={t("dismiss")}
          className="text-muted-foreground -mr-2"
          onClick={onDismiss}
          size="icon-sm"
          variant="ghost"
        >
          <X />
        </Button>
      </div>
      <Link
        className="group focus-visible:ring-ring block rounded-lg outline-none focus-visible:ring-2"
        to={paths.sparks.detail.getHref(echo.id)}
      >
        <Card className="bg-memory-surface group-hover:bg-accent border-transparent p-5 transition-colors duration-150">
          <p className="text-body text-foreground font-serif leading-relaxed text-pretty italic">
            {echo.preview}
          </p>
          <p className="text-memory text-meta mt-2 first-letter:uppercase">
            {relativeDaysAgo(i18n.language, echo.daysAgo)}
          </p>
        </Card>
      </Link>
    </motion.section>
  );
};
