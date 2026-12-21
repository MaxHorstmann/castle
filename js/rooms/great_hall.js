'use strict';
// Great Hall: the castle's central hub.

defineItem({
  id: 'brass_key', name: 'brass key',
  actions: {
    'What is': () => say('A small brass key.'),
    'Read': () => say("There's a tiny engraving: 'L'."),
  },
});

(() => {
  const door = {
    id: 'library_door',
    name: 'door',
    rect: { x: 136, y: 36, w: 40, h: 60 }, walkTo: { x: 156, y: 101 }, faceDir: 'back',
    actions: {
      'What is': () => say(flags.hallDoorOpen
        ? 'Beyond the door is pitch darkness. (More rooms coming soon!)'
        : flags.hallDoorUnlocked ? 'A heavy oak door. Unlocked now.' : 'A heavy oak door. It has a brass keyhole.'),
      'Open': () => {
        if (flags.hallDoorOpen) say("It's already open.");
        else if (!flags.hallDoorUnlocked) say("It's locked.");
        else { flags.hallDoorOpen = true; say('The door creaks open...'); }
      },
      'Close': () => {
        if (!flags.hallDoorOpen) say("It's already closed.");
        else { flags.hallDoorOpen = false; say('Slam!'); }
      },
      'Walk to': () => { if (flags.hallDoorOpen) say("It's too dark in there. I'd better wait. (More rooms coming soon!)"); },
      'Pick up': () => say("Now that's just silly."),
      'Push': () => say(flags.hallDoorOpen ? "It's already open." : !flags.hallDoorUnlocked ? "It's locked." : 'I should just open it.'),
      'Pull': () => say(flags.hallDoorOpen ? 'I should just close it.' : "It's locked tight."),
      'Unlock': (item) => {
        if (item.id !== 'brass_key') return say("That doesn't fit the keyhole.");
        if (flags.hallDoorUnlocked) return say("It's already unlocked.");
        flags.hallDoorUnlocked = true;
        say('*Clunk* The door is unlocked.');
      },
      'UseWith': (item) => door.actions.Unlock(item),
    },
    draw: () => {
      rect(132, 32, 48, 64, '#2a2a38');
      rect(140, 28, 32, 4, '#2a2a38');
      if (flags.hallDoorOpen) {
        rect(136, 36, 40, 60, '#000');
        rect(140, 32, 32, 4, '#000');
        rect(132, 38, 6, 58, '#6a4020');
        return;
      }
      rect(136, 36, 40, 60, '#7a4a22');
      rect(140, 32, 32, 4, '#7a4a22');
      for (let x = 144; x < 176; x += 8) rect(x, 32, 1, 64, '#5a3418');
      rect(136, 48, 40, 2, '#3a3a3a');
      rect(136, 80, 40, 2, '#3a3a3a');
      rect(166, 62, 4, 4, '#d8b040');
      rect(167, 68, 2, 3, flags.hallDoorUnlocked ? '#3a2a10' : '#000');
    },
  };

  function drawTorch(x, y, time) {
    rect(x - 2, y + 10, 4, 12, '#5a3a1a');
    rect(x - 3, y + 8, 6, 3, '#3a2a1a');
    const f = Math.floor(time / 120) % 3;
    const h = 6 + f;
    rect(x - 2, y + 8 - h, 4, h, '#e86018');
    rect(x - 1, y + 9 - h - 2, 2, h, '#f8c030');
    rect(x, y + 4 - f, 1, 3, '#fff0a0');
  }

  const torch = (id, x, phase) => ({
    id, name: 'torch',
    rect: { x: x - 6, y: 38, w: 12, h: 24 }, walkTo: { x, y: 102 }, faceDir: 'back',
    draw: (t) => drawTorch(x, 40, t + phase),
    actions: {
      'What is': () => say('A flickering torch.'),
      'Pick up': () => say("It's bolted to the wall."),
      'Turn off': () => say("I'd rather not be in the dark."),
      'Turn on': () => say("It's already burning."),
    },
  });

  defineRoom({
    id: 'great_hall',
    name: 'Great Hall',
    floor: { x1: 8, x2: 312, y1: 100, y2: 134 },
    draw: () => {
      rect(0, 0, W, 96, '#4a4a5e');
      for (let row = 0; row < 12; row++) {
        const y = row * 8;
        rect(0, y + 7, W, 1, '#38384a');
        const off = row % 2 ? 0 : 8;
        for (let x = off; x < W; x += 16) rect(x, y, 1, 7, '#38384a');
      }
      rect(0, 92, W, 4, '#2a2a38');
      for (let y = 96, r = 0; y < ROOM_H; y += 8, r++) {
        for (let x = 0, c = 0; x < W; x += 16, c++) rect(x, y, 16, 8, (r + c) % 2 ? '#5a2a20' : '#3e1c16');
      }
      rect(120, 104, 72, 24, '#7a1a2a');
      rect(124, 107, 64, 18, '#9a2a3a');
      rect(128, 110, 56, 12, '#7a1a2a');
    },
    objects: [
      {
        id: 'front_door', name: 'front door',
        rect: { x: 132, y: 128, w: 56, h: 8 }, walkTo: { x: 160, y: 132 }, faceDir: 'front',
        actions: {
          'What is': () => say('The front door, back out to the Courtyard.'),
          'Walk to': () => enterRoom(kid(), 'courtyard', 202, 108, 'front'),
          'Open': () => say("It's open."),
          'Close': () => say("Let's leave it open. Just in case."),
        },
      },
      {
        id: 'window', name: 'window',
        rect: { x: 266, y: 18, w: 34, h: 44 }, walkTo: { x: 283, y: 104 }, faceDir: 'back',
        draw: () => {
          rect(266, 18, 34, 44, '#2a2a38');
          rect(268, 22, 30, 38, '#101838');
          rect(270, 18, 26, 4, '#2a2a38');
          rect(274, 14, 18, 4, '#2a2a38');
          rect(285, 28, 7, 7, '#e85048');
          rect(284, 30, 1, 3, '#e85048');
          rect(288, 27, 3, 1, '#e85048');
          rect(272, 26, 1, 1, '#fff');
          rect(278, 44, 1, 1, '#fff');
          rect(292, 50, 1, 1, '#fff');
          rect(282, 22, 2, 38, '#2a2a38');
          rect(268, 40, 30, 2, '#2a2a38');
        },
        actions: {
          'What is': () => say('The Crimson Moon. It really is red.'),
          'Open': () => say("It's painted shut."),
          'Push': () => say("It's painted shut."),
        },
      },
      {
        id: 'painting', name: 'painting',
        rect: { x: 36, y: 22, w: 40, h: 36 }, walkTo: { x: 56, y: 104 }, faceDir: 'back',
        draw: () => {
          rect(36, 22, 40, 36, '#c8a030');
          rect(38, 24, 36, 32, '#8a6a20');
          rect(40, 26, 32, 28, '#2a3a2a');
          rect(50, 30, 12, 13, '#d8b090');
          rect(49, 28, 14, 4, '#3a2a1a');
          rect(53, 35, 2, 2, '#000');
          rect(57, 35, 2, 2, '#000');
          rect(53, 40, 6, 1, '#7a3a2a');
          rect(46, 44, 20, 10, '#4a1a5a');
          rect(54, 44, 4, 4, '#f0f0f0');
        },
        actions: {
          'What is': () => say("A portrait of a stern man. His eyes seem to follow me."),
          'Pick up': () => say("It's far too heavy."),
          'Open': () => say('I peek behind it. Just more wall.'),
          'Read': () => say("The brass plaque says: 'Count Edmund Vex'."),
          'Push': () => say('It swings a little, then settles back.'),
          'Pull': () => say('It swings a little, then settles back.'),
        },
      },
      torch('torch1', 110, 0),
      torch('torch2', 202, 400),
      door,
      {
        id: 'armor', name: 'suit of armor',
        rect: { x: 232, y: 46, w: 20, h: 60 }, walkTo: { x: 224, y: 110 }, faceDir: 'right', baseY: 106,
        draw: () => {
          const x = 232, y = 46;
          rect(x + 2, y + 56, 16, 4, '#3a3a44');
          rect(x + 6, y, 8, 10, '#a8a8b8');
          rect(x + 7, y + 4, 6, 2, '#202028');
          rect(x + 9, y - 3, 2, 3, '#c03030');
          rect(x + 3, y + 10, 14, 18, '#9898a8');
          rect(x + 8, y + 12, 4, 14, '#b8b8c8');
          rect(x, y + 11, 3, 16, '#888898');
          rect(x + 17, y + 11, 3, 16, '#888898');
          rect(x + 4, y + 28, 12, 4, '#787888');
          rect(x + 4, y + 32, 5, 24, '#9898a8');
          rect(x + 11, y + 32, 5, 24, '#9898a8');
          rect(x + 20, y - 8, 2, 64, '#6a5a4a');
          rect(x + 18, y - 10, 6, 6, '#c0c0d0');
        },
        actions: {
          'What is': () => say("A suit of armor. I hope nobody's inside."),
          'Pick up': () => say('Way too heavy.'),
          'Open': () => say('The visor is rusted shut.'),
          'Push': () => say('It wobbles dangerously. Better not.'),
          'Pull': () => say('It wobbles dangerously. Better not.'),
        },
      },
      {
        id: 'table', name: 'table',
        rect: { x: 56, y: 96, w: 48, h: 18 }, walkTo: { x: 80, y: 124 }, faceDir: 'back', baseY: 114,
        draw: () => {
          rect(56, 96, 48, 6, '#7a4a22');
          rect(56, 102, 48, 2, '#5a3418');
          rect(58, 104, 4, 10, '#5a3418');
          rect(98, 104, 4, 10, '#5a3418');
          if (!flags.got_brass_key) {
            rect(74, 93, 4, 4, '#e8c040');
            rect(75, 94, 2, 2, '#7a4a22');
            rect(78, 94, 6, 2, '#e8c040');
            rect(81, 96, 1, 2, '#e8c040');
            rect(83, 96, 1, 2, '#e8c040');
          }
        },
        actions: {
          'What is': () => say('An old oak table, covered in dust.'),
          'Pick up': () => say("I'm not a furniture mover."),
        },
      },
      {
        id: 'brass_key_obj', name: 'brass key',
        visible: () => !flags.got_brass_key,
        rect: { x: 72, y: 91, w: 14, h: 8 }, walkTo: { x: 80, y: 124 }, faceDir: 'back',
        actions: {
          'What is': () => say('A small brass key.'),
          'Pick up': () => { giveItem('brass_key'); say('Got it!'); },
          'Read': () => say("There's a tiny engraving: 'L'."),
        },
      },
    ],
  });
})();
