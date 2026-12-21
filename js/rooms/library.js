'use strict';
// Library: the Countess's diary (all the big hints), the lantern, dragon books, a cold fireplace.

defineItem({
  id: 'lantern', name: 'lantern',
  actions: {
    'What is': () => say("An old brass lantern. It's not lit."),
    'Read': () => say('"Everlasting Lantern. Light with a proper flame only."'),
    'Turn on': () => say("I've got nothing to light it with."),
    'Open': () => say('Wick, glass, brass. Just needs a flame.'),
    'Use': (target) => say(target.isItem ? "That won't light it." : "That won't light it. It needs real fire."),
  },
});

(() => {
  const obj = (id) => ROOMS.library.objects.find(o => o.id === id);

  function readDiary() {
    cutscene([
      ['kid', '"Diary of Morwen Vex. PRIVATE. That means YOU, Grimsby."'],
      ['kid', '"...The boy\'s ice cage holds nicely. Only dragon fire can melt my ice."'],
      ['kid', '"...Moonlight is my strength. Turned back upon me, it would be my undoing."'],
      ['kid', '"...My jewels are safe. The combination is the year my dear Edmund left me."'],
      ['kid', 'The rest is mostly complaints about the plumbing.'],
    ], () => { flags.readDiary = true; });
  }

  defineRoom({
    id: 'library',
    name: 'Library',
    floor: { x1: 16, x2: 300, y1: 102, y2: 134 },
    draw: (t) => {
      rect(0, 0, W, 96, '#3a2a22');
      for (let x = 0; x < W; x += 20) rect(x, 0, 1, 96, '#32241c');
      rect(0, 92, W, 4, '#22160e');
      for (let y = 96, r = 0; y < ROOM_H; y += 6, r++) rect(0, y, W, 6, r % 2 ? '#4a2e18' : '#54341c');
      rect(30, 106, 120, 22, '#2a3a5a'); rect(32, 108, 116, 18, '#34466a');
      // window
      rect(262, 14, 22, 36, '#1a1410'); rect(264, 16, 18, 32, '#101830');
      rect(272, 16, 2, 32, '#1a1410'); rect(264, 30, 18, 2, '#1a1410');
      rect(276, 20, 3, 3, '#e8e8c0');
      if (Math.floor(t / 900) % 7 === 0) rect(268, 36, 1, 1, '#fff');
    },
    objects: [
      {
        id: 'hall_door', name: 'Great Hall',
        rect: { x: 294, y: 30, w: 26, h: 70 }, walkTo: { x: 296, y: 118 }, faceDir: 'right',
        draw: () => { rect(290, 26, 30, 74, '#22160e'); rect(294, 30, 26, 70, '#0a0806'); rect(294, 30, 4, 70, '#5a3418'); },
        actions: {
          'What is': () => say('The door back to the Great Hall.'),
          'Walk to': () => enterRoom(kid(), 'great_hall', 140, 108, 'front'),
          'Close': () => say("I'd rather keep my way out open."),
        },
      },
      {
        id: 'bookshelf', name: 'bookshelf',
        rect: { x: 8, y: 6, w: 84, h: 88 }, walkTo: { x: 50, y: 106 }, faceDir: 'back',
        draw: () => {
          rect(6, 4, 88, 90, '#4a2a14');
          const cols = ['#8a2a2a', '#2a5a3a', '#2a3a7a', '#7a6a2a', '#5a2a5a', '#8a5a2a', '#3a6a6a'];
          for (let s = 0; s < 5; s++) {
            const y = 8 + s * 17;
            rect(8, y + 14, 84, 3, '#2a180a');
            for (let x = 10, i = s * 3; x < 88; i++) {
              const w = 3 + (i * 7) % 4, h = 9 + (i * 5) % 5;
              if (!(s === 2 && x > 40 && x < 52)) rect(x, y + 14 - h, w, h, cols[i % cols.length]);
              x += w + 1;
            }
          }
          rect(42, 46, 10, 2, '#c8a030');
        },
        actions: {
          'What is': () => say('Hundreds of books. One fat red one has a dragon on the spine.'),
          'Read': () => cutscene([
            ['kid', '"Dragons and Their Ailments", chapter nine...'],
            ['kid', '"A dragon with a toothache will not breathe fire. Remove the tooth; earn a friend for life."'],
          ], () => { flags.readDragonBook = true; }),
          'Pick up': () => say("I'll just read it here. Grimsby would make me pay the late fees."),
          'Pull': () => say('I pulled a book. Nothing happened. That only works in movies.'),
          'Push': () => say("It's bolted to the wall."),
        },
      },
      {
        id: 'fireplace', name: 'fireplace',
        rect: { x: 108, y: 44, w: 64, h: 52 }, walkTo: { x: 140, y: 106 }, faceDir: 'back',
        draw: () => {
          rect(104, 40, 72, 6, '#6a6a70'); rect(108, 46, 64, 50, '#5a5a60');
          rect(118, 56, 44, 40, '#141010');
          rect(124, 88, 32, 4, '#3a2a1a'); rect(128, 84, 24, 4, '#4a3420');
          rect(136, 22, 8, 18, '#2a2018'); rect(126, 18, 28, 4, '#c8a030'); rect(128, 22, 24, 16, '#5a3a5a');
          rect(136, 24, 8, 8, '#e8c8a8'); rect(134, 22, 12, 3, '#3a2a1a');
        },
        actions: {
          'What is': () => say('A big stone fireplace. Stone cold.'),
          'Turn on': () => say('No matches. And no fire anywhere in this freezing castle.'),
          'Turn off': () => say("It's already as off as a fireplace gets."),
          'UseWith': (item) => say(item.id === 'lantern' ? 'No fire in there to light it with.' : "That won't burn."),
          'Open': () => say("There's nothing in it but old ashes."),
        },
      },
      {
        id: 'portrait', name: 'portrait',
        rect: { x: 126, y: 16, w: 28, h: 24 }, walkTo: { x: 140, y: 106 }, faceDir: 'back',
        actions: {
          'What is': () => say("A man with a kind face and a terrible moustache. Count Edmund, I bet."),
          'Read': () => say('"Edmund. Forever in my heart." No dates. Of course.'),
          'Pick up': () => say("It's too high. And he's watching me."),
        },
      },
      {
        id: 'desk', name: 'desk',
        rect: { x: 196, y: 84, w: 64, h: 28 }, walkTo: { x: 228, y: 120 }, faceDir: 'back', baseY: 112,
        draw: () => {
          rect(194, 82, 68, 6, '#5a3418'); rect(196, 88, 64, 16, '#4a2a14');
          rect(198, 104, 6, 8, '#3a2010'); rect(252, 104, 6, 8, '#3a2010');
          rect(214, 92, 28, 2, '#2a180a'); rect(226, 95, 4, 2, '#c8a030');
          rect(200, 70, 6, 12, '#c8a030'); rect(198, 82, 10, 1, '#c8a030');
          rect(201, 66, 4, 4, '#e8e0c0');
        },
        actions: {
          'What is': () => say('The Countess\'s writing desk. Ink, quills, and a diary.'),
          'Open': () => say('The drawer is full of unpaid bills.'),
          'Push': () => say("It's heavy. And it's not in my way."),
        },
      },
      {
        id: 'diary', name: 'diary',
        rect: { x: 214, y: 76, w: 18, h: 8 }, walkTo: { x: 222, y: 120 }, faceDir: 'back', baseY: 113,
        draw: () => { rect(214, 78, 16, 5, '#5a1a3a'); rect(214, 77, 16, 1, '#e8e0c8'); rect(220, 78, 1, 5, '#c8a030'); },
        actions: {
          'What is': () => say("The Countess's diary. It says PRIVATE. In big letters."),
          'Read': readDiary,
          'Open': readDiary,
          'Pick up': () => say("It's chained to the desk. I'll just read it here."),
        },
      },
      {
        id: 'lantern_obj', name: 'lantern',
        visible: () => !flags.got_lantern,
        rect: { x: 238, y: 68, w: 14, h: 16 }, walkTo: { x: 244, y: 120 }, faceDir: 'back', baseY: 113,
        draw: () => {
          rect(242, 70, 6, 2, '#a88a30'); rect(240, 72, 10, 10, '#a88a30');
          rect(242, 74, 6, 6, '#3a3020'); rect(240, 82, 10, 2, '#a88a30'); rect(244, 67, 2, 3, '#a88a30');
        },
        actions: {
          'What is': () => say('An old brass lantern.'),
          'Pick up': () => { giveItem('lantern'); say('A lantern! Now all I need is fire.'); },
          'Turn on': () => say("I've got nothing to light it with."),
        },
      },
      {
        id: 'globe', name: 'globe',
        rect: { x: 168, y: 92, w: 18, h: 26 }, walkTo: { x: 178, y: 124 }, faceDir: 'back', baseY: 118,
        draw: () => {
          rect(170, 94, 14, 14, '#2a5a7a'); rect(172, 97, 5, 4, '#4a8a3a'); rect(178, 101, 4, 5, '#4a8a3a');
          rect(176, 108, 2, 6, '#5a3418'); rect(171, 114, 12, 3, '#5a3418');
        },
        actions: {
          'What is': () => say("A globe. Half the countries on it don't exist any more."),
          'Push': () => say('Wheee! It spins. That was fun.'),
          'Pull': () => say('Wheee! It spins the other way.'),
          'Pick up': () => say("It's heavier than it looks."),
        },
      },
    ],
  });
})();
