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
 meow(){tone(740,.16,'sine',.07);tone(988,.2,'sine',.06,.1);},
 cook(){tone(523,.14,'triangle');tone(659,.14,'triangle',.14,.1);tone(880,.22,'triangle',.15,.2);},
 heart(){tone(1047,.16,'sine',.12);tone(1319,.24,'sine',.1,.1);},
 firework(){tone(196,.3,'sawtooth',.06);tone(1568,.4,'triangle',.08,.16);tone(2093,.5,'sine',.06,.26);},
 swing(){tone(880,.09,'sawtooth',.05);tone(587,.12,'sawtooth',.04,.05);},
 hit(){tone(220,.12,'square',.09);tone(165,.16,'square',.07,.06);},
 hurt(){tone(392,.16,'sawtooth',.1);tone(294,.2,'sawtooth',.08,.09);},
 shard(){[1175,1568,2093].forEach((f,i)=>tone(f,.18,'triangle',.13,i*.08));}};
function say(m,dur=6){msg=m;msgT=dur;}
function burst(x,y,col,n=26,sp=130){for(let i=0;i<n;i++){const a=Math.random()*6.283,v=sp*(.3+Math.random());
 particles.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-60,life:.9+Math.random()*.7,t:0,col,r:2.5+Math.random()*3.5});}}
function floater(x,y,text,col='#ffd166'){floaters.push({x,y,text,col,t:0});}
function checkAch(){for(const a of ACH)if(!achDone.has(a.id)&&a.test()){achDone.add(a.id);
 toasts.push({text:'成就解锁：'+a.name+' — '+a.desc,t:0});burst(player.x,player.y-40,'#ffd166',34,160);sfx.achieve();}}
const TYPE={
 normal:{label:'普通',icon:'parcel',mult:1},
 timed:{label:'限时',icon:'clock',mult:1.8},
 fragile:{label:'易碎',icon:'vase',mult:1.6},
 heavy:{label:'重货',icon:'weight',mult:1.5},
 shard:{label:'残缺',icon:'shard',mult:2.2}};
function makeQuest(from,to,item,type,story){
 const dist=Math.hypot(from.x-to.x,from.y-to.y);
 const q={from,to,item,type,story:!!story,dist,
 reward:Math.round((18+dist/38)*TYPE[type].mult),
 integrity:100,deadline:type==='timed'?dist/150+26:0,frags:0,need:0};
 q.deadlineTotal=q.deadline;q.takenAt=t;
 // every story parcel arrives incomplete; free shard parcels too
 q.need=story?(storyIdx<2?1:storyIdx<6?2:3):(type==='shard'?3:0);
 if(story&&STORY[storyIdx])q.frag=STORY[storyIdx].frag;
 return q;}
function spawnBoss(q){ // shard guardian waits near the destination
 const hp=q.frag?q.frag.bossHp:14;
 let bx=q.to.x+150,by=q.to.y+90;
 for(let a=0;a<24;a++){const x=q.to.x+Math.cos(a/24*6.283)*170,
  y=q.to.y+Math.sin(a/24*6.283)*170;
 if(ground(x,y)>sea()+.01){bx=x;by=y;break;}}
 boss={x:bx,y:by,hp,maxHp:hp,face:-1,walk:0,t:0,chargeT:2.4,state:'idle',
 name:q.frag?q.frag.bossName:'潮汐巨蟹',kind:q.frag?q.frag.boss:'crab',quest:q};
 say('你拿到的是「'+(q.frag?q.frag.have:q.item)+'」，【'+(q.frag?q.frag.miss:'残片')+
   '】被'+boss.name+'叼走了！它在'+q.to.name+'附近，按 '+(isTouch()?'按钮':'J')+' 击败它拼完整。',8);}
function gainFrag(n,x,y,target){const q=(target&&target.frags<target.need)?target:quests.find(q=>q.frags<q.need);if(!q)return;
 q.frags=Math.min(q.need,q.frags+n);sfx.shard();
 floater(x,y-64,'残片 '+q.frags+'/'+q.need,'#cdb4db');
 burst(x,y-30,'#cdb4db',30,160);
 shake=Math.max(shake,6);burst(player.x,player.y-44,'#ffd166',44,200);
 say(q.frags>=q.need?' 拼合完成！【'+q.item+'】完整啦，送到'+q.to.name+'去吧。'
 :' 获得残片 '+q.frags+'/'+q.need+'，还差 '+(q.need-q.frags)+' 块。',6);}
function attack(){if(indoor||atkCd>0||dialogue||shopOpen||cookOpen||achOpen)return;
 atkCd=.38;atkAnim=.22;sfx.swing();
 const targets=boss&&boss.hp>0?[...monsters,boss]:monsters;
 let hitAny=false;
 for(const m of targets){const d=Math.hypot(m.x-player.x,m.y-player.y);
 const reach=m===boss?104:82;
 if(d<reach){hitAny=true;
  if(m===boss&&m.enraged){burst(m.x,m.y-30,'#ffd166',16,140);
   floater(m.x,m.y-84,'铛!狂暴无敌,躲进屋子!','#e63946');continue;}
  m.hp-=(m===boss&&m.calmT>0)?2:1;m.flash=.18;
  const kb=m===boss?26:64;m.x+=(m.x-player.x)/(d||1)*kb;m.y+=(m.y-player.y)/(d||1)*kb;
  burst(m.x,m.y-24,'#ffffff',14,120);floater(m.x,m.y-58,'-1','#ffffff');
  if(m===boss&&m.hp===1&&!m.pleaded){m.pleaded=true;funFlags.surrender++;
  const plea={conch:'别敲了别敲了！壳是租的，敲坏要赔的！',
   gull:'我投降！薯条都给你！……那根是我的午饭，能不能留一半？',
   jelly:'呜呜，我只是觉得残片亮晶晶的……女王的审美有什么错！',
   crab:'老钳子也怕疼啊！残片给你，轻点轻点！'}[m.kind]||'投降投降！';
  floater(m.x,m.y-110,m.name+'：'+plea,'#fff3d0');say(m.name+'求饶：'+plea,5);}
  if(m===boss&&m.hp>0){const teach=m.maxHp<=8;
   const th=teach?[.5]:[.66,.33],stage=m.rageStage||0;
   if(stage<th.length&&m.hp<=m.maxHp*th[stage]&&m.hp>1){
    m.rageStage=stage+1;m.warnT=teach?3.5:2.8;m.state='idle';shake=Math.max(shake,8);sfx.hurt();
    floater(m.x,m.y-120,m.name+'要愤怒了!!','#e63946');
    say('⚠ '+m.name+'愤怒预警！狂暴时打不动它——快跑进最近的屋子躲起来（'+(isTouch()?'跑到门口自动进屋':'按 G 进屋')+'），等它砸累了再出来反击！',9);}}
  if(m.hp<=0)killMonster(m);}}
 if(hitAny)sfx.hit();}
function killMonster(m){burst(m.x,m.y-20,m===boss?'#ffd166':'#7bf1a8',m===boss?70:30,200);
 if(m===boss){bossKills++;shake=Math.max(shake,8);sfx.treasure();
 const loot=40+boss.maxHp*4;coins+=loot;
 floater(m.x,m.y-96,'击败'+m.name+'+'+loot+' 金币');
 gainFrag(m.quest?m.quest.need:3,m.x,m.y,m.quest);boss=null;}
 else{monsters.splice(monsters.indexOf(m),1);coins+=6;
 floater(m.x,m.y-56,'+6 金币','#7bf1a8');
 if(quests.some(q=>q.frags<q.need)&&Math.random()<.55)gainFrag(1,m.x,m.y,boss?boss.quest:null);}
 checkAch();}
function offerQuest(near){
 floater(near.x,near.y-86,'接单!','#7bf1a8');burst(near.x,near.y-40,'#7bf1a8',16,100);
 if(storyIdx<STORY.length&&STORY[storyIdx].from===near.id&&!quests.some(q=>q.story)
   &&quests.some(q=>q.frags<q.need)){say('先把手头残缺包裹的残片抢回来拼完整，再来接剧情单——守卫只有一个，别让它分身。',6);return;}
 if(storyIdx<STORY.length&&STORY[storyIdx].from===near.id&&!quests.some(q=>q.story)){
 const s=STORY[storyIdx];
 const sq=makeQuest(near,byId(s.to),s.item,s.type,true);
 quests.push(sq);spawnBoss(sq);
 dialogue={lines:s.open.concat(storyIdx===0?
  ['阿潮：对了，包裹残缺了一块。目的地附近有'+boss.name+'守着，','阿潮：按 '+(isTouch()?'「攻击」按钮':'J 键')+' 打败它拿回残片，拼完整才能交付。别怕，它很弱。']:[]),i:0};
 sfx.pickup();return;}
 const dests=LANDMARKS.filter(L=>L!==near);
 const to=dests[Math.floor(Math.random()*dests.length)];
 const roll=Math.random();
 let type=roll<.34?'normal':roll<.52?'timed':roll<.68?'fragile':roll<.82?'heavy':'shard';
 if(type==='shard'&&quests.some(q=>q.frags<q.need))type='normal'; // one guardian at a time: never overwrite a live boss
 const q=makeQuest(near,to,PARCELS[Math.floor(Math.random()*PARCELS.length)],type,false);
 quests.push(q);if(q.need>0)spawnBoss(q);
 sfx.pickup();say('接下【'+TYPE[type].label+'】'+q.item+(q.need>0?'（残缺 0/'+q.need+'）':'')+' → '+to.name+'，报酬 '+q.reward+' 金币'+
   (type==='timed'?'，限时 '+Math.ceil(q.deadline)+' 秒！':type==='fragile'?'，别泡水别磕碰！':type==='heavy'?'，背着它走得慢。':''),7);}
function deliver(q,near){
 quests=quests.filter(x=>x!==q);delivered++;if(q.need>0)shardDone++;
 playerHP=Math.min(playerMaxHP,playerHP+1);
 let pay=q.reward,note='';
 if(q.type==='fragile'){const f=q.integrity/100;pay=Math.round(pay*(0.4+0.6*f));
 note='（完好度 '+Math.round(q.integrity)+'%，实付 '+pay+'）';}
 if(q.type==='timed'&&q.deadline<=0){pay=Math.round(pay*.5);note='（超时，报酬减半）';}
 // delivery streak: chained deliveries within 90s earn a growing bonus
 streak=(t-lastDeliverT<90)?streak+1:1;lastDeliverT=t;
 const bonus=streak>=2?Math.min(30,(streak-1)*6):0;
 if(bonus){pay+=bonus;note+=' 连送x'+streak+' 奖励+'+bonus;}
 if(isNight()){const nb=Math.round(pay*.25);pay+=nb;nightDeliveries++;note+=' 夜单加成+'+nb;}
 if(festivalOn&&near.id==='market'){const fb=Math.round(pay*.5);pay+=fb;
 festivalDeliveries++;note+=' 灯笼节加成+'+fb;}
 hearts[near.id]=Math.min(10,(hearts[near.id]||0)+1);
 if(near.id==='market'&&storyStage.market>=2){const mb=Math.round(pay*.1);pay+=mb;note+=' 珊珊诚信摊加成+'+mb;}
 if(hearts[near.id]>=3){const tip=Math.round(pay*.1);pay+=tip;
 note+=' 好感小费+'+tip;}
 // v11 delivery grade stamp: condition + punctuality + streak, S/A pay a bonus
 let score=100;
 const par=q.dist/150+20,elapsed=Math.max(0,t-(q.takenAt||t));
 if(elapsed>par)score-=Math.min(32,(elapsed-par)/par*42);
 if(q.type==='fragile')score-=(100-q.integrity)*.6;
 if(q.type==='timed')score-=q.deadline<=0?38:Math.max(0,22*(1-q.deadline/Math.max(1,q.deadlineTotal)));
 if(streak>=3)score+=4;
 const grade=score>=92?'S':score>=78?'A':score>=58?'B':'C';
 gradeCounts[grade]++;if(!bestGrade||'SABC'.indexOf(grade)<'SABC'.indexOf(bestGrade))bestGrade=grade;
 const gBonus=grade==='S'?Math.round(pay*.15):grade==='A'?Math.round(pay*.08):0;
 if(gBonus){pay+=gBonus;note+=' '+grade+'级章加成+'+gBonus;}
 // v11 postmark stamp book: first delivery to each landmark collects its stamp
 let newStamp=false;
 if(!stamps.has(near.id)){stamps.add(near.id);newStamp=true;
  if(stamps.size>=5){coins+=150;toasts.push({text:'群岛集邮册集齐五地标邮戳! +150 金币',t:0});}}
 coins+=pay;shake=Math.max(shake,5);sfx.deliver();sfx.coin();if(near.id==='bell')sfx.bell();
 burst(near.x,near.y-30,'#ffd166',44,190);burst(near.x,near.y-30,'#7bf1a8',24,130);
 burst(player.x,player.y-40,'#ff8fab',18,120);
 floater(player.x,player.y-78,'+'+pay+' 金币');
 floater(player.x,player.y-142,grade+' 级送达!',grade==='S'?'#ffd166':grade==='A'?'#7bf1a8':grade==='B'?'#48cae4':'#e8c98a');
 burst(player.x,player.y-120,grade==='S'?'#ffd166':'#ff8fab',grade==='S'?36:18,150);
 if(newStamp){floater(near.x,near.y-130,'邮戳 '+stamps.size+'/5','#cdb4db');
  toasts.push({text:'集邮册：'+near.name+' 邮戳到手（'+stamps.size+'/5）',t:0});}
 if(streak>=2)floater(player.x,player.y-108,'连送 x'+streak,'#ff8c42');
 say(grade+'级送达 '+q.item+' 到 '+near.name+'！+'+pay+' 金币 '+note+'（累计 '+delivered+' 单）',7);
 floater(near.x+56,near.y-96,'♥'.repeat(Math.min(5,hearts[near.id]))+(hearts[near.id]>5?'+'+(hearts[near.id]-5):''),'#e63946');
 if(hearts[near.id]===3||hearts[near.id]===5){sfx.heart();
 toasts.push({text:''+near.npc.name+' 好感 '+hearts[near.id]+' 心'+(hearts[near.id]===3?'，以后送达有 10% 小费!':'，你们是挚友啦!'),t:0});}
 if(q.story){const last=storyIdx===STORY.length-1;
 dialogue={lines:STORY[storyIdx].done.slice(),i:0};storyIdx++;
 if(last){coins+=200;festivalOn=true;festivalT=60;sfx.bell();sfx.firework();
  for(let i=0;i<6;i++)fireworks.push({x:near.x+(Math.random()-.5)*520,
  y:near.y-170-Math.random()*160,t:-i*.18,
  col:['#ffd166','#ff8fab','#7bf1a8','#48cae4'][i%4]});
  burst(player.x,player.y-60,'#ffd166',70,240);
  toasts.push({text:'终章《潮汐灯会前夜》完成! +200 金币，潮汐灯会开始啦!',t:0});}}
 // villager story arc: hearts unlock the next act as a dialogue scene
 const vs=VILLAGER_STORIES[near.id];
 if(vs&&!q.story&&storyStage[near.id]<3&&hearts[near.id]>=vs.acts[storyStage[near.id]].hearts){
 const act=vs.acts[storyStage[near.id]];storyStage[near.id]++;
 dialogue={lines:[near.npc.name+'的故事 '+vs.title+' · 第'+storyStage[near.id]+'幕'].concat(act.lines),i:0};
 coins+=30;sfx.heart();burst(near.x,near.y-50,'#ff8fab',36,160);
 toasts.push({text:'村民故事 '+vs.title+' 第'+storyStage[near.id]+'幕 · +30 金币',t:0});}
 if(delivered>=3&&!player.hasBoat){player.hasBoat=true;
 saysBoat();
 burst(player.x,player.y-40,'#48cae4',40,180);}
 if(delivered%3===0){coins+=15;burst(pet.x,pet.y-36,'#ff8fab',22,120);
  floater(pet.x,pet.y-64,'团团叼来贝壳 +15','#ff8fab');}
 if(delivered===5)say('五单达成，你已是群岛小有名气的信使！继续接单赚钱升级吧。',8);
 checkAch();}
function saysBoat(){say(isTouch()?' 站长送你一艘帆船！到水边点「上船」，跨海送货。':' 站长送你一艘帆船！到水边按 SPACE 上船，跨海送货。',8);}
function nearestLandmark(){return LANDMARKS.find(L=>Math.hypot(player.x-L.x,player.y-L.y)<95);}
// ---------- v6 life systems: fishing / harvest / treasure (E or F) ----------
const FISH=[{name:'银鳞小鱼',icon:'fish',coins:12,w:.45},{name:'珊瑚鲷',icon:'fish',coins:26,w:.3},
 {name:'月光鳗',icon:'fish',coins:48,w:.17},{name:'金鳞锦鲤',icon:'spark',coins:120,w:.08}];
function fishWeights(){return isNight()?[.24,.28,.34,.14]:FISH.map(f=>f.w);} // 月光鳗夜行
function nearFishSpot(){return fishSpots.find(s=>Math.hypot(player.x-s.x,player.y-s.y)<62);}
function nearTreasure(){return treasures.find(T=>!T.dug&&Math.hypot(player.x-T.x,player.y-T.y)<52);}
function nearCrop(){return crops.find(c=>c.grow>=1&&Math.hypot(player.x-c.x,player.y-c.y)<48);}
function contextAction(){ // returns true if E/F did a life-system action
 if(fishing.state==='bite'){ // reel it in!
 fishing.state='idle';let roll=Math.random(),fish=FISH[0];
 const fw=fishWeights();for(let i=0;i<FISH.length;i++){if(roll<fw[i]){fish=FISH[i];break;}roll-=fw[i];}
 fishGot++;bag.fish++;coins+=fish.coins;sfx.splash();sfx.coin();
 burst(fishing.spot.bx,fishing.spot.by-10,'#48cae4',26,140);
 burst(player.x,player.y-46,'#ffd166',18,120);
 floater(player.x,player.y-84,fish.name+' +'+fish.coins+' 金币','#48cae4');
 say('钓上了【'+fish.name+'】！+'+fish.coins+' 金币，鱼肉入袋 x'+bag.fish+'（到篝火锅按 C 烹饪）',6);
 checkAch();return true;}
 if(fishing.state==='wait'){fishing.state='idle';say('收竿了。鱼儿还在水里等你。',3);return true;}
 const tr=nearTreasure();
 if(tr){tr.dug=true;treasureGot++;const loot=90+Math.floor(Math.random()*90);
 coins+=loot;shake=Math.max(shake,5);sfx.treasure();
 burst(tr.x,tr.y-24,'#ffd166',52,200);burst(tr.x,tr.y-24,'#ff8fab',26,150);
 floater(tr.x,tr.y-76,'宝藏+'+loot+' 金币');
 say('挖到埋藏的宝箱！+'+loot+' 金币（已找到 '+treasureGot+'/6 处，地图上有 ✕ 标记）',7);
 checkAch();return true;}
 const crop=nearCrop();
 if(crop){crop.grow=0;harvestGot++;bag[crop.kind]++;
 const pay=crop.kind==='pumpkin'?16:crop.kind==='wheat'?11:14;
 const icon=crop.kind==='pumpkin'?'南瓜':crop.kind==='wheat'?'小麦':'浆果';
 coins+=pay;sfx.harvest();burst(crop.x,crop.y-16,'#79c74f',22,120);
 floater(crop.x,crop.y-52,icon+' 收获+'+pay+' 金币','#79c74f');
 say(icon+' 收获一份'+(crop.kind==='pumpkin'?'南瓜':crop.kind==='wheat'?'小麦':'浆果')+
   '+'+pay+' 金币，食材入袋（累计收获 '+harvestGot+' 份，到篝火锅按 C 烹饪）',5);
 checkAch();return true;}
 if(nearCookPot()){cookOpen=true;return true;}
 const spot=nearFishSpot();
 if(spot&&!player.boat){fishing.state='wait';fishing.spot=spot;
 fishing.t=((weather==='rain'||(buffKind==='tea'&&buffT>0))?1.2:2)+Math.random()*3.2;sfx.splash();
 burst(spot.bx,spot.by,'#a8dadc',12,70);
 say('抛竿啦……盯着浮漂，鱼咬钩冒红字时立刻按 '+(isTouch()?'「互动」':'E/F')+' 收竿！',6);
 return true;}
 return false;}
function contextHint(){ // short prompt for HUD, or null
 if(delivered===0&&!quests.length)return isTouch()?'去驿站站长身边，点「互动」接第一个包裹':'去驿站站长身边，按 E 接第一个包裹';
 if(fishing.state==='bite')return ' 咬钩了！按 '+(isTouch()?'「互动」':'E/F')+' 收竿！';
 if(fishing.state==='wait')return ' 等鱼咬钩……（再按一次收竿）';
 if(nearTreasure())return '✕ 这里埋着东西！按 '+(isTouch()?'「互动」':'E/F')+' 挖宝';
 if(nearCrop())return ' 作物熟了！按 '+(isTouch()?'「互动」':'E/F')+' 收获';
 if(nearCookPot())return '篝火锅：按 '+(isTouch()?'「互动」':'E/C')+' 烹饪（鱼'+bag.fish+' 南瓜'+bag.pumpkin+' 麦'+bag.wheat+' 浆果'+bag.berry+'）';
 if(nearFishSpot()&&!player.boat)return ' 钓鱼点：按 '+(isTouch()?'「互动」':'E/F')+' 抛竿';
 return null;}
// ---------- v7 cooking: ingredients -> dishes with real buffs ----------
const RECIPES=[
 {name:'海鲜粥',icon:'pot',need:{fish:1,wheat:1},desc:'移速/船速 +25%，持续 60 秒'},
 {name:'南瓜派',icon:'pumpkin',need:{pumpkin:1,wheat:1},desc:'卖给集市 +85 金币'},
 {name:'浆果茶',icon:'berry',need:{berry:2},desc:'所有限时单 +25 秒，钓鱼更快'}];
const needText=r=>Object.entries(r.need).map(([k,v])=>
 ({fish:'鱼',pumpkin:'南瓜',wheat:'小麦',berry:'浆果'}[k])+'x'+v+'(有'+bag[k]+')').join(' ');
const canCook=r=>Object.entries(r.need).every(([k,v])=>bag[k]>=v);
function nearCookPot(){return cookPots.find(c=>Math.hypot(player.x-c.x,player.y-c.y)<64);}
function cook(i){const r=RECIPES[i];if(!r)return;
 if(!canCook(r)){say('食材不够做'+r.name+'：需要 '+needText(r)+'。去钓鱼/收获吧。');return;}
 for(const[k,v]of Object.entries(r.need))bag[k]-=v;
 cookedGot++;sfx.cook();burst(player.x,player.y-44,'#f4a261',36,160);
 floater(player.x,player.y-88,r.name+' 出锅!','#f4a261');
 if(i===0){buffKind='speed';buffT=60;playerHP=Math.min(playerMaxHP,playerHP+2);say('海鲜粥下肚，浑身是劲！移速/船速 +25%，+2（60 秒）',6);}
 else if(i===1){coins+=85;sfx.coin();say('南瓜派卖给集市，+85 金币！',6);}
 else{buffKind='tea';buffT=60;let n=0;
 for(const q of quests)if(q.type==='timed'&&q.deadline>0){q.deadline+=25;n++;}
 say('浆果茶提神！'+(n?n+' 张限时单各 +25 秒，':'')+'钓鱼咬钩更快（60 秒）',6);}
 checkAch();}
function enterHouse(){const near=nearestLandmark();
 if(indoor){indoor=null;const L=byId(indoorWas||'post');
  player.x=L.x;player.y=L.y+72;player.vx=player.vy=0;
  say('出门啦。'+(boss&&boss.enraged?'它还在愤怒，小心！':boss&&boss.calmT>0?'它累了，趁现在打！':'外面一切如常。'),5);return;}
 if(!near){say('走到驿站/集市/灯塔等建筑门口，'+(isTouch()?'点「进屋」':'按 G')+' 就能进去躲雨、回血、购物。',6);return;}
 if(player.boat){say('先靠岸下船再进屋。',4);return;}
 indoor=near.id;indoorWas=near.id;indoorX=0;indoorY=110;player.vx=player.vy=0;
 if(boss&&(boss.enraged||boss.warnT>0)&&!funFlags.shelter){funFlags.shelter=1;checkAch();}
 say('进屋啦：'+near.name+'。屋里安全，'+near.npc.name+'在，床边能回血，E 对话'+(near.id==='post'||near.id==='market'?'/购物':'')+'，G 出门。',7);}
let indoorWas='post';
function interact(){
 if(indoor){if(dialogue){dialogue.i++;if(dialogue.i>=dialogue.lines.length)dialogue=null;return;}
  if(shopOpen||achOpen||cookOpen){shopOpen=achOpen=cookOpen=false;return;}
  const L=byId(indoor);
  if(indoorY>130&&Math.abs(indoorX)<60){enterHouse();return;} // at the door
  if(L.id==='post'||L.id==='market'){shopOpen=true;achOpen=cookOpen=false;
   say(L.id==='post'?'驿站商店：靴子/帆/背包，点选或按 1/2/3 购买。':'夜市摊位：同款升级，珊珊说童叟无欺。',6);return;}
  dialogue={lines:[L.npc.name+'：'+L.npc.lines[Math.floor(Math.random()*L.npc.lines.length)],
   '（屋里很安全，休息一下再出发。夜单报酬 +25%。）'],i:0};return;}
 if(dialogue){dialogue.i++;if(dialogue.i>=dialogue.lines.length)dialogue=null;return;}
 if(shopOpen||achOpen||cookOpen){shopOpen=achOpen=cookOpen=false;return;}
 const nearLm=nearestLandmark();
 // E prefers the landmark when standing right at it (接单/交付), so a nearby
 // fishing pier or ripe crop never steals the interaction; F always does life actions.
 if(!(nearLm&&Math.hypot(player.x-nearLm.x,player.y-nearLm.y)<64)&&contextAction())return;
 const near=nearLm;
 if(!near){say(quests.length?'跟着金色路线去目的地，或点「地图」看地图。':isTouch()?'去任意地标点「互动」接包裹；驿站有商店。岸边能钓鱼，农田能收获。':'去任意地标按 E 接包裹；驿站按 B 开商店。岸边按 F 钓鱼，农田收获，✕ 处挖宝。');return;}
 const q=quests.find(q=>q.to===near&&q.frags>=q.need)||quests.find(q=>q.to===near);
 if(q&&q.frags<q.need){dialogue={lines:[near.npc.name+'：这……少了一半呀。'+(q.frag?q.frag.miss:'残片')+'被怪物叼走了，去抢回来拼完整！'],i:0};return;}
 if(q){deliver(q,near);return;}
 if(quests.length>=capacity()){say('背包满了（'+quests.length+'/'+capacity()+'）。先送完，或去驿站商店升级大背包。');return;}
 offerQuest(near);}
function tryBoard(){
 if(dialogue||shopOpen)return;
 if(!player.hasBoat){say('还没有船——先送满 3 单，站长会送你一艘。');return;}
 if(player.boat){
 if(!isWater(player.x,player.y)){player.boat=false;say('上岸啦。');burst(player.x,player.y,'#a8dadc',14,80);}
 else say(isTouch()?'先把船开到浅滩岸边，再点「上船」下船。':'先把船开到浅滩岸边，再按 SPACE 下船。');}
 else if(isWater(player.x,player.y)||isWater(player.x+34*player.face,player.y)||isWater(player.x,player.y+34)){
 player.boat=true;sfx.board();say(isTouch()?' 扬帆！摇杆掌舵，靠岸点「上船」。涨潮时水流会推船。':' 扬帆！WASD 掌舵，SPACE 靠岸。涨潮时水流会推船。');}
 else say(isTouch()?'站到水边再点「上船」。':'站到水边再按 SPACE 上船。');}
function buy(i){const s=SHOP[i],lv=up[s.key];
 if(lv>=3){say(s.name+' 已满级。');return;}
 const price=s.prices[lv];
 if(coins<price){say('金币不够：'+s.name+' 需要 '+price+'，你有 '+coins+'。多送几单吧。');return;}
 coins-=price;up[s.key]++;sfx.buy();burst(player.x,player.y-40,'#7bf1a8',30,150);
 floater(player.x,player.y-80,s.name+' Lv.'+up[s.key],'#7bf1a8');
 say('购入 '+s.name+' Lv.'+up[s.key]+'（-'+price+' 金币）');checkAch();}
