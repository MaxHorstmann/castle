# Castle

A point-and-click adventure in the style of the classic *Maniac Mansion*.

Play it at https://maxhorstmann.net/castle/

## Current state

Skeleton only: a single room (the Great Hall), a walking character, and a verb interface:

- **Verbs:** Walk to, Look at, Pick up, Open, Close, Use (`Use X with Y` for inventory items)
- **Sentence line** shows the action being built as you hover objects
- **Inventory** for picked-up items
- A tiny puzzle: find the key and get the door open

## Tech

Single `index.html` with a `<canvas>` and vanilla JavaScript — no build step. Open `index.html` in a browser to play locally.
