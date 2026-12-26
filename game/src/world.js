// Tide Courier — world generation: seeded archipelago, landmarks, NPCs, story chain, game state.
"use strict";
const cv=document.getElementById('c'),ctx=cv.getContext('2d');
let W=0,H=0,DPR=1;
function rs(){DPR=Math.min(2,devicePixelRatio||1);W=cv.width=innerWidth*DPR;H=cv.height=innerHeight*DPR;}
addEventListener('resize',rs);rs();
// compact layout for phones / small chat-card windows: slim HUD, closer camera
const isCompact=()=>innerWidth<640||innerHeight<560;
const isTouch=()=>matchMedia('(pointer:coarse)').matches;
let mapOpen=false; // minimap starts hidden on compact screens, button toggles it
let shopRows=[];  // compact shop row hit-rects (device px) for tap-to-buy
// ---------- seeded rng + value noise ----------
let seed=20261225;function rnd(){seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff;}
const WORLD=2600,grid=[];for(let i=0;i<64*64;i++)grid.push(rnd());
function noise(x,y){const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,s=t=>t*t*(3-2*t);
 const g=(a,b)=>grid[((b&63)*64+(a&63))];
 return g(xi,yi)*(1-s(xf))*(1-s(yf))+g(xi+1,yi)*s(xf)*(1-s(yf))+g(xi,yi+1)*(1-s(xf))*s(yf)+g(xi+1,yi+1)*s(xf)*s(yf);}
function elev(x,y){const dx=x/WORLD-.5,dy=y/WORLD-.5,d=Math.hypot(dx,dy)*2;
 return noise(x/420,y/420)*.62+noise(x/130,y/130)*.28+noise(x/38,y/38)*.10-d*d*.55;}
const LANDMARKS=[
 {id:'post', name:'Tide Post 驿站',x:1300,y:1350,icon:'post',col:'#e8b04b',roof:'#a44a24',
 npc:{name:'站长·阿潮',col:'#e76f51',hair:'#5b3a1e',lines:['潮汐不等人，包裹也是。','年轻时我能一口气游过沉钟湾！','商店里有好靴子，看看？(按 B)','驿站屋顶又漏了……正好接水浇花。','你送的每一单我都记在本子上，怕忘了你的好。','团团又睡在包裹上了，别吵它，梦压坏了可惜。','规矩一：包裹残缺先打守卫，别跟收件人吵架。','规矩二：团团睡在包裹上时，包裹自动升级为易碎。','海鸥帮又来赊薯条了，这次我让它们先交押金。']}},
 {id:'light',name:'Lantern Lighthouse 灯塔',x:720,y:620,icon:'lighthouse',col:'#f4f1de',roof:'#c0392b',
 npc:{name:'守塔人·灯婆婆',col:'#2a9d8f',hair:'#e8e8e8',lines:['灯亮着，船就不会迷路。','涨潮时浅滩全淹，记得绕深水道。','昨夜的星星真亮啊。','灯芯要勤剪，人也一样，心事多了就冒烟。','雾大的时候多添一勺油，灯得先亮。','下雨还送货？年轻人，膝盖会记仇的。','太阳雨，狐狸娶亲呢。你这单怕是要随份子。','风这么大，你的包裹比你先到也说不定。']}},
 {id:'market',name:'Coral Market 珊瑚集市',x:1950,y:800,icon:'lantern',col:'#e76f51',roof:'#7d3c98',
 npc:{name:'商人·珊珊',col:'#e9c46a',hair:'#222',lines:['新鲜珊瑚灯油，童叟无欺！','易碎货要轻拿轻放，别下水泡！','限时单给钱多，就是费腿。','新到的贝壳风铃，风一吹整条街都像在海边。','钓到金鳞锦鲤先给我看一眼！','砍价可以，砍我不行。也不许拿团团抵账，它欠我三条鱼了。','阿潮上次来买花，挑了半小时，最后买了盆葱。葱！他说实用。']}},
 {id:'pines',name:'Whispering Pines 松林',x:850,y:1980,icon:'pine',col:'#2a9d8f',roof:'#1e5631',
 npc:{name:'护林员·松子',col:'#9b5de5',hair:'#2d4a22',lines:['松树在说悄悄话，你听见了吗？','重货压肩，升级背包能多带几件。','林子里的路退潮时最好走。','松塔砸我三次了，树在打招呼，我原谅它。','雨后松林的味道，是最好的信纸味。','我画了张藏宝图，宝藏是去年埋的松果。今年……我忘了埋哪了。','松果银行行长是我，保安是松鼠，利息看心情。']}},
 {id:'bell', name:'Sunken Bell 沉钟湾',x:2050,y:1950,icon:'bell',col:'#cdb4db',roof:'#4a4e69',
 npc:{name:'潜水员·阿钟',col:'#00bbf9',hair:'#123',lines:['沉钟每逢大潮就自己响。','水流会推人，逆流时贴岸走。','海底有好多没寄出的信……','我每天擦钟，怕它觉得没人惦记。','你送来的信先放钟边听一晚，信也需要听听海。','沉钟也能点歌，就是没有切歌键，敲错了全岛都得听完。','悄悄告诉你，我其实不会游泳。守钟三十年，全靠退潮走路。']}}];
const byId=id=>LANDMARKS.find(L=>L.id===id);
// elevation is static, so cache ground() lookups (terrain/minimap redraw every frame)
const groundCache=new Map();
function cachedGround(x,y){const k=(x*4096+y)|0;let v=groundCache.get(k);
 if(v===undefined){v=ground(x,y);if(groundCache.size<90000)groundCache.set(k,v);}return v;}
function ground(x,y){let e=elev(x,y);for(const L of LANDMARKS){const d=Math.hypot(x-L.x,y-L.y);
 if(d<270)e=Math.max(e,.53-(d/270)*.19);}return e;}
// scatter decoration deterministically
const trees=[],rocks=[],flowers=[],reeds=[];
for(let i=0;i<2600&&trees.length<850;i++){const x=rnd()*WORLD,y=rnd()*WORLD,e=ground(x,y);
 if(e>.585&&e<.9&&LANDMARKS.every(L=>Math.hypot(x-L.x,y-L.y)>95))
 trees.push({x,y,s:.7+rnd()*.9,hue:rnd(),ph:rnd()*9});}
for(let i=0;i<1600&&rocks.length<130;i++){const x=rnd()*WORLD,y=rnd()*WORLD,e=ground(x,y);
 if(e>.5&&e<.95)rocks.push({x,y,s:.5+rnd()*1.1,r:rnd()*9});}
for(let i=0;i<2400&&flowers.length<420;i++){const x=rnd()*WORLD,y=rnd()*WORLD,e=ground(x,y);
 if(e>.55&&e<.72)flowers.push({x,y,c:['#ff8fab','#ffd166','#cdb4db','#fff'][i%4],ph:rnd()*9});}
for(let i=0;i<2400&&reeds.length<300;i++){const x=rnd()*WORLD,y=rnd()*WORLD,e=ground(x,y);
 if(e>.47&&e<.545)reeds.push({x,y,s:.7+rnd()*.7,ph:rnd()*9});}
trees.sort((a,b)=>a.y-b.y);
// collectible shells scattered along the shoreline (walk over to collect)
const shells=[];
for(let i=0;i<3000&&shells.length<72;i++){const x=rnd()*WORLD,y=rnd()*WORLD,e=ground(x,y);
 if(e>.495&&e<.565&&LANDMARKS.every(L=>Math.hypot(x-L.x,y-L.y)>75))
 shells.push({x,y,taken:false,ph:rnd()*9,c:['#ff9d9d','#ffd6a5','#cdb4db','#fff3d0'][i%4]});}
// ---------- state ----------
let tide=.5,tideDir=1,t=0,dayT=.32,viewSpan=700,shotFreeze=false; // dayT 0..1, full cycle 240s; viewSpan = camera width in world units
const sea=()=>.385+tide*.135;           // stronger tide swing
const isWater=(x,y)=>ground(x,y)<sea();
const player={x:1286,y:1424,vx:0,vy:0,face:1,boat:false,hasBoat:false,walk:0,moving:false};
let quests=[],delivered=0,coins=0,storyIdx=0,groundCd=0;
let shellsGot=0,streak=0,lastDeliverT=-999,shake=0; // v5: shells, delivery streak, screen shake
// v6 life systems: pet cat, fishing, farm harvest, buried treasure, weather
let fishGot=0,harvestGot=0,treasureGot=0,titleT=3.2;
let weather='clear',weatherT=55; // clear -> rain -> rainbow -> clear, sometimes wind gusts
// v7: ingredient bag + cooking buffs, NPC affinity hearts, lantern festival
const bag={fish:0,pumpkin:0,wheat:0,berry:0};
let cookedGot=0,buffT=0,buffKind='',festivalDeliveries=0;
let festivalT=95,festivalOn=false; // lantern festival at Coral Market, 45s every ~150s
const hearts={post:0,light:0,market:0,pines:0,bell:0};
// v11: delivery grade stamps (S/A/B/C) + island postmark stamp book
let gradeCounts={S:0,A:0,B:0,C:0},bestGrade='';const stamps=new Set();
let nightDeliveries=0,indoor=null,indoorX=0,indoorY=110,healT=0; // v12 night + interiors
let playerHP=5,playerMaxHP=5,hurtCd=0,atkCd=0,atkAnim=0,bossKills=0,shardDone=0;
const monsters=[];let boss=null; // tide slimes + shard-guardian boss crab
const cookPots=[{x:1218,y:1436,L:'post'},{x:1868,y:866,L:'market'}]; // campfire pots
const pet={x:1244,y:1442,face:1,walk:0,moving:false,name:'团团'};
const fishing={state:'idle',t:0,spot:null}; // idle|wait|bite
// fishing spots: a shore stand-point near each landmark + bobber point out in the water
const fishSpots=[];
for(const L of LANDMARKS){let best=null,bs=1e9;
 for(let a=0;a<96;a++)for(let r=90;r<330;r+=10){
 const x=L.x+Math.cos(a/96*6.283)*r,y=L.y+Math.sin(a/96*6.283)*r;
 if(x<60||y<60||x>WORLD-60||y>WORLD-60)continue;
 const e=ground(x,y);if(e<.455||e>.555)continue;
 const score=Math.abs(e-.505)*3+r/1400;
 if(score<bs){bs=score;best={x,y,L,bx:x,by:y};}}
 if(best){let bg=9;for(let a=0;a<16;a++){ // bobber toward the deepest nearby water
  const bx=best.x+Math.cos(a/16*6.283)*54,by=best.y+Math.sin(a/16*6.283)*54;
  if(ground(bx,by)<bg){bg=ground(bx,by);best.bx=bx;best.by=by;}}}
 if(best)fishSpots.push(best);}
// buried treasure: sparkling mounds at scenic spots away from landmarks
const treasures=[];
for(let i=0;i<24000&&treasures.length<6;i++){const x=120+rnd()*(WORLD-240),y=120+rnd()*(WORLD-240),e=ground(x,y);
 if(e>.55&&e<.82&&LANDMARKS.every(L=>Math.hypot(x-L.x,y-L.y)>300)&&
  treasures.every(T=>Math.hypot(x-T.x,y-T.y)>340))
 treasures.push({x,y,dug:false,ph:rnd()*9});}
// farm animals + beach crabs (wander around a home point)
const animals=[];
function addAnimals(kind,hx,hy,n,spread){for(let i=0;i<n;i++)
 animals.push({kind,hx:hx+(rnd()-.5)*spread,hy:hy+(rnd()-.5)*spread,
 x:hx+(rnd()-.5)*spread,y:hy+(rnd()-.5)*spread,tx:0,ty:0,t:rnd()*3,face:1,ph:rnd()*9});}
addAnimals('chicken',1188,1452,5,110);  // Tide Post farmyard
addAnimals('chicken',1714,1028,4,110);  // market fields
addAnimals('duck',760,760,3,120);    // lighthouse garden pond-side
for(let i=0;i<4000&&animals.filter(a=>a.kind==='crab').length<4;i++){
 const x=900+rnd()*900,y=700+rnd()*900,e=ground(x,y);
 if(e>.495&&e<.55)animals.push({kind:'crab',hx:x,hy:y,x,y,tx:0,ty:0,t:rnd()*3,face:1,ph:rnd()*9});}
// villagers strolling the dirt paths between landmarks
const villagers=[
 {a:'post',b:'market',f:.35,dir:1,col:'#e76f51',hair:'#3a2a1a',skin:'#f2c094',name:'小满'},
 {a:'post',b:'pines',f:.6,dir:-1,col:'#2a9d8f',hair:'#222',skin:'#ffd9b3',name:'阿青'},
 {a:'market',b:'bell',f:.45,dir:1,col:'#e9c46a',hair:'#5b3a1e',skin:'#e8a87c',name:'渔夫·老海'}];
for(const v of villagers){v.x=byId(v.a).x;v.y=byId(v.a).y;v.walk=rnd()*9;v.face=1;}
let msg=isTouch()?'欢迎来到潮汐驿站！点「互动」接下第一个包裹。'
 :'欢迎来到潮汐驿站！在驿站按 E 接下第一个包裹。',msgT=8;
const up={boots:0,sail:0,pack:0};         // shop upgrade levels
const SHOP=[
 {key:'boots',name:'疾风靴',icon:'boots',desc:'陆地速度 +18%/级',prices:[60,140,280]},
 {key:'sail', name:'顺风帆',icon:'boat',desc:'船速 +22%/级',prices:[80,180,340]},
 {key:'pack', name:'大背包',icon:'backpack',desc:'可同时带包裹 +1/级',prices:[70,160,320]}];
const capacity=()=>1+up.pack;
const ACH=[
 {id:'first',name:'初出茅庐',desc:'完成第 1 单',test:()=>delivered>=1},
 {id:'boat', name:'扬帆起航',desc:'获得帆船',test:()=>player.hasBoat},
 {id:'ten', name:'十单达人',desc:'完成 10 单',test:()=>delivered>=10},
 {id:'rich', name:'小有积蓄',desc:'持有 300 金币',test:()=>coins>=300},
 {id:'story',name:'潮汐之心',desc:'完成全部剧情任务',test:()=>storyIdx>=STORY.length},
 {id:'master',name:'驿站传奇',desc:'完成 20 单',test:()=>delivered>=20},
 {id:'fisher',name:'垂钓高手',desc:'钓上 5 条鱼',test:()=>fishGot>=5},
 {id:'harvest',name:'丰收啦',desc:'收获 8 份农作物',test:()=>harvestGot>=8},
 {id:'treasure',name:'寻宝猎人',desc:'挖出 3 处宝藏',test:()=>treasureGot>=3},
 {id:'chef',name:'海岛大厨',desc:'烹饪 3 道料理',test:()=>cookedGot>=3},
 {id:'friend',name:'岛民挚友',desc:'任一岛民好感达 5 心',test:()=>Object.values(hearts).some(h=>h>=5)},
 {id:'festival',name:'灯笼节信使',desc:'灯笼节期间送达 1 单',test:()=>festivalDeliveries>=1},
 {id:'boss',name:'潮汐守卫克星',desc:'击败 3 只残片守卫 Boss',test:()=>bossKills>=3},
 {id:'shard',name:'拼图信使',desc:'拼完整并交付 3 件残缺包裹',test:()=>shardDone>=3},
 {id:'encounter',name:'奇遇连连',desc:'触发 3 次岛上奇遇',test:()=>encounterGot>=3},
 {id:'villager',name:'岛民故事',desc:'推进任意村民故事 2 幕',test:()=>Object.values(storyStage).some(v=>v>=2)},
 {id:'surrender',name:'以德服蟹',desc:'听一只守卫求饶',test:()=>funFlags.surrender>0},
 {id:'gradeS',name:'S级信使',desc:'拿到 3 次 S 级送达评级章',test:()=>gradeCounts.S>=3},
 {id:'stamps',name:'群岛集邮册',desc:'集齐五地标邮戳',test:()=>stamps.size>=5},
 {id:'night',name:'夜行邮差',desc:'夜晚送达 1 单（夜单 +25%）',test:()=>nightDeliveries>=1},
 {id:'shelter',name:'避风港',desc:'Boss 狂暴时躲进屋子',test:()=>funFlags.shelter>0}];
const achDone=new Set();let toasts=[];
// ---------- v8 fun layer: villager story arcs (3 acts, hearts-gated) ----------
const funFlags={surrender:0,stash:0,foxLetter:0,shelter:0};
let encounterGot=0,encounterT=38;
const storyStage={post:0,light:0,market:0,pines:0,bell:0};
const VILLAGER_STORIES={
 post:{title:'《葱与花》',acts:[
 {hearts:2,lines:['阿潮：问你个事……珊珊到底喜欢什么？别跟她说是我问的。','珊珊（托话）：能吃的浪漫。比如葱花煎饼。','阿潮：能吃的……浪漫。记下了。']},
 {hearts:4,lines:['阿潮：我送了盆葱去集市。她笑了，还回赠葱花煎饼。','阿潮：花会谢，葱能吃。她笑了，那就是对的。']},
 {hearts:6,lines:['阿潮：灯会夜我在驿站门口摆葱花摊，招牌都想好了——「实用浪漫」。','阿潮：她说来帮忙守摊。嘿，商店给你打九折，永久的。']}]},
 light:{title:'《灯油与旧信》',acts:[
 {hearts:2,lines:['灯婆婆：帮我擦擦灯塔玻璃。擦亮了，能看见远海的船影。','灯婆婆：看见没？船还没到，灯先到。这叫规矩。']},
 {hearts:4,lines:['灯婆婆：我年轻时等一封信，等了十年。','灯婆婆：最后潮水把信送回来，字迹全花了。心意没花。']},
 {hearts:6,lines:['灯婆婆：你把花掉的信裱起来挂塔里吧。省得我天天想。','灯婆婆：哼，也就你还算顺眼。夜里赶路，灯会照着你。']}]},
 market:{title:'《砍价女王的软肋》',acts:[
 {hearts:2,lines:['珊珊：砍价三招：一夸二叹三转身。拿团团练手吧。','团团：喵。（翻译：我欠的鱼又多了一条。）']},
 {hearts:4,lines:['珊珊：海鸥帮赊账不还！你去讨债，团长要是求饶就收薯条。','珊珊：讨回来了？行啊，以后集市单给你多算一成。']},
 {hearts:6,lines:['珊珊：我开了诚信摊，明码标价，生意反而更好了。','珊珊：南瓜派多吃点。别跟人说我大方，招牌要紧。']}]},
 pines:{title:'《松果银行》',acts:[
 {hearts:2,lines:['松子：带你看我的松果银行。存款……被松鼠挪用了。','松子：它说拿去投资冬天了。我信了。']},
 {hearts:4,lines:['松子：用浆果跟松鼠谈判成功，松果回来了。','松子：它现在是银行保安，工资是每天一颗浆果。']},
 {hearts:6,lines:['松子：松果银行开业！存食材生利息，村民都排队。','松子：行长是我，保安是松鼠，利息是……看心情。']}]},
 bell:{title:'《不会游泳的守钟人》',acts:[
 {hearts:2,lines:['阿钟：悄悄说，我不会游泳。守钟三十年，全靠退潮走路。','阿钟：钟在水里响，我在岸上听。习惯了。']},
 {hearts:4,lines:['阿钟：你带我乘船绕沉钟湾一圈吧。我敲钟壮胆。','阿钟：刚才那声跑调了？全岛都听见了？……也好，热闹。']},
 {hearts:6,lines:['阿钟：灯会夜，我第一次下水摸到沉钟。','阿钟：钟在水里响了三十年，我今天才听清。它一直在跟我说话。']}]}};
const STORY=[
 {from:'post',to:'light',item:'灯油与火柴',type:'normal',
 frag:{have:'灯油壶（缺壶嘴）',miss:'黄铜壶嘴',boss:'conch',bossName:'螺壳守卫·小螺号',bossHp:6},
 open:['站长·阿潮：灯塔的灯油快见底了，今晚没灯可不行。','把这罐灯油送到灯婆婆手里，沿金色路线走。'],
 done:['灯婆婆：来得正好！今晚的船有光了。']},
 {from:'light',to:'market',item:'一封带海盐味的信',type:'timed',
 frag:{have:'信封（缺邮票）',miss:'海盐邮票',boss:'gull',bossName:'海鸥盗团长·白羽',bossHp:8},
 open:['灯婆婆：这封信要在集市收摊前送到珊珊手里，跑起来！'],
 done:['珊珊：是灯婆婆的信！她还记得我的生日……']},
 {from:'market',to:'pines',item:'易碎的珊瑚风铃',type:'fragile',
 frag:{have:'风铃架（缺铃铛）',miss:'珊瑚铃铛',boss:'crab',bossName:'捣蛋蟹王·红钳',bossHp:12},
 open:['珊珊：这串珊瑚风铃送给松子。千万别泡水、别磕碰！'],
 done:['松子：风铃挂上松枝，整个林子都在唱歌。']},
 {from:'pines',to:'bell',item:'沉甸甸的松木钟槌',type:'heavy',
 frag:{have:'槌柄（缺槌头）',miss:'松木槌头',boss:'crab',bossName:'石壳巨蟹·老岩',bossHp:14},
 open:['松子：沉钟的钟槌断了，这是新做的。重是重了点，拜托了。'],
 done:['阿钟：新钟槌！今晚大潮，沉钟要响了。']},
 {from:'bell',to:'post',item:'海底打捞的旧信匣',type:'fragile',
 frag:{have:'信匣（缺匣盖）',miss:'贝壳匣盖',boss:'jelly',bossName:'泡泡水母女王·咕噜',bossHp:16},
 open:['阿钟：海底捞起的信匣，里面是站长年轻时没寄出的信。轻点拿。'],
 done:['站长·阿潮：这封信……我等了三十年。谢谢你，孩子。']},
 {from:'post',to:'bell',item:'全岛的祝福灯笼',type:'timed',
 frag:{have:'灯笼骨架（缺灯芯）',miss:'潮汐灯芯',boss:'conch',bossName:'沉钟守卫·沧螺',bossHp:18},
 open:['站长·阿潮：最后一件——把祝福灯笼送到沉钟湾，赶在大潮敲钟前！'],
 done:['阿钟：灯笼升起来了！ 沉钟响了——你就是潮汐驿站的传奇！']},
 // ---- v7 finale: 潮汐灯会前夜 (legs 7a-7c) ----
 {from:'post',to:'light',item:'一壶灯塔灯油',type:'normal',
 frag:{have:'油壶（缺提手）',miss:'藤编提手',boss:'conch',bossName:'螺壳守卫·二螺号',bossHp:12},
 open:['阿潮：灯会前夜啦。灯婆婆那盏主灯，今晚得亮一整夜。','阿潮：灯油交给你。路上慢点，团团都比你稳。','团团：喵。（翻译：我很稳。）'],
 done:['灯婆婆：来得正好。灯芯我剪了一下午，就等这壶油。','灯婆婆：灯不是给船看的，是给等船的人看的。','灯婆婆：今晚它亮着，全岛就都知道——有人在等他们回家。'],
 openEn:["Achao: Festival eve. Granny Deng's great lamp must burn all night."],
 doneEn:["Granny Deng: A lamp isn't for the boats, child. It's for the ones waiting."]},
 {from:'market',to:'post',item:'一百盏纸扎小灯',type:'fragile',
 frag:{have:'99盏小灯（缺1盏）',miss:'第一百盏小灯',boss:'gull',bossName:'海鸥盗团长·白羽',bossHp:14},
 open:['珊珊：一百盏，一盏都不能破！我扎了三个晚上，手都成珊瑚了。','珊珊：泡水就糊，磕碰就扁。抱着它，像抱着一百个小月亮。'],
 done:['阿潮：一百盏，全须全尾。珊珊明早准来数。','阿潮：摆院子里吧。等钟一响，咱们一起放。'],
 openEn:["Shanshan: One hundred lanterns, not one torn! Carry them like a hundred little moons."],
 doneEn:["Achao: One hundred, all intact. When the bell rings, we launch them together."]},
 {from:'pines',to:'post',item:'一筐松香蜡',type:'heavy',
 frag:{have:'蜡块（缺蜡芯）',miss:'松香蜡芯',boss:'crab',bossName:'捣蛋蟹王·红钳',bossHp:16},
 open:['松子：松香蜡，沉是沉了点，点起来有松林的味道。','松子：走不动就歇歇。树长这么高，也不是一天的事。'],
 done:['阿潮：嚯，这分量。辛苦了，肩膀还好吗？','阿潮：蜡有了，灯有了。就差……最后一封信。'],
 openEn:["Songzi: Pine-resin candles. Heavy, but they burn smelling of the forest."],
 doneEn:["Achao: Candles ready, lanterns ready. Only one thing left… the last letter."]},
 {from:'post',to:'bell',item:'一封没有收件人的信',type:'timed',
 frag:{have:'信纸（缺火漆印）',miss:'潮汐火漆印',boss:'crab',bossName:'潮汐巨蟹·老钳',bossHp:24},
 open:['阿潮：这封信在我抽屉里躺了好多年。没有收件人，只有一句话。','阿潮：「给下一个愿意等潮的人。」……我觉得，是你。','阿潮：赶在涨潮前送到沉钟湾。阿钟敲钟，灯会就开始。去吧。'],
 done:['阿钟：信到了？好，好。钟我擦了三遍，就等这一声。','阿钟：（拆信，念）「潮水会退，信会到。愿你送的每一封，都有人拆。」',' 沉钟响起——一百盏小灯顺着退潮，漂向整片海。','阿潮：（不知何时也到了湾边）以后潮汐驿站，两个人看。钥匙，拿好。','团团：喵呜——（翻译：还有我，三个。）'],
 openEn:['Achao: "For the next one willing to wait for the tide." …I believe that is you.'],
 doneEn:['Azhong: "The tide goes out. The letter still arrives."']}];
const PARCELS=['月亮果酱','给沉钟的乐谱','盆栽小松树','珊瑚灯油','带雨味的信','腌杨桃','贝壳风铃','海盐焦糖','星图卷轴','热乎的海鲜粥'];
let dialogue=null; // {lines:[],i:0}
let shopOpen=false,achOpen=false,cookOpen=false;
const particles=[],floaters=[];
