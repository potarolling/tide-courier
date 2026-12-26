// Tide Courier — boot: optional screenshot scene, test hooks, main loop.
"use strict";
const shotName = new URLSearchParams(location.search).get('shot');
if (shotName) stageShot(shotName);
// hooks for headless logic tests (harmless in browser)
window.TIDE = { player, LANDMARKS, interact, tryBoard, buy, ground, isWater, stageShot,
  contextAction, contextHint, pet, animals, villagers, treasures, fishSpots, crops, fishing,
  get quests() { return quests; }, get coins() { return coins; },
  get delivered() { return delivered; }, get storyIdx() { return storyIdx; },
  get dialogue() { return dialogue; }, get shellsGot() { return shellsGot; },
  get streak() { return streak; }, shells,
  get fishGot() { return fishGot; }, get harvestGot() { return harvestGot; },
  get treasureGot() { return treasureGot; }, get weather() { return weather; },
  setCoins(v) { coins = v; }, setTide(v) { tide = v; },
  setWeather(v) { weather = v; weatherT = 999; },
  up, capacity, achDone, SHOP, STORY, ACH };
requestAnimationFrame(step);
