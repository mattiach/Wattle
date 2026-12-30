// @ts-check
/**
 * Wattle's backend, for as long as a picture takes.
 *
 * The captures run the real interface in an ordinary browser, where there is no
 * Rust to answer it. This stands in: it is serialised, injected before the
 * application's own code, and answers every command from `journal.js`. No
 * database is opened and nothing is written anywhere.
 *
 * It has to be self-contained - it is sent to the page as text, so it can see
 * its arguments and nothing else in this file.
 *
 * @param {any} journal the exports of `journal.js`
 * @param {any} shot the entry of `shots.js` being taken
 */
export const installBackend = (journal, shot) => {
  // The window's clock starts at the journal's evening and runs from there, so
  // the greeting, "on this day" and today's square agree in every capture.
  const RealDate = Date;
  const offset = new RealDate(journal.NOW).getTime() - RealDate.now();
  // @ts-expect-error - a stand-in for the global, not a complete one
  window.Date = class extends RealDate {
    /** @param {any[]} args */
    constructor(...args) {
      if (args.length === 0) {
        super(RealDate.now() + offset);
        return;
      }
      // @ts-expect-error - forwarded exactly as received
      super(...args);
    }

    static now() {
      return RealDate.now() + offset;
    }
  };

  /** @param {any} node @returns {string} */
  const textOf = (node) =>
    node.text ??
    (node.content ?? []).map(textOf).filter(Boolean).join(" ").trim();

  const row = (
    /** @type {any} */ { content, entryDate, id, kind, preview, title }
  ) => ({
    content: JSON.stringify(content),
    createdAt: `${entryDate}T18:00:00Z`,
    entryDate,
    id,
    kind,
    preview,
    snippet: null,
    title,
    updatedAt: `${entryDate}T18:00:00Z`,
    wordCount: preview.split(" ").length,
  });

  const pages = journal.PAGES.map(
    (/** @type {any} */ page, /** @type {number} */ index) =>
      row({
        ...page,
        id: index + 1,
        kind: "entry",
        preview: textOf(page.content),
      })
  );
  const sparks = journal.SPARKS.map(
    (
      /** @type {[string, string]} */ [entryDate, text],
      /** @type {number} */ index
    ) =>
      row({
        content: {
          content: [{ content: [{ text, type: "text" }], type: "paragraph" }],
          type: "doc",
        },
        entryDate,
        id: 100 + index,
        kind: "spark",
        preview: text,
        title: "",
      })
  );
  const entries = [...pages, ...sparks].sort((a, b) =>
    b.entryDate.localeCompare(a.entryDate)
  );

  /**
   * The months before this one: busier weekends, a quiet week now and then.
   *
   * @param {string} until the first day not to make up
   */
  const inventedDays = (until) => {
    let seed = 11;
    const chance = (/** @type {number} */ odds) => {
      seed = (seed * 16_807) % 2_147_483_647;
      return seed / 2_147_483_647 < odds;
    };
    const days = [];
    const day = new RealDate(`${until.slice(0, 4)}-01-01T12:00:00Z`);
    let quiet = false;
    let date = day.toISOString().slice(0, 10);
    while (date < until) {
      const weekday = day.getUTCDay();
      if (weekday === 1) {
        quiet = chance(0.16);
      }
      const usual = weekday % 6 === 0 ? 0.8 : 0.58;
      if (chance(quiet ? 0.12 : usual)) {
        const written = [0.76, 0.45, 0.2].filter(chance).length;
        const caught = written === 0 || chance(0.3) ? 1 : 0;
        days.push({ count: written + caught, date, sparks: caught });
      }
      day.setUTCDate(day.getUTCDate() + 1);
      date = day.toISOString().slice(0, 10);
    }
    return days;
  };

  const daysWritten = () => {
    // The month on the home screen is counted, not made up: both are the same
    // journal, and somebody will compare them.
    const thisMonth = `${journal.TODAY.slice(0, 7)}-01`;
    const recent = entries.filter(({ entryDate }) => entryDate >= thisMonth);
    const dates = [...new Set(recent.map(({ entryDate }) => entryDate))];
    return [
      ...inventedDays(thisMonth),
      ...dates.map((date) => {
        const written = recent.filter(({ entryDate }) => entryDate === date);
        return {
          count: written.length,
          date,
          sparks: written.filter(({ kind }) => kind === "spark").length,
        };
      }),
    ];
  };

  const letters = [
    ...(shot.draft ? [journal.DRAFT_LETTER] : []),
    ...journal.LETTERS,
  ];

  const settings = {
    aiEnabled: false,
    aiModel: "",
    backupDir: "",
    editorScale: "default",
    entryLock: true,
    language: "en",
    layoutWidth: "default",
    navigation: "both",
    onboarded: true,
    onThisDay: true,
    palette: "wattle",
    sparkEcho: true,
    theme: "light",
    // Every tour already taken: a first-run card has no place in a picture.
    toursSeen: [
      "/app",
      "/app/calendar",
      "/app/sparks",
      "/app/letters",
      "/app/letters/new",
      "/app/letters/:id",
      "/app/settings",
      "/app/entries/:id",
    ],
    version: "1.0.0",
    zoomLevel: 1,
    ...shot.settings,
  };

  /** @param {any} args */
  const matching = ({ from, kind, to }) =>
    entries.filter(
      (entry) =>
        (!kind || entry.kind === kind) &&
        (!from || entry.entryDate >= from) &&
        (!to || entry.entryDate <= to)
    );

  /** @type {Record<string, (args: any) => unknown>} */
  const commands = {
    adjacent_entries: () => ({ next: null, previous: 2 }),
    ai_rewrite: () => journal.REWRITE,
    ai_start_ollama: () => true,
    ai_status: () => ({
      catalog: journal.MODELS,
      installing: false,
      pulling: null,
      state: settings.aiEnabled ? "running" : "disabled",
      unmanaged: [],
      version: "0.12.0",
    }),
    ai_writing_nudge: () => journal.NUDGE,
    count_entries: (args) => matching(args).length,
    entry_dates_in_range: ({ from, to }) =>
      daysWritten().filter(({ date }) => date >= from && date <= to),
    get_entry: ({ id }) => entries.find((entry) => entry.id === id),
    get_wattle_dir: () => journal.JOURNAL_FOLDER,
    letter_status: () => ({
      arrived: shot.arrived
        ? letters.filter((letter) => letter.available && !letter.openedAt)
        : [],
      waiting: letters.find(
        (letter) => letter.status === "sealed" && !letter.available
      ),
    }),
    list_attachments: () => [],
    list_entries: (args) =>
      matching(args).slice(args.offset, args.offset + args.limit),
    list_letter_attachments: () => [],
    list_letters: () => letters,
    load_profile: () => journal.PROFILE,
    load_settings: () => settings,
    memory_anchor: () => null,
    on_this_day: () => journal.MEMORIES,
    open_letter: ({ id }) => {
      const letter =
        id === journal.DRAFT_LETTER.id
          ? journal.DRAFT_LETTER
          : journal.OPENED_LETTER;
      return { ...letter, content: JSON.stringify(letter.content) };
    },
    "plugin:event|listen": () => 1,
    "plugin:event|unlisten": () => null,
    "plugin:webview|set_webview_zoom": () => null,
    save_letter_draft: () => null,
    save_settings: () => null,
    spark_echo: () => journal.ECHO,
    update_entry: ({ id }) => entries.find((entry) => entry.id === id),
  };

  let callbacks = 0;
  Object.assign(window, {
    __TAURI_EVENT_PLUGIN_INTERNALS__: { unregisterListener: () => null },
    __TAURI_INTERNALS__: {
      convertFileSrc: (/** @type {string} */ path) => path,
      invoke: (/** @type {string} */ command, /** @type {any} */ args = {}) => {
        const answer = commands[command];
        if (!answer) {
          // Loud on purpose: a command added to Wattle and not to this file is
          // a capture of an error screen waiting to happen.
          console.error(`[capture] no answer for "${command}"`);
          return Promise.reject(new Error(`unanswered: ${command}`));
        }
        return Promise.resolve(answer(args));
      },
      metadata: {
        currentWebview: { label: "main", windowLabel: "main" },
        currentWindow: { label: "main" },
      },
      transformCallback: () => {
        callbacks += 1;
        return callbacks;
      },
    },
  });
};
