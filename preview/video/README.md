# Wattle promotional video

A 78 second, 1920×1080, 30 fps film made with [Remotion](https://remotion.dev).
The output is `wattle.mp4` in this folder, plus `poster.png`, its thumbnail.

From the repository root, one command installs this project's dependencies (on
the first run only) and renders:

```sh
pnpm generate:video
```

Working on the film itself, from this folder:

```sh
pnpm install
pnpm dev         # Remotion Studio: preview and scrub
pnpm render      # writes wattle.mp4 and poster.png
```

This folder is its own pnpm root (`pnpm-workspace.yaml`, `pnpm-lock.yaml`),
separate from the app's dependencies, but the app's must be installed too.
`dev` and `render` first run two scripts, whose output is not committed:

- `../scripts/prepare-video.js` borrows from the app what the film shows: the
  captures in `../screenshots/`, the typefaces, the wordmark, and the lists of
  themes and languages (`src/generated/facts.json`).
- `scripts/make-music.mjs` synthesises the soundtrack into `public/audio/`. It
  is generated from code rather than sampled, so it carries no licence of its
  own.

## How it moves

- **Everything is on the beat.** Scenes are measured in bars of the soundtrack,
  15 frames a beat, and `src/timeline.json` is read by the film and by the music.
  Make a scene longer there and the music follows.
- **The full stop of the wordmark leads.** The yellow dot ends every sentence,
  and becomes the full stop of "Wattle."
- **A scene comes out of the last thing that happened.** Its pastel spreads from
  a click, or from where the dot landed: `from`, in `src/scenes.ts`. Move a button
  and that point has to be moved with it.
- **What matters comes off the screen.** `<Raised>` lifts a piece of a window,
  gives it an edge and a shadow, and lets it past the window's border. Its box is
  where it lies when flat, in the pixels of the window.
- **There are no sound effects.** A sound on every cut is tiring by the third.

## Where to change things

| What                         | Where                                                         |
| ---------------------------- | ------------------------------------------------------------- |
| Every line of on-screen text | `src/copy.ts`                                                 |
| Scene lengths, in bars       | `src/timeline.json`                                           |
| Running order, pastels, cuts | `src/scenes.ts`                                               |
| Colours, fonts, easing       | `src/theme.ts`                                                |
| One scene                    | `src/scenes/<scene>.tsx`, also alone under _Scenes_ in Studio |
| What a window shows          | `../capture/shots.js`, then `pnpm generate:screenshots`       |
| The music                    | `scripts/make-music.mjs`                                      |

## Scenes

The pastels, the words and the objects are those of the Store pictures.

1. **Opening**: "The loud days. The slow days. The ones in between. Keep them
   all.", each with its page.
2. **Logo** (mimosa): the wordmark is written, and its full stop lands.
3. **Home** (mimosa): what happened on this day, then "New page".
4. **Editor** (mint): the page fills, and a box gets ticked.
5. **Letters** (rose): a sealed envelope opens.
6. **Sparks** (orchid): a thought is typed and saved.
7. **Themes**: all eight by day, three by night, and the room changes with them.
8. **Languages** (sky): the list, scrolled to the one chosen.
9. **Assistant** (seafoam): a passage, a suggestion, "Replace".
10. **Yours**: "Your days. Your words. Yours."
11. **Closing** (mimosa): the wordmark again.

## Licensing

This folder's own code is MIT-licensed, like the rest of Wattle. Its typefaces,
Commissioner and Literata, are under the SIL Open Font License 1.1.

Remotion is not covered by that licence and is not open source. It is
distributed under the [Remotion License](https://www.remotion.dev/license),
which lets individuals, small companies and non-profits use it for free and
requires a company licence for larger for-profit organisations. Before
rendering this video, and especially before using it commercially, check
whether you are eligible for the free licence or obtain the licence that
applies to you.
