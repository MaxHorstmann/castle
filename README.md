# Castle

A point-and-click adventure in the style of the classic *Maniac Mansion*.

Play it at https://maxhorstmann.net/castle/

## Current state

Skeleton only: a single room (the Great Hall), a walking character, and a verb interface:

- **Verbs:** the 15 Maniac Mansion verbs — Push, Pull, Give, Open, Close, Read, Walk to, Pick up, What is, New kid, Unlock, Use, Turn on, Turn off, Fix (`Use X with Y`, `Give X to Y`, `Unlock X with Y`)
- **Sentence line** shows the action being built as you hover objects
- **Inventory** for picked-up items
- A tiny puzzle: find the key and get the door open

See [DESIGN.md](DESIGN.md) for the story, characters, rooms and puzzles.

## Tech

Single `index.html` with a `<canvas>` and vanilla JavaScript — no build step. Open `index.html` in a browser to play locally.
