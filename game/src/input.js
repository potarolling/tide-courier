// Tide Courier — input: keyboard, mouse steering, touch joystick and buttons.
"use strict";
// ---------- input ----------
const keys={};
addEventListener('keydown',e=>{const k=e.key.toLowerCase();keys[k]=true;ensureAudio();
 if(e.repeat)return; // discrete actions fire once per press, not per auto-repeat
 if(k==='m'){muted=!muted;say(muted?' 已静音（M 恢复）':' 声音开启');}
 if(e.key===' '){e.preventDefault();tryBoard();}
 if(k==='e')interact();
 if(k==='g')enterHouse();
 if(k==='j'||k==='k')attack();
 if(k==='f'){if(dialogue||shopOpen||achOpen||cookOpen)interact();
  else if(!contextAction())say('岸边钓鱼点抛竿 · 熟作物收获 · ✕标记处挖宝（E/F 都行）',5);}
 if(k==='c'&&!dialogue){if(nearCookPot()||cookOpen){cookOpen=!cookOpen;shopOpen=achOpen=false;}
  else say('篝火锅在驿站和集市旁，带上食材去烹饪。');}
 if(k==='b'&&!dialogue){if(nearestLandmark()===byId('post')||shopOpen){shopOpen=!shopOpen;achOpen=cookOpen=false;}
  else say('商店在驿站（Tide Post），到驿站按 B 打开。');}
 if(k==='h'&&!dialogue){achOpen=!achOpen;shopOpen=cookOpen=false;}
 if(k==='escape'){if(indoor&&!shopOpen&&!achOpen&&!cookOpen)enterHouse();shopOpen=achOpen=cookOpen=false;}
 if(shopOpen&&['1','2','3'].includes(k))buy(+k-1);
 if(cookOpen&&['1','2','3'].includes(k))cook(+k-1);});
addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
let mouse={x:0,y:0,down:false};
cv.addEventListener('mousemove',e=>{mouse.x=e.clientX;mouse.y=e.clientY;});
function shopTap(cx,cy){if((!shopOpen&&!cookOpen)||!isCompact())return false;
 const px=cx*DPR,py=cy*DPR;
 const row=shopRows.find(r=>px>=r.x&&px<=r.x+r.w&&py>=r.y&&py<=r.y+r.h);
 if(row){if(cookOpen)cook(row.i);else buy(row.i);return true;}return false;}
cv.addEventListener('mousedown',e=>{ensureAudio();mouse.x=e.clientX;mouse.y=e.clientY;mouse.down=true;
 if(shopTap(e.clientX,e.clientY))return;
 if(dialogue)interact();});
cv.addEventListener('touchstart',e=>{ensureAudio();
 const tc=e.changedTouches[0];
 if(shopTap(tc.clientX,tc.clientY))e.preventDefault();
 else if(dialogue)interact();},{passive:false});
addEventListener('mouseup',()=>mouse.down=false);
// touch joystick + buttons
const joyVec={x:0,y:0};let joyId=null;
const joyEl=document.getElementById('joy'),knob=document.getElementById('joyKnob');
joyEl.addEventListener('touchstart',e=>{joyId=e.changedTouches[0].identifier;e.preventDefault();},{passive:false});
addEventListener('touchmove',e=>{for(const tc of e.changedTouches)if(tc.identifier===joyId){
 const r=joyEl.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
 const travel=Math.max(20,r.width/2-14);
 let dx=(tc.clientX-cx)/travel,dy=(tc.clientY-cy)/travel;const m=Math.hypot(dx,dy);
 if(m>1){dx/=m;dy/=m;}joyVec.x=dx;joyVec.y=dy;
 const base=(r.width-knob.clientWidth)/2,reach=base-3;
 knob.style.left=(base+dx*reach)+'px';knob.style.top=(base+dy*reach)+'px';}},{passive:true});
addEventListener('touchend',e=>{for(const tc of e.changedTouches)if(tc.identifier===joyId){
 joyId=null;joyVec.x=joyVec.y=0;
 const base=(joyEl.clientWidth-knob.clientWidth)/2;
 knob.style.left=base+'px';knob.style.top=base+'px';}});
const bindBtn=(id,fn)=>{const el=document.getElementById(id);
 el.addEventListener('touchstart',e=>{e.preventDefault();fn();},{passive:false});
 el.addEventListener('click',fn);};
bindBtn('btnE',interact);bindBtn('btnBoat',tryBoard);
const inBtn=document.getElementById('btnIndoor');if(inBtn)bindBtn('btnIndoor',enterHouse);
const atkBtn=document.getElementById('btnAtk');if(atkBtn)bindBtn('btnAtk',attack);
bindBtn('btnShop',()=>{if(nearestLandmark()===byId('post')||shopOpen){shopOpen=!shopOpen;achOpen=cookOpen=false;}
 else say('商店在驿站，到驿站再打开。');});
const mapBtn=document.getElementById('btnMap');
if(mapBtn)mapBtn.addEventListener('click',()=>{mapOpen=!mapOpen;});
const achBtn=document.getElementById('btnAch');
if(achBtn)achBtn.addEventListener('click',()=>{achOpen=!achOpen;shopOpen=cookOpen=false;});
