# Contributing to $ exit 0

Thanks for helping. Small pull requests are easiest to review: one idea per pull request.

## Good ways to help

- More commands and sharper one-liners in `commands.js`
- New Express clues
- Translations
- Accessibility checks and fixes

## Build and test

Open `index.html` in a browser to play from the source files. `node tools/build.mjs` writes both editions to `dist/`: `exit-0.html` (Red Hat edition, with the official logo) and `exit-0-open.html` (general edition, no logo). `npm ci && npm test` plays both in headless Chrome, and CI runs the same test plus the security scans on every pull request. Play both yourself too before sending a pull request. How it's made: [`docs/development.md`](docs/development.md).

## House rules

- One offline file. No network calls, no tracking, no external scripts.
- Every command description is checked against the official documentation. Add the page you checked to the pull request.
- Original art, music and ideas only.
- Keyboard, touch, light and dark modes, and Pause motion must keep working.
- The official Red Hat logo and fonts are used unaltered.

## Found a bug, or a description that's wrong?

Open an issue with what you typed, what you expected and what happened, plus your browser and screen size. For a wrong description, link the doc page that says otherwise.

## Licence

By sending a pull request you agree that your contribution is licensed under the Apache License 2.0, the same as the rest of this repository (see `LICENSE`).
