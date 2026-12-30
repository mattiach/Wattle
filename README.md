<div align="center">

<img src="src-tauri/icons/128x128@2x.png" alt="Wattle logo" width="96">

# Wattle

**A private journal that lives entirely on your computer.**

No account · No cloud · No telemetry · Optional local AI

<img src="preview/renders/01-journal.png" alt="Your private journal: the home screen of Wattle">

</div>

---

## What is Wattle?

Wattle is a place to write about your days - long pages, quick thoughts, even
letters to your future self - and read them back over time.

Everything stays on **your** machine, in one folder you can copy, move or back
up whenever you want. Nothing is uploaded, ever. If you like, a small AI model
running **on your own computer** can help you polish a sentence or bring back
something you had forgotten writing. If you don't, it stays off.

## ✨ Features

### ✍️ Write

- **Pages** - dated entries in a rich editor: headings, lists, quotes and checklists from a `/` menu.
- **Sparks** - one plain line for a passing thought, written in seconds.
- **Letters** - write to your future self and seal it until a date you choose, up to fifty years away.
- **Attachments** - add photos, PDFs and files to the day they belong to.
- **Writing prompts** - for when the blank page is the problem. Always optional.

<p align="center">
  <img
    src="preview/renders/02-write.png"
    alt="A quiet place to write: a page of the journal"
  >
</p>

<p align="center">
  <img
    src="preview/renders/03-letters.png"
    alt="Write to your future self: a letter coming out of its envelope"
  >
</p>

### 🕰️ Remember

- **On This Day** - what you wrote on this date in earlier years.
- **Echo** - an older spark returns each day.
- **Calendar** - month and year views; a fuller day is a day you wrote more.
- **Search** - across pages, sparks and opened letters, with highlighted matches.

<p align="center">
  <img
    src="preview/renders/04-sparks.png"
    alt="One line is enough: a passing thought, ready to be saved"
  >
</p>

### 🔒 Private by design

- Your journal **never leaves your device**. The only network connection is to a local AI, if you enable it.
- **One-file backups** - database, attachments and settings in a single `.wattle` file.
- **Export** to HTML, readable in any browser, without Wattle.
- **Trash** - deleted pages wait until you restore them or remove them for good.

### 🤖 Optional local AI

- **Off by default.** Nothing runs and nothing is downloaded until you turn it on.
- Runs through [Ollama](https://ollama.com) on your own computer - pick a model from 0.8B to 27B.
- Rewrites a passage, suggests a title, finds related memories. **It never edits your writing on its own.**
- It describes your writing, never you, and always cites the pages it drew from.

<p align="center">
  <img
    src="preview/renders/07-assistant.png"
    alt="A second opinion, kept private: a passage and a suggested rewrite"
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
</p>

<p align="center">
  <img src="preview/renders/06-languages.png" alt="Wattle speaks 32 languages">
</p>

## ❓ FAQ

<details>
<summary><b>Where is my journal stored?</b></summary>

In `Documents/Wattle` by default: one `wattle.db` file plus an `attachments/`
folder. You can move it anywhere from **Settings**.
</details>

<details>
<summary><b>What happens if I stop using Wattle?</b></summary>

Your journal is a plain SQLite database and a folder of files. Exports open in
any browser, and a `.wattle` backup is a regular ZIP archive
under a different name. Nothing is locked in.
</details>

<details>
<summary><b>Do I need the AI?</b></summary>

No. Wattle is complete without it. The AI is off until you switch it on in
Settings, and even then it runs only on your computer.
</details>

<details>
<summary><b>Which systems are supported?</b></summary>

Windows. The installer is available as an MSI package or an NSIS setup.
</details>

## 🛠️ For developers

How to build Wattle, how it works inside and how to contribute:
**[Wattle for developers](DEVELOPERS.md)**.

## 📃 License

MIT - see [LICENCE](LICENCE).
