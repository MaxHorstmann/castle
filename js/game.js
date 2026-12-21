'use strict';
// Game setup: where the kids start and the intro cutscene.

GAME.startRoom = 'great_hall';
GAME.intro = () => [
  ['kid', "So this is Castle Grimhold. Hugo, where are you?"],
  [kidById('ollie'), "We should split up and look around."],
  [kidById('pip'), "Click 'New kid' to switch between us!"],
];

startEngine();
