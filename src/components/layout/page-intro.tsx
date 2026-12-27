import { motion } from "motion/react";
import type { ReactNode } from "react";

import {
  pageIntroAnimate,
  pageIntroInitial,
  pageIntroTransition,
} from "@/lib/motion";

interface PageIntroProps {
  children: ReactNode;
  className?: string;
  /** Anchors a guided-tour step to the block this brings in. */
  tourStepId?: string;
}

/**
 * A block arriving with the screen it belongs to.
 *
 * Mount-only, on purpose. Nothing animates on the way *out*, so leaving a
 * screen is never held up by a transition - which matters most on the entry
 * page, where the exit path flushes autosave and reconciles attachments.
 *
 * Every block on a screen arrives together: see `pageIntroInitial`.
 */
export const PageIntro = ({
  children,
  className,
  tourStepId,
}: PageIntroProps) => (
  <motion.div
    animate={pageIntroAnimate}
    className={className}
    data-tour-step-id={tourStepId}
    initial={pageIntroInitial}
    transition={pageIntroTransition}
  >
    {children}
  </motion.div>
);
