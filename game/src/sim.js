// Tide Courier — simulation step: movement, tide cycle, day/night, currents, particles, camera.
"use strict";
// ---------- simulation ----------
let cam={x:player.x,y:player.y},last=performance.now();
const birds=Array.from({length:16},()=>({x:rnd()*WORLD,y:rnd()*WORLD,s:.5+rnd()*.7,ph:rnd()*9}));
const clouds=Array.from({length:12},()=>({x:rnd()*WORLD,y:rnd()*WORLD,s:120+rnd()*220,v:4+rnd()*7}));
const flies=[];for(let i=0;i<400&&flies.length<16;i++){const x=rnd()*WORLD,y=rnd()*WORLD;
 if(ground(x,y)>.56)flies.push({x,y,ph:rnd()*9,c:['#ff8fab','#ffd166','#cdb4db','#7bf1a8'][i%4]});}
const skyLanterns=[],jumpFish=[],dolphins=[];
function updateLife(dt){ // v6 ambient life; skipped while a screenshot is frozen
 if(titleT>0)titleT-=dt;
 // weather cycle: clear -> rain shower -> rainbow -> clear
 weatherT-=dt;
 if(weatherT<=0){
  if(weather==='clear'){weather='rain';weatherT=17;say('🌧️ 下起太阳雨啦，鱼儿咬钩更快！',5);}
  else if(weather==='rain'){weather='rainbow';weatherT=22;say('🌈 雨停了，群岛上空挂起彩虹！',5);}
  else{weather='clear';weatherT=70+Math.random()*50;}}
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
  if(d>6){const sp=a.kind==='crab'?26:38;a.x+=dx/d*sp*dt;a.y+=dy/d*sp*dt;
   if(Math.abs(dx)>4)a.face=dx<0?-1:1;}}
 // villagers stroll the paths between landmarks
 for(const v of villagers){const A=byId(v.a),B=byId(v.b);
  v.f+=v.dir*dt*46/Math.hypot(B.x-A.x,B.y-A.y);
  if(v.f>1){v.f=1;v.dir=-1;}if(v.f<0){v.f=0;v.dir=1;}
  const nx=A.x+(B.x-A.x)*v.f,ny=A.y+(B.y-A.y)*v.f;
  if(Math.abs(nx-v.x)>1)v.face=nx<v.x?-1:1;
  v.x=nx;v.y=ny;v.walk+=dt*9;}
 // crops ripen
 for(const c of crops)if(c.grow<1)c.grow=Math.min(1,c.grow+dt/46);
 // fishing timers
 if(fishing.state==='wait'){fishing.t-=dt;
  if(fishing.t<=0){fishing.state='bite';fishing.t=1.25;sfx.bite();
   floater(fishing.spot.bx,fishing.spot.by-34,'❗','#e63946');
   burst(fishing.spot.bx,fishing.spot.by,'#eafaf1',14,80);}}
 else if(fishing.state==='bite'){fishing.t-=dt;
  if(fishing.t<=0){fishing.state='idle';say('🐟 鱼跑了……再抛一竿试试。',4);}}
 // sky lanterns rise at dusk / night from the market and post
 if(darkness()>.14&&Math.random()<dt*.55&&skyLanterns.length<26){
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
 if(!shotFreeze)tide+=tideDir*dt/42;if(tide>1){tide=1;tideDir=-1;say('🌊 满潮！浅滩全淹，水流最急。',4);}
 if(tide<0){tide=0;tideDir=1;say('🌊 退潮了，滩涂小路露出来了。',4);}
 // quest timers & fragile wear
 for(const q of shotFreeze?[]:quests){
  if(q.type==='timed'&&q.deadline>0)q.deadline-=dt;
  if(q.type==='fragile'&&!player.boat&&isWater(player.x,player.y)&&player.moving)
   q.integrity=Math.max(15,q.integrity-dt*7);}
 let ax=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0)+joyVec.x;
 let ay=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0)+joyVec.y;
 if(mouse.down&&!dialogue&&!shopOpen){const dx=mouse.x-innerWidth/2,dy=mouse.y-innerHeight/2,d=Math.hypot(dx,dy);
  if(d>34){ax=dx/d;ay=dy/d;}}
 if(dialogue||shopOpen||achOpen||shotFreeze){ax=ay=0;}
 const inW=isWater(player.x,player.y);
 const heavy=quests.some(q=>q.type==='heavy')?.72:1;
 let speed=player.boat?345*(1+up.sail*.22):(inW?92:238*(1+up.boots*.18))*heavy;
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
 if(inW){const cur=(tideDir>0?1:-1)*(26+54*tide);
  player.vx+=cur*dt*3.2;player.vy+=cur*.35*dt*3.2;}
 let nx=player.x+player.vx*dt,ny=player.y+player.vy*dt;
 if(player.boat&&!isWater(nx,ny)){ // run aground
  if(groundCd<=0){groundCd=1.2;shake=Math.max(shake,7);sfx.aground();burst(player.x,player.y+14,'#e9d8a6',16,90);
   const f=quests.find(q=>q.type==='fragile');
   if(f){f.integrity=Math.max(15,f.integrity-14);say('💥 搁浅了！易碎包裹完好度 -14%（剩 '+Math.round(f.integrity)+'%）');}
   else say('⚠️ 搁浅！往深水方向退。');}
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
     Math.hypot(sh.x-player.x,sh.y-player.y)<34){sh.taken=true;shellsGot++;coins+=4;
   sfx.coin();burst(sh.x,sh.y-8,'#ff8fab',14,90);floater(sh.x,sh.y-34,'🐚 +4','#ff8fab');
   if(shellsGot%10===0){coins+=25;toasts.push({text:'🐚 收集 '+shellsGot+' 枚贝壳，奖励 +25 金币!',t:0});
    burst(player.x,player.y-40,'#ffd166',30,150);checkAch();}}}
 if(!shotFreeze)updateLife(dt);
 shake*=Math.exp(-dt*7);if(shake<.15)shake=0;
 for(let i=particles.length-1;i>=0;i--){const p=particles[i];p.t+=dt;
  p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=190*dt;if(p.t>p.life)particles.splice(i,1);}
 for(let i=floaters.length-1;i>=0;i--){floaters[i].t+=dt;floaters[i].y-=42*dt;
  if(floaters[i].t>1.7)floaters.splice(i,1);}
 for(let i=toasts.length-1;i>=0;i--){toasts[i].t+=dt;if(toasts[i].t>4.5)toasts.splice(i,1);}
 if(!shotFreeze){cam.x+=(player.x-cam.x)*.065;cam.y+=(player.y-cam.y)*.065;}
 draw();}
