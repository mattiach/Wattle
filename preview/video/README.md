# Wattle promotional video

A ~28 second, 1920×1080, 30 fps film made with [Remotion](https://remotion.dev).
The output is `wattle.mp4` in this folder, plus `poster.png`, a dedicated
thumbnail composition with the Wattle wordmark.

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
separate from the app's dependencies. `dev` and `render` first run `scripts/generate-audio.mjs`, which synthesises the
soundtrack (an ambient pad, a chime, a whoosh, a tick) into `public/audio/`.
The audio is generated from code rather than sampled, so it carries no licence
of its own. It is not committed.

## Where to change things

| What                             | Where                                                                    |
| -------------------------------- | ------------------------------------------------------------------------ |
| Every line of on-screen text     | `src/copy.ts`                                                            |
| Scene lengths, transition length | `src/timeline.ts`                                                        |
| Colours, fonts, easing           | `src/theme.ts` (the app's own tokens)                                    |
| One scene                        | `src/scenes/<scene>.tsx`, also registered alone under _Scenes_ in Studio |
| Camera on a screenshot           | the `zoom` and `focus` props of `<AppWindow>` in that scene              |

## Scenes

1. **Opening**: a brief invitation to keep the moments that make a life yours.
2. **Pages**: screenshots `1.png` → `2.png`.
3. **Sparks**: one passing thought, typed on screen.
4. **Letters**: screenshot `3.png`.
5. **Privacy**: the privacy settings in screenshot `4.png`.
6. **Local AI**: screenshot `5.png`.
7. **Closing**: logo and "Your days. Your words. Yours."

Screenshots are copies of `../screenshots/` in `public/screenshots/`. Sparks,
On This Day, Echo and Calendar have no capture yet. The film focuses on
features with real screenshots, with Sparks shown as a typed thought.

`public/logo.svg` is `src/assets/logo/logo.svg` with its light tone changed to
the video's paper colour, so the letter counters don't show as grey.

## Licensing

This folder's own code is MIT-licensed, like the rest of Wattle. Its fonts are
under the SIL Open Font License 1.1 (`public/fonts/*-OFL.txt`).

Remotion is not covered by that licence and is not open source. It is
distributed under the [Remotion License](https://www.remotion.dev/license),
which lets individuals, small companies and non-profits use it for free and
requires a company licence for larger for-profit organisations. Before
rendering this video, and especially before using it commercially, check
whether you are eligible for the free licence or obtain the licence that
applies to you.
