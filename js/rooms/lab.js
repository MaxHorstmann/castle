'use strict';
// Lab (finale): the Countess brews under the moonbeam. Bounce the moonlight onto her with the hand mirror,
// then melt Hugo's ice cage with the dragon-fire lantern.

(() => {
  const COUNTESS = { x: 214, y: 116 };
  const CAULDRON = { x: 170, y: 116 };
  const CAGE = { x: 272, y: 118 };
  const ZAP_AT = 10, WARN_AT = 5;
  const c = { timer: 0, warned: false };
  let flash = 0, melt = 0;

  const COUNTESS_LOOK = {
    height: 38, width: 10, hair: '#111', skin: '#f0e8e8', shirt: '#1a1a1a', sleeves: '#1a1a1a',
    dress: '#1a1a1a', shoes: '#000', hairStyle: 'long', collar: '#a01818',
    decorate: (x, top, facing) => {
      rect(x - 6, top - 3, 12, 4, '#111'); rect(x - 1, top - 6, 2, 3, '#a01818');
      if (facing !== 'back') { rect(x - 3, top + 4, 2, 1, '#a01818'); rect(x + 1, top + 4, 2, 1, '#a01818'); }
    },
  };
  const OLD_LOOK = {
    height: 28, width: 10, hair: '#d8d8d8', skin: '#e8d0c0', shirt: '#6a6a7a', sleeves: '#6a6a7a',
    dress: '#6a6a7a', shoes: '#3a2a1a', hairStyle: 'bald',
    decorate: (x, top) => { rect(x - 3, top - 3, 6, 4, '#d8d8d8'); rect(x - 4, top + 4, 8, 1, '#c8b8a8'); },
  };
  const HUGO_LOOK = { height: 26, hair: '#6a4a2a', skin: '#f0c8a0', shirt: '#8a3ab8', pants: '#303030', shoes: '#202020', hairStyle: 'curly' };

  const countess = { color: '#e85a7a', anchor: () => ({ x: COUNTESS.x, y: COUNTESS.y - (flags.countessDefeated ? 34 : 46) }) };
  const hugo = { color: '#d8a8f8', anchor: () => ({ x: CAGE.x, y: CAGE.y - 36 }) };
  const obj = (id) => ROOMS.lab.objects.find(o => o.id === id);
  const kidHere = () => state.screen === 'play' && kid().room === 'lab';

  function reflectMoon() {
    if (flags.countessDefeated) return say('The moonbeam is just a moonbeam now.');
    cutscene([
      ['kid', 'Hey, Countess! Smile!'],
      () => { flash = performance.now() + 2500; },
      [countess, 'What-- NO! The moonlight! My FACE! Take it AWAY!'],
      [countess, 'AAAAAAAAAAaaaaaaaaahhhh...'],
      () => { flags.countessDefeated = true; },
      { wait: 600 },
      [countess, '...oh. Oh dear. Is that really what I look like?'],
      [countess, "Three hundred years of moon magic, and I'm just a little old lady. How embarrassing."],
      [countess, "Fine. Take the boy. I'm going to make myself a nice cup of cocoa."],
      ['kid', 'Hugo! Hang on, we\'ll get you out of there!'],
    ]);
  }

  function freeHugo() {
    if (!flags.countessDefeated) return say("Not with the Countess watching! She'd zap me before the ice melted.");
    cutscene([
      ['kid', 'Dragon fire. Let\'s see what it does to magic ice...'],
      () => { melt = performance.now(); },
      { wait: 1800 },
      () => { flags.hugoFree = true; },
      [hugo, 'Brrrrrr! F-f-finally! What took you so long?'],
      ['kid', 'Oh, you know. Ghosts. A raven. A dragon with a toothache.'],
      [hugo, 'A DRAGON? Aw, I missed everything!'],
      [countess, "Do come back and visit, children. Grimsby makes excellent scones."],
      ['kid', "Let's go home, Hugo. Mom's going to be SO mad."],
      { wait: 600 },
      () => endGame(),
    ]);
  }

  function drawCountess(t) {
    if (flags.countessDefeated) return drawPerson(COUNTESS.x, COUNTESS.y, 'left', false, 0, OLD_LOOK);
    drawPerson(COUNTESS.x, COUNTESS.y, 'left', false, 0, COUNTESS_LOOK);
    const top = COUNTESS.y - COUNTESS_LOOK.height;
    const charge = kidHere() ? Math.min(1, c.timer / ZAP_AT) : 0;
    rect(COUNTESS.x - 12, top + 14, 7, 1, '#3a2a1a');
    if (charge > 0) {
      const r = 1 + Math.round(charge * 3), on = Math.floor(t / (200 - charge * 150)) % 2;
      rect(COUNTESS.x - 13 - r, top + 14 - r, r * 2, r * 2, on ? '#f86af8' : '#a83ad8');
    }
    if (flash > t) {
      ctx.fillStyle = 'rgba(248,120,120,0.45)';
      ctx.beginPath(); ctx.moveTo(kid().x + 4, kid().y - 22); ctx.lineTo(COUNTESS.x - 4, top + 2); ctx.lineTo(COUNTESS.x - 4, top + 14); ctx.lineTo(kid().x + 4, kid().y - 18); ctx.fill();
      rect(COUNTESS.x - 8, top - 4, 16, COUNTESS_LOOK.height + 4, `rgba(248,120,120,${0.3 + 0.3 * Math.sin(t / 50)})`);
    }
  }

  function drawCage(t) {
    const { x, y } = CAGE;
    const m = melt ? Math.min(1, (t - melt) / 1800) : 0;
    if (!flags.hugoFree) drawPerson(x, y - 2, 'front', false, 0, HUGO_LOOK);
    else drawPerson(x - 20, y, 'left', false, 0, HUGO_LOOK);
    if (flags.hugoFree) { rect(x - 16, y - 2, 32, 3, 'rgba(160,220,255,0.5)'); return; }
    const h = Math.round(44 * (1 - m));
    rect(x - 16, y - h, 32, h, 'rgba(160,220,255,0.35)');
    for (let i = 0; i < 5; i++) rect(x - 15 + i * 7, y - h, 3, h, 'rgba(200,240,255,0.55)');
    rect(x - 18, y - h - 3, 36, 4, 'rgba(220,250,255,0.7)');
    rect(x - 18, y - 2, 36, 3, 'rgba(220,250,255,0.7)');
    if (m > 0) for (let i = 0; i < 6; i++) rect(x - 14 + i * 6, y - h - 2 - ((t / 40 + i * 7) % 12), 2, 2, '#f8c030');
  }

  defineRoom({
    id: 'lab',
    name: 'Lab',
    floor: { x1: 24, x2: 300, y1: 106, y2: 134 },
    onEnter: () => {
      c.timer = 0; c.warned = false;
      if (!flags.countessDefeated) cutscene([[countess, 'WHO DARES enter my laboratory?!']]);
    },
    update: (dt) => {
      if (flags.countessDefeated || !kidHere() || state.cutscene) return;
      c.timer += dt;
      if (!c.warned && c.timer > WARN_AT) { c.warned = true; speak(countess, 'Mmm. Another little snack for my spell. Hold still, darling...'); }
      if (c.timer > ZAP_AT) { c.timer = 0; c.warned = false; catchKid(kid(), countess, '*ZAP!* Grimsby! Another one for the dungeon!'); }
    },
    draw: (t) => {
      rect(0, 0, W, 100, '#1e1428');
      for (let x = 0; x < W; x += 20) for (let y = 0; y < 100; y += 10) rect(x + (y % 20 ? 10 : 0), y, 1, 10, '#281a34');
      rect(0, 100, W, 36, '#2a2030'); for (let x = 0; x < W; x += 16) rect(x, 100, 1, 36, '#20182a');
      // skylight
      rect(104, 0, 36, 10, '#0a0a1a'); rect(104, 0, 36, 1, '#5a4a6a'); rect(121, 0, 2, 10, '#3a2a4a'); rect(124, 2, 10, 6, '#8a1a12');
      // moonbeam (or reflected beam)
      ctx.fillStyle = flash > t ? 'rgba(248,120,120,0.35)' : 'rgba(248,140,140,0.16)';
      ctx.beginPath(); ctx.moveTo(106, 10); ctx.lineTo(138, 10); ctx.lineTo(CAULDRON.x + 14, 96); ctx.lineTo(CAULDRON.x - 14, 96); ctx.fill();
      // shelves
      for (const sy of [30, 56]) {
        rect(10, sy, 70, 3, '#5a3a22');
        for (let i = 0; i < 8; i++) rect(14 + i * 8, sy - 8 - (i % 3) * 2, 5, 8 + (i % 3) * 2, ['#3ad86a', '#d83a8a', '#3a8ad8', '#d8c83a'][i % 4]);
      }
      // workbench with flasks
      rect(12, 82, 64, 4, '#5a3a22'); rect(14, 86, 4, 18, '#4a2e18'); rect(70, 86, 4, 18, '#4a2e18');
      for (let i = 0; i < 3; i++) {
        const fx = 22 + i * 18, bub = Math.floor(t / 150 + i * 3) % 6;
        rect(fx, 72, 8, 10, ['#5af89a', '#f85ab8', '#5ab8f8'][i]); rect(fx + 3, 66, 2, 6, '#aaa');
        rect(fx + 3, 64 - bub, 2, 2, ['#5af89a', '#f85ab8', '#5ab8f8'][i]);
      }
    },
    objects: [
      {
        id: 'lab_exit', name: 'door',
        rect: { x: 0, y: 30, w: 10, h: 72 }, walkTo: { x: 26, y: 116 }, faceDir: 'left',
        draw: () => { rect(0, 28, 10, 74, '#200a28'); rect(0, 28, 10, 2, '#5a4a6a'); },
        actions: {
          'What is': () => say('The door back out to the battlements.'),
          'Walk to': () => enterRoom(kid(), 'battlements', 278, 112, 'left'),
        },
      },
      {
        id: 'cauldron', name: 'cauldron',
        rect: { x: CAULDRON.x - 18, y: CAULDRON.y - 26, w: 36, h: 26 }, walkTo: { x: CAULDRON.x - 28, y: 118 }, faceDir: 'right', baseY: CAULDRON.y - 1,
        draw: (t) => {
          const { x, y } = CAULDRON;
          rect(x - 16, y - 20, 32, 18, '#1a1a1a'); rect(x - 18, y - 22, 36, 4, '#2a2a2a');
          rect(x - 14, y - 22, 28, 2, flags.countessDefeated ? '#5a4a3a' : '#8af85a');
          if (!flags.countessDefeated) for (let i = 0; i < 4; i++) rect(x - 10 + i * 6, y - 26 - ((t / 90 + i * 5) % 10), 3, 3, '#8af85a');
          rect(x - 12, y - 2, 4, 2, '#1a1a1a'); rect(x + 8, y - 2, 4, 2, '#1a1a1a');
          rect(x - 8, y, 16, 1, Math.floor(t / 120) % 2 ? '#f86018' : '#f8c030');
        },
        actions: {
          'What is': () => say(flags.countessDefeated ? 'Cold soup now. Smells like old socks.' : "A bubbling cauldron, glowing green in the moonbeam. Something called 'Essence of Youth'."),
          'Pick up': () => say('Way too heavy. And hot.'),
          'Use': () => say("I'm not drinking that."),
          'Push': () => say(flags.countessDefeated ? 'It sloshes. Gross.' : "It's way too heavy to tip over."),
          'Turn off': () => say('There\'s no knob. It runs on moonlight.'),
        },
      },
      {
        id: 'moonbeam', name: 'moonbeam',
        rect: { x: 116, y: 12, w: 34, h: 70 }, walkTo: { x: 136, y: 112 }, faceDir: 'back',
        actions: {
          'What is': () => say(flags.countessDefeated ? 'Just moonlight.' : 'A beam of red moonlight from the skylight, right into the cauldron. That\'s where her power comes from!'),
          'Pick up': () => say("I can't pick up light."),
          'Push': () => say('My hand turns red in it. It feels... tingly.'),
          'Turn off': () => say("I can't turn off the moon."),
          'UseWith': (item) => {
            if (item.id === 'hand_mirror') return reflectMoon();
            say("That won't do anything to the moonlight.");
          },
        },
      },
      {
        id: 'countess', name: () => (flags.countessDefeated ? 'old lady' : 'Countess'),
        rect: () => ({ x: COUNTESS.x - 7, y: COUNTESS.y - (flags.countessDefeated ? 28 : 40), w: 14, h: flags.countessDefeated ? 28 : 40 }),
        walkTo: { x: COUNTESS.x + 18, y: 118 }, faceDir: 'left', baseY: COUNTESS.y,
        draw: drawCountess,
        actions: {
          'What is': () => say(flags.countessDefeated ? 'A tiny old lady in a grey dress. She seems relieved, actually.' : 'Countess Morwen Vex. She looks about thirty. She is about three hundred.'),
          'Give': (item) => {
            if (flags.countessDefeated) return speak(countess, "That's sweet, dear. Keep it.");
            if (item.id === 'hand_mirror') return speak(countess, "*She squeezes her eyes shut* Ha! You'll need more light than THAT, child!");
            speak(countess, 'Bribes? How adorable.');
          },
          'UseWith': (item) => ROOMS.lab.objects.find(o => o.id === 'countess').actions.Give(item),
          'Push': () => say(flags.countessDefeated ? "That would be mean." : "I'm not touching her!"),
          'Pull': () => say(flags.countessDefeated ? "That would be mean." : "I'm not touching her!"),
          'Walk to': () => speak(countess, flags.countessDefeated ? 'Run along, dear. Take your friend.' : 'Come closer, little one. Closer...'),
          'default': () => speak(countess, flags.countessDefeated ? 'Cocoa, I think. With marshmallows.' : 'Silence! I am WORKING.'),
        },
      },
      {
        id: 'ice_cage', name: () => (flags.hugoFree ? 'puddle' : 'ice cage'),
        rect: { x: CAGE.x - 18, y: CAGE.y - 48, w: 36, h: 50 }, walkTo: { x: CAGE.x - 28, y: 120 }, faceDir: 'right', baseY: CAGE.y,
        draw: drawCage,
        actions: {
          'What is': () => say(flags.hugoFree ? 'A puddle. It used to be a magic ice cage.' : "Hugo's trapped in a block of magic ice! He's shivering."),
          'Open': () => say("There's no door. It's solid ice."),
          'Push': () => say("It won't budge. It's freezing!"),
          'Pull': () => say("It won't budge. It's freezing!"),
          'Pick up': () => say("It's freezing, and it weighs a ton."),
          'Fix': () => say(isKid('ollie') ? 'This needs heat, not tools. Real heat.' : "I don't know how to fix magic."),
          'Walk to': () => speak(hugo, flags.hugoFree ? "Let's GO already!" : 'G-g-guys! Get me out of here!'),
          'UseWith': (item) => {
            if (item.id === 'lit_lantern') return freeHugo();
            if (item.id === 'lantern') return say("It's not lit. It needs a REAL flame. Dragon fire, the diary said.");
            say("That won't melt magic ice.");
          },
        },
      },
    ],
  });
})();
