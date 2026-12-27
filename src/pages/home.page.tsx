import { PenLine, Search } from "lucide-react";
import type { ChangeEvent, Ref } from "react";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";

import { EmptyState } from "@/components/empty-state";
import { OnThisDay } from "@/features/entries/on-this-day";
import { PageHeader } from "@/components/layout/page-header";
import { PageIntro } from "@/components/layout/page-intro";
import { SearchResults } from "@/components/search-results";
import { SparkEcho } from "@/features/sparks/spark-echo";
import { WritingNudge } from "@/features/ai/writing-nudge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { EntryList } from "@/features/entries/entry-list";
import { LetterArrival } from "@/features/letters/letter-arrival";
import { SealedLetterCard } from "@/features/letters/sealed-letter-card";
import { partOfDay, todayCalendarDate } from "@/lib/dates";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import {
  createEntry,
  dismissMemories,
  dismissSparkEcho,
  fetchEntries,
  fetchOnThisDay,
  fetchSparkEcho,
  removeEntry,
} from "@/redux/slices/entries/entries.slice";
import type { EntrySummary } from "@/redux/slices/entries/entries.types";
import { paths } from "@/routing/paths";

/** Long enough to swallow a burst of typing, short enough to feel live. */
const SEARCH_DEBOUNCE_MS = 220;
/** Fetch the next page slightly before the sentinel is actually on screen. */
const INFINITE_SCROLL_MARGIN = "240px";

/** The day is divided once, in `lib/dates`, so the greeting and the writing
 * nudge under it can never disagree about which part of it this is. */
const GREETING_KEYS = {
  afternoon: "greetingAfternoon",
  evening: "greetingEvening",
  morning: "greetingMorning",
} as const;

interface HomeSearchProps {
  /** True while there is nothing written to search through yet. */
  disabled: boolean;
  onQueryChange: (event: ChangeEvent<HTMLInputElement>) => void;
  query: string;
}

/**
 * The way into everything already written, as wide as the list it filters.
 *
 * It holds still. A field that grows when it is clicked moves the thing the
 * reader is reaching for, and there is nothing beside it to make room for:
 * starting to write lives in the header, where every other screen keeps the
 * one thing it is for.
 */
const HomeSearch = ({ disabled, onQueryChange, query }: HomeSearchProps) => {
  const { t } = useTranslation();

  const field = (
    <div className="group/search relative" data-tour-step-id="home-search">
      <Search className="text-muted-foreground group-focus-within/search:text-foreground pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 transition-colors duration-150" />
      <Input
        aria-label={t("search")}
        className="h-11 pl-10.5"
        disabled={disabled}
        onChange={onQueryChange}
        placeholder={t("searchPlaceholder")}
        type="search"
        value={query}
      />
    </div>
  );

  // The tooltip hangs on a wrapper, not on the field: a disabled input emits no
  // pointer events, so a trigger on it would never fire - which is exactly when
  // the explanation is needed. The cursor has to live here for the same reason.
  return disabled ? (
    <Tooltip>
      <TooltipTrigger render={<div className="cursor-not-allowed" />}>
        {field}
      </TooltipTrigger>
      <TooltipContent className="max-w-72 leading-relaxed">
        {t("searchDisabledHint")}
      </TooltipContent>
    </Tooltip>
  ) : (
    field
  );
};

interface TimelineSentinelProps {
  /** True only while a page is actually on its way. */
  loading: boolean;
  ref: Ref<HTMLDivElement>;
}

/**
 * What the observer watches for, at the foot of the list.
 *
 * It stays mounted for as long as there may be another page, because it is the
 * target - but it only says so while a page is being fetched. A list sitting
 * still under a permanent "Loading" reads as a screen that never finished.
 */
const TimelineSentinel = ({ loading, ref }: TimelineSentinelProps) => {
  const { t } = useTranslation();

  return (
    <div
      className="text-muted-foreground pt-8 text-center text-sm"
      ref={ref}
      role="status"
    >
      {loading ? t("loading") : null}
    </div>
  );
};

export const HomePage = () => {
  const { i18n, t } = useTranslation();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const entries = useAppSelector((state) => state.entries.list);
  const listStatus = useAppSelector((state) => state.entries.listStatus);
  const hasMore = useAppSelector((state) => state.entries.hasMore);
  const loadedQuery = useAppSelector((state) => state.entries.query);
  const matchCount = useAppSelector((state) => state.entries.matchCount);
  const memories = useAppSelector((state) => state.entries.memories);
  const memoriesDismissed = useAppSelector(
    (state) => state.entries.memoriesDismissed
  );
  const onThisDayEnabled = useAppSelector((state) => state.settings.onThisDay);
  const echo = useAppSelector((state) => state.entries.sparkEcho);
  const echoDismissed = useAppSelector(
    (state) => state.entries.sparkEchoDismissed
  );
  const echoEnabled = useAppSelector((state) => state.settings.sparkEcho);
  const profileName = useAppSelector((state) => state.profile.name);

  const [query, setQuery] = useState("");
  const sentinelRef = useRef<HTMLDivElement>(null);
  const isLoading = listStatus === "loading";

  // Every keystroke restarts the timer and the first page is re-fetched from
  // scratch; on first render this simply searches for nothing.
  useEffect(() => {
    const timer = setTimeout(() => {
      dispatch(fetchEntries({ offset: 0, query }));
    }, SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [dispatch, query]);

  // Infinite scroll: the sentinel under the list asks for the next page. The
  // query comes from the store, so a page can never be appended to a list that
  // was loaded for a different search.
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!(sentinel && hasMore) || isLoading) {
      return;
    }
    const observer = new IntersectionObserver(
      (observed) => {
        if (observed.some((entry) => entry.isIntersecting)) {
          dispatch(
            fetchEntries({ offset: entries.length, query: loadedQuery })
          );
        }
      },
      { rootMargin: INFINITE_SCROLL_MARGIN }
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [dispatch, hasMore, isLoading, entries.length, loadedQuery]);

  // Asked once for the day, and only when resurfacing is switched on - reading
  // the journal back should never cost anything the reader did not ask for.
  useEffect(() => {
    if (onThisDayEnabled) {
      dispatch(fetchOnThisDay(todayCalendarDate()));
    }
  }, [dispatch, onThisDayEnabled]);

  useEffect(() => {
    if (echoEnabled) {
      dispatch(fetchSparkEcho(todayCalendarDate()));
    }
  }, [dispatch, echoEnabled]);

  const handleQueryChange = (event: ChangeEvent<HTMLInputElement>) => {
    setQuery(event.target.value);
  };

  const handleDismissMemories = () => {
    dispatch(dismissMemories());
  };

  const handleDismissEcho = () => {
    dispatch(dismissSparkEcho());
  };

  // `nudge` is carried in the route's state, never into the document: the entry
  // page turns it into the editor's placeholder, which is gone the moment
  // anything is typed. Nothing a model wrote is ever saved as writing.
  const createToday = async (nudge?: string) => {
    // Not `toISOString()`, which is UTC: writing after midnight in a positive
    // offset - or before it in a negative one - would file the entry a day out.
    const result = await dispatch(createEntry(todayCalendarDate()));
    if (createEntry.fulfilled.match(result)) {
      navigate(
        paths.entries.detail.getHref(result.payload.id),
        nudge ? { state: { nudge } } : undefined
      );
    }
  };

  const handleCreate = async () => {
    await createToday();
  };

  const handleWriteAbout = async (nudge: string) => {
    await createToday(nudge);
  };

  // Confirmation happens in the row's own dialog; this only carries it out.
  //
  // The list is then read again from its first page rather than left as the
  // reducer trimmed it. A search's total is fixed when the page is fetched, so
  // a result removed in place leaves the count above the list saying one too
  // many - and it is announced, so it is read out wrong as well as shown wrong.
  //
  // Deliberately here and not inside `removeEntry`: five pages delete through
  // that thunk and this screen is the only one holding this list, so a reload
  // in there would be four invisible queries and would contradict the spark
  // archive, which filters locally on purpose to keep its scroll position.
  // Every other page either navigates here afterwards or is not mounted, and
  // arriving here re-reads the first page anyway.
  const handleDelete = async (entry: EntrySummary) => {
    await dispatch(removeEntry(entry.id));
    dispatch(fetchEntries({ offset: 0, query: loadedQuery }));
  };

  const handleRetry = () => {
    dispatch(fetchEntries({ offset: 0, query }));
  };

  const today = new Date();
  const greetingKey = GREETING_KEYS[partOfDay(today)];
  const greeting = profileName
    ? t(`${greetingKey}Named`, { name: profileName })
    : t(greetingKey);
  const isError = listStatus === "error";
  const isEmpty = listStatus === "loaded" && entries.length === 0;
  const isSearching = loadedQuery !== "";
  // Only while browsing: a search that returned nothing must not disable the
  // field that is holding the query - that would trap the reader in no results
  // with no way to change them.
  const hasNothingToSearch = isEmpty && !isSearching;
  const canResurface = !(isSearching || isError);
  const showMemories =
    onThisDayEnabled &&
    canResurface &&
    !memoriesDismissed &&
    memories.length > 0;
  const showEcho =
    echoEnabled &&
    canResurface &&
    !echoDismissed &&
    echo !== null &&
    !showMemories;

  return (
    <main className="max-w-column mx-auto w-full flex-1 px-6 pb-28">
      {/* The greeting, the day under it, and the one thing this screen is for.
          The one screen with no description - an application explaining its
          front door to someone already standing in it is the application
          talking over the journal. */}
      <PageHeader
        actions={
          <Button
            data-tour-step-id="home-write"
            onClick={handleCreate}
            size="lg"
            type="button"
          >
            <PenLine />
            {t("newEntry")}
          </Button>
        }
        subtitle={new Intl.DateTimeFormat(i18n.language, {
          day: "numeric",
          month: "long",
          weekday: "long",
        }).format(today)}
        title={greeting}
      />

      <PageIntro className="mt-7">
        <HomeSearch
          disabled={hasNothingToSearch}
          onQueryChange={handleQueryChange}
          query={query}
        />
      </PageIntro>

      {/* First of everything under the search, because it is not an offer: it is
          something that arrived today. The one block on this screen that cannot
          be dismissed. */}
      <LetterArrival browsing={canResurface} />

      {/* Before the blocks that look backwards, because it does not look
          backwards: it is the same thing as the button above it - starting to
          write. Every rule about when it may appear lives inside it. */}
      <WritingNudge browsing={canResurface} onWrite={handleWriteAbout} />

      {/* One line, and only when a letter is actually waiting: the day it
          opens, and nothing about how far away that is. It can be set aside for
          the session. Every rule lives inside it. */}
      <SealedLetterCard browsing={canResurface} />

      {/* Above the list, and only while browsing: a memory offered in the
          middle of a search would be an interruption, not a gift. */}
      {showMemories ? (
        <div className="mt-10">
          <OnThisDay memories={memories} onDismiss={handleDismissMemories} />
        </div>
      ) : null}

      {/* Never alongside a memory. Two "look back" blocks above one timeline
          is a wall, not an offering - so on a day that already holds a memory
          the echo stays on the sparks page, where it belongs anyway. */}
      {showEcho ? (
        <div className="mt-10">
          <SparkEcho echo={echo} onDismiss={handleDismissEcho} />
        </div>
      ) : null}

      {/* A failed read must never be mistaken for an empty journal: that is the
          most alarming thing this screen could get wrong. */}
      {isError ? (
        <EmptyState
          action={
            <Button onClick={handleRetry} type="button" variant="outline">
              {t("retry")}
            </Button>
          }
          body={t("listErrorBody")}
          className="mt-14"
          title={t("listErrorTitle")}
        />
      ) : null}

      {isEmpty ? (
        <EmptyState
          body={isSearching ? undefined : t("emptyBody")}
          className="mt-14"
          title={isSearching ? t("noResults") : t("emptyTitle")}
        />
      ) : null}

      {isError || isEmpty ? null : (
        <PageIntro className="mt-12">
          {/* Searching answers a different question from browsing, so it gets
              its own presentation: ranked, with the match shown in context. */}
          <div data-tour-step-id="home-timeline">
            {isSearching ? (
              <SearchResults
                entries={entries}
                matchCount={matchCount}
                onDelete={handleDelete}
              />
            ) : (
              <EntryList entries={entries} onDelete={handleDelete} />
            )}
          </div>
          {hasMore ? (
            <TimelineSentinel loading={isLoading} ref={sentinelRef} />
          ) : null}
        </PageIntro>
      )}
    </main>
  );
};
