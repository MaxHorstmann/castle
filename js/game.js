'use strict';
// Game setup: where the kids start and the intro cutscene.

GAME.startRoom = 'gate';
GAME.intro = () => [
  ['kid', "Castle Grimhold. Hugo's in there somewhere."],
  [kidById('ollie'), "The drawbridge is up. How do we get in?"],
  [kidById('pip'), "We'll think of something. Click 'New kid' to switch between us!"],
];

startEngine();
