# Typewriter 2099

A visual typewriter for writing a book yourself. No account, no server, no AI.

- Paper, rail, lamp and striking hammer that follow every letter
- Six drawn scenes, plus paper, ink, typeface, machine finish, ribbon wear and movement settings
- Key, bell, carriage-return and room sounds, all generated in the browser
- Chapters, daily word goal, reading view, and a "no erasing" mode
- Backup (.json), Markdown and plain-text export

## Put it online

1. Keep `index.html` and the `fonts` folder together in the repository.
2. Settings > Pages > Deploy from a branch > `main`, folder `/ (root)`.

## Where the writing is kept

In the browser's own storage, on the device you write on. It is never uploaded and never enters this repository. Clearing browser data erases it, so use Book > Download backup regularly. Do not commit backups to a public repository.

## Fonts

Bundled so the page works offline. Special Elite is under the Apache License 2.0; the others are under the SIL Open Font License 1.1. Full texts are in `fonts/licenses`.
