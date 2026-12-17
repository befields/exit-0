<div align="center">

<a href="https://befields.github.io/arcade-remix/#play=exit-0"><img src="docs/screenshots/departures.webp" alt="$ exit 0 mid-round: the Command Departures board lists ansible-navigator, oc, podman, systemctl and other commands, most marked FORM for their common form, a ×4 combo, an Express clue describing a job, the station clock and a train of coloured carriages below" width="800"></a>

# $ exit 0

**Learn which command does which job, one train at a time, then race the 60-second rush.**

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

Learn the commands first: a train pulls in with a few commands and what each one does, leaves, and you rebuild it by naming the command for each job (Linux, containers, OpenShift and Ansible, eight trains from basics to deep cuts). Then try the Expert rush, a 60-second race: type real commands; each new one adds a carriage to your train, and the departure board tells you what it does and its common form. Clear a line's target for extra time, clear all four lines for the full timetable, and crack the Express clue (a job described, you name the tool) for multiplied points.

Typing · Linux, Containers, OpenShift, Ansible · 1–2 minutes · 1 player · keyboard or touch.

## What you'll learn

- Which command does which job, across Linux, containers, OpenShift and Ansible.
- The common form of each one, like `podman run IMAGE` or `oc get pods`.
- Where to read more: `man`, `--help` and `ansible-doc`.

The bank holds 222 commands (174 Linux, 10 Containers, 21 OpenShift, 17 Ansible), each with its one-line description and its common form, and 86 Express clues in four tiers. Every description, form and clue answer has its source in [`docs/facts.md`](docs/facts.md) (checked against man pages, `--help` output and Red Hat, Ansible and upstream docs, December 2026).

Learning more about *how* to use these commands, flag by flag, is [Command Quest](https://github.com/befields/command-quest)'s job: the end screen points there as the next step.

## How to play

The game has two modes: **Start learning** (the default, for anyone new to the commands) and **Expert rush** (60 seconds, type any command you know).

### Learning trains

1. **Study the train.** A train pulls in at the bottom of the screen. Each carriage is one command and one sentence on what it does (`ls`: Lists the files in a folder). Take up to 45 seconds, then press `Enter`.
2. **Empty the train.** The sentences go blank, but every carriage keeps its name, at the bottom and on the departure board. The yellow box gives you one job at a time ("Type the command on the train that does this"); type the command. A right answer shows that carriage's sentence again and it departs, so the train gets shorter until only the engine is left, and then the engine leaves too.
3. **First try pays most:** 100 points, 50 after a wrong pick, 25 on a second try, and each wrong pick costs 25 (the picked carriage jolts and the why line says what it really does). Two wrong picks or 20 seconds and a card shows the answer, what it does, its common form and where to read more; that carriage waits on the **siding** and couples back on at the end of the train for a second try. Guessing your way down the train scores far less than knowing.
4. **Eight trains:** Linux basics, reading files, running a host, more Linux, containers and OpenShift, Ansible, RHEL admin, and the deep cuts. After trains 2, 4 and 6 a **connecting train** brings back 5 earlier commands, the ones you missed first, with no study time. After each train a station card reviews it (first try or missed, and each command's common form); go on to the next train or end and see what you learned.

### Expert rush

Type a command and press `Enter`. Each command you haven't used yet this round scores and adds a carriage.

- **Points:** everyday Linux tools score 50, RHEL admin tools (systemctl, dnf, firewall-cmd, SELinux, storage…) 100, and container, OpenShift and Ansible CLIs 150.
- **Common form:** type the command the way it is usually used (`tar -xzf FILE.tar.gz`, `podman run IMAGE`, `oc get pods`) for +100. Any argument values work. The bonus is for recall: a form the screen has already shown you earns no bonus.
- **Short names:** a command name of one or two letters (`ls`, `oc`, `w`) only counts with an argument, so stray letters don't score by accident (an Express answer is the exception).
- **Combo:** keep commands coming (one every 5 seconds) for a multiplier up to ×4.
- **Line targets:** hit a line's target (Linux 5, the others 2, then stepping up) for +10 seconds, up to a 2-minute round. Clear all four lines for the **full timetable**.
- **Next Express:** the yellow box at the bottom describes a job ("Type the tool for this job"); type the tool for it. Tier 1 is everyday Linux (`systemctl`, `grep`, `ssh`…), shows the answer's length and pays ×2. After two first-try solves, tier 2 is common Red Hat tools (`oc`, `ansible-playbook`, `firewall-cmd`…) with no length hint (×3); after four, tier 3 asks for the tool *and* its common form (×4); after six, **deep cuts** for specialists (`roxctl`, `oc-mirror`, `leapp`…) pay ×5. Halfway through its time, every clue shows the answer's first letter.
- **Mistakes teach:** a typo, a repeat or a bare short name gets a why line under the command field that stays until your next command scores. A missed Express stops the clock on a card with the job, the answer, what it does, its common form and where to read more. It comes back later in the same shift for a second try (and until then, its answer is saved for it).

When the shift is over (or you end it from the pause menu or a station card), the end screen shows what you can now do, every miss with the right answer and where to read more (`man CMD`, `CMD --help`, `help CMD` for shell builtins, `ansible-doc`), your train with each command's common form, three commands worth knowing next, and the next step: Command Quest.

| Input | Does |
| --- | --- |
| Typing + `Enter` | Send a command |
| `Esc` | Pause (how to play and what you'll learn are on the pause card) and resume |
| `Enter` on the title, the study train, a why card, a station card or the results | Start learning, send the train off, go on, or play again |
| Touch | Tap the command field and type on the on-screen keyboard; every button is tappable |
| Top-right buttons | Sound, day/night and motion |

Plays on laptops and desktops first; tablets and phones work too, in either orientation. Reduced-motion is respected.

## Screenshots

<table>
  <tr>
    <td><img src="docs/screenshots/light-mode.webp" alt="The day look: ten carriages on the train and a +10 seconds flash as the OpenShift line is cleared"></td>
    <td><img src="docs/screenshots/results.webp" alt="The end screen: the score and the four lines, You can now lines, what you missed with the right answer and where to read more, and the train with each command's common form"></td>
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
npm ci && npm test     # plays both built editions in headless Chrome: smoke test, then the learning tests
```

The build fails if any external reference or unexpected URL is left in the page, or if the general edition still contains a logo. Edit the source files, never the files in `dist/`.

Every push and pull request runs on GitHub-hosted runners: **CI** rebuilds both editions, checks the committed files match, and plays both in headless Chrome (no page errors, no network requests, real commands score); **CodeQL** and **Security** (dependency review and a gitleaks secret scan, plus an OWASP ZAP baseline scan that runs on pushes to main and weekly) look for security problems; **OpenSSF Scorecard** checks the project's own practices. Still play both editions before sending a pull request. To report a security problem, see [`SECURITY.md`](SECURITY.md).

## How it's made

Plain HTML, CSS and JavaScript with no runtime dependencies (the only npm package, puppeteer-core, drives the browser test). The station, clock and train are SVG drawn by `game.js`; the music and sound effects are synthesized with Web Audio in `audio.js` (no audio files).

- `commands.js`: the command bank (`BANK`: name → line and one-line description), each command's common forms (`FORMS`), the Express clues (`EXPRESS`, four tiers) and where to read more. Sources: `docs/facts.md`.
- `tests/smoke.cjs` (loads, no network, scores) and `tests/learning.cjs` (the Arcade learning standard: scoring rules, the why card and comeback, the end screen after a loss or a quit, and a bot that follows on-screen prompts and must not win).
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
