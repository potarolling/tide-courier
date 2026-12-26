// Tide Courier — HUD v8: wooden-sign panels, parchment, pixel icons.
// Design system: warm wood + cream paper + one reward gold; information in
// three layers (always: hearts/coins/where-next; panels for the rest).
// All icons are original 16x16 pixel maps drawn in code — no emoji, no assets.
"use strict";
const UI={woodDark:'#5B3A1E',wood:'#8A5A2B',woodLight:'#B07D42',woodHi:'#D9A45B',
 parch:'#F6E2B3',parchLight:'#FFF3D0',parchDark:'#E8C98A',
 ink:'#4A2F1A',ink2:'#7A4A26',inkFaint:'rgba(74,47,26,.45)',
 gold:'#F2B33D',goldHi:'#FFD166',red:'#D64541',redDark:'#A93226',
 green:'#5DA24A',teal:'#2EA8B0',tealHi:'#48CAE4',pink:'#EF7D9B',
 shadow:'rgba(58,36,14,.35)',veil:'rgba(46,32,16,.45)'};
const INK=UI.ink,INK2=UI.ink2,PARCH=UI.parch,PARCH2=UI.parchLight;
function cutRect(x,y,w,h,c){ctx.beginPath();
 ctx.moveTo(x+c,y);ctx.lineTo(x+w-c,y);ctx.lineTo(x+w,y+c);ctx.lineTo(x+w,y+h-c);
 ctx.lineTo(x+w-c,y+h);ctx.lineTo(x+c,y+h);ctx.lineTo(x,y+h-c);ctx.lineTo(x,y+c);
 ctx.closePath();}
function panel(x,y,w,h,opt){opt=opt||{};const u=Math.max(1,DPR),c=6*u;
 ctx.fillStyle=UI.shadow;cutRect(x+4*u,y+5*u,w,h,c);ctx.fill();      // drop shadow
 ctx.fillStyle=opt.dark?'#3E2712':UI.woodDark;cutRect(x,y,w,h,c);ctx.fill();
 ctx.fillStyle=opt.dark?'#5B3A1E':UI.wood;cutRect(x+2*u,y+2*u,w-4*u,h-4*u,c-u);ctx.fill();
 ctx.save();cutRect(x+2*u,y+2*u,w-4*u,h-4*u,c-u);ctx.clip();        // wood grain
 for(let gy=y+5*u;gy<y+h-4*u;gy+=4.5*u){ // v10 finer grain
  ctx.fillStyle=((gy/u|0)%9<4.5)?'rgba(91,58,30,.22)':'rgba(217,164,91,.14)';
  ctx.fillRect(x,gy,w,1.8*u);}
 ctx.fillStyle='rgba(255,220,160,.35)';ctx.fillRect(x,y,w,3*u);      // top light
 ctx.restore();
 const px0=x+7*u,py0=y+7*u,pw=w-14*u,ph=h-14*u;                      // parchment inset
 ctx.fillStyle=opt.dark?'#D9BE8A':UI.parchDark;cutRect(px0,py0,pw,ph,4*u);ctx.fill();
 ctx.fillStyle=opt.dark?'#EAD3A0':UI.parch;cutRect(px0+2*u,py0+2*u,pw-4*u,ph-4*u,3*u);ctx.fill();
 ctx.fillStyle=UI.parchLight;ctx.fillRect(px0+3*u,py0+3*u,pw-6*u,5*u);
 ctx.fillStyle='rgba(185,133,77,.16)';                               // paper speckle
 for(let i=0;i<w*h/(6500*u*u);i++){
  ctx.fillRect(x+((i*73)%Math.max(1,(w-20*u)/u))*u+10*u,
               y+((i*37)%Math.max(1,(h-20*u)/u))*u+10*u,2*u,2*u);}
 for(const[nx,ny]of[[x+5*u,y+5*u],[x+w-9*u,y+5*u],[x+5*u,y+h-9*u],[x+w-9*u,y+h-9*u]]){
  ctx.fillStyle=UI.woodDark;ctx.fillRect(nx,ny,4*u,4*u);             // brass nails
  ctx.fillStyle=UI.goldHi;ctx.fillRect(nx,ny,2*u,2*u);}
 if(opt.title){ctx.font=FONTpx(15*u);                                // hanging title sign
  const tw=ctx.measureText(opt.title).width+30*u,tx=x+w/2-tw/2,ty=y-11*u;
  ctx.fillStyle=UI.shadow;cutRect(tx+3*u,ty+4*u,tw,24*u,5*u);ctx.fill();
  ctx.fillStyle=UI.wood;cutRect(tx,ty,tw,24*u,5*u);ctx.fill();
  ctx.fillStyle=UI.woodHi;ctx.fillRect(tx+3*u,ty+2*u,tw-6*u,3*u);
  ctx.fillStyle=UI.parchLight;ctx.textAlign='center';
  ctx.fillText(opt.title,x+w/2,ty+17*u);}}
function fitFont(text,size,maxW){let n=size;ctx.font=FONTpx(n);
 while(ctx.measureText(text).width>maxW&&n>11*DPR){n-=.5;ctx.font=FONTpx(n);}return n;}
const shortName=L=>L.name.replace(/^[A-Za-z ]+/,'');
// ---------- pixel icon system (16x16 maps, cached) ----------
const ICON_PAL={k:'#4A2F1A',w:'#FFF3D0',g:'#FFD166',G:'#D99A2B',r:'#D64541',p:'#EF7D9B',
 t:'#48CAE4',T:'#1F8AA5',n:'#5DA24A',N:'#2F7D3B',b:'#B07D42',B:'#7A4A26',
 o:'#EF8F3C',y:'#F7D154',s:'#F2C79B',e:'#9AA3A8',v:'#7A5C9E'};
const ICONS={
 heart:['................','..kkk....kkk....','.krrrk..krrrk...','krwwrrkkrprrk...',
  'krwrrrrrrrrrk...','.krrrrrrrrrk....','..krrrrrrrk.....','...krrrrrk......',
  '....krrrk.......','.....krk........','......k.........'],
 heartEmpty:['................','..kkk....kkk....','.k...k..k...k...','k.....kk.....k..',
  'k............k..','.k..........k...','..k........k....','...k......k.....',
  '....k....k......','.....k..k.......','......kk........'],
 coin:['....kkkkkk......','..kkggggggkk....','.kgwwggggggGk...','kgwggggggggGk...',
  'kggggkkkgggGk...','kgggkGGGkggGk...','kggggkkkgggGk...','kggggggggggGk...',
  '.kGGGGGGGGGGk...','..kkkkkkkkkk....'],
 parcel:['..kkkkkkkkkkk...','.kbbbbbbbbbbbk..','kbBBBbbbbBBBbk..','kbbbBbbbbBbbbk..',
  'kbbbbBBBBbbbk...','kbbbbbbbbbbbk...','kBbbbbbbbbbbBk..','.kkkkkkkkkkkk...'],
 backpack:['....kkkkkk......','...kbbbbbbk.....','..kbbbbbbbbk....','..kbkkkkkkbk....',
  '..kbkwwwwkbk....','..kbkwwwwkbk....','..kbkkkkkkbk....','..kbbbbbbbbk....',
  '...kkkkkkkk.....'],
 fish:['......kk........','....kttttk..kk..','..kttttttttkkk..','.ktwtttttttttk..',
  'kttttttttttttk..','.kttttttttttk...','..kttttttttkkk..','....kttttk..kk..','......kk........'],
 pumpkin:['......NN........','.....kNNk.......','...kkoooookk....','..koowooooook...',
  '.koooooooooook..','.kooookookooook.','.koooooooooook..','..koooooooook...','...kkkkkkkkk....'],
 wheat:['.......yy.......','......yyyy......','..yy..yyyy..yy..','..yyyy.yy.yyyy..',
  '...yyyyyyyyyy...','....k.yyyy.k....','.....k.yy.k.....','......k..k......',
  '......k..k......','.....kk..kk.....'],
 berry:['......NN........','.....NNNN.......','....krrrrk......','...krwrrrrrk....',
  '...krrrrrrrk....','....krrrrrk.....','.....krrrk......','......kkk.......'],
 shell:['.....kkkk.......','...kkppppkk.....','..kpwppppppk....','.kpppkpppkppk...',
  '.kppkppppkppk...','..kppkppkppk....','...kkppppkk.....','.....kkkk.......'],
 boat:['.......k........','.......kw.......','.......kww......','.......kwww.....',
  '.......kwwww....','.......kwwwww...','..kkkkkkkkkkkk..','.kbbbbbbbbbbbk..',
  '..kbbbbbbbbbk...','...kkkkkkkkk....','..tt..tt..tt....'],
 wave:['................','.....kkkk.......','...kkttttkk.....','..ktwttttttk....',
  '.kttttk.ktttk...','kttttk...kttk...','kttk......kk....','.kk.............'],
 sun:['..y...yy...y....','...y.yyy.y......','....kyyyyk......','..ykywyyyyky....',
  '...kyyyyyyk.....','..ykyyyyyyky....','....kyyyyk......','...y.yyy.y......','..y...yy...y....'],
 moon:['.....kkkkk......','...kkyyyyyk.....','..kyyyyyyk......','.kyyyyyk........',
  '.kyyyyk.........','.kyyyyk.........','.kyyyyyk........','..kyyyyyyk......',
  '...kkyyyyyk.....','.....kkkkk......'],
 sunrise:['.......yy.......','......yyyy......','..y..kyyyyk..y..','....kywyyyyk....',
  '...kyyyyyyyyk...','..kkkkkkkkkkkk..','.kttttttttttttk.','..tt..tt..tt....'],
 sunset:['.......oo.......','......oooo......','..o..kooook..o..','....kowooook....',
  '...kooooooook...','..kkkkkkkkkkkk..','.kTTTTTTTTTTTTk.','..TT..TT..TT....'],
 lantern:['......kk........','.....krrk.......','....krrrrk......','...krwrrrrk.....',
  '...krrrrrrk.....','...krrrrrrk.....','....krrrrk......','.....krrk.......',
  '......kk........','......yy........'],
 spark:['.......k........','.......gk.......','......kggk......','..kkkggggkkk....',
  '...kggggggk.....','..kkkggggkkk....','......kggk......','.......gk.......','.......k........'],
 shard:['..kkkkkkkk......','.kggggggggk.....','.kgwggggggk.....','.kggggggkkkk....',
  '.kggggggk.......','.kggggggkkkk....','.kggggggggk.....','..kkkkkkkk......'],
 crown:['.k..k....k..k...','.kk.kk..kk.kk...','.kykkykkykkyk...','.kyyyyyyyyyyk...',
  '.kyyrkyyykrkyk..','.kyyyyyyyyyyk...','..kkkkkkkkkk....'],
 clock:['....kkkkkk......','..kkwwwwwwkk....','.kwwkwwwwwwk....','kwwwkwwwwwwwk...',
  'kwwwkkkkwwwwk...','kwwwwwwwwwwwk...','.kwwwwwwwwwwk...','..kkwwwwwwkk....','....kkkkkk......'],
 vase:['.....kkkk.......','....kttttk......','.....kttk.......','....kttttk......',
  '...ktwttttk.....','...kttttttk.....','....kttttk......','.....kkkk.......'],
 weight:['.....kkkk.......','....keeee k......','....keeeek......','...keeeeeek.....',
  '..keeeeeeeek....','..keewweeeek....','..keeeeeeeek....','...kkkkkkkk.....'],
 scroll:['..kkkkkkkkkk....','.kwwwwwwwwwrk...','.kwwwwwwwwwrk...','.kwkkkkwwwwrk...',
  '.kwwwwwwwwwwk...','.kwkkkkkwwwwk...','.kwwwwwwwwwwk...','..kkkkkkkkkk....'],
 mail:['.kkkkkkkkkkkk...','kwwwwwwwwwwwwk..','kwkwwwwwwwwkwk..','kwwkwwwwwwkwwk..',
  'kwwwkkrrkkwwwk..','kwwwwkrrkwwwwk..','kwwwwwwwwwwwwk..','.kkkkkkkkkkkk...'],
 trophy:['..kkkkkkkkkk....','.kggggggggggk...','kgkkggggggkk gk.','kgk.gggggg.kgk..',
  '.kk.gggggg.kk...','....kggggk......','.....kggk.......','....kggggk......','...kkkkkkkk.....'],
 lock:['.....kkkk.......','....k....k......','....k....k......','..kkkkkkkkkk....',
  '..kggggggggk....','..kgggkkgggk....','..kgggkkgggk....','..kggggggggk....','..kkkkkkkkkk....'],
 boots:['....kkkk........','....kbbbk.......','....kbbbk.......','....kbbbk.......',
  '....kbbbk.......','....kbbbbkkk....','....kbbbbbbbk...','...kkkkkkkkkk...'],
 sword:['...........kk...','..........kwwk..','.........kwwk...','....kk..kwwk....',
  '...kbbk.kwwk....','..kbbbkwwk......','.kbbbk..........','kbbbk...........','kkk.............'],
 map:['.kkkkkkkkkkkk...','kwwwwkwwwwwwk...','kwtttkwwkkwwk...','kwtttkwkrkwwk...',
  'kwwwwkwwkkwwk...','kwwkkkwwwwwwk...','kwwwwkwwwwwwk...','.kkkkkkkkkkkk...'],
 pot:['.....kkkkkk.....','....kbbbbbbk....','...kkkkkkkkkk...','..keeeeeeeeeek..',
  '..keeeeeeeeeek..','...keeeeeeeek...','....kkkkkkkk....','..o..o....o.....',
  '.ooo.ooo.ooo....'],
 shop:['.....kkkkkk.....','....krrrrrrk....','...krrwrrrrrk...','..kkkkkkkkkkkk..',
  '..kwwwwwwwwwwk..','..kwkkkwwkkkwk..','..kwk.kwwk.kwk..','..kwwwwwwwwwwk..','..kkkkkkkkkkkk..'],
 check:['..............k.','.............kgk','............kgk.','..k........kgk..',
  '.kgk......kgk...','..kgk....kgk....','...kgk.kgk......','....kgkgk.......','.....kkk........'],
 pine:['.......kk.......','......knnk......','.....knnnnk.....','....knnwwnnk....',
  '...knnnnnnnnk...','..knnnnnnnnnnk..','.knnnnnnnnnnnnk.','......kbbk......','......kbbk......'],
 bell:['......kk........','.....kggk.......','....kggggk......','...kgwggggk.....',
  '...kggggggk.....','..kggggggggk....','.kGGGGGGGGGGk...','......kk........'],
 lighthouse:['.....kkkk.......','....krrrrk......','...kkkkkkkk.....','....kwwwwk......',
  '....krrrrk......','....kwwwwk......','...krrrrrrk.....','...kwwwwwwk.....','..kkkkkkkkkk....'],
 post:['..kkkkkkkkkk....','.krrrrrrrrrrk...','.krwwwwwwwwrk...','.krwkkkkkkwrk...',
  '.krwwwwwwwwrk...','.krwwkkkkwwrk...','.krwwwwwwwwrk...','..kkkkkkkkkk....'],
 arrow:['................','......kk........','......kggk......','kkkkkkggggk.....',
  'kgggggggggggk...','kkkkkkggggk.....','......kggk......','......kk........']};
const iconCache={};
function icon(name,x,y,size){const rows=ICONS[name];if(!rows)return;
 let cv=iconCache[name];
 if(!cv){const h=rows.length,w=Math.max.apply(null,rows.map(r=>r.length));
  cv=document.createElement('canvas');cv.width=w;cv.height=h;
  const g=cv.getContext('2d');
  rows.forEach((row,j)=>{for(let i=0;i<row.length;i++){const c=ICON_PAL[row[i]];
   if(c){g.fillStyle=c;g.fillRect(i,j,1,1);}}});
  iconCache[name]=cv;}
 ctx.imageSmoothingEnabled=false;
 ctx.drawImage(cv,Math.round(x),Math.round(y),size,size*cv.height/cv.width);}
function statChip(x,y,iconName,text,u,col){ // icon + number, returns width used
 icon(iconName,x,y-15*u,19*u);
 ctx.fillStyle=col||UI.ink;ctx.font=FONTpx(17*u);ctx.textAlign='left';
 ctx.fillText(text,x+22*u,y);return 22*u+ctx.measureText(text).width+13*u;}
const phaseInfo=()=>dayT<.22?['moon','夜']:dayT<.32?['sunrise','清晨']
 :dayT<.68?['sun','白天']:dayT<.8?['sunset','黄昏']:['moon','夜'];
function questExtra(q){let extra='';
 if(q.type==='timed')extra=q.deadline>0?'限时 '+Math.ceil(q.deadline)+'s':'已超时!';
 if(q.type==='fragile')extra='完好 '+Math.round(q.integrity)+'%';
 return extra;}
// ---------- compact HUD (phones / chat cards) ----------
function drawCompactHUD(){const u=DPR;
 panel(6*u,6*u,W-12*u,38*u);
 let x=14*u;const y=31*u;
 for(let i=0;i<playerMaxHP;i++){icon(i<playerHP?'heart':'heartEmpty',x,y-14*u,17*u);x+=18*u;}
 x+=4*u;x+=statChip(x,y,'coin',''+coins,u);
 if(W>460*u)x+=statChip(x,y,'parcel',''+delivered,u); // narrow phones: drop delivered chip, quest strip carries it
 if(W>430*u)x+=statChip(x,y,'backpack',quests.length+'/'+capacity(),u,
  quests.length>=capacity()?UI.red:UI.ink);
 if(festivalOn){icon('lantern',x,y-15*u,19*u);x+=22*u;}
 // tide cluster, right-aligned
 const[phIcon]=phaseInfo();
 icon(phIcon,W-30*u,14*u,20*u);
 const bx=W-138*u,bw=82*u;
 ctx.fillStyle=UI.woodDark;ctx.fillRect(bx,16*u,bw,13*u);
 ctx.fillStyle='#123F54';ctx.fillRect(bx+2*u,18*u,bw-4*u,9*u);
 const segs=10,filled=Math.round(segs*tide);
 for(let i=0;i<filled;i++){ctx.fillStyle=tide>.82?UI.red:i%2?UI.teal:UI.tealHi;
  ctx.fillRect(bx+(3+i*7.7)*u,19*u,6.2*u,7*u);}
 icon('wave',bx-24*u,13*u,20*u);
 ctx.fillStyle=tide>.82?UI.red:UI.ink2;ctx.font=FONTpx(13*u);ctx.textAlign='right';
 ctx.fillText(tideDir>0?'▲':'▼',bx-4*u,30*u);
 // one-line quest strip with type icon + shard pips
 panel(6*u,48*u,W-12*u,30*u);
 let qtext,qcol=UI.ink,qicon='mail';
 if(quests.length){const q=quests[0];qicon=TYPE[q.type].icon;
  const extra=questExtra(q);
  if(q.type==='timed'&&q.deadline<=8)qcol=UI.red;
  qtext=q.item+' → '+shortName(q.to)+' · '+q.reward+(extra?' · '+extra:'')+
   (q.need>0?' · 残片 '+q.frags+'/'+q.need+(q.frags<q.need?' 打守卫!':' 完整!'):'')+
   ' · '+Math.round(Math.hypot(q.to.x-player.x,q.to.y-player.y)/10)+'m'+
   (quests.length>1?'  +'+(quests.length-1)+'单':'');}
 else qtext=delivered===0?'去驿站，点「互动」接第一个包裹'
  :storyIdx<STORY.length?'剧情：去'+shortName(byId(STORY[storyIdx].from))+'接任务'
  :'去任意地标点「互动」接包裹';
 if(quests.length&&delivered===0)qtext='沿金色箭头送到'+shortName(quests[0].to)+'，点「互动」交付';
 icon(qicon,14*u,54*u,19*u);
 ctx.textAlign='left';ctx.fillStyle=qcol;
 fitFont(qtext,14*u,W-56*u);ctx.fillText(qtext,38*u,68*u);
 if(toasts.length){const tt=toasts[0];
  const a=tt.t<.3?tt.t/.3:tt.t>3.8?Math.max(0,(4.5-tt.t)/.7):1;
  ctx.globalAlpha=a;ctx.font=FONTpx(13.5*u);
  const w=Math.min(W-24*u,ctx.measureText(tt.text).width+52*u);
  panel(W/2-w/2,82*u,w,28*u);icon('trophy',W/2-w/2+12*u,87*u,18*u);
  ctx.fillStyle='#B3541E';ctx.textAlign='left';
  fitFont(tt.text,13.5*u,w-48*u);ctx.fillText(tt.text,W/2-w/2+36*u,101*u);ctx.globalAlpha=1;}
 drawEdgeArrow(u,true);
 if(mapOpen)drawMinimap(u,true);
 if(msgT>0&&!dialogue&&titleT<=0){ctx.font=FONTpx(13*u);
  const w=Math.min(W-132*u,ctx.measureText(msg).width+44*u);
  let rows=[],cur='';for(const ch of msg){
   if(ctx.measureText(cur+ch).width>w-30*u){rows.push(cur);cur=ch;}else cur+=ch;}
  rows.push(cur);rows=rows.slice(0,3);
  const mh=(rows.length>2?62:rows.length>1?46:30)*u,my=H-(innerHeight<560?122:138)*u-(mh-30*u);
  panel(12*u,my,w,mh);ctx.fillStyle=UI.ink;ctx.textAlign='center';
  rows.forEach((r,i)=>{fitFont(r,13*u,w-28*u);
   ctx.fillText(r,12*u+w/2,my+(rows.length>1?19+i*17:20)*u);});}
 if(innerWidth<innerHeight){ctx.font=FONTpx(11*u);ctx.textAlign='center';
  ctx.fillStyle='rgba(46,32,16,.55)';ctx.fillText('横屏更宽敞',W/2+1*u,H-7*u);
  ctx.fillStyle='rgba(255,243,208,.9)';ctx.fillText('横屏更宽敞',W/2,H-8*u);}
 drawBossBar(u,true);
 drawContextPrompt(u,true);
 if(titleT>0)drawTitle(u,true);
 if(dialogue)drawDialogue(u);
 if(shopOpen)drawShop(u);
 if(cookOpen)drawCook(u);
 if(achOpen)drawAch(u);}
function drawTitle(u,compact){ // opening wooden sign splash
 const a=titleT>2.6?(3.2-titleT)/.6:titleT<.8?titleT/.8:1;
 ctx.globalAlpha=Math.max(0,Math.min(1,a));
 const w=(compact?Math.min(W-24*u,420*u):600*u),h=(compact?96:156)*u;
 const x=W/2-w/2,y=compact?84*u:150*u;
 panel(x,y,w,h);
 icon('lantern',x+16*u,y+14*u,26*u);icon('lantern',x+w-42*u,y+14*u,26*u);
 icon('wave',W/2-17*u,y+12*u,34*u);
 ctx.textAlign='center';ctx.fillStyle='#B3541E';
 ctx.font=FONTpx((compact?24:42)*u);
 ctx.lineWidth=2*u;ctx.strokeStyle='rgba(74,47,26,.55)';
 ctx.strokeText('Tide Courier',W/2,y+(compact?52:88)*u);
 ctx.fillText('Tide Courier',W/2,y+(compact?52:88)*u);
 ctx.fillStyle=UI.ink;ctx.font=FONTpx((compact?18:25)*u);
 ctx.fillText('潮 汐 驿 站',W/2,y+(compact?74:120)*u);
 ctx.fillStyle=UI.ink2;
 fitFont(compact?'送包裹·打守卫·拼残片·集邮戳 — 潮水会退，信会到':'10段剧情 · 残片守卫 · 集邮评级 · 潮汐灯会 — 潮水会退，信会到',(compact?11.5:15)*u,w-40*u);
 ctx.fillText(compact?'送包裹·打守卫·拼残片·集邮戳 — 潮水会退，信会到':'10段剧情 · 残片守卫 · 集邮评级 · 潮汐灯会 — 潮水会退，信会到',W/2,y+h-(compact?10:16)*u);
 ctx.globalAlpha=1;}
function drawContextPrompt(u,compact){
 const hint=contextHint();if(!hint||dialogue||shopOpen||achOpen)return;
 const bite=fishing.state==='bite';
 ctx.font=FONTpx((bite?19:16)*u);
 const w=Math.min(W-24*u,ctx.measureText(hint).width+48*u);
 const h=(bite?46:38)*u,x=W/2-w/2;
 const y=compact?H-(innerHeight<560?176:196)*u:H-186*u;
 if(bite){ctx.fillStyle='rgba(214,69,65,'+(.35+.3*Math.sin(t*10))+')';
  ctx.fillRect(x-5*u,y-5*u,w+10*u,h+10*u);}
 panel(x,y,w,h);icon(bite?'spark':'check',x+12*u,y+h/2-10*u,20*u);
 ctx.textAlign='left';ctx.fillStyle=bite?UI.red:UI.ink;
 fitFont(hint,(bite?19:16)*u,w-52*u);
 ctx.fillText(hint,x+38*u,y+h/2+(bite?7:6)*u);}
// ---------- desktop HUD ----------
function drawHUD(){ctx.setTransform(1,0,0,1,0,0);
 if(isCompact()){drawCompactHUD();return;}
 const u=DPR*Math.max(.52,Math.min(1,innerWidth/1080,innerHeight/640));
 // left status sign: hearts / coins / delivered, backpack / boat / shells
 panel(14*u,14*u,276*u,78*u);
 let x=28*u;const y1=46*u,y2=76*u;
 for(let i=0;i<playerMaxHP;i++){icon(i<playerHP?'heart':'heartEmpty',x,y1-16*u,20*u);x+=22*u;}
 x+=6*u;x+=statChip(x,y1,'coin',''+coins,u);
 statChip(x,y1,'parcel',''+delivered+' 单',u);
 x=28*u;
 x+=statChip(x,y2,'backpack',quests.length+'/'+capacity(),u,
  quests.length>=capacity()?UI.red:UI.ink);
 ctx.globalAlpha=player.hasBoat?1:.35;icon('boat',x,y2-16*u,20*u);ctx.globalAlpha=1;x+=30*u;
 if(shellsGot)x+=statChip(x,y2,'shell',''+shellsGot,u);
 if(festivalOn){icon('lantern',x,y2-16*u,20*u);x+=24*u;
  ctx.fillStyle='#B3541E';ctx.font=FONTpx(15*u);ctx.textAlign='left';
  ctx.fillText('灯会',x,y2);x+=36*u;}
 if(buffT>0)statChip(x,y2,'spark',Math.ceil(buffT)+'s',u);
 // right tide sign
 const gx=W-230*u;panel(gx,14*u,216*u,78*u);
 const[phIcon,phName]=phaseInfo();
 icon(phIcon,gx+16*u,24*u,22*u);
 ctx.fillStyle=UI.ink;ctx.font=FONTpx(17*u);ctx.textAlign='left';
 ctx.fillText(phName,gx+44*u,42*u);
 icon('wave',gx+104*u,24*u,22*u);
 ctx.fillStyle=tide>.82?UI.red:UI.ink2;ctx.font=FONTpx(16*u);
 const tideEta=Math.round((tideDir>0?1-tide:tide)*42);
 ctx.fillText(tide>.82?'满潮将至!':tide<.18?'滩涂可走':(tideDir>0?'▲满潮 ':'▼干潮 ')+tideEta+'s',gx+132*u,42*u);
 ctx.fillStyle=UI.woodDark;ctx.fillRect(gx+16*u,54*u,184*u,20*u);
 ctx.fillStyle='#123F54';ctx.fillRect(gx+19*u,57*u,178*u,14*u);
 const segs=12,filled=Math.round(segs*tide);
 for(let i=0;i<filled;i++){ctx.fillStyle=tide>.82?UI.red:i%2?UI.teal:UI.tealHi;
  ctx.fillRect(gx+(21+i*14.6)*u,59*u,11.5*u,10*u);}
 ctx.fillStyle='rgba(255,255,255,.75)';
 if(filled)ctx.fillRect(gx+21*u,59*u,(filled*14.6-4)*u,3.5*u);
 // quest card (top centre, two lines) or guidance card
 const qw=560*u,qx=W/2-qw/2,qy=14*u;
 panel(qx,qy,qw,66*u);
 if(!quests.length){
  const guide=delivered===0?'走到驿站站长身边，按 E 接下第一个包裹'
   :storyIdx<STORY.length?'剧情：去 '+byId(STORY[storyIdx].from).name+' 接任务'
   :'去任意地标按 E 接包裹赚钱';
  icon(storyIdx<STORY.length&&delivered>0?'scroll':'mail',qx+18*u,qy+16*u,34*u);
  ctx.fillStyle=UI.ink;ctx.textAlign='left';
  fitFont(guide,19*u,qw-90*u);ctx.fillText(guide,qx+64*u,qy+42*u);}
 else{const q=quests[0];
  // type badge
  ctx.fillStyle=UI.wood;cutRect(qx+14*u,qy+14*u,38*u,38*u,5*u);ctx.fill();
  ctx.fillStyle=UI.parchLight;cutRect(qx+17*u,qy+17*u,32*u,32*u,4*u);ctx.fill();
  icon(TYPE[q.type].icon,qx+20*u,qy+20*u,26*u);
  if(q.story)icon('scroll',qx+40*u,qy+8*u,16*u);
  ctx.textAlign='left';ctx.fillStyle=UI.ink;ctx.font=FONTpx(20*u);
  const itemW=ctx.measureText(q.item).width;
  ctx.fillText(q.item,qx+64*u,qy+32*u);
  icon('arrow',qx+70*u+itemW,qy+16*u,22*u);
  ctx.fillStyle='#B3541E';ctx.fillText(shortName(q.to),qx+98*u+itemW,qy+32*u);
  ctx.fillStyle=UI.ink2;ctx.font=FONTpx(14.5*u);
  const extra=questExtra(q);
  const sub=q.reward+' 金币 · '+Math.round(Math.hypot(q.to.x-player.x,q.to.y-player.y)/10)+'m'
   +(extra?' · '+extra:'')+(delivered===0?' · 沿金色箭头走，按 E 交付':'')
   +(quests.length>1?' · +'+(quests.length-1)+'单':'');
  ctx.fillStyle=q.type==='timed'&&q.deadline<=8?UI.red:UI.ink2;
  fitFont(sub,14.5*u,qw-210*u);ctx.fillText(sub,qx+64*u,qy+56*u);
  if(q.need>0){let sx=qx+qw-24*u-q.need*26*u;               // shard pips
   for(let i=0;i<q.need;i++){ctx.globalAlpha=i<q.frags?1:.32;
    icon('shard',sx,qy+22*u,22*u);ctx.globalAlpha=1;sx+=26*u;}
   ctx.font=FONTpx(13*u);ctx.textAlign='right';
   ctx.fillStyle=q.frags>=q.need?UI.green:UI.red;
   ctx.fillText(q.frags>=q.need?'完整!':'击败守卫',qx+qw-24*u,qy+58*u);}}
 // toasts: wooden signs with trophy icon
 toasts.forEach((tt,i)=>{const a=tt.t<.3?tt.t/.3:tt.t>3.8?Math.max(0,(4.5-tt.t)/.7):1;
  ctx.globalAlpha=a;ctx.font=FONTpx(17*u);
  const w=Math.min(600*u,ctx.measureText(tt.text).width+76*u);
  const y=((boss&&Math.hypot(player.x-boss.x,player.y-boss.y)<620?144:92)+i*52)*u;panel(W/2-w/2,y,w,44*u);
  icon('trophy',W/2-w/2+14*u,y+11*u,22*u);
  ctx.fillStyle='#B3541E';ctx.textAlign='left';
  fitFont(tt.text,17*u,w-64*u);ctx.fillText(tt.text,W/2-w/2+44*u,y+29*u);
  ctx.globalAlpha=1;});
 // message sign (bottom centre)
 if(msgT>0&&!dialogue){ctx.font=FONTpx(17*u);
  const w=Math.min(640*u,W-40*u,ctx.measureText(msg).width+72*u);
  const my=H-104*u;panel(W/2-w/2,my,w,46*u);
  icon('mail',W/2-w/2+14*u,my+12*u,22*u);
  ctx.fillStyle=UI.ink;ctx.textAlign='left';
  fitFont(msg,17*u,w-62*u);ctx.fillText(msg,W/2-w/2+44*u,my+30*u);}
 // controls hint: quiet parchment strip, hidden in screenshots
 const help='WASD/鼠标 移动 · E 互动 · F 生活 · J 攻击 · SPACE 上下船 · B 商店 · H 成就 · M 静音';
 ctx.font=FONTpx(14*u);ctx.textAlign='left';
 const hw=ctx.measureText(help).width+28*u;
 if(!shotFreeze&&hw<W-300*u&&!matchMedia('(pointer:coarse)').matches){
  ctx.globalAlpha=.88;panel(14*u,H-46*u,hw,34*u);ctx.globalAlpha=1;
  ctx.fillStyle=UI.ink2;ctx.fillText(help,28*u,H-24*u);}
 drawEdgeArrow(u,false);
 drawMinimap(u);
 drawBossBar(u,false);
 drawContextPrompt(u,false);
 if(titleT>0)drawTitle(u,false);
 if(dialogue)drawDialogue(u);
 if(shopOpen)drawShop(u);
 if(cookOpen)drawCook(u);
 if(achOpen)drawAch(u);}
function currentTarget(){return quests.length?((quests[0].frags<quests[0].need&&boss)?{x:boss.x,y:boss.y,name:'残片守卫'}:quests[0].to)
 :storyIdx<STORY.length?byId(STORY[storyIdx].from):null;}
function drawEdgeArrow(u,compact){ // off-screen goal pointer with distance
 const L=currentTarget();if(!L||dialogue||shopOpen||achOpen)return;
 const span=compact?Math.min(viewSpan,580):viewSpan;
 const zoom=Math.min(W,H)/span,cy=compact?H*.47:H/2;
 const sx=W/2+(L.x-cam.x)*zoom,sy=cy+(L.y-cam.y)*zoom;
 const mX=78*u,top=(compact?118:120)*u,bot=H-(compact?138:98)*u;
 if(sx>mX&&sx<W-mX&&sy>top&&sy<bot)return;
 const cx=Math.max(mX,Math.min(W-mX,sx)),cyy=Math.max(top,Math.min(bot,sy));
 const ang=Math.atan2(sy-cyy,sx-cx),dist=Math.round(Math.hypot(L.x-player.x,L.y-player.y)/10);
 const label=shortName(L)+' '+dist+'m';
 ctx.font=FONTpx(13*u);const lw=ctx.measureText(label).width+24*u;
 panel(cx-lw/2,cyy-15*u,lw,30*u);
 ctx.fillStyle=UI.ink;ctx.textAlign='center';ctx.fillText(label,cx,cyy+5*u);
 ctx.save();ctx.translate(cx,cyy);ctx.rotate(ang);
 const bob=Math.sin(t*5)*3*u;ctx.translate(Math.max(22*u,lw*.36)+bob,0);
 ctx.fillStyle=UI.woodDark;ctx.beginPath();
 ctx.moveTo(13*u,0);ctx.lineTo(-8*u,-10*u);ctx.lineTo(-8*u,10*u);ctx.closePath();ctx.fill();
 ctx.fillStyle=UI.goldHi;ctx.beginPath();
 ctx.moveTo(9*u,0);ctx.lineTo(-5*u,-7*u);ctx.lineTo(-5*u,7*u);ctx.closePath();ctx.fill();
 ctx.restore();}
function drawDialogue(u){const line=dialogue.lines[dialogue.i];
 const compact=isCompact();
 const w=compact?W-16*u:Math.min(880*u,W-40*u),x=W/2-w/2;
 const h=compact?80*u:112*u,y=compact?H-(innerHeight<560?186:202)*u:H-204*u;
 panel(x,y,w,h);
 icon('scroll',x+14*u,y+14*u,compact?20*u:26*u);
 ctx.textAlign='left';ctx.fillStyle=UI.ink;
 ctx.font=FONTpx((compact?15.5:20)*u);
 let rows=[],cur='';for(const ch of line){
  if(ctx.measureText(cur+ch).width>w-(compact?64:96)*u){rows.push(cur);cur=ch;}else cur+=ch;}
 rows.push(cur);rows.slice(0,2).forEach((r,i)=>
  ctx.fillText(r,x+(compact?42:56)*u,y+(compact?32+i*23:44+i*30)*u));
 ctx.fillStyle='#B3541E';ctx.font=FONTpx((compact?12.5:15)*u);ctx.textAlign='right';
 ctx.fillText(compact?'点「互动」继续 ▸':'按 E / 点击继续 ▸',x+w-(compact?74:24)*u,y+h-(compact?10:16)*u);}
function menuRows(u,title,titleIcon,sub,rows){ // shared shop/cook/achievements shell
 const compact=isCompact();
 const w=compact?Math.min(W-20*u,440*u):580*u;
 const h=compact?Math.min(H-28*u,380*u):Math.min(H-40*u,120*u+rows.length*74*u);
 const x=W/2-w/2,y=H/2-h/2;
 ctx.fillStyle=UI.veil;ctx.fillRect(0,0,W,H);
 panel(x,y,w,h,{title:title});
 icon(titleIcon,x+18*u,y+16*u,26*u);
 ctx.textAlign='center';ctx.fillStyle=UI.ink;
 fitFont(sub,compact?13.5*u:16*u,w-70*u);
 ctx.fillText(sub,W/2,y+(compact?52:58)*u);
 const top=y+(compact?64:72)*u,rh=(h-(compact?84:100)*u)/rows.length;
 shopRows=[];
 rows.forEach((r,i)=>{const ry=top+i*rh;
  shopRows.push({x:x+16*u,y:ry,w:w-32*u,h:rh-10*u,i});
  ctx.fillStyle=r.dim?'rgba(220,200,170,.75)':UI.parchLight;
  cutRect(x+16*u,ry,w-32*u,rh-10*u,5*u);ctx.fill();
  ctx.strokeStyle=r.dim?'#B8A88F':UI.woodLight;ctx.lineWidth=2*u;
  cutRect(x+16*u,ry,w-32*u,rh-10*u,5*u);ctx.stroke();
  if(r.icon)icon(r.icon,x+26*u,ry+rh/2-24*u,30*u);
  ctx.textAlign='left';ctx.fillStyle=r.dim?UI.inkFaint:UI.ink;
  ctx.font=FONTpx((compact?16:19)*u);
  ctx.fillText(r.name,x+(r.icon?66:28)*u,ry+rh/2-2*u);
  if(r.desc){ctx.fillStyle=r.dim?UI.inkFaint:UI.ink2;
   ctx.font=FONTpx((compact?12:14.5)*u);
   fitFont(r.desc,(compact?12:14.5)*u,w-(r.right?190:96)*u);
   ctx.fillText(r.desc,x+(r.icon?66:28)*u,ry+rh/2+(compact?16:20)*u);}
  if(r.right){ctx.textAlign='right';ctx.font=FONTpx((compact?16:19)*u);
   ctx.fillStyle=r.rightCol||'#B3541E';
   ctx.fillText(r.right,x+w-28*u,ry+rh/2+6*u);}});
 return{x,y,w,h};}
function drawShop(u){
 menuRows(u,'驿站商店','shop',
  '持有 '+coins+' 金币 · '+(isCompact()?'点一行购买 · 商店按钮关闭':'按 1/2/3 购买 · B/Esc 关闭'),
  SHOP.map((s,i)=>{const lv=up[s.key];
   return{icon:s.icon,name:(isCompact()?'':(i+1)+'. ')+s.name+'  '+'★'.repeat(lv)+'☆'.repeat(3-lv),
    desc:s.desc,right:lv>=3?'已满级':s.prices[lv]+' 金币',
    rightCol:lv>=3?UI.green:coins>=s.prices[lv]?'#B3541E':UI.red};}));}
function drawCook(u){
 menuRows(u,'篝火锅 · 海岛料理','pot',
  '食材 鱼'+bag.fish+' 南瓜'+bag.pumpkin+' 小麦'+bag.wheat+' 浆果'+bag.berry+
  (isCompact()?' · 点一行烹饪':' · 按 1/2/3 烹饪 · C/Esc 关闭'),
  RECIPES.map((r,i)=>({icon:r.icon,dim:!canCook(r),
   name:(isCompact()?'':(i+1)+'. ')+r.name+'  '+needText(r),desc:r.desc})));}
function drawAch(u){
 const compact=isCompact();
 const w=compact?Math.min(W-20*u,440*u):Math.min(W-40*u,720*u);
 const h=compact?Math.min(H-28*u,392*u):Math.min(H-40*u,470*u);
 const x=W/2-w/2,y=H/2-h/2;
 ctx.fillStyle=UI.veil;ctx.fillRect(0,0,W,H);
 panel(x,y,w,h,{title:'成就 '+achDone.size+'/'+ACH.length});
 const cols=compact?2:3,colW=(w-44*u)/cols,rh=(h-(compact?96:118)*u)/Math.ceil(ACH.length/cols);
 ACH.forEach((a,i)=>{const done=achDone.has(a.id);
  const cx=x+22*u+(i%cols)*colW,ry=y+(compact?56:66)*u+Math.floor(i/cols)*rh;
  ctx.fillStyle=done?UI.parchLight:'rgba(220,200,170,.7)';
  cutRect(cx,ry,colW-8*u,rh-6*u,4*u);ctx.fill();
  icon(done?'trophy':'lock',cx+8*u,ry+rh/2-(compact?15:19)*u,(compact?18:24)*u);
  ctx.textAlign='left';ctx.font=FONTpx((compact?13.5:17)*u);
  ctx.fillStyle=done?'#B3541E':UI.inkFaint;
  fitFont(a.name,(compact?13.5:17)*u,colW-(compact?40:54)*u);
  ctx.fillText(a.name,cx+(compact?32:42)*u,ry+rh/2-(compact?1:4)*u);
  if(!compact){ctx.font=FONTpx(13*u);ctx.fillStyle=done?UI.ink2:UI.inkFaint;
   fitFont(a.desc,13*u,colW-54*u);ctx.fillText(a.desc,cx+42*u,ry+rh/2+16*u);}});
 ctx.textAlign='center';ctx.fillStyle=UI.ink2;ctx.font=FONTpx((compact?12.5:15)*u);
 ctx.fillText('评级章 S×'+gradeCounts.S+' A×'+gradeCounts.A+' B×'+gradeCounts.B+' C×'+gradeCounts.C+' · 邮戳 '+stamps.size+'/5 · 按 H / Esc 关闭',W/2,y+h-16*u);}
function drawMinimap(u,compact){const narrow=innerWidth<560;
 const s=(compact?124:narrow?138:150)*u;
 const x0=W-s-(compact?12:16)*u,y0=compact?124*u:narrow?212*u:H-s-44*u;
 if(compact)panel(x0-6*u,y0-6*u,s+12*u,s+12*u);
 else{panel(x0-8*u,y0-32*u,s+16*u,s+42*u);
  icon('map',x0,y0-27*u,19*u);
  ctx.fillStyle=UI.ink2;ctx.font=FONTpx(15*u);ctx.textAlign='left';
  ctx.fillText('群岛地图',x0+24*u,y0-11*u);}
 if(!drawMinimap.cv||Math.abs(sea()-drawMinimap.sea)>.01){
  drawMinimap.sea=sea();
  if(!drawMinimap.cv){drawMinimap.cv=document.createElement('canvas');
   drawMinimap.cv.width=drawMinimap.cv.height=184;}
  const g=drawMinimap.cv.getContext('2d'),cell0=4;
  for(let j=0;j<46;j++)for(let i=0;i<46;i++){const wx=i/46*WORLD,wy=j/46*WORLD,e=cachedGround(wx,wy);
   g.fillStyle=e<sea()?'#1D6E8C':e<sea()+.028?'#EAD9A8':e<.62?'#5DA65C':e<.86?'#478A52':'#9AA3AD';
   g.fillRect(i*cell0,j*cell0,cell0+1,cell0+1);}}
 ctx.imageSmoothingEnabled=false;
 ctx.drawImage(drawMinimap.cv,x0,y0,s,s);
 ctx.strokeStyle='#B3541E';ctx.lineWidth=2.5*u;ctx.setLineDash([4*u,4*u]);
 for(const q of quests){ctx.beginPath();
  ctx.moveTo(x0+player.x/WORLD*s,y0+player.y/WORLD*s);
  ctx.lineTo(x0+q.to.x/WORLD*s,y0+q.to.y/WORLD*s);ctx.stroke();}
 ctx.setLineDash([]);
 for(const L of LANDMARKS){const isT=quests.some(q=>q.to===L);
  const mx=x0+L.x/WORLD*s,my=y0+L.y/WORLD*s,ms=(isT?11:8)*u;
  ctx.fillStyle=UI.woodDark;ctx.fillRect(mx-ms/2-2*u,my-ms/2-2*u,ms+4*u,ms+4*u);
  ctx.fillStyle=isT?UI.goldHi:UI.parchLight;ctx.fillRect(mx-ms/2,my-ms/2,ms,ms);
  if(isT){ctx.strokeStyle=UI.goldHi;ctx.lineWidth=2.5*u;
   const r=(11+3*Math.sin(t*4))*u;ctx.strokeRect(mx-r,my-r,r*2,r*2);}}
 ctx.fillStyle=UI.red;ctx.font=FONTpx(11*u);ctx.textAlign='center';
 for(const T of treasures)if(!T.dug)
  ctx.fillText('✕',x0+T.x/WORLD*s,y0+T.y/WORLD*s+4*u);
 ctx.fillStyle=UI.tealHi;
 for(const s2 of fishSpots)ctx.fillRect(x0+s2.x/WORLD*s-2.5*u,y0+s2.y/WORLD*s-2.5*u,5*u,5*u);
 if(boss){const bx2=x0+boss.x/WORLD*s,by2=y0+boss.y/WORLD*s;
  ctx.fillStyle=UI.red;ctx.beginPath();ctx.arc(bx2,by2,6*u,0,7);ctx.fill();
  ctx.strokeStyle=UI.goldHi;ctx.lineWidth=2*u;ctx.stroke();}
 const px0=x0+player.x/WORLD*s,py0=y0+player.y/WORLD*s;
 ctx.fillStyle='#FFFFFF';ctx.fillRect(px0-6*u,py0-6*u,12*u,12*u);
 ctx.fillStyle=UI.red;ctx.fillRect(px0-4*u,py0-4*u,8*u,8*u);}
function drawBossBar(u,compact){if(!boss||boss.hp<=0)return;
 if(Math.hypot(player.x-boss.x,player.y-boss.y)>620)return;
 const w=Math.min(W-40*u,480*u),x=W/2-w/2,y=compact?118*u:92*u; // compact: clear of toast + map button
 panel(x,y,w,44*u,{dark:true});
 icon('crown',x+14*u,y+11*u,22*u);
 ctx.textAlign='left';ctx.fillStyle=UI.redDark;ctx.font=FONTpx(15*u);
 ctx.fillText(boss.name+(boss.enraged?' · 愤怒狂暴!躲进屋子':boss.calmT>0?' · 累了,趁现在打':' · 残片守卫'),x+44*u,y+20*u);
 const bw=w-120*u,bx=x+44*u,by=y+27*u;
 ctx.fillStyle=UI.woodDark;ctx.fillRect(bx,by,bw,10*u);
 const segW=bw/Math.max(1,boss.maxHp);
 for(let i=0;i<boss.hp;i++){ctx.fillStyle=i%2?UI.red:'#E56B5F';
  ctx.fillRect(bx+i*segW+1*u,by+1.5*u,segW-2*u,7*u);}
 let sx=x+w-24*u-(boss.quest?boss.quest.need:3)*24*u;
 for(let i=0;i<(boss.quest?boss.quest.need:3);i++){icon('shard',sx,y+12*u,20*u);sx+=24*u;}}
