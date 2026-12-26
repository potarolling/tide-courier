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
  dayT = .36; tide = .42; tideDir = 1; viewSpan = 600;
  player.x = 1224; player.y = 1566; player.face = 1;
  player.hasBoat = true; coins = 128; delivered = 4; shellsGot = 7; streak = 2; storyIdx = 0;
  quests = [makeQuest(post, light, '灯油与火柴', 'normal', true)];
  cam.x = 1265; cam.y = 1445;
  weather = 'clear'; weatherT = 999; titleT = 0;
  pet.x = 1178; pet.y = 1582; pet.face = 1;
  fishGot = 3; harvestGot = 5;
  crops.forEach(c => { if (Math.hypot(c.x - 1188, c.y - 1452) < 150) c.grow = 1; });
  villagers[0].f = .22; villagers[1].f = .16;
  bag.fish=2;bag.pumpkin=1;bag.wheat=2;bag.berry=2;hearts.post=4;hearts.light=2;
  buffKind='speed';buffT=42;cookedGot=2;
  quests[0].need = 1; quests[0].frags = 0; spawnBoss(quests[0]);
  boss.x = 1502; boss.y = 1426;
  monsters.push({kind:'crab',x:1090,y:1520,hp:3,maxHp:3,face:1,walk:2,t:1,tx:1090,ty:1520,flash:0},
         {kind:'gull',x:1352,y:1642,hp:2,maxHp:3,face:-1,walk:4,t:1,tx:1352,ty:1642,flash:0});
  say('包裹残缺！击败'+boss.name+'拿回残片，拼完整再交付。', 30);
 } else if (name === 'village') {
  // Dusk at Coral Market with two parcels aboard: lanterns, NPC, shop town.
  dayT = .72; tide = .5; tideDir = -1; viewSpan = 590;
  player.x = 1896; player.y = 884; player.face = 1;
  player.hasBoat = true; coins = 236; delivered = 7; shellsGot = 12; streak = 3; storyIdx = 2; up.pack = 1;
  quests = [makeQuest(market, pines, '易碎的珊瑚风铃', 'fragile', true),
       makeQuest(market, post, '海盐焦糖', 'normal', false)];
  quests[0].integrity = 92;
  cam.x = player.x; cam.y = player.y - 36;
  pet.x = 1852; pet.y = 906; pet.face = 1; fishGot = 6; harvestGot = 9; treasureGot = 1;
  for (let i = 0; i < 9; i++) skyLanterns.push({ x: 1760 + i * 42, y: 640 + (i % 3) * 46, vy: 0, ph: i, life: 99 });
  villagers[2].f = .07; villagers[0].f = .88;
  festivalOn=true;festivalT=99;hearts.market=5;bag.fish=3;bag.berry=2;
  for(let i=0;i<5;i++)fireworks.push({x:1720+i*115,y:712+(i%3)*42,t:.35+i*.16,
   col:['#ffd166','#ff8fab','#7bf1a8','#48cae4','#cdb4db'][i]});
  quests[0].need = 2; quests[0].frags = 1; spawnBoss(quests[0]);
  boss.x = 2152; boss.y = 972;
  monsters.push({kind:'jelly',x:1810,y:960,hp:3,maxHp:3,face:1,walk:1,t:1,tx:1810,ty:960,flash:0});
  gradeCounts={S:2,A:3,B:1,C:0};bestGrade='S';['post','light','market','pines'].forEach(id=>stamps.add(id));
 say('潮汐灯会！残片 1/2，击败'+boss.name+'拼完整易碎风铃。', 30);
 } else if (name === 'sail') {
  // Open-sea crossing under sail on a timed run to Sunken Bell.
  dayT = .47; tide = .68; tideDir = 1; viewSpan = 620;
  player.x = 2096; player.y = 1548; player.face = 1; // deep water, truly under sail
  player.hasBoat = true; player.boat = true;
  coins = 412; delivered = 9; shellsGot = 18; streak = 4; storyIdx = 3; up.sail = 1; up.boots = 1;
  quests = [makeQuest(post, bell, '全岛的祝福灯笼', 'timed', false)];
  quests[0].deadline = 74;
  cam.x = player.x; cam.y = player.y;
  player.moving = true; // wake draws while the scene is frozen for capture
  pet.x = player.x - 30; pet.y = player.y - 4; pet.face = 1;
  fishGot = 9; harvestGot = 12; treasureGot = 2;
  dolphins.push({ x: player.x + 210, y: player.y + 46, t: .75, face: 1 },
         { x: player.x + 128, y: player.y - 150, t: .95, face: -1 });
  jumpFish.push({ x: player.x + 96, y: player.y - 118, t: .42, face: -1 },
         { x: player.x - 140, y: player.y + 130, t: .6, face: 1 });
  weather='wind';weatherT=999;buffKind='speed';buffT=38;hearts.bell=3;
  say('顺风扬帆跨海！赶在大潮敲钟前把灯笼送到沉钟湾。', 30);
 } else if (name === 'night') {
  // Night approach to the lighthouse: rotating beam, stars, lit windows.
  dayT = .015; tide = .8; tideDir = 1; viewSpan = 590;
  player.x = 812; player.y = 742; player.face = -1;
  player.hasBoat = true; coins = 96; delivered = 3; shellsGot = 5; storyIdx = 0;
  quests = [makeQuest(post, light, '灯油与火柴', 'normal', true)];
  spawnBoss(quests[0]); boss.x = 1450; boss.y = 350; // guardian exists, off-frame
  cam.x = 770; cam.y = 660;
  pet.x = 764; pet.y = 772; pet.face = 1; fishGot = 4;
  for (let i = 0; i < 11; i++) skyLanterns.push({ x: 560 + i * 46, y: 430 + (i % 4) * 52, vy: 0, ph: i * 1.3, life: 99 });
  festivalOn=true;festivalT=99;hearts.light=5;
  for(let i=0;i<4;i++)fireworks.push({x:520+i*150,y:498+(i%2)*64,t:.4+i*.18,
   col:['#ffd166','#ff8fab','#48cae4','#7bf1a8'][i]});
  say('夜晚：灯塔光束、萤火虫、路灯与夜市——夜单报酬 +25%。', 30);
 } else return false;
 for (const v of villagers) { const A = byId(v.a), B = byId(v.b);
  v.x = A.x + (B.x - A.x) * v.f; v.y = A.y + (B.y - A.y) * v.f;
  v.face = (B.x - A.x) * v.dir < 0 ? -1 : 1; }
 if (name !== 'cover') titleT = 0;
 dialogue = null; shopOpen = false; achOpen = false; shotFreeze = true;
 return true;
}
