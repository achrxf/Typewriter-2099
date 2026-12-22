# Typewriter 2099

A quiet place to write a novel. One lit page, a steel rail, and a small carriage whose lamp follows every letter. Everything else stays out of sight until you ask for it. No account, no server, no AI.

## Writing

- The line you are writing stays still while the page moves; light and dark modes, eight pages, five lamps
- Book and chapter titles above the text, with ornaments down the sides, each of which can be turned off
- Spelling in American English, British English and French, with suggestions, and a list of your own words
- Other words for the one you selected (English)
- Curly quotes, long dashes and novel-style indents as you type; `*italic*` and scene breaks (`#`)
- Pictures: add, paste or drop them in, with a caption, a size and text running around them
- Dim everything but the sentence, or turn off deleting while you draft

## The book

- Several books; chapters and parts, also laid out as cards; notes for people, places and ideas; a drawer for cuts
- Automatic daily versions of each chapter, plus your own, and a comparison that shows what changed
- Review: a helper for spelling and slips, loose ends and to dos, a watch list, close repeats, sentence rhythm
- Daily goal, book length and deadline, sprints
- Reading view on paper, sepia or night, which can read aloud

## Publish

Choose the page size, margins, typeface, title lettering, ornaments and what to include, and see the real pages before saving.

- PDF with bookmarks and embedded fonts
- Word with the same settings, its fonts inside the file
- E-book (EPUB), Markdown and plain text
- Bring in Word, PDF, EPUB, Markdown and text files

`Ctrl K` opens a menu of everything.

## Put it online

Settings > Pages > Deploy from a branch > `main`, `/ (root)`. The browser can then install it like an app, and it works offline.

## Where the writing is kept

In the browser's storage on your device. It is never uploaded and never enters this repository. Clearing browser data erases it, so choose a backup folder (Chrome or Edge) or download backups under Import and backup. Do not commit your backups to a public repository.

## Files

`app.js` the app, `book.js` page layout and PDF, `files.js` Word, EPUB and import, `ornaments.js` the drawn ornaments, `spell.js` the spelling worker, `sw.js` offline use. No build step. `vendor` holds pdf-lib, fontkit, pdf.js, nspell, the dictionaries and a word list from WordNet; `fonts` holds the typefaces. Their licences are in `vendor/licenses` and `fonts/licenses`.
