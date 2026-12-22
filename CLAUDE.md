# Working on Typewriter 2099

- Plain HTML, CSS and JavaScript with no build step. New files must also be listed in `sw.js`, and its cache name raised.
- Every new feature also gets a step in `STEPS` in `demo.js`, with example material in `build()` when it needs some, so that the demo always shows everything.
- The demo is a separate book (`demo: true`). It must never write to the owner's books, shelf, backup folder or library.
- The owner likes the writing page as it is: the rail, the carriage, the fan of light. Show a picture before changing that look.
- Saved books must keep opening: extend `clean()` in `app.js`, never rename stored keys.
