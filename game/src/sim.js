// Tide Courier — simulation step: movement, tide cycle, day/night, currents, particles, camera.
"use strict";
// ---------- simulation ----------
let cam={x:player.x,y:player.y},last=performance.now();
const birds=Array.from({length:16},()=>({x:rnd()*WORLD,y:rnd()*WORLD,s:.5+rnd()*.7,ph:rnd()*9}));
const clouds=Array.from({length:12},()=>({x:rnd()*WORLD,y:rnd()*WORLD,s:120+rnd()*220,v:4+rnd()*7}));
const flies=[];for(let i=0;i<400&&flies.length<16;i++){const x=rnd()*WORLD,y=rnd()*WORLD;
 if(ground(x,y)>.56)flies.push({x,y,ph:rnd()*9,c:['#ff8fab','#ffd166','#cdb4db','#7bf1a8'][i%4]});}
const skyLanterns=[],jumpFish=[],dolphins=[],fireworks=[];

// ---------- v8 random encounters （奇遇）: small island surprises ----------
const BOTTLE_NOTES=['瓶中信：谁捡到谁请客。——珊珊（字迹被海水泡花了）',
 '瓶中信：松果银行今日利率，看心情。——松子',
 '瓶中信：灯亮着，别怕。——灯婆婆',
 '瓶中信：团团欠我三条鱼，见者作证。——海鸥帮',
 '瓶中信：潮水会退，信会到。落款画了九条尾巴。'];
function runEncounter(force){
 const pool=[];
 pool.push(()=>{const n=BOTTLE_NOTES[Math.floor(Math.random()*BOTTLE_NOTES.length)];
  const g=10+Math.floor(Math.random()*21);coins+=g;sfx.coin();
  burst(player.x,player.y-40,'#48cae4',26,130);
  say('奇遇·漂流瓶：'+n+'（瓶底压着 '+g+' 金币）',8);});
 pool.push(()=>{bag.fish++;sfx.meow();
  floater(pet.x,pet.y-56,'团团叼回一条鱼!','#f49c3f');
  say('奇遇·团团的猎物：团团昂首挺胸叼回一条鱼，尾巴摇得像旗子。鱼肉入袋。',7);});
 pool.push(()=>{const g=18+Math.floor(Math.random()*20);coins+=g;sfx.coin();
  burst(player.x,player.y-50,'#ffffff',24,140);
  say('奇遇·海鸥空投：一只海鸥把小包裹砸在你脚边，里面是 '+g+' 金币。它说：嘎！（翻译：下次追我呀。）',8);});
 pool.push(()=>{playerHP=Math.min(playerMaxHP,playerHP+1);sfx.bell();
  for(const m of monsters)m.flash=.8;
  say('奇遇·钟声回响：沉钟自己响了一声，怪物们都愣住了。你回了 1 心。阿钟：不是我敲的，是海在打喷嚏。',8);});
 if(weather==='rainbow')pool.push(()=>{coins+=88;sfx.treasure();
  burst(player.x,player.y-50,'#ffd166',60,220);
  say('奇遇·彩虹尽头：你脚边正好是彩虹落点，挖出一罐金币 +88！松子：我爷爷没骗我，他只是没跑到过。',8);});
 if(festivalOn&&!funFlags.foxLetter)pool.push(()=>{funFlags.foxLetter=1;coins+=52;sfx.heart();
  burst(pet.x,pet.y-40,'#ff8fab',30,140);
  say('奇遇·九尾狐的信：邮箱里一封无署名信，只有一句「潮水会退，信会到」，落款画了九条尾巴。附 52 金币，团团头顶飘起爱心。',9);});
 if(!funFlags.stash&&delivered>=2)pool.push(()=>{funFlags.stash=1;coins+=66;sfx.meow();sfx.coin();
  say('奇遇·团团的私房钱：团团带你到驿站后墙，挖出小铁盒 +66 金币。阿潮：它上次还装穷骗了我两条小鱼干。',9);});
 if(isNight())pool.push(()=>{const g=30+Math.floor(Math.random()*30);coins+=g;sfx.coin();
  burst(player.x,player.y-50,'#ffe66d',44,170);
  say('夜晚奇遇·萤火虫引路：一群萤火虫绕着你转圈，带你找到草丛里的钱袋 +'+g+' 金币。团团的眼睛在夜里发光。',8);});
 if(isNight())pool.push(()=>{playerHP=playerMaxHP;sfx.heart();
  say('夜晚奇遇·流星：流星划过灯塔，你许了个愿——生命回满。灯婆婆：愿望别太大的，潮水搬不动。',8);});
 pool.push(()=>{const g=25;coins+=g;sfx.coin();
  say('奇遇·神秘商人：黄昏里一个蒙面商人塞给你 '+g+' 金币就跑：「嘘。我的钳……我的手，从没碰过残片。」',8);});
 const fn=pool[Math.floor(Math.random()*pool.length)];fn();
 encounterGot++;checkAch();return true;}
function updateEncounters(dt){
 if(dialogue||shopOpen||cookOpen||achOpen)return;
 if(boss&&Math.hypot(player.x-boss.x,player.y-boss.y)<380)return; // never interrupt a boss fight
 encounterT-=dt;
 if(encounterT<=0){encounterT=65+Math.random()*55;runEncounter();}}

function updateLife(dt){ // v6 ambient life; skipped while a screenshot is frozen
 if(titleT>0){titleT-=dt;if(player.moving)titleT=Math.min(titleT,.5);}
 // weather cycle: clear -> rain shower -> rainbow -> clear
 weatherT-=dt;
 if(weatherT<=0){
 if(weather==='clear'&&Math.random()<.35){weather='wind';weatherT=20;
  say('起风啦！顺风跑得快，逆风费点劲，船也会被推。',5);}
 else if(weather==='clear'){weather='rain';weatherT=17;say('下起太阳雨啦，鱼儿咬钩更快！',5);}
 else if(weather==='rain'){weather='rainbow';weatherT=22;say('雨停了，群岛上空挂起彩虹！',5);}
 else{weather='clear';weatherT=70+Math.random()*50;}}
 // lantern festival at Coral Market: fireworks, sky lanterns, +50% market pay
 festivalT-=dt;
 if(festivalT<=0){if(!festivalOn&&darkness()<.18){festivalT=8;}else{festivalOn=!festivalOn;festivalT=festivalOn?45:105;
 if(festivalOn){say('潮汐灯会开始啦！把心愿写在小灯上顺退潮放出去——送到集市的单 +50%！',8);
 toasts.push({text:['阿潮：许个愿吧，别太大的，潮水搬不动。','珊珊：小灯不要钱，灯会的小灯不要钱！','团团：喵。（翻译：我的愿望是每天有鱼。）'][Math.floor(Math.random()*3)],t:0});}
 else say('潮汐灯会散场，夜空还留着小灯的影子。',5);}}
 if(festivalOn&&Math.random()<dt*1.5&&fireworks.length<7){
 const M=byId('market');
 fireworks.push({x:M.x+(Math.random()-.5)*560,y:M.y-190-Math.random()*150,t:0,
  col:['#ffd166','#ff8fab','#7bf1a8','#48cae4','#cdb4db'][Math.floor(Math.random()*5)]});
 if(Math.hypot(player.x-M.x,player.y-M.y)<900)sfx.firework();}
 for(let i=fireworks.length-1;i>=0;i--){fireworks[i].t+=dt;
 if(fireworks[i].t>1.25)fireworks.splice(i,1);}
 if(buffT>0)buffT-=dt;
 updateEncounters(dt);
 if(atkCd>0)atkCd-=dt;if(atkAnim>0)atkAnim-=dt;if(hurtCd>0)hurtCd-=dt;
 // tide slimes: keep a few roaming near the courier, chase when close
 if(monsters.length<6&&Math.random()<dt*.5){
 const a=Math.random()*6.283,r=420+Math.random()*260;
 const x=player.x+Math.cos(a)*r,y=player.y+Math.sin(a)*r;
 if(x>60&&y>60&&x<WORLD-60&&y<WORLD-60&&ground(x,y)>sea()+.02&&
   LANDMARKS.every(L=>Math.hypot(x-L.x,y-L.y)>130)){
  const kind=['crab','gull','jelly'][Math.floor(Math.random()*3)];
  const hp=kind==='gull'?1:kind==='crab'?2:3;
  monsters.push({x,y,hp,maxHp:hp,kind,face:1,walk:Math.random()*9,t:Math.random()*3,tx:x,ty:y,flash:0});}}
 const foes=boss&&boss.hp>0?[...monsters,boss]:monsters;
 const panelPaused=dialogue||shopOpen||cookOpen||achOpen||!!indoor; // reading/shopping is safe: foes hold still
 for(const m of foes){if(m.flash>0)m.flash-=dt;if(panelPaused)continue;
 const dx=player.x-m.x,dy=player.y-m.y,d=Math.hypot(dx,dy);
 const isBoss=m===boss;
 const aggro=isBoss?(m.enraged?460:340):250,sp=isBoss?(m.state==='charge'?(m.enraged?330:235):(m.enraged?118:m.calmT>0?34:62)):(d<aggro?(m.kind==='gull'?150:m.kind==='jelly'?52:96):34);
 if(isBoss){m.chargeT-=dt;
  if(m.warnT>0){m.warnT-=dt;
   if(m.warnT<=0){m.enraged=true;m.enrageT=m.maxHp<=8?18:25;m.chargeT=.4;
    shake=Math.max(shake,10);floater(m.x,m.y-120,m.name+'狂暴!!','#e63946');
    say(m.name+'狂暴啦！躲进屋子！关门等它砸累，力竭时双倍伤害！',8);
    monsters.length=0;}} // minions flee the rage
  if(m.enraged){m.enrageT-=dt*(indoor?6:1);
   if(m.enrageT<=0){m.enraged=false;m.calmT=6;m.state='idle';m.chargeT=3;
    floater(m.x,m.y-110,m.name+'累了…','#7bf1a8');
    say(m.name+'狂暴累了，动作变慢——趁现在反击！',7);}}
  if(m.calmT>0)m.calmT-=dt;
  if(m.state==='idle'&&d<aggro&&m.chargeT<=0){m.state='windup';m.t=m.enraged?.32:.55;}
  else if(m.state==='windup'){m.t-=dt;if(m.t<=0){m.state='charge';m.t=.62;
   m.cx=dx/(d||1);m.cy=dy/(d||1);}}
  else if(m.state==='charge'){m.t-=dt;const cs=m.enraged?330:235;m.x+=m.cx*cs*dt;m.y+=m.cy*cs*dt;
   if(m.t<=0){m.state='idle';m.chargeT=m.enraged?1.2:2.6;}}
  if(m.state!=='charge'&&!(m.warnT>0)&&d<aggro&&d>54){m.x+=dx/d*sp*dt;m.y+=dy/d*sp*dt;m.walk+=dt*8;}}
 else if(d<aggro&&d>40){m.x+=dx/d*sp*dt;m.y+=dy/d*sp*dt;m.walk+=dt*10;}
 else{m.t-=dt;if(m.t<=0){m.t=2+Math.random()*2;
   m.tx=m.x+(Math.random()-.5)*220;m.ty=m.y+(Math.random()-.5)*220;}
  const wx=m.tx-m.x,wy=m.ty-m.y,wd=Math.hypot(wx,wy);
  if(wd>8&&ground(m.x+wx/wd*sp*dt,m.y+wy/wd*sp*dt)>sea()){m.x+=wx/wd*sp*dt;m.y+=wy/wd*sp*dt;m.walk+=dt*7;}}
 if(Math.abs(dx)>6)m.face=dx<0?-1:1;
 // touch damage (gentle: knockback + brief invulnerability)
 if(d<(isBoss?58:40)&&hurtCd<=0&&!player.boat&&!indoor){hurtCd=isBoss&&m.enraged?.8:1.1;
  if(!isBoss&&m.kind==='gull'){const stolen=Math.min(5,coins);coins-=stolen;m.stolen=(m.stolen||0)+stolen;
  floater(player.x,player.y-84,'被海鸥抢走 '+stolen+'!打它抢回来','#e63946');}
  if(!isBoss&&m.kind==='jelly'){buffKind='slow';buffT=2;}
  playerHP-=(isBoss&&m.enraged&&m.maxHp>8)?2:1;shake=Math.max(shake,7);
  sfx.hurt();burst(player.x,player.y-30,'#e63946',22,150);
  floater(player.x,player.y-84,'-1','#e63946');
  player.vx+=dx/(d||1)*-260;player.vy+=dy/(d||1)*-260;
  if(playerHP<=0){playerHP=playerMaxHP;player.x=1286;player.y=1424;player.boat=false;
  say('被撞晕啦……团团把你拖回驿站。残片和金币都在，放心，吃碗海鲜粥再战！',8);}
  else say('受伤了！剩余生命 x'+playerHP+'，按 '+(isTouch()?'「攻击」':'J')+' 反击，海鲜粥可回血。',4);}}
 for(let i=monsters.length-1;i>=0;i--)
 if(Math.hypot(monsters[i].x-player.x,monsters[i].y-player.y)>1100)monsters.splice(i,1);
 // pet cat trots after the courier (rides in the boat when sailing)
 const ptx=player.x-38*player.face,pty=player.y+(player.boat?-2:16);
 const pdx=ptx-pet.x,pdy=pty-pet.y,pd=Math.hypot(pdx,pdy);
 pet.moving=pd>26;
 if(pd>190){pet.x=ptx;pet.y=pty;} // catch-up teleport if left far behind
 else if(pet.moving){const sp=Math.min(320,90+pd*1.7);
 pet.x+=pdx/pd*sp*dt;pet.y+=pdy/pd*sp*dt;pet.walk+=dt*13;
 if(Math.abs(pdx)>8)pet.face=pdx<0?-1:1;}
 if(Math.random()<dt*.012){sfx.meow();
 particles.push({x:pet.x,y:pet.y-30,vx:0,vy:-26,life:1.2,t:0,col:'#ff8fab',r:4});}
 // animals wander around home, pecking / sidling
 for(const a of animals){a.t-=dt;
 if(a.t<=0){a.t=1.6+Math.random()*2.6;
  a.tx=a.hx+(Math.random()-.5)*130;a.ty=a.hy+(Math.random()-.5)*130;}
 const dx=a.tx-a.x,dy=a.ty-a.y,d=Math.hypot(dx,dy);
 if(d>6){const sp=a.kind==='crab'?26:38;
  const nx2=a.x+dx/d*sp*dt,ny2=a.y+dy/d*sp*dt,ge=ground(nx2,ny2);
  const ok=a.kind==='chicken'?ge>sea()+.01:a.kind==='crab'?ge<sea()+.09:ge>sea()-.06;
  if(ok){a.x=nx2;a.y=ny2;}else a.t=0;
  if(Math.abs(dx)>4)a.face=dx<0?-1:1;}}
 // villagers stroll the paths between landmarks
 for(const v of villagers){const A=byId(v.a),B=byId(v.b);
 if(isNight()){const hx=A.x+70,hy=A.y+58,dx=hx-v.x,dy=hy-v.y,dd=Math.hypot(dx,dy);
  v.sleeping=dd<14;
  if(!v.sleeping){v.x+=dx/dd*74*dt;v.y+=dy/dd*74*dt;v.walk+=dt*9;
   if(Math.abs(dx)>2)v.face=dx<0?-1:1;}
  continue;}
 v.sleeping=false;
 v.f+=v.dir*dt*46/Math.hypot(B.x-A.x,B.y-A.y);
 if(v.f>1){v.f=1;v.dir=-1;}if(v.f<0){v.f=0;v.dir=1;}
 let nx=A.x+(B.x-A.x)*v.f,ny=A.y+(B.y-A.y)*v.f;
 if(ground(nx,ny)<sea()-.015){ // sidestep around deep water instead of wading through
  const px2=-(B.y-A.y),py2=(B.x-A.x),pl=Math.hypot(px2,py2)||1;
  for(const off of[70,-70,130,-130]){
  const tx=nx+px2/pl*off,ty=ny+py2/pl*off;
  if(ground(tx,ty)>=sea()-.015){nx=tx;ny=ty;break;}}}
 if(Math.abs(nx-v.x)>1)v.face=nx<v.x?-1:1;
 v.x=nx;v.y=ny;v.walk+=dt*9;}
 // crops ripen
 for(const c of crops)if(c.grow<1)c.grow=Math.min(1,c.grow+dt/46);
 // fishing timers (walking away reels in automatically)
 if(fishing.state!=='idle'&&fishing.spot&&
  Math.hypot(player.x-fishing.spot.x,player.y-fishing.spot.y)>95){
 fishing.state='idle';say('走远了，自动收竿。',3);}
 if(fishing.state==='wait'){fishing.t-=dt;
 if(fishing.t<=0){fishing.state='bite';fishing.t=1.25;sfx.bite();
  floater(fishing.spot.bx,fishing.spot.by-34,'咬钩!','#e63946');
  burst(fishing.spot.bx,fishing.spot.by,'#eafaf1',14,80);}}
 else if(fishing.state==='bite'){fishing.t-=dt;
 if(fishing.t<=0){fishing.state='idle';say('鱼跑了……再抛一竿试试。',4);}}
 // sky lanterns rise at dusk / night from the market and post
 if((darkness()>.14||festivalOn)&&Math.random()<dt*(festivalOn?2.2:.55)&&skyLanterns.length<(festivalOn?44:26)){
 const L=Math.random()<.6?byId('market'):byId('post');
 skyLanterns.push({x:L.x+(Math.random()-.5)*260,y:L.y-40-Math.random()*60,
  vy:-(13+Math.random()*10),ph:Math.random()*9,life:26});}
 for(let i=skyLanterns.length-1;i>=0;i--){const l=skyLanterns[i];
 l.y+=l.vy*dt;l.x+=Math.sin(t*.8+l.ph)*9*dt+4*dt;l.life-=dt;
 if(l.life<=0)skyLanterns.splice(i,1);}
 // fish leap and dolphins arc in open water near the camera
 if(Math.random()<dt*.5&&jumpFish.length<5){
 const x=cam.x+(Math.random()-.5)*760,y=cam.y+(Math.random()-.5)*520;
 if(isWater(x,y))jumpFish.push({x,y,t:0,face:Math.random()<.5?-1:1});}
 for(let i=jumpFish.length-1;i>=0;i--){jumpFish[i].t+=dt;
 if(jumpFish[i].t>.85)jumpFish.splice(i,1);}
 if(Math.random()<dt*.14&&dolphins.length<3){
 const x=cam.x+(Math.random()-.5)*820,y=cam.y+(Math.random()-.5)*560;
 if(ground(x,y)<sea()-.12)dolphins.push({x,y,t:0,face:Math.random()<.5?-1:1});}
 for(let i=dolphins.length-1;i>=0;i--){dolphins[i].t+=dt;
 if(dolphins[i].t>1.5)dolphins.splice(i,1);}}
function step(now){requestAnimationFrame(step);
 const dt=shotFreeze?.016:Math.min(.05,(now-last)/1000);last=now;t+=dt;if(!shotFreeze)msgT-=dt;groundCd-=dt;
 if(!shotFreeze)dayT=(dayT+dt/240)%1;
 if(!shotFreeze)tide+=tideDir*dt/42;if(tide>1){tide=1;tideDir=-1;say('满潮！浅滩全淹，水流最急。',4);}
 if(tide<0){tide=0;tideDir=1;say('退潮了，滩涂小路露出来了。',4);}
 // quest timers & fragile wear
 for(const q of (shotFreeze||dialogue||shopOpen||cookOpen||achOpen||indoor)?[]:quests){
 const fighting=boss&&Math.hypot(player.x-boss.x,player.y-boss.y)<380;
 if(q.type==='timed'&&q.deadline>0&&!fighting)q.deadline-=dt;
 if(q.type==='fragile'&&!player.boat&&isWater(player.x,player.y)&&player.moving)
  q.integrity=Math.max(15,q.integrity-dt*7);}
 let ax=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0)+joyVec.x;
 let ay=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0)+joyVec.y;
 if(mouse.down&&!dialogue&&!shopOpen){const dx=mouse.x-innerWidth/2,dy=mouse.y-innerHeight/2,d=Math.hypot(dx,dy);
 if(d>34){ax=dx/d;ay=dy/d;}}
 if(dialogue||shopOpen||achOpen||cookOpen||shotFreeze){ax=ay=0;}
 if(indoor&&!shotFreeze){ // walk the room; safe: foes wait outside, timers rest
  const mm=Math.hypot(ax,ay);player.moving=mm>.12&&!dialogue&&!shopOpen;
  if(player.moving){indoorX+=ax/(mm||1)*190*dt;indoorY+=ay/(mm||1)*170*dt;
   if(Math.abs(ax)>.1)player.face=ax<0?-1:1;player.walk+=dt*11;}
  indoorX=Math.max(-262,Math.min(262,indoorX));
  indoorY=Math.max(-6,Math.min(168,indoorY));
  if(indoorX<-150&&indoorY>70){healT+=dt; // bed corner: rest & heal
   if(healT>1.6&&playerHP<playerMaxHP){healT=0;playerHP++;sfx.heart();
    floater(player.x,player.y-80,'休息回血 +1','#7bf1a8');}}
  else healT=0;
  updateLife(dt);
  shake*=Math.exp(-dt*7);if(shake<.15)shake=0;
  if(toasts.length){toasts[0].t+=dt;if(toasts[0].t>4.5)toasts.shift();}
  draw();return;}
 const inW=isWater(player.x,player.y);
 const heavy=quests.some(q=>q.type==='heavy')?.72:1;
 let speed=(player.boat?345*(1+up.sail*.22)*(.88+.38*tide): // high tide = faster sailing, low tide = slow shallows
  (inW?92:238*(1+up.boots*.18))*heavy)*(buffKind==='speed'&&buffT>0?1.25:buffKind==='slow'&&buffT>0?.6:1);
 const m=Math.hypot(ax,ay);
 if(!shotFreeze)player.moving=m>.12;
 {const s=player.moving?speed*Math.min(1,m):0;
 const tvx=player.moving?ax/(m||1)*s:0,tvy=player.moving?ay/(m||1)*s:0;
 const k=1-Math.exp(-dt*(player.boat?3.2:inW?5:11)); // smooth accel / glide stop
 player.vx+=(tvx-player.vx)*k;player.vy+=(tvy-player.vy)*k;
 if(player.moving){if(Math.abs(ax)>.1)player.face=ax<0?-1:1;
  player.walk+=dt*(player.boat?2:11);
  if(!player.boat&&!inW&&Math.random()<.22) // kicked-up dust on land
  particles.push({x:player.x+(Math.random()-.5)*16,y:player.y+18,vx:-player.vx*.08,vy:-12,
   life:.5,t:0,col:'rgba(220,190,140,.65)',r:2.6});}}
 // tidal current pushes anything afloat / wading
 if(weather==='wind'&&!shotFreeze){player.vx+=Math.sin(t*.7)*46*dt*3;
 if(player.moving&&Math.random()<.3)particles.push({x:player.x-60,y:player.y-30+Math.random()*50,
  vx:190,vy:Math.sin(t*3)*24,life:.55,t:0,col:'rgba(255,207,221,.8)',r:2.6});}
 if(inW){const cur=(tideDir>0?1:-1)*(26+54*tide);
 player.vx+=cur*dt*3.2;player.vy+=cur*.35*dt*3.2;}
 let nx=player.x+player.vx*dt,ny=player.y+player.vy*dt;
 if(player.boat&&!isWater(nx,ny)){ // run aground
 if(groundCd<=0){groundCd=1.2;shake=Math.max(shake,7);sfx.aground();burst(player.x,player.y+14,'#e9d8a6',16,90);
  const f=quests.find(q=>q.type==='fragile');
  if(f){f.integrity=Math.max(15,f.integrity-14);say('搁浅了！易碎包裹完好度 -14%（剩 '+Math.round(f.integrity)+'%）');}
  else say('搁浅！往深水方向退。');}
 if(isWater(nx,player.y))ny=player.y;else if(isWater(player.x,ny))nx=player.x;
 else{nx=player.x;ny=player.y;}}
 player.x=Math.max(40,Math.min(WORLD-40,nx));player.y=Math.max(40,Math.min(WORLD-40,ny));
 if(player.boat&&player.moving&&Math.random()<.55)
 particles.push({x:player.x-player.face*30,y:player.y+16,vx:-player.vx*.14,vy:8,life:1.1,t:0,col:'rgba(255,255,255,.75)',r:3+Math.random()*4});
 if(!player.boat&&inW&&player.moving&&Math.random()<.4)
 particles.push({x:player.x+(Math.random()-.5)*22,y:player.y+14,vx:0,vy:-14,life:.6,t:0,col:'rgba(200,240,255,.8)',r:2.4});
 // collect shoreline shells by walking over them
 if(!shotFreeze)for(const sh of shells){if(sh.taken)continue;
 if(Math.abs(sh.x-player.x)<36&&Math.abs(sh.y-player.y)<36&&
   Math.hypot(sh.x-player.x,sh.y-player.y)<34){sh.taken=true;shellsGot++;coins+=isNight()?6:4;
  sfx.coin();burst(sh.x,sh.y-8,'#ff8fab',14,90);floater(sh.x,sh.y-34,'+4','#ff8fab');
  if(shellsGot%10===0){coins+=25;toasts.push({text:' 收集 '+shellsGot+' 枚贝壳，奖励 +25 金币!',t:0});
  burst(player.x,player.y-40,'#ffd166',30,150);checkAch();}}}
 if(!shotFreeze&&boss&&(boss.enraged||boss.warnT>0)&&!indoor&&!player.boat){
  const nearDoor=nearestLandmark();
  if(nearDoor&&Math.hypot(player.x-nearDoor.x,player.y-nearDoor.y)<76)enterHouse();}
 if(!shotFreeze)updateLife(dt);
 shake*=Math.exp(-dt*7);if(shake<.15)shake=0;
 for(let i=particles.length-1;i>=0;i--){const p=particles[i];p.t+=dt;
 p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=190*dt;if(p.t>p.life)particles.splice(i,1);}
 for(let i=floaters.length-1;i>=0;i--){floaters[i].t+=dt;floaters[i].y-=42*dt;
 if(floaters[i].t>1.7)floaters.splice(i,1);}
 if(toasts.length){toasts[0].t+=dt;if(toasts[0].t>4.5)toasts.shift();} // queue: only the front toast ages
 if(!shotFreeze){cam.x+=(player.x-cam.x)*.065;cam.y+=(player.y-cam.y)*.065;}
 draw();}
