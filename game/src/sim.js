// Tide Courier — simulation step: movement, tide cycle, day/night, currents, particles, camera.
"use strict";
// ---------- simulation ----------
let cam={x:player.x,y:player.y},last=performance.now();
const birds=Array.from({length:16},()=>({x:rnd()*WORLD,y:rnd()*WORLD,s:.5+rnd()*.7,ph:rnd()*9}));
const clouds=Array.from({length:12},()=>({x:rnd()*WORLD,y:rnd()*WORLD,s:120+rnd()*220,v:4+rnd()*7}));
const flies=[];for(let i=0;i<400&&flies.length<16;i++){const x=rnd()*WORLD,y=rnd()*WORLD;
 if(ground(x,y)>.56)flies.push({x,y,ph:rnd()*9,c:['#ff8fab','#ffd166','#cdb4db','#7bf1a8'][i%4]});}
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
 shake*=Math.exp(-dt*7);if(shake<.15)shake=0;
 for(let i=particles.length-1;i>=0;i--){const p=particles[i];p.t+=dt;
  p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=190*dt;if(p.t>p.life)particles.splice(i,1);}
 for(let i=floaters.length-1;i>=0;i--){floaters[i].t+=dt;floaters[i].y-=42*dt;
  if(floaters[i].t>1.7)floaters.splice(i,1);}
 for(let i=toasts.length-1;i>=0;i--){toasts[i].t+=dt;if(toasts[i].t>4.5)toasts.splice(i,1);}
 if(!shotFreeze){cam.x+=(player.x-cam.x)*.065;cam.y+=(player.y-cam.y)*.065;}
 draw();}
