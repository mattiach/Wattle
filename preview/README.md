# Preview

Everything Wattle is advertised with: the Microsoft Store pictures and the film.
The interface in them is never drawn by hand. Three commands rebuild all of it
from the application itself, and they run in this order:

```sh
pnpm generate:screenshots   # raw material       -> screenshots/ (not committed)
pnpm generate:previews      # the Store pictures -> renders/
pnpm generate:video         # the film           -> video/wattle.mp4, video/poster.png
```

The first two take the beginning of a name to do only part of the work:
`pnpm generate:screenshots store`, `pnpm generate:previews 03`.

They need Microsoft Edge. Set `EDGE_PATH` if it is installed somewhere unusual.

## No real journal is ever opened

The captures are the real interface, in English, running in a browser with
nothing of yours behind it. `capture/` stands in for the backend:

- `capture/journal.js` - the invented journal: Nora, her pages, sparks and
  letters, and the evening it is in every picture. **Keep it invented.**
- `capture/backend.js` - answers the commands the interface sends to Rust. A
  command it does not know is printed as an error and the run fails: add it here
  when Wattle grows one.
- `capture/shots.js` - the list of captures: which screen, which theme, which
  size, and what is clicked first.

## The Microsoft Store pictures

Seven of them, 3840×2160 PNG, numbered in the order they are uploaded. The Store
takes ten at most and recommends five to eight, so adding one usually means
dropping another; the script refuses an eleventh.

| Picture        | Pastel  | What it says                   | What it shows                        |
| -------------- | ------- | ------------------------------ | ------------------------------------ |
| `01-journal`   | Mimosa  | Your private journal           | The home screen                      |
| `02-write`     | Mint    | A quiet place to write         | One page, as a sheet of paper        |
| `03-letters`   | Rose    | Write to your future self      | A letter coming out of its envelope  |
| `04-sparks`    | Orchid  | One line is enough             | One thought, enlarged                |
| `05-themes`    | Lilac   | Eight themes, light and dark   | Three of them, side by side          |
| `06-languages` | Sky     | Wattle speaks 32 languages     | The list they are picked from        |
| `07-assistant` | Seafoam | A second opinion, kept private | A passage and the suggestion over it |

The rule is **one pastel, one short sentence, one thing** lifted out of the
application; whatever is neither the sentence nor the thing is left out. Apart
from the envelope, everything on them is a real capture, most of them taken without
the page behind it (`bare` and `clip` in `capture/shots.js`). The application wears its
own theme throughout, and changes it only in `05-themes`.

A listing shows them a few hundred pixels wide, so the interface has to survive
being small: every `store/` capture is taken in a narrow window and enlarged.
Before committing, look at each picture both at full size and at 400 pixels.

Each picture has its section in `src/pictures.css`, where `--hue` is its pastel;
the typeface comes from the application's stylesheet. The numbers of themes and
languages, and the themes' names, are read from the source by
`src/pictures.js`.

The root `README.md` shows most of them.

## The film

A Remotion project of its own, in `video/`. See `video/README.md`.
