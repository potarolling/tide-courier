// Tide Courier — screenshot scenes behind ?shot=cover|village|sail|night.
// Each scene stages a real mid-game state (accepted quests, coins, upgrades,
// tide and time of day) and lets the normal simulation/render loop draw it,
// so screenshots are real renders of the game's own code, never composited.
"use strict";
function stageShot(name) {
  const post = byId('post'), light = byId('light'), market = byId('market'),
        pines = byId('pines'), bell = byId('bell');
  if (name === 'cover') {
    // Morning at the Tide Post cottage: pixel house, pumpkin plot, fences,
    // NPC, courier with parcel and the golden route heading to the lighthouse.
    dayT = .36; tide = .42; tideDir = 1; viewSpan = 800;
    player.x = 1188; player.y = 1528; player.face = 1;
    player.hasBoat = true; coins = 128; delivered = 4; shellsGot = 7; streak = 2; storyIdx = 0;
    quests = [makeQuest(post, light, '灯油与火柴', 'normal', true)];
    cam.x = 1235; cam.y = 1395;
    say('沿金色路线把灯油送到灯塔，涨潮前赶到！', 30);
  } else if (name === 'village') {
    // Dusk at Coral Market with two parcels aboard: lanterns, NPC, shop town.
    dayT = .72; tide = .5; tideDir = -1; viewSpan = 760;
    player.x = 1896; player.y = 884; player.face = 1;
    player.hasBoat = true; coins = 236; delivered = 7; shellsGot = 12; streak = 3; storyIdx = 2; up.pack = 1;
    quests = [makeQuest(market, pines, '易碎的珊瑚风铃', 'fragile', true),
              makeQuest(market, post, '海盐焦糖', 'normal', false)];
    quests[0].integrity = 92;
    cam.x = player.x; cam.y = player.y - 55;
    say('集市收摊前接满两单：易碎风铃别泡水！', 30);
  } else if (name === 'sail') {
    // Open-sea crossing under sail on a timed run to Sunken Bell.
    dayT = .47; tide = .68; tideDir = 1; viewSpan = 820;
    player.x = 1920; player.y = 1660; player.face = 1;
    player.hasBoat = true; player.boat = true;
    coins = 412; delivered = 9; shellsGot = 18; streak = 4; storyIdx = 3; up.sail = 1; up.boots = 1;
    quests = [makeQuest(post, bell, '全岛的祝福灯笼', 'timed', false)];
    quests[0].deadline = 74;
    cam.x = player.x; cam.y = player.y;
    player.moving = true; // wake draws while the scene is frozen for capture
    say('⛵ 扬帆跨海！赶在大潮敲钟前把灯笼送到沉钟湾。', 30);
  } else if (name === 'night') {
    // Night approach to the lighthouse: rotating beam, stars, lit windows.
    dayT = .015; tide = .8; tideDir = 1; viewSpan = 760;
    player.x = 812; player.y = 742; player.face = -1;
    player.hasBoat = true; coins = 96; delivered = 3; shellsGot = 5; storyIdx = 0;
    quests = [makeQuest(post, light, '灯油与火柴', 'normal', true)];
    cam.x = 770; cam.y = 660;
    say('灯亮着，船就不会迷路——灯油送到啦。', 30);
  } else return false;
  dialogue = null; shopOpen = false; achOpen = false; shotFreeze = true;
  return true;
}
