import type { ReactNode } from "react";

interface SettingsSectionProps {
  children: ReactNode;
  description?: string;
  title: string;
  /** Anchors a guided-tour step to this section. */
  tourStepId?: string;
}

/**
 * A titled block of settings rows: a heading, a line saying why, and one sheet
 * holding the rows.
 *
 * One sheet for the whole group, so a long page of decisions reads as a handful
 * of things rather than as thirty lines. Nothing inside it may draw a frame of
 * its own: rows are told apart by a hairline and that is all.
 *
 * Shared by the settings page and the AI page rather than written twice. The
 * two screens are the same kind of screen - a column of decisions, read down
 * the same edge - and the AI page had drifted into one unlabelled card holding
 * everything, which is what a heading exists to prevent.
 */
export const SettingsSection = ({
  children,
  description,
  tourStepId,
  title,
}: SettingsSectionProps) => (
  <section data-tour-step-id={tourStepId}>
    <h2 className="section-title">{title}</h2>
    {description ? (
      <p className="text-body-sm text-muted-foreground mt-0.5 max-w-prose text-pretty">
        {description}
      </p>
    ) : null}
    <div className="divide-hairline border-border bg-card mt-3.5 divide-y rounded-xl border px-5">
      {children}
    </div>
  </section>
);
