# Working on Typewriter 2099

- Plain HTML, CSS and JavaScript with no build step. New files must also be listed in `sw.js`, and its cache name raised. Raise the `?v=` number on the files in `index.html` to match, or devices mix old and new files for ten minutes.
- To release: `python3 tools/release.py "What is new"` raises every version number and writes `version.json`, which the installed app reads to offer the update. Then commit and push. Never edit those numbers by hand.
- The installed app is `desktop/` (Electron) around the same files. Pages reach the disk only through `self.desk` (see `desktop/preload.js`). A new installer (`tools/windows.sh`) is needed only when something in `desktop/` changes; the pages update themselves.
- `music/*.webm` and `voices/*.bin` are fetched on demand: keep them out of `sw.js` and `version.json`. The same goes for `classics/*.book`, which the page fetches itself, from the project page when inside the installed app.
- Every new feature also gets a step in `STEPS` in `demo.js`, with example material in `build()` when it needs some, so that the tutorial always shows everything.
- The tutorial is a separate book (`demo: true`). It must never write to the owner's books, shelf, backup folder or library.
- The owner likes the writing page as it is: the rail, the carriage, the fan of light. Show a picture before changing that look.
- Saved books must keep opening: extend `clean()` in `app.js`, never rename stored keys.
- Never write "browser" in the app's own words: it may become an installed app. Say "this device" or "the app".
- Bars for selected text sit at the bottom of the screen, because the system shows its own pop-up beside a selection.
- `voices/*.bin` are about 63 MB each. Keep every file under 100 MB, and keep voices out of the list in `sw.js`.
