# Castle

A point-and-click adventure in the style of the classic *Maniac Mansion*.

Play it at https://maxhorstmann.net/castle/

## Current state

Engine in place, rooms being added one at a time (see [DESIGN.md](DESIGN.md)). Playable now: Gate (start), Courtyard, Great Hall, Kitchen, Library, Garden, Graveyard, Wine Cellar, Dungeon, Gallery, Bedroom, Battlements.

- **Three kids** — Tess, Ollie and Pip — each with their own inventory; switch with *New kid*
- **Title screen** with *Continue*; progress autosaves to the browser (Esc returns to the menu)

- **Verbs:** the 15 Maniac Mansion verbs — Push, Pull, Give, Open, Close, Read, Walk to, Pick up, What is, New kid, Unlock, Use, Turn on, Turn off, Fix (`Use X with Y`, `Give X to Y`, `Unlock X with Y`)
- **Sentence line** shows the action being built as you hover objects
- A tiny puzzle: find the key and get the door open

See [DESIGN.md](DESIGN.md) for the story, characters, rooms and puzzles.

## Tech

`<canvas>` and vanilla JavaScript — no build step. Open `index.html` in a browser to play locally.

- `js/engine.js` — rendering, verbs, kids, inventory, walking, cutscenes, save/load
- `js/rooms/*.js` — one file per room, registered with `defineRoom()` / `defineItem()`
- `js/game.js` — start room, intro, boot
