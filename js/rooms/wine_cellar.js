'use strict';
// Wine Cellar: pitch dark until Ollie fixes the fuse box. Heavy bolted door to the Dungeon.

(() => {
  const lit = () => flags.fuseFixed && flags.cellarLightOn;
  const obj = (id) => ROOMS.wine_cellar.objects.find(o => o.id === id);

  function drawStairs(dim) {
    const c = dim ? ['#2a2018', '#1a140e'] : ['#6a4a2a', '#4a3018'];
    for (let i = 0; i < 6; i++) rect(0, 40 + i * 10, 40 - i * 4, 10, i % 2 ? c[0] : c[1]);
    rect(0, 30, 24, 10, dim ? '#3a3020' : '#8a7a5a');
  }

  function drawFuseBox(dim) {
    rect(58, 46, 18, 24, dim ? '#2a2a2e' : '#5a5a62');
    rect(60, 48, 14, 20, dim ? '#1a1a1e' : '#3a3a42');
    if (!dim || flags.fuseFixed) rect(64, 52, 6, 10, flags.fuseFixed ? '#e8e0d0' : '#2a2a2a');
    rect(82, 54, 6, 10, dim ? '#2a2a2e' : '#c8c8c0'); rect(84, flags.cellarLightOn ? 56 : 59, 2, 3, dim ? '#3a3a3e' : '#4a4a4a');
  }

  defineRoom({
    id: 'wine_cellar',
    name: 'Wine Cellar',
    floor: { x1: 24, x2: 300, y1: 104, y2: 134 },
    dark: () => !lit(),
    drawDark: () => {
      rect(0, 30, 70, 106, '#0a0806');
      drawStairs(true);
      drawFuseBox(true);
      rect(0, 100, 60, 36, '#0e0a08');
      if (flags.crawlHoleOpen) { rect(150, 92, 16, 10, '#0a0808'); rect(152, 94, 12, 6, '#2a2018'); }
      kidsIn('wine_cellar').forEach(drawKid);
    },
    draw: (t) => {
      rect(0, 0, W, 100, '#3a3028');
      for (let y = 4; y < 100; y += 10) for (let x = (y / 10 % 2) * 8; x < W; x += 16) rect(x, y, 15, 9, '#443a30');
      rect(0, 0, W, 8, '#2a2018');
      for (let x = 30; x < W; x += 60) { rect(x, 0, 6, 100, '#2a2018'); }
      rect(0, 100, W, 36, '#2a2420');
      for (let x = 0; x < W; x += 20) rect(x, 100, 1, 36, '#221c18');
      rect(150, 8, 1, 14, '#444'); rect(146, 22, 9, 6, '#e8d890');
      if (Math.floor(t / 2000) % 9 === 0) rect(146, 22, 9, 6, '#a89850');
      drawStairs(false);
      if (flags.crawlHoleOpen) { rect(150, 92, 16, 10, '#0a0808'); rect(150, 92, 16, 1, '#5a4a3a'); }
    },
    objects: [
      {
        id: 'stairs', name: 'stairs', darkVisible: true,
        rect: { x: 0, y: 30, w: 40, h: 72 }, walkTo: { x: 30, y: 116 }, faceDir: 'left',
        actions: {
          'What is': () => say(lit() ? 'Stairs up to the Great Hall.' : 'The stairs back up. The only thing I can see.'),
          'Walk to': () => enterRoom(kid(), 'great_hall', 256, 112, 'left'),
        },
      },
      {
        id: 'fuse_box', name: 'fuse box', darkVisible: true,
        rect: { x: 58, y: 46, w: 18, h: 24 }, walkTo: { x: 66, y: 108 }, faceDir: 'back',
        draw: () => drawFuseBox(false),
        actions: {
          'What is': () => say(flags.fuseFixed ? 'The fuse box. Good as new.' : 'A fuse box. The fuse is burnt to a crisp.'),
          'Open': () => say(flags.fuseFixed ? 'A shiny new fuse inside.' : 'One empty, blackened fuse slot.'),
          'Read': () => say('"CELLAR LIGHTS. 30 AMP."'),
          'Fix': () => {
            if (flags.fuseFixed) return say("It's already fixed.");
            if (!isKid('ollie')) return say("I don't know anything about electrics. Ollie would.");
            if (!hasItem('fuse')) return say('Easy fix. I just need a new fuse.');
            removeItem('fuse');
            flags.fuseFixed = true;
            say(flags.cellarLightOn ? 'Fuse in... *bzzt*... and there was light!' : 'New fuse in. Now flip the switch.');
          },
          'UseWith': (item) => {
            if (item.id !== 'fuse') return say("That doesn't go in a fuse box.");
            runVerb(obj('fuse_box'), 'Fix');
          },
          'Pick up': () => say("It's bolted to the wall."),
        },
      },
      {
        id: 'light_switch', name: 'light switch', darkVisible: true,
        rect: { x: 80, y: 52, w: 10, h: 14 }, walkTo: { x: 80, y: 108 }, faceDir: 'back',
        actions: {
          'What is': () => say('A light switch.'),
          'Turn on': () => {
            if (flags.cellarLightOn) return say(flags.fuseFixed ? "It's on." : "It's already on. Nothing happens.");
            flags.cellarLightOn = true;
            say(flags.fuseFixed ? '*Click* Let there be light!' : '*Click*. Nothing. Must be the fuse.');
          },
          'Turn off': () => {
            if (!flags.cellarLightOn) return say("It's already off.");
            flags.cellarLightOn = false; say('*Click*');
          },
          'Push': () => runVerb(obj('light_switch'), flags.cellarLightOn ? 'Turn off' : 'Turn on'),
          'Use': () => runVerb(obj('light_switch'), flags.cellarLightOn ? 'Turn off' : 'Turn on'),
        },
      },
      {
        id: 'crawl_hole', name: 'hole', darkVisible: true,
        visible: () => !!flags.crawlHoleOpen,
        rect: { x: 148, y: 90, w: 20, h: 14 }, walkTo: { x: 158, y: 110 }, faceDir: 'back',
        actions: {
          'What is': () => say('A small hole in the wall where a brick used to be. It leads to the dungeon.'),
          'Walk to': () => {
            if (!ROOMS.dungeon) return say("It's a hole. (Coming soon!)");
            cutscene([['kid', '*scrunch* *scrape*...']], () => enterRoom(kid(), 'dungeon', 70, 118, 'right'));
          },
          'Use': () => runVerb(obj('crawl_hole'), 'Walk to'),
        },
      },
      {
        id: 'barrels', name: 'barrels',
        rect: { x: 96, y: 62, w: 48, h: 42 }, walkTo: { x: 120, y: 110 }, faceDir: 'back', baseY: 104,
        draw: () => {
          [[96, 82], [120, 82], [108, 62]].forEach(([x, y]) => {
            rect(x, y, 24, 22, '#6a4422'); rect(x, y + 4, 24, 2, '#3a3a3a'); rect(x, y + 16, 24, 2, '#3a3a3a');
            rect(x + 10, y + 9, 4, 4, '#3a2412');
          });
        },
        actions: {
          'What is': () => say('Big wine barrels. "Chateau Vex, 1699". Old enough to be vinegar.'),
          'Open': () => say("I'm too young for wine. And it's vinegar anyway."),
          'Push': () => say("They're full. And heavy."),
          'Pull': () => say("They're full. And heavy."),
          'Pick up': () => say("They're full. And heavy."),
        },
      },
      {
        id: 'wine_rack', name: 'wine rack',
        rect: { x: 176, y: 30, w: 60, h: 70 }, walkTo: { x: 206, y: 110 }, faceDir: 'back',
        draw: () => {
          rect(176, 30, 60, 70, '#3a2412');
          for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) {
            const x = 180 + c * 9, y = 34 + r * 11;
            rect(x, y, 8, 10, '#22160a');
            if ((r * 7 + c * 3) % 5) rect(x + 2, y + 3, 4, 4, (r + c) % 2 ? '#4a1a2a' : '#2a3a1a');
          }
        },
        actions: {
          'What is': () => say('Hundreds of dusty bottles.'),
          'Pick up': () => say("I'm a kid. I'll pass."),
          'Read': () => say('"Chateau Vex, 1699." "Chateau Vex, 1700." "Chateau Vex, 1701." ...'),
          'Pull': () => say('No secret passage. Just bottles.'),
        },
      },
      {
        id: 'dungeon_door', name: 'heavy door',
        rect: { x: 262, y: 34, w: 34, h: 68 }, walkTo: { x: 270, y: 112 }, faceDir: 'right',
        draw: () => {
          rect(258, 30, 42, 72, '#22160e');
          if (flags.dungeonDoorOpen) { rect(262, 34, 34, 68, '#050302'); rect(262, 34, 6, 68, '#4a3018'); return; }
          rect(262, 34, 34, 68, '#4a3018');
          for (let y = 44; y < 100; y += 18) rect(262, y, 34, 3, '#2a2a2e');
          rect(292, 60, 8, 4, '#6a6a72'); rect(288, 58, 4, 8, '#6a6a72');
        },
        actions: {
          'What is': () => say(flags.dungeonDoorOpen ? 'The way to the dungeon. It smells of... smoke?' : 'A heavy iron-banded door, bolted on this side. I hear whimpering behind it.'),
          'Open': () => {
            if (flags.dungeonDoorOpen) return say("It's already open.");
            flags.dungeonDoorOpen = true;
            say('I slide the bolt... *CLANK*. The door swings open. It\'s warm in there.');
          },
          'Close': () => {
            if (!flags.dungeonDoorOpen) return say("It's already closed.");
            flags.dungeonDoorOpen = false; say('*CLANK*');
          },
          'Unlock': () => runVerb(obj('dungeon_door'), 'Open'),
          'Pull': () => runVerb(obj('dungeon_door'), 'Open'),
          'Walk to': () => { if (flags.dungeonDoorOpen) exitTo('dungeon', 270, 118, 'left')(); },
        },
      },
    ],
  });
})();
