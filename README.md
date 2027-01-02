<div align="center">

<img src="src-tauri/icons/128x128@2x.png" alt="Wattle logo" width="96">

# Wattle

**A private journal that lives entirely on your computer.**

No account · No cloud · No telemetry · Optional local AI

<img src="preview/renders/01-journal.png" alt="Your private journal: the home screen of Wattle">

</div>

---

Wattle lets you write about your days, capture quick thoughts and seal letters
to your future self. Your journal stays in one local folder you can move or back up.

## ✨ Features

### ✍️ Write

- **Pages** - dated entries in a rich editor: headings, lists, quotes and checklists from a `/` menu.
- **Sparks** - one plain line for a passing thought, written in seconds.
- **Letters** - write to your future self and seal it until a date you choose, up to fifty years away.
- **Attachments** - add photos, PDFs and files to the day they belong to.
- **Writing prompts** - for when the blank page is the problem. Always optional.

<p align="center">
  <img src="preview/renders/02-write.png" alt="A journal page">
  <img src="preview/renders/03-letters.png" alt="A letter to your future self">
</p>

### 🕰️ Remember

- **On This Day** - what you wrote on this date in earlier years.
- **Echo** - an older spark returns each day.
- **Calendar** - month and year views; a fuller day is a day you wrote more.
- **Search** - across pages, sparks and opened letters, with highlighted matches.

<p align="center">
  <img src="preview/renders/04-sparks.png" alt="A spark ready to be saved">
</p>

### 🔒 Private by design

- Your journal stays on your device. Optional AI connects to Ollama locally.
- **One-file backups** - database, attachments and settings in a single `.wattle` file.
- **Export** to HTML, readable in any browser, without Wattle.
- **Trash** - deleted pages wait until you restore them or remove them for good.

### 🤖 Optional local AI

- **Off by default.** Enable it in Settings to use [Ollama](https://ollama.com) locally, with models from 0.8B to 27B.
- Suggests rewrites and titles, and finds related memories. It never edits your writing on its own.
- It describes your writing, never you, and cites the pages it draws from.

<p align="center">
  <img
    src="preview/renders/07-assistant.png"
    alt="A passage and a suggested rewrite"
  >
</p>

### 🎨 Make it yours

- **8 colour themes**, each with a light and a dark mode.
- **32 languages.** Pick yours the first time you open it.
- Adjustable reading width, navigation position and zoom.
- Pages open read-only when they already hold writing - one click unlocks them.
- Move your journal folder anywhere, whenever you like.

<p align="center">
  <img src="preview/renders/05-themes.png" alt="Eight themes, light and dark">
  <img src="preview/renders/06-languages.png" alt="Wattle speaks 32 languages">
</p>

## Storage and installation

Wattle supports Windows via MSI or NSIS installers. By default, your journal lives
in `Documents/Wattle` as a SQLite database (`wattle.db`) and an `attachments/`
folder. You can move it from **Settings**. HTML exports open in any browser.

## 🛠️ For developers

See **[Wattle for developers](DEVELOPERS.md)** for setup, architecture and contributions.

## 📃 License

MIT - see [LICENCE](LICENCE).
