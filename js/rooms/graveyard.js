'use strict';
// Graveyard: Count Edmund's tombstone (the jewel-box combination), Sir Aldric's tomb, the crypt, joke epitaphs.

(() => {
  const stone = (x, y, w, h, c = '#7a7a84') => {
    rect(x, y + 4, w, h - 4, c); rect(x + 2, y, w - 4, 4, c);
    rect(x, y + h - 2, w, 2, '#4a4a52');
  };

  const joke = (id, x, text, look) => ({
    id, name: 'tombstone',
    rect: { x, y: 82, w: 16, h: 22 }, walkTo: { x: x + 8, y: 116 }, faceDir: 'back', baseY: 104,
    draw: () => { stone(x, 82, 16, 22, '#6a6a74'); rect(x + 4, 90, 8, 1, '#4a4a52'); rect(x + 4, 94, 8, 1, '#4a4a52'); },
    actions: {
      'What is': () => say(look),
      'Read': () => say(text),
      'Pick up': () => say("I'm not taking a tombstone."),
      'Push': () => say("It's not budging. Neither is whoever's underneath."),
      'Pull': () => say("It's not budging. Neither is whoever's underneath."),
    },
  });

  defineRoom({
    id: 'graveyard',
    name: 'Graveyard',
    outside: true,
    floor: { x1: 16, x2: 300, y1: 106, y2: 134 },
    draw: (t) => {
      rect(0, 0, W, 70, '#0a0c20');
      [[40, 10], [90, 24], [140, 8], [196, 20], [250, 6], [290, 30], [16, 34]].forEach(([x, y], i) =>
        rect(x, y, 1, 1, (Math.floor(t / 650) + i) % 5 ? '#fff' : '#556'));
      rect(220, 12, 12, 12, '#e8e8c8'); rect(224, 15, 2, 2, '#c8c8a8');
      // distant hills and fog
      rect(0, 62, W, 40, '#141a24');
      rect(0, 56, 90, 8, '#141a24'); rect(200, 58, 120, 6, '#141a24');
      // ground
      rect(0, 100, W, 36, '#1e2e1a');
      for (let x = 5; x < W; x += 11) rect(x, 103 + (x * 5) % 28, 1, 2, '#2e4a24');
      const f = Math.floor(t / 120) % W;
      rect((f) % W, 98, 60, 3, 'rgba(200,210,230,0.12)');
      rect((f + 150) % W, 102, 80, 3, 'rgba(200,210,230,0.10)');
      // dead tree
      rect(270, 30, 5, 72, '#2a1e14');
      rect(256, 44, 16, 3, '#2a1e14'); rect(274, 38, 18, 3, '#2a1e14'); rect(254, 38, 3, 8, '#2a1e14'); rect(290, 30, 3, 10, '#2a1e14');
      // iron fence
      for (let x = 0; x < W; x += 6) rect(x, 84, 1, 16, '#2a2a32');
      rect(0, 86, W, 1, '#2a2a32');
    },
    objects: [
      {
        id: 'garden_gate', name: 'Garden',
        rect: { x: 0, y: 60, w: 18, h: 44 }, walkTo: { x: 18, y: 118 }, faceDir: 'left',
        draw: () => {
          rect(0, 58, 18, 46, '#0a0c14');
          for (let x = 1; x < 18; x += 4) rect(x, 58, 1, 46, '#5a5a62');
          rect(0, 70, 18, 1, '#5a5a62');
        },
        actions: {
          'What is': () => say('The gate back to the garden.'),
          'Walk to': () => enterRoom(kid(), 'garden', 296, 116, 'left'),
        },
      },
      {
        id: 'crypt', name: 'crypt',
        rect: { x: 30, y: 36, w: 60, h: 66 }, walkTo: { x: 60, y: 112 }, faceDir: 'back', baseY: 102,
        draw: () => {
          rect(30, 46, 60, 56, '#4a4a56'); rect(26, 40, 68, 8, '#5a5a66'); rect(52, 32, 16, 8, '#5a5a66');
          rect(58, 26, 4, 8, '#5a5a66'); rect(55, 28, 10, 2, '#5a5a66');
          rect(48, 60, 24, 42, '#22222a'); rect(48, 60, 24, 2, '#3a3a44');
          rect(59, 74, 2, 10, '#6a6a72'); rect(52, 79, 16, 2, '#6a6a72');
          rect(38, 50, 44, 6, '#3a3a44');
        },
        actions: {
          'What is': () => say('The family crypt. Sealed tight with a big stone door.'),
          'Read': () => say('"VEX". Just "VEX". Very dramatic.'),
          'Open': () => say('Nope. Absolutely not.'),
          'Push': () => say('Nope. Absolutely not.'),
          'Pull': () => say('Nope. Absolutely not.'),
          'Unlock': () => say("There's no keyhole. And I'm glad."),
          'Walk to': () => say("I'll stay right here, thanks."),
        },
      },
      {
        id: 'edmund_stone', name: "Edmund's tombstone",
        rect: { x: 112, y: 70, w: 24, h: 34 }, walkTo: { x: 124, y: 116 }, faceDir: 'back', baseY: 104,
        draw: () => {
          stone(112, 70, 24, 34, '#8a8a96');
          rect(122, 74, 4, 10, '#5a5a66'); rect(118, 77, 12, 3, '#5a5a66');
          rect(116, 88, 16, 1, '#5a5a66'); rect(116, 92, 16, 1, '#5a5a66'); rect(118, 96, 12, 1, '#5a5a66');
          rect(110, 100, 6, 4, '#c8485a'); rect(132, 100, 5, 4, '#c8485a');
        },
        actions: {
          'What is': () => say('A grand tombstone, with fresh roses. Somebody still visits.'),
          'Read': () => {
            flags.readTombstone = true;
            say('"Count Edmund Vex, beloved husband. 1771 - 1824. Forever in my heart."');
          },
          'Pick up': () => say("I'll leave his roses alone."),
          'Push': () => say("It's not budging."),
        },
      },
      {
        id: 'aldric_tomb', name: "Sir Aldric's tomb",
        rect: { x: 160, y: 88, w: 48, h: 18 }, walkTo: { x: 184, y: 120 }, faceDir: 'back', baseY: 106,
        draw: () => {
          rect(160, 92, 48, 14, '#6a6a74'); rect(158, 88, 52, 5, '#7a7a84');
          rect(168, 85, 30, 3, '#8a8a92'); rect(170, 82, 8, 4, '#8a8a92');
          rect(196, 84, 2, 6, '#8a8a92');
        },
        actions: {
          'What is': () => say('A stone tomb with a carved knight on the lid. The knight has no head.'),
          'Read': () => say('"Here lies Sir Aldric the Bold, who lost his helm and his head the same afternoon."'),
          'Open': () => say("It's sealed. And I don't want to meet him."),
          'Push': () => say('Solid stone.'),
          'Give': (item) => say(item.id === 'knight_helmet'
            ? "There's nobody here to give it to. His ghost must haunt somewhere else."
            : "There's nobody here to give it to."),
        },
      },
      joke('stone_bob', 226, '"Here lies Bob. He pulled the wrong lever."', 'A small tombstone.'),
      joke('stone_cook', 246, '"Cook. She tasted the stew from the icebox."', 'A crooked tombstone.'),
      joke('stone_dave', 94, '"Dave. Said the Countess looked her age."', 'A tombstone, slightly scorched.'),
      {
        id: 'tree', name: 'dead tree',
        rect: { x: 254, y: 30, w: 40, h: 50 }, walkTo: { x: 272, y: 112 }, faceDir: 'back',
        actions: {
          'What is': () => say('A dead tree. An owl would complete the look. There is no owl.'),
          'Pull': () => say('A branch snaps off and turns to dust. Creepy.'),
          'Pick up': () => say("It's a tree."),
        },
      },
    ],
  });
})();
