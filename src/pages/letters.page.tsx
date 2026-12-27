import { Lock, Mail, MailOpen, PenLine } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import { paths } from "@/routing/paths";
import { listLetters } from "@/features/letters/functions/letters";
import { fromCalendarDate } from "@/lib/dates";

import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/layout/page-header";
import { PageIntro } from "@/components/layout/page-intro";
import { ButtonLink } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import type { ReactNode } from "react";
import type { LetterSummary } from "@/features/letters/interfaces/letters";

/** A row that leads somewhere lights up whole, as an entry's does. */
const LETTER_ROW_LINK =
  "-mx-3 block rounded-lg px-3 outline-none transition-colors duration-150 hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring";

/** The same tinted surface the home screen announces it on. */
const LETTER_ROW_ARRIVED =
  "mx-0 mt-2.5 border border-primary/45 bg-primary/15 px-4 hover:bg-primary/25";

/**
 * A sealed letter's row: a date, a length, and nothing else.
 *
 * There is no link on it, because there is nowhere to go. There is no
 * countdown, because a letter with a timer on it is a letter that nags, and no
 * count of how many are waiting, because that is a number presented as
 * progress. What it says is the one true thing it can say without saying
 * anything private: this opens on that day, and it is this long.
 */
const WaitingRow = ({ letter }: { letter: LetterSummary }) => {
  const { i18n, t } = useTranslation();
  const date = new Intl.DateTimeFormat(i18n.language, {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(fromCalendarDate(letter.unlockOn));

  return (
    <div className="flex items-start gap-4 py-3">
      <Lock className="text-memory mt-1 size-4 shrink-0" />
      <div className="min-w-0">
        <p className="text-body-sm text-foreground font-medium">
          {t("letterOpensOnDate", { date })}
        </p>
        <p className="caption">
          {t("letterWrittenAndLength", {
            count: letter.wordCount,
            date: new Intl.DateTimeFormat(i18n.language, {
              day: "numeric",
              month: "long",
              year: "numeric",
            }).format(fromCalendarDate(letter.writtenOn)),
          })}
        </p>
      </div>
    </div>
  );
};

interface ReadableRowProps {
  /** True for one whose day has come but which has not been read yet. */
  arrived: boolean;
  letter: LetterSummary;
}

const ReadableRow = ({ arrived, letter }: ReadableRowProps) => {
  const { i18n, t } = useTranslation();
  const date = (value: string) =>
    new Intl.DateTimeFormat(i18n.language, {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(fromCalendarDate(value));

  return (
    <Link
      className={cn(LETTER_ROW_LINK, arrived && LETTER_ROW_ARRIVED)}
      to={paths.letters.detail.getHref(letter.id)}
    >
      <div className="flex items-start gap-4 py-3">
        <MailOpen
          className={cn(
            "mt-1 size-4 shrink-0",
            arrived ? "text-foreground" : "text-memory"
          )}
        />
        <div className="min-w-0">
          <p className="text-body-sm text-foreground font-medium">
            {arrived
              ? t("letterHasArrived")
              : t("letterWrittenOn", { date: date(letter.writtenOn) })}
          </p>
          <p className={cn("caption", arrived && "text-foreground/80")}>
            {arrived
              ? t("letterWrittenAndLength", {
                  count: letter.wordCount,
                  date: date(letter.writtenOn),
                })
              : t("letterOpenedOn", {
                  date: date(letter.openedAt.slice(0, 10)),
                })}
          </p>
        </div>
      </div>
    </Link>
  );
};

const Section = ({
  children,
  title,
  tourStepId,
}: {
  children: ReactNode;
  title: string;
  /** Anchors a guided-tour step to a section that may not be here yet. */
  tourStepId?: string;
}) => (
  <section className="mt-12" data-tour-step-id={tourStepId}>
    <h2 className="section-title mb-2">{title}</h2>
    <ul className="[&>li+li]:border-hairline [&>li+li]:border-t">{children}</ul>
  </section>
);

/**
 * Every letter, in the four states a letter can be in.
 *
 * The order is the order they matter in: one that has arrived and not been read
 * outranks everything; then the draft, because it is the only one that can
 * still be changed; then what is waiting; then what has been read.
 *
 * The action in the header says "write" or "continue" and never both, because
 * the composer offers one draft at a time.
 */
export const LettersPage = () => {
  const { t } = useTranslation();
  const [letters, setLetters] = useState<LetterSummary[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    listLetters().then((fetched) => {
      if (!cancelled) {
        setLetters(fetched);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const all = letters ?? [];
  const draft = all.find((letter) => letter.status === "draft") ?? null;
  const arrived = all.filter(
    (letter) => letter.available && letter.openedAt === ""
  );
  const waiting = all.filter(
    (letter) => letter.status === "sealed" && !letter.available
  );
  const opened = all.filter((letter) => letter.openedAt !== "");

  return (
    <main className="max-w-column mx-auto w-full flex-1 px-6 pb-28">
      <PageHeader
        actions={
          <ButtonLink
            data-tour-step-id="letters-write"
            size="lg"
            to={paths.letters.compose.getHref()}
          >
            <PenLine />
            {draft ? t("letterContinueDraft") : t("letterWrite")}
          </ButtonLink>
        }
        description={t("lettersDescription")}
        title={t("letters")}
        titleTourId="letters-what"
      />

      {letters && all.length === 0 ? (
        <EmptyState
          body={t("lettersEmptyBody")}
          className="mt-12"
          title={t("lettersEmptyTitle")}
        />
      ) : null}

      <PageIntro>
        {arrived.length > 0 ? (
          <Section title={t("letterArrivedHeading")}>
            {arrived.map((letter) => (
              <li key={letter.id}>
                <ReadableRow arrived letter={letter} />
              </li>
            ))}
          </Section>
        ) : null}

        {draft ? (
          <Section title={t("letterDraftHeading")}>
            <li>
              <Link
                className={LETTER_ROW_LINK}
                to={paths.letters.compose.getHref()}
              >
                <div className="flex items-start gap-4 py-3">
                  <Mail className="text-muted-foreground mt-1 size-4 shrink-0" />
                  <p className="text-body-sm text-foreground font-medium">
                    {t("letterDraftRow", { count: draft.wordCount })}
                  </p>
                </div>
              </Link>
            </li>
          </Section>
        ) : null}

        {waiting.length > 0 ? (
          <Section
            title={t("letterWaitingHeading")}
            tourStepId="letters-waiting"
          >
            {waiting.map((letter) => (
              <li key={letter.id}>
                <WaitingRow letter={letter} />
              </li>
            ))}
          </Section>
        ) : null}

        {opened.length > 0 ? (
          <Section title={t("letterOpenedHeading")}>
            {opened.map((letter) => (
              <li key={letter.id}>
                <ReadableRow arrived={false} letter={letter} />
              </li>
            ))}
          </Section>
        ) : null}
      </PageIntro>
    </main>
  );
};
