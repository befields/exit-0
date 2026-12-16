# $ exit 0

A 60-second command rush. Type real commands (Linux, containers, OpenShift and Ansible); each new one adds a carriage to your train, and the board tells you what it does.

- **Combo:** keep commands coming (one every 5 seconds) for a multiplier up to ×4.
- **Line targets:** hit a line's target (Linux 5, the others 2, then stepping up) for +10 seconds, up to a 2-minute round.
- **Next Express:** a clue describes a command; type it for double points. Unsolved clues are revealed after 15 seconds.

Plays on laptops and desktops first; tablets and phones work too, in either orientation. Keyboard: `Enter` send, `Esc` pause. Settings for sound, day/night and motion are top right; reduced-motion is respected.

## Play
Open `index.html` (or the one-file build `dist/exit-0.html`, which runs offline).

## Build
```bash
node tools/build.mjs   # writes dist/exit-0.html (CSS, JS, fonts and logo inlined) and dist/exit-0-open.html
```

Two editions come from one build: `dist/exit-0.html` is the Red Hat edition with the official logo, and `dist/exit-0-open.html` is the general edition without it. Edit the source files, never the files in `dist/`.

## Files
- `commands.js`: the command bank (`BANK`: name → line and one-line description) and the Express clue pool. Descriptions were checked against Red Hat, Ansible and upstream docs in December 2026.
- `game.js`: game logic and the SVG station scene. `audio.js`: the original Web Audio music and sound effects. `game.css`: styles.
- `fonts/`: Red Hat Display, Text and Mono (SIL Open Font License 1.1). `brand/`: the official Red Hat logo, unaltered (see `brand/SOURCES.md`).

## Contribute
More commands and better one-liners, new Express clues, translations, and accessibility fixes are all welcome. See `CONTRIBUTING.md`.

## Licences
The code, music, sound, art and text are licensed under the Apache License 2.0 (see `LICENSE`). Music and sound are generated in code (no audio files). Not covered by it: the Red Hat fonts (SIL Open Font License 1.1) and the official Red Hat logo, a trademark of Red Hat, Inc.
