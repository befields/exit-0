# Developing $ exit 0

How the game is built, tested and laid out. The [README](../README.md) has the short version.

## Run it

Open `index.html` (or the one-file build `dist/exit-0.html`, which runs offline). No install, no network.

## Build and test

```bash
node tools/build.mjs   # writes dist/exit-0.html (CSS, JS, fonts and logo inlined) and dist/exit-0-open.html
npm ci && npm test     # plays both built editions in headless Chrome: smoke test, then the learning tests
```

The build fails if any external reference or unexpected URL is left in the page, or if the general edition still contains a logo. Edit the source files, never the files in `dist/`.

Every push and pull request runs on GitHub-hosted runners: **CI** rebuilds both editions, checks the committed files match, and plays both in headless Chrome (no page errors, no network requests, real commands score); **CodeQL** and **Security** (dependency review and a gitleaks secret scan, plus an OWASP ZAP baseline scan that runs on pushes to main and weekly) look for security problems; **OpenSSF Scorecard** checks the project's own practices. Still play both editions before sending a pull request. To report a security problem, see [`SECURITY.md`](../SECURITY.md).

## Two editions

One build makes two files from the same source:

| File | Edition | Difference |
| --- | --- | --- |
| `dist/exit-0.html` | Red Hat edition | Shows the official Red Hat logo on the title and results panels |
| `dist/exit-0-open.html` | General edition | The same game without the two logo images; nothing else changes |

Both use the Red Hat fonts.

## How it's made

Plain HTML, CSS and JavaScript with no runtime dependencies (the only npm package, puppeteer-core, drives the browser test). The station, clock and train are SVG drawn by `game.js`; the music and sound effects are synthesized with Web Audio in `audio.js` (no audio files).

- `commands.js`: the command bank (`BANK`: name → line and one-line description), each command's common forms (`FORMS`), the Express clues (`EXPRESS`, four tiers) and where to read more. Sources: [`docs/facts.md`](facts.md).
- `tests/smoke.cjs` (loads, no network, scores) and `tests/learning.cjs` (the Arcade learning standard: scoring rules, the why card and comeback, the end screen after a loss or a quit, and a bot that follows on-screen prompts and must not win).
- `game.js`: game logic and the SVG station scene. `audio.js`: the original Web Audio music and sound effects. `game.css`: styles.
- `index.html`: the page; `tools/build.mjs` inlines everything into `dist/`. `tools/facts-check.mjs` checks every common form against the local man page or `--help` (`node tools/facts-check.mjs > facts-check.json`); it was used to build `docs/facts.md`.
- `fonts/`: Red Hat Display, Text and Mono (SIL Open Font License 1.1). `brand/`: the official Red Hat logo, unaltered (see `brand/SOURCES.md`).
- `docs/`: the facts, these notes and the full rules (`playing.md`), the arcade card screenshot and entry, and the README screenshots.
