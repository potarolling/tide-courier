// Tide Courier — HUD: parchment-and-wood farmhouse panels (title/status,
// tide gauge, quest cards, minimap, dialogue, shop, achievements).
"use strict";
// ---------- HUD ----------
const INK='#4a2f1a',INK2='#7a4a26',PARCH='#f7e3b0',PARCH2='#fff3d0';
function panel(x,y,w,h){ // wooden frame + parchment inset + corner nails
 const u=Math.max(1,DPR);
 ctx.fillStyle='#7a4a26';ctx.fillRect(x,y,w,h);
 ctx.fillStyle='#9a6a38';ctx.fillRect(x,y,w,4*u);ctx.fillRect(x,y,4*u,h);
 ctx.fillStyle=PARCH;ctx.fillRect(x+5*u,y+5*u,w-10*u,h-10*u);
 ctx.fillStyle=PARCH2;ctx.fillRect(x+5*u,y+5*u,w-10*u,4*u);
 ctx.strokeStyle='rgba(185,133,77,.8)';ctx.lineWidth=2*u;
 ctx.strokeRect(x+9*u,y+9*u,w-18*u,h-18*u);
 ctx.fillStyle='#e8b04b';
 for(const[nx,ny]of[[x+8*u,y+8*u],[x+w-12*u,y+8*u],[x+8*u,y+h-12*u],[x+w-12*u,y+h-12*u]])
  ctx.fillRect(nx,ny,4*u,4*u);}
function fitFont(text,size,maxW){let n=size;ctx.font=FONTpx(n);
 while(ctx.measureText(text).width>maxW&&n>11*DPR){n-=.5;ctx.font=FONTpx(n);}return n;}
const shortName=L=>L.name.replace(/^[A-Za-z ]+/,''); // 灯塔 instead of Lantern Lighthouse 灯塔
// Compact HUD for phones / chat cards: one slim top bar + one quest line.
// The world keeps the rest of the screen; minimap hides behind the 🗺 button.
function drawCompactHUD(){const u=DPR;
 const phase=dayT<.22?'🌙':dayT<.32?'🌅':dayT<.68?'☀️':dayT<.8?'🌇':'🌙';
 panel(6*u,6*u,W-12*u,36*u);ctx.textAlign='left';ctx.fillStyle=INK;
 const stat='❤️'+playerHP+' 🪙'+coins+' 📦'+delivered+' 🎒'+quests.length+'/'+capacity()+(festivalOn?' 🏮灯会':'')+(buffT>0?' ✨'+Math.ceil(buffT)+'s':'')+(shellsGot?' 🐚'+shellsGot:'')+(player.hasBoat?' ⛵':'');
 fitFont(stat,15*u,W-190*u);ctx.fillText(stat,16*u,30*u);
 // tide: arrow + slim segmented bar + day phase, right-aligned cluster
 ctx.textAlign='right';ctx.font=FONTpx(15*u);ctx.fillStyle=INK;
 ctx.fillText(phase,W-14*u,30*u);
 const bx=W-138*u,bw=88*u;
 ctx.fillStyle='#6b4423';ctx.fillRect(bx,17*u,bw,12*u);
 ctx.fillStyle='#123f54';ctx.fillRect(bx+2*u,19*u,bw-4*u,8*u);
 const segs=10,filled=Math.round(segs*tide);
 for(let i=0;i<filled;i++){ctx.fillStyle=tide>.82?'#ef476f':i%2?'#2ea8b0':'#48cae4';
  ctx.fillRect(bx+(3+i*8.3)*u,20*u,6.8*u,6*u);}
 ctx.fillStyle=tide>.82?'#c0392b':INK2;ctx.font=FONTpx(14*u);
 ctx.fillText(tideDir>0?'🌊▲':'🌊▼',bx-5*u,30*u);
 // one-line quest strip
 let qtext,qcol=INK;
 if(quests.length){const q=quests[0];let extra='';
  if(q.type==='timed'){extra=q.deadline>0?' ⏳'+Math.ceil(q.deadline)+'s':' 已超时!';
   if(q.deadline<=8)qcol='#c0392b';}
  if(q.type==='fragile')extra=' 完好'+Math.round(q.integrity)+'%';
  if(q.need>0)extra+=' 🧩'+q.frags+'/'+q.need+(q.frags<q.need?' 击败守卫!':' ✓完整');
  qtext=TYPE[q.type].icon+' '+q.item+' → '+shortName(q.to)+' · '+q.reward+'🪙'+extra+
   (quests.length>1?'  +'+(quests.length-1)+'单':'');}
 else qtext=delivered===0?'① 去驿站，点「互动」接第一个包裹'
  :storyIdx<STORY.length?'📜 去'+shortName(byId(STORY[storyIdx].from))+'接剧情任务'
  :'📬 去任意地标点「互动」接包裹';
 if(quests.length&&delivered===0)qtext='② 沿金色箭头送到'+shortName(quests[0].to)+'，点「互动」交付';
 if(quests.length)qtext+=' · '+Math.round(Math.hypot(quests[0].to.x-player.x,quests[0].to.y-player.y)/10)+'m';
 panel(6*u,46*u,W-12*u,28*u);ctx.textAlign='center';ctx.fillStyle=qcol;
 fitFont(qtext,14*u,W-36*u);ctx.fillText(qtext,W/2,65*u);
 // single toast pill under the quest line
 if(toasts.length){const tt=toasts[0];
  const a=tt.t<.3?tt.t/.3:tt.t>3.8?Math.max(0,(4.5-tt.t)/.7):1;
  ctx.globalAlpha=a;ctx.font=FONTpx(13.5*u);
  const w=Math.min(W-24*u,ctx.measureText(tt.text).width+36*u);
  panel(W/2-w/2,78*u,w,27*u);ctx.fillStyle='#b3541e';ctx.textAlign='center';
  fitFont(tt.text,13.5*u,w-28*u);ctx.fillText(tt.text,W/2,96*u);ctx.globalAlpha=1;}
 drawEdgeArrow(u,true);
 if(mapOpen)drawMinimap(u,true);
 // message pill just above the touch controls
 if(msgT>0&&!dialogue){ctx.font=FONTpx(13*u);
  const w=Math.min(W-132*u,ctx.measureText(msg).width+40*u); // clear the E button
  let rows=[],cur='';for(const ch of msg){
   if(ctx.measureText(cur+ch).width>w-28*u){rows.push(cur);cur=ch;}else cur+=ch;}
  rows.push(cur);rows=rows.slice(0,3);
  const mh=(rows.length>2?62:rows.length>1?46:30)*u,my=H-(innerHeight<560?122:138)*u-(mh-30*u);
  panel(12*u,my,w,mh);ctx.fillStyle=INK;ctx.textAlign='center';
  rows.forEach((r,i)=>{fitFont(r,13*u,w-26*u);ctx.fillText(r,12*u+w/2,my+(rows.length>1?19+i*17:20)*u);});}
 if(innerWidth<innerHeight){ // tiny hint in the gap between joystick/buttons
  ctx.font=FONTpx(11*u);ctx.textAlign='center';
  ctx.fillStyle='rgba(46,32,16,.55)';
  ctx.fillText('横屏更宽敞',W/2+1*u,H-7*u);
  ctx.fillStyle='rgba(255,243,208,.9)';
  ctx.fillText('横屏更宽敞',W/2,H-8*u);}
 drawBossBar(u,true);
 drawContextPrompt(u,true);
 if(titleT>0)drawTitle(u,true);
 if(dialogue)drawDialogue(u);
 if(shopOpen)drawShop(u);
 if(cookOpen)drawCook(u);
 if(achOpen)drawAch(u);}
function drawTitle(u,compact){ // opening splash, fades after a few seconds
 const a=titleT>2.6?(3.2-titleT)/.6:titleT<.8?titleT/.8:1;
 ctx.globalAlpha=Math.max(0,Math.min(1,a));
 const w=(compact?Math.min(W-24*u,400*u):560*u),h=(compact?104:124)*u;
 const x=W/2-w/2,y=compact?112*u:168*u;
 panel(x,y,w,h);ctx.textAlign='center';
 ctx.fillStyle='#b3541e';ctx.font=FONTpx((compact?27:40)*u);
 ctx.fillText('🌊 Tide Courier',W/2,y+(compact?40:56)*u);
 ctx.fillStyle=INK;ctx.font=FONTpx((compact?17:24)*u);
 ctx.fillText('潮 汐 驿 站',W/2,y+(compact?66:92)*u);
 ctx.fillStyle=INK2;fitFont('送包裹 · 钓鱼 · 烹饪 · 潮汐灯会 — 潮水会退，信会到',(compact?13:17)*u,w-36*u);
 ctx.fillText('送包裹 · 钓鱼 · 烹饪 · 潮汐灯会 — 潮水会退，信会到',W/2,y+h-(compact?14:18)*u);
 ctx.globalAlpha=1;}
function drawContextPrompt(u,compact){
 const hint=contextHint();if(!hint||dialogue||shopOpen||achOpen)return;
 const bite=fishing.state==='bite';
 ctx.font=FONTpx((bite?19:16)*u);
 const w=Math.min(W-24*u,ctx.measureText(hint).width+44*u);
 const h=(bite?46:38)*u,x=W/2-w/2;
 const y=compact?H-(innerHeight<560?176:196)*u:H-186*u;
 if(bite){ctx.fillStyle='rgba(230,57,70,'+(.35+.3*Math.sin(t*10))+')';
  ctx.fillRect(x-5*u,y-5*u,w+10*u,h+10*u);}
 panel(x,y,w,h);ctx.textAlign='center';
 ctx.fillStyle=bite?'#c0392b':INK;
 fitFont(hint,(bite?19:16)*u,w-28*u);
 ctx.fillText(hint,W/2,y+h/2+(bite?7:6)*u);}
function drawHUD(){ctx.setTransform(1,0,0,1,0,0);
 if(isCompact()){drawCompactHUD();return;}
 // scale down on small screens so panels never overlap the playfield
 const u=DPR*Math.max(.52,Math.min(1,innerWidth/1080,innerHeight/640));
 const phase=dayT<.22?'🌙 夜':dayT<.32?'🌅 清晨':dayT<.68?'☀️ 白天':dayT<.8?'🌇 黄昏':'🌙 夜';
 panel(14*u,14*u,452*u,84*u);ctx.textAlign='left';
 ctx.fillStyle='#b3541e';ctx.font=FONTpx(23*u);
 ctx.fillText('🌊 Tide Courier 潮汐驿站',28*u,44*u);
 ctx.fillStyle=INK;
 const statLine='❤️'+playerHP+'  🪙 '+coins+'   📦 '+delivered+' 单   🎒 '+quests.length+'/'+capacity()+
  (player.hasBoat?'  ⛵':'')+(shellsGot?'  🐚'+shellsGot:'')+
  '  🐟'+bag.fish+'🎃'+bag.pumpkin+'🌾'+bag.wheat+'🍓'+bag.berry+
  (festivalOn?'  🏮灯会':'')+(buffT>0?'  ✨'+Math.ceil(buffT)+'s':'');
 fitFont(statLine,17*u,420*u);ctx.fillText(statLine,28*u,72*u);
 // tide gauge: wooden trough with segmented pixel water
 const gx=W-246*u;panel(gx,14*u,232*u,84*u);
 ctx.fillStyle=tide>.82?'#c0392b':INK2;ctx.font=FONTpx(18*u);
 ctx.fillText((tideDir>0?'🌊 涨潮中':'🌊 退潮中')+(tide>.82?' · 浅滩已淹!':tide<.18?' · 滩涂可走':''),gx+16*u,42*u);
 ctx.fillStyle='#6b4423';ctx.fillRect(gx+14*u,50*u,204*u,22*u);
 ctx.fillStyle='#123f54';ctx.fillRect(gx+17*u,53*u,198*u,16*u);
 const segs=13,filled=Math.round(segs*tide);
 for(let i=0;i<filled;i++){
  ctx.fillStyle=tide>.82?'#ef476f':i%2?'#2ea8b0':'#48cae4';
  ctx.fillRect(gx+(19+i*15.2)*u,55*u,12.5*u,12*u);}
 ctx.fillStyle='rgba(255,255,255,.75)';
 ctx.fillRect(gx+19*u,55*u,Math.max(0,filled*15.2-4)*u,4*u);
 // quest cards (top center, stacked)
 ctx.textAlign='center';
 if(!quests.length){
  const next=delivered===0?'① 走到驿站站长身边，按 E 接下第一个包裹'
   :storyIdx<STORY.length?'📜 剧情：去 '+byId(STORY[storyIdx].from).name+' 接任务':'📬 去任意地标按 E 接包裹赚钱';
  panel(W/2-300*u,110*u,600*u,42*u);ctx.fillStyle=INK;
  fitFont(next,18*u,556*u);ctx.fillText(next,W/2,137*u);}
 quests.slice(0,1).forEach((q,i)=>{const y=110*u+i*52*u;
  panel(W/2-310*u,y,620*u,42*u);
  let extra='';
  if(q.type==='timed')extra=q.deadline>0?' · ⏳'+Math.ceil(q.deadline)+'s':' · 已超时!';
  if(q.type==='fragile')extra=' · 完好 '+Math.round(q.integrity)+'%';
  if(q.need>0)extra+=' · 🧩'+q.frags+'/'+q.need+(q.frags<q.need?' 击败守卫!':' ✓完整');
  ctx.fillStyle=q.type==='timed'&&q.deadline<=8?'#c0392b':INK;
  const qtext=(q.story?'📜 ':'')+TYPE[q.type].icon+'【'+TYPE[q.type].label+'】'+q.item+' → '+q.to.name+
   ' · '+q.reward+'🪙'+extra+' · '+Math.round(Math.hypot(q.to.x-player.x,q.to.y-player.y)/10)+'m'
   +(delivered===0&&i===0?'  ② 沿金色箭头走，按 E 交付':'');
  fitFont(qtext+(quests.length>1?'  +'+(quests.length-1)+'单':''),18*u,580*u);ctx.fillText(qtext+(quests.length>1?'  +'+(quests.length-1)+'单':''),W/2,y+28*u);});
 // toasts as little wooden signs
 toasts.forEach((tt,i)=>{const a=tt.t<.3?tt.t/.3:tt.t>3.8?Math.max(0,(4.5-tt.t)/.7):1;
  ctx.globalAlpha=a;panel(W/2-280*u,(176+i*54)*u,560*u,46*u);
  ctx.fillStyle='#b3541e';ctx.textAlign='center';
  fitFont(tt.text,19*u,516*u);
  ctx.fillText(tt.text,W/2,(176+i*54+30)*u);ctx.globalAlpha=1;});
 // message bar
 if(msgT>0&&!dialogue){ctx.font=FONTpx(19*u);
  const w=Math.min(620*u,W-40*u,ctx.measureText(msg).width+56*u);
  const my=H-(innerWidth<560?410:122)*u; // clear the touch joystick on phones
  panel(W/2-w/2,my,w,48*u);ctx.fillStyle=INK;ctx.textAlign='center';
  ctx.fillText(msg,W/2,my+31*u);}
 // controls hint on a parchment strip
 const help='WASD/鼠标/摇杆 移动 · E 接单交付 · F 钓鱼/收获/挖宝 · J 攻击 · C 篝火锅烹饪 · SPACE 上下船 · B 商店 · H 成就 · M 静音';
 ctx.font=FONTpx(15.5*u);ctx.textAlign='left';
 const hw=ctx.measureText(help).width+28*u;
 if(!shotFreeze&&hw<W-260*u&&!matchMedia('(pointer:coarse)').matches){panel(14*u,H-46*u,hw,34*u);ctx.fillStyle=INK2;
  ctx.fillText(help,28*u,H-24*u);}
 drawEdgeArrow(u,false);
 drawMinimap(u);
 drawBossBar(u,false);
 drawContextPrompt(u,false);
 if(titleT>0)drawTitle(u,false);
 if(dialogue)drawDialogue(u);
 if(shopOpen)drawShop(u);
 if(cookOpen)drawCook(u);
 if(achOpen)drawAch(u);}
function currentTarget(){return quests.length?((quests[0].frags<quests[0].need&&boss)?{x:boss.x,y:boss.y,name:'👑 残片守卫'}:quests[0].to)
 :storyIdx<STORY.length?byId(STORY[storyIdx].from):null;}
function drawEdgeArrow(u,compact){ // off-screen goal pointer with distance
 const L=currentTarget();if(!L||dialogue||shopOpen||achOpen)return;
 const span=compact?Math.min(viewSpan,580):viewSpan;
 const zoom=Math.min(W,H)/span,cy=compact?H*.47:H/2;
 const sx=W/2+(L.x-cam.x)*zoom,sy=cy+(L.y-cam.y)*zoom;
 const mX=74*u,top=(compact?104:204)*u,bot=H-(compact?138:98)*u;
 if(sx>mX&&sx<W-mX&&sy>top&&sy<bot)return; // goal already on screen
 const cx=Math.max(mX,Math.min(W-mX,sx)),cyy=Math.max(top,Math.min(bot,sy));
 const ang=Math.atan2(sy-cyy,sx-cx),dist=Math.round(Math.hypot(L.x-player.x,L.y-player.y)/10);
 const label=shortName(L)+' '+dist+'m';
 ctx.font=FONTpx(13*u);const lw=ctx.measureText(label).width+22*u;
 panel(cx-lw/2,cyy-15*u,lw,30*u);
 ctx.fillStyle=INK;ctx.textAlign='center';ctx.fillText(label,cx,cyy+5*u);
 ctx.save();ctx.translate(cx,cyy);ctx.rotate(ang);
 const bob=Math.sin(t*5)*3*u;ctx.translate(Math.max(20*u,lw*.34)+bob,0);
 ctx.fillStyle='#7a4a26';ctx.beginPath();
 ctx.moveTo(13*u,0);ctx.lineTo(-8*u,-10*u);ctx.lineTo(-8*u,10*u);ctx.closePath();ctx.fill();
 ctx.fillStyle='#ffd166';ctx.beginPath();
 ctx.moveTo(9*u,0);ctx.lineTo(-5*u,-7*u);ctx.lineTo(-5*u,7*u);ctx.closePath();ctx.fill();
 ctx.restore();}
function drawDialogue(u){const line=dialogue.lines[dialogue.i];
 const compact=isCompact();
 const w=compact?W-16*u:Math.min(880*u,W-40*u),x=W/2-w/2;
 const h=compact?78*u:104*u,y=compact?H-(innerHeight<560?186:202)*u:H-196*u;
 panel(x,y,w,h);ctx.textAlign='left';ctx.fillStyle=INK;
 ctx.font=FONTpx((compact?15.5:21)*u);
 let rows=[],cur='';for(const ch of line){if(ctx.measureText(cur+ch).width>w-(compact?30:56)*u){rows.push(cur);cur=ch;}else cur+=ch;}
 rows.push(cur);rows.slice(0,2).forEach((r,i)=>ctx.fillText(r,x+(compact?16:28)*u,y+(compact?30+i*23:42+i*30)*u));
 ctx.fillStyle='#b3541e';ctx.font=FONTpx((compact?12.5:16)*u);ctx.textAlign='right';
 ctx.fillText(compact?'点「互动」继续 ▸':'按 E / 点击继续 ▸',x+w-(compact?74:24)*u,y+h-(compact?10:16)*u);}
function drawShop(u){if(isCompact()){ // fit the whole shop inside a phone card
  const w=Math.min(W-20*u,430*u),h=Math.min(H-28*u,356*u),x=W/2-w/2,y=H/2-h/2;
  ctx.fillStyle='rgba(46,32,16,.5)';ctx.fillRect(0,0,W,H);panel(x,y,w,h);
  ctx.textAlign='center';ctx.fillStyle='#b3541e';ctx.font=FONTpx(22*u);
  ctx.fillText('🏪 驿站商店',W/2,y+36*u);
  ctx.fillStyle=INK;fitFont('持有金币 🪙 '+coins+' · 点一行购买 · 商店按钮关闭',13.5*u,w-36*u);
  ctx.fillText('持有金币 🪙 '+coins+' · 点一行购买 · 商店按钮关闭',W/2,y+60*u);
  const rh=(h-84*u)/3;shopRows=[];
  SHOP.forEach((s,i)=>{const lv=up[s.key],ry=y+72*u+i*rh;
   shopRows.push({x:x+16*u,y:ry,w:w-32*u,h:rh-10*u,i});
   ctx.fillStyle=PARCH2;ctx.fillRect(x+16*u,ry,w-32*u,rh-10*u);
   ctx.strokeStyle='#b9854d';ctx.lineWidth=2*u;
   ctx.strokeRect(x+16*u,ry,w-32*u,rh-10*u);
   ctx.textAlign='left';ctx.fillStyle=INK;ctx.font=FONTpx(17*u);
   ctx.fillText(s.icon+' '+s.name+' '+'★'.repeat(lv)+'☆'.repeat(3-lv),x+28*u,ry+rh/2-4*u);
   ctx.fillStyle=INK2;ctx.font=FONTpx(12.5*u);ctx.fillText(s.desc,x+28*u,ry+rh/2+17*u);
   ctx.textAlign='right';ctx.font=FONTpx(17*u);
   ctx.fillStyle=lv>=3?'#2f7d3b':coins>=s.prices[lv]?'#b3541e':'#c0392b';
   ctx.fillText(lv>=3?'已满级':s.prices[lv]+' 🪙',x+w-28*u,ry+rh/2+6*u);});
  return;}
 const w=560*u,h=380*u,x=W/2-w/2,y=H/2-h/2;
 ctx.fillStyle='rgba(46,32,16,.5)';ctx.fillRect(0,0,W,H);panel(x,y,w,h);
 ctx.textAlign='center';ctx.fillStyle='#b3541e';ctx.font=FONTpx(28*u);
 ctx.fillText('🏪 驿站商店',W/2,y+48*u);
 ctx.fillStyle=INK;ctx.font=FONTpx(19*u);
 ctx.fillText('持有金币 🪙 '+coins+' · 按数字键 1/2/3 购买 · B/Esc 关闭',W/2,y+82*u);
 SHOP.forEach((s,i)=>{const lv=up[s.key],ry=y+(112+i*82)*u;
  ctx.fillStyle=PARCH2;ctx.fillRect(x+30*u,ry,w-60*u,68*u);
  ctx.strokeStyle='#b9854d';ctx.lineWidth=2.5*u;
  ctx.strokeRect(x+30*u,ry,w-60*u,68*u);
  ctx.textAlign='left';ctx.fillStyle=INK;ctx.font=FONTpx(22*u);
  ctx.fillText((i+1)+'. '+s.icon+' '+s.name+'  '+'★'.repeat(lv)+'☆'.repeat(3-lv),x+52*u,ry+30*u);
  ctx.fillStyle=INK2;ctx.font=FONTpx(17*u);ctx.fillText(s.desc,x+52*u,ry+56*u);
  ctx.textAlign='right';ctx.font=FONTpx(21*u);
  ctx.fillStyle=lv>=3?'#2f7d3b':coins>=s.prices[lv]?'#b3541e':'#c0392b';
  ctx.fillText(lv>=3?'已满级':s.prices[lv]+' 🪙',x+w-52*u,ry+42*u);});}
function drawAch(u){if(isCompact()){
  const w=Math.min(W-20*u,430*u),h=Math.min(H-28*u,372*u),x=W/2-w/2,y=H/2-h/2;
  ctx.fillStyle='rgba(46,32,16,.5)';ctx.fillRect(0,0,W,H);panel(x,y,w,h);
  ctx.textAlign='center';ctx.fillStyle='#b3541e';ctx.font=FONTpx(21*u);
  ctx.fillText('🏆 成就 '+achDone.size+'/'+ACH.length,W/2,y+38*u);
  const rh=(h-96*u)/ACH.length;
  ACH.forEach((a,i)=>{const done=achDone.has(a.id),ry=y+72*u+i*rh;
   ctx.textAlign='left';ctx.font=FONTpx(15.5*u);
   ctx.fillStyle=done?'#b3541e':'rgba(74,47,26,.45)';
   ctx.fillText((done?'🏆 ':'🔒 ')+a.name,x+26*u,ry);
   ctx.textAlign='right';ctx.font=FONTpx(13*u);
   ctx.fillStyle=done?INK:'rgba(74,47,26,.45)';
   ctx.fillText(a.desc,x+w-26*u,ry);});
  ctx.textAlign='center';ctx.fillStyle=INK2;ctx.font=FONTpx(13*u);
  ctx.fillText('按 H / Esc 关闭',W/2,y+h-16*u);return;}
 const w=540*u,h=Math.min(H-24*u,612*u),x=W/2-w/2,y=H/2-h/2;
 ctx.fillStyle='rgba(46,32,16,.5)';ctx.fillRect(0,0,W,H);panel(x,y,w,h);
 ctx.textAlign='center';ctx.fillStyle='#b3541e';ctx.font=FONTpx(27*u);
 ctx.fillText('🏆 成就 '+achDone.size+'/'+ACH.length,W/2,y+48*u);
 ACH.forEach((a,i)=>{const done=achDone.has(a.id),ry=y+(82+i*35)*u;
  ctx.textAlign='left';ctx.font=FONTpx(20*u);
  ctx.fillStyle=done?'#b3541e':'rgba(74,47,26,.45)';
  ctx.fillText((done?'🏆 ':'🔒 ')+a.name,x+52*u,ry);
  ctx.font=FONTpx(17*u);ctx.fillStyle=done?INK:'rgba(74,47,26,.45)';
  ctx.fillText(a.desc,x+250*u,ry);});
 ctx.textAlign='center';ctx.fillStyle=INK2;ctx.font=FONTpx(16*u);
 ctx.fillText('按 H / Esc 关闭',W/2,y+h-24*u);}
function drawMinimap(u,compact){const narrow=innerWidth<560;
 const s=(compact?124:narrow?138:150)*u;
 const x0=W-s-(compact?12:16)*u,y0=compact?124*u:narrow?212*u:H-s-44*u;
 if(compact){panel(x0-6*u,y0-6*u,s+12*u,s+12*u);}
 else{panel(x0-8*u,y0-32*u,s+16*u,s+42*u);
  ctx.fillStyle=INK2;ctx.font=FONTpx(15*u);ctx.textAlign='left';
  ctx.fillText('🗺️ 群岛地图',x0,y0-11*u);}
 // prerendered minimap base (repainted only when the tide band changes)
 if(!drawMinimap.cv||Math.abs(sea()-drawMinimap.sea)>.01){
  drawMinimap.sea=sea();
  if(!drawMinimap.cv){drawMinimap.cv=document.createElement('canvas');
   drawMinimap.cv.width=drawMinimap.cv.height=184;}
  const g=drawMinimap.cv.getContext('2d'),cell0=4;
  for(let j=0;j<46;j++)for(let i=0;i<46;i++){const wx=i/46*WORLD,wy=j/46*WORLD,e=cachedGround(wx,wy);
   g.fillStyle=e<sea()?'#1f8aa5':e<sea()+.028?'#f2d492':e<.62?'#79c74f':e<.86?'#439647':'#9aa3a8';
   g.fillRect(i*cell0,j*cell0,cell0+1,cell0+1);}}
 ctx.imageSmoothingEnabled=false;
 ctx.drawImage(drawMinimap.cv,x0,y0,s,s);
 ctx.strokeStyle='#b3541e';ctx.lineWidth=2.5*u;ctx.setLineDash([4*u,4*u]);
 for(const q of quests){ctx.beginPath();
  ctx.moveTo(x0+player.x/WORLD*s,y0+player.y/WORLD*s);
  ctx.lineTo(x0+q.to.x/WORLD*s,y0+q.to.y/WORLD*s);ctx.stroke();}
 ctx.setLineDash([]);
 for(const L of LANDMARKS){const isT=quests.some(q=>q.to===L);
  const mx=x0+L.x/WORLD*s,my=y0+L.y/WORLD*s,ms=(isT?11:8)*u;
  ctx.fillStyle='#7a4a26';ctx.fillRect(mx-ms/2-2*u,my-ms/2-2*u,ms+4*u,ms+4*u);
  ctx.fillStyle=isT?'#ffd166':'#fff3d0';ctx.fillRect(mx-ms/2,my-ms/2,ms,ms);
  if(isT){ctx.strokeStyle='#ffd166';ctx.lineWidth=2.5*u;
   const r=(11+3*Math.sin(t*4))*u;ctx.strokeRect(mx-r,my-r,r*2,r*2);}}
 ctx.fillStyle='#e63946';ctx.font=FONTpx(11*u);ctx.textAlign='center';
 for(const T of treasures)if(!T.dug)
  ctx.fillText('✕',x0+T.x/WORLD*s,y0+T.y/WORLD*s+4*u);
 ctx.fillStyle='#48cae4';
 for(const s2 of fishSpots)ctx.fillRect(x0+s2.x/WORLD*s-2.5*u,y0+s2.y/WORLD*s-2.5*u,5*u,5*u);
 if(boss){const bx2=x0+boss.x/WORLD*s,by2=y0+boss.y/WORLD*s;
  ctx.fillStyle='#e63946';ctx.beginPath();ctx.arc(bx2,by2,6*u,0,7);ctx.fill();
  ctx.strokeStyle='#ffd166';ctx.lineWidth=2*u;ctx.stroke();}
 const px0=x0+player.x/WORLD*s,py0=y0+player.y/WORLD*s;
 ctx.fillStyle='#ffffff';ctx.fillRect(px0-6*u,py0-6*u,12*u,12*u);
 ctx.fillStyle='#e63946';ctx.fillRect(px0-4*u,py0-4*u,8*u,8*u);}

function drawCook(u){ // campfire cooking menu (tap row on phones, 1/2/3 on desktop)
 const compact=isCompact();
 const w=compact?Math.min(W-20*u,430*u):580*u,h=compact?Math.min(H-28*u,372*u):404*u;
 const x=W/2-w/2,y=H/2-h/2;
 ctx.fillStyle='rgba(46,32,16,.5)';ctx.fillRect(0,0,W,H);panel(x,y,w,h);
 ctx.textAlign='center';ctx.fillStyle='#b3541e';ctx.font=FONTpx((compact?22:28)*u);
 ctx.fillText('🍲 篝火锅 · 海岛料理',W/2,y+(compact?36:48)*u);
 ctx.fillStyle=INK;fitFont('食材 🐟'+bag.fish+' 🎃'+bag.pumpkin+' 🌾'+bag.wheat+' 🍓'+bag.berry+
  (compact?' · 点一行烹饪':' · 按 1/2/3 烹饪 · C/Esc 关闭'),(compact?14:18)*u,w-36*u);
 ctx.fillText('食材 🐟'+bag.fish+' 🎃'+bag.pumpkin+' 🌾'+bag.wheat+' 🍓'+bag.berry+
  (compact?' · 点一行烹饪':' · 按 1/2/3 烹饪 · C/Esc 关闭'),W/2,y+(compact?60:82)*u);
 const rh=(h-(compact?84:112)*u)/3;shopRows=[];
 RECIPES.forEach((r,i)=>{const ok=canCook(r),ry=y+(compact?72:104)*u+i*rh;
  shopRows.push({x:x+16*u,y:ry,w:w-32*u,h:rh-10*u,i});
  ctx.fillStyle=ok?PARCH2:'rgba(220,200,170,.75)';
  ctx.fillRect(x+16*u,ry,w-32*u,rh-10*u);
  ctx.strokeStyle=ok?'#b9854d':'#b8a88f';ctx.lineWidth=2*u;
  ctx.strokeRect(x+16*u,ry,w-32*u,rh-10*u);
  ctx.textAlign='left';ctx.fillStyle=ok?INK:'rgba(74,47,26,.5)';
  ctx.font=FONTpx((compact?17:22)*u);
  ctx.fillText((compact?'':(i+1)+'. ')+r.icon+' '+r.name+'  '+needText(r),x+28*u,ry+rh/2-4*u);
  ctx.fillStyle=ok?INK2:'rgba(74,47,26,.45)';ctx.font=FONTpx((compact?12.5:16)*u);
  ctx.fillText(r.desc,x+28*u,ry+rh/2+(compact?17:22)*u);});}

function drawBossBar(u,compact){if(!boss||boss.hp<=0)return;
 if(Math.hypot(player.x-boss.x,player.y-boss.y)>620)return;
 const w=Math.min(W-40*u,520*u),x=W/2-w/2,y=compact?82*u:158*u;
 panel(x,y,w,40*u);ctx.textAlign='center';ctx.fillStyle='#c0392b';
 ctx.font=FONTpx(15*u);
 ctx.fillText('👑 '+boss.name+'  🧩残片守卫',W/2,y+17*u);
 ctx.fillStyle='#5b3a1e';ctx.fillRect(x+16*u,y+24*u,w-32*u,9*u);
 ctx.fillStyle='#e63946';
 ctx.fillRect(x+16*u,y+24*u,(w-32*u)*Math.max(0,boss.hp/boss.maxHp),9*u);}
