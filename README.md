<div align="center">

<img src="docs/screenshots/title.webp" alt="$ exit 0 title screen in the Red Hat edition at night: the Red Hat logo and the split-flap $ EXIT 0 sign, You'll learn in three lines, the four steps of the learning trains, the Start learning and Expert rush buttons, with the dimmed station, the departure board and the clock behind" width="800">

# $ exit 0

**Learn which command does which job, one train at a time, then race the 60-second rush.**

[![Play in your browser](https://img.shields.io/badge/play-in_your_browser-f0561d)](https://befields.github.io/arcade-remix/#play=exit-0)
[![Licence: Apache-2.0](https://img.shields.io/badge/licence-Apache--2.0-blue)](LICENSE)
[![One HTML file](https://img.shields.io/badge/one-HTML_file-555)](dist/exit-0.html)
[![Works offline](https://img.shields.io/badge/works-offline-2e7d32)](#run-build-test)

### [▶ Play now](https://befields.github.io/arcade-remix/#play=exit-0)

</div>

## What it is

A train pulls into the station with a few commands on board and one line on what each one does. Then the lines go blank: name the command for each job and its carriage departs, while a miss waits on the siding for a second try. Survive eight trains, from Linux basics to deep cuts, then take on the Expert rush: 60 seconds, any command you know, and the longest train wins.

## What you'll learn

- Which command does which job, across Linux, containers, OpenShift and Ansible.
- The common form of each one, like `podman run IMAGE` or `oc get pods`.
- Where to read more: `man`, `--help` and `ansible-doc`.

The bank holds 222 commands and 86 Express clues, each with its source in [`docs/facts.md`](docs/facts.md). When you want the flags, [Command Quest](https://github.com/befields/command-quest) is the next stop.

## How to play

| Do this | Keyboard | Touch |
| --- | --- | --- |
| Send a command | Type it, then `Enter` | Tap the command field and type |
| Start learning, send the train off, go on, play again | `Enter` | Tap the button |
| Pause (how to play and what you'll learn are here) | `Esc` | |
| Sound, day or night, motion | | Buttons, top right |

**The goal:** empty every train with first-try answers (100 points each; guesses pay far less), and in the rush, build the longest train before the clock runs out. **Modes:** *Start learning* runs the eight trains with review trains in between; *Expert rush* is 60 seconds of any command you know, with line targets for extra time and Express clues for multiplied points. Every rule and score: [`docs/playing.md`](docs/playing.md).

**Demo:** leave the title alone for 20 seconds and the game plays an Expert rush by itself for about 38 seconds, typing real commands and Express answers at human speed, then the title comes back. Any key, click, tap or gamepad button ends it (that press does nothing else). It saves nothing, makes no sound, and never starts by itself with reduced motion on (your system's setting, or Pause motion). `exit-0.html?demo=1` starts it after 2 seconds and loops it; `&label=0` hides the DEMO label.

## Screenshots

<table>
  <tr>
    <td align="center" width="33%"><img src="docs/screenshots/gameplay.webp" alt="The Expert rush: the Command Departures board lists firewall-cmd, skopeo, helm, tar and other commands with their lines, points and FORM or EXPRESS marks, a ×4 combo, the Linux line cleared for +10 seconds, the next Express clue, and a train of ten coloured carriages"><br><sub>The rush: every new command adds a carriage</sub></td>
    <td align="center" width="33%"><img src="docs/screenshots/learning.webp" alt="Train 1 of 8, Linux basics: seven carriages, each a command (ls, cd, pwd, cp, mv, mkdir, rm) with one line on what it does, the study timer and the I'm ready button"><br><sub>Study the train, then name each command</sub></td>
    <td align="center" width="33%"><img src="docs/screenshots/results.webp" alt="The end screen: 7,600 points, three of four lines cleared, You can now lines, your train with each command's common form, three commands worth knowing next, and the next step, Command Quest"><br><sub>The end screen: what you can now do</sub></td>
  </tr>
</table>

## Editions

The Red Hat edition (`dist/exit-0.html`) shows the official Red Hat logo; the general edition (`dist/exit-0-open.html`) has none. Both use the Red Hat fonts.

## Run, build, test

Open `index.html`, or the one-file build `dist/exit-0.html`, in a browser. No install, no network.

```bash
npm ci
node tools/build.mjs    # both editions into dist/ (commit them with your change)
npm test                # plays both editions in headless Chrome: smoke test, then the learning tests
npm run test:learning   # the learning tests alone
```

How it's made, the editions and CI: [`docs/development.md`](docs/development.md). To help, read [`CONTRIBUTING.md`](CONTRIBUTING.md); to report a security problem, see [`SECURITY.md`](SECURITY.md).

## Part of the Arcade Remix

One of the games in the [Red Hat Arcade Remix](https://befields.github.io/arcade-remix/): small open source games about Red Hat and open source tech that you play in the browser.

## Credits and license

Created by Benny Fields, with the help of AI tools.

Apache License 2.0 (see [`LICENSE`](LICENSE)) for the code, music, sound, art and text. The music and sound are generated in code, with no audio files. These keep their own terms:

- the official Red Hat logo, a trademark of Red Hat, Inc., in the Red Hat edition only (see [`brand/SOURCES.md`](brand/SOURCES.md));
- the Red Hat Display, Text and Mono fonts (SIL Open Font License 1.1, see [`fonts/OFL.txt`](fonts/OFL.txt)).
