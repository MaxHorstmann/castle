# Castle — Game Design

A point-and-click adventure in the spirit of *Maniac Mansion*: three kids, one creepy
castle, 15 verbs, lots of things to poke at. Working title: **Castle**.

## Story

Every hundred years a red **Crimson Moon** rises over the village of Lindenbrook, and
every hundred years somebody disappears up at **Castle Grimhold**.

Tonight it's **Hugo**. He climbed the hill on a dare ("one night in the castle, chicken!")
and never came back. His three best friends — **Tess**, **Ollie** and **Pip** — grab
their jackets and sneak up after him.

The castle belongs to **Countess Morwen Vex**, a reclusive alchemist who looks thirty and
is closer to three hundred. Each Crimson Moon she brews her *Elixir of Ever-Youth* at the
top of the tower. The recipe calls for moonlight, a moonflower — and the courage of a
brave heart. Hugo has a brave (if not very smart) heart, and he's currently locked in a
cage of enchanted ice next to her cauldron.

The kids have until the moon is high to get in, get past the butler, earn the help of a
ghost, a dragon and a raven, climb the tower and turn the Countess's own moonlight
against her.

**Ending:** a mirror reflects the moonbeam onto the Countess; three centuries catch up with
her at once and she shrivels into a tiny, very sleepy old lady who only wants a cup of
tea. Dragon fire melts Hugo's cage, and the four friends walk home across the drawbridge
as the sun comes up.

## Playable kids

Switch between them with **New kid**. Each has their own position, room and inventory;
kids in the same room can **Give** items to each other.

| Kid | Personality | Special ability |
|---|---|---|
| **Tess** | Bold, bossy, the leader | The only one brave enough to approach the ghost (others: "No way am I going near that!") |
| **Ollie** | Tinkerer, pockets full of string | The only one who can **Fix** things (fuse box, a dragon's tooth) |
| **Pip** | Smallest, youngest, fearless climber | The only one who fits through the moat drain and into the dumbwaiter |

## Other characters

| Character | Where | Role |
|---|---|---|
| **Hugo** | Lab (ice cage) | The friend to rescue |
| **Countess Morwen Vex** | Lab | Villain. Zaps intruders to the Dungeon unless defeated quickly |
| **Grimsby** the butler | Kitchen ↔ Great Hall patrol | Catches kids and throws them in the Dungeon. Crossword addict — give him the newspaper and he sits in the kitchen for the rest of the night |
| **Sir Aldric** (ghost knight) | Gallery | Blocks the tower door. Has been looking for his helmet for 400 years |
| **Ember** (baby dragon) | Dungeon | Chained, miserable, terrible toothache. Fix the tooth and she'll light your lantern with dragon fire |
| **Edgar** the raven | Battlements | Hoards shiny things, including the Lab key. Will trade for something shinier |
| **Gorm & Gilda** (gargoyles) | Gate | Bickering stone gargoyles. Comment on what you do and drop hints |

## Verbs

`Push Pull Give Open Close Read Walk to Pick up What is New kid Unlock Use Turn on Turn off Fix`

Two-object verbs: `Use X with Y`, `Give X to Y`, `Unlock X with Y`.

## Map

```
                [12 Battlements]──[13 Lab]
                       │ tower door
 [11 Bedroom]────[10 Gallery]
                       │ stairs
 [7 Library]────[5 Great Hall]────[6 Kitchen]
                  │         │
                  │         └─ cellar door ─[8 Wine Cellar]──[9 Dungeon]
                  │ front door
 [1 Gate]═drawbridge═[2 Courtyard]──[3 Garden]──[4 Graveyard]

 Shortcuts: Gate → Courtyard through the moat drain (Pip only)
            Kitchen → Bedroom by dumbwaiter (Pip only)
```

Outside: Gate, Courtyard, Garden, Graveyard, Battlements. Inside: everything else.

## Rooms

### 1. Gate (outside, start)
Moonlit road ending at the moat. Drawbridge is **raised**.
- **Mailbox** — Open: contains the **newspaper** (crossword half-finished in purple ink).
- **Drawbridge** — up; Push/Pull: "It's ten tons of oak, and it's on the other side."
- **Drain grate** at the moat's edge — Pip can squeeze through (→ Courtyard). Others are too big.
- **Bell pull** — Pull: a distant bell; Grimsby yells "We're closed!" from a window.
- **Gorm & Gilda** — gargoyles on the gateposts; banter and hints.
- **Sign** — Read: "Castle Grimhold. NO visitors. NO salesmen. NO children. — The Management".

### 2. Courtyard (outside)
- **Winch lever** — Pull (from the inside): lowers the drawbridge so everyone can come in.
- **Front door** — locked. Unlock with the **front door key**.
- **Flowerpot** — Push: reveals the **front door key** ("Classic.").
- **Fountain** — Pick up: a shiny **silver coin** at the bottom.
- **Well** — What is / Read: "Wishing well — 1 coin per wish". (Red herring for the coin.)
- Arch → Garden.

### 3. Garden (outside)
- **Scarecrow** — wearing a dented knight's helmet. Pull scarecrow: it topples, **knight's helmet** drops.
- **Shed** — rusty padlock. Use **oil can** with padlock → Open shed: **pliers**, **fuse**, shovel (too heavy, flavour).
- **Moonflowers** — glowing; Pick up: "The Countess would notice." (Flavour.)
- Gate → Graveyard.

### 4. Graveyard (outside)
- **Count Edmund Vex's tombstone** — Read: "Edmund Vex, beloved husband. 1771–**1824**." (Combination.)
- **Sir Aldric's tomb** — Read: "Here lies Sir Aldric the Bold, who lost his helm and his head the same afternoon."
- **Crypt** — sealed; Open: "Nope. Absolutely not."
- Other tombstones with joke epitaphs.

### 5. Great Hall (inside, hub)
The existing room, extended.
- **Grimsby** patrols in from the Kitchen every ~40 s until distracted. If he reaches a kid: *caught* → Dungeon.
  Give **newspaper** to Grimsby → "Ah! Seven down..." He retires to the kitchen for good.
- **Brass key** on the table → Unlock **library door**.
- **Library door** (back wall), **kitchen arch** (left), **stairs** (right, → Gallery), **cellar door** (under the stairs), **front door** (→ Courtyard).
- Painting, torches, suit of armor, window (flavour).

### 6. Kitchen (inside)
- **Grimsby's chair** — after the newspaper, Grimsby sits here muttering crossword clues. Before that, entering the kitchen gets you caught.
- **Pantry** — Open: **oil can**.
- **Fridge** — Open: "Jars of something green. And something *moving*." Close it fast.
- **Stove** — Turn on/off. **Kettle** — flavour.
- **Dumbwaiter** — Pip can ride it up (→ Bedroom). Others: "I won't fit."

### 7. Library (inside)
- **Countess's diary** on the desk — Read: the story and the hints:
  - "Only dragon fire can melt my ice."
  - "Moonlight is my strength. Turned back upon me, it would be my undoing."
  - "My jewels are safe — the combination is the year my dear Edmund left me."
- **Lantern** on the desk — Pick up (unlit).
- **Bookshelf** — Read: *Dragons and Their Ailments*: "A dragon with a toothache will not breathe fire."
- **Fireplace** — cold. Turn on: "No matches."

### 8. Wine Cellar (inside)
- Pitch dark at first — only exits are clickable.
- **Fuse box** — Ollie, carrying the **fuse**: Fix fuse box → lights on.
- **Light switch** — Turn on: nothing until the fuse is fixed.
- **Barrels**, **wine rack** (flavour). Heavy door → Dungeon.

### 9. Dungeon (inside)
- **Ember** the baby dragon, chained, cheek swollen.
  - Ollie: Use **pliers** with Ember (or Fix Ember) → tooth out, Ember is grateful.
  - Use **lantern** with Ember (after the fix) → **lit lantern** (dragon fire, never goes out).
- **Cell** — where caught kids land. **Loose brick** — Push: opens a crawl hole back to the Wine Cellar.
- Shackles, straw (flavour).

### 10. Gallery (inside, upstairs)
- **Sir Aldric** blocks the **tower door**. Only Tess dares Walk to him.
  Tess: Give **knight's helmet** to Aldric → he bows, tells her the Countess fears her own reflection, and fades away. Tower door open.
- **Bedroom door** — locked from the inside (bolt).
- **Portraits** — Read plaques: three centuries of the *same* Countess.

### 11. Bedroom (inside)
- Reach it via the dumbwaiter (Pip). **Door bolt** — Open from inside → others can use the Gallery door.
- **Jewelry box** — combination lock. Open after someone has read Edmund's tombstone → **silver hand mirror**.
- **Wardrobe** — Open: "Black dresses. Black dresses. One pink one, way in the back."
- **Bed**, **vanity** — flavour.

### 12. Battlements (outside, tower top)
- **Edgar** the raven on his **nest** — holds the **Lab key**. Give **silver coin** to Edgar → he swaps it for the key.
- **Lab door** — Unlock with **Lab key**.
- **Telescope** — Use: you can see Lindenbrook and the kids' houses.
- The Crimson Moon is huge.

### 13. Lab (inside, finale)
- **Countess Vex** stirring the cauldron. When a kid enters she starts charging her wand; after ~10 s → *ZAP* → Dungeon.
- **Moonbeam** shining through the skylight into the cauldron.
  Use **hand mirror** with moonbeam → the beam hits the Countess → she shrivels into a harmless old lady.
- **Ice cage** with **Hugo**. Use **lit lantern** with ice cage (after the Countess is dealt with) → Hugo is free → ending.
- Shelves of bottles, bubbling flasks (flavour).

## Puzzle dependencies

```mermaid
graph TD
  start([Start at Gate]) --> drain[Pip through drain]
  drain --> winch[Pull winch: drawbridge down]
  winch --> courtyard[Everyone in Courtyard]
  courtyard --> pot[Push flowerpot: front door key]
  courtyard --> coin[Fountain: silver coin]
  courtyard --> garden[Garden]
  garden --> graveyard[Graveyard]
  garden --> helmet[Pull scarecrow: helmet]
  graveyard --> combo[Read Edmund's tombstone: 1824]
  pot --> hall[Great Hall]
  start --> paper[Mailbox: newspaper]
  paper --> grimsby[Give newspaper to Grimsby]
  hall --> grimsby
  hall --> brass[Brass key] --> library[Library: lantern + diary hints]
  grimsby --> kitchen[Kitchen: oil can]
  kitchen --> shed[Oil padlock: pliers + fuse]
  garden --> shed
  shed --> fuse[Ollie fixes fuse box: Cellar lit]
  fuse --> dungeon[Dungeon]
  shed --> tooth[Ollie pulls Ember's tooth]
  dungeon --> tooth
  tooth --> lantern[Ember lights lantern]
  library --> lantern
  grimsby --> dumb[Pip rides dumbwaiter: Bedroom]
  dumb --> mirror[Jewelry box: hand mirror]
  combo --> mirror
  helmet --> ghost[Tess gives helmet to Aldric]
  hall --> gallery[Gallery] --> ghost
  ghost --> battlements[Battlements]
  coin --> raven[Give coin to Edgar: Lab key]
  battlements --> raven
  raven --> lab[Lab]
  mirror --> beat[Mirror + moonbeam: Countess defeated]
  lab --> beat
  beat --> free[Lit lantern + ice cage: Hugo free]
  lantern --> free
  free --> theEnd([THE END])
```

## Rules

- **No dead ends.** Items can't be lost or destroyed; being caught only sends a kid to the Dungeon,
  which can always be escaped via the loose brick.
- **Every verb answers** on every object (defaults in `DEFAULT_RESPONSES`), with custom jokes where it fits.
- Each kid's ability is needed at least once, so players must switch kids.

## Engine

- `ROOMS` registry: each room has `id`, `name`, `outside` flag, `draw()`, `objects[]`, entry points and exits.
  Exits are objects whose `Walk to` moves the current kid to another room.
- `KIDS`: Tess, Ollie, Pip — each with `room`, `x`, `y`, `inventory`. `New kid` cycles; the view follows the active kid.
- NPCs are objects with their own position/update logic (Grimsby's patrol, Countess's wand timer, Edgar hopping).
- `flags` object for puzzle state (`drawbridgeDown`, `grimsbyDistracted`, `cellarLit`, ...).
- Save/restore to `localStorage` automatically; a restart option on the title screen.
- 320×200 logical resolution rendered at 3×, pixel art drawn procedurally with rectangles.

## Implementation plan

One PR per step:
1. Engine: rooms, kids, NPCs, save.
2. Rooms in play order: Gate → Courtyard → Great Hall → Kitchen → Library → Garden → Graveyard →
   Wine Cellar → Dungeon → Gallery → Bedroom → Battlements → Lab (with the ending).
