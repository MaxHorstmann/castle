'use strict';
// Garden: the scarecrow's knight helmet, the shed (rusty padlock, pliers, fuse), moonflowers, gate to the Graveyard.

defineItem({
  id: 'knight_helmet', name: 'knight helmet',
  actions: {
    'What is': () => say('A dented old knight\'s helmet. Way too big for me.'),
    'Read': () => say('Scratched inside: "Property of Sir Aldric. If found, return to Gallery."'),
    'Use': (target) => say(target.isItem ? "They don't go together." : "I don't need to wear it."),
  },
});

defineItem({
  id: 'pliers', name: 'pliers',
  actions: {
    'What is': () => say('A rusty pair of pliers. Good for pulling things out.'),
  },
});

defineItem({
  id: 'fuse', name: 'fuse',
  actions: {
    'What is': () => say('A big old ceramic fuse. Looks brand new.'),
    'Read': () => say('"30 AMP. For cellar fuse box."'),
  },
});

(() => {
  const obj = (id) => ROOMS.garden.objects.find(o => o.id === id);
  const SHED_X = 186;

  function openShed() {
    if (flags.shedOpen) return say("It's already open.");
    if (!flags.padlockOiled) return say('The padlock is rusted solid. It needs oiling.');
    flags.shedOpen = true;
    say('*Click*... *creeeak*. The shed is open!');
  }

  defineRoom({
    id: 'garden',
    name: 'Garden',
    outside: true,
    floor: { x1: 16, x2: 304, y1: 104, y2: 134 },
    draw: (t) => {
      rect(0, 0, W, 60, '#0c1028');
      [[30, 8], [70, 22], [110, 6], [150, 18], [230, 8], [270, 26], [300, 12]].forEach(([x, y], i) =>
        rect(x, y, 1, 1, (Math.floor(t / 600) + i) % 6 ? '#fff' : '#556'));
      rect(254, 10, 14, 14, '#e8e8c8'); rect(258, 13, 3, 3, '#c8c8a8'); rect(263, 18, 2, 2, '#c8c8a8');
      // castle wall behind
      rect(0, 44, W, 56, '#3a3a4a');
      for (let x = 0; x < W; x += 12) rect(x, 38, 7, 6, '#3a3a4a');
      for (let y = 52; y < 100; y += 8) rect(0, y, W, 1, '#30303e');
      // hedges
      rect(24, 74, 40, 26, '#1e3a1e'); rect(26, 70, 36, 6, '#244a24');
      rect(258, 76, 30, 24, '#1e3a1e'); rect(260, 72, 26, 6, '#244a24');
      // grass and path
      rect(0, 100, W, 36, '#26401e');
      for (let x = 3; x < W; x += 9) rect(x, 102 + (x * 7) % 30, 1, 2, '#3a5a2a');
      rect(0, 114, W, 8, '#4a4030');
    },
    objects: [
      {
        id: 'courtyard_arch', name: 'Courtyard',
        rect: { x: 0, y: 46, w: 20, h: 58 }, walkTo: { x: 18, y: 116 }, faceDir: 'left',
        draw: () => { rect(0, 44, 22, 60, '#2a2a38'); rect(0, 48, 18, 56, '#14141c'); },
        actions: {
          'What is': () => say('The archway back to the Courtyard.'),
          'Walk to': () => enterRoom(kid(), 'courtyard', 296, 114, 'left'),
        },
      },
      {
        id: 'graveyard_gate', name: 'graveyard gate',
        rect: { x: 294, y: 50, w: 26, h: 54 }, walkTo: { x: 300, y: 116 }, faceDir: 'right',
        draw: () => {
          rect(292, 44, 28, 60, '#2a2a38'); rect(296, 50, 24, 54, '#0a0c14');
          for (let x = 297; x < 320; x += 4) rect(x, 50, 1, 54, '#5a5a62');
          rect(296, 60, 24, 1, '#5a5a62'); rect(296, 88, 24, 1, '#5a5a62');
        },
        actions: {
          'What is': () => say('A rusty iron gate. Beyond it: gravestones. Of course.'),
          'Read': () => say('"FAMILY PLOT. Residents only." I hope that means the living ones.'),
          'Open': () => say('It squeals open. It does not close properly ever again.'),
          'Walk to': () => exitTo('graveyard', 24, 118, 'right')(),
        },
      },
      {
        id: 'scarecrow', name: 'scarecrow',
        rect: { x: 74, y: 44, w: 28, h: 66 }, walkTo: { x: 88, y: 118 }, faceDir: 'back', baseY: 110,
        draw: () => {
          if (flags.scarecrowDown) {
            rect(66, 104, 44, 3, '#6a4a22'); rect(70, 100, 26, 8, '#8a6a3a'); rect(98, 100, 10, 8, '#d8c890');
            rect(76, 99, 2, 2, '#d8c890'); rect(86, 106, 2, 3, '#d8c890');
            return;
          }
          rect(87, 52, 3, 58, '#6a4a22'); rect(72, 62, 34, 3, '#6a4a22');
          rect(80, 62, 18, 22, '#8a6a3a'); rect(80, 84, 18, 4, '#5a3a1a');
          rect(72, 65, 4, 4, '#d8c890'); rect(102, 65, 4, 4, '#d8c890');
          rect(83, 48, 12, 14, '#d8c890'); rect(85, 53, 2, 2, '#222'); rect(91, 53, 2, 2, '#222'); rect(86, 58, 6, 1, '#222');
          if (!flags.got_knight_helmet) {
            rect(81, 40, 16, 12, '#8a8a92'); rect(81, 46, 16, 2, '#4a4a52'); rect(88, 36, 2, 4, '#a01818');
            rect(84, 42, 2, 2, '#aaaab2');
          }
        },
        actions: {
          'What is': () => say(flags.scarecrowDown
            ? 'A scarecrow, flat on its face. Sorry.'
            : 'A scarecrow wearing a dented knight\'s helmet. Very stylish.'),
          'Pull': () => {
            if (flags.scarecrowDown) return say("It's already down. Poor guy.");
            flags.scarecrowDown = true;
            say('*FWUMP* The scarecrow topples over. The helmet rolls off!');
          },
          'Push': () => {
            if (flags.scarecrowDown) return say("It's already down. Poor guy.");
            flags.scarecrowDown = true;
            say('*FWUMP* Over it goes. The helmet rolls off!');
          },
          'Pick up': () => say(flags.scarecrowDown ? 'I\'ll leave the scarecrow be.' : "The helmet's too high. Maybe if the scarecrow came down..."),
          'Give': () => say("Scarecrows don't need presents."),
        },
      },
      {
        id: 'helmet_obj', name: 'knight helmet',
        visible: () => flags.scarecrowDown && !flags.got_knight_helmet,
        rect: { x: 112, y: 106, w: 14, h: 10 }, walkTo: { x: 118, y: 122 }, faceDir: 'back', baseY: 116,
        draw: () => { rect(112, 106, 14, 10, '#8a8a92'); rect(112, 111, 14, 2, '#4a4a52'); rect(118, 104, 2, 3, '#a01818'); },
        actions: {
          'What is': () => say('A dented knight\'s helmet.'),
          'Pick up': () => { giveItem('knight_helmet'); say('A knight\'s helmet! There\'s a name scratched inside.'); },
        },
      },
      {
        id: 'moonflowers', name: 'moonflowers',
        rect: { x: 132, y: 90, w: 40, h: 14 }, walkTo: { x: 152, y: 110 }, faceDir: 'back', baseY: 104,
        draw: (t) => {
          for (let i = 0; i < 6; i++) {
            const x = 134 + i * 6, glow = (Math.floor(t / 400) + i) % 4 === 0;
            rect(x + 1, 96, 1, 8, '#2a5a2a');
            rect(x, 92 + (i % 2) * 2, 4, 4, glow ? '#e8f8ff' : '#b8d8f0');
          }
        },
        actions: {
          'What is': () => say('Moonflowers. They glow in the moonlight. Spooky, but pretty.'),
          'Pick up': () => say('The Countess would notice. She notices everything.'),
          'Pull': () => say('The Countess would notice. She notices everything.'),
          'Read': () => say('A little sign: "Do NOT pick. -- M.V."'),
        },
      },
      {
        id: 'shed', name: 'shed',
        rect: { x: SHED_X, y: 40, w: 60, h: 66 }, walkTo: { x: SHED_X + 30, y: 116 }, faceDir: 'back', baseY: 106,
        draw: () => {
          const x = SHED_X;
          rect(x - 4, 36, 68, 6, '#3a2010'); rect(x, 30, 60, 6, '#4a2a14');
          rect(x, 42, 60, 64, '#6a4422');
          for (let i = 0; i < 60; i += 6) rect(x + i, 42, 1, 64, '#5a3418');
          rect(x + 18, 54, 24, 52, '#1a100a');
          if (flags.shedOpen) {
            rect(x + 20, 60, 20, 2, '#3a2a1a'); rect(x + 20, 80, 20, 2, '#3a2a1a');
            rect(x + 36, 62, 2, 40, '#7a6a5a'); rect(x + 33, 96, 8, 8, '#6a6a72');
            rect(x + 6, 54, 12, 52, '#5a3418');
          } else {
            rect(x + 18, 54, 24, 52, '#5a3418');
            for (let i = 20; i < 42; i += 6) rect(x + i, 54, 1, 52, '#4a2a10');
            rect(x + 18, 76, 24, 3, '#3a3a3a');
          }
        },
        actions: {
          'What is': () => say(flags.shedOpen ? 'The garden shed. Tools everywhere.' : 'A garden shed, locked with a big rusty padlock.'),
          'Open': openShed,
          'Close': () => {
            if (!flags.shedOpen) return say("It's already closed.");
            flags.shedOpen = false; say('Creak. Closed.');
          },
          'Push': () => say(flags.shedOpen ? "It's open." : "It's locked."),
          'Pull': () => say(flags.shedOpen ? "It's open." : 'The padlock holds.'),
          'Unlock': () => say("There's no key for it. The lock's just rusted shut."),
          'UseWith': (item) => runVerb(obj('padlock'), 'UseWith', item),
        },
      },
      {
        id: 'padlock', name: 'padlock',
        visible: () => !flags.shedOpen,
        rect: { x: SHED_X + 38, y: 74, w: 10, h: 10 }, walkTo: { x: SHED_X + 30, y: 116 }, faceDir: 'back', baseY: 107,
        draw: () => {
          const x = SHED_X + 40;
          rect(x, 74, 6, 5, flags.padlockOiled ? '#b89a50' : '#8a4a22'); rect(x + 1, 72, 4, 2, '#6a6a6a');
          rect(x + 2, 76, 2, 2, '#222');
        },
        actions: {
          'What is': () => say(flags.padlockOiled ? 'A padlock, dripping with oil.' : 'A rusty padlock. It hasn\'t moved in years.'),
          'Open': openShed,
          'Pull': openShed,
          'Unlock': () => say("There's no key for it. The lock's just rusted shut."),
          'Fix': () => say(isKid('ollie') ? "It doesn't need fixing. It needs oiling." : "I'm not handy. Ollie might know."),
          'UseWith': (item) => {
            if (item.id !== 'oil_can') return say("That won't help with the rust.");
            if (flags.padlockOiled) return say("It's oily enough.");
            flags.padlockOiled = true;
            say('*Squirt squirt* The rust softens. The padlock clicks loose!');
          },
        },
      },
      {
        id: 'pliers_obj', name: 'pliers',
        visible: () => flags.shedOpen && !flags.got_pliers,
        rect: { x: SHED_X + 20, y: 54, w: 12, h: 8 }, walkTo: { x: SHED_X + 30, y: 116 }, faceDir: 'back', baseY: 107,
        draw: () => { const x = SHED_X + 22; rect(x, 57, 8, 2, '#8a8a92'); rect(x + 6, 55, 3, 2, '#a01818'); rect(x + 6, 59, 3, 2, '#a01818'); },
        actions: {
          'What is': () => say('Pliers!'),
          'Pick up': () => { giveItem('pliers'); say('Pliers. For pulling stubborn things.'); },
        },
      },
      {
        id: 'fuse_obj', name: 'fuse',
        visible: () => flags.shedOpen && !flags.got_fuse,
        rect: { x: SHED_X + 20, y: 72, w: 12, h: 8 }, walkTo: { x: SHED_X + 30, y: 116 }, faceDir: 'back', baseY: 107,
        draw: () => { const x = SHED_X + 23; rect(x, 75, 6, 5, '#e8e0d0'); rect(x + 1, 74, 4, 1, '#c8a030'); },
        actions: {
          'What is': () => say('A fuse. The label says "CELLAR".'),
          'Pick up': () => { giveItem('fuse'); say('A fuse. Somebody handy could use this.'); },
        },
      },
      {
        id: 'shovel', name: 'shovel',
        visible: () => !!flags.shedOpen,
        rect: { x: SHED_X + 32, y: 60, w: 10, h: 44 }, walkTo: { x: SHED_X + 30, y: 116 }, faceDir: 'back', baseY: 106,
        actions: {
          'What is': () => say('A big shovel.'),
          'Pick up': () => say("It's way too heavy. And I'm NOT digging in a graveyard."),
          'Use': () => say("I'm NOT digging in a graveyard."),
        },
      },
    ],
  });
})();
