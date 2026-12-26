// Tide Courier — quests and economy: parcel types, story/free deliveries, shop, achievements, sound.
"use strict";
// tiny WebAudio sound set (own synth, no assets); starts on first user gesture, M mutes
let audioCtx=null,muted=false;
function ensureAudio(){if(!audioCtx){try{audioCtx=new (window.AudioContext||window.webkitAudioContext)();}catch(e){}}
 if(audioCtx&&audioCtx.state==='suspended')audioCtx.resume();}
function tone(freq,dur=.14,type='sine',vol=.16,delay=0){if(!audioCtx||muted)return;
 const t0=audioCtx.currentTime+delay,o=audioCtx.createOscillator(),g=audioCtx.createGain();
 o.type=type;o.frequency.setValueAtTime(freq,t0);
 g.gain.setValueAtTime(vol,t0);g.gain.exponentialRampToValueAtTime(.001,t0+dur);
 o.connect(g).connect(audioCtx.destination);o.start(t0);o.stop(t0+dur+.02);}
const sfx={
 pickup(){tone(660,.12,'triangle');tone(880,.16,'triangle',.14,.08);},
 deliver(){[523,659,784,1047].forEach((f,i)=>tone(f,.18,'triangle',.15,i*.09));},
 coin(){tone(1319,.1,'square',.06);tone(1760,.16,'square',.05,.07);},
 buy(){tone(784,.12,'triangle');tone(1175,.2,'triangle',.14,.09);},
 board(){tone(392,.2,'sine',.14);tone(587,.26,'sine',.12,.12);},
 aground(){tone(147,.25,'sawtooth',.1);},
 achieve(){[659,784,988,1319].forEach((f,i)=>tone(f,.22,'triangle',.14,i*.11));},
 bell(){tone(1047,.9,'sine',.12);tone(1568,.7,'sine',.05,.02);},
 splash(){tone(300,.18,'sine',.1);tone(210,.22,'sine',.08,.06);},
 bite(){tone(1568,.1,'square',.07);tone(1568,.1,'square',.07,.14);},
 harvest(){tone(880,.12,'triangle');tone(1175,.16,'triangle',.13,.07);},
 treasure(){[784,988,1175,1568,2093].forEach((f,i)=>tone(f,.22,'triangle',.14,i*.09));},
 meow(){tone(740,.16,'sine',.07);tone(988,.2,'sine',.06,.1);}};
function say(m,dur=6){msg=m;msgT=dur;}
function burst(x,y,col,n=26,sp=130){for(let i=0;i<n;i++){const a=Math.random()*6.283,v=sp*(.3+Math.random());
 particles.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-60,life:.9+Math.random()*.7,t:0,col,r:2.5+Math.random()*3.5});}}
function floater(x,y,text,col='#ffd166'){floaters.push({x,y,text,col,t:0});}
function checkAch(){for(const a of ACH)if(!achDone.has(a.id)&&a.test()){achDone.add(a.id);
 toasts.push({text:'🏆 成就解锁：'+a.name+' — '+a.desc,t:0});burst(player.x,player.y-40,'#ffd166',34,160);sfx.achieve();}}
const TYPE={
 normal:{label:'普通',icon:'📦',mult:1},
 timed:{label:'限时',icon:'⏰',mult:1.8},
 fragile:{label:'易碎',icon:'🍶',mult:1.6},
 heavy:{label:'重货',icon:'🏋️',mult:1.5}};
function makeQuest(from,to,item,type,story){
 const dist=Math.hypot(from.x-to.x,from.y-to.y);
 const q={from,to,item,type,story:!!story,dist,
  reward:Math.round((18+dist/38)*TYPE[type].mult),
  integrity:100,deadline:type==='timed'?dist/150+26:0};
 return q;}
function offerQuest(near){
 floater(near.x,near.y-86,'📦 接单!','#7bf1a8');burst(near.x,near.y-40,'#7bf1a8',16,100);
 if(storyIdx<STORY.length&&STORY[storyIdx].from===near.id&&!quests.some(q=>q.story)){
  const s=STORY[storyIdx];
  quests.push(makeQuest(near,byId(s.to),s.item,s.type,true));
  dialogue={lines:s.open.slice(),i:0};sfx.pickup();return;}
 const dests=LANDMARKS.filter(L=>L!==near);
 const to=dests[Math.floor(Math.random()*dests.length)];
 const roll=Math.random();
 const type=roll<.45?'normal':roll<.65?'timed':roll<.85?'fragile':'heavy';
 const q=makeQuest(near,to,PARCELS[Math.floor(Math.random()*PARCELS.length)],type,false);
 quests.push(q);
 sfx.pickup();say(TYPE[type].icon+' 接下【'+TYPE[type].label+'】'+q.item+' → '+to.name+'，报酬 '+q.reward+' 金币'+
     (type==='timed'?'，限时 '+Math.ceil(q.deadline)+' 秒！':type==='fragile'?'，别泡水别磕碰！':type==='heavy'?'，背着它走得慢。':''),7);}
function deliver(q,near){
 quests=quests.filter(x=>x!==q);delivered++;
 let pay=q.reward,note='';
 if(q.type==='fragile'){const f=q.integrity/100;pay=Math.round(pay*(0.4+0.6*f));
  note='（完好度 '+Math.round(q.integrity)+'%，实付 '+pay+'）';}
 if(q.type==='timed'&&q.deadline<=0){pay=Math.round(pay*.5);note='（超时，报酬减半）';}
 // delivery streak: chained deliveries within 90s earn a growing bonus
 streak=(t-lastDeliverT<90)?streak+1:1;lastDeliverT=t;
 const bonus=streak>=2?Math.min(30,(streak-1)*6):0;
 if(bonus){pay+=bonus;note+=' 🔥连送x'+streak+' 奖励+'+bonus;}
 coins+=pay;shake=Math.max(shake,5);sfx.deliver();sfx.coin();if(near.id==='bell')sfx.bell();
 burst(near.x,near.y-30,'#ffd166',44,190);burst(near.x,near.y-30,'#7bf1a8',24,130);
 burst(player.x,player.y-40,'#ff8fab',18,120);
 floater(player.x,player.y-78,'+'+pay+' 🪙');
 if(streak>=2)floater(player.x,player.y-108,'🔥 连送 x'+streak,'#ff8c42');
 say('✅ 送达 '+q.item+' 到 '+near.name+'！+'+pay+' 金币 '+note+'（累计 '+delivered+' 单）',7);
 if(q.story){dialogue={lines:STORY[storyIdx].done.slice(),i:0};storyIdx++;}
 if(delivered>=3&&!player.hasBoat){player.hasBoat=true;
  saysBoat();
  burst(player.x,player.y-40,'#48cae4',40,180);}
 if(delivered===5)say('🏆 五单达成，你已是群岛小有名气的信使！继续接单赚钱升级吧。',8);
 checkAch();}
function saysBoat(){say(isTouch()?'⛵ 站长送你一艘帆船！到水边点「上船」，跨海送货。':'⛵ 站长送你一艘帆船！到水边按 SPACE 上船，跨海送货。',8);}
function nearestLandmark(){return LANDMARKS.find(L=>Math.hypot(player.x-L.x,player.y-L.y)<95);}
// ---------- v6 life systems: fishing / harvest / treasure (E or F) ----------
const FISH=[{name:'银鳞小鱼',icon:'🐟',coins:12,w:.45},{name:'珊瑚鲷',icon:'🐠',coins:26,w:.3},
 {name:'月光鳗',icon:'🐡',coins:48,w:.17},{name:'金鳞锦鲤',icon:'✨🐟',coins:120,w:.08}];
function nearFishSpot(){return fishSpots.find(s=>Math.hypot(player.x-s.x,player.y-s.y)<62);}
function nearTreasure(){return treasures.find(T=>!T.dug&&Math.hypot(player.x-T.x,player.y-T.y)<52);}
function nearCrop(){return crops.find(c=>c.grow>=1&&Math.hypot(player.x-c.x,player.y-c.y)<48);}
function contextAction(){ // returns true if E/F did a life-system action
 if(fishing.state==='bite'){ // reel it in!
  fishing.state='idle';let roll=Math.random(),fish=FISH[0];
  for(const f of FISH){if(roll<f.w){fish=f;break;}roll-=f.w;}
  fishGot++;coins+=fish.coins;sfx.splash();sfx.coin();
  burst(fishing.spot.bx,fishing.spot.by-10,'#48cae4',26,140);
  burst(player.x,player.y-46,'#ffd166',18,120);
  floater(player.x,player.y-84,fish.icon+' '+fish.name+' +'+fish.coins+' 🪙','#48cae4');
  say('🎣 钓上了【'+fish.name+'】！卖给集市 +'+fish.coins+' 金币（累计 '+fishGot+' 条）',6);
  checkAch();return true;}
 if(fishing.state==='wait'){fishing.state='idle';say('收竿了。鱼儿还在水里等你。',3);return true;}
 const tr=nearTreasure();
 if(tr){tr.dug=true;treasureGot++;const loot=90+Math.floor(Math.random()*90);
  coins+=loot;shake=Math.max(shake,5);sfx.treasure();
  burst(tr.x,tr.y-24,'#ffd166',52,200);burst(tr.x,tr.y-24,'#ff8fab',26,150);
  floater(tr.x,tr.y-76,'💎 宝藏 +'+loot+' 🪙');
  say('💎 挖到埋藏的宝箱！+'+loot+' 金币（已找到 '+treasureGot+'/6 处，地图上有 ✕ 标记）',7);
  checkAch();return true;}
 const crop=nearCrop();
 if(crop){crop.grow=0;harvestGot++;
  const pay=crop.kind==='pumpkin'?16:crop.kind==='wheat'?11:14;
  const icon=crop.kind==='pumpkin'?'🎃':crop.kind==='wheat'?'🌾':'🍓';
  coins+=pay;sfx.harvest();burst(crop.x,crop.y-16,'#79c74f',22,120);
  floater(crop.x,crop.y-52,icon+' 收获 +'+pay+' 🪙','#79c74f');
  say(icon+' 收获一份'+(crop.kind==='pumpkin'?'南瓜':crop.kind==='wheat'?'小麦':'浆果')+
      ' +'+pay+' 金币（累计收获 '+harvestGot+' 份，作物会慢慢再长）',5);
  checkAch();return true;}
 const spot=nearFishSpot();
 if(spot&&!player.boat){fishing.state='wait';fishing.spot=spot;
  fishing.t=(weather==='rain'?1.2:2)+Math.random()*3.2;sfx.splash();
  burst(spot.bx,spot.by,'#a8dadc',12,70);
  say('🎣 抛竿啦……盯着浮漂，鱼咬钩冒 ❗ 时立刻按 '+(isTouch()?'「互动」':'E/F')+' 收竿！',6);
  return true;}
 return false;}
function contextHint(){ // short prompt for HUD, or null
 if(fishing.state==='bite')return '❗ 咬钩了！按 '+(isTouch()?'「互动」':'E/F')+' 收竿！';
 if(fishing.state==='wait')return '🎣 等鱼咬钩……（再按一次收竿）';
 if(nearTreasure())return '✕ 这里埋着东西！按 '+(isTouch()?'「互动」':'E/F')+' 挖宝';
 if(nearCrop())return '✨ 作物熟了！按 '+(isTouch()?'「互动」':'E/F')+' 收获';
 if(nearFishSpot()&&!player.boat)return '🎣 钓鱼点：按 '+(isTouch()?'「互动」':'E/F')+' 抛竿';
 return null;}
function interact(){
 if(dialogue){dialogue.i++;if(dialogue.i>=dialogue.lines.length)dialogue=null;return;}
 if(shopOpen||achOpen){shopOpen=achOpen=false;return;}
 const nearLm=nearestLandmark();
 // E prefers the landmark when standing right at it (接单/交付), so a nearby
 // fishing pier or ripe crop never steals the interaction; F always does life actions.
 if(!(nearLm&&Math.hypot(player.x-nearLm.x,player.y-nearLm.y)<64)&&contextAction())return;
 const near=nearLm;
 if(!near){say(quests.length?'跟着金色路线去目的地，或点 🗺️ 看地图。':isTouch()?'去任意地标点「互动」接包裹；驿站有商店。岸边能钓鱼，农田能收获。':'去任意地标按 E 接包裹；驿站按 B 开商店。岸边按 F 钓鱼，农田收获，✕ 处挖宝。');return;}
 const q=quests.find(q=>q.to===near);
 if(q){deliver(q,near);return;}
 if(quests.length>=capacity()){say('🎒 背包满了（'+quests.length+'/'+capacity()+'）。先送完，或去驿站商店升级大背包。');return;}
 offerQuest(near);}
function tryBoard(){
 if(dialogue||shopOpen)return;
 if(!player.hasBoat){say('还没有船——先送满 3 单，站长会送你一艘。');return;}
 if(player.boat){
  if(!isWater(player.x,player.y)){player.boat=false;say('上岸啦。');burst(player.x,player.y,'#a8dadc',14,80);}
  else say(isTouch()?'先把船开到浅滩岸边，再点「上船」下船。':'先把船开到浅滩岸边，再按 SPACE 下船。');}
 else if(isWater(player.x,player.y)||isWater(player.x+34*player.face,player.y)||isWater(player.x,player.y+34)){
  player.boat=true;sfx.board();say(isTouch()?'⛵ 扬帆！摇杆掌舵，靠岸点「上船」。涨潮时水流会推船。':'⛵ 扬帆！WASD 掌舵，SPACE 靠岸。涨潮时水流会推船。');}
 else say(isTouch()?'站到水边再点「上船」。':'站到水边再按 SPACE 上船。');}
function buy(i){const s=SHOP[i],lv=up[s.key];
 if(lv>=3){say(s.name+' 已满级。');return;}
 const price=s.prices[lv];
 if(coins<price){say('金币不够：'+s.name+' 需要 '+price+'，你有 '+coins+'。多送几单吧。');return;}
 coins-=price;up[s.key]++;sfx.buy();burst(player.x,player.y-40,'#7bf1a8',30,150);
 floater(player.x,player.y-80,s.icon+' '+s.name+' Lv.'+up[s.key],'#7bf1a8');
 say('✅ 购入 '+s.icon+s.name+' Lv.'+up[s.key]+'（-'+price+' 金币）');checkAch();}
