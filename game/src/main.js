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
 bag, hearts, RECIPES, cook, nearCookPot, cookPots,
 get cookedGot() { return cookedGot; }, get buffT() { return buffT; },
 get festivalOn() { return festivalOn; },
 setFestival(v) { festivalOn = v; festivalT = 999; },
 monsters, attack, spawnBoss, gainFrag, runEncounter, VILLAGER_STORIES, storyStage, funFlags,
  get encounterGot() { return encounterGot; },
 get boss() { return boss; }, get playerHP() { return playerHP; },
 get bossKills() { return bossKills; }, get shardDone() { return shardDone; },
 setCoins(v) { coins = v; }, setTide(v) { tide = v; },
 setWeather(v) { weather = v; weatherT = 999; },
 up, capacity, achDone, SHOP, STORY, ACH, stamps, deliver, makeQuest, byId,
 get gradeCounts() { return gradeCounts; }, get bestGrade() { return bestGrade; },
 enterHouse, draw, darkness, isNight,
 get indoor() { return indoor; }, get nightDeliveries() { return nightDeliveries; },
 setDayT(v) { dayT = v; }, setHP(v) { playerHP = v; } };
requestAnimationFrame(step);
