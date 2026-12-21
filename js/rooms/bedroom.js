'use strict';
// Bedroom: the Countess's room. Pip arrives by dumbwaiter, unbolts the door; the jewelry box hides the silver hand mirror.

defineItem({
  id: 'hand_mirror', name: 'hand mirror',
  actions: {
    'What is': () => say('A silver hand mirror. The glass is perfect, but it has never been used. No fingerprints at all.'),
    'Read': () => say('Engraved on the back: "To Morwen, so you never forget how lovely you are. E."'),
    'Use': (target) => say(target.isItem ? 'I can see my reflection in it. Lovely.' : "I don't need to reflect anything here."),
  },
});

(() => {
  const obj = (id) => ROOMS.bedroom.objects.find(o => o.id === id);

  function openJewelryBox() {
    if (flags.jewelryBoxOpen) return say("It's already open.");
    if (!flags.readTombstone) {
      return say(flags.readDiary
        ? 'Four little dials. The diary said the code is the year Edmund left her. When was that?'
        : 'A jewelry box with a four-digit combination lock. I have no idea what the code is.');
    }
    cutscene([
      ['kid', 'Edmund died in 1824. One... eight... two... four...'],
      () => { flags.jewelryBoxOpen = true; },
      ['kid', '*click* It opened!'],
    ]);
  }

  defineRoom({
    id: 'bedroom',
    name: 'Bedroom',
    floor: { x1: 24, x2: 298, y1: 106, y2: 134 },
    draw: () => {
      rect(0, 0, W, 100, '#2a1a2a');
      for (let x = 4; x < W; x += 20) for (let y = 6; y < 96; y += 20) rect(x, y, 3, 3, '#3a2238');
      rect(0, 100, W, 36, '#3a2028'); rect(0, 100, W, 2, '#1a0a10');
      rect(60, 108, 190, 22, '#5a1a2a'); rect(64, 111, 182, 16, '#6a2232');
      // window with the red moon
      rect(196, 14, 40, 48, '#2a1a10'); rect(200, 18, 32, 40, '#0a0a1a');
      rect(212, 26, 12, 12, '#a02818'); rect(214, 24, 8, 16, '#a02818');
      rect(215, 18, 2, 40, '#2a1a10'); rect(200, 37, 32, 2, '#2a1a10');
      rect(192, 12, 6, 54, '#5a1a2a'); rect(234, 12, 6, 54, '#5a1a2a');
    },
    objects: [
      {
        id: 'bed_dumbwaiter', name: 'dumbwaiter',
        rect: { x: 24, y: 40, w: 26, h: 34 }, walkTo: { x: 37, y: 108 }, faceDir: 'back',
        draw: () => {
          rect(22, 38, 30, 38, '#3a3028'); rect(24, 40, 26, 34, '#1a120c'); rect(26, 62, 22, 2, '#5a4a30'); rect(36, 40, 1, 22, '#888');
        },
        actions: {
          'What is': () => say('The dumbwaiter. Back down to the kitchen.'),
          'Walk to': () => {
            if (!isKid('pip')) return say("I won't fit in there.");
            cutscene([['kid', 'Going down!'], { wait: 500 }], () => enterRoom(kid(), 'kitchen', 37, 112, 'front'));
          },
          'Use': () => runVerb(obj('bed_dumbwaiter'), 'Walk to'),
          'Close': () => say('Better leave it open, in case I need a quick getaway.'),
        },
      },
      {
        id: 'bed', name: 'bed',
        rect: { x: 70, y: 40, w: 84, h: 64 }, walkTo: { x: 112, y: 112 }, faceDir: 'back', baseY: 104,
        draw: () => {
          rect(70, 26, 4, 78, '#2a1a10'); rect(150, 26, 4, 78, '#2a1a10'); rect(70, 24, 84, 6, '#5a1a2a');
          rect(74, 30, 76, 36, '#3a0a1a');
          rect(72, 66, 80, 30, '#1a1a1a'); rect(72, 66, 80, 3, '#2a2a2a');
          rect(80, 60, 22, 8, '#d8d0d8'); rect(122, 60, 22, 8, '#d8d0d8');
          rect(72, 96, 80, 8, '#2a1a10');
        },
        actions: {
          'What is': () => say('A huge four-poster bed with black silk sheets. It has never been slept in.'),
          'Push': () => say("It's like pushing a ship."),
          'Pull': () => say("It's like pulling a ship."),
          'Open': () => say('I look under the bed... dust bunnies, and one very old sock.'),
          'Pick up': () => say("I'm not stealing a whole bed."),
          'Use': () => say("No napping! Hugo's waiting."),
        },
      },
      {
        id: 'vanity', name: 'vanity',
        rect: { x: 164, y: 52, w: 28, h: 50 }, walkTo: { x: 178, y: 110 }, faceDir: 'back',
        draw: () => {
          rect(164, 72, 28, 4, '#6a3a2a'); rect(166, 76, 4, 26, '#4a2a1a'); rect(186, 76, 4, 26, '#4a2a1a');
          rect(168, 46, 20, 26, '#4a2a1a'); rect(170, 48, 16, 22, '#1a1a22');
          rect(170, 48, 16, 1, '#2a2a3a');
        },
        actions: {
          'What is': () => say('A vanity table. The mirror is covered in black paint.'),
          'Use': () => say("I can't see myself in it. Somebody painted over the glass. On purpose."),
          'Open': () => say('Combs, hairpins, a jar of "Moonbeam Night Cream". Ew.'),
          'Read': () => say('Scratched in the paint: "NO MIRRORS. EVER."'),
          'Fix': () => say("I'm not scraping off all that paint. Somebody really didn't want to see herself."),
        },
      },
      {
        id: 'jewelry_box', name: 'jewelry box',
        rect: { x: 170, y: 64, w: 16, h: 9 }, walkTo: { x: 178, y: 110 }, faceDir: 'back',
        draw: () => {
          rect(170, 66, 16, 7, '#8a2a4a'); rect(170, 66, 16, 1, '#c8a030');
          if (flags.jewelryBoxOpen) { rect(170, 60, 16, 6, '#8a2a4a'); rect(172, 67, 12, 2, '#3a0a1a'); if (!flags.got_hand_mirror) rect(175, 67, 6, 2, '#d8d8e8'); }
          else { rect(170, 64, 16, 3, '#9a3a5a'); rect(176, 68, 4, 3, '#c8a030'); }
        },
        actions: {
          'What is': () => say(flags.jewelryBoxOpen
            ? (flags.got_hand_mirror ? 'An empty jewelry box.' : 'There\'s a silver hand mirror inside!')
            : 'A jewelry box with a four-digit combination lock.'),
          'Read': () => say('"For M., from E. On the day I first saw you smile."'),
          'Open': openJewelryBox,
          'Unlock': () => openJewelryBox(),
          'Close': () => {
            if (!flags.jewelryBoxOpen) return say("It's already closed.");
            flags.jewelryBoxOpen = false; say('Click.');
          },
          'Pick up': () => {
            if (!flags.jewelryBoxOpen) return say("It's locked, and screwed to the table.");
            if (flags.got_hand_mirror) return say("It's empty.");
            giveItem('hand_mirror'); say('A silver hand mirror! It looks like it was never used.');
          },
        },
      },
      {
        id: 'wardrobe', name: 'wardrobe',
        rect: { x: 244, y: 22, w: 30, h: 80 }, walkTo: { x: 258, y: 110 }, faceDir: 'back',
        draw: () => {
          rect(244, 22, 30, 80, '#3a2014'); rect(244, 22, 30, 3, '#5a3020');
          if (flags.wardrobeOpen) { rect(247, 28, 24, 70, '#0a0608'); for (let i = 0; i < 5; i++) rect(249 + i * 4, 32, 3, 40, i === 4 ? '#e898b8' : '#1a1a1a'); }
          else { rect(258, 28, 1, 70, '#1a0a08'); rect(255, 58, 2, 6, '#c8a030'); rect(261, 58, 2, 6, '#c8a030'); }
        },
        actions: {
          'What is': () => say('A tall black wardrobe.'),
          'Open': () => {
            if (flags.wardrobeOpen) return say("It's already open.");
            flags.wardrobeOpen = true;
            say('Black dresses. Black dresses. Black dresses. One pink one, way in the back.');
          },
          'Close': () => {
            if (!flags.wardrobeOpen) return say("It's already closed.");
            flags.wardrobeOpen = false; say('Closed.');
          },
          'Pick up': () => say(flags.wardrobeOpen ? 'Not my size. Not my style either.' : "It's way too big."),
        },
      },
      {
        id: 'bedroom_door_in', name: 'door',
        rect: { x: 284, y: 30, w: 30, h: 72 }, walkTo: { x: 286, y: 116 }, faceDir: 'right',
        draw: () => {
          rect(280, 26, 38, 76, '#2a1a10');
          if (flags.bedroomDoorOpen) { rect(284, 30, 30, 72, '#3a2a3a'); rect(284, 30, 4, 72, '#6a3a5a'); return; }
          rect(284, 30, 30, 72, '#6a3a5a'); rect(288, 34, 22, 28, '#5a2a4a'); rect(288, 68, 22, 30, '#5a2a4a');
          rect(288, 62, 10, 3, '#8a8a92');
          rect(flags.bedroomUnbolted ? 298 : 288, 61, 4, 5, '#6a6a72');
        },
        actions: {
          'What is': () => say(flags.bedroomUnbolted ? 'The door to the gallery. Unbolted.' : 'The door to the gallery. A big bolt keeps it shut.'),
          'Open': () => {
            if (flags.bedroomDoorOpen) return say("It's already open.");
            if (!flags.bedroomUnbolted) {
              flags.bedroomUnbolted = true;
              return say('*Clack* I slide the bolt back. Now the others can get in from the gallery!');
            }
            flags.bedroomDoorOpen = true; say('It swings open.');
          },
          'Unlock': () => runVerb(obj('bedroom_door_in'), 'Open'),
          'Pull': () => runVerb(obj('bedroom_door_in'), 'Open'),
          'Close': () => {
            if (!flags.bedroomDoorOpen) return say("It's already closed.");
            flags.bedroomDoorOpen = false; say('Closed.');
          },
          'Walk to': () => { if (flags.bedroomDoorOpen) enterRoom(kid(), 'gallery', 149, 110, 'front'); },
        },
      },
    ],
  });
})();
