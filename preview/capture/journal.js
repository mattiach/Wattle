// @ts-check
/**
 * The journal in the pictures.
 *
 * Nobody wrote it. "Nora", her pages, her sparks and her letters are invented
 * for the captures, so a real journal never has to be opened to take one. Keep
 * it that way: nothing here should come from somebody's life.
 *
 * Everything is dated around `TODAY`, which is also what the captured window
 * believes the time is - see `backend.js`.
 */

/** A Thursday evening, late enough in the year for the calendar to be full. */
export const NOW = "2026-11-19T18:40:00";
export const TODAY = "2026-11-19";

export const PROFILE = { createdAt: "2023-02-04T09:12:00Z", name: "Nora" };

export const JOURNAL_FOLDER = "C:\\Users\\nora\\Documents\\Wattle";

/** @param {string} text */
const paragraph = (text) => ({
  content: [{ text, type: "text" }],
  type: "paragraph",
});

/** @param {string} text */
const heading = (text) => ({
  attrs: { level: 2 },
  content: [{ text, type: "text" }],
  type: "heading",
});

/** @param {[text: string, checked: boolean][]} items */
const checklist = (items) => ({
  content: items.map(([text, checked]) => ({
    attrs: { checked },
    content: [paragraph(text)],
    type: "taskItem",
  })),
  type: "taskList",
});

/** @param {any[]} content */
const doc = (...content) => ({ content, type: "doc" });

/** @param {any} node @returns {number} */
const wordsIn = (node) =>
  node.text
    ? node.text.split(" ").length
    : (node.content ?? []).reduce(
        (/** @type {number} */ sum, /** @type {any} */ child) =>
          sum + wordsIn(child),
        0
      );

/** Pages, newest first. The first one is the page the editor is shown on. */
export const PAGES = [
  {
    content: doc(
      paragraph(
        "Got off two stops early because the light was doing that thing again, low and orange, straight down Canal Street. Bought chestnuts from the man by the bridge. He remembered me from last year."
      ),
      heading("Things I want to keep"),
      checklist([
        ["The smell of the paper bag", true],
        ["Ask Tom for the recipe with the pears", true],
        ["Walk home more often than not", false],
      ]),
      { type: "paragraph" }
    ),
    entryDate: "2026-11-18",
    title: "The long way home",
  },
  {
    content: doc(
      paragraph(
        "Nothing happened today, in the best way. Rain on the skylight, two pots of tea, forty pages of the book I keep pretending to have finished."
      )
    ),
    entryDate: "2026-11-16",
    title: "Notes from a slow Monday",
  },
  {
    content: doc(
      paragraph(
        "Everyone came, even Ines, who said she might not. We ran out of bowls and Leo drank his from a measuring jug. I should do this every month."
      )
    ),
    entryDate: "2026-11-14",
    title: "Soup for six",
  },
  {
    content: doc(
      paragraph(
        "Dad wants to call it Patience. Mum says that is a joke at her expense. We painted the hull anyway and left the name for the spring."
      )
    ),
    entryDate: "2026-11-11",
    title: "A name for the boat",
  },
  {
    content: doc(
      paragraph(
        "The whole garden went silver overnight. I brought the lemon tree in just in time and apologised to the basil."
      )
    ),
    entryDate: "2026-11-08",
    title: "First frost",
  },
  {
    content: doc(
      paragraph(
        "I said the difficult thing out loud, and the room did not end. Writing that down so I can find it the next time I am sure it will."
      )
    ),
    entryDate: "2026-11-03",
    title: "After the meeting",
  },
  {
    content: doc(
      paragraph(
        "Four hours each way for one afternoon by the sea. Worth it for the ten minutes when nobody spoke."
      )
    ),
    entryDate: "2026-10-25",
    title: "Out of season",
  },
  {
    content: doc(
      paragraph(
        "Found the key to the blue suitcase inside the blue suitcase's other pocket. There is a lesson there and I refuse to learn it."
      )
    ),
    entryDate: "2026-10-17",
    title: "Moving boxes, again",
  },
];

/** Sparks, newest first. */
export const SPARKS = [
  ["2026-11-19", "The light through the kitchen window, on nothing much."],
  ["2026-11-17", "Call it a draft and it stops being frightening."],
  ["2026-11-15", "Tom laughs before the end of his own jokes."],
  ["2026-11-12", "Learn the names of the trees on this street."],
  ["2026-11-10", "I like who I am on trains."],
  ["2026-11-07", "Soup is a letter you write to tomorrow."],
];

/** The spark that comes back. */
export const ECHO = {
  daysAgo: 214,
  entryDate: "2026-04-19",
  id: 900,
  preview: "Not every quiet day is a wasted one.",
};

export const MEMORIES = [
  {
    entryDate: "2025-11-19",
    id: 801,
    imagePath: null,
    preview:
      "Signed for the keys at four. Ate pizza on the floor by six. It already sounds like us in here.",
    title: "The new flat",
    yearsAgo: 1,
  },
  {
    entryDate: "2023-11-19",
    id: 802,
    imagePath: null,
    preview:
      "Three wrong turns and one very good bakery. I would like to be lost more often.",
    title: "Lisbon, without a map",
    yearsAgo: 3,
  },
];

const LETTER_DEFAULTS = {
  available: false,
  openedAt: "",
  promptId: "",
  sealedAt: "2025-01-01T10:00:00Z",
  status: "sealed",
};

const OPENED_CONTENT = doc(
  paragraph("Dear Nora,"),
  paragraph(
    "You are thirty-one, and you have just said yes to something that scares you."
  ),
  paragraph("I hope you still call Ines on Sundays."),
  paragraph("I hope the table still wobbles.")
);

/** The letter that was sealed three years ago and opened today. */
export const OPENED_LETTER = {
  ...LETTER_DEFAULTS,
  available: true,
  content: OPENED_CONTENT,
  id: 41,
  openedAt: "2026-11-19T18:32:00Z",
  promptId: "chapter",
  unlockOn: "2026-11-19",
  wordCount: wordsIn(OPENED_CONTENT),
  writtenOn: "2023-11-19",
};

/** The one still being written. */
export const DRAFT_LETTER = {
  ...LETTER_DEFAULTS,
  content: doc(
    paragraph("Dear future me,"),
    paragraph(
      "Today was a Thursday and nobody will remember it, so I will tell you. The kettle clicked off at seven. There were chestnuts. I walked home the long way and thought about you."
    ),
    paragraph("Did we ever name the boat?")
  ),
  id: 42,
  promptId: "ordinary",
  sealedAt: "",
  status: "draft",
  // Five years, which is one of the spans the composer offers.
  unlockOn: "2031-11-19",
  wordCount: 45,
  writtenOn: TODAY,
};

export const LETTERS = [
  {
    ...LETTER_DEFAULTS,
    available: true,
    id: 43,
    unlockOn: TODAY,
    wordCount: wordsIn(OPENED_CONTENT),
    writtenOn: "2023-11-19",
  },
  {
    ...LETTER_DEFAULTS,
    id: 44,
    unlockOn: "2027-06-21",
    wordCount: 167,
    writtenOn: "2026-06-21",
  },
  {
    ...LETTER_DEFAULTS,
    id: 45,
    unlockOn: "2030-01-01",
    wordCount: 389,
    writtenOn: "2025-12-31",
  },
  {
    ...LETTER_DEFAULTS,
    id: 46,
    unlockOn: "2036-02-04",
    wordCount: 521,
    writtenOn: "2026-02-04",
  },
  {
    ...LETTER_DEFAULTS,
    available: true,
    id: 47,
    openedAt: "2026-03-08T08:20:00Z",
    unlockOn: "2026-03-08",
    wordCount: 98,
    writtenOn: "2025-03-08",
  },
];

/** What the assistant asks on the home screen. */
export const NUDGE = "What did today sound like, if you had to describe it?";

/** What it makes of the first paragraph of the first page. */
export const REWRITE =
  "Got off two stops early for the light: low and orange, straight down Canal Street. The man by the bridge sold me chestnuts. He remembered me from last year.";

const GIGABYTE = 1_000_000_000;

/** The catalogue in `src-tauri/src/ollama.rs`, on a machine with 16 GB. */
export const MODELS = [
  ["qwen3.5:0.8b", "Qwen 3.5 0.8B", "aiDesc08b", 1],
  ["qwen3.5:2b-q4_K_M", "Qwen 3.5 2B", "aiDesc2b", 1.9],
  ["qwen3.5:4b", "Qwen 3.5 4B", "aiDesc4b", 3.4],
  ["qwen3.5:9b", "Qwen 3.5 9B", "aiDesc9b", 6.6],
  ["qwen3.5:27b", "Qwen 3.5 27B", "aiDesc27b", 17],
].map(([id, displayName, descriptionKey, gigabytes]) => ({
  contextTokens: 262_144,
  descriptionKey,
  displayName,
  downloadBytes: Number(gigabytes) * GIGABYTE,
  fits: Number(gigabytes) < 16,
  id,
  installed: id === "qwen3.5:4b",
  pullCommand: `ollama pull ${id}`,
  recommended: id === "qwen3.5:4b",
}));
