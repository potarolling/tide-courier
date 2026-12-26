// Tide Courier — world rendering: warm pixel-art archipelago (original,
// procedural; cozy farming-town palette: checkerboard grass, dirt paths,
// tilled crop rows, pixel cottages, big-headed pixel folk, lantern light).
// Everything is drawn as snapped pixel blocks / sprite maps — no assets.
"use strict";
// ---------- pixel helpers ----------
const FONTpx=n=>`bold ${n}px "PingFang SC","Microsoft YaHei","Noto Sans SC",sans-serif`;
// v8 master palette (32 colours, ramp-organised; warm light, cool shadow)
const PAL8={ink:"#33262E",grass:"#5DA65C",grassD:"#3F7A4E",grassL:"#8CC46A",seaDeep:"#14486B",sea:"#1D6E8C",seaL:"#2E96A8",shallow:"#6FC3B8",foam:"#EAF6F2",sand:"#EAD9A8",dirt:"#B98A5A",gold:"#FFD166",danger:"#D64541",paper:"#F6E7C8"};
// v10 fine-pixel tiers: same world/camera/footprint, smaller pixel grid.
const PX={fine:1.6,mid:2.2,coarse:3.2};
// stepped pixel ellipse with optional dark outline (round bodies, no rectangles)
function blob(x,y,rx,ry,col,ol){if(ol)blob(x,y+1.6,rx+2,ry+2,ol);
 for(let dy=-ry;dy<ry;dy+=2){const f=dy/ry,w=rx*Math.sqrt(Math.max(0,1-f*f));
  px(x-w,y+dy,w*2,2.2,col);}}
function tri(x,y,w,h,col,dir){for(let i=0;i<h;i+=1.6){const f=i/h;
  px(dir>0?x:x-w*f,y+i,dir>0?w*f:w*f,1.8,col);}}
function px(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),Math.ceil(w),Math.ceil(h));}
function h2(x,y){let n=(Math.imul(x|0,374761393)+Math.imul(y|0,668265263))|0;
 n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967295;}
function shade(hex,f){const n=parseInt(hex.slice(1),16); // hue-shifted ramp: shadows lean blue, highlights lean warm
 let r=(n>>16)&255,g=(n>>8)&255,b=n&255;
 if(f<1){r*=f*.92;g*=f;b=Math.min(255,b*f*1.12+6);}
 else{r=Math.min(255,r*f*1.06+6);g=Math.min(255,g*f);b*=Math.min(1,f*.94);}
 return `rgb(${r|0},${g|0},${b|0})`;}
// draw a string-map sprite; palette maps char->colour, '.' = transparent.
// v10: offscreen cache (quantised p) so finer grids cost one drawImage.
const spriteCache=new Map();
function sprite(map,pal,x,y,p,flip){
 p=Math.round(p*4)/4;
 const key=map.join('/')+'|'+Object.entries(pal).join(',')+'|'+p+'|'+(flip?1:0);
 let cv2=spriteCache.get(key);
 if(!cv2){if(spriteCache.size>420)spriteCache.clear();
  cv2=document.createElement('canvas');
  cv2.width=Math.ceil(map[0].length*p);cv2.height=Math.ceil(map.length*p);
  const g=cv2.getContext('2d');
  for(let r=0;r<map.length;r++){const row=map[r];let c0=0;
   while(c0<row.length){const ch=row[c0];let c1=c0+1;
    while(c1<row.length&&row[c1]===ch)c1++;
    if(ch!=='.'&&pal[ch]){const sx=flip?(row.length-c1)*p:c0*p;
     g.fillStyle=pal[ch];g.fillRect(Math.round(sx),Math.round(r*p),
      Math.ceil((c1-c0)*p),Math.ceil(p));}
    c0=c1;}}
  spriteCache.set(key,cv2);}
 ctx.drawImage(cv2,Math.round(x),Math.round(y));}
// 16x22 folk maps -> 32x44 fine grid (each cell split 2x2, same footprint)
const fineCache=new WeakMap();
function fineMap(map){let m=fineCache.get(map);if(m)return m;
 m=[];for(const row of map){const r=[...row].map(c=>c+c).join('');m.push(r,r);}
 fineCache.set(map,m);return m;}
// blocky ellipse shadow made of pixel rows
function pxShadow(x,y,rx,ry,a){ctx.fillStyle=`rgba(46,64,32,${a||.28})`;
 const rows=Math.max(2,Math.round(ry/2));
 for(let i=0;i<rows;i++){const f=i/(rows-1)*2-1,w=rx*Math.sqrt(Math.max(0,1-f*f));
  ctx.fillRect(Math.round(x-w),Math.round(y+f*ry),Math.round(w*2),2);}}
let glowCv=null;
function glow(x,y,r,a){if(a<=0)return; // cached radial sprite, no per-frame gradients
 if(!glowCv){glowCv=document.createElement('canvas');glowCv.width=glowCv.height=128;
  const g=glowCv.getContext('2d'),gr=g.createRadialGradient(64,64,2,64,64,64);
  gr.addColorStop(0,'rgba(255,214,120,1)');gr.addColorStop(1,'rgba(255,214,120,0)');
  g.fillStyle=gr;g.fillRect(0,0,128,128);}
 ctx.globalAlpha=Math.min(1,a);
 ctx.drawImage(glowCv,x-r,y-r,r*2,r*2);ctx.globalAlpha=1;}
const sunElev=()=>Math.sin((dayT-.25)*Math.PI*2);       // -1 night .. 1 noon
const darkness=()=>Math.max(0,Math.min(.62,.38-sunElev()*.55)); // v12: dusk falls earlier, night runs deeper
const isNight=()=>darkness()>.30;
const clamp01=v=>Math.max(0,Math.min(1,v));
const nightF=()=>{const e=sunElev();const f=clamp01((.18-e)/.56);return f*f*(3-2*f);};
let camT=null;
// ---------- static scenery layout: paths, farm plots ----------
const PATHS=[['post','light'],['post','market'],['post','pines'],
 ['market','bell'],['pines','bell'],['light','market']];
function segDist(x,y,a,b){const dx=b.x-a.x,dy=b.y-a.y,L2=dx*dx+dy*dy;
 let f=L2?((x-a.x)*dx+(y-a.y)*dy)/L2:0;f=Math.max(0,Math.min(1,f));
 return Math.hypot(x-(a.x+dx*f),y-(a.y+dy*f));}
const FARMS=[ // tilled plots on dry ground near each landmark: x,y,w,h,crop
 {x:1124,y:1404,w:128,h:96,kind:'pumpkin'},   // Tide Post
 {x:1650,y:980,w:128,h:96,kind:'wheat'},      // Coral Market fields
 {x:1050,y:1720,w:112,h:96,kind:'berry'},     // Whispering Pines
 {x:1750,y:1690,w:112,h:80,kind:'pumpkin'},   // Sunken Bell
 {x:860,y:760,w:112,h:80,kind:'berry'}];      // Lighthouse garden
// harvestable crop spots inside each farm plot (ripen over time, E/F to pick)
const crops=[];
for(const f of FARMS)for(let cy=f.y+22;cy<f.y+f.h-8;cy+=30)
 for(let cx=f.x+20;cx<f.x+f.w-8;cx+=32)
  crops.push({x:cx+((cy*7)%9)-4,y:cy,kind:f.kind,grow:.35+((cx*13+cy*7)%60)/90,ph:(cx+cy)%9});
const CELL=8,GCELL=Math.ceil(WORLD/CELL); // v10 finer terrain grid, same 2600 canvas
// Performance guard: elevation/path/farm/patch are precomputed once on a
// coarse 16u grid and bilinearly sampled by the 8u paint pass, so a tide
// repaint stays cheap (no 105k noise/ground evaluations per repaint).
const GC=16,GN=Math.ceil(WORLD/GC)+1;
const pathGrid=new Float32Array(GN*GN),farmGrid=new Int8Array(GN*GN).fill(-1);
const elevGrid=new Float32Array(GN*GN),patchGrid=new Float32Array(GN*GN);
for(let j=0;j<GN;j++)for(let i=0;i<GN;i++){
 const x=i*GC,y=j*GC;let d=1e9;
 for(const[a,b]of PATHS)d=Math.min(d,segDist(x,y,byId(a),byId(b)));
 pathGrid[j*GN+i]=d;elevGrid[j*GN+i]=cachedGround(x,y);
 patchGrid[j*GN+i]=noise(x/190,y/190);
 FARMS.forEach((f,fi)=>{if(x>f.x&&x<f.x+f.w&&y>f.y&&y<f.y+f.h)farmGrid[j*GN+i]=fi;});}
function sampleGrid(gr,x,y){const fx=Math.min(GN-1.001,Math.max(0,x/GC)),
 fy=Math.min(GN-1.001,Math.max(0,y/GC)),ix=fx|0,iy=fy|0,tx=fx-ix,ty=fy-iy;
 const a=gr[iy*GN+ix],b=gr[iy*GN+ix+1],c=gr[(iy+1)*GN+ix],d=gr[(iy+1)*GN+ix+1];
 return a*(1-tx)*(1-ty)+b*tx*(1-ty)+c*(1-tx)*ty+d*tx*ty;}
// ---------- terrain layer (pixel tiles, repainted as the tide moves) ----------
let terrainCv=null,terrainSea=-1;const prevBase=new Array(GCELL*GCELL);let curCell=0,cellChanged=true;
function paintTerrain(s){
 const g=terrainCv.getContext('2d');g.imageSmoothingEnabled=false;
 // v10 perf: base cells merge into horizontal runs; details draw after.
 const details=[];let runC=null,runX=0,runY=-1,runW=0;
 const flush=()=>{if(runC){g.fillStyle=runC;g.fillRect(runX,runY,runW,CELL);runC=null;}};
 const B=(x,y,c)=>{cellChanged=prevBase[curCell]!==c;prevBase[curCell]=c;
  if(!cellChanged){flush();return;} // unchanged cell: keep old paint+details
  if(c===runC&&y===runY&&x===runX+runW){runW+=CELL;return;}
  flush();runC=c;runX=x;runY=y;runW=CELL;};
 const R=(x,y,w,h,c)=>{if(cellChanged)details.push(x,y,w,h,c);};
 const GRASS=[['#5DA65C','#74B968','#3F7A4E'],['#529A58','#5DA65C','#35704A'],
  ['#478A52','#529A58','#2E5D43'],['#9AA3AD','#8B959C','#6B7280']]
  .map(([b,a,t])=>[b,a,t,shade(b,.9)]);
 for(let j=0;j<GCELL;j++)for(let i=0;i<GCELL;i++){curCell=j*GCELL+i;
  const x=i*CELL,y=j*CELL;
  // inline bilinear with fixed parity weights (cx=i*8+4 -> fx=i/2+.25)
  const ix=i>>1,iy=j>>1,tx=(i&1)?.75:.25,ty=(j&1)?.75:.25,gi=iy*GN+ix;
  const w00=(1-tx)*(1-ty),w10=tx*(1-ty),w01=(1-tx)*ty,w11=tx*ty;
  const e=elevGrid[gi]*w00+elevGrid[gi+1]*w10+elevGrid[gi+GN]*w01+elevGrid[gi+GN+1]*w11;
  const h=h2(i,j);
  const pd=pathGrid[gi]*w00+pathGrid[gi+1]*w10+pathGrid[gi+GN]*w01+pathGrid[gi+GN+1]*w11;
  const fi=farmGrid[Math.min(GN-1,iy+((j&1)?1:0))*GN+Math.min(GN-1,ix+((i&1)?1:0))];
  const patch=patchGrid[gi]*w00+patchGrid[gi+1]*w10+patchGrid[gi+GN]*w01+patchGrid[gi+GN+1]*w11;
  if(e<s){ // ---- water: depth bands + dithered boundary + fine foam lace
   const d=s-e;
   let c=d<.035?'#6FC3B8':d<.10?'#2E96A8':d<.20?'#1D6E8C':'#14486B';
   if(patch>.62&&d>=.10)c=d<.20?'#237A94':'#185A7D';
   if(Math.abs(d-.10)<.012&&h<.5)c='#2E96A8';       // 1-cell dither transition
   if(Math.abs(d-.20)<.012&&h<.5)c='#1D6E8C';
   if(pd<20&&d<.07)c='#B8A88F';       // stepping-stone causeway
   B(x,y,c);
   if(d<.035&&h<.55)R(x+(h*40%5),y+5.5,6,1.8,'#EAF6F2');  // shoreline foam, fine
   else if(d<.05&&h>.8)R(x+1,y+2,5,1.4,'rgba(234,246,242,.55)'); // second foam line
   else if(h>.965)R(x+1+(h*90%4),y+3+(h*50%4),5,1.6,'rgba(234,246,242,.5)');
   continue;}
  if(fi>=0&&e>s+.012){ // ---- tilled farm plot, fine furrows + seedlings
   const f=FARMS[fi],row=(j>>1)%2===0;
   B(x,y,row?'#8A5A33':'#7A4E2C');
   if(j%2===1)R(x,y+6,CELL,2,'#66401F');            // furrow line every 16u
   if(h<.12)R(x+2+h*20%4,y+2,2,2,'#9A6A3D');
   if(i%4===0&&j%4===0){const gy=y+1+(h*10%3);     // one seedling cluster / 32u
    R(x+6,gy+3,7,5,'#3F7A4E');R(x+3,gy+5,12,4,'#5DA65C');R(x+7,gy,4,6,'#8CC46A');
    R(x+5,gy+1,2,5,'#79C74F');R(x+11,gy+2,2,4,'#79C74F');
    if(f.kind==='pumpkin'&&h>.45){R(x+4,gy+6,9,6,'#E8862E');R(x+6,gy+6,1.6,6,'#C96A1E');
     R(x+10,gy+6,1.6,6,'#C96A1E');R(x+8,gy+3,2,3,'#2F7D3B');}
    if(f.kind==='wheat'&&h>.35){R(x+4,gy-2,1.6,8,'#E8C95A');R(x+9,gy-2,1.6,8,'#DCB84A');
     R(x+3,gy-4,4,3,'#F2D06B');R(x+8,gy-4,4,3,'#F2D06B');}
    if(f.kind==='berry'&&h>.4){R(x+4,gy+5,3,3,'#D64541');R(x+11,gy+7,3,3,'#F4A7C3');
     R(x+5,gy+5,1.4,1.4,'#FFF');}}
   continue;}
  if(pd<24&&e>s+.004){ // ---- dirt path, serrated grass edge + fine stones
   B(x,y,patch>.55?'#C49A63':'#B98A5A');
   if(pd>19)R(x,y,CELL,CELL,'rgba(92,140,74,.5)');
   else if(pd>16&&h<.5)R(x,y,CELL,4,'rgba(92,140,74,.35)'); // creeping serration
   if(h<.1)R(x+1+h*30%5,y+2+h*40%4,2.6,2,'#C7CDD4');
   if(h>.96)R(x+5,y+5,2,1.6,'#9C6B3F');
   if(Math.abs(pd-7)<1.2)R(x,y+3,CELL,1.4,'rgba(122,74,38,.16)'); // cart ruts
   continue;}
  if(e<s+.028){ // ---- sand with fine grain
   B(x,y,patch>.55?'#EAD9A8':'#E2CC96');
   if(e<s+.012)R(x,y,CELL,CELL,'rgba(190,160,105,.35)');    // wet-sand band
   if(h<.1)R(x+1+h*30%5,y+2+h*30%4,2,1.4,'#D9AE6A');
   if(h>.985)R(x+3,y+3,2.6,2,'#F2A0A0');               // shell fleck
   continue;}
  // ---- grass / forest / rock: palette base + blob patches + quiet zones
  const band=GRASS[e<.60?0:e<.72?1:e<.86?2:3],tuft=band[2];
  B(x,y,patch>.58?band[1]:patch<.34?band[3]:band[0]);
  if(e>=.86){if(h<.14)R(x+1+h*30%4,y+3,4,2.6,'#C7CDD4');
   if(h>.92)R(x+4,y+5,3.4,2,'#6B7280');if(h<.04)R(x+2,y+2,1.4,5,'rgba(70,80,90,.5)');}
  else{
   if(h<.032){for(let k=0;k<5;k++)                 // 5 fine blades, staggered
     R(x+1+k*1.5,y+5-((k*7)%3),1.3,3+((k*5)%3),tuft);}
   if(h>.982&&h<=.993)R(x+3,y+3,2,2,'#8CC46A'); // light fleck
   if(h>.993&&e<.72){const fc=['#F4A7C3','#FFD166','#FFF6E0'][i%3]; // 5-petal dot flower
    R(x+3.4,y+1.6,1.6,1.6,fc);R(x+1.6,y+3.4,1.6,1.6,fc);R(x+5.2,y+3.4,1.6,1.6,fc);
    R(x+3.4,y+5.2,1.6,1.6,fc);R(x+3.4,y+3.4,1.6,1.6,'#FFF3B0');}
   if(h<.008)R(x+1,y+5,6,2.6,'#B98A5A');}}                                  // dirt patch
 flush();
 for(let k=0;k<details.length;k+=5){g.fillStyle=details[k+4];
  g.fillRect(details[k],details[k+1],details[k+2],details[k+3]);}
}
function drawTerrainLayer(vx,vy,vw,vh,s){
 if(!terrainCv){terrainCv=document.createElement('canvas');
  terrainCv.width=terrainCv.height=WORLD;}
 if(Math.abs(s-terrainSea)>.02){terrainSea=s;paintTerrain(s);}
 const sx=Math.max(0,vx),sy=Math.max(0,vy);
 const sw=Math.min(WORLD-sx,vw-(sx-vx)),sh=Math.min(WORLD-sy,vh-(sy-vy));
 if(sw>0&&sh>0){ctx.imageSmoothingEnabled=false;
  ctx.drawImage(terrainCv,sx,sy,sw,sh,sx,sy,sw,sh);}}
// ---------- main draw ----------
function draw(){if(indoor){drawInterior();drawHUD();return;}const compact=isCompact();
 // phones/chat cards: zoom in (short side shows ~580 world units) so the
 // courier, houses and farms stay readable instead of shrinking to specks;
 // desktop keeps the original viewSpan framing.
 const span=compact?Math.min(viewSpan,580):viewSpan;
 const zoom=Math.min(W,H)/(span*DPR)*DPR;
 const cy=compact?H*.47:H/2; // sit slightly high, clear of touch controls
 ctx.setTransform(1,0,0,1,0,0);ctx.imageSmoothingEnabled=false;
 px(0,0,W,H,'#14607e');
 ctx.translate(W/2+(Math.random()-.5)*shake*DPR,cy+(Math.random()-.5)*shake*DPR);
 ctx.scale(zoom,zoom);ctx.translate(-cam.x,-cam.y);
 const vx=cam.x-W/2/zoom-70,vy=cam.y-cy/zoom-70,vw=W/zoom+140,vh=H/zoom+140,s=sea();
 camT={zoom,cy,vx,vy,vw,vh};
 drawTerrainLayer(vx,vy,vw,vh,s);
 drawWaterSparkle(vx,vy,vw,vh,s);
 // ground decor: reeds, flowers, rocks
 for(const r of reeds){if(r.x<vx||r.x>vx+vw||r.y<vy||r.y>vy+vh)continue;
  if(ground(r.x,r.y)<s-.02)continue;
  const sway=Math.round(Math.sin(t*1.8+r.ph)*2);
  for(let k=-2;k<=2;k++){px(r.x+k*3.2+sway*.4,r.y-14*r.s,1.4,14*r.s,'#2f7d3b');
   px(r.x+k*3.2+sway,r.y-20*r.s,1.4,8*r.s,'#54a843');
   px(r.x+k*3.2+sway+.5,r.y-20*r.s,.7,8*r.s,'#8cc46a');}       // leaf midrib
  px(r.x-1.5+sway,r.y-23*r.s,3.4,8,'#8a5a33');
  px(r.x-.6+sway,r.y-23*r.s,1.4,8,'#a8743c');}                    // cattail
 for(const f of flowers){if(f.x<vx||f.x>vx+vw||f.y<vy||f.y>vy+vh||ground(f.x,f.y)<s)continue;
  px(f.x-.7,f.y,1.6,7,'#2f7d3b');px(f.x-3,f.y+3,3,1.6,'#439647'); // stem+leaf
  px(f.x-1.6,f.y-7,3.2,3.2,f.c);px(f.x-4.6,f.y-4,3.2,3.2,f.c);
  px(f.x+1.4,f.y-4,3.2,3.2,f.c);px(f.x-1.6,f.y-1,3.2,3.2,f.c); // 4 petals
  px(f.x-1.4,f.y-4.4,2.8,2.8,'#ffd166');px(f.x-.7,f.y-3.8,1.4,1.4,'#fff3b0');}
 for(const r of rocks){if(r.x<vx||r.x>vx+vw||r.y<vy||r.y>vy+vh)continue;
  pxShadow(r.x+3,r.y+7,13*r.s,5*r.s,.22);
  px(r.x-12*r.s,r.y-2*r.s,24*r.s,9*r.s,'#8b959c');
  px(r.x-8*r.s,r.y-10*r.s,16*r.s,9*r.s,'#9aa3a8');
  px(r.x-4*r.s,r.y-14*r.s,9*r.s,6*r.s,'#b4bcc2');
  px(r.x+3*r.s,r.y-6*r.s,5*r.s,4*r.s,'#54a843');              // moss
  px(r.x-7*r.s,r.y-8*r.s,1.6,7*r.s,'rgba(70,80,90,.55)');     // crack
  px(r.x-7*r.s,r.y-4*r.s,5*r.s,1.6,'rgba(70,80,90,.4)');
  px(r.x-4*r.s,r.y-13*r.s,6*r.s,2,'#e2e8ee');}                // top highlight
 drawShells(vx,vy,vw,vh,s);
 drawCrops(vx,vy,vw,vh);
 drawTreasures(vx,vy,vw,vh);
 drawFishSpots(vx,vy,vw,vh);
 drawCookPots(vx,vy,vw,vh);
 drawRoute();
 // fences + farm gates sit on the ground, under folk
 for(const f of FARMS)if(f.x+f.w>vx&&f.x<vx+vw&&f.y+f.h>vy&&f.y<vy+vh)drawFenceRect(f);
 for(const L of LANDMARKS)if(L.x>vx-190&&L.x<vx+vw+190&&L.y>vy-190&&L.y<vy+vh+190)drawYard(L);
 // trees behind folk, buildings, npcs, player, front trees
 for(const tr of trees)if(tr.y<player.y&&tr.x>vx&&tr.x<vx+vw&&tr.y>vy-70&&tr.y<vy+vh&&cachedGround(tr.x,tr.y)>=s)drawTree(tr);
 for(const L of LANDMARKS)if(L.x>vx-220&&L.x<vx+vw+220&&L.y>vy-260&&L.y<vy+vh+220)drawLandmark(L);
 for(const L of LANDMARKS)if(L.x>vx-160&&L.x<vx+vw+160&&L.y>vy-160&&L.y<vy+vh+160)drawNPC(L);
 drawAnimals(vx,vy,vw,vh);
 drawVillagers(vx,vy,vw,vh);
 drawMonsters(vx,vy,vw,vh);
 drawPlayer();
 drawPet();
 drawFishing();
 drawJumpFish();
 for(const tr of trees)if(tr.y>=player.y&&tr.x>vx&&tr.x<vx+vw&&tr.y>vy-70&&tr.y<vy+vh&&cachedGround(tr.x,tr.y)>=s)drawTree(tr);
 drawFlies(vx,vy,vw,vh);
 drawNightLanterns(vx,vy,vw,vh);
 drawFireflies(vx,vy,vw,vh);
 drawSkyLanterns(vx,vy,vw,vh);
 drawFireworks();
 // particles as pixel confetti, floaters in pixel font
 for(const p of particles){ctx.globalAlpha=Math.max(0,1-p.t/p.life);
  px(p.x-p.r,p.y-p.r,p.r*2,p.r*2,p.col);}
 ctx.globalAlpha=1;ctx.textAlign='center';
 for(const f of floaters){ctx.globalAlpha=Math.max(0,1-f.t/1.7);
  ctx.font=FONTpx(24);ctx.lineWidth=6;ctx.strokeStyle='rgba(74,47,26,.9)';
  ctx.strokeText(f.text,f.x,f.y);ctx.fillStyle=f.col;ctx.fillText(f.text,f.x,f.y);}
 ctx.globalAlpha=1;
 // pixel birds
 for(const b of birds){b.x+=b.s;b.y+=Math.sin(t+b.ph)*.3;if(b.x>WORLD)b.x=0;
  if(b.x<vx||b.x>vx+vw||b.y<vy||b.y>vy+vh)continue;
  const f=Math.sin(t*7+b.ph)>0?4:-2;
  px(b.x-3,b.y,7,3,'#ffffff');px(b.x+3,b.y-2,4,3,'#f2f2f2');
  px(b.x-10,b.y-f,8,3,'#e8e8e8');px(b.x+5,b.y-f,8,3,'#e8e8e8');
  px(b.x+7,b.y-1,3,2,'#e8862e');}
 // blocky drifting cloud shadows
 for(const c of clouds){c.x+=c.v*.016;if(c.x-c.s>WORLD)c.x=-c.s;
  if(c.x+c.s<vx||c.x-c.s>vx+vw||c.y+c.s<vy||c.y-c.s>vy+vh)continue;
  ctx.fillStyle='rgba(38,80,52,.14)';
  const u=c.s/6;
  ctx.fillRect(c.x-c.s,c.y-u*.6,c.s*2,u*1.2);
  ctx.fillRect(c.x-c.s*.7,c.y-u*1.3,c.s*1.3,u*.8);
  ctx.fillRect(c.x-c.s*.4,c.y+u*.5,c.s*1.1,u*.7);}
 drawScreenFX();
 // v12 glow layer: key lights redrawn ABOVE the night overlay so lamps truly shine
 if(nightF()>.08){ctx.translate(W/2,camT.cy);ctx.scale(camT.zoom,camT.zoom);
  ctx.translate(-cam.x,-cam.y);
  drawNightLanterns(vx,vy,vw,vh);drawFireflies(vx,vy,vw,vh);
  drawHandLantern();
  ctx.setTransform(1,0,0,1,0,0);}
 drawHUD();}
function drawHandLantern(){ // player's lantern lights the night road
 const d=nightF();if(d<.1||player.boat&&false)return;
 const x=player.x+30*player.face,y=player.y-16+Math.round(Math.sin(t*3.2)*3);
 ctx.globalAlpha=.15*d;ctx.fillStyle='#ffd166';
 ctx.beginPath();ctx.ellipse(player.x,player.y+22,52,15,0,0,7);ctx.fill();ctx.globalAlpha=1;
 glow(x,y,66,.8*d);
 px(x-7,y-11,14,19,'#f4a261');px(x-4,y-8,8,13,'#ffd166');
 px(x-7,y-14,14,4,'#b3541e');px(x-7,y+7,14,4,'#b3541e');
 px(player.x+16*player.face,player.y-26,16*player.face,3,'#6b4423');}
function drawShells(vx,vy,vw,vh,s){
 for(const sh of shells){if(sh.taken||sh.x<vx||sh.x>vx+vw||sh.y<vy||sh.y>vy+vh)continue;
  if(cachedGround(sh.x,sh.y)<s-.025)continue;
  const b=Math.round(Math.sin(t*3+sh.ph)*2);
  pxShadow(sh.x,sh.y+6,11,4,.2);
  px(sh.x-8,sh.y-4+b,16,9,sh.c);px(sh.x-5,sh.y-8+b,10,5,sh.c);
  px(sh.x-1,sh.y-8+b,2,12,'rgba(122,74,38,.55)');
  px(sh.x-6,sh.y-3+b,2,6,'rgba(122,74,38,.4)');px(sh.x+4,sh.y-3+b,2,6,'rgba(122,74,38,.4)');
  if(Math.sin(t*2.4+sh.ph)>.72)px(sh.x+7,sh.y-12+b,4,4,'#ffffff');}}
function drawFlies(vx,vy,vw,vh){ // daytime butterflies drifting over the grass
 if(darkness()>.3)return;
 for(const f of flies){const x=f.x+Math.sin(t*.5+f.ph)*46,y=f.y+Math.cos(t*.7+f.ph*2)*30-24;
  if(x<vx||x>vx+vw||y<vy||y>vy+vh)continue;
  const flap=Math.sin(t*16+f.ph)>0?7:3,bob=Math.round(Math.sin(t*3+f.ph)*3);
  px(x-flap-2,y+bob,flap,6,f.c);px(x+2,y+bob,flap,6,f.c);
  px(x-1,y-1+bob,3,9,'#4a2f1a');}}
function drawWaterSparkle(vx,vy,vw,vh,s){
 // animated foam lace along the waterline
 const fi0=Math.max(0,Math.floor(vx/32)),fi1=Math.min(81,Math.ceil((vx+vw)/32));
 const fj0=Math.max(0,Math.floor(vy/32)),fj1=Math.min(81,Math.ceil((vy+vh)/32));
 for(let j=fj0;j<fj1;j++)for(let i=fi0;i<fi1;i++){
  const x=i*32+16,y=j*32+16,e=cachedGround(x,y);
  if(e<s&&e>s-.04){const o=Math.round(Math.sin(t*2.2+i*.8+j)*4);
   ctx.globalAlpha=.5+.4*Math.sin(t*2.2+i+j);
   px(x-11+o,y+6,22,3.5,'#eafaf1');}}
 ctx.globalAlpha=1;
 const glit=Math.max(.15,Math.abs(sunElev()));
 const i0=Math.max(0,Math.floor(vx/44)),i1=Math.min(60,Math.ceil((vx+vw)/44));
 const j0=Math.max(0,Math.floor(vy/44)),j1=Math.min(60,Math.ceil((vy+vh)/44));
 for(let j=j0;j<j1;j++)for(let i=i0;i<i1;i++){
  const h=h2(i*7+3,j*13+5);if(h<.62)continue;
  const x=i*44+h*26+Math.round(Math.sin(t*1.6+h*20)*3),y=j*44+h*30;
  if(!isWater(x,y))continue;
  ctx.globalAlpha=(.18+.38*Math.abs(Math.sin(t*2+h*30)))*glit;
  px(x,y,7+h*6,3,'#dff7ee');}
 ctx.globalAlpha=1;}
function drawRoute(){
 const targets=quests.length?quests.map((q,i)=>({L:(q.frags<q.need&&boss)?{x:boss.x,y:boss.y,id:'boss'}:q.to,main:i===0}))
  :[{L:storyIdx<STORY.length?byId(STORY[storyIdx].from):LANDMARKS[0],main:false}];
 for(const{L,main}of targets){
  const mx=(player.x+L.x)/2,my=(player.y+L.y)/2-150;
  const dist=Math.hypot(L.x-player.x,L.y-player.y);
  const n=main?Math.max(4,Math.floor(dist/58)):0;
  for(let i=1;i<n;i++){const f=i/n;
   const x=(1-f)*(1-f)*player.x+2*(1-f)*f*mx+f*f*L.x;
   const y=(1-f)*(1-f)*player.y+2*(1-f)*f*my+f*f*L.y;
   const bob=Math.round(Math.sin(t*4-i*.9)*3),sz=main?8:6;
   px(x-sz/2-2,y+bob-sz/2-2,sz+4,sz+4,'#7a4a26');
   px(x-sz/2,y+bob-sz/2,sz,sz,main?'#ffd166':'#f7e3b0');}
  // beacon pillar + bouncing marker so the goal reads at a glance
  const topY=L.y-(L.id==='light'?196:150),bob2=Math.round(Math.sin(t*4)*6);
  ctx.globalAlpha=.13+.07*Math.sin(t*3);
  px(L.x-13,topY-70,26,(L.y-topY)+70,main?'#ffd166':'#f7e3b0');ctx.globalAlpha=1;
  px(L.x-13,topY-46+bob2,26,7,main?'#ffd166':'#f7e3b0');
  px(L.x-8,topY-39+bob2,16,7,main?'#ffd166':'#f7e3b0');
  px(L.x-3,topY-32+bob2,6,7,'#b3541e');
  const rr=54+((t*36)%30);ctx.globalAlpha=Math.max(0,.65-((t*36)%30)/46);
  ctx.strokeStyle=main?'#ffd166':'#f7e3b0';ctx.lineWidth=4;
  ctx.beginPath();ctx.ellipse(L.x,L.y+34,rr,rr*.42,0,0,7);ctx.stroke();ctx.globalAlpha=1;
  if(dist<220){ // corner brackets only when close
   const r=64+Math.round(Math.sin(t*4)*4),c=main?'#ffd166':'#f7e3b0';
   for(const[sx,sy]of[[-1,-1],[1,-1],[-1,1],[1,1]]){
    px(L.x+sx*r-(sx>0?16:0),L.y+sy*r*.62-3,16,6,c);
    px(L.x+sx*r-3,L.y+sy*r*.62-(sy>0?16:0),6,16,c);}}}}
function drawFenceRun(x0,y0,x1,y1){
 const len=Math.hypot(x1-x0,y1-y0),n=Math.max(1,Math.round(len/26));
 pxShadow((x0+x1)/2,(y0+y1)/2+8,len/2,5,.16);
 for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n,y=y0+(y1-y0)*i/n;
  px(x-3,y-20,7,22,'#9a6a38');px(x-4,y-23,9,5,'#b9854d');px(x-3,y-20,2,22,'#7a4a26');}
 // rails (stepped along the run)
 for(let i=0;i<n;i++){const x=x0+(x1-x0)*(i+.5)/n,y=y0+(y1-y0)*(i+.5)/n;
  const horiz=Math.abs(x1-x0)>Math.abs(y1-y0);
  if(horiz){px(x-14,y-16,28,4,'#b9854d');px(x-14,y-7,28,4,'#a8743c');}
  else{px(x-2,y-16,4,26,'#b9854d');}}}
function drawFenceRect(f){
 const x=f.x-10,y=f.y-10,w=f.w+20,h=f.h+20,gap=44,gx=x+w/2;
 drawFenceRun(x,y,x+w,y);drawFenceRun(x,y+h,gx-gap/2,y+h);
 drawFenceRun(gx+gap/2,y+h,x+w,y+h);
 drawFenceRun(x,y,x,y+h);drawFenceRun(x+w,y,x+w,y+h);}
function drawLanternPost(x,y){
 const night=darkness();
 pxShadow(x+2,y+3,10,4,.22);
 px(x-2,y-34,5,36,'#6b4423');px(x-8,y-44,17,4,'#6b4423');
 glow(x,y-34,52,.55*Math.max(night,.12));
 px(x-6,y-40,13,15,'#7a4a26');px(x-4,y-38,9,11,night>.08?'#ffd166':'#f7e3b0');
 px(x-1,y-38,2,11,'#b3541e');}
function drawYard(L){ // front fence + lantern posts + stepping stones
 const y=L.y+58;
 if(L.id!=='light'){drawFenceRun(L.x-86,y,L.x-30,y);drawFenceRun(L.x+30,y,L.x+86,y);}
 for(let i=0;i<3;i++)px(L.x-11+(i%2)*7,L.y+40+i*11,15,6,'#cbb894');
 drawLanternPost(L.x-96,L.y+52);drawLanternPost(L.x+96,L.y+52);
 if(L.id==='post'||L.id==='market'){ // festival lantern string over the yard gate
  const night=darkness();
  for(let i=0;i<=10;i++){const f=i/10;
   const x=L.x-96+192*f,y=L.y+14+Math.sin(f*Math.PI)*17+Math.round(Math.sin(t*2+i)*1.5);
   px(x-1,y-7,2,7,'#6b4423');
   glow(x,y+4,26,.5*Math.max(night,.14));
   px(x-6,y,13,14,['#e63946','#f4a261','#e9c46a','#2a9d8f'][i%4]);
   px(x-3,y+3,6,8,'#ffd166');}}}

// ---------- pixel trees ----------
const TREE_ROUND=[ // v10: 14x12 fine canopy, 3 leaf layers, serrated edge
".....LLLL.....","...LLLLLLMM...","..LLLMMMMMMD..",".LLMMMMMMMMDD.",
".LMMMMMMMMMDDD","LLMMMMMMMMMDDD","LMMMMMMMMMMDD.",".MMMMMMMMMDD..",
".MMMMMMMMDD...","..MMMMMMDD....","...MMMMDD.....","....MMDD......"];
const TREE_PINE=[ // v10: 18x16 fine pine, layered boughs
"........LL........",".......LLMM.......","......LLLMMM......","......LLMMMM......",
".....LLLMMMMD.....",".....LLMMMMDD.....","....LLLMMMMMDD....","....LLMMMMMMDD....",
"...LLLMMMMMMMDD...","...LLMMMMMMMMDD...","..LLLMMMMMMMMDDD..","..LLMMMMMMMMMDDD..",
".LLLMMMMMMMMMMDDD.",".LLMMMMMMMMMMMDDD.","LLLMMMMMMMMMMMMDDD","LLMMMMMMMMMMMMMDDD"];
function drawTree(tr){
 const sway=Math.round(Math.sin(t*(weather==='wind'?3.2:1.3)+tr.ph)*(weather==='wind'?4:1.6));
 pxShadow(tr.x+6,tr.y+5,17*tr.s,6*tr.s,.25);
 px(tr.x-3*tr.s,tr.y-16*tr.s,7*tr.s,17*tr.s,'#6b4423');
 px(tr.x-3*tr.s,tr.y-16*tr.s,2.5*tr.s,17*tr.s,'#8a5a33');
 px(tr.x-.8*tr.s,tr.y-14*tr.s,1.4,13*tr.s,'#54371c');        // bark groove
 px(tr.x-6*tr.s,tr.y-1,5*tr.s,3,'#6b4423');px(tr.x+2*tr.s,tr.y-1,5*tr.s,3,'#6b4423'); // roots
 const pine=tr.hue<.38;
 const pal=pine?{L:'#439647',M:'#2a7038',D:'#1f5c2e'}
  :tr.hue>.75?{L:'#8fd14f',M:'#4c9a3e',D:'#357a34'}
  :{L:'#79c74f',M:'#3d8a3f',D:'#2a7038'};
 if(pine){const p=3.3*tr.s;
  sprite(TREE_PINE,pal,tr.x-9*p+sway,tr.y-16*tr.s-16*p,p,false);}
 else{const p=3.7*tr.s;
  sprite(TREE_ROUND,pal,tr.x-7*p+sway,tr.y-14*tr.s-12*p,p,false);
  if(tr.hue>.62){const fc=tr.hue>.85?'#ffd166':'#e63946'; // fruit dots
   for(const[fx,fy]of[[-14,-34],[8,-26],[-2,-44],[-20,-24],[14,-36],[2,-30]]){
    px(tr.x+fx*tr.s+sway,tr.y+fy*tr.s,3.4,3.4,fc);
    px(tr.x+fx*tr.s+sway+.8,tr.y+fy*tr.s+.8,1.4,1.4,'#fff');}}}}
// ---------- pixel cottages & landmarks ----------
const HOUSE={post:{wall:'#f7e3b0',roof:'#c94f3d',shut:'#2f7d3b'},
 market:{wall:'#ffe8c9',roof:'#7d4a9e',shut:'#e76f51'},
 pines:{wall:'#e3b06e',roof:'#2f7d3b',shut:'#6b4423'},
 bell:{wall:'#e6ddf2',roof:'#4a5a7d',shut:'#7d4a9e'}};
function drawWindow(x,y,night,shut){ // x,y = top-left, 20x20 pane
 glow(x+10,y+10,52,.6*night);
 if(night>.1){ctx.globalAlpha=.34*night; // warm light pool on the ground
  ctx.fillStyle='#ffd166';ctx.beginPath();
  ctx.ellipse(x+10,y+52,36,11,0,0,7);ctx.fill();ctx.globalAlpha=1;}
 px(x-7,y,6,20,shut);px(x+21,y,6,20,shut);                    // shutters
 px(x-7,y+4,6,3,shade(shut,.75));px(x+21,y+4,6,3,shade(shut,.75));
 px(x-2,y-2,24,24,'#7a4a26');
 px(x,y,20,20,night>.08?'#ffd166':'#bfe8f5');
 px(x+2,y+2,7,7,night>.08?'#ffe9a8':'#eafaf1');
 for(let k=0;k<3;k++)px(x+13-k*3,y+2+k*3,4,1.6,'rgba(255,255,255,.75)'); // glass sheen
 px(x+9,y,2.2,20,'#7a4a26');px(x,y+9,20,2.2,'#7a4a26');      // fine mullions
 px(x,y,20,1.6,'rgba(74,47,26,.45)');px(x,y+18.4,20,1.6,'rgba(74,47,26,.35)');
 for(let k=0;k<3;k++)px(x-7,y+6+k*5,6,1.4,shade(shut,.68));  // shutter slats
 for(let k=0;k<3;k++)px(x+21,y+6+k*5,6,1.4,shade(shut,.68));
 px(x-4,y+22,28,6,'#9a6a38');                                 // flower box
 px(x-2,y+17,5,5,'#e63946');px(x+6,y+16,5,5,'#ff8fab');
 px(x+14,y+17,5,5,'#ffd166');px(x+1,y+20,20,3,'#439647');}
function drawEmblem(id,x,y){ // tiny pixel sign emblem, 16x16 box at x,y
 if(id==='post'){px(x,y+3,16,11,'#fff8e1');px(x,y+3,16,3,'#e8c98f');
  px(x+6,y+7,4,3,'#c94f3d');}
 else if(id==='market'){px(x+4,y,8,3,'#7a4a26');px(x+2,y+3,12,11,'#e63946');
  px(x+5,y+5,6,7,'#ffd166');}
 else if(id==='pines'){px(x+6,y+11,4,5,'#6b4423');px(x+2,y+6,12,6,'#2f7d3b');
  px(x+4,y+2,8,5,'#439647');px(x+6,y,4,3,'#79c74f');}
 else{px(x+5,y,6,3,'#8a6d2f');px(x+3,y+3,10,9,'#d4af37');
  px(x+1,y+11,14,3,'#b8912a');px(x+6,y+14,4,3,'#8a6d2f');}}
function drawCottage(L,night){
 const hs=HOUSE[L.id],x=L.x,y=L.y;
 // side wall (right, shaded, slanted top) — 3/4 view box, not a card
 for(let i=0;i<15;i++){const sx2=x+46+i*2.3,sy2=y-28-i*.75;
  px(sx2,sy2,2.6,64+i*.75,shade(hs.wall,.8));}
 px(x+58,y-2,13,17,'#7A4A26');px(x+60,y+1,9,11,night>.08?'#FFD166':'#BFE8F5');
 px(x+46,y+26,34,10,'#7A858D'); // side foundation
 // walls, planks, corner beams, stone foundation
 px(x-46,y-28,92,64,hs.wall);
 for(let i=1;i<12;i++)px(x-46+i*8,y-28,1.6,54,'rgba(122,74,38,.20)'); // fine plank seams
 for(let i=0;i<5;i++)px(x-40+i*18,y-20+(i%3)*14,5,1.4,'rgba(122,74,38,.16)'); // wood grain
 px(x-46,y-28,7,64,'#9a6a38');px(x+39,y-28,7,64,'#9a6a38');
 px(x-46,y-28,92,6,'#9a6a38');
 px(x-46,y+26,92,10,'#8b959c');
 for(let i=0;i<6;i++)px(x-44+i*15,y+28,12,6,i%2?'#9aa3a8':'#7a858d');
 // stepped pitched roof: front slope + shaded side slope + shingle rows
 for(let i=0;i<6;i++){const w=118-i*8,yy=y-34-i*9;
  px(x-w/2,yy,w,9,i%2?hs.roof:shade(hs.roof,1.14));
  px(x-w/2,yy+7,w,2,shade(hs.roof,.72));
  for(let k=0;k<w/8;k++)px(x-w/2+3+k*8+(i%2)*4,yy+1,1.6,6,shade(hs.roof,.78)); // tile seams
  px(x-w/2,yy,w,1.6,shade(hs.roof,1.22));                     // tile top light
  // side slope parallelogram stepping up-right
  px(x+w/2,yy-4,34-i*2.2,9,shade(hs.roof,.74));
  px(x+w/2,yy+3,34-i*2.2,2,shade(hs.roof,.6));}
 px(x-38,y-92,76,7,shade(hs.roof,.8));                        // ridge cap
 px(x+38,y-96,30,7,shade(hs.roof,.66));
 px(x-59,y-30,118,6,'rgba(74,47,26,.38)');                    // eave shadow
 px(x-59,y-34,118,4,shade(hs.roof,.85));
 // chimney + pixel smoke
 px(x+27,y-98,16,34,'#b3541e');
 for(let i=0;i<4;i++)px(x+27,y-92+i*8,16,2,'#8a3f16');
 px(x+24,y-102,22,6,'#8b959c');
 for(let k=0;k<3;k++){const ph=(t*.3+k/3)%1,sz=6+ph*9;
  ctx.globalAlpha=.45*(1-ph);
  px(x+32+Math.sin(ph*6+k)*5-sz/2,y-108-ph*38,sz,sz*.8,'#ffffff');}
 ctx.globalAlpha=1;
 // door with warm fanlight, step, lantern
 px(x-14,y-8,28,44,'#7a4a26');px(x-11,y-5,22,41,'#8a5a33');
 px(x-11,y-5,4,41,'#a8743c');px(x-1,y-5,3,41,'#75502e');
 px(x-6,y-1,12,9,night>.08?'#ffd166':'#bfe8f5');
 px(x-1,y-1,2,9,'#7a4a26');px(x-6,y+3,12,1.6,'#7a4a26');     // fanlight grid
 for(let k=0;k<3;k++)px(x-8+k*6,y+10,1.6,24,'rgba(74,47,26,.4)'); // door planks
 px(x+6,y+16,4,4,'#ffd166');px(x+7,y+17,1.6,1.6,'#fff3b0');  // knob glint
 px(x-16,y-12,32,4,'#9a6a38');px(x-16,y-12,32,1.6,'#c98a4b'); // lintel
 px(x-16,y+36,32,6,'#cbb894');
 glow(x+22,y+2,34,.5*Math.max(night,.1));
 px(x+18,y-6,9,12,'#7a4a26');px(x+20,y-4,5,8,night>.08?'#ffd166':'#f7e3b0');
 drawWindow(x-40,y-16,night,hs.shut);
 drawWindow(x+20,y-16,night,hs.shut);
 // hanging sign with pixel emblem
 px(x+56,y-26,5,62,'#6b4423');px(x+44,y-26,22,5,'#6b4423');
 px(x+42,y-21,26,26,'#9a6a38');px(x+45,y-18,20,20,'#f7e3b0');
 for(let k=0;k<3;k++)px(x+45,y-14+k*7,20,1.4,'rgba(122,74,38,.25)'); // sign grain
 px(x+47,y-25,2,5,'#5b3a1e');px(x+61,y-25,2,5,'#5b3a1e');     // chain links
 drawEmblem(L.id,x+47,y-16);
 ctx.font=FONTpx(13);ctx.textAlign='center';ctx.fillStyle='#B3541E';
 ctx.fillText({post:'驿',market:'市',pines:'松',bell:'钟'}[L.id]||'',x+55,y+16);
 // per-landmark yard dressing
 if(L.id==='post'){ // mailbox + parcel stack
  px(x-70,y+8,5,28,'#6b4423');px(x-80,y-6,26,16,'#3d6e9e');
  px(x-80,y-10,26,5,'#2f5a85');px(x-76,y-3,18,2.2,'#1f3f5c');px(x-76,y+3,10,2,'#eaf6f2'); // slot+labelpx(x-58,y-16,4,10,'#e63946');px(x-58,y-16,10,5,'#e63946');
  px(x+58,y+18,22,18,'#d9a05b');px(x+67,y+18,3,18,'#8a5a2a');px(x+58,y+26,22,3,'#8a5a2a');
  px(x+62,y+2,17,16,'#e3b06e');px(x+69,y+2,3,16,'#8a5a2a');}
 if(L.id==='market'){ // striped awning, crates, barrels, lantern string
  for(let i=0;i<16;i++)px(x-52+i*6.5,y-24+(i%2)*1.6,6.5,10,i%2?'#fff3d0':'#e63946'); // fine stripes
  for(let i=0;i<8;i++)px(x-50+i*13,y-13,5,3,i%2?'#e63946':'#fff3d0'); // scalloped hem
  px(x-52,y-14,104,4,'rgba(74,47,26,.3)');
  px(x-78,y+14,24,22,'#b9854d');px(x-78,y+14,24,5,'#9a6a38');px(x-78,y+24,24,4,'#9a6a38');
  px(x-72,y-4,19,18,'#d9a05b');px(x-72,y+3,19,4,'#b9854d');
  for(const bx of[x+60,x+80]){px(bx,y+10,17,26,'#9a6a38');
   px(bx,y+15,17,4,'#6b4423');px(bx,y+28,17,4,'#6b4423');px(bx+3,y+10,3,26,'#b9854d');}
  for(let i=0;i<5;i++){const lx=x-44+i*22,ly=y-40+Math.round(Math.sin(t*2+i)*2);
   px(lx-1,y-48,2,8,'#6b4423');glow(lx,ly+6,30,.55*Math.max(night,.12));
   px(lx-6,ly,13,14,['#e63946','#f4a261','#e9c46a'][i%3]);
   px(lx-3,ly+3,6,8,'#ffd166');
   px(lx-4.5,ly,1.4,14,'rgba(122,74,38,.35)');px(lx+3.5,ly,1.4,14,'rgba(122,74,38,.35)');}} // ribs
 if(L.id==='pines'){ // woodpile + mushrooms + saplings
  for(let r=0;r<3;r++)for(let cix=0;cix<3-r;cix++){
   px(x+58+cix*13+r*6,y+22-r*11,11,10,'#c98a4b');
   px(x+61+cix*13+r*6,y+25-r*11,5,4,'#e8c98f');}
  px(x-72,y+26,5,8,'#fff3d0');px(x-77,y+19,15,8,'#e63946');px(x-73,y+21,3,3,'#fff');
  px(x-60,y+30,4,6,'#fff3d0');px(x-64,y+25,12,6,'#e76f51');
  drawTree({x:x-88,y:y+30,s:.55,hue:.2,ph:2});drawTree({x:x+92,y:y+34,s:.5,hue:.25,ph:5});}
 if(L.id==='bell'){ // swinging pixel bell on a wooden frame
  px(x+58,y-38,7,74,'#6b4423');px(x+90,y-38,7,74,'#6b4423');
  px(x+52,y-44,52,8,'#7a4a26');px(x+52,y-44,52,3,'#9a6a38');
  const sw=Math.round(Math.sin(t*1.4)*5);
  px(x+75+sw,y-36,3,10,'#8a6d2f');
  px(x+66+sw,y-26,21,7,'#d4af37');px(x+63+sw,y-19,27,12,'#e3c04a');
  px(x+60+sw,y-7,33,6,'#b8912a');px(x+73+sw,y-1,7,7,'#8a6d2f');
  px(x+66+sw,y-24,5,14,'#f7e3b0');}}
function drawLighthouse(L,night){
 const x=L.x,y=L.y,beamA=t*.55;
 if(night>.1){for(const a of[beamA,beamA+Math.PI]){
   const g=ctx.createRadialGradient(x,y-96,4,x,y-96,460);
   g.addColorStop(0,`rgba(255,240,180,${.6*night})`);g.addColorStop(1,'rgba(255,240,180,0)');
   ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(x,y-96);
   ctx.arc(x,y-96,460,a-.19,a+.19);ctx.closePath();ctx.fill();}}
 px(x-40,y+28,80,10,'#8b959c');
 for(let i=0;i<5;i++)px(x-38+i*16,y+30,13,6,i%2?'#9aa3a8':'#7a858d');
 for(let i=0;i<10;i++){const w=54-i*2.4,yy=y+28-(i+1)*11;
  px(x-w/2,yy,w,11,Math.floor(i/2)%2?'#c94f3d':'#fff3d0');
  px(x-w/2,yy,w*.18,11,'rgba(255,248,225,.4)');              // narrow light band
  px(x-w/2+w*.18,yy,w*.1,11,'rgba(255,248,225,.18)');
  px(x+w/2-w*.28,yy,w*.28,11,'rgba(74,47,26,.30)');
  px(x+w/2-w*.12,yy,w*.12,11,'rgba(74,47,26,.22)');           // stepped shade
  px(x-w/2,yy,w,1.6,'rgba(74,47,26,.4)');}                    // stripe seam
 px(x-10,y+2,20,26,'#7a4a26');px(x-7,y+5,14,23,'#8a5a33');px(x+3,y+15,4,4,'#ffd166');
 for(const wy of[y-38,y-66]){glow(x,wy+6,30,.5*night);
  px(x-7,wy,14,14,'#7a4a26');px(x-4,wy+3,8,8,night>.08?'#ffd166':'#bfe8f5');}
 px(x-26,y-88,52,7,'#6b4423');                                  // gallery
 for(let i=0;i<13;i++)px(x-24+i*4,y-98,1.8,10,'#6b4423'); // fine railing
 glow(x,y-96,64,.65*Math.max(night,.15));
 px(x-15,y-112,30,24,'#7a4a26');
 px(x-11,y-108,22,16,night>.05?'#ffe66d':'#fff3b0');
 px(x-2,y-108,4,16,'#7a4a26');
 for(let i=0;i<4;i++){const w=42-i*9;px(x-w/2,y-120-i*7,w,7,i%2?'#a63a2c':'#c94f3d');}
 px(x-3,y-152,6,8,'#ffd166');
 // keeper's shed + crates
 px(x-84,y+2,38,30,'#f7e3b0');px(x-88,y-8,46,11,'#c94f3d');px(x-84,y-14,38,7,'#a63a2c');
 drawWindow(x-76,y+8,night,'#2f7d3b');
 px(x+52,y+16,20,18,'#b9854d');px(x+52,y+23,20,4,'#9a6a38');}
function namePlate(text,cx,cy,size,forceW){
 ctx.font=FONTpx(size);const w=forceW||ctx.measureText(text).width+18,h=size+12;
 px(cx-w/2+3,cy-h/2+4,w,h,'rgba(58,36,14,.35)');
 px(cx-w/2,cy-h/2,w,h,'#5B3A1E');px(cx-w/2+2,cy-h/2+2,w-4,h-4,'#8A5A2B');
 px(cx-w/2+5,cy-h/2+5,w-10,h-10,'#F6E2B3');
 px(cx-w/2+5,cy-h/2+5,w-10,3,'#FFF3D0');
 ctx.textAlign='center';ctx.fillStyle='#4A2F1A';
 ctx.fillText(text,cx,cy+size*.36);return h;}

function drawLandmark(L){
 const night=darkness();
 pxShadow(L.x+6,L.y+38,62,14,.26);
 if(L.id==='light')drawLighthouse(L,night);else drawCottage(L,night);
 const plateY=L.id==='light'?L.y-162:L.y-112;
 namePlate(L.name,L.x,plateY,16);
 const q=quests.find(q=>q.to===L);
 if(q){const b=Math.round(Math.sin(t*4)*5);
  const bx=L.x+(L.id==='light'?158:0),by=(L.id==='light'?plateY-6:plateY-52)+b;
  px(bx-19,by-19,38,38,'#7a4a26');px(bx-16,by-16,32,32,'#fff3d0');
  px(bx-5,by+19,10,7,'#7a4a26');
  drawTypeMark(q.type,bx,by,26);}
 const near=nearestLandmark()===L;
 if(near&&!dialogue){
  const hint=q?(isTouch()?'点互动交付':'按 E 交付'):quests.length>=capacity()?'背包已满'
   :(isTouch()?'点互动接单':'按 E 接单')+(L.id==='post'?(isTouch()?' · 商店按钮':' · B 商店'):'');
  namePlate(hint,L.x,L.y+(isCompact()?124:92),15);}}
// ---------- pixel folk: big-head outlined sprites (original maps) ----------
const HEAD_PLAYER=[
".....OOOOOO.....","...OOTTTTTTOO...","..OTTTTTTTTTTO..",".OTTTTTTTTTTTTO.",
"..OODDDDDDDDOO..","..OHSSSSSSSSHO..","..HSSSSSSSSSSH..","..HSeESSSEeSSH..",
"..HSEESSSEESSH..","..HSRSSMSSRSSH..","...OSSSSSSSSO...","....OSSSSSSO...."];
const HEAD_ACHAO=[
".....OOOOOO.....","...OOWSSSSSOO...","..OSSSSSSSSSSO..","..OHSSSSSSSSHO..",
"..HSSSSSSSSSSH..","..HSeESSSEeSSH..","..HSEESSSEESSH..","..HSRSSMSSRSSH..",
"..OHHHHHHHHHHO..","...OHHHHHHHHO...","....OHHHHHHO....",".....OOOOOO....."];
const HEAD_GRANNY=[
"......OOOO......",".....OHHHHO.....","....OHHHHHHO....","...OHHHHHHHHO...",
"..OHSSSSSSSSHO..","..HSSSSSSSSSSH..","..HSeESSSEeSSH..","..HSSSSSSSSSSH..",
"..HSRSSMSSRSSH..","...OSSSSSSSSO...","....OSSSSSSO....",".....OOOOOO....."];
const HEAD_SHANSHAN=[
".....OOOOOO.....","...OHHHHHHHHO...","..OHHHHHHHHHHO..","..OHSSSSSSSHRO..",
"..HSSSSSSSSSSH..","..HSeESSSEeSSH..","..HSEESSSEESSH..","..HSRSSMSSRSSH..",
"..HOSSSSSSSOH...","..HOSSSSSSSOH...","...OSSSSSSSSO...","....OSSSSSSO...."];
const HEAD_SONGZI=[
".......OO.......","......OTTO......",".....OTTTTO.....","....OTTTTGTO....",
"..OTTTTTTTTTTO..","..OHSSSSSSSSHO..","..HSSSSSSSSSSH..","..HSeESSSEeSSH..",
"..HSEESSSEESSH..","..HSRSSMSSRSSH..","...OSSSSSSSSO...","....OSSSSSSO...."];
const HEAD_AZHONG=[
".....OOOOOO.....","...OHHHHHHHHO...","..OHHHHHHHHHHO..","..ODDVVDDVVDDO..",
"..OHSSSSSSSSHO..","..HSSSSSSSSSSH..","..HSeESSSEeSSH..","..HSEESSSEESSH..",
"..HSRSSMSSRSSH..","...OSSSSSSSSO...","....OSSSSSSO....",".....OOOOOO....."];
const HEAD_VILLAGER=[
".....OOOOOO.....","...OHHHHHHHHO...","..OHHHHHHHHHHO..","..OHSSSSSSSSHO..",
"..HSSSSSSSSSSH..","..HSeESSSEeSSH..","..HSEESSSEESSH..","..HSRSSMSSRSSH..",
"...OSSSSSSSSO...","....OSSSSSSO....",".....OOOOOO.....","......OOOO......"];
const BODY_A=[
"..OCCCCCCCCCCO..",".OCCWWCCCCGGCCO.",".OCCWWCCCGGKCCO.",".OSSCCCCCCCCSSO.",
"..OCCCCCCCCCCO..","..OGGGGGGGGGGO..","...OPPPOOPPPO...","...OPPPOOPPPO...",
"...OPPPOOPPPO...","..OBBBO..OBBBO.."];
const BODY_B=[
"..OCCCCCCCCCCO..","..OCWWCCCCGGCO..","..OCWWCCCGGKCO..","..OSSCCCCCCSSO..",
"...OCCCCCCCCO...","..OGGGGGGGGGGO..","....OPPPPPPO....","...OPPPOOPPPO...",
"..OPPPO..OPPPO..",".OBBBO....OBBBO."];
const BODY_APRON=[
"..OCCCCCCCCCCO..",".OCCWWWWWWWWCCO.",".OSSWWWWWWWWSSO.","..OCWWKWWWWCO...",
"..OCWWWWWWWWCO..","..OGGGGGGGGGGO..","...OPPPOOPPPO...","...OPPPOOPPPO...",
"...OPPPOOPPPO...","..OBBBO..OBBBO.."];
const BODY_DRESS=[
"....OCCCCCCO....","...OCCCCCCCCO...","..OCCCCCCCCCCO..",".OSSCCCCCCCCSSO.",
"..OCCCCCCCCCCO..",".OCCCCCCCCCCCCO.",".OCCCCCCCCCCCCO.","OOCCCCCCCCCCCCOO",
".OCCCCCCCCCCCCO.","..OOOOOOOOOOOO.."];
const BODY_DIVE=[
"..OCCCCCCCCCCO..",".OCCCCCWWCCCCCO.",".OSSCCCWWCCCSSO.","..OCCCCWWCCCCO..",
"..OCCCCWWCCCCO..","..OGGGGGGGGGGO..","...OPPPOOPPPO...","...OPPPOOPPPO...",
"...OPPPOOPPPO...","..OBBBO..OBBBO.."];
const NPC_STYLE={post:{head:HEAD_ACHAO,body:BODY_APRON},
 light:{head:HEAD_GRANNY,body:BODY_DRESS,cane:true},
 market:{head:HEAD_SHANSHAN,body:BODY_DRESS,longHair:true},
 pines:{head:HEAD_SONGZI,body:BODY_A},
 bell:{head:HEAD_AZHONG,body:BODY_DIVE}};
function drawPerson(x,y,opt){ // opt: col,hair,skin,pants,face,walk,moving,style,scale,ph
 const s=opt.scale||1,p=1.575*s; // v10: 32x44 fine grid, same ~50x69 footprint
 const frameB=opt.moving&&Math.floor(opt.walk/1.5)%2===1;
 const bob=opt.moving?(frameB?-1.6:0):Math.round(Math.sin(t*2+(opt.ph||0))*.8);
 pxShadow(x+3*s,y+23*s,19*s,6*s,.30);
 const blink=!opt.moving&&Math.sin(t*.9+(opt.ph||0)*3)>.985;
 const pal={O:'#3A2A3F',H:opt.hair,S:opt.skin||'#FFD9B3',E:blink?opt.skin||'#FFD9B3':'#263238',
  e:blink?opt.skin||'#FFD9B3':'#FFFFFF',R:'#FF9D9D',M:'#B5654D',W:'#FFF8E1',
  C:opt.col,G:'#8A5A2A',K:'#B9854D',P:opt.pants||'#33415C',B:'#5B3A1E',
  T:opt.hatCol||'#E8C95A',D:opt.style==='bell'?'#263238':'#C94F3D',V:'#A8DADC'};
 const st=opt.style?NPC_STYLE[opt.style]:null;
 const head=st?st.head:opt.head||HEAD_PLAYER;
 const body=st?st.body:(frameB?BODY_B:BODY_A);
 const top=y+23*s-44*p+bob,left=x-16*p,flip=(opt.face||1)<0;
 if(st&&st.longHair){px(left+2*p,top+18*p,6*p,18*p,opt.hair);px(left+24*p,top+18*p,6*p,18*p,opt.hair);
  for(let k=0;k<3;k++){px(left+(3+k*2)*p,top+20*p,p,14*p,'rgba(0,0,0,.18)');
   px(left+(25+k*2)*p,top+20*p,p,14*p,'rgba(0,0,0,.18)');}} // hair strands
 if(opt.twin){blob(left+2*p,top+14*p,6.8*p,8.8*p,opt.hair,'#3A2A3F');
  blob(left+30*p,top+14*p,6.8*p,8.8*p,opt.hair,'#3A2A3F');
  px(left+2*p,top+8*p,3*p,3*p,'#EF7D9B');px(left+27*p,top+8*p,3*p,3*p,'#EF7D9B');} // ties
 sprite(fineMap(head),pal,left,top,p,flip);
 sprite(fineMap(body),pal,left,top+24*p,p,flip);
 // ---- v10 detail pass (fine-grid features, big head unchanged) ----
 const F=(fx,fy,fw,fh,c)=>px(left+(flip?32-fx-fw:fx)*p,top+fy*p,fw*p,fh*p,c);
 F(15,17,2,2,'rgba(181,101,77,.55)');                        // nose tip
 F(9,13,5,1,'rgba(58,42,63,.5)');F(18,13,5,1,'rgba(58,42,63,.5)'); // eyelids
 F(10,15,1.4,1.4,'#FFF');F(19,15,1.4,1.4,'#FFF');            // second eye glints
 F(5,18,4,2,'rgba(255,157,157,.45)');F(23,18,4,2,'rgba(255,157,157,.45)'); // blush fade
 F(13,20,2,1,'rgba(181,101,77,.7)');F(17,20,2,1,'rgba(181,101,77,.7)'); // smile corners
 for(let k=0;k<4;k++)F(8+k*5,3+(k%2)*2,1,5,'rgba(0,0,0,.16)'); // hair strand lines
 F(14,27,4,1.4,'rgba(255,248,225,.85)');                     // collar trim
 F(15,30,2,2,'#FFD166');F(15,34,2,2,'#FFD166');              // buttons
 F(15,38,2,2,'rgba(255,209,102,.9)');                        // belt buckle glint
 F(6,42,8,1.2,'rgba(255,255,255,.35)');F(18,42,8,1.2,'rgba(255,255,255,.35)'); // shoe shine
 if(opt.style==='market')F(24,4,4,3,'#EF7D9B');              // coral hair ribbon
 if(opt.style==='light')F(20,1,2,2,'#FFD166');               // granny hairpin glint
 if(opt.style==='pines')for(let k=0;k<3;k++)F(12+k*3,4+k,1.6,1.6,'rgba(0,0,0,.25)'); // cone scales
 if(opt.style==='bell')F(8,7,6,1.4,'rgba(255,255,255,.8)');  // goggle sheen
 if(opt.style==='post')for(let k=0;k<3;k++)F(11+k*4,20,1,3,'rgba(0,0,0,.2)'); // beard strands
 if(st&&st.cane){const cx2=x+24*s*(opt.face||1);
  px(cx2,y-16*s+bob,4*s,38*s,'#6B4423');px(cx2-5*s,y-20*s+bob,10*s,5*s,'#8A5A33');}
 return bob;}
const NPC_SKIN=['#FFD9B3','#F2C094','#FFE3C2','#E8A87C','#FFD9B3'];
const NPC_PANTS=['#33415C','#6B4A7A','#8A4B2A','#2F5D3A','#00BBF9'];
function drawNPC(L){const n=L.npc,x=L.x+56,y=L.y+36,idx=LANDMARKS.indexOf(L);
 const near=nearestLandmark()===L;
 drawPerson(x,y,{col:n.col,hair:n.hair,skin:NPC_SKIN[idx],pants:NPC_PANTS[idx],
  face:player.x<x?-1:1,moving:false,ph:L.x*.01,scale:.98,style:L.id});
 if(Math.hypot(player.x-x,player.y-y)<310){
  const label=n.name;ctx.font=FONTpx(13);
  const w=ctx.measureText(label).width+18+(hearts[L.id]?Math.min(5,hearts[L.id])*13+6:0);
  namePlate(label,x-(hearts[L.id]?Math.min(5,hearts[L.id])*6.5:0),y-64,13,w);
  for(let i=0;i<Math.min(5,hearts[L.id]);i++)
   drawHeartPx(x+w/2-14-i*13,y-64,11,i<hearts[L.id]?'#EF7D9B':'#C7CDD4');}
 if(near&&!dialogue&&Math.floor(t/6)%2===0){
  const line=n.lines[Math.floor(t/6)%n.lines.length];
  ctx.font=FONTpx(15);const w=ctx.measureText(line).width+24;
  px(x-w/2+3,y-109,w,34,'rgba(58,36,14,.35)');
  px(x-w/2,y-112,w,34,'#7A4A26');px(x-w/2+3,y-109,w-6,28,'#FFF8E1');
  px(x-5,y-78,10,8,'#7A4A26');
  ctx.textAlign='center';ctx.fillStyle='#4A2F1A';ctx.fillText(line,x,y-89);}}
function drawHeartPx(x,y,s,col){ // tiny pixel heart centred at x,y
 px(x-s*.42,y-s*.34,s*.36,s*.36,col);px(x+s*.06,y-s*.34,s*.36,s*.36,col);
 px(x-s*.42,y-s*.08,s*.84,s*.3,col);px(x-s*.26,y+s*.2,s*.52,s*.26,col);
 px(x-s*.1,y+s*.44,s*.2,s*.2,col);
 px(x-s*.32,y-s*.26,s*.14,s*.14,'rgba(255,255,255,.85)');}
function drawTypeMark(type,x,y,s){ // pixel parcel-type glyph, centred
 const u=s/16;
 if(type==='timed'){blob(x,y,7*u,7*u,'#FFF3D0','#4A2F1A');
  px(x-u,y-5*u,2*u,5*u,'#4A2F1A');px(x,y-u,4*u,2*u,'#4A2F1A');}
 else if(type==='fragile'){px(x-3*u,y-7*u,6*u,4*u,'#2E96A8');
  blob(x,y+2*u,6*u,6*u,'#7FD8E8','#1D6E8C');px(x-3*u,y-1*u,3*u,4*u,'#EAF6F2');}
 else if(type==='heavy'){px(x-2*u,y-8*u,4*u,4*u,'#6B7280');
  blob(x,y+2*u,7*u,6*u,'#4A5568','#33262E');px(x-4*u,y-2*u,3*u,3*u,'#C7CDD4');}
 else if(type==='shard'){px(x-6*u,y-6*u,12*u,12*u,'#FFD166');
  px(x+2*u,y-6*u,4*u,4*u,'#FFF3D0');px(x-6*u,y+2*u,4*u,4*u,'#FFF3D0');
  px(x-2*u,y-2*u,4*u,4*u,'#D99A2B');}
 else{px(x-7*u,y-5*u,14*u,11*u,'#B07D42');px(x-7*u,y-5*u,14*u,3*u,'#8A5A2B');
  px(x-u,y-5*u,2*u,11*u,'#7A4A26');px(x-7*u,y,u*14,2*u,'#7A4A26');}}

function drawPlayer(){
 ctx.strokeStyle='rgba(255,243,208,.85)';ctx.lineWidth=3; // hero rim so the courier pops
 ctx.beginPath();ctx.ellipse(player.x,player.y+22,24,8,0,0,7);ctx.stroke();
 if(player.boat){const bob=Math.round(Math.sin(t*3)*2),x=player.x,y=player.y;
  pxShadow(x,y+26,44,10,.24);
  for(let i=0;i<5;i++){const fx=x-44+i*22+Math.round(Math.sin(t*3+i)*3);
   px(fx,y+24+(i%2)*6,13,4,'rgba(234,250,241,.75)');}
  // stepped pixel hull with plank rows
  px(x-46,y-2-bob,92,7,'#a63a2c');
  px(x-43,y+5-bob,86,8,'#9a6a38');px(x-36,y+13-bob,72,8,'#8a5a33');
  px(x-26,y+21-bob,52,7,'#75502e');
  for(let i=0;i<6;i++)px(x-38+i*15,y+6-bob,1.8,14,'rgba(74,47,26,.4)');
  px(x-43,y+9-bob,86,1.6,'rgba(74,47,26,.35)');px(x-36,y+17-bob,72,1.6,'rgba(74,47,26,.3)'); // plank lines
  px(x-46,y-2-bob,92,2,'#c8553d');                            // gunwale light
  // mast, stepped sail, flag, stern lantern
  px(x-2,y-70-bob,5,68,'#6b4423');
  const f=player.face;
  for(let r=0;r<8;r++){const w=8+r*4.6,yy=y-68+r*7.4-bob;
   px(f>0?x+3:x-3-w,yy,w,7,r%2?'#fff3d0':'#fff8e1');}
  px(f>0?x+30:x-38,y-40-bob,9,9,'#f4a261');                    // sail patch
  for(let r=1;r<8;r++)px(f>0?x+3:x-3-(8+r*4.6),y-68+r*7.4-bob,8+r*4.6,1.4,'rgba(185,138,90,.45)'); // sail seams
  ctx.strokeStyle='rgba(107,68,35,.8)';ctx.lineWidth=1.6;ctx.beginPath(); // rigging
  ctx.moveTo(x,y-76-bob);ctx.lineTo(x+42*f,y-4-bob);
  ctx.moveTo(x,y-76-bob);ctx.lineTo(x-42*f,y-4-bob);ctx.stroke();
  px(f>0?x+3:x-21,y-78-bob,18,6,'#e63946');
  px(f>0?x+3:x-14,y-72-bob,11,5,'#c94f3d');
  glow(x-40*f,y-16-bob,36,.5*Math.max(darkness(),.12));
  px(x-44*f-4,y-24-bob,9,12,'#7a4a26');
  px(x-44*f-2,y-22-bob,5,8,'#ffd166');
  drawPerson(x-15*f,y-8-bob,{col:'#1d7874',hair:'#274156',pants:'#5b4a8a',
   face:f,moving:false,scale:.9});
 }else{
  const inW=isWater(player.x,player.y);
  drawPerson(player.x,player.y+(inW?6:0),
   {col:'#1d7874',hair:'#274156',pants:'#5b4a8a',face:player.face,
    walk:player.walk,moving:player.moving});
  if(inW)for(let i=0;i<4;i++)
   px(player.x-24+i*14+Math.round(Math.sin(t*4+i)*2),player.y+15+(i%2)*5,10,4,'rgba(234,250,241,.8)');}
 // carried parcels: pixel boxes stacked on the back
 quests.forEach((q,i)=>{const px0=player.x-21*player.face-10,
   py0=player.y-30-i*18+(player.boat?-8:0);
  px(px0,py0,21,17,['#d9a05b','#c98a4b','#e3b06e'][i%3]);
  px(px0,py0,21,3,'#b9854d');px(px0+9,py0,3,17,'#8a5a2a');
  px(px0,py0+7,21,3,'rgba(138,90,42,.7)');
  drawTypeMark(q.type,px0+10,py0-8,17);});}
function drawFireflies(vx,vy,vw,vh){
 const d=darkness();if(d<.22)return;
 for(let i=0;i<46;i++){const h=h2(i*31,7);
  const x=vx+((h*997+t*(6+h*10))%vw),y=vy+((h*613)%vh)+Math.sin(t*1.7+i*2.3)*14;
  if(isWater(x,y))continue;
  ctx.globalAlpha=(d-.2)*1.7*(.35+.65*Math.abs(Math.sin(t*2.2+i*1.9)));
  glow(x,y,13,.35);px(x,y,4,4,'#ffe66d');}
 ctx.globalAlpha=1;}
// ---------- v6 life: crops, treasure, fishing, animals, pet, villagers ----------
function drawCrops(vx,vy,vw,vh){
 for(const c of crops){if(c.x<vx||c.x>vx+vw||c.y<vy||c.y>vy+vh)continue;
  const g=c.grow,bob=c.grow>=1?Math.round(Math.sin(t*3+c.ph)*1.6):0;
  pxShadow(c.x,c.y+8,13,4,.2);
  if(c.kind==='pumpkin'){const r=5+g*8;
   px(c.x-r,c.y-r*.7+bob,r*2,r*1.35,g>.55?'#e8862e':'#7fae4c');
   px(c.x-2,c.y-r*.7-4+bob,4,5,'#2f7d3b');
   px(c.x-r*.45,c.y-r*.7+bob,3,r*1.35,'rgba(122,74,38,.35)');
   px(c.x+r*.3,c.y-r*.7+bob,3,r*1.35,'rgba(122,74,38,.35)');}
  else if(c.kind==='wheat'){const h=10+g*20;
   for(let k=-2;k<=2;k++){px(c.x+k*5-1,c.y-h+bob,3,h,g>.5?'#e8c95a':'#79c74f');
    if(g>.5)px(c.x+k*5-3,c.y-h-6+bob,6,8,'#f2d06b');}}
  else{px(c.x-11,c.y-8-g*7+bob,22,13+g*7,'#3f8f42');
   px(c.x-7,c.y-13-g*7+bob,14,8,'#54a843');
   if(g>.45)for(let k=0;k<5;k++)
    px(c.x-9+((k*37+c.ph*11)%17),c.y-9-g*6+((k*23)%9)+bob,5,5,k%2?'#e63946':'#ff8fab');}
  if(g>=1&&Math.sin(t*2.6+c.ph*2)>.55)px(c.x+10,c.y-24+bob,4,4,'#ffffff');}}
function drawTreasures(vx,vy,vw,vh){
 for(const T of treasures){if(T.x<vx||T.x>vx+vw||T.y<vy||T.y>vy+vh)continue;
  pxShadow(T.x,T.y+10,22,6,.22);
  if(T.dug){px(T.x-17,T.y-8,34,17,'#8a5a33');px(T.x-17,T.y-8,34,5,'#6b4423');
   px(T.x-19,T.y-22,38,12,'#a8743c');px(T.x-4,T.y-14,8,10,'#ffd166');
   px(T.x-13,T.y-16,6,5,'#ffe66d');px(T.x+7,T.y-16,6,5,'#ff8fab');continue;}
  px(T.x-20,T.y+2,40,9,'#a8743c');px(T.x-14,T.y-4,28,8,'#b9854d');
  px(T.x-7,T.y-9,14,7,'#c98a4b');
  for(let k=-2;k<=2;k++){const o=k*5; // painted X marker (two diagonals)
   px(T.x+o-2,T.y-20+o,5,5,'#e63946');px(T.x+o-2,T.y-20-o,5,5,'#e63946');}
  if(Math.sin(t*2.8+T.ph)>.5)px(T.x+15,T.y-30,4,4,'#ffffff');
  if(Math.sin(t*2.8+T.ph+2)>.6)px(T.x-19,T.y-18,4,4,'#ffe66d');}}
function drawFishSpots(vx,vy,vw,vh){
 for(const s of fishSpots){if(s.x<vx-90||s.x>vx+vw+90||s.y<vy-90||s.y>vy+vh+90)continue;
  // little wooden pier from the stand point toward the bobber water
  const dx=s.bx-s.x,dy=s.by-s.y,L=Math.hypot(dx,dy),ux=dx/L,uy=dy/L;
  for(let i=0;i<5;i++){const px0=s.x+ux*i*11,py0=s.y+uy*i*11;
   px(px0-9,py0-4,18,8,i%2?'#b9854d':'#a8743c');px(px0-9,py0+2,18,2,'#7a4a26');}
  px(s.x-3,s.y-30,6,32,'#6b4423');                       // sign post
  px(s.x-13,s.y-46,27,19,'#7a4a26');px(s.x-10,s.y-43,21,13,'#f7e3b0');
  drawTypeMark('normal',s.x,s.y-36,15);px(s.x-6,s.y-40,12,3,'#2E96A8');
  const rr=13+((t*22+s.x)%16);                           // ripple ring on the water
  ctx.globalAlpha=Math.max(0,.7-((t*22+s.x)%16)/24);
  ctx.strokeStyle='#eafaf1';ctx.lineWidth=3;
  ctx.beginPath();ctx.ellipse(s.bx,s.by,rr,rr*.45,0,0,7);ctx.stroke();
  ctx.globalAlpha=1;}}
function drawFishing(){
 if(fishing.state==='idle'||!fishing.spot)return;
 const s=fishing.spot,bite=fishing.state==='bite';
 const hx=player.x+20*player.face,hy=player.y-34;
 const tx=hx+34*player.face,ty=hy-42;
 ctx.strokeStyle='#6b4423';ctx.lineWidth=4;ctx.beginPath();
 ctx.moveTo(hx,hy);ctx.lineTo(tx,ty);ctx.stroke();
 ctx.strokeStyle='rgba(255,255,255,.85)';ctx.lineWidth=2;ctx.beginPath();
 ctx.moveTo(tx,ty);ctx.quadraticCurveTo((tx+s.bx)/2,Math.min(ty,s.by)-26,s.bx,s.by);ctx.stroke();
 const bob=bite?Math.round(Math.sin(t*26)*3):Math.round(Math.sin(t*3)*2);
 px(s.bx-4,s.by-7+bob,8,8,'#e63946');px(s.bx-4,s.by-7+bob,8,3,'#ffffff');
 if(bite){const ey=s.by-44+bob; // pixel exclamation mark
  px(s.bx-5,ey,10,22,'#33262E');px(s.bx-3,ey+2,6,18,'#D64541');
  px(s.bx-5,ey+26,10,10,'#33262E');px(s.bx-3,ey+28,6,6,'#D64541');}}
function drawPet(){ // 团团 the orange tabby: round outlined body, curved tail
 const x=pet.x,y=pet.y,f=pet.face;
 const bob=pet.moving?(Math.floor(pet.walk/1.7)%2?-3:0):Math.round(Math.sin(t*2.4)*1);
 pxShadow(x+2,y+14,18,5.5,.30);
 const wag=Math.round(Math.sin(t*6)*4);
 // curved tail: three stepped segments rising behind
 px(x-16*f,y-4+bob,6,12,'#E8862E');px(x-20*f-wag*.3,y-14+bob,6,12,'#F49C3F');
 px(x-21*f-wag*.5,y-21+bob,7,8,'#FFF3D0');
 const lp=pet.moving?(Math.floor(pet.walk/1.7)%2?3:-3):0;
 px(x-12+lp,y+5,7,9,'#E8862E');px(x+6-lp,y+5,7,9,'#E8862E');
 px(x-12+lp,y+12,8,3,'#FFF3D0');px(x+6-lp,y+12,8,3,'#FFF3D0');
 blob(x,y-2+bob,19,12,'#F49C3F','#8A5A2A');               // round body
 blob(x-3,y-6+bob,14,7,'#F7B25C');                        // back highlight
 px(x-9,y-13+bob,4,11,'#D97C26');px(x+2,y-13+bob,4,11,'#D97C26'); // stripes
 blob(x+4,y+4+bob,10,6,'#FFF3D0');                        // belly
 const hx=x+13*f,hy=y-13+bob;                             // round head
 px(hx-11,hy-15,7,9,'#F49C3F');px(hx+4,hy-15,7,9,'#F49C3F'); // ears
 px(hx-9,hy-13,3,5,'#FF9D9D');px(hx+6,hy-13,3,5,'#FF9D9D');
 blob(hx,hy,13,11,'#F49C3F','#8A5A2A');
 px(hx-6,hy-4,4,5,'#263238');px(hx+3,hy-4,4,5,'#263238'); // eyes
 px(hx-5,hy-4,2,2,'#FFFFFF');px(hx+4,hy-4,2,2,'#FFFFFF');
 if(isNight()){glow(hx,hy-2,20,.5);px(hx-6,hy-4,4,5,'#B6FF7B');px(hx+3,hy-4,4,5,'#B6FF7B');px(hx-5,hy-3,1.6,3,'#263238');px(hx+4,hy-3,1.6,3,'#263238');} // 团团夜光眼
 px(hx-1,hy+2,4,3,'#E63946');                            // nose
 px(hx-8,hy+1,4,3,'#FF9D9D');px(hx+5,hy+1,4,3,'#FF9D9D'); // blush
 px(hx-8,hy+7,16,4,'#2A9D8F');                           // collar
 px(hx-2,hy+10,5,5,'#FFD166');px(hx-1,hy+11,1.6,1.6,'#FFF3B0'); // bell+glint
 for(const sx of[-1,1])for(let k=0;k<3;k++)              // whiskers
  px(hx+sx*9-(sx<0?9:0),hy+2+k*2.4,9,1.1,'rgba(255,255,255,.85)');
 px(x-19*f-wag*.3,y-10+bob,6,2.2,'#D97C26');             // tail rings
 px(x-20*f-wag*.5,y-17+bob,6,2.2,'#D97C26');
 px(x-9+lp,y+12,1.4,3,'#D97C26');px(x+9-lp,y+12,1.4,3,'#D97C26');} // toe lines

function drawAnimals(vx,vy,vw,vh){
 for(const a of animals){if(a.x<vx||a.x>vx+vw||a.y<vy||a.y>vy+vh)continue;
  const f=a.face,peck=Math.sin(t*3.4+a.ph)>.72?4:0;
  pxShadow(a.x,a.y+9,12,4,.22);
  if(a.kind==='chicken'){
   px(a.x-9,a.y-8,18,13,'#fff8e1');px(a.x-9,a.y-8,18,4,'#ffffff');
   px(a.x-13*f-3,a.y-14,7,9,'#f2e3c2');                  // tail
   px(a.x+6*f-4,a.y-16+peck,10,10,'#ffffff');            // head
   px(a.x+6*f-2,a.y-20+peck,6,4,'#e63946');              // comb
   px(a.x+13*f-2,a.y-12+peck,5,3,'#e8862e');             // beak
   px(a.x+8*f,a.y-13+peck,3,3,'#263238');
   px(a.x-5,a.y+5,3,6,'#e8862e');px(a.x+3,a.y+5,3,6,'#e8862e');}
  else if(a.kind==='duck'){
   const bob=Math.round(Math.sin(t*2.6+a.ph)*2);
   px(a.x-11,a.y-6+bob,22,12,'#fff3d0');
   px(a.x+7*f-5,a.y-15+bob,11,11,'#2a9d8f');             // teal head
   px(a.x+14*f-3,a.y-11+bob,7,4,'#f4a261');              // bill
   px(a.x+9*f,a.y-12+bob,3,3,'#263238');
   px(a.x-13*f-2,a.y-11+bob,6,6,'#f2e3c2');}
  else{ // crab sidling on the beach
   const sc=Math.round(Math.sin(t*7+a.ph)*2);
   px(a.x-11,a.y-6,22,11,'#e76f51');px(a.x-8,a.y-9,16,5,'#f4845f');
   px(a.x-17,a.y-13+sc,9,8,'#e63946');px(a.x+8,a.y-13-sc,9,8,'#e63946'); // claws
   px(a.x-5,a.y-14,3,6,'#c94f3d');px(a.x+3,a.y-14,3,6,'#c94f3d');
   px(a.x-5,a.y-16,4,4,'#263238');px(a.x+2,a.y-16,4,4,'#263238');
   for(let k=0;k<3;k++){px(a.x-15,a.y+2+k*3,7,3,'#c94f3d');
    px(a.x+8,a.y+2+k*3,7,3,'#c94f3d');}}}}
function drawVillagers(vx,vy,vw,vh){
 for(const v of villagers){if(v.x<vx||v.x>vx+vw||v.y<vy||v.y>vy+vh)continue;
  drawPerson(v.x,v.y,{col:v.col,hair:v.hair,skin:v.skin,pants:'#5B4A3A',
   face:v.face,walk:v.walk,moving:!v.sleeping,scale:.92,ph:v.f*7,head:HEAD_VILLAGER,
   twin:v.name==='小满',hatCol:'#C98A4B'});
  px(v.x+12*v.face-6,v.y-4,13,11,'#b9854d');              // carried basket
  px(v.x+12*v.face-6,v.y-4,13,3,'#9a6a38');
  px(v.x+12*v.face-3,v.y-8,7,5,'#e63946');
  if(v.sleeping){ctx.font=FONTpx(17);ctx.textAlign='center';ctx.fillStyle='#CDB4DB';
   ctx.fillText('Z z',v.x+16,v.y-52+Math.sin(t*1.6+v.f*9)*3);}
  else if(Math.hypot(player.x-v.x,player.y-v.y)<190)namePlate(v.name,v.x,v.y-58,12);}}
function drawJumpFish(){
 for(const j of jumpFish){const f=j.t/.85;
  const x=j.x+j.face*f*54,y=j.y-Math.sin(f*Math.PI)*44;
  pxShadow(j.x+j.face*f*54,j.y+4,12,4,.2);
  px(x-11,y-5,22,10,'#48cae4');px(x-11,y-5,22,4,'#a8dadc');
  px(x-17*j.face-3,y-7,8,13,'#2ea8b0');
  px(x+6*j.face,y-2,4,4,'#263238');
  if(f<.2||f>.8)px(j.x-8,j.y-2,16,4,'rgba(234,250,241,.85)');}
 for(const d of dolphins){const f=d.t/1.5;
  const x=d.x+d.face*f*130,y=d.y-Math.sin(f*Math.PI)*58;
  pxShadow(d.x+d.face*f*130,d.y+6,26,6,.2);
  px(x-26,y-8,52,15,'#5b8fb9');px(x-26,y-8,52,6,'#8fc1dd');
  px(x-34*d.face-4,y-14,12,16,'#4a7ba6');                 // tail fluke
  px(x-4,y-18,10,11,'#4a7ba6');                           // dorsal fin
  px(x+18*d.face,y-3,4,4,'#263238');
  if(f<.15||f>.85)px(d.x+d.face*f*130-16,d.y-2,32,5,'rgba(234,250,241,.9)');}}
function drawSkyLanterns(vx,vy,vw,vh){
 for(const l of skyLanterns){if(l.x<vx-60||l.x>vx+vw+60||l.y<vy-60||l.y>vy+vh+60)continue;
  const a=Math.min(1,l.life/6)*(.65+((l.ph*37)%10)/28);
  const sc=.72+((l.ph*53)%10)/20;
  ctx.globalAlpha=a;glow(l.x,l.y,44*sc,.5*a);
  px(l.x-9*sc,l.y-12*sc,18*sc,22*sc,'#f4a261');px(l.x-6*sc,l.y-9*sc,12*sc,16*sc,'#ffd166');
  px(l.x-9*sc,l.y-14*sc,18*sc,4*sc,'#b3541e');px(l.x-9*sc,l.y+10*sc,18*sc,4*sc,'#b3541e');
  px(l.x-1,l.y+14*sc,3,8*sc,'#e63946');}
 ctx.globalAlpha=1;}

function drawNightLanterns(vx,vy,vw,vh){ // v12: path lanterns + night market
 const d=darkness();if(d<.12)return;
 const spots=[];
 for(const[a,b]of PATHS){const A=byId(a),B=byId(b);
  for(const f of[.25,.5,.75])spots.push([A.x+(B.x-A.x)*f+26,A.y+(B.y-A.y)*f+18]);}
 for(const L of LANDMARKS)spots.push([L.x-96,L.y+44],[L.x+96,L.y+44]);
 for(const[x,y]of spots){if(x<vx-40||x>vx+vw+40||y<vy-40||y>vy+vh+40)continue;
  if(ground(x,y)<sea())continue;
  ctx.globalAlpha=.30*d;ctx.fillStyle='#ffd166';
  ctx.beginPath();ctx.ellipse(x,y+16,42,12,0,0,7);ctx.fill();ctx.globalAlpha=1;
  px(x-2,y-34,4,50,'#6b4423');px(x-9,y-40,18,5,'#54371c');
  glow(x,y-26,46,.75*d);
  px(x-7,y-36,14,17,'#f4a261');px(x-4,y-33,8,11,'#ffd166');
  px(x-7,y-38,14,3,'#b3541e');px(x-7,y-20,14,3,'#b3541e');}
 const M=byId('market');
 if(isNight()&&M.x>vx-200&&M.x<vx+vw+200&&M.y>vy-220&&M.y<vy+vh+200)
  namePlate('珊瑚夜市 · 灯火通明',M.x,M.y-158,15);}
function drawInterior(){ // v12: enterable buildings — safe room, NPC, shop/rest
 const L=byId(indoor),d=darkness();
 ctx.setTransform(1,0,0,1,0,0);ctx.imageSmoothingEnabled=false;
 px(0,0,W,H,d>.3?'#101736':'#2E5D43');
 const sc=Math.min(W/660,H/470);
 ctx.translate(W/2,H/2);ctx.scale(sc,sc);
 // walls + wood floor
 px(-300,-190,600,210,L.id==='light'?'#E8E0CC':L.id==='market'?'#F3DFC0':'#F0DCB4');
 for(let i=0;i<12;i++)px(-300,-190+i*18,600,2,'rgba(122,74,38,.18)');
 px(-300,20,600,170,'#B9854D');
 for(let i=0;i<9;i++){px(-300,20+i*20,600,3,'rgba(90,58,30,.45)');
  for(let j=0;j<5;j++)px(-260+j*130+(i%2)*60,20+i*20,3,20,'rgba(90,58,30,.35)');}
 px(-300,-190,600,14,'#8A5A2B');px(-300,182,600,8,'#6B4423');
 px(-300,-190,12,380,'#8A5A2B');px(288,-190,12,380,'#8A5A2B');
 // window with night sky / daylight
 px(-248,-158,118,104,'#7A4A26');
 px(-240,-150,102,88,d>.25?'#16204D':'#BFE8F5');
 if(d>.25){for(let i=0;i<26;i++)px(-236+(i*37)%94,-146+(i*53)%78,3,3,'#FFF');
  glow(-168,-128,34,.55);px(-182,-142,28,28,'#F7E3B0');px(-172,-146,26,34,'#16204D');}
 else{glow(-168,-128,40,.5);px(-184,-144,32,32,'#FFD166');}
 px(-192,-150,5,88,'#7A4A26');px(-240,-110,102,5,'#7A4A26');
 px(-252,-162,126,10,'#C94F3D');
 // rug
 px(-130,64,260,86,'#A63A2C');px(-118,74,236,66,'#C94F3D');
 px(-96,88,192,38,'#E9C46A');px(-70,98,140,18,'#A63A2C');
 // fireplace / lamp glow (warm safe light)
 glow(228,-58,120,.55*Math.max(d,.3));
 px(196,-84,66,104,'#8B959C');px(188,-96,82,14,'#6B7A82');
 px(210,-52,38,52,'#3A2A1A');
 const fl=Math.round(Math.sin(t*11)*4);
 px(218,-34-fl,22,30,'#E76F51');px(223,-44-fl,13,24,'#F4A261');px(227,-52-fl,7,16,'#FFD166');
 px(204,-108,50,8,'#6B4423');
 // per-landmark furniture
 if(L.id==='post'){ // parcel shelves + counter
  for(let r=0;r<3;r++){px(-96,-128+r*44,190,8,'#8A5A2B');
   for(let i=0;i<5;i++){px(-88+i*38,-156+r*44,30,28,['#D9A05B','#C98A4B','#E3B06E'][(i+r)%3]);
    px(-88+i*38,-142+r*44,30,4,'#B9854D');px(-75+i*38,-156+r*44,4,28,'#8A5A2A');}}
  px(-110,-8,220,16,'#8A5A2B');px(-110,8,220,44,'#A8743C');px(-110,8,220,6,'#C98A4B');}
 else if(L.id==='market'){ // night-market stalls & goods
  for(let i=0;i<4;i++){const x=-104+i*54;
   px(x,-146,44,14,i%2?'#7D4A9E':'#E76F51');px(x,-132,44,6,'#F6E2B3');
   glow(x+22,-112,34,.5*Math.max(d,.25));
   px(x+14,-124,16,20,'#F4A261');px(x+18,-120,8,12,'#FFD166');}
  px(-116,-16,232,14,'#7D4A9E');px(-116,-2,232,50,'#9B5DE5');
  for(let i=0;i<7;i++)px(-104+i*32,10,22,18,['#FF8FAB','#FFD166','#7BF1A8','#48CAE4'][i%4]);}
 else if(L.id==='light'){ // great lamp lens
  glow(0,-96,110,.65*Math.max(d,.3));
  px(-44,-140,88,92,'#7A4A26');px(-34,-130,68,72,d>.1?'#FFE66D':'#FFF3B0');
  for(let i=0;i<4;i++)px(-34+i*18,-130,4,72,'#B9854D');
  px(-56,-52,112,12,'#6B4423');px(-40,-40,80,44,'#A8743C');}
 else if(L.id==='pines'){ // resin jars + pine bench
  for(let i=0;i<5;i++){px(-100+i*42,-128,30,44,'#C98A4B');
   px(-94+i*42,-118,18,24,'#E9C46A');px(-100+i*42,-136,30,10,'#2F7D3B');}
  px(-116,-20,232,16,'#2F7D3B');px(-116,-4,232,42,'#8A5A2B');}
 else{ // sunken bell indoors
  glow(0,-84,80,.4*Math.max(d,.25));
  px(-70,-150,140,12,'#6B4423');px(-4,-150,8,26,'#8A6D2F');
  px(-38,-124,76,20,'#D4AF37');px(-46,-104,92,52,'#E3C04A');
  px(-52,-56,104,14,'#B8912A');px(-6,-42,12,16,'#8A6D2F');
  px(-116,-16,232,14,'#4A5A7D');px(-116,-2,232,44,'#6B7FA6');}
 // bed / sofa corner (rest & heal)
 px(-272,86,128,58,'#7D4A9E');px(-272,74,128,22,'#9B5DE5');
 px(-264,80,40,26,'#FFF3D0');px(-214,92,62,40,'#E76F51');
 namePlate('休息回血',-208,58,13);
 // door (exit) at bottom centre, light under it
 px(-34,116,68,74,'#6B4423');px(-27,123,54,67,'#8A5A33');
 px(-27,123,54,8,'#A8743C');px(14,152,7,7,'#FFD166');
 glow(0,190,60,.45);namePlate('出门 '+(isTouch()?'点「进屋」':'G'),0,104,13);
 // NPC host + pet + player
 drawPerson(52,34,{col:L.npc.col,hair:L.npc.hair,face:-1,moving:false,scale:1.05});
 namePlate(L.npc.name,52,-34,14);
 namePlate(L.name+' · 室内',0,-168,17);
 const pxp=indoorX-40*player.face,pyp=indoorY+18;
 blob(pxp,pyp,17,11,'#F49C3F','#8A5A2A');blob(pxp+12*player.face,pyp-10,12,10,'#F49C3F','#8A5A2A');
 if(isNight()){glow(pxp+12*player.face,pyp-12,18,.55);
  px(pxp+7*player.face,pyp-14,4,5,'#B6FF7B');px(pxp+15*player.face,pyp-14,4,5,'#B6FF7B');}
 drawPerson(indoorX,indoorY,{col:'#1d7874',hair:'#274156',pants:'#5b4a8a',
  face:player.face,walk:player.walk,moving:player.moving});
 if(boss&&boss.enraged){ctx.font=FONTpx(16);ctx.textAlign='center';
  ctx.fillStyle='#E63946';ctx.fillText(boss.name+'在门外愤怒徘徊…躲一会儿它就累了',0,166);}
}
function drawScreenFX(){
 ctx.setTransform(1,0,0,1,0,0);
 const d=darkness(),elev=sunElev();
 if(elev>.3){ctx.fillStyle='rgba(255,220,140,.05)';ctx.fillRect(0,0,W,H);}
 if(elev>-.25&&elev<.35)
  {ctx.fillStyle=`rgba(255,140,70,${.12*(1-Math.abs(elev-.05)/.4)})`;ctx.fillRect(0,0,W,H);}
 if(d>0){ctx.fillStyle=`rgba(24,34,84,${d*.8})`;ctx.fillRect(0,0,W,H);
  if(d>.24){for(let i=0;i<170;i++){const x=(i*613)%W,y=(i*389)%(H*.65);
    ctx.globalAlpha=Math.min(1,(d-.24)*2.2)*(.35+.65*Math.abs(Math.sin(t*1.6+i)));
    px(x,y,3,3,'#ffffff');if(i%9===0){px(x-3,y+1,9,1.6,'#ffffff');px(x+1,y-3,1.6,9,'#ffffff');}}
   ctx.globalAlpha=1;
   // pixel crescent moon, top right
   const mx=(innerWidth<640?W-196*DPR:W-112*DPR),my=138*DPR,u=DPR;
   glow(mx+16*u,my+16*u,86*u,.4);ctx.globalAlpha=Math.min(1,(d-.24)*2.6);
   px(mx,my,34*u,8*u,'#f7e3b0');px(mx-6*u,my+8*u,40*u,18*u,'#f7e3b0');
   px(mx,my+26*u,34*u,8*u,'#f7e3b0');
   px(mx+16*u,my-4*u,30*u,42*u,'rgba(24,34,84,.85)');
   ctx.globalAlpha=1;}}
 if(weather==='rainbow'){ // twin pixel rainbow arcs after the shower
  const cols=['#e63946','#f4a261','#ffd166','#79c74f','#48cae4','#9b5de5'];
  ctx.globalAlpha=.10;
  cols.forEach((c,i)=>{ctx.strokeStyle=c;ctx.lineWidth=9*DPR;
   ctx.beginPath();ctx.arc(W*.72,H*1.02,Math.min(W,H)*(.86-i*.045),Math.PI*1.08,Math.PI*1.92);ctx.stroke();});
  ctx.globalAlpha=1;}
 if(weather==='rain'){ctx.strokeStyle='rgba(190,230,255,.55)';ctx.lineWidth=2.4*DPR;
  ctx.beginPath();
  for(let i=0;i<110;i++){const x=((i*347+t*420*DPR)%(W+80*DPR))-40*DPR;
   const y=((i*271+t*760*DPR)%(H+60*DPR))-30*DPR;
   ctx.moveTo(x,y);ctx.lineTo(x-7*DPR,y+20*DPR);}
  ctx.stroke();
  ctx.fillStyle='rgba(70,90,120,.13)';ctx.fillRect(0,0,W,H);}
 else if(darkness()<.25){ // drifting petals / pollen in fair daylight
  for(let i=0;i<22;i++){const x=((i*431+t*26*DPR)%(W+40*DPR))-20*DPR;
   const y=((i*197+Math.sin(t*.9+i*2)*26*DPR)%(H*.8))+H*.06;
   ctx.globalAlpha=.5+.4*Math.sin(t*2+i*1.7);
   px(x,y,5*DPR,4*DPR,i%3?'#ffcfdd':'#fff3b0');}
  ctx.globalAlpha=1;}
 const vg=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*.46,W/2,H/2,Math.max(W,H)*.82);
 vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(46,32,16,.26)');
 ctx.fillStyle=vg;ctx.fillRect(0,0,W,H);}

function drawCookPots(vx,vy,vw,vh){ // campfire cooking pots at post & market
 for(const c of cookPots){if(c.x<vx||c.x>vx+vw||c.y<vy||c.y>vy+vh)continue;
  pxShadow(c.x,c.y+14,26,7,.25);
  for(let i=0;i<6;i++){const a=i/6*6.283; // ring of stones
   px(c.x+Math.cos(a)*22-5,c.y+10+Math.sin(a)*7-4,10,8,i%2?'#9aa3a8':'#7a858d');}
  px(c.x-14,c.y+6,28,6,'#6b4423');px(c.x-10,c.y+11,22,5,'#54371c'); // logs
  const fl=Math.round(Math.sin(t*11+c.x)*3);
  glow(c.x,c.y-6,58,.5*Math.max(darkness(),.22));
  px(c.x-9,c.y-2-fl,18,12,'#e76f51');px(c.x-6,c.y-8-fl,12,10,'#f4a261');
  px(c.x-3,c.y-13-fl,7,9,'#ffd166');                            // flames
  px(c.x-20,c.y-30,40,24,'#3d405b');px(c.x-20,c.y-30,40,6,'#5a5e7d'); // pot
  px(c.x-16,c.y-36,32,7,'#2b2d42');                              // lid
  px(c.x-3,c.y-41,7,6,'#e8b04b');                               // knob
  px(c.x-24,c.y-24,5,10,'#2b2d42');px(c.x+19,c.y-24,5,10,'#2b2d42');
  for(let i=0;i<3;i++){const ph=(t*.5+i/3+c.x)%1;               // steam curls
   ctx.globalAlpha=.5*(1-ph);
   px(c.x-8+i*8+Math.sin(ph*7+i)*4,c.y-46-ph*30,6+ph*6,5,'#ffffff');}
  ctx.globalAlpha=1;
  namePlate('篝火锅',c.x,c.y-58,13);}}
function drawFireworks(){ // festival pixel fireworks: radial block sparks
 for(const f of fireworks){if(f.t<0)continue;
  const r=26+f.t*170,a=Math.max(0,1-f.t/1.25);
  glow(f.x,f.y,r*.9,.35*a);
  for(let i=0;i<22;i++){const ang=i/22*6.283+f.x;
   const rr=r*(.55+((i*37)%10)/22),drop=f.t*f.t*46;
   ctx.globalAlpha=a;
   px(f.x+Math.cos(ang)*rr-4,f.y+Math.sin(ang)*rr*.82+drop-4,8,8,
      i%4?f.col:'#ffffff');}
  ctx.globalAlpha=1;}}

function drawMonsters(vx,vy,vw,vh){ // minions + shard-guardian boss, distinct silhouettes
 const foes=boss&&boss.hp>0?[...monsters,boss]:monsters;
 for(const m of foes){if(m.x<vx-110||m.x>vx+vw+110||m.y<vy-110||m.y>vy+vh+110)continue;
  const isBoss=m===boss,f=m.face,flash=m.flash>0;
  if(isBoss&&m.enraged){for(let i=0;i<10;i++){const a=t*5+i*.63;
   px(m.x+Math.cos(a)*52-4,m.y-26+Math.sin(a)*30-4,8,8,i%2?'#e63946':'#f4845f');}
   ctx.font=FONTpx(20);ctx.textAlign='center';ctx.fillStyle='#e63946';
   ctx.fillText('愤怒!',m.x,m.y-96+Math.sin(t*9)*3);}
  const hop=Math.abs(Math.sin(m.walk))*(isBoss?3:6);
  const wind=isBoss&&m.state==='windup';
  const x=m.x+(wind?Math.round(Math.sin(t*40)*3):0),y=m.y-hop-(m.kind==='gull'&&!isBoss?34:isBoss&&m.kind==='gull'?26:0);
  pxShadow(m.x,m.y+(isBoss?34:16),isBoss?58:25,isBoss?14:7,.32);
  const OL='#3A2A3F';
  if(m.kind==='crab'||(isBoss&&m.kind==='crab')){
   const R=isBoss?1:.42,body=flash?'#FFFFFF':wind?'#E63946':'#C8553D',hi=flash?'#FFF':'#E88A5F';
   for(let k=0;k<3;k++){const ly=y+(8+k*9)*R,sw=Math.round(Math.sin(m.walk*2+k*2)*4*R);
    px(x-72*R,ly+sw,30*R,7*R,'#8A3324');px(x+42*R,ly-sw,30*R,7*R,'#8A3324');}
   blob(x,y,60*R,38*R,body,'#4A1F16');                    // stepped round shell
   blob(x-8*R,y-14*R,42*R,20*R,hi);                      // shell highlight
   blob(x,y+24*R,40*R,14*R,flash?'#FFF':'#F2C094');      // belly
   for(let k=-2;k<=2;k++)px(x+k*20*R,y-34*R,2.2*R,30*R,'rgba(122,42,30,.4)'); // shell segments
   for(const[qx,qy]of[[-34,-18],[18,-26],[36,-6],[-12,-30]])
    px(x+qx*R,y+qy*R,5*R,4*R,'rgba(255,220,180,.5)');    // shell spots
   for(const sx of[-1,1]){px(x+sx*22*R-3*R,y-52*R,6*R,18*R,'#8A3324');
    blob(x+sx*22*R,y-56*R,10*R,9*R,'#FFFFFF',OL);
    px(x+sx*22*R+3*f*R-3*R,y-59*R,6*R,7*R,'#263238');}   // eye stalks
   const snap=(isBoss&&m.state==='charge')?12:Math.round(Math.sin(t*5)*4);
   for(const sx of[-1,1]){const cx2=x+sx*(74+snap)*R,cy2=y-26*R;
    blob(cx2,cy2,24*R,19*R,body,'#4A1F16');              // round claw
    blob(cx2-5*R,cy2-7*R,13*R,8*R,hi);
    px(cx2+(sx>0?6:-16)*R,cy2-3*R,11*R,6*R,'#7A2A1E');}  // claw notch
   if(isBoss){px(x-66,y-46,5,12,'#D64541');px(x-68,y-34,9,8,'#FFD166');} // red cord bell
  }else if(m.kind==='conch'){
   const R=isBoss?1:.45,body=flash?'#FFFFFF':'#E8A87C';
   blob(x,y,54*R,46*R,body,'#8A5A33');                   // spiral shell
   for(let r2=0;r2<5;r2++){ctx.strokeStyle=['#C97B4A','#B3541E','#8A5A33','#6B4423','#54371C'][r2];
    ctx.lineWidth=3.4*R;ctx.beginPath();
    ctx.arc(x-8*R,y-8*R,(42-r2*7.5)*R,.4,5.6);ctx.stroke();} // finer spiral
   blob(x+18*f*R,y+26*R,20*R,10*R,'rgba(138,90,51,.35)');  // shell-mouth shade
   blob(x+30*f*R,y+16*R,24*R,18*R,flash?'#FFF':'#FFB3A0',OL); // soft body
   px(x+38*f*R,y-12*R,5*R,16*R,'#FFB3A0');px(x+48*f*R,y-10*R,5*R,14*R,'#FFB3A0');
   blob(x+40*f*R,y-16*R,7*R,6*R,'#FFFFFF',OL);blob(x+50*f*R,y-14*R,7*R,6*R,'#FFFFFF',OL);
   px(x+38*f*R,y-18*R,4*R,5*R,'#263238');px(x+48*f*R,y-16*R,4*R,5*R,'#263238');
   px(x+34*f*R,y+8*R,5*R,4*R,'#FF9D9D');
  }else if(m.kind==='gull'){
   const R=isBoss?1:.45,body=flash?'#FFFFFF':'#FFF8E1';
   const flap=Math.round(Math.sin(t*(isBoss?9:12)+m.walk)*(isBoss?12:8));
   for(const sx of[-1,1])for(let i=0;i<4;i++)             // layered feather wings
    px(x+sx*(26+i*15)*R-(sx<0?18*R:0),y-(30+flap-i*5)*R,20*R,9*R,i%2?'#D9DEE3':'#EDF1F4');
   blob(x,y,48*R,34*R,body,OL);                          // round white body
   blob(x-6*R,y-12*R,30*R,16*R,'#FFFFFF');
   blob(x+34*f*R,y-22*R,20*R,17*R,body,OL);              // head
   tri(x+50*f*R,y-26*R,26*R,11*R,'#EF8F3C',f);           // beak
   for(let i=0;i<3;i++)px(x-34*R,y-16*R+i*9*R,26*R,1.8*R,'rgba(160,170,180,.6)'); // feather lines
   px(x+16*f*R,y-40*R,36*R,10*R,'#D64541');              // bandana
   blob(x+14*f*R,y-34*R,6*R,5*R,'#A93226');              // bandana knot
   px(x+16*f*R,y-40*R,36*R,4*R,'#A93226');
   if(isBoss)px(x+28*f*R,y-28*R,13*R,11*R,'#263238');    // eyepatch
   else{px(x+36*f*R,y-27*R,5*R,6*R,'#263238');px(x+37*f*R,y-27*R,2*R,2*R,'#FFF');}
   px(x+26*f*R,y-14*R,6*R,4*R,'#FF9D9D');
   for(let i=0;i<3;i++)px(x-52*R,y-8*R+i*8*R,16*R,6*R,'#D9DEE3'); // tail fan
  }else{ // jelly: translucent dome + wavy tentacles, never a pink box
   const R=isBoss?1:.45,body=flash?'#FFFFFF':'#F4A7C3';
   ctx.globalAlpha=.92;
   for(let dy=-44*R;dy<8*R;dy+=2){const fr=dy/(44*R),w=52*R*Math.sqrt(Math.max(0,1-fr*fr));
    px(x-w,y+dy,w*2,2.2,dy<-24*R?'#FFC2D4':dy<-6*R?body:'#E56B9F');}
   for(const[qx,qy]of[[-28,-30],[8,-36],[26,-18],[-6,-24]])
    blob(x+qx*R,y+qy*R,6*R,4*R,'rgba(255,255,255,.5)');  // dome spots
   ctx.globalAlpha=1;
   blob(x-16*R,y-30*R,16*R,9*R,'rgba(255,255,255,.55)');
   for(let k=0;k<(isBoss?8:5);k++){const tx2=x+(-42+k*(isBoss?12:20))*R;
    for(let seg=0;seg<4;seg++)
     px(tx2+Math.round(Math.sin(t*4+k*1.3+seg)*5*R),y+8*R+seg*11*R,6*R,11*R,seg%2?'#FF8FAB':'#F4A7C3');}
   px(x-14*R,y-18*R,6*R,8*R,'#263238');px(x+9*R,y-18*R,6*R,8*R,'#263238');
   px(x-12*R,y-18*R,2*R,3*R,'#FFF');px(x+11*R,y-18*R,2*R,3*R,'#FFF');
   px(x-20*R,y-8*R,7*R,5*R,'#FF9D9D');px(x+14*R,y-8*R,7*R,5*R,'#FF9D9D');
   if(isBoss){px(x-16,y-62,32,12,'#FFD166');              // queen crown
    px(x-16,y-72,8,12,'#FFD166');px(x-4,y-76,8,16,'#FFD166');px(x+8,y-72,8,12,'#FFD166');
    px(x-3,y-58,6,6,'#D64541');px(x-14,y-58,5,5,'#48CAE4');
    px(x+9,y-58,5,5,'#7BF1A8');px(x-2,y-74,4,4,'#FFF');} // crown gems
  }
  if(isBoss){ // shard crystal on its back — the missing piece, glowing gold
   glow(x,y-64,56,.55);
   px(x-8,y-78,16,22,'#CDB4DB');px(x,y-78,8,22,'#A98BC2');  // crystal facets
   px(x-4,y-88,8,12,'#E6DDF2');px(x,y-88,4,12,'#CDB4DB');
   px(x-2,y-74,3,14,'#FFFFFF');px(x+4,y-64,2.4,2.4,'#FFF'); // glint + spark
  }else{px(x-3,y-40,6,9,'#CDB4DB');} // tiny shard sprout
  // hp bar (minions only once hurt, to keep the scene quiet)
  if(isBoss||m.hp<m.maxHp){
   const bw=isBoss?104:42,bx=m.x-bw/2,by=m.y-(isBoss?100:50);
   px(bx-2,by-2,bw+4,11,'#33262E');px(bx,by,bw,7,'#5B3A1E');
   px(bx,by,bw*Math.max(0,m.hp/m.maxHp),7,isBoss?'#D64541':'#7BF1A8');
   if(isBoss)for(let i=1;i<4;i++)px(bx+bw*i/4,by,2,7,'rgba(51,38,46,.6)');}}
 if(atkAnim>0){ // courier swing arc
  const f=player.face,a=(0.22-atkAnim)/0.22;
  ctx.strokeStyle='rgba(255,243,208,'+(0.9-a*0.7)+')';ctx.lineWidth=7;
  ctx.beginPath();ctx.arc(player.x,player.y-18,62,
   (f>0?-1.2:Math.PI-1.2)+a*1.9,(f>0?-0.2:Math.PI-0.2)+a*1.9);ctx.stroke();
  ctx.strokeStyle='rgba(255,209,102,'+(0.8-a*0.6)+')';ctx.lineWidth=3;
  ctx.beginPath();ctx.arc(player.x,player.y-18,74,
   (f>0?-1.1:Math.PI-1.1)+a*1.9,(f>0?-0.3:Math.PI-0.3)+a*1.9);ctx.stroke();}}

