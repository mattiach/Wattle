// Every line of on-screen text lives here. Edit freely; layout adapts.
// Feature descriptions follow the README so the video promises nothing the app
// does not do.

export const copy = {
  ai: {
    eyebrow: "A little help, if you want it",
    points: [
      "Off by default.",
      "Runs through Ollama, on your own machine.",
      "Never edits your writing on its own.",
    ],
    title: "Your AI stays local.",
  },
  closing: {
    phrases: ["Your days.", "Your words.", "Yours."],
  },
  intro: {
    tagline: "A journal for the life you’re living.",
  },
  letters: {
    body: "Write a letter to your future self. Open it when the time is right.",
    eyebrow: "Write",
    title: "Letters",
  },
  opening: {
    first: "Keep the moments",
    second: "that make a life",
    vanishing: "yours.",
  },
  pages: {
    body: "A calm place for the details you want to remember.",
    eyebrow: "Write",
    title: "Pages",
  },
  privacy: {
    footnote: "Your journal never leaves your device.",
    lines: ["No account.", "No cloud.", "No telemetry."],
  },
  remember: {
    eyebrow: "Remember",
    headline: "Your past is still here.",
    items: [
      {
        body: "What you wrote on this date in earlier years.",
        title: "On This Day",
      },
      { body: "An older spark returns each day.", title: "Echo" },
      {
        body: "Month and year views. A fuller day is a day you wrote more.",
        title: "Calendar",
      },
    ],
  },
  sparks: {
    body: "Catch a thought before the moment passes.",
    example: "The light through the kitchen window.",
    eyebrow: "Write",
    title: "Sparks",
  },
} as const;
