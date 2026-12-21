'use strict';
// Kitchen: Grimsby's domain. Pantry with the oil can; the dumbwaiter goes up to the Bedroom (Pip only).

defineItem({
  id: 'oil_can', name: 'oil can',
  actions: {
    'What is': () => say('A little oil can with a long spout. For squeaky things.'),
    'Read': () => say('"Grimsby\'s Hinge Oil. For silent sneaking up on people."'),
    'Use': (target) => say(target.isItem ? "That doesn't need oiling." : "That doesn't squeak."),
  },
});

(() => {
  const CHAIR = { x: 70, y: 118 };
  const speaker = { color: '#c8c8e0', anchor: () => (flags.grimsbyDistracted ? { x: CHAIR.x, y: CHAIR.y - 34 } : { x: 220, y: 78 }) };
  const CLUES = [
    "Seven down... 'faithful servant', six letters... B-U-T... no...",
    "Twelve across: 'Large reptile, breathes fire'. Six letters. Hmm. Goose?",
    "'Shiny thing a raven likes'... Spoon? Too many letters.",
    "Where IS my purple pen?",
    "Nine down: 'Opposite of young'. Like the mistress... no, mustn't say that.",
  ];
  let clueTimer = 0, clueIdx = 0;

  const obj = (id) => ROOMS.kitchen.objects.find(o => o.id === id);

  function drawSitting() {
    const { x, y } = CHAIR;
    const L = GRIMSBY_LOOK;
    rect(x - 8, y - 14, 16, 4, '#5a3418');
    rect(x - 8, y - 10, 2, 10, '#5a3418'); rect(x + 6, y - 10, 2, 10, '#5a3418');
    rect(x + 6, y - 30, 3, 20, '#5a3418');
    rect(x - 5, y - 28, 10, 14, L.shirt);
    rect(x - 1, y - 28, 2, 3, L.collar);
    rect(x - 8, y - 16, 6, 3, L.pants); rect(x - 8, y - 14, 3, 12, L.pants); rect(x - 9, y - 2, 4, 2, L.shoes);
    rect(x - 4, y - 36, 8, 8, L.skin);
    rect(x - 5, y - 34, 1, 3, L.hair); rect(x + 4, y - 34, 1, 3, L.hair);
    rect(x - 3, y - 33, 1, 1, '#000');
    rect(x - 12, y - 30, 9, 8, '#e8e0c8'); rect(x - 11, y - 28, 6, 1, '#555'); rect(x - 11, y - 26, 6, 1, '#555');
    rect(x - 4, y - 24, 2, 2, L.skin);
  }

  function drawStanding() {
    drawPerson(220, 114, 'left', false, 0, GRIMSBY_LOOK);
  }

  defineRoom({
    id: 'kitchen',
    name: 'Kitchen',
    floor: { x1: 20, x2: 304, y1: 104, y2: 134 },
    onEnter: (k) => {
      clueTimer = 6;
      if (!flags.grimsbyDistracted) {
        catchKid(k, speaker, 'And what are YOU doing in MY kitchen? To the dungeon!');
      }
    },
    update: (dt) => {
      if (!flags.grimsbyDistracted || state.screen !== 'play' || kid().room !== 'kitchen' || state.cutscene || speaking()) return;
      clueTimer += dt;
      if (clueTimer > 12) { clueTimer = 0; speak(speaker, CLUES[clueIdx++ % CLUES.length]); }
    },
    draw: () => {
      rect(0, 0, W, 96, '#5a5248');
      for (let y = 6; y < 96; y += 12) for (let x = (y / 12 % 2) * 6; x < W; x += 12) rect(x, y, 11, 11, '#625a50');
      rect(0, 92, W, 4, '#3a3028');
      for (let y = 96, r = 0; y < ROOM_H; y += 8, r++) {
        for (let x = 0, c = 0; x < W; x += 16, c++) rect(x, y, 16, 8, (r + c) % 2 ? '#6a6a6a' : '#d8d8d0');
      }
      // pots on a rack
      rect(120, 14, 80, 2, '#3a3a3a');
      [[128, '#a86a30'], [146, '#7a7a80'], [166, '#a86a30'], [184, '#7a7a80']].forEach(([x, c]) => { rect(x + 3, 16, 1, 6, '#3a3a3a'); rect(x, 22, 8, 6, c); });
      // table
      rect(100, 98, 60, 4, '#7a4a22'); rect(104, 102, 3, 12, '#5a3418'); rect(153, 102, 3, 12, '#5a3418');
      rect(112, 92, 8, 6, '#e8e0d0'); rect(130, 94, 14, 4, '#8a6a3a');
      // arch to hall (right)
      rect(298, 36, 22, 66, '#3a3028');
      rect(302, 42, 18, 60, '#3e1c16');
    },
    objects: [
      {
        id: 'hall_arch', name: 'Great Hall',
        rect: { x: 300, y: 40, w: 20, h: 62 }, walkTo: { x: 304, y: 116 }, faceDir: 'right',
        actions: {
          'What is': () => say('Back to the Great Hall.'),
          'Walk to': () => enterRoom(kid(), 'great_hall', 26, 114, 'right'),
        },
      },
      {
        id: 'dumbwaiter', name: 'dumbwaiter',
        rect: { x: 24, y: 40, w: 26, h: 34 }, walkTo: { x: 37, y: 106 }, faceDir: 'back',
        draw: () => {
          rect(22, 38, 30, 38, '#3a3028');
          rect(24, 40, 26, 34, flags.dumbwaiterOpen ? '#1a120c' : '#7a6a50');
          if (flags.dumbwaiterOpen) { rect(26, 62, 22, 2, '#5a4a30'); rect(36, 40, 1, 22, '#888'); }
          else { rect(24, 56, 26, 1, '#5a4a30'); rect(44, 54, 3, 4, '#c8a030'); }
          rect(54, 50, 4, 8, '#5a3418'); rect(55, 52, 2, 4, '#c8b890');
        },
        actions: {
          'What is': () => say('A dumbwaiter: a tiny elevator for sending breakfast upstairs.'),
          'Read': () => say('A label by the rope: "Up: Mistress\'s bedroom. Max load: one tray."'),
          'Open': () => {
            if (flags.dumbwaiterOpen) return say("It's already open.");
            flags.dumbwaiterOpen = true;
            say(isKid('pip') ? "It's just big enough for me!" : "It's tiny. Only somebody Pip-sized would fit.");
          },
          'Close': () => {
            if (!flags.dumbwaiterOpen) return say("It's already closed.");
            flags.dumbwaiterOpen = false; say('Clack.');
          },
          'Walk to': () => {
            if (!flags.dumbwaiterOpen) return;
            if (!isKid('pip')) return say("I won't fit. Pip might.");
            if (!ROOMS.bedroom) return say("It goes way up. I'll ride it later. (Coming soon!)");
            cutscene([['kid', 'Going up! Somebody pull the rope... oh, there\'s a crank inside.'], { wait: 600 }],
              () => enterRoom(kid(), 'bedroom', 40, 120, 'right'));
          },
          'Use': () => runVerb(obj('dumbwaiter'), 'Walk to'),
          'Pull': () => say(flags.dumbwaiterOpen ? 'The rope squeaks. Somebody has to ride it.' : 'I should open it first.'),
        },
      },
      {
        id: 'pantry', name: 'pantry',
        rect: { x: 62, y: 20, w: 30, h: 76 }, walkTo: { x: 77, y: 106 }, faceDir: 'back', 
        draw: () => {
          rect(60, 18, 34, 78, '#3a3028');
          if (flags.pantryOpen) {
            rect(62, 20, 30, 76, '#2a2018');
            [30, 50, 70].forEach(y => rect(62, y, 30, 2, '#6a4a2a'));
            rect(65, 23, 6, 7, '#c8a060'); rect(74, 24, 5, 6, '#a83020'); rect(82, 22, 6, 8, '#e8e0d0');
            rect(66, 42, 10, 8, '#8a6a3a'); rect(80, 44, 8, 6, '#5a8a3a');
            if (!flags.got_oil_can) { rect(70, 64, 8, 6, '#9a9aa0'); rect(78, 62, 6, 1, '#9a9aa0'); rect(72, 62, 3, 2, '#9a9aa0'); }
            rect(92, 20, 6, 76, '#7a5a30');
          } else {
            rect(62, 20, 30, 76, '#7a5a30');
            rect(64, 22, 26, 34, '#6a4a28'); rect(64, 60, 26, 34, '#6a4a28');
            rect(86, 56, 3, 4, '#c8a030');
          }
        },
        actions: {
          'What is': () => say(flags.pantryOpen ? 'The pantry. Pickles, flour, tea, and more tea.' : 'A tall pantry cupboard.'),
          'Open': () => {
            if (flags.pantryOpen) return say("It's already open.");
            flags.pantryOpen = true;
            say(flags.got_oil_can ? 'Just food in here.' : 'Food... tea... and an oil can!');
          },
          'Close': () => {
            if (!flags.pantryOpen) return say("It's already closed.");
            flags.pantryOpen = false; say('Done.');
          },
        },
      },
      {
        id: 'oil_can_obj', name: 'oil can',
        visible: () => flags.pantryOpen && !flags.got_oil_can,
        rect: { x: 68, y: 60, w: 18, h: 12 }, walkTo: { x: 77, y: 106 }, faceDir: 'back',
        actions: {
          'What is': () => say('An oil can.'),
          'Pick up': () => { giveItem('oil_can'); say('An oil can. Squeaky things beware.'); },
        },
      },
      {
        id: 'fridge', name: 'icebox',
        rect: { x: 236, y: 30, w: 30, h: 66 }, walkTo: { x: 251, y: 106 }, faceDir: 'back',
        draw: () => {
          rect(236, 30, 30, 66, '#c8c8c0'); rect(236, 30, 30, 2, '#e8e8e0');
          rect(238, 60, 26, 1, '#8a8a80');
          if (flags.fridgeOpen) {
            rect(238, 32, 26, 28, '#1a3a2a');
            rect(241, 40, 5, 8, '#4ac84a'); rect(249, 38, 5, 10, '#3aa83a'); rect(256, 41, 5, 7, '#5ae85a');
            rect(250, 36, 2, 2, '#fff');
            rect(266, 32, 4, 28, '#a8a8a0');
          } else rect(259, 40, 2, 10, '#8a8a80');
        },
        actions: {
          'What is': () => say('An old icebox. It hums. Iceboxes are not supposed to hum.'),
          'Open': () => {
            if (flags.fridgeOpen) return say("It's open. Something in there is looking at me.");
            flags.fridgeOpen = true;
            say('Jars of something green. And something MOVING.');
          },
          'Close': () => {
            if (!flags.fridgeOpen) return say("It's closed. Let's keep it that way.");
            flags.fridgeOpen = false; say('*SLAM* Phew.');
          },
          'Pick up': () => say('Absolutely not.'),
        },
      },
      {
        id: 'stove', name: 'stove',
        rect: { x: 182, y: 56, w: 40, h: 40 }, walkTo: { x: 202, y: 106 }, faceDir: 'back',
        draw: (t) => {
          rect(182, 64, 40, 32, '#2a2a2e'); rect(182, 64, 40, 3, '#4a4a50');
          rect(188, 74, 28, 16, '#1a1a1e'); rect(198, 30, 8, 34, '#2a2a2e');
          if (flags.stoveOn) {
            const f = Math.floor(t / 100) % 3;
            rect(192, 82 - f, 20, 6 + f, '#e86018'); rect(196, 84 - f, 12, 4, '#f8c030');
          }
          rect(188, 56, 14, 8, '#7a7a80'); rect(200, 58, 6, 2, '#7a7a80'); rect(193, 54, 4, 2, '#7a7a80');
          if (flags.stoveOn && Math.floor(t / 400) % 2) rect(206, 50, 2, 4, '#e0e0e0');
        },
        actions: {
          'What is': () => say(flags.stoveOn ? "A big iron stove. It's lit." : 'A big iron stove with a kettle on top.'),
          'Turn on': () => {
            if (flags.stoveOn) return say("It's already on.");
            flags.stoveOn = true; say('Whoosh! Nice and warm.');
          },
          'Turn off': () => {
            if (!flags.stoveOn) return say("It's already off.");
            flags.stoveOn = false; say('Safety first.');
          },
          'Open': () => say(flags.stoveOn ? 'Hot! Hot! HOT!' : 'Just ashes.'),
          'Use': () => say(flags.stoveOn ? "I'm not hungry. Not for cabbage, anyway." : "It's off."),
        },
      },
      {
        id: 'kettle', name: 'kettle',
        rect: { x: 186, y: 52, w: 22, h: 12 }, walkTo: { x: 202, y: 106 }, faceDir: 'back',
        actions: {
          'What is': () => say('A kettle. Grimsby drinks a LOT of tea.'),
          'Pick up': () => say("It's full of tea. Grimsby would notice."),
          'Turn on': () => runVerb(obj('stove'), 'Turn on'),
          'Use': () => say("No time for tea. Hugo's waiting."),
        },
      },
      {
        id: 'grimsby_k', name: 'Grimsby',
        visible: () => !!flags.grimsbyDistracted,
        rect: { x: 56, y: 82, w: 22, h: 36 }, walkTo: { x: 96, y: 120 }, faceDir: 'left', baseY: CHAIR.y,
        draw: () => drawSitting(),
        actions: {
          'What is': () => say("Grimsby, deep in his crossword. He's forgotten we exist."),
          'Give': (item) => speak(speaker, `A ${item.name}? Keep it. Unless it's a six-letter word for 'faithful servant'.`),
          'Pick up': () => speak(speaker, 'Shh! Concentrating!'),
          'Push': () => speak(speaker, 'Shh! Concentrating!'),
          'Pull': () => speak(speaker, 'Shh! Concentrating!'),
          'Read': () => say("Over his shoulder: he's written 'BUTLER' in 7 down. It doesn't fit. He's furious."),
          'default': () => speak(speaker, 'Mmm? Yes, yes. Run along.'),
        },
      },
      {
        id: 'grimsby_stand', name: 'Grimsby',
        visible: () => !flags.grimsbyDistracted,
        rect: { x: 213, y: 78, w: 14, h: 36 }, walkTo: null, baseY: 114,
        draw: () => drawStanding(),
        actions: {},
      },
      {
        id: 'chair', name: 'chair',
        visible: () => !flags.grimsbyDistracted,
        rect: { x: 60, y: 88, w: 20, h: 30 }, walkTo: { x: 90, y: 120 }, faceDir: 'left', baseY: CHAIR.y,
        draw: () => {
          const { x, y } = CHAIR;
          rect(x - 8, y - 14, 16, 4, '#5a3418');
          rect(x - 8, y - 10, 2, 10, '#5a3418'); rect(x + 6, y - 10, 2, 10, '#5a3418');
          rect(x + 6, y - 30, 3, 20, '#5a3418');
        },
        actions: {
          'What is': () => say("Grimsby's chair. There's a purple pen on it."),
          'Pick up': () => say("I'll leave Grimsby's chair alone."),
        },
      },
    ],
  });
})();
