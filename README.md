<div align="center">

<a href="https://befields.github.io/arcade-remix/#play=exit-0"><img src="docs/screenshots/departures.webp" alt="$ exit 0 mid-round: the Command Departures board lists dnf, skopeo, helm and other commands, a ×4 combo, the station clock and a train of coloured carriages below" width="800"></a>

# $ exit 0

**A 60-second command rush: type real commands, build the longest train.**

[![Play in your browser](https://img.shields.io/badge/play-in_your_browser-f0561d)](https://befields.github.io/arcade-remix/#play=exit-0)
[![Licence: Apache-2.0](https://img.shields.io/badge/licence-Apache--2.0-blue)](LICENSE)
[![One HTML file](https://img.shields.io/badge/one-HTML_file-555)](dist/exit-0.html)
[![Works offline](https://img.shields.io/badge/works-offline-2e7d32)](#run-it)<br>
[![CI](https://github.com/befields/exit-0/actions/workflows/ci.yml/badge.svg)](https://github.com/befields/exit-0/actions/workflows/ci.yml)
[![CodeQL](https://github.com/befields/exit-0/actions/workflows/codeql.yml/badge.svg)](https://github.com/befields/exit-0/actions/workflows/codeql.yml)
[![Security](https://github.com/befields/exit-0/actions/workflows/security.yml/badge.svg)](https://github.com/befields/exit-0/actions/workflows/security.yml)
[![OpenSSF Scorecard](https://api.scorecard.dev/projects/github.com/befields/exit-0/badge)](https://scorecard.dev/viewer/?uri=github.com/befields/exit-0)

### [▶ Play now](https://befields.github.io/arcade-remix/#play=exit-0)

</div>

## What it is

A 60-second command rush. Type real commands (Linux, containers, OpenShift and Ansible); each new one adds a carriage to your train, and the departure board tells you what it does. Clear a line's target for extra time, and crack the Express clue for double points.

Typing · Linux, Containers, OpenShift, Ansible · 1–2 minutes · 1 player · keyboard or touch.

## What you'll learn

- Everyday Linux and RHEL commands: files, text, processes, services, networking, SELinux and more
- The container CLIs: `podman`, `buildah`, `skopeo` and friends
- The OpenShift and Kubernetes CLIs: `oc`, `kubectl`, `helm`, `tkn`, `virtctl` and more
- The Ansible CLIs: `ansible-playbook`, `ansible-navigator`, `ansible-galaxy`, `ansible-vault` and more
- What each one does: every command you type shows its one-line description on the board, and the results list your whole train with descriptions plus three commands worth knowing next

The bank holds 222 commands (174 Linux, 10 Containers, 21 OpenShift, 17 Ansible). Descriptions were checked against Red Hat, Ansible and upstream docs in December 2026.

## How to play

Type a command and press `Enter`. Just the name is enough, like `podman` or `oc`. Each command you haven't used yet this round scores and adds a carriage; a repeat or an unknown word doesn't (close typos get a "Did you mean…?").

- **Combo:** keep commands coming (one every 5 seconds) for a multiplier up to ×4.
- **Line targets:** hit a line's target (Linux 5, the others 2, then stepping up) for +10 seconds, up to a 2-minute round. With the clock full, a cleared line gives +500 points instead.
- **Next Express:** a clue describes a command; type it for double points. Unsolved clues are revealed after 15 seconds.

When the shift is over you get your score, carriages, lines cleared, a line to copy and share, and your best score (kept in the browser).

| Input | Does |
| --- | --- |
| Typing + `Enter` | Send a command |
| `Esc` | Pause and resume |
| `Enter` on the title or results | Start a round |
| Touch | Tap the command field and type on the on-screen keyboard; every button is tappable |
| Top-right buttons | Sound, day/night and motion |

Plays on laptops and desktops first; tablets and phones work too, in either orientation. Reduced-motion is respected.

## Screenshots

<table>
  <tr>
    <td><img src="docs/screenshots/light-mode.webp" alt="The day look: ten carriages on the train and the board announcing that the Linux line is cleared for +10 seconds"></td>
    <td><img src="docs/screenshots/results.webp" alt="The results card: 3,700 points, the four lines, a share line, the train with what each command does and three commands worth knowing next"></td>
  </tr>
</table>

## Two editions

One build makes two files from the same source:

| File | Edition | Difference |
| --- | --- | --- |
| `dist/exit-0.html` | Red Hat edition | Shows the official Red Hat logo on the title and results panels |
| `dist/exit-0-open.html` | General edition | The same game without the two logo images; nothing else changes |

Both use the Red Hat fonts.

## Run it

Open `index.html` (or the one-file build `dist/exit-0.html`, which runs offline). No install, no network.

## Build

```bash
node tools/build.mjs   # writes dist/exit-0.html (CSS, JS, fonts and logo inlined) and dist/exit-0-open.html
npm ci && npm test     # plays both built editions in headless Chrome
```

The build fails if any external reference or unexpected URL is left in the page, or if the general edition still contains a logo. Edit the source files, never the files in `dist/`.

Every push and pull request runs on GitHub-hosted runners: **CI** rebuilds both editions, checks the committed files match, and plays both in headless Chrome (no page errors, no network requests, real commands score); **CodeQL** and **Security** (dependency review and a gitleaks secret scan, plus an OWASP ZAP baseline scan that runs on pushes to main and weekly) look for security problems; **OpenSSF Scorecard** checks the project's own practices. Still play both editions before sending a pull request. To report a security problem, see [`SECURITY.md`](SECURITY.md).

## How it's made

Plain HTML, CSS and JavaScript with no runtime dependencies (the only npm package, puppeteer-core, drives the browser test). The station, clock and train are SVG drawn by `game.js`; the music and sound effects are synthesized with Web Audio in `audio.js` (no audio files).

- `commands.js`: the command bank (`BANK`: name → line and one-line description) and the Express clue pool. Descriptions were checked against Red Hat, Ansible and upstream docs in December 2026.
- `game.js`: game logic and the SVG station scene. `audio.js`: the original Web Audio music and sound effects. `game.css`: styles.
- `index.html`: the page; `tools/build.mjs` inlines everything into `dist/`.
- `fonts/`: Red Hat Display, Text and Mono (SIL Open Font License 1.1). `brand/`: the official Red Hat logo, unaltered (see `brand/SOURCES.md`).
- `docs/`: the arcade card screenshot and entry, and the README screenshots.

## Contribute

Small pull requests are easiest to review: one idea per pull request. See [`CONTRIBUTING.md`](CONTRIBUTING.md) for the house rules (one offline file, every description checked against the docs, original work only).

**Help wanted:**

- More commands and sharper one-liners in `commands.js`
- New Express clues
- Translations
- Accessibility checks and fixes

**Found a bug, or a description that's wrong?** Open an issue with what you typed, what you expected and what happened, plus your browser and screen size. For a wrong description, link the doc page that says otherwise.

## Part of the Red Hat Arcade Remix

$ exit 0 is one of the games in the [Red Hat Arcade Remix](https://befields.github.io/arcade-remix/): free browser games about Red Hat and open source technology. Every game is one offline HTML file and open for contributions. The arcade's code is at [github.com/befields/arcade-remix](https://github.com/befields/arcade-remix).

## Licences

The code, music, sound, art and text are licensed under the Apache License 2.0 (see [`LICENSE`](LICENSE)). Music and sound are generated in code (no audio files). Not covered by it: the Red Hat fonts (SIL Open Font License 1.1, see [`fonts/OFL.txt`](fonts/OFL.txt)) and the official Red Hat logo, a trademark of Red Hat, Inc. (see [`brand/SOURCES.md`](brand/SOURCES.md)).
