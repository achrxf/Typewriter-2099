# Typewriter 2099

A quiet place to write a novel. One lit page, a steel rail, and a small carriage whose lamp follows every letter. Everything else waits in the Menu. No account, no server, no AI.

## The front room

The app opens on your book as you left it, beside doors to everything else and one thing you have not tried yet. Start typing and you are on the page. Settings, General, can open the page directly instead.

## Writing

- Titles sit at the top of the page; the line you are writing stays still while the page moves
- Light and dark modes, nine pages, five lamps
- Book and chapter titles above the text, with ornaments down the sides, each of which can be turned off
- Spelling in American English, British English and French, with suggestions, and a list of your own words
- Other words for the one you selected (English)
- Curly quotes, long dashes and novel-style indents as you type; `*italic*` and scene breaks (`#`)
- Pictures: add, paste or drop them in, with a caption, a size and text running around them
- Dim everything but the sentence, or turn off deleting while you draft

## The book

- Worlds: every book has its own page, light, notes, scrap board and shelf, with six moods to begin from
- A scrap board for each book: notes, loose words, drawing, pictures and string, saved as a picture if you like
- Chapters and parts, also laid out as cards; notes for people, places and ideas; a drawer for cuts
- Automatic daily versions of each chapter, plus your own, and a comparison that shows what changed
- Review: a helper for spelling and slips, loose ends and to dos, a watch list, close repeats, sentence rhythm
- Daily goal, book length and deadline, sprints
- Reading view on paper, sepia or night, which reads aloud in a natural voice that runs inside the app (eight English voices, downloaded once)

## The classics

Sixty-eight writers, each with a profile: who they were, what a writer can learn from them, lines from their books, and 252 books to read, mark and listen to. A book is fetched when it is opened or kept (all of them come to 67 MB) and works offline from then on.

Most texts and all cover pictures come from [Standard Ebooks](https://standardebooks.org) (CC0; public-domain paintings), the rest from Project Gutenberg's public-domain texts. Only works whose author and known translators died by 1956, or that are openly shared, are included, so Camus, Hesse, Mann and others are not. *Metamorphosis* and *The Trial* are David Wyllie's copyrighted translations, shared under the Project Gutenberg License, which is printed in full at the end of each. `classics/index.json` lists everything; each `.book` is a gzipped list of text blocks.

## Library

- Listen to any book or PDF; the sentence being read is lit on the page
- Read PDF, EPUB, Word, Markdown and text files, full screen or beside the page you are writing
- Highlight and underline in four colours, write notes, draw and pin notes on PDF pages
- Contents, search, bookmarks, and your place kept for each book
- Send a passage to your notes; save the PDF with its marks as real annotations, or the marks as text
- Library files stay on this device. A backup folder also receives `Reading notes.md`, but not the files themselves

## Publish

Choose the page size, margins, typeface, title lettering, ornaments and what to include, and see the real pages before saving.

- PDF with bookmarks and embedded fonts
- Word with the same settings, its fonts inside the file
- E-book (EPUB), Markdown and plain text
- Bring in Word, PDF, EPUB, Markdown and text files

`Ctrl K` opens a menu of everything.

## Tutorial

The tutorial, in Settings under General, opens *Notes from Underground* (Fyodor Dostoevsky, translated by Constance Garnett, 1918, public domain; text from the Standard Ebooks edition, CC0) with every tool at work on it, and a tour of each. It is a separate book that starts fresh each time and never touches your own. A new feature gets a new step in `STEPS` in `demo.js`.

## Put it online

Settings > Pages > Deploy from a branch > `main`, `/ (root)`. It can then be installed like an app, and it works offline.

## Where the writing is kept

On your device. It is never uploaded and never enters this repository. Clearing the site's data erases it, so choose a backup folder (Chrome or Edge) or download backups under Import and backup. Do not commit your backups to a public repository.

## Files

`app.js` the app, `home.js` the front room, `sound.js` music and ambience, `classics.js` the classics, `readers.js` choosing a voice, `say` the voice samples, `book.js` page layout and PDF, `files.js` Word, EPUB and import, `lib.js` the library, `board.js` the scrap board, `voice.js` and `voice-worker.js` reading aloud, `voices` the voices, `demo.js` and `demo-book.json` the tutorial, `ornaments.js` the drawn ornaments, `spell.js` the spelling worker, `sw.js` offline use. No build step. `vendor` holds pdf-lib, fontkit, pdf.js, nspell, the dictionaries and a word list from WordNet; `fonts` holds the typefaces. Their licences are in `vendor/licenses` and `fonts/licenses`.

## The Windows app

`download/Typewriter2099-Setup-1.0.0.exe` installs for one user, with no administrator rights. Books are saved inside the app and as files in `Documents\Typewriter 2099`, with a copy for each of the last 30 days. Voices and piano sets are fetched from this page when first used, and then kept. When a new version is pushed here, the app offers to update itself; each file is checked against `version.json` before it is used, and a version that does not start is left behind.

The program connects to this page only: for new versions, voices and piano. Nothing you write is sent anywhere.

## Music

Fifteen sets of classical piano for different moods, about 50 minutes each, with rain, wind, fire and other rooms to put beneath. The arrow beside a set keeps it for offline use; one button keeps them all (about 420 MB).

Piano performances by Bernd Krueger (piano-midi.de), CC BY-SA 3.0 DE, rendered for this app; the recordings in `music/` carry the same licence. Piano sound: Salamander Grand by Alexander Holm, CC BY 3.0. The ambience is generated in the app.
