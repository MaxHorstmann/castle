'use strict';
// Gate: the moonlit road ending at the moat. The drawbridge is up; Pip can get in through the drain.

defineItem({
  id: 'newspaper', name: 'newspaper',
  actions: {
    'What is': () => say("Today's Lindenbrook Gazette. Somebody's been doing the crossword in purple ink."),
    'Read': () => say("The crossword's half done. 7 down: 'Faithful servant, 6 letters'. Still blank."),
    'Open': () => say("Weather: 'Crimson Moon tonight. Stay indoors.' Great."),
  },
});

(() => {
  const gorm = { name: 'Gorm', color: '#b8b8a0', anchor: () => ({ x: 24, y: 36 }) };
  const gilda = { name: 'Gilda', color: '#d0b8d8', anchor: () => ({ x: 296, y: 36 }) };
  const grimsby = { color: '#e0e0e0', anchor: () => ({ x: 160, y: 14 }) };

  const BANTER = [
    [[gorm, 'Visitors, Gilda.'], [gilda, 'At this hour? Kids these days.']],
    [[gilda, "Four hundred years on this post and nobody's ever brought me a scarf."], [gorm, "You're made of granite."]],
    [[gorm, "I've got pigeon trouble again."], [gilda, 'You ARE pigeon trouble.']],
    [[gilda, "Lovely moon tonight."], [gorm, "Red as a beetroot. Something's brewing up in that tower."]],
  ];

  function hints() {
    if (!flags.drawbridgeDown) {
      return [[gilda, "That drain grate's been loose since 1650."], [gorm, 'Only something mouse-sized would fit through it, mind.']];
    }
    if (!flags.got_newspaper) {
      return [[gorm, "The postman came by. Nobody's emptied the mailbox."], [gilda, 'Grimsby always takes the paper in. Has to have his crossword.']];
    }
    return [[gilda, 'Grimsby would do ANYTHING for a crossword.'], [gorm, 'Even stop chasing children? Hmm.']];
  }

  let banterTimer = 0, banterIdx = 0, hintIdx = 0;

  function gargoyleTalk() {
    cutscene(hints());
    hintIdx++;
  }

  const gargoyleActions = (who) => ({
    'What is': () => say(who === gorm ? "A stone gargoyle. He's squinting at me." : "A stone gargoyle. She's wearing a moss bonnet."),
    'Pick up': () => cutscene([[who, 'Hands off, kid! I bite.']]),
    'Push': () => cutscene([[who, "Oi! I'm load-bearing!"]]),
    'Pull': () => cutscene([[who, "Oi! I'm load-bearing!"]]),
    'Give': (item) => cutscene([[who, `A ${item.name}? What would a statue do with that?`]]),
    'default': () => gargoyleTalk(),
  });

  function drawGargoyle(x, flip) {
    const s = flip ? -1 : 1;
    rect(x - 8, 52, 16, 8, '#6a6a60');
    rect(x - 6, 44, 12, 9, '#7a7a70');
    rect(x - 5 + s * 4, 38, 8, 8, '#7a7a70');
    rect(x - 3 + s * 6, 40, 2, 2, '#e04030');
    rect(x - 1 + s * 6, 40, 2, 2, '#e04030');
    rect(x - 2 + s * 7, 44, 5, 1, '#3a3a30');
    rect(x - 5 + s * 2, 35, 2, 4, '#5a5a50');
    rect(x + 1 + s * 2, 35, 2, 4, '#5a5a50');
    rect(x - 10 - s * 2, 42, 4, 8, '#5a5a50');
    rect(x + 6 - s * 2, 42, 4, 8, '#5a5a50');
    if (flip) rect(x - 6, 36, 10, 2, '#4a7a3a');
  }

  function drawPost(x) {
    rect(x - 9, 60, 18, 62, '#5a5a68');
    for (let y = 64; y < 122; y += 8) rect(x - 9, y, 18, 1, '#44444f');
    rect(x - 11, 58, 22, 4, '#6a6a78');
  }

  defineRoom({
    id: 'gate',
    name: 'Gate',
    outside: true,
    floor: { x1: 12, x2: 308, y1: 106, y2: 134 },
    draw: (t) => {
      rect(0, 0, W, 90, '#0c1028');
      rect(0, 50, W, 40, '#121838');
      [[12, 8], [40, 20], [70, 6], [100, 30], [214, 10], [236, 26], [262, 6], [300, 18], [120, 4], [190, 22]]
        .forEach(([x, y], i) => rect(x, y, 1, 1, (Math.floor(t / 700) + i) % 5 ? '#fff' : '#667'));
      rect(232, 4, 14, 14, '#e85048'); rect(230, 7, 18, 8, '#e85048'); rect(235, 2, 8, 18, '#e85048');
      rect(238, 7, 3, 3, '#c83830');
      // castle wall
      rect(36, 40, 248, 50, '#3a3a4a');
      for (let x = 36; x < 284; x += 12) rect(x, 34, 7, 6, '#3a3a4a');
      for (let y = 46; y < 90; y += 8) rect(36, y, 248, 1, '#30303e');
      rect(36, 40, 248, 2, '#4a4a5a');
      rect(60, 56, 6, 10, '#d8a840'); rect(254, 56, 6, 10, '#d8a840');
      // gatehouse
      rect(124, 10, 72, 80, '#424254');
      for (let x = 124; x < 196; x += 12) rect(x, 4, 7, 6, '#424254');
      for (let y = 18; y < 90; y += 8) rect(124, y, 72, 1, '#363646');
      rect(154, 18, 12, 14, flags.bellRung && t - (flags.bellTime || 0) < 4000 ? '#f0d060' : '#a87828');
      rect(159, 18, 2, 14, '#424254'); rect(154, 24, 12, 2, '#424254');
      // archway
      rect(140, 44, 40, 46, '#1a1a24');
      rect(144, 40, 32, 4, '#1a1a24');
      if (flags.drawbridgeDown) {
        rect(144, 48, 32, 42, '#2a2a20');
        rect(150, 70, 20, 20, '#4a3a28');
        rect(146, 46, 2, 44, '#555');
      } else {
        rect(142, 42, 36, 48, '#6a4422');
        for (let x = 148; x < 178; x += 6) rect(x, 42, 1, 48, '#4a2e16');
        rect(142, 56, 36, 2, '#333'); rect(142, 76, 36, 2, '#333');
        rect(138, 30, 2, 26, '#777'); rect(180, 30, 2, 26, '#777');
      }
      // moat
      rect(0, 90, W, 14, '#18284a');
      for (let i = 0; i < 12; i++) {
        const x = (i * 29 + Math.floor(t / 90)) % W;
        rect(x, 93 + (i % 3) * 4, 8, 1, '#2c4470');
      }
      rect(0, 104, W, 2, '#3a3020');
      // near bank and road
      rect(0, 106, W, 30, '#24361c');
      for (let i = 0; i < 40; i++) rect((i * 37) % W, 108 + (i * 13) % 26, 2, 1, '#30482a');
      rect(140, 106, 40, 30, '#5a4a32');
      rect(120, 120, 80, 16, '#5a4a32');
      rect(0, 124, 30, 12, '#5a4a32');
    },
    objects: [
      {
        id: 'road', name: 'road home',
        rect: { x: 0, y: 112, w: 10, h: 24 }, walkTo: { x: 14, y: 128 }, faceDir: 'left',
        actions: {
          'What is': () => say('The road back down to Lindenbrook.'),
          'Walk to': () => say("I'm not going home without Hugo."),
        },
      },
      {
        id: 'drawbridge', name: 'drawbridge',
        rect: () => (flags.drawbridgeDown ? { x: 140, y: 40, w: 40, h: 66 } : { x: 140, y: 40, w: 40, h: 50 }),
        walkTo: { x: 160, y: 108 }, faceDir: 'back',
        draw: () => {
          if (!flags.drawbridgeDown) return;
          rect(142, 88, 36, 18, '#6a4422');
          for (let y = 90; y < 106; y += 4) rect(142, y, 36, 1, '#4a2e16');
          rect(140, 50, 1, 40, '#777'); rect(179, 50, 1, 40, '#777');
        },
        actions: {
          'What is': () => say(flags.drawbridgeDown ? 'The drawbridge is down. The way in!' : "The drawbridge. It's up."),
          'Walk to': () => {
            if (flags.drawbridgeDown) return exitTo('courtyard', 160, 128, 'back')();
            say("I can't swim that far. Not in these shoes.");
          },
          'Push': () => say(flags.drawbridgeDown ? "It's down already." : "It's ten tons of oak, and it's on the other side."),
          'Pull': () => say(flags.drawbridgeDown ? "It's down already." : "It's ten tons of oak, and it's on the other side."),
          'Open': () => say(flags.drawbridgeDown ? "It's open already." : 'There must be a winch somewhere on the inside.'),
          'Close': () => say("Let's not lock ourselves out."),
        },
      },
      {
        id: 'moat', name: 'moat',
        rect: { x: 0, y: 90, w: 140, h: 14 }, walkTo: { x: 100, y: 108 }, faceDir: 'back',
        actions: {
          'What is': () => say('Black water. Something just blinked at me.'),
          'Walk to': () => say("I'm not swimming in THAT."),
          'Use': () => say("I'm not swimming in THAT."),
          'Pick up': () => say("I'm not putting my hand in there."),
        },
      },
      {
        id: 'moat2', name: 'moat',
        rect: { x: 180, y: 90, w: 140, h: 14 }, walkTo: { x: 200, y: 108 }, faceDir: 'back',
        actions: {
          'What is': () => say('Black water. Something just blinked at me.'),
          'Walk to': () => say("I'm not swimming in THAT."),
          'Pick up': () => say("I'm not putting my hand in there."),
        },
      },
      {
        id: 'drain', name: 'drain grate',
        rect: { x: 74, y: 100, w: 18, h: 8 }, walkTo: { x: 83, y: 113 }, faceDir: 'back',
        draw: () => {
          rect(74, 101, 18, 6, '#222');
          for (let x = 76; x < 92; x += 3) rect(x, 101, 1, 6, '#888');
          rect(74, 101, 18, 1, '#888'); rect(74, 106, 18, 1, '#888');
          if (flags.drainOpen) { rect(74, 101, 18, 6, '#08080c'); rect(92, 104, 10, 3, '#888'); }
        },
        actions: {
          'What is': () => say(flags.drainOpen
            ? 'A drain tunnel under the moat. It leads into the castle.'
            : 'A rusty grate over a drain. It runs under the moat into the castle.'),
          'Open': () => {
            if (flags.drainOpen) return say("It's already open.");
            flags.drainOpen = true;
            say('The grate is so rusty it just lifts out.');
          },
          'Pull': () => runVerb(drain, 'Open'),
          'Close': () => { if (!flags.drainOpen) return say("It's already closed."); flags.drainOpen = false; say('Clank.'); },
          'Walk to': () => {
            if (!flags.drainOpen) return;
            if (!isKid('pip')) return say("I'd never fit in there. Pip might.");
            if (!ROOMS.courtyard) return say("It's a long, dark crawl. I'll try later. (Coming soon!)");
            cutscene([['kid', 'Here goes nothing!'], { wait: 500 }], () => enterRoom(kid(), 'courtyard', 60, 124, 'right'));
          },
          'Use': () => runVerb(drain, 'Walk to'),
        },
      },
      {
        id: 'bell', name: 'bell pull',
        rect: { x: 206, y: 72, w: 14, h: 34 }, walkTo: { x: 213, y: 112 }, faceDir: 'back', baseY: 107,
        draw: (t) => {
          rect(206, 72, 2, 34, '#5a3a1a'); rect(218, 72, 2, 34, '#5a3a1a'); rect(204, 70, 18, 3, '#6a4422');
          const swing = flags.bellRung && t - (flags.bellTime || 0) < 1500 ? Math.round(Math.sin(t / 60) * 2) : 0;
          rect(209 + swing, 73, 8, 6, '#c8a030'); rect(212 + swing, 79, 2, 2, '#8a6a20');
          rect(213, 81, 1, 18, '#c8b890'); rect(212, 99, 3, 4, '#a01818');
        },
        actions: {
          'What is': () => say('A bell pull, with a little sign: "Ring for service".'),
          'Read': () => say('"Ring for service". So polite.'),
          'Pull': () => {
            flags.bellRung = true;
            flags.bellTime = performance.now();
            cutscene([
              ['kid', '*CLANG CLANG*'],
              { wait: 600 },
              [grimsby, "WE'RE CLOSED! Come back in a hundred years!"],
              [gorm, 'Charming as ever, our Grimsby.'],
            ]);
          },
          'Use': () => runVerb(bell, 'Pull'),
          'Push': () => say("It's a PULL. It says so."),
          'Pick up': () => say("It's attached."),
        },
      },
      {
        id: 'mailbox', name: 'mailbox',
        rect: { x: 40, y: 88, w: 16, h: 26 }, walkTo: { x: 52, y: 118 }, faceDir: 'back', baseY: 116,
        draw: () => {
          rect(46, 100, 4, 16, '#4a3018');
          rect(40, 88, 16, 12, '#2a4a8a'); rect(40, 88, 16, 2, '#3a5aa8');
          rect(55, 90, 1, 6, '#c03030'); rect(55, 90, 4, 2, flags.flagUp ? '#c03030' : '#2a4a8a');
          if (flags.mailboxOpen) {
            rect(40, 89, 2, 10, '#111');
            rect(36, 89, 4, 11, '#3a5aa8');
            if (!flags.got_newspaper) rect(42, 93, 10, 4, '#e8e0c8');
          }
        },
        actions: {
          'What is': () => say('A mailbox. It says "VEX".'),
          'Read': () => say('"VEX. No junk mail. No bills. No small children."'),
          'Open': () => {
            if (flags.mailboxOpen) return say("It's already open.");
            flags.mailboxOpen = true;
            say(flags.got_newspaper ? "It's empty." : "There's a newspaper inside!");
          },
          'Close': () => {
            if (!flags.mailboxOpen) return say("It's already closed.");
            flags.mailboxOpen = false;
            say('Clunk.');
          },
          'Pull': () => { flags.flagUp = !flags.flagUp; say(flags.flagUp ? 'I raise the little flag.' : 'I lower the little flag.'); },
          'Push': () => say('It wobbles. Somebody backed a carriage into it.'),
          'Pick up': () => say("It's cemented in."),
        },
      },
      {
        id: 'newspaper_obj', name: 'newspaper',
        visible: () => flags.mailboxOpen && !flags.got_newspaper,
        rect: { x: 41, y: 91, w: 12, h: 7 }, walkTo: { x: 52, y: 118 }, faceDir: 'back',
        actions: {
          'What is': () => say('A rolled-up newspaper.'),
          'Pick up': () => { giveItem('newspaper'); say("The Lindenbrook Gazette. Might come in handy."); },
          'Read': () => say("I'd better take it out first."),
        },
      },
      {
        id: 'sign', name: 'sign',
        rect: { x: 248, y: 86, w: 32, h: 30 }, walkTo: { x: 262, y: 120 }, faceDir: 'back', baseY: 118,
        draw: () => {
          rect(262, 98, 4, 20, '#4a3018');
          rect(248, 86, 32, 16, '#7a5a30'); rect(249, 87, 30, 14, '#8a6a3a');
          rect(252, 90, 22, 1, '#2a1a0a'); rect(252, 93, 18, 1, '#2a1a0a'); rect(252, 96, 24, 1, '#2a1a0a');
        },
        actions: {
          'What is': () => say('A sign. Somebody really means it.'),
          'Read': () => say('"Castle Grimhold. NO visitors. NO salesmen. NO children. -- The Management"'),
          'Pick up': () => say("It's stuck in the ground."),
          'Push': () => say("It's stuck in the ground."),
          'Pull': () => say("It's stuck in the ground."),
        },
      },
      {
        id: 'post_left', name: 'gatepost',
        rect: { x: 15, y: 60, w: 18, h: 62 }, walkTo: { x: 40, y: 122 }, faceDir: 'left', baseY: 122,
        draw: () => drawPost(24),
        actions: { 'What is': () => say('A stone gatepost.') },
      },
      {
        id: 'post_right', name: 'gatepost',
        rect: { x: 287, y: 60, w: 18, h: 62 }, walkTo: { x: 280, y: 122 }, faceDir: 'right', baseY: 122,
        draw: () => drawPost(296),
        actions: { 'What is': () => say('A stone gatepost.') },
      },
      {
        id: 'gorm', name: 'Gorm',
        rect: { x: 12, y: 34, w: 24, h: 26 }, walkTo: { x: 40, y: 122 }, faceDir: 'left', baseY: 123,
        draw: () => drawGargoyle(24, false),
        actions: gargoyleActions(gorm),
      },
      {
        id: 'gilda', name: 'Gilda',
        rect: { x: 284, y: 34, w: 24, h: 26 }, walkTo: { x: 280, y: 122 }, faceDir: 'right', baseY: 123,
        draw: () => drawGargoyle(296, true),
        actions: gargoyleActions(gilda),
      },
    ],
    update: (dt) => {
      if (state.screen !== 'play' || kid().room !== 'gate' || state.cutscene || speaking() || state.pending) { banterTimer = 0; return; }
      banterTimer += dt;
      if (banterTimer > 25) {
        banterTimer = 0;
        cutscene(BANTER[banterIdx++ % BANTER.length]);
      }
    },
  });

  const room = ROOMS.gate;
  const drain = room.objects.find(o => o.id === 'drain');
  const bell = room.objects.find(o => o.id === 'bell');
})();
