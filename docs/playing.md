# Playing $ exit 0

The full rules. The short version is in the [README](../README.md#how-to-play).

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

**Demo.** Leave the title alone for 20 seconds and the game plays itself, like an arcade cabinet: a scripted player races an Expert rush for about 35 seconds, typing real commands in their common forms and answering each Express clue, then the title comes back. A **DEMO** label shows while it runs. Any key, click, tap or gamepad button ends it at once and returns to the title (that press does nothing else). The demo is silent and saves nothing: no scores, best or settings. With reduced motion or Pause motion on, it never starts by itself.

## What's in the bank

The bank holds 222 commands (174 Linux, 10 Containers, 21 OpenShift, 17 Ansible), each with its one-line description and its common form, and 86 Express clues in four tiers. Every description, form and clue answer has its source in [`docs/facts.md`](facts.md) (checked against man pages, `--help` output and Red Hat, Ansible and upstream docs, December 2026).

Learning more about *how* to use these commands, flag by flag, is [Command Quest](https://github.com/befields/command-quest)'s job: the end screen points there as the next step.
