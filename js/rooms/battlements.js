'use strict';
// Battlements: tower top under the Crimson Moon. Edgar the raven trades the Lab key for something shiny.

defineItem({
  id: 'lab_key', name: 'lab key',
  actions: {
    'What is': () => say('A black iron key with a little moon on the bow. A bit of raven spit on it.'),
    'Read': () => say('Engraved: "LABORATORIUM".'),
  },
});

(() => {
  const NEST = { x: 196, y: 70 };
  const edgar = { color: '#b8b8d8', anchor: () => ({ x: NEST.x, y: NEST.y - 30 }) };
  let hop = 0;

  function drawEdgar(t) {
    const { x } = NEST, y = NEST.y - (hop > 0 ? 4 : 0);
    rect(x - 14, NEST.y - 2, 28, 6, '#5a4a2a'); rect(x - 12, NEST.y - 4, 24, 3, '#7a6a3a');
    for (let i = 0; i < 6; i++) rect(x - 13 + i * 5, NEST.y + 3, 6, 1, '#3a2a1a');
    if (!flags.got_lab_key) { rect(x + 6, NEST.y - 5, 6, 2, '#3a3a42'); rect(x + 12, NEST.y - 6, 3, 4, '#3a3a42'); }
    if (flags.edgarHasCoin) rect(x - 10, NEST.y - 5, 4, 3, '#e8e8f0');
    rect(x - 6, y - 16, 12, 12, '#1a1a24'); rect(x - 8, y - 12, 4, 8, '#14141c');
    rect(x + 2, y - 22, 8, 8, '#1a1a24');
    rect(x + 10, y - 19, 5, 2, '#5a5a5a');
    const blink = Math.floor(t / 2400) % 7 === 0;
    rect(x + 6, y - 20, 2, 2, blink ? '#1a1a24' : '#f8d838');
    rect(x - 12, y - 10, 6, 3, '#14141c');
    rect(x - 2, y - 4, 1, 3, '#888'); rect(x + 2, y - 4, 1, 3, '#888');
  }

  function giveCoin() {
    removeItem('silver_coin');
    hop = 1.5;
    cutscene([
      [edgar, 'SHINY! Shiny shiny SHINY!'],
      () => { flags.edgarHasCoin = true; },
      [edgar, 'Fair trade. Ugly key for pretty coin. Kraa!'],
      () => { giveItem('lab_key'); },
      ['kid', 'He swapped the coin for the Lab key!'],
    ]);
  }

  defineRoom({
    id: 'battlements',
    name: 'Battlements',
    outside: true,
    floor: { x1: 24, x2: 296, y1: 106, y2: 134 },
    update: (dt) => { if (hop > 0) hop -= dt; },
    draw: (t) => {
      rect(0, 0, W, 100, '#0a0814');
      for (let i = 0; i < 40; i++) rect((i * 73) % W, (i * 37) % 70, 1, 1, i % 3 ? '#555' : '#aaa');
      rect(100, 6, 60, 60, '#5a0a0a'); rect(92, 14, 76, 44, '#5a0a0a'); rect(108, -2, 44, 76, '#5a0a0a');
      rect(104, 10, 52, 52, '#8a1a12'); rect(96, 20, 68, 32, '#8a1a12'); rect(112, 2, 36, 68, '#8a1a12');
      rect(116, 16, 10, 8, '#7a1610'); rect(134, 36, 14, 10, '#7a1610'); rect(110, 44, 6, 6, '#7a1610');
      // distant town
      rect(0, 74, W, 26, '#10101c');
      for (const [x, h] of [[10, 8], [24, 12], [40, 6], [220, 10], [236, 14], [254, 8], [270, 11]]) { rect(x, 82 - h, 12, h, '#16162a'); rect(x + 4, 84 - h, 2, 2, '#e8c860'); }
      // walkway + crenellations
      rect(0, 98, W, 38, '#4a4a56');
      for (let x = 0; x < W; x += 20) rect(x, 98, 1, 38, '#3a3a44');
      rect(0, 92, W, 8, '#5a5a66');
      for (let x = 0; x < W; x += 24) rect(x, 82, 14, 12, '#5a5a66');
      if (t && Math.floor(t / 4000) % 5 === 0) { rect(150 + ((t / 20) % 80), 30, 6, 2, '#000'); }
    },
    objects: [
      {
        id: 'tower_stairs', name: 'tower stairs',
        rect: { x: 0, y: 40, w: 24, h: 64 }, walkTo: { x: 26, y: 116 }, faceDir: 'left',
        draw: () => { rect(0, 36, 26, 68, '#3a3a44'); rect(2, 44, 20, 60, '#0a0a10'); rect(0, 36, 26, 4, '#5a5a66'); },
        actions: {
          'What is': () => say('The spiral stairs back down to the gallery.'),
          'Walk to': () => enterRoom(kid(), 'gallery', 290, 116, 'left'),
        },
      },
      {
        id: 'nest', name: 'nest',
        rect: { x: NEST.x - 14, y: NEST.y - 6, w: 28, h: 10 }, walkTo: { x: NEST.x, y: 108 }, faceDir: 'back',
        actions: {
          'What is': () => say(flags.got_lab_key ? "Edgar's nest. Now with one silver coin in pride of place." : "Edgar's nest. Spoons, buttons, bottle caps... and a big black key!"),
          'Pick up': () => speak(edgar, flags.got_lab_key ? 'MINE! All mine!' : 'KRAAA! Paws off! Trade only! Something SHINY!'),
          'Open': () => speak(edgar, 'KRAA! No rummaging!'),
        },
      },
      {
        id: 'edgar', name: 'Edgar',
        rect: { x: NEST.x - 12, y: NEST.y - 26, w: 26, h: 22 }, walkTo: { x: NEST.x, y: 108 }, faceDir: 'back',
        draw: drawEdgar,
        actions: {
          'What is': () => say('A big black raven with clever yellow eyes. He\'s sitting on a nest full of junk.'),
          'Walk to': () => speak(edgar, flags.got_lab_key ? 'Shiny! My shiny!' : 'Kraa! Edgar has a key. Edgar wants something SHINY.'),
          'Give': (item) => {
            if (item.id === 'silver_coin') return giveCoin();
            if (item.id === 'hand_mirror') return speak(edgar, 'KRAA! Another raven! Take it away!');
            speak(edgar, `A ${item.name}? Not shiny! KRAA!`);
          },
          'Pick up': () => speak(edgar, 'KRAA! *peck*'),
          'Push': () => speak(edgar, 'KRAA! *peck*'),
          'Pull': () => speak(edgar, 'KRAA! *peck*'),
          'default': () => speak(edgar, flags.got_lab_key ? 'Pretty coin. Go away now.' : 'Shiny? You got shiny?'),
        },
      },
      {
        id: 'telescope', name: 'telescope',
        rect: { x: 90, y: 66, w: 26, h: 40 }, walkTo: { x: 110, y: 114 }, faceDir: 'left', baseY: 106,
        draw: () => {
          rect(100, 80, 2, 26, '#6a5a3a'); rect(94, 104, 14, 2, '#6a5a3a');
          rect(92, 70, 22, 6, '#a88a3a'); rect(88, 68, 6, 10, '#c8a040'); rect(112, 72, 4, 3, '#2a2a2a');
        },
        actions: {
          'What is': () => say('A brass telescope pointing at the moon.'),
          'Use': () => say("I can see all of Lindenbrook! There's my house... the lights are on. Mom's going to be SO mad."),
          'Turn on': () => say("It's a telescope. It doesn't turn on."),
          'Pick up': () => say("It's bolted down."),
        },
      },
      {
        id: 'moon', name: 'Crimson Moon',
        rect: { x: 96, y: 0, w: 68, h: 70 },
        actions: {
          'What is': () => say("The Crimson Moon. It's enormous tonight. The Countess draws her power from it."),
          'Pick up': () => say("Nice try."),
        },
      },
      {
        id: 'lab_door', name: 'lab door',
        rect: { x: 270, y: 30, w: 36, h: 70 }, walkTo: { x: 282, y: 112 }, faceDir: 'right',
        draw: () => {
          rect(264, 20, 56, 82, '#3a3a44'); rect(264, 20, 56, 4, '#5a5a66');
          if (flags.labDoorOpen) { rect(270, 30, 36, 70, '#200a28'); rect(276, 40, 24, 50, '#3a1a48'); return; }
          rect(270, 30, 36, 70, '#2a1a10');
          for (let y = 38; y < 100; y += 14) rect(270, y, 36, 2, '#1a1a1a');
          rect(296, 62, 4, 6, flags.labDoorUnlocked ? '#888' : '#c8a030');
          rect(280, 50, 16, 8, '#5a1a6a'); rect(284, 52, 8, 4, '#a85ad8');
        },
        actions: {
          'What is': () => say(flags.labDoorOpen ? "The Lab. Something's bubbling in there." : 'A heavy door with a purple glow under it. A sign: "LABORATORIUM. KEEP OUT."'),
          'Read': () => say('"LABORATORIUM. KEEP OUT. THIS MEANS YOU, GRIMSBY."'),
          'Open': () => {
            if (flags.labDoorOpen) return say("It's already open.");
            if (!flags.labDoorUnlocked) return say("It's locked.");
            flags.labDoorOpen = true; say('It creaks open. Purple light spills out.');
          },
          'Close': () => {
            if (!flags.labDoorOpen) return say("It's already closed.");
            flags.labDoorOpen = false; say('Closed.');
          },
          'Unlock': (item) => {
            if (item.id !== 'lab_key') return say("That doesn't fit the lock.");
            if (flags.labDoorUnlocked) return say("It's already unlocked.");
            flags.labDoorUnlocked = true; say('*Clunk.* Unlocked!');
          },
          'UseWith': (item) => ROOMS.battlements.objects.find(o => o.id === 'lab_door').actions.Unlock(item),
          'Walk to': () => { if (flags.labDoorOpen) exitTo('lab', 40, 120, 'right')(); },
        },
      },
    ],
  });
})();
