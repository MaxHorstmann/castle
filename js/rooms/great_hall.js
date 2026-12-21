'use strict';
// Great Hall: the castle's central hub. Grimsby the butler patrols here until distracted.

defineItem({
  id: 'brass_key', name: 'brass key',
  actions: {
    'What is': () => say('A small brass key.'),
    'Read': () => say("There's a tiny engraving: 'L'."),
  },
});

const GRIMSBY_LOOK = {
  height: 36, width: 10, hair: '#b8b8b8', skin: '#e8d0b8', shirt: '#1a1a22', sleeves: '#1a1a22',
  pants: '#1a1a22', shoes: '#000', hairStyle: 'bald', collar: '#f0f0f0',
  decorate: (x, top, facing) => {
    rect(x - 5, top + 2, 1, 3, '#b8b8b8'); rect(x + 4, top + 2, 1, 3, '#b8b8b8');
    if (facing === 'front') rect(x - 2, top + 6, 4, 1, '#888');
  },
};

(() => {
  const g = { x: 0, y: 116, path: [], facing: 'right', walkTime: 0, active: false, timer: 0, warned: false, leaving: false };
  const speaker = { color: '#c8c8e0', anchor: () => ({ x: g.x, y: g.y - GRIMSBY_LOOK.height - 4 }) };
  const PATROL_EVERY = 40, WARN_AT = 36;

  function resetGrimsby() { Object.assign(g, { active: false, timer: 0, warned: false, leaving: false, path: [] }); }

  function startPatrol() {
    Object.assign(g, { active: true, leaving: false, x: 4, y: 116, facing: 'right' });
    g.path = [{ x: 250, y: 116 }, { x: 140, y: 106 }, { x: 4, y: 116 }];
  }

  function giveNewspaper() {
    removeItem('newspaper');
    flags.grimsbyDistracted = true;
    g.path = [];
    cutscene([
      [speaker, "What's this? The Gazette! With the crossword!"],
      [speaker, "Ah! Seven down... 'Faithful servant', six letters..."],
      [speaker, 'Hmm. Hmmmm. This calls for a pot of tea. Run along, children. Quietly.'],
      () => { g.leaving = true; g.path = [{ x: 4, y: 116 }]; },
    ]);
  }

  const grimsbyObj = {
    id: 'grimsby', name: 'Grimsby',
    visible: () => g.active,
    rect: () => ({ x: g.x - 7, y: g.y - GRIMSBY_LOOK.height, w: 14, h: GRIMSBY_LOOK.height }),
    walkTo: () => ({ x: g.x + (kid().x < g.x ? -16 : 16), y: g.y }),
    faceDir: () => (kid().x < g.x ? 'right' : 'left'),
    baseY: () => g.y,
    draw: () => drawPerson(g.x, g.y, g.facing, g.path.length > 0, g.walkTime, GRIMSBY_LOOK),
    actions: {
      'What is': () => say("Grimsby, the butler. He hasn't smiled since 1790."),
      'Give': (item) => {
        if (item.id === 'newspaper') return giveNewspaper();
        cutscene([[speaker, `A ${item.name}? I don't accept bribes. OUT!`]], () => catchKid(kid(), speaker, 'To the dungeon with you!'));
      },
      'Push': () => cutscene([[speaker, 'How DARE you!']], () => catchKid(kid(), speaker, 'To the dungeon with you!')),
      'Pull': () => cutscene([[speaker, 'Unhand my coattails!']], () => catchKid(kid(), speaker, 'To the dungeon with you!')),
      'default': () => say("I'd rather not get his attention."),
    },
  };

  function updateGrimsby(dt) {
    if (flags.grimsbyDistracted && !g.leaving) { g.active = false; return; }
    const here = state.screen === 'play' && kid().room === 'great_hall';
    if (!g.active) {
      if (!here || state.cutscene) return;
      g.timer += dt;
      if (!g.warned && g.timer > WARN_AT) { g.warned = true; say('Uh-oh. Footsteps... from the kitchen!'); }
      if (g.timer > PATROL_EVERY) startPatrol();
      return;
    }
    if (state.cutscene) return;
    const pendingOnHim = state.pending && state.pending.obj === grimsbyObj;
    if (!pendingOnHim) stepWalker(g, dt, 0.6);
    if (!g.path.length) { resetGrimsby(); return; }
    if (g.leaving || !here || pendingOnHim) return;
    const caught = kidsIn('great_hall').find(k => Math.abs(k.x - g.x) < 14 && Math.abs(k.y - g.y) < 10);
    if (caught) {
      g.path = [];
      g.facing = caught.x < g.x ? 'left' : 'right';
      catchKid(caught, speaker, 'AHA! Intruders! To the dungeon with you!');
      g.leaving = true;
      g.path = [{ x: 4, y: 116 }];
    }
  }

  const libraryDoor = {
    id: 'library_door',
    name: 'library door',
    rect: { x: 120, y: 36, w: 40, h: 60 }, walkTo: { x: 140, y: 104 }, faceDir: 'back',
    actions: {
      'What is': () => say(flags.hallDoorOpen
        ? 'The library door. Open.'
        : flags.hallDoorUnlocked ? 'A heavy oak door. Unlocked now.' : 'A heavy oak door with a brass keyhole. Something is engraved above it: "LIBRARY".'),
      'Read': () => say('"LIBRARY. Silence. -- The Management".'),
      'Open': () => {
        if (flags.hallDoorOpen) say("It's already open.");
        else if (!flags.hallDoorUnlocked) say("It's locked.");
        else { flags.hallDoorOpen = true; say('The door creaks open...'); }
      },
      'Close': () => {
        if (!flags.hallDoorOpen) say("It's already closed.");
        else { flags.hallDoorOpen = false; say('Slam!'); }
      },
      'Walk to': () => { if (flags.hallDoorOpen) exitTo('library', 280, 120, 'left')(); },
      'Pick up': () => say("Now that's just silly."),
      'Push': () => say(flags.hallDoorOpen ? "It's already open." : !flags.hallDoorUnlocked ? "It's locked." : 'I should just open it.'),
      'Pull': () => say(flags.hallDoorOpen ? 'I should just close it.' : "It's locked tight."),
      'Unlock': (item) => {
        if (item.id !== 'brass_key') return say("That doesn't fit the keyhole.");
        if (flags.hallDoorUnlocked) return say("It's already unlocked.");
        flags.hallDoorUnlocked = true;
        say('*Clunk* The door is unlocked.');
      },
      'UseWith': (item) => libraryDoor.actions.Unlock(item),
    },
    draw: () => {
      rect(116, 32, 48, 64, '#2a2a38');
      rect(124, 28, 32, 4, '#2a2a38');
      if (flags.hallDoorOpen) {
        rect(120, 36, 40, 60, '#0a0806');
        rect(124, 32, 32, 4, '#0a0806');
        rect(130, 50, 6, 46, '#3a2412'); rect(144, 50, 6, 46, '#3a2412');
        rect(116, 38, 6, 58, '#6a4020');
        return;
      }
      rect(120, 36, 40, 60, '#7a4a22');
      rect(124, 32, 32, 4, '#7a4a22');
      for (let x = 128; x < 160; x += 8) rect(x, 32, 1, 64, '#5a3418');
      rect(120, 48, 40, 2, '#3a3a3a');
      rect(120, 80, 40, 2, '#3a3a3a');
      rect(150, 62, 4, 4, '#d8b040');
      rect(151, 68, 2, 3, flags.hallDoorUnlocked ? '#3a2a10' : '#000');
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
    rect: { x: x - 6, y: 38, w: 12, h: 24 }, walkTo: { x, y: 104 }, faceDir: 'back',
    draw: (t) => drawTorch(x, 40, t + phase),
    actions: {
      'What is': () => say('A flickering torch.'),
      'Pick up': () => say("It's bolted to the wall."),
      'Turn off': () => say("I'd rather not be in the dark."),
      'Turn on': () => say("It's already burning."),
      'Use': () => say("It's bolted to the wall. I'd need my own light."),
    },
  });

  defineRoom({
    id: 'great_hall',
    name: 'Great Hall',
    floor: { x1: 14, x2: 252, y1: 102, y2: 134 },
    reset: resetGrimsby,
    onEnter: () => { g.timer = Math.min(g.timer, 20); g.warned = false; },
    update: (dt) => updateGrimsby(dt),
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
      rect(104, 106, 72, 22, '#7a1a2a');
      rect(108, 109, 64, 16, '#9a2a3a');
      rect(112, 112, 56, 10, '#7a1a2a');
    },
    objects: [
      {
        id: 'front_door', name: 'front door',
        rect: { x: 112, y: 128, w: 56, h: 8 }, walkTo: { x: 140, y: 132 }, faceDir: 'front',
        actions: {
          'What is': () => say('The front door, back out to the Courtyard.'),
          'Walk to': () => enterRoom(kid(), 'courtyard', 202, 108, 'front'),
          'Open': () => say("It's open."),
          'Close': () => say("Let's leave it open. Just in case."),
        },
      },
      {
        id: 'kitchen_arch', name: 'kitchen',
        rect: { x: 0, y: 40, w: 22, h: 62 }, walkTo: { x: 16, y: 114 }, faceDir: 'left',
        draw: () => {
          rect(0, 36, 24, 66, '#2a2a38');
          rect(0, 42, 18, 60, '#3a2a1e');
          rect(0, 42, 18, 4, '#2a2a38');
          rect(2, 60, 10, 12, '#6a4a2a');
          rect(4, 52, 2, 8, '#d8a840');
        },
        actions: {
          'What is': () => say('An archway to the kitchen. It smells of boiled cabbage.'),
          'Walk to': () => exitTo('kitchen', 290, 118, 'left')(),
        },
      },
      {
        id: 'window', name: 'window',
        rect: { x: 222, y: 18, w: 24, h: 38 }, walkTo: { x: 234, y: 104 }, faceDir: 'back',
        draw: () => {
          rect(222, 18, 24, 38, '#2a2a38');
          rect(224, 22, 20, 32, '#101838');
          rect(226, 16, 16, 4, '#2a2a38');
          rect(234, 26, 6, 6, '#e85048');
          rect(228, 44, 1, 1, '#fff'); rect(240, 48, 1, 1, '#fff');
          rect(233, 22, 2, 32, '#2a2a38');
          rect(224, 37, 20, 2, '#2a2a38');
        },
        actions: {
          'What is': () => say('The Crimson Moon. It really is red.'),
          'Open': () => say("It's painted shut."),
          'Push': () => say("It's painted shut."),
        },
      },
      {
        id: 'painting', name: 'painting',
        rect: { x: 36, y: 22, w: 40, h: 36 }, walkTo: { x: 56, y: 106 }, faceDir: 'back',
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
          'What is': () => say('A portrait of a stern man. His eyes seem to follow me.'),
          'Pick up': () => say("It's far too heavy."),
          'Open': () => say('I peek behind it. Just more wall.'),
          'Read': () => say("The brass plaque says: 'Count Edmund Vex. Gone but not forgotten.'"),
          'Push': () => say('It swings a little, then settles back.'),
          'Pull': () => say('It swings a little, then settles back.'),
        },
      },
      torch('torch1', 98, 0),
      torch('torch2', 182, 400),
      libraryDoor,
      {
        id: 'armor', name: 'suit of armor',
        rect: { x: 194, y: 46, w: 20, h: 60 }, walkTo: { x: 186, y: 110 }, faceDir: 'right', baseY: 106,
        draw: () => {
          const x = 194, y = 46;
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
          'Read': () => say('A tag on the boot: "Property of Sir Aldric. Helmet sold separately."'),
        },
      },
      {
        id: 'stairs', name: 'stairs',
        rect: { x: 252, y: 20, w: 68, h: 84 }, walkTo: { x: 250, y: 104 }, faceDir: 'right',
        draw: () => {
          for (let i = 0; i < 10; i++) {
            const x = 254 + i * 7, y = 96 - i * 8;
            rect(x, y, 70, 8, i % 2 ? '#5a3a24' : '#6a4a2a');
            rect(x, y, 70, 1, '#7a5a3a');
          }
          rect(252, 96, 2, 8, '#3a2414');
          for (let i = 0; i < 10; i++) rect(256 + i * 7, 80 - i * 8, 2, 16, '#3a2414');
          rect(256, 78, 70, 2, '#3a2414');
          rect(256, 78, 2, 2, '#3a2414');
        },
        actions: {
          'What is': () => say('A grand staircase going up.'),
          'Walk to': () => exitTo('gallery', 40, 118, 'right')(),
          'Push': () => say("They're stairs. You walk on them."),
          'Pick up': () => say("They're stairs. You walk on them."),
        },
      },
      {
        id: 'cellar_door', name: 'cellar door',
        rect: { x: 276, y: 82, w: 18, h: 22 }, walkTo: { x: 252, y: 112 }, faceDir: 'right', baseY: 104,
        draw: () => {
          rect(274, 80, 22, 24, '#2a1a10');
          rect(276, 82, 18, 22, flags.cellarDoorOpen ? '#050302' : '#5a3418');
          if (!flags.cellarDoorOpen) { rect(278, 86, 14, 1, '#3a2412'); rect(278, 96, 14, 1, '#3a2412'); rect(290, 92, 2, 2, '#c8a030'); }
        },
        actions: {
          'What is': () => say(flags.cellarDoorOpen ? 'Stairs going down into darkness.' : 'A little door under the stairs. Probably the cellar.'),
          'Open': () => {
            if (flags.cellarDoorOpen) return say("It's already open.");
            flags.cellarDoorOpen = true;
            say('It creaks open. A cold draft comes up from below.');
          },
          'Close': () => {
            if (!flags.cellarDoorOpen) return say("It's already closed.");
            flags.cellarDoorOpen = false;
            say('Good. Less draft.');
          },
          'Walk to': () => { if (flags.cellarDoorOpen) exitTo('wine_cellar', 40, 120, 'right')(); },
        },
      },
      {
        id: 'table', name: 'table',
        rect: { x: 40, y: 96, w: 48, h: 18 }, walkTo: { x: 64, y: 124 }, faceDir: 'back', baseY: 114,
        draw: () => {
          rect(40, 96, 48, 6, '#7a4a22');
          rect(40, 102, 48, 2, '#5a3418');
          rect(42, 104, 4, 10, '#5a3418');
          rect(82, 104, 4, 10, '#5a3418');
          if (!flags.got_brass_key) {
            rect(58, 93, 4, 4, '#e8c040');
            rect(59, 94, 2, 2, '#7a4a22');
            rect(62, 94, 6, 2, '#e8c040');
            rect(65, 96, 1, 2, '#e8c040');
            rect(67, 96, 1, 2, '#e8c040');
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
        rect: { x: 56, y: 91, w: 14, h: 8 }, walkTo: { x: 64, y: 124 }, faceDir: 'back',
        actions: {
          'What is': () => say('A small brass key.'),
          'Pick up': () => { giveItem('brass_key'); say('Got it!'); },
          'Read': () => say("There's a tiny engraving: 'L'."),
        },
      },
      grimsbyObj,
    ],
  });
})();
