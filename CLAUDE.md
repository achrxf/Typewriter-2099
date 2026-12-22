# Working on Typewriter 2099

- Plain HTML, CSS and JavaScript with no build step. New files must also be listed in `sw.js`, and its cache name raised. Raise the `?v=` number on the files in `index.html` to match, or devices mix old and new files for ten minutes.
- Every new feature also gets a step in `STEPS` in `demo.js`, with example material in `build()` when it needs some, so that the tutorial always shows everything.
- The tutorial is a separate book (`demo: true`). It must never write to the owner's books, shelf, backup folder or library.
- The owner likes the writing page as it is: the rail, the carriage, the fan of light. Show a picture before changing that look.
- Saved books must keep opening: extend `clean()` in `app.js`, never rename stored keys.
- Never write "browser" in the app's own words: it may become an installed app. Say "this device" or "the app".
- Bars for selected text sit at the bottom of the screen, because the system shows its own pop-up beside a selection.
- `voices/*.bin` are about 63 MB each. Keep every file under 100 MB, and keep voices out of the list in `sw.js`.
