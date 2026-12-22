# Typewriter 2099

A quiet place to write a novel. One lit page, a steel rail, and a small carriage whose lamp follows every letter. Everything else stays out of sight until you ask for it. No account, no server, no AI.

## Writing

- The line you are writing stays still while the page moves
- The slit on the carriage fills as you reach the day's goal
- Curly quotes, long dashes and novel-style indents as you type; `*italic*` and scene breaks (`#`)
- Dim everything but the sentence or paragraph
- Put anything unsure in `[square brackets]` and find it later under Review

## The book

- Chapters and parts, with a summary and stage for each; drag to reorder, split, remove and restore
- Notes for people, places and ideas, and a drawer for passages you cut
- Automatic daily versions of each chapter, plus your own
- Find and replace across the book
- Review: loose ends, a personal watch list, close repeats, sentence rhythm
- Daily goal, book length and deadline, sprints
- Reading view that can read aloud
- Export: Word in standard manuscript format, EPUB, PDF by printing, Markdown, text
- Import: Word, Markdown, text

`Ctrl K` opens a menu of everything.

## Put it online

Settings > Pages > Deploy from a branch > `main`, `/ (root)`. The browser can then install it like an app, and it works offline.

## Where the writing is kept

In the browser's storage on your device. It is never uploaded and never enters this repository. Clearing browser data erases it, so choose a backup folder (Chrome or Edge) or download backups under Export and backup. Do not commit your backups to a public repository.

## Files

`index.html`, `app.css`, `app.js` (the app), `files.js` (Word, EPUB and import), `sw.js` (offline). No build step. Fonts are bundled; their licences are in `fonts/licenses`.
