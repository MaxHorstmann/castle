'use strict';
// Castle engine: rooms, kids, verbs, inventory, speech, cutscenes, save game.
// Rooms live in js/rooms/*.js and register themselves with defineRoom().

const W = 320, H = 200, SCALE = 3;
const ROOM_H = 136;
const SAVE_KEY = 'castle-save-v1';

const canvas = document.getElementById('game');
canvas.width = W * SCALE;
canvas.height = H * SCALE;
const ctx = canvas.getContext('2d');
ctx.scale(SCALE, SCALE);
const FONT = 'bold 8px "Courier New", monospace';

const COLORS = {
  verb: '#3a9a3a',
  verbHover: '#a8f0a8',
  sentence: '#6ab8e8',
  inventory: '#c070d0',
  inventoryHover: '#f0b8ff',
};

// ---------- Verbs ----------
// Laid out like the original Maniac Mansion verb grid: 5 columns x 3 rows.
const VERB_GRID = [
  ['Push', 'Open', 'Walk to', 'New kid', 'Turn on'],
  ['Pull', 'Close', 'Pick up', 'Unlock', 'Turn off'],
  ['Give', 'Read', 'What is', 'Use', 'Fix'],
];
const verbRects = [];
VERB_GRID.forEach((row, r) => row.forEach((name, c) => verbRects.push({
  name, x: 4 + c * 63, y: 148 + r * 10, w: 60, h: 10,
})));

// Verbs that take a second object, and the preposition shown in the sentence line.
const TWO_OBJECT_VERBS = { 'Use': 'with', 'Give': 'to', 'Unlock': 'with' };

const DEFAULT_RESPONSES = {
  'What is': (o) => `It's ${/^[aeiou]/i.test(nameOf(o)) ? 'an' : 'a'} ${nameOf(o)}.`,
  'Push': "It won't budge.",
  'Pull': "It won't budge.",
  'Give': "I don't think that would help.",
  'Open': "It doesn't open.",
  'Close': "It doesn't close.",
  'Read': "There's nothing to read.",
  'Pick up': "I can't pick that up.",
  'Unlock': "There's nothing to unlock.",
  'Use': "That doesn't do anything.",
  'Turn on': "It doesn't turn on.",
  'Turn off': "It doesn't turn off.",
  'Fix': () => kid().id === 'ollie' ? "It doesn't need fixing." : "I'm no good at fixing stuff. That's Ollie's thing.",
};

// ---------- Registries ----------
const ROOMS = {};
const ITEMS = {};
const GAME = { startRoom: null, intro: null, onNewGame: null };

function defineRoom(def) {
  def.objects = def.objects || [];
  def.floor = def.floor || { x1: 8, x2: 312, y1: 100, y2: 134 };
  def.objects.forEach(o => { o.room = def.id; o.actions = o.actions || {}; });
  ROOMS[def.id] = def;
  return def;
}

function defineItem(def) {
  def.isItem = true;
  def.actions = def.actions || {};
  ITEMS[def.id] = def;
  return def;
}

const val = (v, ...args) => (typeof v === 'function' ? v(...args) : v);
const nameOf = (o) => val(o.name);
const rectOf = (o) => val(o.rect);
const visible = (o) => (o.visible ? o.visible() : true);

// ---------- Kids ----------
const KID_DEFS = [
  { id: 'tess', name: 'Tess', color: '#ffd860',
    look: { height: 30, hair: '#c84818', skin: '#f0c8a0', shirt: '#d83838', pants: '#303878', shoes: '#202020', hairStyle: 'pony' } },
  { id: 'ollie', name: 'Ollie', color: '#98e878',
    look: { height: 31, hair: '#2a1a10', skin: '#a8704a', shirt: '#3a8a3a', pants: '#5a4a3a', shoes: '#202020', hairStyle: 'curly', glasses: true } },
  { id: 'pip', name: 'Pip', color: '#88d0ff',
    look: { height: 24, hair: '#e8c060', skin: '#f8d8b8', shirt: '#e8a020', pants: '#3a5aa8', shoes: '#802020', hairStyle: 'cap', cap: '#2858c8' } },
];

let kids = [];
let flags = {};

const state = {
  screen: 'title',     // 'title' | 'play' | 'end'
  current: 0,
  verb: 'Walk to',
  first: null,         // first object of a two-object verb
  hover: null,
  pending: null,       // { kidId, obj, run }
  speech: null,        // { text, color, anchor: () => {x,y}, until }
  cutscene: null,      // { steps, i, waitUntil }
  invScroll: 0,
  lastSave: 0,
};

function kid() { return kids[state.current]; }
function kidById(id) { return kids.find(k => k.id === id); }
function currentRoom() { return ROOMS[kid().room]; }
function isKid(id) { return kid().id === id; }
function kidsIn(roomId) { return kids.filter(k => k.room === roomId); }

function newKidState(def, i) {
  return {
    id: def.id, name: def.name, color: def.color, look: def.look,
    room: GAME.startRoom, x: 130 + i * 30, y: 120, facing: 'front',
    path: [], walkTime: 0, inventory: [],
  };
}

// ---------- Items ----------
function hasItem(id, k = kid()) { return k.inventory.includes(id); }
function anyoneHas(id) { return kids.some(k => k.inventory.includes(id)); }
function giveItem(id, k = kid()) {
  if (!k.inventory.includes(id)) k.inventory.push(id);
  flags['got_' + id] = true;
}
function removeItem(id, k = kid()) { k.inventory = k.inventory.filter(i => i !== id); }
function replaceItem(oldId, newId, k = kid()) {
  const i = k.inventory.indexOf(oldId);
  if (i >= 0) k.inventory[i] = newId; else giveItem(newId, k);
  flags['got_' + newId] = true;
}

// ---------- Speech & cutscenes ----------
function speechDuration(text) { return Math.max(1600, text.length * 65); }

function kidSpeaker(k) {
  return { color: k.color, anchor: () => ({ x: k.x, y: k.y - k.look.height - 4 }) };
}

// say(text): the current kid talks. speak(who, text): an NPC (or kid) talks.
// `who` is an object with `color` and `anchor()` (or a kid).
function say(text) { speak(kid(), text); }

function speak(who, text) {
  const spk = who.look ? kidSpeaker(who) : who;
  state.speech = { text, color: spk.color, anchor: spk.anchor, until: performance.now() + speechDuration(text) };
}

function speaking() { return state.speech && performance.now() < state.speech.until; }

// cutscene([ [who, text], () => {...}, { wait: ms }, ... ], onDone)
// Blocks input; clicking skips the current line.
function cutscene(steps, onDone) {
  state.pending = null;
  kids.forEach(k => { k.path = []; });
  state.cutscene = { steps, i: 0, waitUntil: 0, onDone };
  advanceCutscene();
}

function advanceCutscene() {
  const cs = state.cutscene;
  while (cs && cs.i < cs.steps.length) {
    const step = cs.steps[cs.i++];
    if (typeof step === 'function') { step(); if (state.cutscene !== cs) return; continue; }
    if (Array.isArray(step)) {
      const [who, text] = step;
      speak(who === 'kid' ? kid() : who, text);
      cs.waitUntil = state.speech.until;
      return;
    }
    if (step.wait) { state.speech = null; cs.waitUntil = performance.now() + step.wait; return; }
    if (step.walk) {
      // { walk: kidOrNpc, x, y } — waits until the walker arrives.
      step.walk.path = [{ x: step.x, y: step.y }];
      cs.waitingFor = step.walk;
      return;
    }
  }
  if (cs && cs.i >= cs.steps.length) {
    state.cutscene = null;
    state.speech = null;
    if (cs.onDone) cs.onDone();
    save();
  }
}

function updateCutscene(now) {
  const cs = state.cutscene;
  if (!cs) return;
  if (cs.waitingFor) {
    if (cs.waitingFor.path.length) return;
    cs.waitingFor = null;
    advanceCutscene();
    return;
  }
  if (now >= cs.waitUntil) advanceCutscene();
}

// ---------- Rooms & movement ----------
function enterRoom(k, roomId, x, y, facing = 'front') {
  const from = k.room;
  k.room = roomId;
  k.x = x; k.y = y; k.path = []; k.facing = facing;
  if (k === kid()) {
    state.pending = null;
    state.speech = null;
    resetVerb();
    const room = ROOMS[roomId];
    if (room.onEnter) room.onEnter(k, from);
  }
  save();
}

// Convenience for exit objects: actions: { 'Walk to': exitTo('courtyard', 40, 120, 'right') }
function exitTo(roomId, x, y, facing) {
  return () => {
    if (!ROOMS[roomId]) return say("I can't go there yet. (Coming soon!)");
    enterRoom(kid(), roomId, x, y, facing);
  };
}

function clampToFloor(room, x, y) {
  const f = room.floor;
  return { x: Math.max(f.x1, Math.min(f.x2, x)), y: Math.max(f.y1, Math.min(f.y2, y)) };
}

function walkTo(k, x, y) {
  const p = clampToFloor(ROOMS[k.room], x, y);
  k.path = [p];
}

// Sends a kid to the dungeon (or back to the start if the dungeon isn't built yet).
function catchKid(k, captor, line) {
  const dest = ROOMS.dungeon ? ['dungeon', 60, 118] : [GAME.startRoom, 40, 120];
  const steps = [];
  if (captor && line) steps.push([captor, line]);
  steps.push(() => { enterRoom(k, dest[0], dest[1], dest[2]); state.current = kids.indexOf(k); });
  if (ROOMS[dest[0]] && ROOMS[dest[0]].onCaught) steps.push(() => ROOMS[dest[0]].onCaught(k));
  cutscene(steps);
}

// ---------- Input ----------
function toLogical(e) {
  const r = canvas.getBoundingClientRect();
  return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height };
}
function inRect(p, r) { return r && p.x >= r.x && p.x < r.x + r.w && p.y >= r.y && p.y < r.y + r.h; }

// Other kids in the same room are objects too (e.g. "Give fuse to Ollie").
function kidObject(k) {
  return {
    id: 'kid_' + k.id, name: k.name, kidRef: k,
    rect: { x: k.x - 6, y: k.y - k.look.height, w: 12, h: k.look.height },
    walkTo: { x: k.x + (kid().x < k.x ? -14 : 14), y: k.y },
    actions: {
      'What is': () => say(`That's ${k.name}.`),
      'Give': (item) => {
        removeItem(item.id);
        giveItem(item.id, k);
        speak(k, 'Thanks!');
      },
      'Push': () => speak(k, 'Hey! Quit it!'),
      'Pull': () => speak(k, 'Hey! Quit it!'),
      'Pick up': () => speak(k, 'Put me down!'),
    },
  };
}

function roomObjects(room) {
  return room.objects.filter(visible);
}

function isDark(room) { return room.dark ? room.dark() : false; }

function hitTest(p) {
  if (state.screen !== 'play') return { kind: 'none' };
  if (p.y < ROOM_H) {
    const room = currentRoom();
    for (const k of kidsIn(room.id)) {
      if (k === kid()) continue;
      const o = kidObject(k);
      if (inRect(p, o.rect) && !isDark(room)) return { kind: 'object', obj: o };
    }
    const objs = roomObjects(room);
    for (let i = objs.length - 1; i >= 0; i--) {
      const o = objs[i];
      if (isDark(room) && !o.darkVisible) continue;
      if (inRect(p, rectOf(o))) return { kind: 'object', obj: o };
    }
    return { kind: 'floor' };
  }
  for (const v of verbRects) if (inRect(p, v)) return { kind: 'verb', verb: v.name };
  for (const r of inventoryRects()) if (inRect(p, r)) return { kind: 'item', obj: r.obj };
  if (inRect(p, INV_UP) && state.invScroll > 0) return { kind: 'invUp' };
  if (inRect(p, INV_DOWN) && state.invScroll + INV.cols * 2 < kid().inventory.length) return { kind: 'invDown' };
  return { kind: 'none' };
}

canvas.addEventListener('pointermove', e => { state.hover = hitTest(toLogical(e)); });
canvas.addEventListener('pointerleave', () => { state.hover = null; });
canvas.addEventListener('contextmenu', e => e.preventDefault());
canvas.addEventListener('pointerdown', e => {
  const p = toLogical(e);
  if (state.screen === 'title') return titleClick(p);
  if (state.screen === 'end') { state.screen = 'title'; return; }
  if (state.cutscene) {
    if (!state.cutscene.waitingFor) { state.cutscene.waitUntil = 0; state.speech = null; }
    return;
  }
  handleClick(hitTest(p), p);
});
window.addEventListener('keydown', e => {
  if (e.key === 'Escape' && state.screen === 'play') { save(); state.screen = 'title'; }
  else if (e.key === '.' && state.speech) { state.speech = null; if (state.cutscene) state.cutscene.waitUntil = 0; }
});

function handleClick(hit, p) {
  if (hit.kind === 'invUp') { state.invScroll = Math.max(0, state.invScroll - INV.cols); return; }
  if (hit.kind === 'invDown') { state.invScroll += INV.cols; return; }
  if (hit.kind === 'verb') {
    if (hit.verb === 'New kid') { switchKid(); return; }
    state.verb = hit.verb;
    state.first = null;
    return;
  }
  if (hit.kind === 'floor') {
    resetVerb();
    state.pending = null;
    walkTo(kid(), p.x, p.y);
    return;
  }
  if (hit.kind !== 'object' && hit.kind !== 'item') return;
  const obj = hit.obj;
  const verb = state.verb;
  if (TWO_OBJECT_VERBS[verb]) {
    if (!state.first) {
      // Use / Give: the first object must be something I'm carrying.
      // Unlock: the first object is the lock; the key comes second.
      if (verb === 'Unlock' || obj.isItem) {
        if (verb === 'Use' && obj.isItem && obj.useAlone) return runSingle(obj, verb);
        state.first = obj;
        return;
      }
      if (verb === 'Give') { say("I don't have that."); resetVerb(); return; }
      return runSingle(obj, verb);
    }
    const first = state.first;
    if (first === obj) { resetVerb(); return; }
    const target = verb === 'Unlock' ? first : obj;
    const item = verb === 'Unlock' ? obj : first;
    if (verb === 'Unlock' && !item.isItem) { say("I'd need to be carrying the key."); resetVerb(); return; }
    queueAction(target, () => runTwo(verb, target, item));
    return;
  }
  if (verb === 'What is') {
    resetVerb();
    runVerb(obj, verb);
    return;
  }
  runSingle(obj, verb);
}

function switchKid() {
  resetVerb();
  state.pending = null;
  kid().path = [];
  state.current = (state.current + 1) % kids.length;
  state.invScroll = 0;
  state.speech = null;
  save();
}

function resetVerb() { state.verb = 'Walk to'; state.first = null; }

function runVerb(obj, verb, arg) {
  const action = obj.actions[verb];
  if (action) return action(arg);
  if (verb === 'Walk to') return;
  if (obj.actions.default) return obj.actions.default(verb, arg);
  const d = DEFAULT_RESPONSES[verb];
  say(typeof d === 'function' ? d(obj) : d);
}

function runSingle(obj, verb) { queueAction(obj, () => runVerb(obj, verb)); }

function runTwo(verb, target, item) {
  if (verb === 'Unlock') return runVerb(target, 'Unlock', item);
  if (verb === 'Give') {
    if (target.actions.Give) return target.actions.Give(item);
    return say("I don't think they want that.");
  }
  // Use X with Y: either object may know how to handle the pair.
  if (target.actions.UseWith) return target.actions.UseWith(item);
  if (item.actions.Use) return item.actions.Use(target);
  say(DEFAULT_RESPONSES.Use);
}

function queueAction(obj, run) {
  resetVerb();
  const k = kid();
  const wt = obj.isItem ? null : val(obj.walkTo);
  if (!wt) { run(); save(); return; }
  state.pending = { kidId: k.id, obj, run };
  walkTo(k, wt.x, wt.y);
}

// ---------- Update ----------
const SPEED_X = 70, SPEED_Y = 35; // px per second

// Moves anything with {x, y, path, facing, walkTime}. Returns true when it just arrived.
function stepWalker(w, dt, speed = 1) {
  if (!w.path.length) { w.walkTime = 0; return false; }
  const t = w.path[0];
  const dx = t.x - w.x, dy = t.y - w.y;
  const nx = dx / (SPEED_X * speed), ny = dy / (SPEED_Y * speed);
  const dist = Math.hypot(nx, ny);
  w.walkTime += dt;
  if (dist <= dt) {
    w.x = t.x; w.y = t.y;
    w.path.shift();
    return !w.path.length;
  }
  w.x += (nx / dist) * SPEED_X * speed * dt;
  w.y += (ny / dist) * SPEED_Y * speed * dt;
  if (Math.abs(nx) >= Math.abs(ny)) w.facing = dx < 0 ? 'left' : 'right';
  else w.facing = dy < 0 ? 'back' : 'front';
  return false;
}

function update(dt, now) {
  if (state.screen !== 'play') return;
  for (const k of kids) {
    const arrived = stepWalker(k, dt);
    if (arrived && state.pending && state.pending.kidId === k.id) {
      const { obj, run } = state.pending;
      state.pending = null;
      if (obj.faceDir) k.facing = val(obj.faceDir);
      run();
      save();
    }
  }
  for (const id in ROOMS) if (ROOMS[id].update) ROOMS[id].update(dt, now);
  updateCutscene(now);
  if (now - state.lastSave > 3000) save();
}

// ---------- Save game ----------
function save() {
  if (state.screen !== 'play') return;
  state.lastSave = performance.now();
  const data = {
    flags, current: state.current,
    kids: kids.map(k => ({ id: k.id, room: k.room, x: k.x, y: k.y, facing: k.facing, inventory: k.inventory })),
  };
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(data)); } catch (e) { /* storage unavailable */ }
}

function loadSave() {
  try {
    const data = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (!data || !data.kids) return false;
    flags = data.flags || {};
    kids = KID_DEFS.map((d, i) => {
      const k = newKidState(d, i);
      const s = data.kids.find(x => x.id === d.id);
      if (s && ROOMS[s.room]) Object.assign(k, { room: s.room, x: s.x, y: s.y, facing: s.facing, inventory: s.inventory.filter(id => ITEMS[id]) });
      return k;
    });
    state.current = data.current || 0;
    return true;
  } catch (e) { return false; }
}

function hasSave() { try { return !!localStorage.getItem(SAVE_KEY); } catch (e) { return false; } }

function newGame() {
  flags = {};
  kids = KID_DEFS.map(newKidState);
  state.current = 0;
  if (GAME.onNewGame) GAME.onNewGame();
  for (const id in ROOMS) if (ROOMS[id].reset) ROOMS[id].reset();
  startPlay();
  if (GAME.intro) cutscene(GAME.intro());
}

function continueGame() {
  if (!loadSave()) return newGame();
  for (const id in ROOMS) if (ROOMS[id].reset) ROOMS[id].reset();
  startPlay();
}

function startPlay() {
  state.screen = 'play';
  state.pending = null; state.speech = null; state.cutscene = null; state.invScroll = 0;
  resetVerb();
  const room = currentRoom();
  if (room.onEnter) room.onEnter(kid(), null);
}

function endGame() {
  try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* ignore */ }
  state.screen = 'end';
  state.endTime = performance.now();
}

// ---------- Drawing helpers ----------
function rect(x, y, w, h, c) { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); }

// Generic pixel person, feet at (x, y). Used for kids and NPCs.
function drawPerson(x, y, facing, walking, walkTime, look) {
  x = Math.round(x); y = Math.round(y);
  const h = look.height, top = y - h;
  const w = look.width || 10, hw = w / 2;
  const torso = Math.round((h - 9) * 0.48);
  const legs = h - 9 - torso - 2;
  const step = walking ? Math.floor(walkTime * 8) % 2 : -1;
  const a = step === 0 ? 1 : step === 1 ? -1 : 0;
  rect(x - hw, y - 1, w, 2, 'rgba(0,0,0,0.35)');
  if (look.dress) {
    rect(x - hw - 1, top + 9 + torso - 2, w + 2, legs + 4, look.dress);
    rect(x - 3 + a, y - 2, 3, 2, look.shoes);
    rect(x + 1 - a, y - 2, 3, 2, look.shoes);
  } else {
    rect(x - 4, top + 9 + torso, 8, 3, look.pants);
    rect(x - 4 + a, top + 12 + torso, 3, legs - 3, look.pants);
    rect(x + 1 - a, top + 12 + torso, 3, legs - 3, look.pants);
    rect(x - 4 + a, y - 2, 3, 2, look.shoes);
    rect(x + 1 - a, y - 2, 3, 2, look.shoes);
  }
  rect(x - hw, top + 9, w, torso, look.shirt);
  rect(x - hw - 1, top + 10, 1, torso - 2, look.sleeves || look.shirt);
  rect(x + hw, top + 10, 1, torso - 2, look.sleeves || look.shirt);
  rect(x - hw - 1, top + 8 + torso, 1, 2, look.skin);
  rect(x + hw, top + 8 + torso, 1, 2, look.skin);
  if (look.collar) rect(x - 1, top + 9, 2, 3, look.collar);
  // head
  rect(x - 4, top + 2, 8, 7, look.skin);
  rect(x - 4, top, 8, 3, look.hair);
  const hs = look.hairStyle;
  if (hs === 'curly') { rect(x - 5, top - 1, 10, 4, look.hair); rect(x - 5, top + 2, 1, 3, look.hair); rect(x + 4, top + 2, 1, 3, look.hair); }
  if (hs === 'long') { rect(x - 5, top + 1, 1, 10, look.hair); rect(x + 4, top + 1, 1, 10, look.hair); }
  if (hs === 'bald') rect(x - 4, top, 8, 3, look.skin);
  if (facing === 'back') {
    rect(x - 4, top + 2, 8, 6, look.hair);
    if (hs === 'pony') rect(x - 1, top + 3, 2, 6, look.hair);
  } else if (facing === 'left') {
    rect(x + 2, top + 2, 2, 4, look.hair);
    rect(x - 3, top + 4, 1, 1, '#000');
    if (hs === 'pony') rect(x + 4, top + 2, 2, 6, look.hair);
    if (look.glasses) rect(x - 4, top + 4, 3, 1, '#222');
  } else if (facing === 'right') {
    rect(x - 4, top + 2, 2, 4, look.hair);
    rect(x + 2, top + 4, 1, 1, '#000');
    if (hs === 'pony') rect(x - 6, top + 2, 2, 6, look.hair);
    if (look.glasses) rect(x + 1, top + 4, 3, 1, '#222');
  } else {
    rect(x - 2, top + 4, 1, 1, '#000');
    rect(x + 1, top + 4, 1, 1, '#000');
    rect(x - 1, top + 7, 2, 1, '#a05050');
    if (look.glasses) { rect(x - 3, top + 3, 3, 3, '#222'); rect(x, top + 3, 3, 3, '#222'); rect(x - 2, top + 4, 1, 1, look.skin); rect(x + 1, top + 4, 1, 1, look.skin); }
  }
  if (look.cap) { rect(x - 4, top - 1, 8, 3, look.cap); rect(facing === 'left' ? x - 7 : facing === 'right' ? x + 4 : x - 3, top + 1, facing === 'front' ? 6 : 3, 1, look.cap); }
  if (look.decorate) look.decorate(x, top, facing);
}

function drawKid(k) {
  drawPerson(k.x, k.y, k.facing, k.path.length > 0, k.walkTime, k.look);
}

function wrapText(text, maxW) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? line + ' ' + w : w;
    if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = w; } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

function outlinedText(text, x, y, color) {
  ctx.fillStyle = '#000';
  ctx.fillText(text, x + 0.5, y + 0.5);
  ctx.fillText(text, x - 0.5, y + 0.5);
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

// ---------- Drawing ----------
function drawRoom(now) {
  const room = currentRoom();
  if (isDark(room)) {
    rect(0, 0, W, ROOM_H, '#000');
    if (room.drawDark) room.drawDark(now);
    return;
  }
  room.draw(now);
  const objs = roomObjects(room);
  objs.filter(o => o.draw && o.baseY === undefined).forEach(o => o.draw(now));
  const sprites = objs.filter(o => o.draw && o.baseY !== undefined).map(o => ({ y: val(o.baseY), draw: () => o.draw(now) }));
  kidsIn(room.id).forEach(k => sprites.push({ y: k.y, draw: () => drawKid(k) }));
  sprites.sort((a, b) => a.y - b.y).forEach(s => s.draw());
  if (room.drawForeground) room.drawForeground(now);
}

function drawSpeech(now) {
  const sp = state.speech;
  if (!sp || now > sp.until) return;
  ctx.font = FONT;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  const lines = wrapText(sp.text, 260);
  const a = sp.anchor();
  const lh = 9;
  const y = Math.max(2, Math.min(ROOM_H - 4 - lines.length * lh, a.y - lines.length * lh));
  lines.forEach((ln, i) => {
    const w = ctx.measureText(ln).width;
    const x = Math.max(w / 2 + 4, Math.min(W - w / 2 - 4, a.x));
    outlinedText(ln, x, y + i * lh, sp.color);
  });
}

function sentenceText() {
  if (state.cutscene) return '';
  let s = state.verb;
  if (state.first) s += ' ' + nameOf(state.first) + ' ' + TWO_OBJECT_VERBS[state.verb];
  const h = state.hover;
  if (h && (h.kind === 'object' || h.kind === 'item') && h.obj !== state.first) s += ' ' + nameOf(h.obj);
  return s;
}

const INV = { x: 4, y: 180, cols: 4, rowH: 9, colW: 74 };
const INV_UP = { x: 302, y: 179, w: 14, h: 9 };
const INV_DOWN = { x: 302, y: 189, w: 14, h: 9 };

function inventoryRects() {
  if (state.screen !== 'play') return [];
  const inv = kid().inventory.slice(state.invScroll, state.invScroll + INV.cols * 2);
  return inv.map((id, i) => ({
    obj: ITEMS[id],
    x: INV.x + (i % INV.cols) * INV.colW,
    y: INV.y + Math.floor(i / INV.cols) * INV.rowH,
    w: INV.colW - 2, h: INV.rowH,
  }));
}

function drawInterface() {
  rect(0, ROOM_H, W, H - ROOM_H, '#000');
  ctx.font = FONT;
  ctx.textBaseline = 'top';
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.sentence;
  ctx.fillText(sentenceText(), W / 2, ROOM_H + 2);

  ctx.textAlign = 'left';
  const dim = !!state.cutscene;
  for (const v of verbRects) {
    const hovered = state.hover && state.hover.kind === 'verb' && state.hover.verb === v.name;
    const active = state.verb === v.name && v.name !== 'Walk to';
    ctx.fillStyle = dim ? '#1a4a1a' : hovered || active ? COLORS.verbHover : COLORS.verb;
    ctx.fillText(v.name, v.x, v.y + 1);
  }

  rect(4, INV.y - 3, W - 8, 1, '#222');
  const k = kid();
  const items = inventoryRects();
  if (!items.length) {
    ctx.fillStyle = '#444';
    ctx.fillText(`(${k.name}'s pockets are empty)`, INV.x, INV.y + 1);
  }
  for (const r of items) {
    const hovered = state.hover && state.hover.kind === 'item' && state.hover.obj === r.obj;
    ctx.fillStyle = hovered || state.first === r.obj ? COLORS.inventoryHover : COLORS.inventory;
    ctx.fillText(nameOf(r.obj), r.x, r.y + 1);
  }
  ctx.fillStyle = '#c070d0';
  if (state.invScroll > 0) ctx.fillText('\u25b2', INV_UP.x + 3, INV_UP.y + 1);
  if (state.invScroll + INV.cols * 2 < k.inventory.length) ctx.fillText('\u25bc', INV_DOWN.x + 3, INV_DOWN.y + 1);
  // active kid label
  ctx.textAlign = 'right';
  ctx.fillStyle = k.color;
  ctx.fillText(k.name, W - 4, ROOM_H + 2);
}

// ---------- Title & end screens ----------
const TITLE_BUTTONS = [
  { id: 'continue', label: 'Continue', x: 110, y: 140, w: 100, h: 12 },
  { id: 'new', label: 'New game', x: 110, y: 156, w: 100, h: 12 },
];

function titleButtons() { return TITLE_BUTTONS.filter(b => b.id !== 'continue' || hasSave()); }

function titleClick(p) {
  for (const b of titleButtons()) {
    if (inRect(p, b)) {
      if (b.id === 'continue') continueGame(); else newGame();
      return;
    }
  }
}

function drawCastleSilhouette(now) {
  rect(0, 0, W, H, '#0a0a1e');
  for (let i = 0; i < 40; i++) rect((i * 97) % W, (i * 53) % 110, 1, 1, i % 3 ? '#8888aa' : '#fff');
  rect(240, 18, 22, 22, '#e85048');
  rect(244, 16, 14, 26, '#e85048');
  rect(238, 22, 26, 14, '#e85048');
  const c = '#000';
  rect(0, 150, W, 50, c);
  rect(70, 90, 180, 60, c);
  rect(60, 60, 30, 90, c); rect(230, 60, 30, 90, c); rect(145, 40, 30, 110, c);
  for (let x = 60; x < 90; x += 6) rect(x, 56, 4, 4, c);
  for (let x = 230; x < 260; x += 6) rect(x, 56, 4, 4, c);
  for (let x = 145; x < 175; x += 6) rect(x, 36, 4, 4, c);
  for (let x = 70; x < 250; x += 8) rect(x, 86, 5, 4, c);
  const flicker = Math.floor(now / 700) % 2;
  rect(156, 60, 6, 9, '#f8c030');
  rect(72, 80, 5, 7, flicker ? '#f8c030' : '#4a3a10');
  rect(242, 76, 5, 7, '#f8c030');
}

function drawTitle(now) {
  drawCastleSilhouette(now);
  ctx.font = 'bold 28px "Courier New", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  outlinedText('CASTLE', W / 2, 104, '#e8d8a8');
  ctx.font = FONT;
  const hov = state.hover && state.hover.title;
  for (const b of titleButtons()) {
    ctx.fillStyle = hov === b.id ? COLORS.verbHover : COLORS.verb;
    ctx.fillText(b.label, W / 2, b.y + 2);
  }
  ctx.fillStyle = '#555';
  ctx.fillText('Esc: back to this menu', W / 2, 186);
}

function drawEnd(now) {
  drawCastleSilhouette(now);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.font = 'bold 24px "Courier New", monospace';
  outlinedText('THE END', W / 2, 100, '#e8d8a8');
  ctx.font = FONT;
  outlinedText('Hugo is home safe. Thanks for playing!', W / 2, 140, '#fff');
  outlinedText('Click to return to the title screen', W / 2, 160, '#888');
}

canvas.addEventListener('pointermove', e => {
  if (state.screen !== 'title') return;
  const p = toLogical(e);
  const b = titleButtons().find(b => inRect(p, b));
  state.hover = b ? { kind: 'none', title: b.id } : null;
});

// ---------- Main loop ----------
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  rect(0, 0, W, H, '#000');
  if (state.screen === 'title') drawTitle(now);
  else if (state.screen === 'end') drawEnd(now);
  else {
    update(dt, now);
    drawRoom(now);
    drawSpeech(now);
    drawInterface();
  }
  requestAnimationFrame(frame);
}

function startEngine() {
  kids = KID_DEFS.map(newKidState);
  requestAnimationFrame(frame);
}
