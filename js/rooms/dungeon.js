'use strict';
// Dungeon: where Grimsby throws caught kids. Ember the baby dragon has a toothache; pull it and she lights the lantern.

defineItem({
  id: 'lit_lantern', name: 'lit lantern',
  actions: {
    'What is': () => say('The lantern, burning with dragon fire. It\'s warm, and it never flickers.'),
    'Turn off': () => say("Dragon fire doesn't go out. That's the whole point."),
    'Turn on': () => say("It's already burning."),
    'Use': (target) => say(target.isItem ? "Let's not set my stuff on fire." : "I'd better save the fire for something important."),
  },
});

(() => {
  const EMBER = { x: 176, y: 116 };
  const obj = (id) => ROOMS.dungeon.objects.find(o => o.id === id);
  const ember = { color: '#f89848', anchor: () => ({ x: EMBER.x, y: EMBER.y - 40 }) };
  let flame = 0;

  function drawEmber(t) {
    const { x, y } = EMBER;
    const happy = !!flags.emberToothOut;
    const bob = happy ? Math.round(Math.sin(t / 250)) : 0;
    const body = '#c84a2a', belly = '#e8a860', dark = '#8a2a1a';
    rect(x + 14, y - 8, 10, 4, body); rect(x + 22, y - 12, 4, 6, body); rect(x + 24, y - 14, 4, 3, dark);
    rect(x - 10, y - 18 + bob, 26, 14, body); rect(x - 6, y - 10 + bob, 18, 6, belly);
    rect(x - 8, y - 4, 4, 4, dark); rect(x + 10, y - 4, 4, 4, dark);
    rect(x, y - 26 + bob, 12, 8, dark); rect(x + 2, y - 30 + bob, 4, 4, dark);
    rect(x - 14, y - 26 + bob, 8, 12, body);
    rect(x - 24, y - 32 + bob, 16, 10, body);
    rect(x - 28, y - 28 + bob, 6, 6, body);
    rect(x - 20, y - 30 + bob, 2, 2, happy ? '#222' : '#fff'); if (!happy) rect(x - 20, y - 29 + bob, 2, 1, '#222');
    rect(x - 18, y - 35 + bob, 2, 3, belly); rect(x - 12, y - 35 + bob, 2, 3, belly);
    if (!happy) { rect(x - 22, y - 26, 8, 5, '#e86a5a'); rect(x - 26, y - 22, 2, 2, '#88c8f8'); }
    else rect(x - 27, y - 24 + bob, 4, 1, '#222');
    for (let i = 0; i < 6; i++) rect(x - 4 + i * 5, y - 1, 3, 2, '#6a6a72');
    rect(x + 26, y - 4, 4, 6, '#4a4a52');
    if (flame > t) {
      const f = Math.floor(t / 60) % 3;
      rect(x - 44 - f * 2, y - 28 + bob, 16 + f * 2, 4, '#f8c030'); rect(x - 40, y - 30 + bob, 10, 8, '#e86018');
    }
  }

  function pullTooth() {
    if (flags.emberToothOut) return speak(ember, '*happy chirp*');
    if (!isKid('ollie')) return say("I'm not putting my hand in a dragon's mouth. Ollie fixes things.");
    if (!hasItem('pliers')) return say('That tooth has to come out. I need pliers.');
    cutscene([
      ['kid', 'Easy, girl... open wide... this will only hurt for a second...'],
      { wait: 400 },
      ['kid', '*YANK!*'],
      () => { flags.emberToothOut = true; },
      [ember, 'RAWWR!... ...chirp?'],
      ['kid', 'Got it! One rotten dragon tooth. She looks MUCH happier.'],
      [ember, '*purrs like a small furnace*'],
    ]);
  }

  function lightLantern() {
    if (!flags.emberToothOut) return cutscene([[ember, '*sad whimper*'], ['kid', "She can't breathe fire with that toothache."]]);
    cutscene([
      ['kid', 'Ember, could you...?'],
      () => { flame = performance.now() + 900; },
      [ember, 'FWOOOSH!'],
      () => replaceItem('lantern', 'lit_lantern'),
      ['kid', 'The lantern is lit with dragon fire! It will never go out.'],
    ]);
  }

  defineRoom({
    id: 'dungeon',
    name: 'Dungeon',
    floor: { x1: 24, x2: 296, y1: 106, y2: 134 },
    onCaught: () => say(flags.crawlHoleOpen ? 'The dungeon again. At least I know the way out.' : 'Ow! The dungeon. That brick in the wall looks loose...'),
    draw: (t) => {
      rect(0, 0, W, 102, '#2e2a2e');
      for (let y = 2; y < 102; y += 10) for (let x = (y / 10 % 2) * 10; x < W; x += 20) rect(x, y, 19, 9, '#363036');
      rect(0, 102, W, 34, '#242024');
      for (let x = 0; x < W; x += 24) rect(x, 102, 1, 34, '#1c181c');
      rect(4, 20, 100, 4, '#4a4a52');
      for (let x = 8; x < 104; x += 10) rect(x, 24, 3, 78, '#4a4a52');
      const f = Math.floor(t / 120) % 3;
      rect(240, 40, 3, 12, '#5a3418'); rect(238, 33 - f, 7, 7 + f, '#e86018'); rect(240, 35 - f, 3, 4, '#f8c030');
      rect(120, 120, 34, 6, '#a88a3a'); for (let x = 122; x < 152; x += 4) rect(x, 118 + (x % 3), 1, 3, '#c8a84a');
    },
    objects: [
      {
        id: 'cellar_door', name: 'heavy door',
        rect: { x: 266, y: 34, w: 34, h: 68 }, walkTo: { x: 276, y: 114 }, faceDir: 'right',
        draw: () => {
          rect(262, 30, 42, 72, '#1a1410');
          if (flags.dungeonDoorOpen) { rect(266, 34, 34, 68, '#050302'); rect(266, 34, 6, 68, '#4a3018'); return; }
          rect(266, 34, 34, 68, '#4a3018');
          for (let y = 44; y < 100; y += 18) rect(266, y, 34, 3, '#2a2a2e');
        },
        actions: {
          'What is': () => say(flags.dungeonDoorOpen ? 'The way out to the wine cellar.' : 'A heavy door. No handle on this side.'),
          'Open': () => say(flags.dungeonDoorOpen ? "It's open." : "It's bolted from the other side."),
          'Push': () => say(flags.dungeonDoorOpen ? "It's open." : "It's bolted from the other side. It won't budge."),
          'Pull': () => say(flags.dungeonDoorOpen ? "It's open." : 'No handle to pull.'),
          'Unlock': () => say("There's no keyhole. Just a bolt on the far side."),
          'Walk to': () => { if (flags.dungeonDoorOpen) enterRoom(kid(), 'wine_cellar', 266, 114, 'left'); },
        },
      },
      {
        id: 'cell', name: 'cell',
        rect: { x: 4, y: 20, w: 100, h: 50 }, walkTo: { x: 60, y: 116 }, faceDir: 'back',
        actions: {
          'What is': () => say('The cell. The bars are rusty, but the walls are thick.'),
          'Pull': () => say('The bars are solid. The walls, though...'),
          'Push': () => say('The bars are solid. The walls, though...'),
          'Open': () => say("The bars don't open. Whoever built this was serious."),
        },
      },
      {
        id: 'brick', name: 'loose brick',
        rect: { x: 40, y: 84, w: 18, h: 14 }, walkTo: { x: 50, y: 112 }, faceDir: 'back', baseY: 100,
        draw: () => {
          if (flags.crawlHoleOpen) { rect(40, 84, 18, 16, '#0a0808'); rect(40, 84, 18, 1, '#4a4448'); return; }
          rect(40, 86, 18, 9, '#403a40'); rect(40, 86, 18, 1, '#504a50'); rect(56, 88, 2, 5, '#1a161a');
        },
        actions: {
          'What is': () => say(flags.crawlHoleOpen ? 'A small hole through to the wine cellar.' : 'One brick sticks out a little. It wiggles.'),
          'Push': () => {
            if (flags.crawlHoleOpen) return say("It's already gone.");
            flags.crawlHoleOpen = true;
            say('*Grind... thump.* The brick falls through! There\'s a hole into the wine cellar.');
          },
          'Pull': () => say(flags.crawlHoleOpen ? "It's already gone." : "I can't get a grip. Maybe push it?"),
          'Pick up': () => say(flags.crawlHoleOpen ? 'It fell on the other side.' : "It's stuck. Maybe push it?"),
          'Walk to': () => {
            if (!flags.crawlHoleOpen) return;
            cutscene([['kid', '*scrunch* *scrape*...']], () => enterRoom(kid(), 'wine_cellar', 158, 110, 'front'));
          },
          'Use': () => runVerb(obj('brick'), flags.crawlHoleOpen ? 'Walk to' : 'Push'),
        },
      },
      {
        id: 'shackles', name: 'shackles',
        rect: { x: 130, y: 40, w: 28, h: 24 }, walkTo: { x: 144, y: 112 }, faceDir: 'back',
        draw: () => {
          rect(134, 40, 2, 16, '#5a5a62'); rect(152, 40, 2, 16, '#5a5a62');
          rect(131, 56, 8, 5, '#5a5a62'); rect(149, 56, 8, 5, '#5a5a62');
          rect(133, 57, 4, 3, '#2e2a2e'); rect(151, 57, 4, 3, '#2e2a2e');
        },
        actions: {
          'What is': () => say("Rusty old shackles. Let's not."),
          'Pick up': () => say("They're bolted to the wall. Good."),
          'Use': () => say('No thank you.'),
        },
      },
      {
        id: 'straw', name: 'straw',
        rect: { x: 118, y: 116, w: 26, h: 12 }, walkTo: { x: 130, y: 130 }, faceDir: 'back',
        actions: {
          'What is': () => say("A pile of straw. It's what passes for a bed down here."),
          'Pick up': () => say("I'm not collecting straw. Something lives in it."),
          'Push': () => say('Nothing under it but more straw. And a beetle.'),
        },
      },
      {
        id: 'ember', name: 'Ember',
        rect: { x: EMBER.x - 30, y: EMBER.y - 38, w: 58, h: 38 }, walkTo: { x: EMBER.x - 44, y: 120 }, faceDir: 'right', baseY: EMBER.y,
        draw: drawEmber,
        actions: {
          'What is': () => say(flags.emberToothOut
            ? 'Ember the baby dragon. Happy, warm, and still chained up.'
            : 'A baby dragon, chained up! Her cheek is all swollen. Poor thing.'),
          'Read': () => say('Her collar says "EMBER". On the back: "Property of M. Vex".'),
          'Fix': pullTooth,
          'Give': (item) => {
            if (item.id === 'lantern') return lightLantern();
            if (item.id === 'pliers') return pullTooth();
            speak(ember, flags.emberToothOut ? '*sniff*... *chirp*' : '*whimper*');
          },
          'UseWith': (item) => {
            if (item.id === 'pliers') return pullTooth();
            if (item.id === 'lantern') return lightLantern();
            if (item.id === 'lit_lantern') return say("It's already lit.");
            speak(ember, flags.emberToothOut ? '*curious chirp*' : '*whimper*');
          },
          'Pick up': () => say("She's chained to the wall. And she's a dragon."),
          'Push': () => speak(ember, flags.emberToothOut ? '*playful snort*' : 'GRRR... *whimper*'),
          'Pull': () => say("The chain is solid iron. I can't free her."),
          'Unlock': () => say("The chain's padlock has no keyhole. Magic, probably."),
          'Open': () => say(flags.emberToothOut ? 'She opens her mouth. No more rotten tooth.' : "She won't open her mouth. It hurts too much."),
          'default': () => speak(ember, flags.emberToothOut ? '*happy chirp*' : '*whimper*'),
        },
      },
    ],
  });
})();
