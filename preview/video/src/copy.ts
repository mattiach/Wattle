import facts from "./generated/facts.json";

const { languages, themes } = facts;

// Every line of on-screen text lives here, and says what the pictures in
// `preview/src/` say. Promise nothing the app does not do.

const NUMBER_WORDS = [
  "Zero",
  "One",
  "Two",
  "Three",
  "Four",
  "Five",
  "Six",
  "Seven",
  "Eight",
  "Nine",
  "Ten",
  "Eleven",
  "Twelve",
];

export const copy = {
  ai: {
    body: "Optional AI that runs on your computer. You have the last word.",
    title: "A second opinion, kept private",
  },
  closing: "Free and open source, for Windows",
  editor: {
    body: "Pages, lists and photos, saved as you go.",
    title: "A quiet place to write",
  },
  home: {
    body: "No account and no cloud. It all stays on your computer.",
    title: "Your private journal",
  },
  languages: {
    body: "Pick yours the first time you open it.",
    title: `Wattle speaks ${languages.length} languages`,
  },
  letters: {
    body: "Your letter stays sealed until the day you choose.",
    title: "Write to your future self",
  },
  logo: "For the moments that make a life yours.",
  // Their full stop is the yellow dot, so it is not written here.
  opening: [
    "The loud days",
    "The slow days",
    "The ones in between",
    "Keep them all",
  ],
  sparks: {
    body: "Keep a passing thought. It may come back to you one day.",
    example: "I like who I am on trains.",
    title: "One line is enough",
  },
  themes: {
    title: `${NUMBER_WORDS[themes.length] ?? themes.length} themes, light and dark`,
  },
  // Said the same way as the opening.
  yours: ["Your days", "Your words", "Yours"],
} as const;
