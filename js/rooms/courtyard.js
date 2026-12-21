'use strict';
// Courtyard: inside the walls. Winch for the drawbridge, the keep's front door, a fountain and a well.

defineItem({
  id: 'front_door_key', name: 'iron key',
  actions: {
    'What is': () => say('A big iron key. It was under the flowerpot. Classic.'),
    'Read': () => say("It's stamped 'FRONT'. Helpful."),
  },
});

defineItem({
  id: 'silver_coin', name: 'silver coin',
  actions: {
    'What is': () => say('A shiny silver coin from the fountain. Very shiny.'),
    'Read': () => say('"Lindenbrook, 1724". There\'s a crow on the back.'),
    'Use': (target) => {
      if (target.id === 'well') return runVerb(target, 'UseWith', ITEMS.silver_coin);
      say("I'm saving it for something.");
    },
  },
});

(() => {
  const door = () => ROOMS.courtyard.objects.find(o => o.id === 'front_door');

  defineRoom({
    id: 'courtyard',
    name: 'Courtyard',
    outside: true,
    floor: { x1: 20, x2: 300, y1: 104, y2: 134 },
    draw: (t) => {
      rect(0, 0, W, 40, '#0c1028');
      [[90, 6], [130, 14], [170, 4], [250, 10], [280, 20], [60, 16]].forEach(([x, y], i) =>
        rect(x, y, 1, 1, (Math.floor(t / 700) + i) % 5 ? '#fff' : '#667'));
      // keep facade
      rect(40, 14, 250, 86, '#46465a');
      for (let x = 40; x < 290; x += 12) rect(x, 8, 7, 6, '#46465a');
      for (let y = 22; y < 100; y += 8) rect(40, y, 250, 1, '#3a3a4c');
      [[80, 30], [130, 30], [250, 30]].forEach(([x, y]) => {
        rect(x, y, 12, 18, '#d8a840'); rect(x + 5, y, 2, 18, '#46465a'); rect(x, y + 8, 12, 2, '#46465a');
      });
      rect(178, 22, 48, 6, '#3a3a4c');
      // gatehouse passage (left)
      rect(0, 0, 40, 104, '#3a3a4a');
      for (let y = 8; y < 104; y += 8) rect(0, y, 40, 1, '#30303e');
      rect(6, 40, 26, 64, '#14141c');
      rect(8, 36, 22, 4, '#14141c');
      if (flags.drawbridgeDown) {
        rect(10, 44, 18, 60, '#1e2a3a');
        rect(12, 80, 14, 24, '#3a3020');
      } else {
        rect(8, 42, 22, 62, '#6a4422');
        for (let x = 12; x < 30; x += 5) rect(x, 42, 1, 62, '#4a2e16');
      }
      // garden arch (right)
      rect(290, 0, 30, 104, '#3a3a4a');
      rect(296, 46, 24, 58, '#0e1a12');
      rect(298, 42, 22, 4, '#0e1a12');
      rect(300, 70, 3, 10, '#2a5a2a'); rect(308, 60, 6, 20, '#244a24'); rect(314, 74, 4, 8, '#3a6a2a');
      // cobbles
      rect(0, 100, W, 36, '#4a4a52');
      for (let r = 0, y = 102; y < 136; y += 6, r++) {
        rect(0, y, W, 1, '#3a3a42');
        for (let x = (r % 2) * 7; x < W; x += 14) rect(x, y, 1, 6, '#3a3a42');
      }
    },
    objects: [
      {
        id: 'gate_passage', name: 'gatehouse',
        rect: { x: 6, y: 36, w: 26, h: 68 }, walkTo: { x: 24, y: 110 }, faceDir: 'left',
        actions: {
          'What is': () => say(flags.drawbridgeDown ? 'The way back out to the Gate.' : 'The drawbridge is pulled up against the gatehouse.'),
          'Walk to': () => {
            if (flags.drawbridgeDown) return enterRoom(kid(), 'gate', 160, 110, 'front');
            say("The drawbridge is up. There's nothing out there but moat.");
          },
          'Open': () => say(flags.drawbridgeDown ? "It's open." : 'That winch should lower the drawbridge.'),
          'Push': () => say("It's ten tons of oak. I need the winch."),
          'Pull': () => say("It's ten tons of oak. I need the winch."),
        },
      },
      {
        id: 'winch', name: 'winch',
        rect: { x: 42, y: 74, w: 26, h: 32 }, walkTo: { x: 72, y: 110 }, faceDir: 'left', baseY: 106,
        draw: (t) => {
          rect(44, 92, 22, 14, '#5a3a1a'); rect(44, 92, 22, 2, '#6a4a2a');
          rect(48, 80, 3, 14, '#5a3a1a'); rect(59, 80, 3, 14, '#5a3a1a');
          const a = flags.drawbridgeDown ? 1 : 0;
          rect(50, 82, 10, 10, '#7a7a80'); rect(53, 85, 4, 4, '#4a4a50');
          rect(40, 80, 6, 2, '#777'); rect(40, 80, 2, 14, '#777');
          if (a) { rect(64, 96, 12, 3, '#888'); rect(74, 94, 4, 6, '#a01818'); }
          else { rect(64, 72, 3, 16, '#888'); rect(63, 70, 5, 4, '#a01818'); }
        },
        actions: {
          'What is': () => say(flags.drawbridgeDown ? 'The winch. The lever is down.' : 'A big winch with a lever. The chain goes to the drawbridge.'),
          'Pull': () => {
            if (flags.drawbridgeDown) return say("It's already down.");
            cutscene([
              ['kid', 'Nnnngh...!'],
              () => { flags.drawbridgeDown = true; },
              ['kid', '*CREEEAK... BOOM!* The drawbridge is down!'],
            ]);
          },
          'Push': () => say(flags.drawbridgeDown ? "Let's keep the drawbridge down." : 'The lever only goes the other way.'),
          'Use': () => runVerb(winch(), 'Pull'),
          'Turn on': () => runVerb(winch(), 'Pull'),
          'Fix': () => say("It works fine. Creaky, but fine."),
          'Pick up': () => say('Ha. No.'),
        },
      },
      {
        id: 'drain', name: 'drain grate',
        rect: { x: 76, y: 118, w: 18, h: 8 }, walkTo: { x: 85, y: 128 }, faceDir: 'back',
        draw: () => {
          rect(76, 119, 18, 6, '#111');
          for (let x = 78; x < 94; x += 3) rect(x, 119, 1, 6, '#888');
          rect(76, 119, 18, 1, '#888'); rect(76, 124, 18, 1, '#888');
        },
        actions: {
          'What is': () => say('The other end of the drain tunnel. It goes under the moat to the Gate.'),
          'Open': () => say("It's loose. I could squeeze through if I were tiny."),
          'Walk to': () => {
            if (!isKid('pip')) return say("I'd never fit in there.");
            enterRoom(kid(), 'gate', 83, 113, 'front');
          },
          'Use': () => runVerb(drainObj(), 'Walk to'),
        },
      },
      {
        id: 'fountain', name: 'fountain',
        rect: { x: 104, y: 70, w: 56, h: 40 }, walkTo: { x: 132, y: 116 }, faceDir: 'back', baseY: 110,
        draw: (t) => {
          rect(104, 96, 56, 14, '#6a6a78'); rect(104, 96, 56, 2, '#8a8a98');
          rect(108, 98, 48, 6, '#284a7a');
          for (let i = 0; i < 4; i++) rect(110 + ((i * 13 + Math.floor(t / 120)) % 44), 99 + (i % 2) * 2, 4, 1, '#4a7ab0');
          if (!flags.got_silver_coin) rect(140, 101, 2, 2, (Math.floor(t / 300) % 3) ? '#c8c8d8' : '#fff');
          rect(128, 76, 8, 22, '#7a7a88');
          rect(122, 72, 20, 5, '#8a8a98');
          rect(130, 64, 4, 8, '#7a7a88');
          const d = Math.floor(t / 100) % 4;
          rect(124, 77 + d * 4, 1, 3, '#7ab0e0'); rect(139, 79 + d * 4, 1, 3, '#7ab0e0');
        },
        actions: {
          'What is': () => say(flags.got_silver_coin ? 'A fountain. Cold water, no more coins.' : 'A fountain. Something shiny is glinting at the bottom.'),
          'Pick up': () => {
            if (flags.got_silver_coin) return say("There's nothing else in there. Just very cold water.");
            giveItem('silver_coin');
            say('Brrr! I fish out a shiny silver coin.');
          },
          'Use': () => say("I'm not thirsty. And it's green."),
          'Turn off': () => say("There's no tap."),
          'Turn on': () => say("It's already on."),
          'Read': () => say('"Fountain of the Vex family. No swimming." Who would?'),
        },
      },
      {
        id: 'front_door', name: 'front door',
        rect: { x: 182, y: 46, w: 40, h: 54 }, walkTo: { x: 202, y: 108 }, faceDir: 'back',
        draw: () => {
          rect(178, 42, 48, 58, '#2a2a38');
          rect(182, 46, 40, 54, flags.frontDoorOpen ? '#120c08' : '#6a3a1a');
          if (flags.frontDoorOpen) { rect(186, 70, 32, 30, '#3a1c16'); rect(178, 46, 6, 54, '#6a3a1a'); }
          else {
            for (let x = 188; x < 222; x += 7) rect(x, 46, 1, 54, '#4a2812');
            rect(182, 58, 40, 2, '#333'); rect(182, 86, 40, 2, '#333');
            rect(211, 70, 4, 4, '#c8a030'); rect(212, 76, 2, 3, flags.frontDoorUnlocked ? '#3a2a10' : '#000');
            rect(196, 60, 12, 10, '#7a7a80'); rect(199, 63, 6, 4, '#5a5a60');
          }
          rect(176, 100, 52, 3, '#5a5a66'); rect(172, 103, 60, 2, '#52525e');
        },
        actions: {
          'What is': () => say(flags.frontDoorOpen ? 'The front door is open.' : flags.frontDoorUnlocked ? 'The front door. Unlocked.' : 'The front door to the keep. Locked, with a big iron lock.'),
          'Open': () => {
            if (flags.frontDoorOpen) return say("It's already open.");
            if (!flags.frontDoorUnlocked) return say("It's locked.");
            flags.frontDoorOpen = true;
            say('The door groans open.');
          },
          'Close': () => {
            if (!flags.frontDoorOpen) return say("It's already closed.");
            flags.frontDoorOpen = false;
            say('Boom.');
          },
          'Walk to': () => { if (flags.frontDoorOpen) exitTo('great_hall', 160, 130, 'back')(); },
          'Unlock': (item) => {
            if (item.id !== 'front_door_key') return say("That doesn't fit.");
            if (flags.frontDoorUnlocked) return say("It's already unlocked.");
            flags.frontDoorUnlocked = true;
            say('*KA-CHUNK* Unlocked!');
          },
          'UseWith': (item) => runVerb(door(), 'Unlock', item),
          'Push': () => say(flags.frontDoorUnlocked ? 'I should just open it.' : "It's locked."),
          'Pull': () => say(flags.frontDoorUnlocked ? 'I should just open it.' : "It's locked."),
          'Read': () => say('The knocker is a brass skull. Lovely.'),
        },
      },
      {
        id: 'flowerpot', name: 'flowerpot',
        rect: () => (flags.potMoved ? { x: 238, y: 90, w: 14, h: 16 } : { x: 226, y: 90, w: 14, h: 16 }),
        walkTo: { x: 236, y: 112 }, faceDir: 'back',
        baseY: 106,
        draw: () => {
          const x = flags.potMoved ? 238 : 226;
          rect(x, 96, 14, 10, '#a85a30'); rect(x - 1, 95, 16, 3, '#c06a38');
          rect(x + 3, 86, 2, 10, '#2a6a2a'); rect(x + 8, 84, 2, 12, '#2a6a2a');
          rect(x + 1, 84, 5, 4, '#8a2a6a'); rect(x + 7, 81, 5, 4, '#8a2a6a');
        },
        actions: {
          'What is': () => say('A flowerpot full of dead petunias.'),
          'Push': () => {
            if (flags.potMoved) return say("It's moved far enough.");
            flags.potMoved = true;
            say('I shove it aside... there\'s a key under it! Classic.');
          },
          'Pull': () => runVerb(pot(), 'Push'),
          'Pick up': () => say("It's full of wet dirt. Way too heavy. I could push it, though."),
          'Read': () => say('"Do not move this pot." Hmm.'),
        },
      },
      {
        id: 'key_obj', name: 'iron key',
        visible: () => flags.potMoved && !flags.got_front_door_key,
        rect: { x: 226, y: 102, w: 10, h: 5 }, walkTo: { x: 232, y: 112 }, faceDir: 'back',
        draw: () => { rect(227, 103, 3, 3, '#8a8a90'); rect(230, 104, 5, 1, '#8a8a90'); rect(233, 105, 1, 1, '#8a8a90'); },
        actions: {
          'What is': () => say('A big iron key!'),
          'Pick up': () => { giveItem('front_door_key'); say('Got it!'); },
        },
      },
      {
        id: 'well', name: 'well',
        rect: { x: 250, y: 64, w: 32, h: 44 }, walkTo: { x: 266, y: 114 }, faceDir: 'back', baseY: 108,
        draw: () => {
          rect(250, 88, 32, 20, '#6a6a78'); rect(250, 88, 32, 2, '#8a8a98');
          for (let y = 94; y < 108; y += 5) rect(250, y, 32, 1, '#5a5a66');
          rect(252, 64, 3, 24, '#5a3a1a'); rect(277, 64, 3, 24, '#5a3a1a');
          rect(248, 60, 36, 5, '#7a3a2a');
          rect(264, 65, 1, 16, '#c8b890'); rect(261, 80, 7, 6, '#6a4a2a');
          rect(258, 92, 16, 6, '#c8b890'); rect(260, 94, 12, 1, '#3a2a1a');
        },
        actions: {
          'What is': () => say('A wishing well. There\'s a little sign.'),
          'Read': () => say('"Wishing well. 1 coin per wish. Management not responsible for results."'),
          'UseWith': (item) => {
            if (item.id === 'silver_coin') return say("I wish... no. Something tells me I'll need this coin.");
            say("I'm not throwing that down a well.");
          },
          'Give': (item) => runVerb(wellObj(), 'UseWith', item),
          'Pick up': () => say('Hellooo! ...hellooo... ...hellooo...'),
          'Pull': () => say('The bucket comes up empty.'),
          'Use': () => say("Hellooo! ...hellooo... Nobody's down there."),
        },
      },
      {
        id: 'garden_arch', name: 'archway',
        rect: { x: 296, y: 42, w: 24, h: 62 }, walkTo: { x: 300, y: 112 }, faceDir: 'right',
        actions: {
          'What is': () => say('An archway into a dark, overgrown garden.'),
          'Walk to': () => exitTo('garden', 24, 118, 'right')(),
        },
      },
    ],
  });

  const winch = () => ROOMS.courtyard.objects.find(o => o.id === 'winch');
  const pot = () => ROOMS.courtyard.objects.find(o => o.id === 'flowerpot');
  const drainObj = () => ROOMS.courtyard.objects.find(o => o.id === 'drain');
  const wellObj = () => ROOMS.courtyard.objects.find(o => o.id === 'well');
})();
