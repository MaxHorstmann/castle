'use strict';
// Gallery (upstairs): Sir Aldric's ghost blocks the tower door until Tess returns his helmet. Bolted bedroom door. Portraits.

(() => {
  const ALDRIC = { x: 262, y: 118 };
  const aldric = { color: '#b8e8f8', anchor: () => ({ x: ALDRIC.x, y: ALDRIC.y - 52 }) };
  let fade = 0;

  function drawAldric(t) {
    if (flags.aldricGone && fade <= 0) return;
    const a = flags.aldricGone ? Math.max(0, fade) : 0.55 + 0.15 * Math.sin(t / 400);
    const { x } = ALDRIC, y = ALDRIC.y - 2 + Math.round(Math.sin(t / 300) * 2);
    const c = `rgba(184,232,248,${a})`, d = `rgba(120,170,200,${a})`;
    rect(x - 8, y - 40, 16, 24, c); rect(x - 10, y - 40, 20, 5, d);
    rect(x - 12, y - 38, 4, 18, c); rect(x + 8, y - 38, 4, 18, c);
    rect(x - 7, y - 16, 6, 10, c); rect(x + 1, y - 16, 6, 10, c);
    rect(x - 6, y - 8, 12, 8, `rgba(184,232,248,${a * 0.4})`);
    rect(x + 13, y - 46, 2, 40, d);
    if (flags.aldricHelmet) { rect(x - 6, y - 50, 12, 10, `rgba(160,160,170,${a + 0.3})`); rect(x - 6, y - 46, 12, 2, `rgba(70,70,80,${a + 0.3})`); rect(x - 1, y - 54, 2, 4, `rgba(160,24,24,${a + 0.3})`); }
    else rect(x - 3, y - 42, 6, 2, d);
  }

  function giveHelmet() {
    if (!isKid('tess')) return say("I'm not going near that thing. Tess is the brave one.");
    removeItem('knight_helmet');
    cutscene([
      ['kid', 'Excuse me, Sir Aldric? I think this is yours.'],
      () => { flags.aldricHelmet = true; },
      [aldric, 'My HELM! Four hundred years I have searched! And my head with it, it seems!'],
      [aldric, 'Brave maiden, hear me. The Countess Morwen draws her power from the Crimson Moon.'],
      [aldric, 'But she cannot bear her own reflection. Turn her moonlight back upon her, and her spell is broken.'],
      [aldric, 'The tower is yours. Farewell!'],
      () => { flags.aldricGone = true; fade = 0.8; },
      { wait: 1200 },
      ['kid', "He's gone. The tower door is clear!"],
    ]);
  }

  defineRoom({
    id: 'gallery',
    name: 'Gallery',
    floor: { x1: 20, x2: 300, y1: 104, y2: 134 },
    update: (dt) => { if (fade > 0) fade -= dt * 0.6; },
    draw: () => {
      rect(0, 0, W, 98, '#3a2a3a');
      for (let x = 0; x < W; x += 16) rect(x, 0, 8, 98, '#3e2e3e');
      rect(0, 70, W, 28, '#4a3020'); rect(0, 70, W, 2, '#6a4a2a');
      rect(0, 98, W, 38, '#5a3a22');
      for (let x = 0; x < W; x += 24) rect(x, 98, 1, 38, '#4a2e18');
      rect(30, 108, 260, 16, '#6a1a2a'); rect(30, 110, 260, 1, '#8a3a2a'); rect(30, 121, 260, 1, '#8a3a2a');
      // stairs down (left)
      rect(0, 60, 22, 44, '#2a1a10');
      for (let i = 0; i < 5; i++) rect(0, 66 + i * 8, 20 - i * 3, 8, i % 2 ? '#5a3a1a' : '#4a2e16');
    },
    objects: [
      {
        id: 'stairs_down', name: 'stairs',
        rect: { x: 0, y: 60, w: 22, h: 44 }, walkTo: { x: 22, y: 116 }, faceDir: 'left',
        actions: {
          'What is': () => say('The stairs down to the Great Hall.'),
          'Walk to': () => enterRoom(kid(), 'great_hall', 272, 112, 'left'),
        },
      },
      ...[[44, '1621', '#5a1a3a'], [92, '1721', '#2a1a4a'], [184, '1821', '#1a2a3a']].map(([x, year, bg], i) => ({
        id: 'portrait' + i, name: 'portrait',
        rect: { x, y: 14, w: 30, h: 40 }, walkTo: { x: x + 15, y: 108 }, faceDir: 'back',
        draw: () => {
          rect(x, 14, 30, 40, '#c8a030'); rect(x + 2, 16, 26, 36, bg);
          rect(x + 10, 22, 10, 12, '#e8d8d0'); rect(x + 8, 18, 14, 6, '#1a1a1a'); rect(x + 8, 22, 2, 14, '#1a1a1a'); rect(x + 20, 22, 2, 14, '#1a1a1a');
          rect(x + 12, 26, 2, 2, '#a01818'); rect(x + 16, 26, 2, 2, '#a01818'); rect(x + 13, 31, 4, 1, '#a01818');
          rect(x + 6, 36, 18, 16, '#1a1a1a'); rect(x + 13, 36, 4, 3, '#e8d8d0');
          rect(x + 9, 55, 12, 3, '#c8a030');
        },
        actions: {
          'What is': () => say(['A portrait of a pale lady in black.', 'Another pale lady in black. She looks familiar.', 'Same lady. Same dress. Same everything.'][i]),
          'Read': () => say(`"Countess Morwen Vex, ${year}." ` + ['Hmm.', 'Wait. Same name?', "She hasn't aged a DAY in two hundred years!"][i]),
          'Pick up': () => say("I don't want her staring at me from my pocket."),
          'Push': () => say('Its eyes follow me. Nope.'),
          'Pull': () => say('Its eyes follow me. Nope.'),
        },
      })),
      {
        id: 'bedroom_door', name: 'bedroom door',
        rect: { x: 132, y: 22, w: 34, h: 76 }, walkTo: { x: 149, y: 106 }, faceDir: 'back',
        draw: () => {
          rect(128, 18, 42, 80, '#2a1a10');
          if (flags.bedroomDoorOpen) { rect(132, 22, 34, 76, '#0a0608'); rect(132, 22, 5, 76, '#6a3a5a'); return; }
          rect(132, 22, 34, 76, '#6a3a5a'); rect(136, 26, 26, 30, '#5a2a4a'); rect(136, 62, 26, 32, '#5a2a4a');
          rect(158, 58, 3, 4, '#c8a030');
        },
        actions: {
          'What is': () => say(flags.bedroomDoorOpen ? "The Countess's bedroom. Open." : 'A purple door. A brass plate says "M.V. PRIVATE".'),
          'Read': () => say('"M.V. PRIVATE. KNOCK AND DIE."'),
          'Open': () => {
            if (flags.bedroomDoorOpen) return say("It's already open.");
            if (!flags.bedroomUnbolted) return say("It won't budge. It's bolted from the inside.");
            flags.bedroomDoorOpen = true; say('It swings open.');
          },
          'Close': () => {
            if (!flags.bedroomDoorOpen) return say("It's already closed.");
            flags.bedroomDoorOpen = false; say('Closed.');
          },
          'Unlock': () => say("There's no keyhole on this side. Just a bolt on the inside."),
          'Push': () => say(flags.bedroomUnbolted ? 'I should just open it.' : "It's bolted from the inside."),
          'Walk to': () => { if (flags.bedroomDoorOpen) exitTo('bedroom', 280, 118, 'left')(); },
        },
      },
      {
        id: 'tower_door', name: 'tower door',
        rect: { x: 282, y: 30, w: 32, h: 70 }, walkTo: { x: 290, y: 112 }, faceDir: 'right',
        draw: () => {
          rect(278, 26, 40, 74, '#2a2a38'); rect(282, 30, 32, 70, '#4a3018');
          for (let y = 40; y < 100; y += 16) rect(282, y, 32, 2, '#2a2a2e');
          rect(306, 62, 4, 4, '#6a6a72');
        },
        actions: {
          'What is': () => say(flags.aldricGone ? 'The door to the tower. Stairs go up and up.' : "The tower door. There's a GHOST in front of it."),
          'Open': () => say(flags.aldricGone ? 'It opens onto a spiral staircase.' : "Not with a ghost standing in front of it!"),
          'Walk to': () => {
            if (!flags.aldricGone) return say('The ghost is in the way.');
            exitTo('battlements', 40, 118, 'right')();
          },
        },
      },
      {
        id: 'aldric', name: 'Sir Aldric',
        visible: () => !flags.aldricGone || fade > 0,
        rect: { x: ALDRIC.x - 14, y: ALDRIC.y - 56, w: 30, h: 58 }, walkTo: { x: 232, y: 118 }, faceDir: 'right', baseY: ALDRIC.y,
        draw: drawAldric,
        actions: {
          'What is': () => say('A ghostly knight. He has no head. He keeps patting his neck, looking for it.'),
          'Walk to': () => {
            if (!isKid('tess')) return say("No way am I going near that thing.");
            speak(aldric, 'Halt! None shall pass... without my helm! Where IS it?');
          },
          'Give': (item) => {
            if (!isKid('tess')) return say("I'm not going near that thing. Tess is the brave one.");
            if (item.id === 'knight_helmet') return giveHelmet();
            speak(aldric, `A ${item.name}? I seek my HELM, child!`);
          },
          'Push': () => say(isKid('tess') ? 'My hand goes right through him. Brrr.' : 'No way am I touching a ghost.'),
          'Pull': () => say(isKid('tess') ? 'My hand goes right through him. Brrr.' : 'No way am I touching a ghost.'),
          'Pick up': () => say('You can\'t pick up a ghost.'),
          'default': () => {
            if (!isKid('tess')) return say("I'm not going near that thing. Tess is the brave one.");
            speak(aldric, 'Begone! Unless you bring my helm. My poor, lost helm...');
          },
        },
      },
    ],
  });
})();
