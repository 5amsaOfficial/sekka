/* ============ pixel kit ============ */
/* one numbering rule for the whole app: Arabic month names, Latin digits (0-9) everywhere */
const LOC='ar-EG-u-nu-latn';
const NAME='سكة';
const P = {
  ink:'#0d1824', body:'#fff2da', bodySh:'#d9c6ab', bodyHi:'#ffffff',
  metal:'#aec1d4', metalD:'#73879c', orange:'#ff8a3d', orangeD:'#c9541f',
  glass:'#6fe0ff', glassD:'#2f9fc9', gold:'#f2a93b', goldD:'#b8832a',
  win:'#ffe08a', red:'#ff5d73', skin:'#f0b98a', hair:'#233140'
};
function mk(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.imageSmoothingEnabled=false;return c;}
function rct(x,px,py,w,h,col){x.fillStyle=col;x.fillRect(px|0,py|0,w|0,h|0);}
/* 1px outline from alpha mask */
function outline(cv,col){
  const x=cv.getContext('2d'),W=cv.width,H=cv.height,d=x.getImageData(0,0,W,H),src=d.data;
  const out=new Uint8ClampedArray(src);
  const rgb=[parseInt(col.slice(1,3),16),parseInt(col.slice(3,5),16),parseInt(col.slice(5,7),16)];
  const on=(i)=>src[i+3]>8;
  for(let y=0;y<H;y++)for(let px=0;px<W;px++){
    const i=(y*W+px)*4; if(src[i+3]>8) continue;
    let near=false;
    for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=px+dx,ny=y+dy;
      if(nx<0||ny<0||nx>=W||ny>=H)continue; if(on((ny*W+nx)*4)){near=true;break;}}
    if(near){out[i]=rgb[0];out[i+1]=rgb[1];out[i+2]=rgb[2];out[i+3]=255;}
  }
  d.data=out;x.putImageData(d,0,0);return cv;
}
/* 5x7 bitmap font */
const G={A:'01110,10001,10001,11111,10001,10001,10001',B:'11110,10001,10001,11110,10001,10001,11110',
C:'01110,10001,10000,10000,10000,10001,01110',D:'11110,10001,10001,10001,10001,10001,11110',
E:'11111,10000,10000,11110,10000,10000,11111',F:'11111,10000,10000,11110,10000,10000,10000',
G:'01110,10001,10000,10111,10001,10001,01110',H:'10001,10001,10001,11111,10001,10001,10001',
I:'11111,00100,00100,00100,00100,00100,11111',J:'00111,00010,00010,00010,00010,10010,01100',
K:'10001,10010,10100,11000,10100,10010,10001',L:'10000,10000,10000,10000,10000,10000,11111',
M:'10001,11011,10101,10101,10001,10001,10001',N:'10001,11001,10101,10011,10001,10001,10001',
O:'01110,10001,10001,10001,10001,10001,01110',P:'11110,10001,10001,11110,10000,10000,10000',
Q:'01110,10001,10001,10001,10101,10010,01101',R:'11110,10001,10001,11110,10100,10010,10001',
S:'01111,10000,10000,01110,00001,00001,11110',T:'11111,00100,00100,00100,00100,00100,00100',
U:'10001,10001,10001,10001,10001,10001,01110',V:'10001,10001,10001,10001,10001,01010,00100',
W:'10001,10001,10001,10101,10101,11011,10001',X:'10001,10001,01010,00100,01010,10001,10001',
Y:'10001,10001,01010,00100,00100,00100,00100',Z:'11111,00001,00010,00100,01000,10000,11111',
'0':'01110,10011,10101,10101,10101,11001,01110','1':'00100,01100,00100,00100,00100,00100,01110',
'2':'01110,10001,00001,00010,00100,01000,11111','3':'11110,00001,00001,01110,00001,00001,11110',
'4':'00010,00110,01010,10010,11111,00010,00010','5':'11111,10000,11110,00001,00001,10001,01110',
'6':'00110,01000,10000,11110,10001,10001,01110','7':'11111,00001,00010,00100,01000,01000,01000',
'8':'01110,10001,10001,01110,10001,10001,01110','9':'01110,10001,10001,01111,00001,00010,01100',
' ':'00000,00000,00000,00000,00000,00000,00000','.':'00000,00000,00000,00000,00000,00110,00110',
'-':'00000,00000,00000,11111,00000,00000,00000',':':'00000,00110,00110,00000,00110,00110,00000',
'/':'00001,00010,00010,00100,01000,01000,10000','>':'01000,00100,00010,00001,00010,00100,01000'};
function drawText(x,txt,px,py,s,col,sp){
  sp=sp==null?1:sp; let cx=px;
  for(const ch of txt.toUpperCase()){
    const g=G[ch]; if(g){const rows=g.split(',');x.fillStyle=col;
      for(let r=0;r<7;r++){const row=rows[r];
        for(let c=0;c<5;c++) if(row[c]==='1') x.fillRect(cx+c*s,py+r*s,s,s);}}
    cx+=(5+sp)*s;
  }
  return cx;
}
function textW(txt,s,sp){sp=sp==null?1:sp;return [...txt].length*(5+sp)*s-s;}

/* ============ plane sprite ============ */
function buildPlane(){
  const S=2, cv=mk(50*S,26*S), x=cv.getContext('2d');
  x.scale(S,S); x.imageSmoothingEnabled=false;
  // far wing
  rct(x,20,6,12,1,P.metalD); rct(x,24,5,8,1,P.metal);
  // tail fin (swept, solid)
  for(let px2=2;px2<=10;px2++){const top=Math.max(2,Math.min(8,2+(px2-3)));
    if(top<8) rct(x,px2,top,1,8-top,P.orange);}
  rct(x,2,2,1,6,P.orangeD);
  // fuselage
  rct(x,5,8,39,8,P.body); rct(x,6,8,37,1,P.bodyHi); rct(x,5,15,39,1,P.bodySh);
  // nose
  for(let i=0;i<5;i++){const t2=Math.round(i*0.7); rct(x,44+i,9+t2,1,6-Math.round(i*1.3),P.body);}
  // livery stripe
  rct(x,5,13,39,1,P.orange); rct(x,5,14,39,1,P.orangeD);
  // tailplane
  rct(x,1,16,8,1,P.metal); rct(x,1,17,6,1,P.metalD);
  // near wing
  [[12,33],[11,31],[10,27],[9,22],[9,16]].forEach(([x0,x1],i)=>
    rct(x,x0,16+i,x1-x0+1,1,i>=3?P.metalD:P.metal));
  rct(x,12,16,21,1,P.bodyHi);
  // engine nacelle
  rct(x,15,19,9,3,P.metalD); rct(x,16,19,7,1,P.metal);
  rct(x,23,20,1,1,P.ink); rct(x,15,21,9,1,P.ink);
  // windows
  [12,16,20,24,28].forEach(wx=>rct(x,wx,10,2,2,P.win));
  // cockpit
  rct(x,36,9,5,3,P.glass); rct(x,37,9,3,1,P.bodyHi); rct(x,36,11,5,1,P.glassD);
  // door + tail mark
  rct(x,8,9,2,6,P.bodySh); rct(x,4,4,2,2,P.gold);
  /* ---- fine grid detail (half-unit) ---- */
  // fuselage top highlight + belly shade bands
  x.fillStyle='rgba(255,255,255,.35)'; x.fillRect(6,8.5,37,0.5);
  x.fillStyle='rgba(0,0,0,.18)'; x.fillRect(6,15,37,0.5);
  x.fillStyle='rgba(255,255,255,.14)'; x.fillRect(6,12,37,0.5);
  // panel seams along the fuselage
  [14.5,22.5,30.5,38.5].forEach(sx2=>{x.fillStyle='rgba(0,0,0,.13)'; x.fillRect(sx2,9,0.5,5.5);});
  // window glass highlights
  [12,16,20,24,28].forEach(wx=>{
    x.fillStyle='rgba(255,255,255,.55)'; x.fillRect(wx+0.5,10.5,1,0.5);
    x.fillStyle='rgba(0,0,0,.25)'; x.fillRect(wx,11.5,2,0.5);
  });
  // cockpit frame divider + glare
  x.fillStyle='rgba(0,0,0,.35)'; x.fillRect(38.5,9,0.5,3);
  x.fillStyle='rgba(255,255,255,.45)'; x.fillRect(37,9.5,1.5,0.5);
  // engine intake ring + pylon
  x.fillStyle='#9fb2c4'; x.fillRect(15.5,19,8,0.5);
  x.fillStyle='rgba(0,0,0,.30)'; x.fillRect(15,20.5,9,0.5);
  x.fillStyle='rgba(255,255,255,.20)'; x.fillRect(16,19.5,6,0.5);
  // wing leading-edge light + flap lines
  x.fillStyle='rgba(255,255,255,.22)'; x.fillRect(12,16.5,21,0.5);
  x.fillStyle='rgba(0,0,0,.16)'; x.fillRect(18,18,9,0.5); x.fillRect(22,19,7,0.5);
  // tail fin stripes + logo
  x.fillStyle='rgba(255,255,255,.18)'; x.fillRect(3,4,1,5);
  x.fillStyle=P.gold; x.fillRect(4.5,3.5,1,1);
  x.fillStyle='rgba(0,0,0,.18)'; x.fillRect(2,7.5,8,0.5);
  // nose highlight
  x.fillStyle='rgba(255,255,255,.35)'; x.fillRect(45,9.5,3,0.5);
  outline(cv,P.ink);
  return cv;
}
const PLANE=buildPlane();
function drawPlane(x,px,py,ang,t){
  x.save(); x.translate(Math.round(px),Math.round(py)); x.rotate(ang||0);
  x.drawImage(PLANE,-32,-16.5,64,33);
  const ph=(t*1.3)%1, rr=ph<0.5?3:1.5;
  x.fillStyle='rgba(255,214,150,.55)';
  for(let i=-rr;i<=rr;i++){const h=Math.round(Math.sqrt(Math.max(0,rr*rr-i*i))*0.7);
    x.fillRect(-33,12+i-h,1.5,h*2);}
  x.fillStyle='#ffe9c7'; x.fillRect(-31,11.5,2,2);
  x.restore();
}
/* ============ pilot + friends ============ */
function buildPlaneMark(){
  const S=2, cv=mk(34*S,18*S), x=cv.getContext('2d');
  x.scale(S,S);
  // ink silhouette (1 unit border)
  rct(x,3,5,27,8,P.ink); rct(x,30,6,4,6,P.ink); rct(x,4,0,6,6,P.ink);
  rct(x,11,12,14,4,P.ink); rct(x,13,3,10,2,P.ink); rct(x,16,14,7,2,P.ink);
  // fuselage
  rct(x,4,6,25,6,P.body); rct(x,5,6,23,1,P.bodyHi); rct(x,4,11,25,1,P.bodySh);
  // nose + cockpit
  rct(x,31,7,3,4,P.body); rct(x,31,7,1,1,P.bodyHi);
  rct(x,26,7,4,3,P.glass); rct(x,26,9,4,1,P.glassD); rct(x,26,7,1,1,P.bodyHi);
  // windows
  [8,12,16,20].forEach(function(wx){rct(x,wx,8,2,2,P.win); rct(x,wx,8,2,1,'#fff0bb');});
  // livery stripe
  rct(x,4,10,25,1,P.orange); rct(x,4,11,25,1,P.orangeD);
  // tail fin + gold mark
  rct(x,5,1,4,5,P.orange); rct(x,5,1,4,1,P.orangeD); rct(x,5,2,1,2,P.gold);
  // wings + engine
  rct(x,12,12,12,2,P.metal); rct(x,12,13,12,1,P.metalD); rct(x,13,5,10,1,P.metalD);
  rct(x,17,15,5,1,P.metalD); rct(x,17,14,5,1,P.metal);
  // door
  rct(x,6,7,1,3,P.bodySh);
  return cv;
}
const PLANE_MARK=buildPlaneMark();
function buildPilot(){
  const cv=mk(26,26),x=cv.getContext('2d');
  rct(x,6,8,14,12,P.skin); rct(x,7,7,12,1,P.skin);
  rct(x,6,15,14,5,P.skin);
  // ears
  for(let i=0;i<4;i++){rct(x,5+i,4+i,1,3-i,P.skin);rct(x,20-i,4+i,1,3-i,P.skin);}
  // headset
  rct(x,5,5,16,2,P.ink); rct(x,3,8,3,7,P.ink); rct(x,20,8,3,7,P.ink);
  rct(x,4,10,1,4,P.gold); rct(x,21,10,1,4,P.gold);
  // visor
  rct(x,7,10,12,4,P.ink); rct(x,8,11,4,1,P.glass); rct(x,14,12,3,1,'#bff2ff');
  // mouth + scarf
  rct(x,11,17,4,1,'#b4744f');
  rct(x,5,19,16,3,P.red); rct(x,5,21,16,1,'#c33a52');
  outline(cv,P.ink);
  return cv;
}
const PILOT=buildPilot();
function buildFriend(i){
  const cv=mk(24,24),x=cv.getContext('2d');
  const skins=['#f0b98a','#c98b5e','#ffd7ae'], hairs=['#2c1a33','#5b2b1f','#1b2440'], shirts=['#63d2ff','#63f0c2','#ff9ecb'];
  rct(x,5,6,14,13,skins[i]); rct(x,5,6,14,4,hairs[i]);
  rct(x,4,9,2,5,hairs[i]); rct(x,18,9,2,5,hairs[i]);
  rct(x,8,12,2,2,P.ink); rct(x,14,12,2,2,P.ink);
  rct(x,10,16,4,1,'#8d5a3c');
  rct(x,4,19,16,4,shirts[i]);
  outline(cv,P.ink);
  return cv;
}
const FRIENDS=[buildFriend(0),buildFriend(1),buildFriend(2)];
/* ============ logo + stamp ============ */
function paintLogo(){ /* wordmark is HTML now */ }
function noteAutoEnded(a){
  try{ const k='sekka.auto.'+a.id; if(localStorage.getItem(k)) return; localStorage.setItem(k,'1'); }catch(e){}
  toast('الرحلة اللي فاتت اتقفلت لوحدها بعد ما وقتها خلص — اتحسبت '+ar(a.mins||0)+' دقيقة');
}
function numLab(v){ return (typeof v==='number'&&isFinite(v))?String(v):'—'; }
function paintLandTotals(){
  const u=AUTH.user; if(!u) return;
  /* server truth only: the ride count is the server's count of rides, the minutes are the server's sum.
     No stored counter, no local fallback - if the server has not answered yet the tile stays as it was. */
  const t=(typeof u.ride_trips==='number')?u.ride_trips:null;
  const m=(typeof u.ride_mins==='number')?u.ride_mins:null;
  if(t!=null) S.trips=t; if(m!=null) S.totalMins=m;
  const a=$('#stTrips'); if(a&&t!=null){ a.textContent=String(t); const at=$('#stTripsT'); if(at) at.textContent=pl(t,'رحلة مكتملة','رحلتين مكتملتين','رحلات مكتملة')+' في حسابك'; }
  const b=$('#stStreak'); if(b&&m!=null) b.textContent=String(m);
}
function paintStamp(trips){
  const box=document.getElementById('landStops'); if(!box) return;
  const stops=(S.route&&S.route.stops)||[];
  /* every station shows its own state: the origin is the start, the rest are passed or still ahead */
  const mid=stops.filter((st,i)=>i>0);
  const got=mid.filter(st=>S.p>=st.f-0.001).length;
  box.innerHTML='<div class="lm-h">محطات الرحلة · عدّيت '+ar(got)+' من '+ar(mid.length)+'</div>'+
    (stops[0]?'<div class="lm-r lm-origin"><span class="lm-d">▪</span><span class="lm-n">'+esc(stops[0].n)+' <em>البداية</em></span></div>':'')+
    mid.map(st=>{
      const ok=S.p>=st.f-0.001;
      return '<div class="lm-r'+(ok?' on':'')+'"><span class="lm-d">'+(ok?'✓':'·')+'</span><span class="lm-n">'+esc(st.n)+'</span></div>';
    }).join('')+
    '<div class="lm-f">'+MINS(S.mins)+'</div>';
}
/* ============ scene renderer ============ */
function rng(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);
  t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;};}
const R=rng(90210);
const STARS=Array.from({length:70},()=>({x:R()*480,y:R()*130,b:.35+R()*.65,ph:R()*6.28}));
const CLOUDS=Array.from({length:9},()=>({x:R()*700,y:40+R()*90,s:.5+R()*.9,sp:.15+R()*.5,dep:R()}));
const BANDS=['#070f19','#0a1420','#0d1a2b','#112334','#16293e','#1b3249','#214055','#2a5065','#356075','#457287','#5a8695','#7c9b9f','#a3ae9f','#c9bb9a'];
function band(h0,h1,col1,col2){ // dithered horizontal band
  const cx2=SCENE_CTX; cx2.fillStyle=col1; cx2.fillRect(0,h0,480,h1-h0);
  cx2.fillStyle=col2;
  for(let y=h1-7;y<h1;y++){const row=(h1-y)&1;
    for(let px=row;px<480;px+=2) cx2.fillRect(px,y,1,1);}
}
let SCENE_CTX=null;
function circlePx(x,cxp,cyp,r,col){
  x.fillStyle=col;
  for(let y=-r;y<=r;y++){const w=Math.round(Math.sqrt(Math.max(0,r*r-y*y)));
    x.fillRect(Math.round(cxp-w),Math.round(cyp+y),w*2+1,1);}
}
function cloudShape(x,cxp,cyp,s,col){
  // one merged silhouette: each scanline is filled from the leftmost to the rightmost blob
  x.fillStyle=col;
  const blobs=[[0,0,14],[11,-3,10],[-12,1,9],[21,2,7],[-21,3,6],[5,4,9]];
  let top=1e9,bot=-1e9;
  blobs.forEach(b=>{top=Math.min(top,b[1]-b[2]);bot=Math.max(bot,b[1]+b[2]);});
  for(let y=Math.ceil(top*s);y<=bot*s;y++){
    let lo=1e9,hi=-1e9,any=false;
    blobs.forEach(b=>{
      const rr=b[2]*s, dy=y-b[1]*s;
      if(Math.abs(dy)>rr) return;
      const w=Math.sqrt(rr*rr-dy*dy)*0.98;
      lo=Math.min(lo,b[0]*s-w); hi=Math.max(hi,b[0]*s+w); any=true;
    });
    if(any) x.fillRect(Math.round(cxp+lo),Math.round(cyp+y),Math.max(1,Math.round(hi-lo)),1);
  }
}
function ridge(x,baseY,amp,freq,phase,col,step){
  x.fillStyle=col;
  for(let px=0;px<480;px+=1){
    const v=Math.sin((px+phase)*freq)*amp+Math.sin((px+phase)*freq*2.7)*amp*.35+Math.sin((px+phase)*freq*.4)*amp*.6;
    const top=Math.round(baseY-v);
    x.fillRect(px,top,1,270-top);
  }
}
function drawPyramid(x,px,baseY,w,col,colD){
  const h=Math.round(w*.72);
  for(let i=0;i<h;i++){
    const ww=Math.round(w*(1-i/h));
    x.fillStyle=i%7===0?colD:col;
    x.fillRect(Math.round(px-ww/2),baseY-i,ww,1);
  }
  x.fillStyle=colD;
  for(let i=0;i<h;i++){const ww=Math.round(w*(1-i/h));x.fillRect(Math.round(px+ww/2)-2,baseY-i,2,1);}
}
function drawPalm(x,px,baseY,h){
  x.fillStyle='#0c1722';
  for(let i=0;i<h;i++){x.fillRect(px+Math.round(i*0.14),baseY-i,2,1);}
  const tx=px+Math.round(h*0.14)+1, ty=baseY-h;
  const fr=[[-5,-2],[-4,-3],[-2,-4],[2,-4],[4,-3],[5,-2],[0,-5]];
  for(const[dx,dy]of fr){
    for(let k=1;k<=3;k++)x.fillRect(tx+Math.round(dx*k/3),ty+Math.round(dy*k/3),1,1);
  }
}
function drawCity(x,off,baseY,col,lit){
  const B=[[0,34,18],[22,20,26],[46,28,14],[78,44,22],[106,24,30],[134,38,16],[158,30,24],[192,50,20],[220,26,34],[252,36,18],[276,22,28],[304,42,16],[330,28,24],[360,34,30],[396,24,18],[424,40,26],[456,20,20]];
  for(const[bx,bw,bh]of B){
    const px=((bx-off)%520+520)%520-20;
    x.fillStyle=col; x.fillRect(px,baseY-bh,bw,bh);
    if(lit){x.fillStyle='rgba(255,214,120,.55)';
      for(let wy=baseY-bh+3;wy<baseY-3;wy+=5)for(let wx=px+3;wx<px+bw-2;wx+=4){
        if(((wx*7+wy*13+Math.floor(off/40))%11)<4)x.fillRect(wx,wy,2,2);}}
  }
}
function planePos(p){
  let y=86+Math.sin(p*Math.PI*3.4)*4;
  let ang=Math.sin(p*Math.PI*3.4+1.2)*0.03;
  if(p<0.07){const k=p/0.07, e=k*k*(3-2*k); y=170-(170-86)*e; ang=-0.30*(1-k);}
  if(p>0.93){y=86+(p-0.93)*380; ang=-0.09;}
  return {x:96+p*320,y,ang};
}
function renderScene(x,W,H,o){
  SCENE_CTX=x;
  const p=o.p, t=o.t, hz=o.horizon;
  // sky: one clean gradient, no dithering
  const n=BANDS.length;
  const skyG=x.createLinearGradient(0,0,0,hz);
  for(let i=0;i<n;i++) skyG.addColorStop(i/(n-1),BANDS[i]);
  x.fillStyle=skyG; x.fillRect(0,0,W,hz);
  // stars
  for(const s of STARS){ if(s.y>hz*0.62) continue;
    const a=s.b*(0.55+0.45*Math.sin(t*1.6+s.ph));
    x.fillStyle=`rgba(255,244,220,${a.toFixed(2)})`;
    x.fillRect(Math.round(s.x),Math.round(s.y),1,1);
    if(s.b>.9)x.fillRect(Math.round(s.x)+1,Math.round(s.y),1,1);}
  // sun
  const sunX=330-p*90, sunY=hz-34;
  circlePx(x,sunX,sunY,34,'rgba(255,140,80,.09)');
  circlePx(x,sunX,sunY,26,'rgba(255,170,90,.14)');
  circlePx(x,sunX,sunY,20,'rgba(255,200,120,.22)');
  circlePx(x,sunX,sunY,15,'#ffd07a');
  circlePx(x,sunX,sunY,12,'#ffeaa6');
  circlePx(x,sunX,sunY,9,'#fff6cf');
  // far mountains
  ridge(x,hz-6,16,0.010,-p*160,'#1e3853');
  // clouds (parallax)
  for(const c of CLOUDS){
    const px=((c.x-p*260*c.sp)%700+700)%700-90;
    const py=c.y+Math.sin(t*.4+c.x)*2;
    if(c.dep<.4) cloudShape(x,px,py,c.s,'rgba(255,190,150,.30)');
    else cloudShape(x,px,py,c.s,'rgba(60,28,74,.55)');
    if(c.dep>.75) cloudShape(x,px,py,c.s*.9,'rgba(255,205,160,.22)');
  }
  // landmarks by theme
  const off=p*900;
  if(o.theme==='desert'){
    ridge(x,hz+2,9,0.018,-off*.7,'#223d59');
    /* no parallax pyramids: the Cairo station landmark carries them, and a second wrapped cluster clipped at the edge read as a duplicate */
    const cityA=Math.max(0,1-p/0.32);
    if(cityA>0.02){x.globalAlpha=cityA; drawCity(x,off*.9,hz+8,'#132538',true); x.globalAlpha=1;}
    for(let i=0;i<7;i++){const px=((i*180+40-off*1.1)%760+760)%760-80;
      drawPalm(x,px,hz+12,16+(i%3)*4);}
  } else if(o.theme==='sea'){
    x.fillStyle='#1d2a5c'; x.fillRect(0,hz,480,H-hz);
    for(let y=hz;y<H;y+=3){x.fillStyle='rgba(120,190,255,.10)';
      for(let px=((y*13+Math.floor(t*8))%6);px<480;px+=9)x.fillRect(px,y,4,1);}
    ridge(x,hz-2,12,0.014,-off*.6,'#1a2f44');
    ridge(x,hz+1,7,0.022,-off*.85,'#16283c');
    for(let i=0;i<4;i++){const px=((i*230+60-off*1.05)%820+820)%820-70;
      drawPalm(x,px,hz+11,13+(i%2)*4);}
    // boats
    for(let i=0;i<3;i++){const px=((i*260+80-off*1.2)%800+800)%800-60;
      x.fillStyle='#0b1520';x.fillRect(px,hz+6,14,3);x.fillRect(px+6,hz,2,7);
      x.fillStyle='#ffe9c7';x.fillRect(px+8,hz+1,5,4);}
  } else {
    ridge(x,hz+1,10,0.016,-off*.7,'#203850');
    drawCity(x,off*.95,hz+6,'#122436',true);
    for(let i=0;i<5;i++){const px=((i*200+70-off*1.15)%820+820)%820-70;
      drawPalm(x,px,hz+14,18+(i%2)*6);}
  }
  // station landmark for the place we are in
  try{
    const st=(typeof S!=='undefined'&&S&&S.route)?S.route.stops:null;
    if(st&&st.length){
      const ns=st.length;
      let kk=ns-2; for(let i=0;i<ns-1;i++){ if(p<st[i+1].f){ kk=i; break; } }
      const f0=st[kk].f, f1=st[kk+1].f;
      const q=Math.min(1,Math.max(0,(p-f0)/((f1-f0)||1)));
      const si = q<0.5 ? kk : kk+1;
      const a=STATION_ART[st[si].n];
      if(a){
        x.save(); x.globalAlpha=0.07; x.fillStyle=a.tint; x.fillRect(0,0,W,hz); x.restore();
        const prog = q<0.5 ? 1-2*q : 2*q-1;
        const cx=300-prog*12;
        const sc=1.24+0.12*prog;
        const base=hz+8; if(o.theme==='sea'){ x.fillStyle='#c9a866'; x.fillRect(Math.round(cx-58*sc),base,Math.round(116*sc),4); x.fillStyle='#9a7a44'; x.fillRect(Math.round(cx-58*sc),base+4,Math.round(116*sc),2); }
        drawStationExtras(x,a.lm,cx,base,sc,hz,t);
        drawLandmark(x,a.lm,cx,base,sc);
      }
    }
  }catch(e){}
  // ground
  const gy=hz+8;
  if(o.theme==='sea'){
    // open water with sun glitter
    const wg=x.createLinearGradient(0,gy,0,H);
    wg.addColorStop(0,'#243a50');wg.addColorStop(.35,'#1c3248');wg.addColorStop(1,'#0d1a28');
    x.fillStyle=wg; x.fillRect(0,gy,480,H-gy);
    for(let i=0;i<26;i++){
      const wy=gy+6+i*4, amp=1+i*.25;
      const wx0=((i*37+t*12)%520)-40;
      x.fillStyle='rgba(255,196,140,'+(0.10+0.10*Math.sin(t+i)).toFixed(2)+')';
      x.fillRect(wx0,wy,14+i*2,1);
      x.fillStyle='rgba(120,170,240,.10)';
      x.fillRect((wx0+180)%500,wy+2,10,1);
    }
    // glitter under the sun
    for(let i=0;i<40;i++){
      const gx=300+Math.sin(i*1.7)*46+Math.sin(t*2+i)*2, gyy=gy+8+i*3;
      x.fillStyle='rgba(255,220,150,'+(0.30*Math.abs(Math.sin(t*1.4+i))).toFixed(2)+')';
      x.fillRect(Math.round(gx),gyy,2+(i%3),1);
    }
    // reef silhouette in the far water
    x.fillStyle='#0a141e';
    for(let i=0;i<4;i++){const rx=((i*180+60-off*.6)%760+760)%760-80;
      x.fillRect(rx,gy+16,26,4); x.fillRect(rx+8,gy+13,10,3);}
    // foreground beach
    x.fillStyle='#070f18';
    for(let px=0;px<480;px++){
      const v=Math.sin((px-off*1.4)*.02)*4+Math.sin((px-off*1.4)*.008)*6;
      x.fillRect(px,Math.round(H-54-v),1,60);
    }
    for(let i=0;i<3;i++){const px=((i*191+40-off*1.4)%700+700)%700-80;drawPalm(x,px,H-52,16);}
  } else {
  x.fillStyle='#162738'; x.fillRect(0,gy,480,H-gy);
  const bands=[[gy+1,6,.016,-off*.30,'#203449','#3e5d7c'],
               [gy+14,8,.012,-off*.45,'#182839','#2b425a'],
               [gy+30,10,.0085,-off*.62,'#0f1d2c','#1d2b3a']];
  for(const [by,amp,fq,ph,col,rim] of bands){
    const tops=[];
    for(let px=0;px<480;px++){
      const v=Math.sin((px+ph)*fq)*amp+Math.sin((px+ph)*fq*2.3)*amp*.45+Math.sin((px+ph)*fq*.4)*amp*.6;
      tops.push(Math.round(by-v));
    }
    x.fillStyle=col;
    for(let px=0;px<480;px++) x.fillRect(px,tops[px],1,H-tops[px]);
    x.fillStyle=rim;
    for(let px=0;px<480;px++) x.fillRect(px,tops[px],1,1);
    // sand ripple texture
    x.fillStyle=rim;
    x.globalAlpha=.45;
    for(let i=0;i<70;i++){
      const rx=Math.round(((i*53+by*31-off*.45)%540+540)%540)-30;
      const ry=by+3+((i*17)%26);
      if(ry>tops[Math.max(0,Math.min(479,rx))]+1) x.fillRect(rx,ry,3+(i%3),1);
    }
    x.globalAlpha=1;
  }
  // village with lit windows
  for(let i=0;i<3;i++){
    const vx=((i*260+120-off*.9)%700+700)%700-90, vy=gy+18;
    x.fillStyle='#0e1a26'; x.fillRect(vx,vy-9,14,10); x.fillRect(vx+15,vy-6,10,7);
    x.fillStyle='rgba(255,196,92,.55)'; x.fillRect(vx+3,vy-6,2,2); x.fillRect(vx+9,vy-6,2,2); x.fillRect(vx+18,vy-4,2,2);
  }
  // distant palms
  for(let i=0;i<7;i++){
    const px=((i*127+40-off*1.15)%640+640)%640-70;
    drawPalm(x,px,gy+24,9+(i%3)*3);
  }
  // foreground silhouette
  x.fillStyle='#060d14';
  for(let px=0;px<480;px++){
    const v=Math.sin((px-off*1.6)*.03)*3+Math.sin((px-off*1.6)*.011)*5;
    x.fillRect(px,Math.round(H-22-v),1,26);
  }
  for(let i=0;i<4;i++){
    const px=((i*171+30-off*1.6)%680+680)%680-80;
    drawPalm(x,px,H-26,13+(i%2)*5);
  }
  }
  // wind streaks
  for(let i=0;i<5;i++){
    const wx=((i*97+t*26)%560)-40, wy=gy+6+i*7;
    x.fillStyle='rgba(255,200,150,.10)'; x.fillRect(Math.round(wx),wy,10,1);
  }
  // birds
  for(let i=0;i<4;i++){
    const bx=((S.t*6+i*137)%560)-40, by=62+i*11+Math.sin(S.t*.9+i)*2;
    x.fillStyle='rgba(26,13,40,.6)';
    x.fillRect(Math.round(bx),Math.round(by),1,1);
    x.fillRect(Math.round(bx)+1,Math.round(by)-1,1,1);
    x.fillRect(Math.round(bx)+2,Math.round(by),1,1);
  }
  // runway near arrival
  if(p>0.84){
    const a=Math.min(1,(p-0.84)/0.08);
    x.globalAlpha=a;
    x.fillStyle='#202b36'; x.fillRect(244,hz+17,236,15);
    x.fillStyle='#2f3e4d'; x.fillRect(244,hz+17,236,1);
    x.fillStyle='#ffe9c7';
    for(let i=0;i<9;i++)x.fillRect(258+i*24,hz+23,12,2);
    for(let i=0;i<10;i++){
      const lx=250+i*23;
      x.fillStyle='rgba(255,196,92,'+(0.45+0.55*Math.abs(Math.sin(t*5+i))).toFixed(2)+')';
      x.fillRect(lx,hz+16,2,2);
    }
    x.globalAlpha=1;
  }
  // departure runway (fades as we climb out)
  if(p<0.12){
    const a=1-p/0.12;
    x.globalAlpha=a*0.9;
    x.fillStyle='#202b36'; x.fillRect(0,hz+16,190,16);
    x.fillStyle='#ffe9c7';
    for(let i=0;i<7;i++)x.fillRect(8+i*25,hz+23,12,2);
    x.globalAlpha=1;
  }
  // contrail
  if(o.plane && p>0.02){
    for(let i=1;i<=16;i++){
      const q=Math.max(0,p-i*0.008), pp=planePos(q);
      const a=(1-i/17)*0.5;
      x.fillStyle=`rgba(255,240,220,${a.toFixed(2)})`;
      const sz=i<5?3:2; x.fillRect(Math.round(pp.x-30),Math.round(pp.y+1+(o.yoff||0)),sz,sz);
    }
  }
  if(o.plane){
    const pp=planePos(p);
    drawPlane(x,pp.x,pp.y+(o.yoff||0),pp.ang,t);
  }
}

/* ============ app ============ */
const ROUTES=[
 {id:'asw',from:'القاهرة',to:'أسوان',code:'CAI-ASW',theme:'desert',realMin:80,
  stops:[{n:'القاهرة',f:0},{n:'المنيا',f:.27},{n:'سوهاج',f:.55},{n:'الأقصر',f:.78},{n:'أسوان',f:1}],
  tag:'صحرا ونيل ونخيل'},
 {id:'ssh',from:'القاهرة',to:'شرم الشيخ',code:'CAI-SSH',theme:'sea',realMin:60,
  stops:[{n:'القاهرة',f:0},{n:'السويس',f:.35},{n:'سانت كاترين',f:.7},{n:'شرم الشيخ',f:1}],
  tag:'بحر وجبال سينا'},
 {id:'alx',from:'الإسكندرية',to:'القاهرة',code:'ALY-CAI',theme:'coast',realMin:45,
  stops:[{n:'الإسكندرية',f:0},{n:'دمنهور',f:.34},{n:'طنطا',f:.66},{n:'القاهرة',f:1}],
  tag:'ساحل وعمارات'}
];

/* ---- per-station landmarks: the famous thing in each place ---- */
const STATION_ART={
  'القاهرة':{lm:'pyramids',tint:'#c96a4a',mon:'أهرامات الجيزة'},
  'المنيا':{lm:'cliffs',tint:'#b07a58',mon:'مقابر بني حسن'},
  'سوهاج':{lm:'temple',tint:'#c98a5a',mon:'معبد أبيدوس'},
  'الأقصر':{lm:'karnak',tint:'#e0a060',mon:'معبد الكرنك'},
  'أسوان':{lm:'abusimbel',tint:'#d98a5a',mon:'معبد أبو سمبل'},
  'السويس':{lm:'canal',tint:'#7fb6d9',mon:'قناة السويس'},
  'شرم الشيخ':{lm:'reef',tint:'#63d2ff',mon:'شعاب البحر الأحمر'},
  'سانت كاترين':{lm:'mount',tint:'#9a8fb0',mon:'جبل موسى'},
  'الإسكندرية':{lm:'lighthouse',tint:'#7fb6d9',mon:'فنار الإسكندرية'},
  'دمنهور':{lm:'palms',tint:'#8fc07a',mon:'النيل والنخيل'},
  'طنطا':{lm:'domes',tint:'#c9a05a',mon:'مسجد السيد البدوي'}
};

function drawStationExtras(x,kind,cx,by,s,hz,t){
  const P=(gx,gy,gw,gh,c)=>{const X0=Math.round(cx+gx*s),X1=Math.round(cx+(gx+gw)*s),Y0=Math.round(by+gy*s),Y1=Math.round(by+(gy+gh)*s);x.fillStyle=c;x.fillRect(X0,Y0,Math.max(1,X1-X0),Math.max(1,Y1-Y0));};
  const palm=(ox,h)=>{ P(ox,-h,3,h,'#2a1d12'); P(ox-7,-h-6,16,5,'#2b7f4a'); P(ox-4,-h-10,10,4,'#35915a'); };
  const water=(w)=>{ P(-w,-2,w*2,2,'#1d4a63'); for(let i=0;i<w/8;i++) P(-w+i*12,-1,5,1,'#2a5a7a'); };
  if(kind==='karnak'||kind==='abusimbel'){
    palm(-92,14); palm(-80,17); palm(84,15); palm(96,12);
  } else if(kind==='cliffs'){
    palm(-96,13); palm(-84,16); palm(88,14); palm(100,12);
  } else if(kind==='pyramids'){
    palm(-98,12); palm(-86,15); palm(-74,11); palm(94,13); palm(106,10);
  } else if(kind==='temple'||kind==='domes'){
    palm(-92,13); palm(90,14);
  } else if(kind==='lighthouse'){
    palm(-92,13); palm(90,14);
  } else if(kind==='palms'){
    water(104);
  } else if(kind==='reef'){
    water(120);
  } else if(kind==='canal'){
    palm(-88,15); palm(86,14);
  }
}

/* Every landmark is drawn in the same frame: 150 wide x 56 tall, base on y=0,
   one unit of ink, one palette, one horizon. */
function drawLandmark(x,kind,cx,by,s){
  const P=(gx,gy,gw,gh,c)=>{const X0=Math.round(cx+gx*s),X1=Math.round(cx+(gx+gw)*s),Y0=Math.round(by+gy*s),Y1=Math.round(by+(gy+gh)*s);x.fillStyle=c;x.fillRect(X0,Y0,Math.max(1,X1-X0),Math.max(1,Y1-Y0));};
  const tri=(w,h,c1,c2,ox)=>{for(let i=0;i<h;i++){const ww=Math.max(2,Math.round(w*(i+1)/h));P(ox-Math.round(ww/2),-h+i,ww,1,c1);P(ox+Math.round(ww*0.20),-h+i,Math.max(1,Math.round(ww*0.30)),1,c2);}};
  const SD={l:'#e3c489',m:'#c9a866',d:'#9a7a44',s:'#6d5228'};
  const SN={l:'#efe0bd',m:'#d6bd8f',d:'#a98c5f',s:'#7a6039'};
  if(kind==='pyramids'){
    P(-75,0,150,2,SD.s);
    tri(62,54,'#dcb35f','#b8903c',30);
    tri(44,38,'#cfa952','#a8813a',-32);
    tri(32,27,'#c9a24c','#9d7833',64);
    P(29,-54,3,3,'#f7e2ab');
    P(6,-6,22,6,SD.d); P(4,-9,9,5,SD.m); P(6,-11,5,3,SD.l);
    P(-70,0,26,2,SD.m);
  } else if(kind==='cliffs'){
    // Beni Hassan: a steep banded cliff with rock-cut tomb porches
    const R={lit:'#e2c68f',mid:'#bd9a5c',sh:'#9a7a44',dk:'#75592d',dk2:'#54401f'};
    P(-75,0,150,3,R.dk2);
    const top=[[-75,3],[-71,14],[-67,30],[-59,43],[-52,40],[-45,47],[-37,44],[-29,51],[-21,48],[-13,53],[-5,50],[3,54],[11,49],[19,52],[27,46],[35,49],[43,42],[51,45],[59,36],[67,32],[71,14],[75,3]];
    for(let i=0;i<top.length-1;i++){ const c=top[i], n=top[i+1];
      for(let gx=c[0];gx<n[0];gx++){ const h=Math.round(c[1]+(n[1]-c[1])*(gx-c[0])/Math.max(1,(n[0]-c[0])));
        P(gx,-h,1,h,R.mid); P(gx,-h,1,2,R.lit);
        if(h>36) P(gx,-h+2,1,1,R.sh);
      } }
    for(let gx=-74;gx<74;gx++){ const d=13+((gx*7)%5); P(gx,-d,1,d,R.sh); }
    // shade the recessed ledges
    [[-52,26,26],[-20,20,22],[12,24,28]].forEach(b=>{ for(let y=0;y<4;y++) P(b[0],-b[1]-y,b[2],1,R.dk); });
    [[-58,30],[-41,26],[-24,32],[-9,24],[7,30],[22,22],[38,28],[53,20]].forEach(c=>{
      for(let y=0;y<c[1];y++){ if((y+c[0])%11<7) P(c[0],-c[1]+y-4,1,1,R.dk); }
    });
    for(let gx=-70;gx<64;gx++){ if((gx%13)<9) P(gx,-24,1,1,R.dk); }
    for(let gx=-64;gx<70;gx++){ if(((gx+5)%17)<11) P(gx,-13,1,1,R.dk); }
    const tomb=(ox,oy,w,h)=>{
      P(ox-2,oy-3,w+4,3,R.lit);
      P(ox-2,oy-1,w+4,1,R.dk);
      P(ox,oy,w,h,'#1b120a');
      P(ox+1,oy-3,Math.max(1,w-2),3,'#1b120a');
      P(ox-2,oy,w+4,1,'#1b120a');
      P(ox-2,oy-3,2,h+3,R.lit); P(ox+w,oy-3,2,h+3,R.sh);
      P(ox+2,oy+1,1,h-1,'#3b2a13'); P(ox+w-3,oy+1,1,h-1,'#3b2a13');
      P(ox-3,oy+h,w+6,2,R.dk);
    };
    tomb(-54,-25,13,12); tomb(-29,-33,12,11); tomb(-4,-37,13,12); tomb(23,-28,11,10);
    for(let i=0;i<15;i++){ const gx=-74+i*10, h=4+((i*5)%5); P(gx,-h,10,h,R.sh); P(gx,-h,10,1,R.mid); }
    P(-75,0,150,2,R.dk2);
  } else if(kind==='temple'){
    // Abydos: the long temple of Seti I — colonnade behind a low wall, one doorway, two flagpoles
    P(-75,0,150,2,SD.s);
    // enclosure wall
    P(-62,-14,124,14,SN.d); P(-62,-14,124,2,SN.m); P(-62,-16,124,2,SN.l);
    // main hall
    P(-34,-44,68,30,SN.m); P(-34,-44,68,3,SN.l); P(-34,-17,68,3,SN.d);
    // cornice
    P(-37,-47,74,3,SN.l); P(-37,-44,74,1,SN.d);
    // colonnade: seven thick columns
    for(let i=0;i<7;i++){ const ox=-31+i*9;
      P(ox,-40,7,23,SN.l); P(ox+5,-40,2,23,SN.d); P(ox,-42,7,2,SN.l); }
    // central doorway with a lintel
    P(-7,-38,14,21,'#17110b'); P(-7,-39,14,2,SN.d); P(-4,-35,8,1,'#f2a93b');
    // steps in front of the door
    P(-10,-9,20,3,SN.d); P(-12,-6,24,3,SN.m); P(-14,-3,28,3,SN.d);
    // two flagpoles with pennants
    P(-46,-58,2,58,SN.d); P(-48,-60,6,3,'#f2a93b'); P(-46,-57,1,4,'#f2a93b'); P(44,-56,2,56,SN.d); P(42,-58,6,3,'#f2a93b'); P(45,-55,1,4,'#f2a93b');
    // sand drifts at the base
    for(let i=0;i<9;i++){ const ox=-70+i*17; P(ox,-3,14,3,SD.d); P(ox+2,-5,10,2,'#b8975a'); }
  } else if(kind==='karnak'){
    P(-75,0,150,2,SD.s);
    const pylon=(ox)=>{ for(let r=0;r<50;r++){ const w=Math.round(24+12*r/49); const x0=ox-Math.round(w/2);
      P(x0,-50+r,w,1,'#cbb083'); P(x0,-50+r,Math.max(1,Math.round(w*0.55)),1,'#e8d3a8'); P(x0+Math.round(w*0.55),-50+r,w-Math.round(w*0.55),1,'#a98c5f'); } };
    pylon(-34); pylon(34);
    P(-34,-52,5,3,'#f2a93b'); P(30,-52,5,3,'#f2a93b');
    P(-12,-40,24,40,'#6b4a2a'); P(-9,-38,18,38,'#17110b'); P(-12,-40,24,2,'#e8d3a8');
    const ob=(ox,h)=>{for(let r=0;r<h;r++){const w=Math.round(4+3*r/h),x0=ox-Math.round(w/2);P(x0,-h+r,w,1,'#f2e3b6');P(x0,-h+r,Math.max(1,Math.round(w*0.5)),1,'#fff6d8');}P(ox-4,-h-3,9,2,'#f2a93b');P(ox-3,-h-1,7,2,'#e0a060');};ob(-58,46);ob(58,42);
    for(let i=0;i<6;i++){ const ox=-30+i*12; P(ox,-13,7,13,'#b98f57'); P(ox,-13,1,13,'#8f6836'); P(ox,-15,7,2,'#e8d3a8'); }
  } else if(kind==='abusimbel'){
    P(-75,0,150,2,SD.s);
    for(let r=0;r<52;r++){ const w=Math.round(84+40*r/51); P(-Math.round(w/2),-52+r,w,1, r<2?'#e0ab63':(r%11===0?'#c08a45':'#b8803f')); }
    P(-58,-46,14,6,'#a87536'); P(44,-46,14,6,'#a87536'); P(-62,-40,8,6,'#a87536'); P(54,-40,8,6,'#a87536');
    P(-42,-52,84,4,'#e0ab63'); P(-42,-48,84,2,'#8f5f28'); P(-40,-44,80,2,'#c99250');
    for(let i=0;i<11;i++){ const w=Math.round(8*Math.sin(Math.PI*(i+0.5)/11)); P(-w,-41+i,w*2,1,'#f2c14e'); }
    P(-2,-36,4,3,'#fff0c0');
    P(-8,-26,16,26,'#1a120b'); P(-5,-24,10,24,'#080604'); P(-8,-27,16,2,'#c99250');
    [-38,-24,10,24].forEach((ox)=>{
      P(ox,-26,14,26,'#a2703a'); P(ox+1,-26,3,26,'#c99250');
      P(ox+1,-34,12,9,'#b8803f'); P(ox+2,-37,10,4,'#c99250');
      P(ox+3,-31,2,2,'#3a2410'); P(ox+9,-31,2,2,'#3a2410');
      P(ox+4,-25,6,25,'#8f5f28'); P(ox+6,-24,2,24,'#6b451c');
      P(ox-1,-18,2,18,'#8f5f28'); P(ox+13,-18,2,18,'#8f5f28');
      P(ox,-2,14,2,'#7d5228');
    });
  } else if(kind==='canal'){
    // Suez Canal: sand banks either side, the channel between them, a container ship sliding through
    for(let gx=-75;gx<75;gx++){ const e=Math.min(1,(gx+75)/18,(75-gx)/18); const hh=Math.max(1,Math.round(6*e)); P(gx,-hh,1,hh,SD.s); }
    for(let gx=-75;gx<75;gx++){ const e=Math.min(1,(gx+75)/16,(75-gx)/16); const hh=Math.max(1,Math.round(12*e)); P(gx,-hh,1,hh,'#1d4a63'); if(hh>5){ P(gx,-hh,1,2,'#2f8fa8'); P(gx,-hh,1,1,'#63d2ff'); } }
    for(let gx=-75;gx<-33;gx++){ const e=Math.min(1,(gx+75)/14); const hh=Math.round(3+6*e); P(gx,-hh,1,hh,SD.m); if(e>.55)P(gx,-hh,1,1,SD.l); }
    for(let gx=33;gx<75;gx++){ const e=Math.min(1,(75-gx)/14); const hh=Math.round(3+6*e); P(gx,-hh,1,hh,SD.m); if(e>.55)P(gx,-hh,1,1,SD.l); }
    for(let i=0;i<5;i++) P(-72+i*16,-13,6,2,SD.d);
    for(let i=0;i<5;i++) P(38+i*8,-13,5,2,SD.d);
    // container ship, side on, in the channel
    P(-30,-18,60,8,'#2a3b4c'); P(-30,-18,60,2,'#3d5568'); P(-30,-11,60,1,'#16222e');
    P(-27,-24,10,6,'#c9541f'); P(-16,-24,10,6,'#2f8fa8'); P(-5,-24,10,6,'#f2a93b');
    P(6,-24,10,6,'#63d2ff'); P(17,-24,9,6,'#8f7cff');
    for(let i=0;i<5;i++) P(-26+i*11,-24,8,1,'#f5efe3');
    P(26,-26,6,8,'#e0d6bd'); P(27,-28,4,3,'#f5efe3'); P(28,-25,2,2,'#16222e');
    P(-32,-20,3,5,'#16222e'); P(29,-16,4,2,'#16222e');
    // channel markers
    P(-36,-20,2,9,'#c9541f'); P(-37,-22,4,2,'#f5efe3');
    P(35,-18,2,8,'#c9541f'); P(34,-20,4,2,'#f5efe3');
  } else if(kind==='reef'){
    // شرم الشيخ: shallow lagoon with a broken surface, reef heads off the sand, a dhow under sail
    const lerp=function(a,b,t){return [Math.round(a[0]+(b[0]-a[0])*t),Math.round(a[1]+(b[1]-a[1])*t),Math.round(a[2]+(b[2]-a[2])*t)];};
    const rgb=function(c){return 'rgb('+c[0]+','+c[1]+','+c[2]+')';};
    const DEEP=[13,53,80], SHAL=[47,168,173];
    for(let gx=-75;gx<75;gx++){
      const e=Math.min(1,(gx+75)/8,(75-gx)/8);
      const wave=Math.round(2.4*Math.sin(gx*0.085)+1.1*Math.sin(gx*0.21+1.1));
      const top=-Math.max(0,Math.round((27+wave)*e));
      const depth=Math.max(1,-top);
      for(let yy=top;yy<0;yy++){
        const t=Math.min(1,Math.max(0,(-yy)/depth));
        P(gx,yy,1,1,rgb(lerp(DEEP,SHAL,t*t)));
      }
    }
    for(let gx=-75;gx<75;gx++){
      const e=Math.min(1,(gx+75)/14,(75-gx)/14);
      const wob=Math.round(1.2*Math.sin(gx*0.21)+0.8*Math.sin(gx*0.07+1.3));
      const hh=Math.max(1,Math.round(7*e)+wob);
      for(let yy=-hh;yy<0;yy++){ P(gx,yy,1,1,yy<-hh+2?'#2a6568':'#31757a'); }
      P(gx,-hh,1,1,'#3a8280');
    }
    const head=function(cx,half,hgt,seed){
      for(let gx=Math.round(cx-half);gx<=Math.round(cx+half);gx++){
        const t=(gx-cx)/half;
        const shape=Math.pow(Math.max(0,1-t*t),0.62);
        const noise=0.74+0.20*Math.sin(gx*0.19+seed)+0.10*Math.sin(gx*0.47+seed*1.7);
        let hh=Math.round(hgt*shape*noise);
        if(hh<=0) continue;
        for(let yy=-hh;yy<0;yy++){
          const d=(-yy)/hh;
          const col=d<0.55?'#24414b':(d<0.82?'#315a5a':'#3f7663');
          P(gx,yy,1,1,col);
        }
        if(hh>4) P(gx,-hh,1,1,'#4f8a6e');
      }
    };
    head(-70,12,14,3.3); head(-46,13,12,0.6); head(-12,8,7,4.1);
    head(46,12,9,1.4); head(70,11,12,5.2);
    const bush=function(ox,foot,hh,c1,c2){
      P(ox-2,foot-2,5,2,c1);
      P(ox-2,foot-4,1,2,c1); P(ox,foot-4,1,3,c2); P(ox+2,foot-4,1,2,c1);
      P(ox-3,foot-2,1,2,c2); P(ox+3,foot-2,1,2,c2);
      if(hh>4){ P(ox,foot-6,1,2,c1); P(ox-1,foot-3,1,1,c2); P(ox+1,foot-3,1,1,c2); }
    };
    bush(-40,-9,4,'#e0736a','#f2a08f');
    bush(-32,-9,5,'#f2a93b','#ffd07a');
    bush(-28,-11,5,'#c96a8f','#e79ab5');
    bush(-20,-6,4,'#e0736a','#f2a08f');
    bush(-6,-6,4,'#f2a93b','#ffd07a');
    bush(2,-6,5,'#e0736a','#f2a08f');
    bush(68,-11,4,'#c96a8f','#e79ab5');
    for(let gx=6;gx<54;gx++){
      const t=(gx-6)/48;
      const endRise=(t<0.125||t>0.875)?1:0; const deckY=-8-endRise;
      const rows=6+Math.round(1*Math.sin(Math.PI*t));
      for(let r=0;r<rows;r++){
        const yy=deckY+r;
        P(gx,yy,1,1,r===0?'#a97a48':(r<rows-2?'#8a5a32':'#5a3619'));
      }
    }
    P(30,-30,2,22,'#c9a866');
    for(let k=0;k<15;k++){ const w=Math.round(14*(k+1)/15); P(32,-7-15+k,w,1,'#f5efe3'); P(32+w-3,-7-15+k,3,1,'#d6c9ae'); }
    P(30,-32,5,2,'#e0736a');
  
} else if(kind==='lighthouse'){
    // فنار الإسكندرية: the Pharos on its stone base, lantern lit, amber beam
    P(-75,0,150,3,SD.s);
    P(-75,-12,150,12,'#1d4a63');
    P(-75,-12,150,2,'#2a6a86');
    for(let i=0;i<24;i++){ const gx=-70+i*6; P(gx,-5+((i*7)%3),4,1,'#2a5a7a'); }
    // stone platform
    P(-30,-18,60,7,SN.d); P(-30,-18,60,2,SN.m); P(-32,-20,64,2,SN.l);
    // tower, tapering in three stages
    P(-13,-44,26,26,SN.l); P(-13,-44,26,2,SN.m); P(7,-44,6,26,SN.d);
    P(-9,-52,18,9,SN.l); P(3,-52,6,9,SN.d); P(-11,-53,22,2,SN.l);
    P(-6,-60,12,8,SN.l); P(2,-60,4,8,SN.d); P(-8,-61,16,2,SN.l);
    // lantern room and amber beam
    P(-4,-66,8,6,'#1b2a3a'); P(-3,-65,6,4,'#ffd07a');
    P(-24,-64,20,2,'#f2a93b'); P(4,-64,20,2,'#f2a93b');
    P(-6,-68,12,2,SN.d);
    // small boats at the waterline
    P(-62,-7,14,3,'#6d4a2a'); P(-56,-10,2,3,'#c9a866');
    P(46,-7,16,3,'#6d4a2a'); P(52,-11,2,4,'#efe6d0');
  } else if(kind==='palms'){
    // دمنهور: Nile bank, date palms and a mud-brick house
    P(-75,0,150,3,SD.s);
    P(-75,-14,150,14,'#1d4a63'); P(-75,-14,150,2,'#2a6a86');
    for(let i=0;i<26;i++){ const gx=-72+i*6; P(gx,-6+((i*5)%3),5,1,'#2a5a7a'); }
    // bank
    P(-75,-18,52,18,SD.m); P(-75,-20,52,2,SD.l);
    P(24,-18,51,18,SD.m); P(24,-20,51,2,SD.l);
    // date palms, tall trunks with crowns
    const date=(ox,h)=>{
      P(ox,-h,3,h,SD.s); P(ox+2,-h,1,h,SD.d);
      for(let a=0;a<5;a++){ const dx=(a-2)*4; P(ox-4+dx,-h-5,4,2,'#2b7f4a'); P(ox-2+dx,-h-8,3,2,'#35915a'); }
      P(ox-1,-h-10,4,3,'#2b7f4a');
    };
    date(-62,30); date(-48,38); date(-34,26); date(34,34); date(50,28); date(64,22);
    // mud-brick house on the far bank
    P(38,-26,18,8,SN.m); P(38,-28,18,2,SN.l); P(44,-31,6,3,SN.d); P(41,-24,4,5,'#3a2a18');
    // felucca
    P(-18,-8,30,4,'#7a4a2a'); P(-4,-40,2,32,'#c9a866');
    for(let i=0;i<28;i++){ const w=Math.round(22*(i+1)/28); P(-3,-40+i,w,1,'#efe6d0'); }
  } else if(kind==='mount'){
    P(-75,0,150,2,'#4b4660');
    const peak=(ox,w,h,cl,cd)=>{ for(let i=0;i<h;i++){ const ww=Math.max(2,Math.round(w*(i+1)/h));
      P(ox-Math.round(ww/2),-h+i,ww,1,cl); P(ox+Math.round(ww*0.18),-h+i,Math.max(1,Math.round(ww*0.34)),1,cd); } };
    peak(-14,62,54,'#6f6889','#4e4963');
    peak(28,44,36,'#665f7f','#48435b');
    peak(-46,30,22,'#5d5772','#423e55');
    P(-44,-38,2,20,'#8d86a8'); P(-42,-20,2,18,'#8d86a8');
    P(-2,-54,3,3,'#efeaf6');
    P(-40,-10,18,10,'#3a3650'); P(-38,-14,14,5,'#4a4560'); P(-33,-18,4,4,'#efeaf6'); P(-31,-12,3,3,'#ffd07a');
  }
}

const LINES=[
 'يلا بينا! الرحلة أحلى مع بعض.',
 'إنت شغال حلو، كمّل كده.',
 'فاضل شوية ونهبط. خلّيك معانا لحد الآخر!',
 'كل دقيقة بتقرّب الطيارة من الأرض.',
 'ركّز في اللي في إيدك وبس، إحنا معاك.',
 'شوف، المحطة جاية في النور هناك.',
 'أحسن رحلة بتبدأ وإنت ماشي، مش مستني.'
];
function nextStopLine(){ const nx=(S.route.stops||[]).find(x=>x.f>S.p); if(!nx) return 'قربنا نوصل.'; const m=Math.max(1,Math.round((nx.f-S.p)*(S.mins||25))); return MINS(m)+' كمان ونعدّي «'+nx.n+'».'; }
function lineText(i){ return LINES[i]; }
const S={route:ROUTES[0],mins:25,running:false,elapsed:0,p:0,landed:false,started:false,
  trips:null,totalMins:null,lineIdx:0,lineAt:0,t:0};
function ls(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v);}catch(e){return d;}}
function lsSet(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}
/* the ride count and lifetime minutes come from the server only (sekka_out: ride_trips / ride_mins).
   The old localStorage counters are removed here so no device can paint a number the server disagrees with. */
try{localStorage.removeItem('skystudy.trips');localStorage.removeItem('skystudy.mins');}catch(e){}
const $=s=>document.querySelector(s);
function toast(msg,ms,protectedHome=false){
  const d=document.createElement('div');d.className='toast';d.textContent=msg;
  const box=$('#toasts');
  for(const old of box.querySelectorAll('[data-welcome]')) old.remove();
  box.appendChild(d);
  if(protectedHome){
    d.dataset.welcome='1';
    d.style.width='max-content'; d.style.maxWidth='calc(100vw - 36px)';
    // Measure the visible home, not the sign-in form. Only use a genuine low gap.
    const place=()=>{
      if(!d.isConnected || !$('#scHome').classList.contains('on')){ finish(); return; }
      const vh=window.visualViewport?.height||innerHeight;
      const h=d.getBoundingClientRect().height+12; // shadow and entry animation
      const blocked=[...document.querySelectorAll('.topbar,.navstrip,#scHome > .hero,#scHome > .panel,footer')]
        .map(el=>el.getBoundingClientRect()).filter(r=>r.height>0&&r.bottom>0&&r.top<vh)
        .sort((a,b)=>b.bottom-a.bottom);
      let end=vh-8;
      for(const r of blocked){
        if(end-Math.max(r.bottom+6,vh*.5)>=h) break;
        end=Math.min(end,r.top-6);
      }
      if(end-h<vh*.5){ finish(); return; }
      box.style.bottom=Math.ceil(innerHeight-end+10)+'px';
    };
    const finish=()=>{ d.remove(); removeEventListener('scroll',place); removeEventListener('resize',place); window.visualViewport?.removeEventListener('resize',place); };
    place();
    if(d.isConnected){
      addEventListener('scroll',place,{passive:true}); addEventListener('resize',place);
      window.visualViewport?.addEventListener('resize',place);
      setTimeout(finish,ms||1500);
    }
    return;
  }
  /* a toast must never cover something tappable: sit it in the tallest band of the screen that no
     control occupies. If the message is too tall for any free band, fall back to just above the
     lowest control. */
  try{
    const vh=window.innerHeight;
    const rects=[];
    document.querySelectorAll('button,.btn,[role=button],input,select,textarea,a[href]').forEach(el=>{
      if(el.offsetParent===null) return;
      const r=el.getBoundingClientRect();
      if(r.height<=0 || r.bottom<=0 || r.top>=vh) return;
      rects.push([Math.max(0,r.top-6), Math.min(vh,r.bottom+6)]);
    });
    rects.sort((a,b)=>a[0]-b[0]);
    const bands=[]; let cur=8;
    for(const seg of rects){ if(seg[0]>cur) bands.push([cur,seg[0]]); if(seg[1]>cur) cur=seg[1]; }
    if(cur<vh-8) bands.push([cur,vh-8]);
    const h=Math.max(28, d.getBoundingClientRect().height || 44);
    /* stay as low on the screen as a free band allows: the lowest band that fits wins */
    bands.sort((a,b)=>b[0]-a[0]);
    let best=bands.find(b=>b[1]-b[0]>=h);
    if(!best){ bands.sort((a,b)=>(b[1]-b[0])-(a[1]-a[0])); best=bands[0]; }
    if(best && best[1]-best[0]>=h){
      const mid=(best[0]+best[1])/2;
      box.style.bottom=Math.round(vh-mid-h/2)+'px';
    }else{
      let lowTop=0;
      document.querySelectorAll('button,.btn,[role=button],input,select,textarea').forEach(el=>{
        if(el.offsetParent===null) return;
        const r=el.getBoundingClientRect();
        if(r.height<=0 || r.top>=vh || r.bottom<=0) return;
        if(r.top>lowTop) lowTop=r.top;
      });
      box.style.bottom = lowTop>0 ? Math.max(8, vh-lowTop+8)+'px' : '8px';
    }
  }catch(e){}
  setTimeout(()=>d.remove(),ms||2600);
}
let OFFLINE=false;
function netPill(on){
  let p=document.getElementById('netPill');
  if(!on){ if(p) p.remove(); return; }
  if(!p){
    p=document.createElement('div'); p.id='netPill';
    p.style.cssText='position:fixed;top:8px;left:50%;transform:translateX(-50%);z-index:99;background:#8a3b32;color:#f5efe3;font:600 12px/1.5 "Baloo Bhaijaan 2",sans-serif;padding:6px 12px;border-radius:999px;border:2px solid #0e1a2b;text-align:center';
    p.textContent='النت قطع — الطيارة ماشية بوقت الرحلة';
    document.body.appendChild(p);
  }
}
window.addEventListener('offline',()=>{
  OFFLINE=true; netPill(true);
  toast('النت قطع — الطيارة ماشية بوقت الرحلة، وهنزامن نفسها أول ما يرجع',5200);
});
window.addEventListener('online',()=>{
  if(!OFFLINE) return;
  OFFLINE=false; netPill(false);
  toast('رجع النت — بنجيب نفس مكان الرحلة',3200);
  Promise.resolve().then(()=>{ try{ rideRefresh(); }catch(e){} try{ loadCrew(); }catch(e){} })
    .then(()=>{ try{ if(RIDE.id&&RIDE.joined) syncToRide(); }catch(e){} })
    .catch(()=>{});
});
function fmt(s){s=Math.max(0,Math.ceil(s));const m=Math.floor(s/60),ss=s%60;
  return String(m).padStart(2,'0')+':'+String(ss).padStart(2,'0');}
function ar(n){return String(n)}
function pl(n,one,two,few){ n=Math.abs(Math.round(Number(n)||0)); if(n===2) return two; if(n>=3&&n<=10) return few; return one; }
function cl(n,one,two,few){ return ar(n)+' '+pl(n,one,two,few); }
function MINS(n){ return cl(n,'دقيقة','دقيقتين','دقايق'); }
function STOPS(n){ return cl(n,'محطة','محطتين','محطات'); }
function RIDES(n){ return cl(n,'رحلة','رحلتين','رحلات'); }
function minsLab(m,trips){ m=Number(m)||0; if(m>0) return ar(m); /* "<1" must be one isolated LTR run, or RTL renders it as "1<" */ return (Number(trips)>0)?'\u2066<1\u2069':'0'; }

/* ---- route cards ---- */
function repaintRouteCards(){
  const list=document.querySelectorAll('#routeList .route');
  for(let i=0;i<list.length;i++){
    const b=list[i], cv=b.querySelector('canvas'); if(!cv) continue;
    const r=ROUTES.filter(function(x){return x.id===b.dataset.id;})[0];
    if(r) paintRouteCard(cv,r,b.classList.contains('sel'));
  }
}
function buildRoutes(){
  const wrap=$('#routeList'); wrap.innerHTML='';
  ROUTES.forEach((r,i)=>{
    const b=document.createElement('button'); b.className='route'+(i===0?' sel':'');
    b.dataset.id=r.id;
    const cv=document.createElement('canvas'); cv.width=160; cv.height=72;
    b.appendChild(cv);
    const meta=document.createElement('div'); meta.className='meta';
    meta.innerHTML='<div class="r1" dir="rtl"><span class="route-place">'+esc(r.from)+'</span><span class="route-destination"><span aria-hidden="true">←</span><span class="sr-only"> إلى </span><span class="route-place">'+esc(r.to)+'</span></span></div><div class="r2">'+esc(r.tag)+'</div><div class="r2"><span class="keep">'+ar(r.stops.length)+' محطات</span></div>';
    b.appendChild(meta);
    
    b.onclick=()=>{S.route=r;[...wrap.children].forEach(c=>c.classList.remove('sel'));b.classList.add('sel');
      paintRouteCard(cv,r,true); buildLens(); toast('اتجاه: '+r.from+' → '+r.to+' · '+routeMins(r)+' دقيقة');};
    wrap.appendChild(b);
    paintRouteCard(cv,r,i===0);
  });
  /* one source of truth: the highlighted card is always the route in S.route */
  try{
    const cur=(typeof S!=='undefined'&&S.route)?S.route.id:ROUTES[0].id;
    [...wrap.children].forEach(function(c){ const on=c.dataset.id===cur; c.classList.toggle('sel',on); const cv=c.querySelector('canvas'); const rr=ROUTES.filter(function(x){return x.id===c.dataset.id;})[0]; if(cv&&rr) paintRouteCard(cv,rr,on); });
    if(typeof buildLens==='function') buildLens();
  }catch(e){}
}
function paintRouteCard(cv,r,sel){
  /* one clean illustrated scene per route: sky, horizon haze, landmark silhouette, plane, contrail */
  const dpr=Math.min(3,Math.max(2,window.devicePixelRatio||2));
  const cw=cv.clientWidth||160;
  const BW=Math.round(cw*dpr), BH=Math.round(cw*(72/160)*dpr);
  if(cv.width!==BW||cv.height!==BH){ cv.width=BW; cv.height=BH; }
  const x=cv.getContext('2d');
  x.setTransform(BW/160,0,0,BW/160,0,0);
  x.imageSmoothingEnabled=true;
  const W=160,H=72, theme=r.theme||'desert';
  const sky = theme==='sea'   ? ['#061424','#0d2a42','#1b5b73','#57a2ae']
            : theme==='coast' ? ['#081226','#16304e','#3b6480','#c99a6a']
                              : ['#0a1424','#1f3352','#6b4a41','#e0a061'];
  const g=x.createLinearGradient(0,0,0,H);
  sky.forEach((c,i)=>g.addColorStop(i/(sky.length-1),c));
  x.fillStyle=g; x.fillRect(0,0,W,H);
  // stars only in the upper sky
  for(const st of STARS){ if(st.y>20) continue; x.fillStyle='rgba(255,246,226,.55)'; x.fillRect(Math.round(st.x*.33),Math.round(st.y*.36),1,1); }
  // sun with a soft halo, sitting on the horizon
  const sunX=theme==='sea'?40:(theme==='coast'?62:58), sunY=46;
  const halo=x.createRadialGradient(sunX,sunY,2,sunX,sunY,22);
  halo.addColorStop(0,'rgba(255,222,160,.55)'); halo.addColorStop(1,'rgba(255,222,160,0)');
  x.fillStyle=halo; x.beginPath(); x.arc(sunX,sunY,22,0,Math.PI*2); x.fill();
  x.fillStyle='rgba(255,232,182,.95)'; x.beginPath(); x.arc(sunX,sunY,5.5,0,Math.PI*2); x.fill();
  // horizon haze so the ground meets the sky instead of cutting it
  const haze=x.createLinearGradient(0,50,0,60);
  haze.addColorStop(0,'rgba(255,214,160,.28)'); haze.addColorStop(1,'rgba(255,214,160,0)');
  x.fillStyle=haze; x.fillRect(0,50,W,10);
  // ground
  if(theme==='sea'){
    x.fillStyle='#0e3247'; x.fillRect(0,56,W,H-56);
    for(let i=0;i<12;i++){ const y=58+((i*3)%12); x.fillStyle='rgba(150,232,238,'+(0.10+((i%3)*0.06))+')'; x.fillRect((i*17)%W,y,9,1); }
  } else if(theme==='coast'){
    x.fillStyle='#0d2438'; x.fillRect(0,57,W,H-57);
    x.fillStyle='#123049'; x.fillRect(0,57,W,3);
    x.fillStyle='#0a1a2a'; x.fillRect(0,64,W,H-64);
  } else {
    x.fillStyle='#c08a52'; x.fillRect(0,57,W,H-57);
    x.fillStyle='#a06d3c'; x.beginPath(); x.moveTo(0,62); x.quadraticCurveTo(52,57,96,61); x.quadraticCurveTo(130,64,160,60); x.lineTo(160,H); x.lineTo(0,H); x.closePath(); x.fill();
    x.fillStyle='#8a5a2c'; x.beginPath(); x.moveTo(0,67); x.quadraticCurveTo(60,63,110,66); x.quadraticCurveTo(140,68,160,65); x.lineTo(160,H); x.lineTo(0,H); x.closePath(); x.fill();
  }
  // landmark silhouette: recognisable, two tone, sitting on the ground line
  const lm = theme==='sea' ? 'reef' : (theme==='coast' ? 'coast' : 'pyramids');
  drawSceneLandmark(x, lm, 104, 57, 1);
  if(theme==='coast'){ /* the corniche looks out on the sea: water sits in front */
    x.fillStyle='#0b2b3d'; x.fillRect(0,63,W,H-63);
    x.fillStyle='#0f3a4f'; x.fillRect(0,63,W,1);
    for(let i=0;i<9;i++){ const y=66+((i*3)%6); x.fillStyle='rgba(150,232,238,'+(0.08+((i%3)*0.05))+')'; x.fillRect((i*19)%W,y,8,1); }
  }
  // plane flies right, so the contrail trails behind it to the left and fades out
  drawScenePlane(x, 84, 15, 0.82);
  const arc=x.createLinearGradient(16,29,84,17);
  arc.addColorStop(0,'rgba(255,236,206,0)');
  arc.addColorStop(.55, sel?'rgba(255,214,150,.35)':'rgba(255,236,206,.22)');
  arc.addColorStop(1, sel?'rgba(255,208,140,.8)':'rgba(255,236,206,.5)');
  x.strokeStyle=arc; x.lineWidth=1.3; x.setLineDash([4,4]);
  x.beginPath(); x.moveTo(18,25); x.quadraticCurveTo(54,22,82,17.5); x.stroke(); x.setLineDash([]);
  // vignette keeps the card from looking flat
  const vg=x.createRadialGradient(W*0.5,H*0.45,H*0.25,W*0.5,H*0.5,H*0.95);
  vg.addColorStop(0,'rgba(0,0,0,0)'); vg.addColorStop(1,'rgba(2,6,12,.45)');
  x.fillStyle=vg; x.fillRect(0,0,W,H);
  if(sel){ x.strokeStyle='rgba(255,196,92,.95)'; x.lineWidth=2; x.strokeRect(1,1,W-2,H-2); }
}
function drawScenePlane(x,cx,cy,k){
  x.save(); x.translate(cx,cy); x.scale(k,k);
  x.fillStyle='#eef3f7';
  // fuselage
  x.beginPath(); x.moveTo(0,0); x.quadraticCurveTo(10,-3.2,26,-1.6); x.quadraticCurveTo(30,-1.2,30,0.4); x.quadraticCurveTo(30,2.2,24,2.6); x.lineTo(6,2.6); x.quadraticCurveTo(1,2.4,0,0); x.closePath(); x.fill();
  // swept wing
  x.fillStyle='#d9e4ee';
  x.beginPath(); x.moveTo(12,1.2); x.lineTo(20,-7.5); x.lineTo(23.5,-7.5); x.lineTo(18,1.6); x.closePath(); x.fill();
  x.beginPath(); x.moveTo(12,2.4); x.lineTo(17,9); x.lineTo(20.5,9); x.lineTo(16.5,2.6); x.closePath(); x.fill();
  // tail
  x.fillStyle='#c9d6e2';
  x.beginPath(); x.moveTo(1.5,0); x.lineTo(3.2,-5.4); x.lineTo(6,-5.4); x.lineTo(5,0.6); x.closePath(); x.fill();
  // windows and a warm nose light
  x.fillStyle='rgba(90,120,150,.75)';
  for(let i=0;i<5;i++) x.fillRect(9+i*3.4,0.2,1.6,1.1);
  x.fillStyle='rgba(255,214,150,.95)'; x.fillRect(28.4,-0.6,1.6,1.4);
  x.restore();
}
function drawSceneLandmark(x,kind,cx,base,k){
  x.save(); x.translate(cx,base); x.scale(k,k);
  if(kind==='pyramids'){
    const pyr=(px,pw,ph,lit,shade)=>{
      x.fillStyle=lit; x.beginPath(); x.moveTo(px,0); x.lineTo(px+pw*0.5,-ph); x.lineTo(px+pw,0); x.closePath(); x.fill();
      x.fillStyle=shade; x.beginPath(); x.moveTo(px+pw*0.5,-ph); x.lineTo(px+pw,0); x.lineTo(px+pw*0.62,0); x.closePath(); x.fill();
    };
    pyr(-30,26,17,'#e8b877','#a97a44');
    pyr(6,20,13,'#dcaa6b','#9d7140');
    pyr(-6,14,9,'#c99a60','#8c6338');
  } else if(kind==='reef'){
    /* شرم الشيخ: coral heads sitting on the sand and a dhow under its lateen sail */
    const coral=(px,w,h,col)=>{ x.fillStyle=col; x.beginPath(); x.moveTo(px-w/2,0); x.quadraticCurveTo(px-w/2,-h,px,-h); x.quadraticCurveTo(px+w/2,-h,px+w/2,0); x.closePath(); x.fill(); };
    coral(-19,17,11,'#2f8f7a'); coral(-3,13,7,'#3fa98f'); coral(9,10,5,'#2f8f7a');
    x.fillStyle='#0f3a4f'; x.fillRect(-26,-1,52,1);
    x.fillStyle='#c9a866'; x.beginPath(); x.moveTo(18,0); x.lineTo(34,0); x.lineTo(32,-3); x.lineTo(20,-3); x.closePath(); x.fill();
    x.fillStyle='#f5efe3'; x.beginPath(); x.moveTo(27,-3); x.lineTo(27,-19); x.lineTo(35,-6); x.closePath(); x.fill();
    x.fillStyle='#c9a866'; x.fillRect(26,-19,1.4,16);
  } else if(kind==='sea'){
    // lighthouse with a beam
    x.fillStyle='#dfe7ee'; x.beginPath(); x.moveTo(-6,0); x.lineTo(-3.4,-26); x.lineTo(3.4,-26); x.lineTo(6,0); x.closePath(); x.fill();
    x.fillStyle='#b9c6d2'; x.fillRect(-4.4,-18,8.8,2); x.fillRect(-4.9,-11,9.8,2); x.fillRect(-5.4,-5,10.8,2);
    x.fillStyle='#f4d9a0'; x.fillRect(-3.2,-30,6.4,4);
    x.fillStyle='#c8d4df'; x.beginPath(); x.moveTo(-4.6,-30); x.lineTo(0,-35); x.lineTo(4.6,-30); x.closePath(); x.fill();
    const bg=x.createLinearGradient(0,-29,22,-29);
    bg.addColorStop(0,'rgba(255,240,200,.6)'); bg.addColorStop(1,'rgba(255,240,200,0)');
    x.fillStyle=bg; x.beginPath(); x.moveTo(0,-29); x.lineTo(22,-25.5); x.lineTo(22,-32.5); x.closePath(); x.fill();
  } else {
    // corniche: two towers and a palm
    x.fillStyle='#123049'; x.fillRect(-26,-18,12,18);
    x.fillStyle='#0d2438'; x.fillRect(-12,-26,10,26);
    x.fillStyle='#e9c98a'; for(let i=0;i<4;i++){ x.fillRect(-24,-15+i*4,2,1.6); x.fillRect(-10,-23+i*5,2,1.6); }
    x.strokeStyle='#245a63'; x.lineWidth=1.6; x.beginPath(); x.moveTo(11,0); x.quadraticCurveTo(13,-8,16,-12); x.stroke();
    x.fillStyle='#1d5a55';
    const fx=16, fy=-12;
    for(let i=0;i<5;i++){
      const a=(-160+i*32)*Math.PI/180, len=8.6;
      const ex=fx+Math.cos(a)*len, ey=fy+Math.sin(a)*len*0.5;
      x.beginPath(); x.moveTo(fx,fy);
      x.quadraticCurveTo(fx+Math.cos(a)*len*0.6, fy+Math.sin(a)*len*0.5*0.6-2.2, ex, ey);
      x.quadraticCurveTo(fx+Math.cos(a)*len*0.55, fy+Math.sin(a)*len*0.5*0.55+1.5, fx, fy);
      x.closePath(); x.fill();
    }
  }
  x.restore();
}
/* ---- lengths ---- */
function buildLens(){
  const wrap=$('#lenRow'); wrap.innerHTML='';
  S.mins=routeMins(S.route);
  const box=document.createElement('div'); box.className='lenbox';
  box.innerHTML='<b><span class="num">'+ar(S.mins)+'</span> دقيقة</b><span>وقت الطيران الحقيقي · '+
    S.route.from+' → '+S.route.to+' ('+ar(S.route.realMin)+' دقيقة طيران)</span>'+
    '<em>الراحة عند المحطات بس · 10 دقايق على الأكثر للمحطة</em>';
  wrap.appendChild(box);
}
function routeMins(r){ return Math.round(((r&&r.realMin)||60)); }
/* ---- crew + path ---- */
function updateFriendsHint(){
  const c0=$('#joinableChk'); if(c0 && !c0.__wired){ c0.__wired=1; c0.addEventListener('change',updateFriendsHint); }
  const h=$('#friendsHint'); if(!h) return;
  const chk=$('#joinableChk');
  const open=chk?!!chk.checked:true;
  const host=(RIDE&&RIDE.id)?((RIDE.by&&AUTH.user&&RIDE.by===AUTH.user.username)?'إنت المضيف':('المضيف '+RIDE.by)):'إنت المضيف';
  h.textContent=(open?'مفتوحة لصحابك':'مقفولة عن صحابك')+' · '+host;
}
function seatAvatar(m){
  const me=(AUTH.user&&AUTH.user.username)||'';
  if(m && m.username===me && AUTH.user && AUTH.user.avatar) return AUTH.user.avatar;
  return (m&&m.avatar)||'pilot';
}
function buildCrew(){
  const c=$('#crew'); c.innerHTML='';
  if(RIDE.id && RIDE.members.length){
    const me=(AUTH.user&&AUTH.user.username)||'';
    RIDE.members.slice(0,10).forEach(m=>{
      const d=document.createElement('div'); d.className='seat crewseat'+(m.username===me?' me':'');
      d.title=(m.name||m.username)+' · راكب في الرحلة';
      const cv=document.createElement('canvas'); cv.width=24; cv.height=24;
      drawAvatar(cv, seatAvatar(m), 24); d.appendChild(cv);
      const nm=document.createElement('span'); nm.className='seatnm'; nm.textContent=m.username; d.appendChild(nm);
      c.appendChild(d);
    });
    for(let i=RIDE.members.length;i<10;i++){
      const d=document.createElement('div'); d.className='seat lock'; d.title='مكان فاضي في الرحلة';
      const cv=document.createElement('canvas'); cv.width=24; cv.height=24;
      const x=cv.getContext('2d'); x.fillStyle='#294664'; x.fillRect(6,6,12,12);
      drawText(x,'+',9,7,1,'#7994af'); d.appendChild(cv); c.appendChild(d);
    }
    const ft=$('#friendsTxt'); if(ft) ft.textContent=ar(RIDE.members.length)+' من 10 في الرحلة';
    return;
  }
  const crew=(CREW&&CREW.crew)?CREW.crew.members:null;
  if(crew&&crew.length){
    crew.slice(0,10).forEach(m=>{
      const d=document.createElement('div'); d.className='seat crewseat'; d.title=m.name+' @'+m.username;
      const cv=document.createElement('canvas'); cv.width=24; cv.height=24;
      drawAvatar(cv, seatAvatar(m), 24); d.appendChild(cv);
      const nm=document.createElement('span'); nm.className='seatnm'; nm.textContent=m.username; d.appendChild(nm);
      if(m.username===(AUTH.user&&AUTH.user.username)) d.classList.add('me');
      c.appendChild(d);
    });
    if(crew.length<10){
      const d=document.createElement('div'); d.className='seat lock'; d.title='مكان فاضي في الشلة';
      const cv=document.createElement('canvas'); cv.width=24; cv.height=24;
      const x=cv.getContext('2d'); x.fillStyle='#294664'; x.fillRect(6,6,12,12);
      drawText(x,'+',9,7,1,'#7994af'); d.appendChild(cv); c.appendChild(d);
    }
    const ft=$('#friendsTxt'); if(ft) ft.textContent=crew.length+' من 10';
    return;
  }
  FRIENDS.forEach((f,i)=>{
    const d=document.createElement('div'); d.className='seat'; d.title='صاحب في الرحلة';
    const cv=document.createElement('canvas'); cv.width=24;cv.height=24;
    cv.getContext('2d').drawImage(f,0,0); d.appendChild(cv); c.appendChild(d);
  });
  const d=document.createElement('div'); d.className='seat lock'; d.title='مكان للصحاب — قريباً';
  const cv=document.createElement('canvas'); cv.width=24;cv.height=24;
  const x=cv.getContext('2d'); x.fillStyle='#294664'; x.fillRect(6,6,12,12);
  drawText(x,'?',9,8,1,'#7994af'); d.appendChild(cv); c.appendChild(d);
}
function buildPath(){
  const p=$('#path'); p.innerHTML='';
  const rail=document.createElement('div'); rail.className='rail'; p.appendChild(rail);
  const fill=document.createElement('div'); fill.className='railfill'; fill.id='railfill';
  fill.style.width='0%'; p.appendChild(fill);
  S.route.stops.forEach((s,i)=>{
    const d=document.createElement('div'); d.className='stop'; d.dataset.i=i;
    d.style.left=(s.f*100)+'%';
    const n=document.createElement('div'); n.className='node'; d.appendChild(n);
    const nm=document.createElement('div'); nm.className='nm'; nm.textContent=s.n; d.appendChild(nm);
    p.appendChild(d);
  });
  const mk2=document.createElement('canvas'); mk2.className='planemk'; mk2.id='planemk';
  mk2.width=68;mk2.height=36;
  const mx=mk2.getContext('2d'); mx.imageSmoothingEnabled=false; mx.drawImage(PLANE_MARK,0,0);
  p.appendChild(mk2);
}

/* ============ cabin view ============ */
const cabinCv=document.getElementById('cabin'), cbx=cabinCv.getContext('2d');
cbx.imageSmoothingEnabled=false;
function rrect(x,px,py,w,h,r,col){
  x.fillStyle=col;
  for(let i=0;i<h;i++){const k=Math.min(i,h-1-i,r),ins=r-k;x.fillRect(px+ins,py+i,w-ins*2,1);}
}
const CAB={
  ceilD:'#0e1a2b', ceil:'#16263d', ceilL:'#1e3350',
  bin:'#22405a', binHi:'#2f5876', binLo:'#16263d', binTop:'#28496a',
  wallD:'#122032', wall:'#1b2e45', wallHi:'#243c57', wallLit:'#31546f',
  trim:'#0e1a2b', trimHi:'#2f5876',
  seatD:'#0f1d2e', seat:'#1e3350', seatM:'#28456a', seatL:'#35597f', seatHi:'#4a7ba6',
  carpet:'#0c1725', carpetHi:'#16263d', runner:'#3a2a12', runnerHi:'#6b4a1c', runnerLo:'#241a0c',
  gold:'#f2a93b', cream:'#f5efe3'
};
const SKINS=['#f0b98a','#c98b5e','#e8a878'];
const HAIRS=['#2c1a33','#5b2b1f','#1b2440'];
const SHIRTS=['#4fb6e8','#48d6ab','#e07fa8'];
const SHIRTD=['#2f7fa8','#2a9c7c','#a8527a'];
const PANTS=['#2b3550','#3a2b45','#2f3a44'];
/* seated passenger: 26 wide, head at (px,py), sits down to py+56 */
function cabinPerson(x,px,py,i,reading){
  const sk=SKINS[i], hr=HAIRS[i], sh=SHIRTS[i], shd=SHIRTD[i], pt=PANTS[i];
  x.fillStyle='rgba(0,0,0,.22)'; x.fillRect(px+4,py+30,18,26);          // body shadow on seat
  // thighs
  x.fillStyle=pt; x.fillRect(px+3,py+34,20,14);
  x.fillStyle='rgba(255,255,255,.06)'; x.fillRect(px+3,py+34,20,1);
  x.fillStyle='rgba(0,0,0,.28)'; x.fillRect(px+3,py+45,20,3);
  // torso
  x.fillStyle=sh;  x.fillRect(px+4,py+15,18,20);
  x.fillStyle=shd; x.fillRect(px+19,py+15,3,20); x.fillRect(px+4,py+32,18,3);
  x.fillStyle='rgba(255,255,255,.16)'; x.fillRect(px+4,py+15,18,1);
  x.fillStyle='rgba(0,0,0,.12)'; x.fillRect(px+12,py+17,1,15);
  // arms
  x.fillStyle=shd; x.fillRect(px+1,py+17,3,17); x.fillRect(px+22,py+17,3,17);
  x.fillStyle=sk;  x.fillRect(px+1,py+32,3,4); x.fillRect(px+22,py+32,3,4);
  // neck
  x.fillStyle=sk; x.fillRect(px+10,py+11,6,5);
  x.fillStyle='rgba(0,0,0,.20)'; x.fillRect(px+10,py+13,6,3);
  // head
  x.fillStyle=sk;   x.fillRect(px+7,py+1,12,12);
  x.fillStyle='rgba(255,255,255,.10)'; x.fillRect(px+7,py+1,12,2);
  x.fillStyle='rgba(0,0,0,.14)'; x.fillRect(px+17,py+3,2,10);
  x.fillStyle=sk; x.fillRect(px+6,py+5,1,4); x.fillRect(px+19,py+5,1,4);
  // hair
  x.fillStyle=hr; x.fillRect(px+7,py,12,3); x.fillRect(px+6,py+1,1,6); x.fillRect(px+19,py+1,1,6);
  if(i===1){x.fillRect(px+8,py-1,10,2);x.fillRect(px+6,py,2,3);x.fillRect(px+18,py,2,3);}
  if(i===2){x.fillRect(px+6,py,14,2);x.fillRect(px+5,py+2,2,3);}
  // face
  x.fillStyle='#1a242e'; x.fillRect(px+10,py+6,2,2); x.fillRect(px+15,py+6,2,2);
  x.fillStyle='rgba(255,255,255,.8)'; x.fillRect(px+10,py+6,1,1); x.fillRect(px+15,py+6,1,1);
  x.fillStyle='rgba(0,0,0,.25)'; x.fillRect(px+11,py+4,1,1); x.fillRect(px+16,py+4,1,1);
  x.fillStyle='#8d5a3c'; x.fillRect(px+12,py+9,3,1);
  x.fillStyle='rgba(255,120,120,.18)'; x.fillRect(px+8,py+7,2,2); x.fillRect(px+17,py+7,2,2);
  /* --- fine grid: brows, nose, lip line, hair sheen, collar, folds --- */
  x.fillStyle='rgba(0,0,0,.34)'; x.fillRect(px+10,py+3.5,2,0.5); x.fillRect(px+15,py+3.5,2,0.5);
  x.fillStyle='rgba(255,255,255,.55)'; x.fillRect(px+11,py+6.5,0.5,0.5); x.fillRect(px+16,py+6.5,0.5,0.5);
  x.fillStyle='rgba(0,0,0,.15)'; x.fillRect(px+13,py+7.5,0.5,1.5);
  x.fillStyle='rgba(0,0,0,.28)'; x.fillRect(px+12,py+9.5,3,0.5);
  x.fillStyle='rgba(255,255,255,.12)'; x.fillRect(px+7,py+2,12,0.5);
  x.fillStyle='rgba(0,0,0,.20)'; x.fillRect(px+8,py+15,10,0.5);
  x.fillStyle='rgba(255,255,255,.16)'; x.fillRect(px+9,py+16,0.5,4);
  x.fillStyle='rgba(0,0,0,.14)'; x.fillRect(px+4,py+24,18,0.5);
  x.fillStyle='rgba(255,255,255,.12)'; x.fillRect(px+1.5,py+18,0.5,10);
  if(reading){
    x.fillStyle=CAB.cream; x.fillRect(px+2,py+36,22,8);
    x.fillStyle='#e6cba4'; x.fillRect(px+2,py+42,22,2);
    x.fillStyle='#c9541f'; x.fillRect(px+12,py+36,2,8);
    x.fillStyle='rgba(120,90,50,.4)'; x.fillRect(px+4,py+38,6,1); x.fillRect(px+16,py+38,6,1);
    x.fillStyle=sk; x.fillRect(px+1,py+34,2,4); x.fillRect(px+23,py+34,2,4);
  }
}
/* one seat, 78 wide, y 136..226 */
function cabinSeat(x,sx){
  x.fillStyle='rgba(0,0,0,.45)'; x.fillRect(sx-3,217,84,11);           // contact shadow
  x.fillStyle='#081018'; x.fillRect(sx+15,208,5,14); x.fillRect(sx+58,208,5,14);
  rrect(x,sx+1,150,76,68,7,CAB.seatD);                                  // shell
  for(let i=0;i<62;i++){                                                // tapered back cushion
    const ins=i<12?Math.round((12-i)*0.45):0;
    x.fillStyle=CAB.seat; x.fillRect(sx+6+ins,158+i,66-ins*2,1);
  }
  x.fillStyle=CAB.seatM; x.fillRect(sx+5,158,4,50); x.fillRect(sx+69,158,4,50);   // wings
  x.fillStyle=CAB.seatHi; x.fillRect(sx+5,158,1,50);
  const sg=x.createLinearGradient(0,156,0,212);                          // light from windows
  sg.addColorStop(0,'rgba(255,200,150,.20)');sg.addColorStop(.4,'rgba(255,190,140,.06)');
  sg.addColorStop(1,'rgba(0,0,0,.32)');
  x.fillStyle=sg; x.fillRect(sx+5,156,68,56);
  x.fillStyle='rgba(0,0,0,.18)'; x.fillRect(sx+27,164,1,46); x.fillRect(sx+50,164,1,46);
  rrect(x,sx+7,135,64,20,5,CAB.seatL);                                  // headrest
  x.fillStyle=CAB.seatHi; x.fillRect(sx+9,136,60,1);
  x.fillStyle='rgba(255,214,170,.30)'; x.fillRect(sx+11,137,56,1);
  x.fillStyle='rgba(0,0,0,.34)'; x.fillRect(sx+8,152,62,4);             // headrest gap
  x.fillStyle='rgba(0,0,0,.16)'; x.fillRect(sx+9,176,60,1);             // tray line
  rrect(x,sx+1,184,11,11,3,CAB.seatD); rrect(x,sx+65,184,13,11,3,CAB.seatD);  // armrests
  x.fillStyle=CAB.seatM; x.fillRect(sx+3,184,8,2); x.fillRect(sx+67,184,9,2);
  x.fillStyle='#081018'; x.fillRect(sx+69,190,7,2);
  rrect(x,sx+4,203,70,13,4,CAB.seatM);                                  // seat pan
  x.fillStyle=CAB.seatL; x.fillRect(sx+6,203,66,2);
  x.fillStyle='rgba(0,0,0,.32)'; x.fillRect(sx+4,212,70,4);
  x.fillStyle=CAB.seatD; x.fillRect(sx+16,207,22,4);                    // life-vest pouch
  x.fillStyle='rgba(255,255,255,.10)'; x.fillRect(sx+16,207,22,1);
  /* --- fine grid: piping, stitching, seams, edge light --- */
  x.fillStyle='rgba(255,255,255,.15)'; x.fillRect(sx+6.5,159,0.5,47);
  x.fillStyle='rgba(255,255,255,.10)'; x.fillRect(sx+70.5,159,0.5,47);
  x.fillStyle='rgba(0,0,0,.20)'; x.fillRect(sx+8,160.5,60,0.5);
  for(let sy=167;sy<206;sy+=6.5){x.fillStyle='rgba(0,0,0,.13)'; x.fillRect(sx+9,sy,60,0.5);}
  x.fillStyle='rgba(255,255,255,.20)'; x.fillRect(sx+8.5,135.5,61,0.5);
  x.fillStyle='rgba(0,0,0,.26)'; x.fillRect(sx+8,148.5,62,0.5);
  x.fillStyle='rgba(255,255,255,.12)'; x.fillRect(sx+2.5,152,0.5,64);
  x.fillStyle='rgba(0,0,0,.26)'; x.fillRect(sx+75.5,152,0.5,64);
  x.fillStyle='rgba(255,255,255,.16)'; x.fillRect(sx+4.5,184.5,7,0.5);
  x.fillStyle='rgba(255,255,255,.16)'; x.fillRect(sx+66.5,184.5,10,0.5);
  x.fillStyle='rgba(0,0,0,.22)'; x.fillRect(sx+5,215.5,68,0.5);
  x.fillStyle='rgba(255,255,255,.10)'; x.fillRect(sx+6.5,203.5,64,0.5);
}
/* window: frame + sunset sky + rim light */
function cabinWindow(x,wx,wy,ww,wh,p,t,idx){
  rrect(x,wx-6,wy-6,ww+12,wh+12,8,'#112030');
  rrect(x,wx-4,wy-4,ww+8,wh+8,7,CAB.trimHi);
  rrect(x,wx-2,wy-2,ww+4,wh+4,6,'#112030');
  const g=x.createLinearGradient(0,wy,0,wy+wh);
  g.addColorStop(0,'#143251');g.addColorStop(.42,'#346290');
  g.addColorStop(.74,'#e8754a');g.addColorStop(1,'#ffcf8a');
  x.fillStyle=g;x.fillRect(wx,wy,ww,wh);
  // one ground line per window: sky above it, ground below it, nothing floating in between
  const hy=wy+Math.round(wh*0.66);
  // sun
  const sunY=hy-Math.round(wh*0.18);
  x.fillStyle='#ffe9a8';x.fillRect(wx+ww*0.60,sunY-1,11,7);
  x.fillStyle='#fff6cf';x.fillRect(wx+ww*0.60+2,sunY,7,5);
  // clouds
  const off=(p*260)%160;
  for(let i=0;i<3;i++){
    const cx2=wx-20+((i*46+off)%(ww+40)), cy=wy+8+i*9;
    x.fillStyle='rgba(255,196,150,.45)';
    x.fillRect(cx2,cy,12,3);x.fillRect(cx2+3,cy-2,7,2);x.fillRect(cx2+8,cy+3,6,1);
  }
  // distant horizon
  x.fillStyle='rgba(90,40,80,.35)';x.fillRect(wx,hy,ww,wy+wh-hy);
  // the place you are over right now, same art as the outside view
  try{
    const st=S.route&&S.route.stops;
    if(st&&st.length){
      const ns=st.length; let kk=ns-2; for(let i=0;i<ns-1;i++){ if(p<st[i+1].f){ kk=i; break; } }
      const f0=st[kk].f,f1=st[kk+1].f,q=Math.min(1,Math.max(0,(p-f0)/((f1-f0)||1)));
      const si=q<0.5?kk:kk+1, prog=q<0.5?1-2*q:2*q-1;
      const a=STATION_ART[st[si].n];
      if(a){
        x.save(); x.beginPath(); x.rect(wx,wy,ww,wh); x.clip();
        x.globalAlpha=0.18; x.fillStyle=a.tint; x.fillRect(wx,wy,ww,wh); x.globalAlpha=1;
        x.fillStyle='rgba(90,40,80,.30)'; x.fillRect(wx,hy,ww,wy+wh-hy);
        /* each window shows its own slice of the same landscape, so four windows read as one view passing by instead of the same stamp repeated */
        const k=typeof idx==='number'?idx:0;
        const wcx=wx+ww*0.5+(k-1.5)*ww*0.42, wby=hy, ws=(ww*1.05)/150;
        drawStationExtras(x,a.lm,wcx,wby,ws,wy+wh-10,t);
        drawLandmark(x,a.lm,wcx,wby,ws);
        x.restore();
      }
    }
  }catch(e){}
  // glass highlight
  x.fillStyle='rgba(255,255,255,.10)';x.fillRect(wx+2,wy+2,ww-4,2);
  x.fillStyle='rgba(255,255,255,.06)';x.fillRect(wx+2,wy+4,6,wh-8);
  // shade
  x.fillStyle='#1b3045';x.fillRect(wx-4,wy-9,ww+8,4);
  x.fillStyle='#294664';x.fillRect(wx-4,wy-9,ww+8,1);
  /* --- fine grid: frame bevel, shade ridges, glass reflection --- */
  x.fillStyle='rgba(255,255,255,.18)';x.fillRect(wx-3.5,wy-5.5,ww+7,0.5);
  x.fillStyle='rgba(0,0,0,.38)';x.fillRect(wx-3.5,wy+wh+4.5,ww+7,0.5);
  x.fillStyle='#0c1826';x.fillRect(wx-4.5,wy-3,0.5,wh+6);
  x.fillStyle='rgba(255,255,255,.12)';x.fillRect(wx-4.5,wy-3,0.5,2);
  x.fillStyle='rgba(255,255,255,.13)';x.fillRect(wx+ww*0.17,wy+1.5,0.5,wh-4);
  x.fillStyle='rgba(255,255,255,.06)';x.fillRect(wx+ww*0.17+1.5,wy+2.5,0.5,wh-7);
  x.fillStyle='rgba(255,233,168,.20)';x.fillRect(wx+ww*0.60-3,sunY-3.5,17,0.5);
  x.fillStyle='rgba(255,246,207,.14)';x.fillRect(wx+ww*0.60-1,sunY+7,13,0.5);
  x.fillStyle='rgba(60,26,54,.30)';x.fillRect(wx,wy+wh-8.5,ww,0.5);
  for(let sr=0;sr<3;sr++){x.fillStyle='rgba(0,0,0,.22)';x.fillRect(wx-4,wy-9+1+sr*0.5,ww+8,0.5);}
}
function renderCabin(x,o){
  const t=o.t,p=o.p,bob=Math.round(Math.sin(t*1.1)*1.2);
  x.save();x.translate(0,bob);
  x.fillStyle=CAB.ceilD;x.fillRect(0,0,480,280);
  // ---- ceiling shell (curved) ----
  x.fillStyle=CAB.ceil;x.beginPath();x.moveTo(0,0);x.lineTo(480,0);x.lineTo(480,30);
  x.quadraticCurveTo(240,16,0,30);x.closePath();x.fill();
  const cg=x.createLinearGradient(0,0,0,32);
  cg.addColorStop(0,'#081018');cg.addColorStop(.55,'#162636');cg.addColorStop(1,'#294664');
  x.fillStyle=cg;x.fillRect(0,0,480,32);
  x.fillStyle='rgba(255,196,92,.10)';x.fillRect(0,7,480,3);
  x.fillStyle='rgba(255,225,180,.22)';x.fillRect(0,8,480,1);
  for(let cx=24;cx<480;cx+=48){x.fillStyle='rgba(0,0,0,.10)';x.fillRect(cx,3,2,13);}
  // ---- overhead bins, slight perspective ----
  for(let i=0;i<5;i++){
    const bx=2+i*96, edge=(i===0||i===4), top=13+Math.round(i*0.8)+(edge?3:0), hh=41-Math.round(i*1.4)-(edge?4:0);
    rrect(x,bx,top,94,hh,4,CAB.bin);
    x.fillStyle=CAB.binTop;x.fillRect(bx+3,top,88,3);
    x.fillStyle=CAB.binHi;x.fillRect(bx+3,top+3,88,2);
    const bg=x.createLinearGradient(0,top+5,0,top+hh);
    bg.addColorStop(0,'rgba(255,255,255,.05)');bg.addColorStop(1,'rgba(0,0,0,.28)');
    x.fillStyle=bg;x.fillRect(bx+3,top+5,88,hh-9);
    x.fillStyle=CAB.binLo;x.fillRect(bx+3,top+hh-4,88,2);
    x.fillStyle='#7191b1';x.fillRect(bx+3,top+hh-2,88,1);
    x.fillStyle='#7191b1';x.fillRect(bx+40,top+hh-12,14,4);
    x.fillStyle='rgba(255,255,255,.35)';x.fillRect(bx+40,top+hh-12,14,1);x.fillStyle='#0d1824';x.fillRect(bx+40,top+hh-8,14,1);
    x.fillStyle='rgba(0,0,0,.34)';x.fillRect(bx,top+hh,94,3);
    x.fillStyle='rgba(0,0,0,.20)';x.fillRect(bx+94,top,2,hh);
  }
  // ---- wall ----
  const wg=x.createLinearGradient(0,52,0,212);
  wg.addColorStop(0,CAB.wallHi);wg.addColorStop(.45,CAB.wall);wg.addColorStop(1,CAB.wallD);
  x.fillStyle=wg;x.fillRect(0,52,480,160);
  x.fillStyle=CAB.trim;x.fillRect(0,52,480,3);
  x.fillStyle=CAB.trimHi;x.fillRect(0,55,480,1);
  for(let i=0;i<7;i++){x.fillStyle='rgba(0,0,0,.10)';x.fillRect(0,74+i*20,480,1);}
  // ---- windows + light spill ----
  for(let i=0;i<4;i++){
    const wx=30+i*117,wy=60,ww=64,wh=44;
    // warm wash around frame
    const rg=x.createRadialGradient(wx+ww/2,wy+wh/2,6,wx+ww/2,wy+wh/2,86);
    rg.addColorStop(0,'rgba(255,186,120,.20)');rg.addColorStop(1,'rgba(255,186,120,0)');
    x.fillStyle=rg;x.fillRect(wx-86,wy-30,ww+172,wh+90);
    cabinWindow(x,wx,wy,ww,wh,p,t,i);
    // light cone down onto the seat below
    const lg=x.createRadialGradient(wx+ww/2,wy+wh+6,3,wx+ww/2,wy+wh+6,64);
    lg.addColorStop(0,'rgba(255,198,136,.20)');lg.addColorStop(.55,'rgba(255,190,130,.09)');
    lg.addColorStop(1,'rgba(255,190,130,0)');
    x.fillStyle=lg;x.fillRect(wx-70,wy+wh-10,ww+140,96);
  }
  // ---- floor + aisle ----
  x.fillStyle=CAB.carpet;x.fillRect(0,208,480,62);
  x.fillStyle=CAB.trimHi;x.fillRect(0,206,480,2);
  x.fillStyle='rgba(0,0,0,.35)';x.fillRect(0,208,480,6);          // wall/floor join
  // runner in slight perspective
  x.fillStyle=CAB.runner;x.beginPath();
  x.moveTo(0,230);x.lineTo(480,236);x.lineTo(480,266);x.lineTo(0,272);x.closePath();x.fill();
  x.fillStyle=CAB.runnerHi;x.fillRect(0,230,480,1);x.fillRect(0,236,480,1);
  for(let ry=240;ry<266;ry+=4){
    x.fillStyle=(ry%8?'rgba(0,0,0,.14)':'rgba(255,196,92,.07)');x.fillRect(0,ry,480,1);
  }
  for(let rx=14;rx<480;rx+=28){x.fillStyle='rgba(0,0,0,.10)';x.fillRect(rx,241,1,23);}
  x.fillStyle='rgba(0,0,0,.18)';x.fillRect(0,262,480,3);
  // carpet texture
  for(let i=0;i<170;i++){
    const rx=(i*97+13)%480, ry=214+((i*53)%48);
    x.fillStyle=(i%3?'rgba(255,255,255,.05)':'rgba(0,0,0,.18)');
    x.fillRect(rx,ry,2,1);
  }
  // ---- seats + passengers ----
  x.save(); x.translate(0,-20);   // lift the row so a floor band shows under the seats
  const seats=[{x:14},{x:102},{x:190},{x:278}];
  const allRiders = (RIDE.id && RIDE.members.length) ? RIDE.members
    : ((typeof CREW!=='undefined' && CREW && CREW.crew) ? CREW.crew.members : []);
  const meU = (typeof AUTH!=='undefined' && AUTH.user) ? AUTH.user.username : '';
  const overflow = allRiders.length > 4 ? allRiders.length-3 : 0;
  const riders = overflow ? allRiders.slice(0,3) : allRiders.slice(0,4);
  if(allRiders.length){
    const mine = riders.filter(r=>r.username===meU)[0];
    const rest = riders.filter(r=>r.username!==meU);
    const order = (mine?[mine]:[]).concat(rest);
    seats.forEach((s,i)=>{
      cabinSeat(x,s.x);
      const r=order[i];
      if(r){
        const isMe = r.username===meU;
        if(isMe){
          const a2=0.40+0.30*Math.sin(t*3);
          x.strokeStyle='rgba(255,196,92,'+a2.toFixed(2)+')';x.lineWidth=2;
          x.strokeRect(s.x+1,134,76,80);
        }
        const av=avatarCache(r.avatar||'pilot',16);
        x.imageSmoothingEnabled=false;
        x.drawImage(av,0,0,16,13,s.x+20,148,42,34);
        x.fillStyle='rgba(0,0,0,.22)'; x.fillRect(s.x+20,180,42,3);
        x.fillStyle='rgba(255,233,199,.35)'; x.fillRect(s.x+22,166,38,2);
      } else if(overflow && i===3){
        // more riders than seats: show the rest as a stack, so seats always add up
        x.fillStyle='#0d1824'; x.fillRect(s.x+14,156,50,40);
        x.fillStyle='#1b2e45'; x.fillRect(s.x+18,160,42,32);
        x.fillStyle='#16263d'; x.fillRect(s.x+14,152,42,30);
        drawText(x,'+'+overflow,s.x+22,160,2,'#f2a93b');
        x.fillStyle='#a8bfd6'; x.font='9px "Noto Sans Arabic",sans-serif'; x.textAlign='center';
        x.fillText('في الرحلة',s.x+39,198); x.textAlign='start';
      } else {
        // empty seat: reads empty at a glance
        x.fillStyle='#16263d'; x.fillRect(s.x+14,152,50,32);
        x.fillStyle='#0f1d2c'; x.fillRect(s.x+14,152,50,4);
        x.setLineDash([4,3]); x.strokeStyle='rgba(121,148,175,.55)'; x.lineWidth=2;
        x.strokeRect(s.x+17,155,44,26); x.setLineDash([]);
        drawText(x,'+',s.x+31,158,2,'rgba(168,191,214,.8)');
        x.fillStyle='rgba(168,191,214,.65)'; x.font='8px "Noto Sans Arabic",sans-serif'; x.textAlign='center';
        x.fillText('فاضي',s.x+39,196); x.textAlign='start';
      }
    });
  } else {
    seats.forEach((s,i)=>{
      cabinSeat(x,s.x);
      if(i===0){
        const a2=0.40+0.30*Math.sin(t*3);
        x.strokeStyle='rgba(255,196,92,'+a2.toFixed(2)+')';x.lineWidth=2;
        x.strokeRect(s.x+1,134,76,80);
        cabinPerson(x,s.x+25,139,2,true);
      } else {
        x.fillStyle='#16263d'; x.fillRect(s.x+14,152,50,32);
        x.fillStyle='#0f1d2c'; x.fillRect(s.x+14,152,50,4);
        x.setLineDash([4,3]); x.strokeStyle='rgba(121,148,175,.55)'; x.lineWidth=2;
        x.strokeRect(s.x+17,155,44,26); x.setLineDash([]);
        drawText(x,'+',s.x+31,158,2,'rgba(168,191,214,.8)');
      }
    });
  }
  x.restore();
  // ---- cockpit door ----
  rrect(x,382,112,90,100,8,'#112030');
  rrect(x,386,116,82,96,7,'#203449');
  x.fillStyle='#294664';x.fillRect(388,118,78,2);
  x.fillStyle='rgba(255,196,140,.20)';x.fillRect(386,118,2,92);
  x.fillStyle='#0d1824';x.fillRect(400,196,52,12);
  x.fillStyle='rgba(255,196,92,.16)';x.fillRect(401,197,50,10);
  x.fillStyle='rgba(0,0,0,.30)';x.fillRect(448,120,20,90);        // door edge shade
  x.fillStyle='#162636';x.fillRect(404,150,44,2);x.fillRect(404,186,44,2);
  rrect(x,406,126,40,26,5,'#0d1824');
  cabinWindow(x,409,129,34,20,p,t,5);
  // captain silhouette
  x.fillStyle='#162636';x.fillRect(412,140,18,8);
  x.fillStyle='#1b2440';x.fillRect(415,136,12,3);
  x.fillStyle='#f0b98a';x.fillRect(415,133,12,7);
  x.fillStyle='#1b2440';x.fillRect(414,131,14,3);x.fillRect(413,133,2,2);x.fillRect(427,133,2,2);
  x.fillStyle='#0d1824';x.fillRect(416,136,10,3);
  x.fillStyle='#63d2ff';x.fillRect(417,137,3,1);
  x.fillStyle='#f2a93b';x.fillRect(424,130,2,1);
  x.fillStyle='rgba(255,196,92,.35)';x.fillRect(404,196,16,2);x.fillRect(404,200,11,2);
  x.fillStyle=CAB.cream;x.fillRect(452,158,3,12);                  // handle
  x.fillStyle='rgba(255,196,92,.30)';x.fillRect(452,158,1,12);
  // ---- signs + seat plate ----
  x.fillStyle=CAB.trim;x.fillRect(0,132,382,3);
  x.fillStyle='rgba(255,255,255,.06)';x.fillRect(0,135,382,1);
  for(let i=0;i<3;i++){const sx=100+i*117;
    rrect(x,sx,102,30,14,2,'#0d1824');
    x.fillStyle='rgba(255,182,46,.20)';x.fillRect(sx+4,105,22,8);
    x.fillStyle='#ffb62e';x.fillRect(sx+12,105,3,8);x.fillRect(sx+10,107,8,4);
    x.fillStyle='rgba(0,0,0,.4)';x.fillRect(sx,114,30,2);
  }
  x.fillStyle='#0d1824';x.fillRect(12,232,68,13);
  x.fillStyle='rgba(255,196,92,.5)';x.fillRect(58,235,16,1);x.fillRect(58,238,10,1);
  x.fillStyle='rgba(255,196,92,.10)';x.fillRect(13,233,66,11);
  drawText(x,'14',16,235,1,'rgba(255,196,92,.95)');
  // ---- warm sunset grade ----
  const wm=x.createLinearGradient(480,0,60,280);
  wm.addColorStop(0,'rgba(255,150,90,.13)');wm.addColorStop(.55,'rgba(255,140,90,.05)');
  wm.addColorStop(1,'rgba(30,16,60,.16)');
  x.fillStyle=wm;x.fillRect(0,0,480,280);
  // ---- depth grade ----
  const vg=x.createRadialGradient(240,150,60,240,150,330);
  vg.addColorStop(0,'rgba(10,6,20,0)');vg.addColorStop(1,'rgba(10,6,20,.55)');
  x.fillStyle=vg;x.fillRect(0,0,480,280);
  const fg=x.createLinearGradient(0,236,0,280);
  fg.addColorStop(0,'rgba(6,14,24,0)');fg.addColorStop(1,'rgba(6,14,24,.55)');
  x.fillStyle=fg;x.fillRect(0,236,480,44);
  x.restore();
}
function drawCabinNow(){
  paintPlaceTag(); renderCabin(cbx,{p:S.p,t:S.t}); }
function setView(v){
  S.view=v;
  document.querySelector('.stage').dataset.view=v;
  document.getElementById('viewBtn').textContent=(v==='cabin')?'شوف الرحلة من بره':'ارجع للكابينة';
}
/* ---- screens ---- */
function showScreen(id){
  document.querySelectorAll('.screen').forEach(s=>s.classList.toggle('on',s.id===id));
  const wr=document.querySelector('.wrap'); if(wr) wr.dataset.auth=(id==='scAuth')?'1':'0';
  window.scrollTo({top:0,behavior:'smooth'});
  if(id==='scAuth') setTimeout(function(){ if(typeof drawAuthHero==='function') drawAuthHero(); const fu=$('#fUser'); if(fu && document.activeElement!==fu) fu.focus(); },30);
  if(id==='scHome') setTimeout(function(){ try{ repaintRouteCards(); updateFriendsHint(); }catch(e){} },40);
}
function resetFlight(){
  S.elapsed=0;S.p=0;S.running=false;S.landed=false;S.started=false;S.lineIdx=0;S.lineAt=S.t;S.breaksUsed={};
  $('#clock').textContent=fmt(S.mins*60);
  $('#hudRoute').textContent=S.route.from+' → '+S.route.to;
  $('#hudStage').textContent='على المدرج';
  $('#sessName').textContent='رحلة '+ar(S.mins)+' دقيقة';
  $('#bubble').textContent='يلا بينا! هنذاكر مع بعض لحد ما نوصل.';
  $('#startBtn').disabled=false; $('#pauseBtn').disabled=true;
  buildPath();
}
const RKEY='sekka.ride';
function saveRide(){
  if(!S.route) return;
  lsSet(RKEY,{f:S.route.from,t:S.route.to,mins:S.mins,el:S.elapsed,run:S.running,view:S.view,at:Date.now(),cb:S.clockBase||0,rs:S.resumedAt||0,bk:S.onBreak?1:0,bs:S.breakStop||'',bu:S.breakUntil||0});
}
function clearRide(){ try{localStorage.removeItem(RKEY);}catch(e){} }
function restoreRide(){
  if(RIDE.id && RIDE.joined) return false;
  const r=ls(RKEY,null); if(!r) return false;
  if(Date.now()-(r.at||0) > 8*3600*1000){ clearRide(); return false; }
  const rt=(typeof ROUTES!=='undefined')?ROUTES.find(x=>x.from===r.f&&x.to===r.t):null;
  if(!rt) return false;
  S.route=rt; S.mins=routeMins(rt);   /* ride length always follows the route's real flight time, even for a ride saved before the fix */
  if(!(r.el>0) || r.el>=S.mins*60){ clearRide(); return false; }
  startFlight(true); S.started=true; S.running=!!r.run;
  const broke=(r.bk&&(r.bu||0)>Date.now());
  if(broke){ S.onBreak=true; S.breakStop=r.bs||''; S.breakUntil=r.bu||0; S.running=false; }
  if(S.running){ S.clockBase=r.cb||r.el; S.resumedAt=Date.now(); S.elapsed=Math.min(S.mins*60,(S.clockBase)+(Date.now()-(r.at||Date.now()))/1000); }
  else { S.clockBase=r.el; S.resumedAt=0; S.elapsed=r.el; }
  S.p=Math.min(1,S.elapsed/(S.mins*60));
  if(S.running){ $('#startBtn').disabled=true; $('#pauseBtn').disabled=false; }
  else if(S.onBreak){ $('#startBtn').disabled=false; $('#pauseBtn').disabled=true; $('#startBtn').textContent='كمّل المذاكرة ▶';
    const left=Math.max(0,Math.round((S.breakUntil-Date.now())/60000));
    $('#bubble').textContent='راحة في '+(S.breakStop||'المحطة')+' — فاضل '+ar(left)+' دقيقة'; }
  setView(r.view==='out'?'out':'cabin');
  return true;
}
async function startFlight(fromRide){
  const epoch=AUTH.epoch;
  resetFlight(); buildCrew(); setView('cabin'); showScreen('scFlight');
  setTimeout(()=>{if(AUTH.epoch===epoch) drawSceneNow();},30);
  if(fromRide) return;
  // never start a new crew ride before we know whether one is already running
  try{ await rideRefresh(); }catch(e){}
  if(!sessionActive(epoch)) return;
  if(RIDE.id && RIDE.joined){ syncToRide(); return; }
  if(RIDE.id && !RIDE.joined){ rideJoinServer(); return; }
  rideStartServer();
}
function beginStudy(){
  if(S.running)return;
  if(S.onBreak){ S.onBreak=false; S.breakUntil=0; RIDE.breakUntil=0; RIDE.breakStop='';
    if(AUTH.token){ rpc('sekka_ride_resume',{p_token:AUTH.token}).then(r=>{ if(r&&r.ride){ rideApply(r.ride); } else if(r&&r.error){ toast('الراحة متسجلتش على السيرفر — جرّب تاني'); } }).catch(e=>{if(e!==SESSION_CHANGED) toast('مش عارف ألغي الراحة على السيرفر');}); } }
  S.running=true; S.started=true;
  S.clockBase=S.elapsed; S.resumedAt=Date.now();
  saveRide();
  $('#startBtn').disabled=true; $('#pauseBtn').disabled=false;
  $('#startBtn').textContent='الرحلة شغالة';
  $('#bubble').textContent='بدأنا! سيب الموبايل واسترخي، وأنا هقود.';
}
function serverElapsed(){
  if(RIDE.id && RIDE.joined && RIDE.startedAt)
    return Math.max(0,Math.min(S.mins*60,(Date.now()-RIDE.startedAt)/1000-(RIDE.breakSecs||0)));
  return null;
}
function nearestStop(){
  /* the rest window opens once the plane has passed a station and stays open for 3.5% of the route,
     so the rest gate and the station count rest on the same condition */
  for(const st of (S.route.stops||[])){
    if(!(st.f>0)) continue;
    const d=S.p-st.f;
    if(d>=0 && d<=0.035) return st;
  }
  return null;
}
const BREAK_MAX_MIN=10;
function pauseStudy(){
  if(S.running && !S.onBreak){
    const st=nearestStop();
    if(!st){
      const nx=S.route.stops.find(x=>x.f>S.p)||S.route.stops[S.route.stops.length-1];
      const minsLeft=Math.max(1,Math.round((nx.f-S.p)*(S.mins||25)));
      toast('الراحة عند المحطات بس — أقرب محطة «'+nx.n+'» لسه حوالي '+MINS(minsLeft));
      return;
    }
    if(st.f===0){ toast('الراحة بعد أول محطة — كمّل لحد «'+((S.route.stops[1]||st).n)+'» الأول'); return; }
    S.breaksUsed=S.breaksUsed||{};
    if(S.breaksUsed[st.n]){ toast('خدت راحة في «'+st.n+'» خلاص — الراحة الجاية في المحطة اللي بعدها'); return; }
    S.breaksUsed[st.n]=1;
    S.onBreak=true; S.breakUntil=Date.now()+BREAK_MAX_MIN*60000; S.breakStop=st.n;
    // share the break with the crew; if the server function is not there yet, the break stays local (old behaviour)
    if(AUTH.token){ Promise.resolve().then(()=>rpc('sekka_ride_break',{p_token:AUTH.token,p_stop:cln(st.n),p_minutes:BREAK_MAX_MIN}))
      .then(r=>{
        if(r&&r.ride){ RIDE.breakStop=r.ride.break_stop||st.n; RIDE.breakUntil=new Date(r.ride.break_until).getTime()||S.breakUntil; broadcastRide(); return; }
        /* the server refused the rest (a rest already here, or too early in the route): undo it on screen and say why */
        if(r&&r.error){
          S.onBreak=false; S.breakUntil=0; S.breakStop=''; S.running=true;
          if(S.breaksUsed) delete S.breaksUsed[st.n];
          if(!S.resumedAt){ S.resumedAt=Date.now(); S.clockBase=S.elapsed; }
          saveRide(); $('#startBtn').disabled=true; $('#pauseBtn').disabled=false;
          $('#bubble').textContent='مفيش راحة هنا — '+({already_rested:'خدت راحة في «'+st.n+'» خلاص',too_early:'الراحة بعد أول محطة',already_resting:'في راحة شغالة دلوقتي'}[r.error]||'السيرفر رفض الراحة');
          toast($('#bubble').textContent);
        }
      })
      .catch(e=>{if(e!==SESSION_CHANGED) toast('الراحة متسجلتش على السيرفر — جرّب تاني');}); }
    S.running=false; { const _se=serverElapsed(); if(_se!=null) S.elapsed=_se; else if(S.resumedAt){ S.elapsed=Math.min(S.mins*60,(S.clockBase||0)+(Date.now()-S.resumedAt)/1000); } }
    S.resumedAt=0; S.clockBase=S.elapsed;
    saveRide(); broadcastRide(); $('#startBtn').disabled=false; $('#pauseBtn').disabled=true;
    $('#bubble').textContent='راحة عند '+st.n+' — 10 دقايق على الأكثر، وبعدها الطيارة تكمّل.';
    $('#startBtn').textContent='كمّل المذاكرة ▶';
    return;
  }
  if(!S.running) return;
  const nx=S.route.stops.find(x=>x.f>S.p)||S.route.stops[S.route.stops.length-1];
  toast('الراحة عند المحطات بس — أقرب محطة «'+nx.n+'»');
}
function land(complete){
  if(S.landing) return;
  S.landing=true; S.landedId=RIDE.id||null;
  S.running=false; clearRide(); S.resumedAt=0;
  /* the server sends mine=true for anyone sitting in the ride, so decide by who started it:
     a member leaving must call leave (his seat frees, the ride keeps flying), never end */
  const _mine=!!(RIDE.by && AUTH.user && RIDE.by===AUTH.user.username);
  const epoch=AUTH.epoch, token=AUTH.token;
  (async function(){
    let ok=false;
    for(let i=0;i<2 && !ok && sessionActive(epoch);i++){
      try{ await rpc(_mine?'sekka_ride_end':'sekka_ride_leave',{p_token:token}); ok=true; }
      catch(e){ if(e===SESSION_CHANGED) return; await new Promise(r=>setTimeout(r,1500)); }
    }
    if(!sessionActive(epoch)) return;
    if(!ok) toast('الرحلة لسه مسجّلة على السيرفر — اضغط هبوط تاني');
    try{ rideApply(null); }catch(e){}
    broadcastRide(); S.landing=false;
  })();
  const mins=Math.round(S.elapsed/60);
  const passed=S.route.stops.filter(s=>S.p>=s.f-0.001).length;
  if(complete){
    pushTrip(S.mins);
    const lh=$('#landHead'); if(lh) lh.textContent='وصلنا';
    $('#landTitle').textContent=S.route.from+' → '+S.route.to;
    $('#landLine').textContent='وصلت بالسلامة. '+MINS(S.mins)+' في الجو من غير توقف — الطيارة هبطت والمحطات كلها عدّت.';
  } else {
    const lh2=$('#landHead'); if(lh2) lh2.textContent='هبوط';
    $('#landTitle').textContent='هبوط بدري · '+S.route.from+' → '+S.route.to;
    /* say exactly what an early landing does and does not count: the ride counts as a ride (here and in
       the crew), the minutes credited are the ones actually flown, and only the stations reached count */
    const _flown=Math.max(0,Math.round(S.elapsed/60));
    const _stops=((S.route&&S.route.stops)||[]).filter((st,i)=>i>0);
    const _got=_stops.filter(st=>S.p>=st.f-0.001).length;
    $('#landLine').textContent='نزلت قبل الآخر. الرحلة دي بتتسجل رحلة في عددك وفي الشلة، بس الدقايق اللي بتتحسب هي اللي طارت ('+ar(_flown)+' من '+ar(S.mins)+')، والمحطات اللي عدّيتها ('+ar(_got)+' من '+ar(_stops.length)+'). المذاكرة اللي عملتها محسوبة.';
    // the screen promises the studied minutes are kept: credit them, without counting a trip
    const studied=Math.max(0,Math.round(S.elapsed/60));
    if(token && studied>0){ rpc('sekka_trip',{p_token:token,p_mins:studied,p_trip:false}).then(r=>{ if(r&&r.user){ AUTH.user=r.user; S.totalMins=(typeof r.user.ride_mins==='number')?r.user.ride_mins:S.totalMins; }
      const sc=document.getElementById('stMins'); if(sc) sc.textContent=String(studied);
      /* the lifetime numbers come from the same place the profile reads them, so the two screens never disagree */
      return refreshMe().then(()=>{if(sessionActive(epoch)) paintLandTotals();}); }).catch(()=>{}); }
  }
  $('#stMins').textContent=String(mins);
  $('#stStops').textContent=String(complete?S.route.stops.length:Math.max(0,passed-1));
  { const t1=document.getElementById('stMinsT'); if(t1) t1.textContent=pl(mins,'دقيقة','دقيقتين','دقايق')+' في الرحلة دي';
    const t3=document.getElementById('stStopsT'); const sv=Number(($('#stStops')||{}).textContent)||0; if(t3) t3.textContent=pl(sv,'محطة','محطتين','محطات')+' في الرحلة دي'; }
  /* stMins and stStops describe the ride that just landed; the account totals are painted from the server */
  paintLandTotals();
  paintStamp(S.trips); paintLogo(); $('#tripsTop').textContent=numLab(S.trips);
  showScreen('scLanded');
  /* the panel paints before the server answers; re-read so an early landing, which the server still counts,
     does not leave the count one ride behind */
  Promise.resolve().then(()=>sessionActive(epoch)&&refreshMe()).then(()=>{if(sessionActive(epoch)) paintLandTotals();}).catch(()=>{});
}
/* ---- hud ---- */
function updateHud(){
  const rem=S.mins*60-S.elapsed;
  $('#clock').textContent=fmt(rem);
  const hn=$('#hudNext');
  if(hn){ const nx=(S.route.stops||[]).find(x=>x.f>S.p+1e-6);
    if(nx&&S.started){ hn.style.display='block'; hn.textContent='«'+nx.n+'» بعد '+MINS(Math.max(1,Math.round((nx.f-S.p)*(S.mins||25)))); }
    else if(hn.style.display!=='none'){ hn.style.display='none'; hn.textContent=''; } }
  $('#tripsTop').textContent=numLab(S.trips);
  const rf=$('#railfill'), pm=$('#planemk');
  if(rf) rf.style.width=(S.p*100).toFixed(1)+'%';
  if(pm) pm.style.left=(S.p*100).toFixed(1)+'%';
  document.querySelectorAll('.stop').forEach(d=>{
    d.classList.toggle('done', S.p>=S.route.stops[+d.dataset.i].f-0.001);
  });
  let stage='على المدرج';
  if(S.p>0.02&&S.p<0.9) stage='في الجو · '+(S.running?'ماشية':'واقفة');
  else if(S.p>=0.9&&S.p<1) stage='بتهبط في '+S.route.to;
  else if(S.p>=1) stage='وصلنا';
  /* the number is progress, so the words must say progress: he covered X%, and the drop station is
     named in the route line above (and again as «بتهبط في …» on the way down) */
  if(S.running) stage=S.p<0.02?'بتقلع من '+S.route.from:(S.p>=0.9?'بتهبط في '+S.route.to:'قطعت <span class="num">'+Math.round(S.p*100)+'%</span> <span class="keep">من الطريق</span>');
  $('#hudStage').innerHTML=stage;
  // encouragement
  if(S.running && S.t-S.lineAt>13){
    S.lineAt=S.t; S.lineIdx=(S.lineIdx+1)%LINES.length;
    const b=$('#bubble'); b.style.opacity=0;
    const epoch=AUTH.epoch;
    setTimeout(()=>{if(sessionActive(epoch)){ b.textContent=breakLine()||lineText(S.lineIdx);b.style.opacity=1; }},180);
  }
}
const sceneCv=$('#scene'), scx=sceneCv.getContext('2d');
scx.imageSmoothingEnabled=false;
function curPlace(){
  const st=S.route.stops; let kk=st.length-2;
  for(let i=0;i<st.length-1;i++){ if(S.p<st[i+1].f){kk=i;break;} }
  const f0=st[kk].f,f1=st[kk+1].f,q=Math.min(1,Math.max(0,(S.p-f0)/((f1-f0)||1)));
  const si=q<0.5?kk:kk+1, n=st[si].n, a=STATION_ART[n]||{};
  return {name:n,mon:a.mon||''};
}
let __ptLast='';
function paintPlaceTag(){
  const t=$('#placeTag'); if(!t)return;
  const c=curPlace(); const sig=c.name+'|'+c.mon;
  if(sig!==__ptLast){ __ptLast=sig; t.querySelector('b').textContent=c.name; t.querySelector('span').textContent=c.mon; }
  t.style.display='block';
}
function drawSceneNow(){
  renderScene(scx,480,320,{p:S.p,t:S.t,theme:S.route.theme,horizon:196,plane:true});
  paintPlaceTag();
}
const heroCv=$('#heroCanvas'), hcx=heroCv.getContext('2d');
hcx.imageSmoothingEnabled=false;
function drawHero(){
  const p=(S.t*0.035)%1;
  renderScene(hcx,480,240,{p,t:S.t,theme:S.route.theme,horizon:176,plane:true,yoff:-62});
  const g=hcx.createLinearGradient(0,110,0,240);
  g.addColorStop(0,'rgba(14,26,43,0)');g.addColorStop(1,'rgba(14,26,43,.96)');
  hcx.fillStyle=g;hcx.fillRect(0,110,480,130);
  /* wordmark is HTML now (crisp Handjet) */
}
/* ---- loop ---- */
let last=performance.now();
S.view='cabin';
function loop(now){
  const dt=Math.min(.06,(now-last)/1000); last=now; S.t+=dt;
  if(S.onBreak){
    const left=Math.round((S.breakUntil-Date.now())/1000);
    if(left<=0){ S.onBreak=false; S.breakUntil=0;
      if(AUTH.token){ rpc('sekka_ride_resume',{p_token:AUTH.token})
        .then(r=>{ if(r&&r.ride){ rideApply(r.ride); } else { RIDE.breakStop=''; RIDE.breakUntil=0; broadcastRide(); if(r&&r.error) toast('الراحة متسجلتش على السيرفر — جرّب تاني'); } })
        .catch(e=>{if(e!==SESSION_CHANGED) toast('النت قطع — الراحة لسه على السيرفر');}); }
      beginStudy(); toast('خلصت الراحة — يلا نكمّل'); }
    else if(left%5===0){ const b=$('#bubble'); if(b&&b.textContent.indexOf('راحة')===0) b.textContent='راحة عند '+(S.breakStop||'المحطة')+' — فاضل '+Math.floor(left/60)+':'+String(left%60).padStart(2,'0'); }
    if(!S._rbb||S.t-S._rbb>1){ S._rbb=S.t; renderRideBanner(); }
  }
  if(S.onBreak){ const bl=breakLine(); if(bl){ const b=$('#bubble'); if(b&&b.textContent!==bl) b.textContent=bl; } }
  if(RIDE.id && RIDE.joined && RIDE.breakUntil){
    const leftMs=RIDE.breakUntil-Date.now();
    if(leftMs>0 && !S.onBreak){
      S.onBreak=true; S.breakUntil=RIDE.breakUntil; S.breakStop=RIDE.breakStop||'المحطة';
      S.running=false; { const _se=serverElapsed(); if(_se!=null) S.elapsed=_se; else if(S.resumedAt){ S.elapsed=Math.min(S.mins*60,(S.clockBase||0)+(Date.now()-S.resumedAt)/1000); } }
      S.resumedAt=0; S.clockBase=S.elapsed;
      const b=$('#bubble'); if(b) b.textContent='راحة في '+S.breakStop+' — الشلة كلها واقفة لحد ما الوقت يخلص.';
    } else if(leftMs<=0 && S.onBreak){
      S.onBreak=false; S.breakUntil=0; beginStudy();
    }
  }
  if(S.running){
    if(RIDE.id && RIDE.joined && RIDE.startedAt){
      // a crew ride runs on the server's start time for everyone
      S.elapsed=serverElapsed();
    }
    else if(S.resumedAt){ S.elapsed=Math.min(S.mins*60,(S.clockBase||0)+(Date.now()-S.resumedAt)/1000); }
    else { S.elapsed+=dt; }
    S.p=Math.min(1,S.elapsed/(S.mins*60));
    if(!S._sv||S.t-S._sv>2){ S._sv=S.t; saveRide(); }
    if(!S._rv||S.t-S._rv>25){ S._rv=S.t; rideRefresh(); }
    if(S.p>=1){ land(true); }
  }
  /* a server ride keeps counting even when the flight screen is not running:
     keep the "you are in a ride" line in step with the server clock */
  if(RIDE.id && RIDE.joined && (!S._rb||S.t-S._rb>1)){ S._rb=S.t; renderRideBanner(); }
  updateHud();
  if($('#scHome').classList.contains('on')) drawHero();
  else if($('#scFlight').classList.contains('on')){ S.view==='cabin'?drawCabinNow():drawSceneNow(); }
  requestAnimationFrame(loop);
}
/* ---- wiring ---- */
['#rideLeaveBtn','#rideLeaveBtn2'].forEach(sel=>{ const b=$(sel); if(b) b.onclick=()=>{ rideLeaveServer(); showScreen('scHome'); setNav('scHome'); }; });
$('#goBtn').onclick=()=>startFlight();
$('#startBtn').onclick=()=>beginStudy();
$('#pauseBtn').onclick=()=>pauseStudy();
$('#landBtn').onclick=async()=>{ if(!S.started&&!S.running){ toast('ابدأ الرحلة الأول'); return; } const ok=await askConfirm('هبوط','هنزّل الطيارة دلوقتي ونسجّل اللي ذاكرته. متأكد؟','هبوط','كمّل'); if(ok) land(false); };
$('#viewBtn').onclick=()=>setView(S.view==='cabin'?'out':'cabin');
$('#againBtn').onclick=()=>startFlight();
$('#homeBtn').onclick=()=>{clearRide();rideEndServer();resetFlight();showScreen('scHome');rideRefresh();};
document.addEventListener('keydown',e=>{
  if(e.key===' '&&$('#scFlight').classList.contains('on')){
    e.preventDefault(); S.running?pauseStudy():beginStudy();
  }
});
/* ---- accounts: username + password on the server (no email anywhere) ---- */
const API='https://tlonjsputkfyeybuwlbo.supabase.co/rest/v1/rpc';
const AKEY='sb_publishable_VlbI1gaxYG0H1Tmoh8LyhQ_3WR0q7rr';
const TKEY='sekka.token';
const BUILD=(function(){try{for(var i=0;i<document.childNodes.length;i++){var n=document.childNodes[i];if(n.nodeType===8){var m=/sekka build:\s*(\d+)/.exec(n.nodeValue||'');if(m)return m[1];}}}catch(e){}return 'dev';})();
const AUTH={token:null,user:null,busy:false,mode:'up',epoch:0,abort:new AbortController()};
const SESSION_CHANGED=Symbol('session changed');
let accountPoll=null, accountMarkup=null, cancelConfirm=null, pushReset=Promise.resolve();
function sessionActive(epoch){ return AUTH.epoch===epoch && !!AUTH.token; }
async function rpc(fn,body){
  const epoch=AUTH.epoch, token=body&&body.p_token;
  const detached=fn==='sekka_logout';
  const entry=detached || fn==='sekka_login' || fn==='sekka_signup';
  if(!entry && (!token || token!==(AUTH.token||tokenGet()))) throw SESSION_CHANGED;
  try {
    const r=await fetch(API+'/'+fn,{method:'POST',headers:{'apikey':AKEY,'Authorization':'Bearer '+AKEY,'Content-Type':'application/json'},body:JSON.stringify(body||{}),...(detached?{}:{signal:AUTH.abort.signal})});
    if(!r.ok) throw new Error('net');
    const result=await r.json();
    if(!detached && epoch!==AUTH.epoch) throw SESSION_CHANGED;
    /* a session the server no longer honours (revoked, expired, deleted) must tear the account
       down the same way the logout button does, wherever the answer arrives */
    if(!detached && result && result.error==='no_session' && epoch===AUTH.epoch) endSession();
    return result;
  } catch(e){ if(!detached && epoch!==AUTH.epoch) throw SESSION_CHANGED; throw e; }
}
const ACCOUNT_CONTENT=[
  'rbLine','rbAv','rjLine','rjAv','rbLine2','rbAv2','rjLine2','rjAv2','friendsHint','crew','stMins','stMinsT','stTrips','stTripsT','stStops','stStopsT','stStreak','landHead','landTitle','landLine','landStops',
  'crewName','crewBadge','crewTrips','crewTripsT','crewMins','crewMinsT','crewCount','crewReqWrap','crewMineReq','crewMembers','crewRides','crewAddWrap','crewListWrap',
  'fSearchWrap','fReqWrap','fListWrap','msgReqWrap','msgFriendWrap','msgCrewWrap','msgReadWrap','msgEmpty','notifText','notifReason','avGrid',
  'admUsersN','admUsersT','admCrewsN','admCrewsT','admTripsN','admTripsT','admMinsN','admMinsT','admUsersCount','admUsersList','admCrewsCount','admCrewsList','admRidesCount','admRidesList',
  'acName','acBadge','acMeta','acMembersN','acTripsN','acTripsT','acMinsN','acMinsT','acLiveN','acMembersCount','acMembersList','acRidesCount','acRidesList',
  'arName','arState','arMeta','arMins','arLeft','arRidersList','cfTitle','cfMsg','toasts'
];
function captureAccountMarkup(){
  if(!accountMarkup) accountMarkup=ACCOUNT_CONTENT.map(id=>document.getElementById(id)).filter(Boolean).map(el=>[el,el.innerHTML,el.className,el.getAttribute('style')]);
}
function removeAccountStorage(){
  try{
    // Pages shares an origin with other projects. Remove Sekka data, not another site's data.
    const keys=Array.from({length:localStorage.length},(_,i)=>localStorage.key(i));
    for(const k of keys) if(k && /^(sekka|skystudy)\./.test(k) && !/^(sekka\.build$|sekka\.pref\.)/.test(k)) localStorage.removeItem(k);
  }catch(e){}
}
function resetAccountState(){
  AUTH.epoch++; AUTH.abort.abort(); AUTH.abort=new AbortController(); AUTH.token=null;
  clearInterval(accountPoll); accountPoll=null;
  clearTimeout(searchTimer); searchTimer=null;
  if(cancelConfirm) cancelConfirm(false);
  if(SB && SBCH){ try{ Promise.resolve(SB.removeChannel(SBCH)).catch(()=>{}); }catch(e){} }
  SBCH=null; SBWAIT=[];
  removeAccountStorage(); window.__rideRestored=false;
  Object.assign(SOC,{friends:[],incoming:[],outgoing:[],search:[],searching:false,q:'',at:0});
  Object.assign(MSG,{reqs:[],friend:[],crew:[],resolved:[],accepted:[],unseen:0,items:[],at:0,gone:[],goneIds:[]});
  Object.assign(CREW,{crew:null,list:[]}); CREWREQ={pending:[],mine:[]};
  Object.assign(ADM,{tab:'users',users:[],crews:[],rides:[],tot:{},q:'',detail:null});
  Object.keys(RIDE).forEach(k=>delete RIDE[k]);
  Object.assign(RIDE,{id:null,members:[],count:0,joined:false,from:'',to:'',mins:0,startedAt:0,by:'',crewList:[],crewFlying:[]});
  Object.keys(S).forEach(k=>delete S[k]);
  Object.assign(S,{route:ROUTES[0],mins:routeMins(ROUTES[0]),running:false,elapsed:0,p:0,landed:false,started:false,trips:null,totalMins:null,lineIdx:0,lineAt:0,t:0,view:'cabin'});
  PUSH_BUSY=false; PUSH_FAIL=null; PUSH_SUBS=null;
  for(const [el,html,cls,style] of accountMarkup||[]){ el.innerHTML=html; el.className=cls; if(style===null) el.removeAttribute('style'); else el.setAttribute('style',style); }
  for(const id of ['fUser','fPass','fName','pNameInput','fSearch','admQ','crewNewName','crewJoinName']) document.getElementById(id).value='';
  $('#crewPrivate').checked=false; $('#joinableChk').checked=true;
  $('#crewMine').hidden=true; $('#crewMine').style.display='none'; $('#crewNone').hidden=false; $('#crewNone').style.display='';
  $('#notifBar').style.display='none'; $('#startBtn').textContent='ابدأ الرحلة ▶'; $('#crewRideBtn').textContent='اركبوا الطيارة ✈️';
  applyUser(null); setNav('scHome'); renderRideBanner(); paintMsgBadge(); resetFlight();
  __ptLast=''; $('#bubble').style.opacity=1; setView('cabin'); buildRoutes();
}
function startAccountPoll(){
  clearInterval(accountPoll);
  const epoch=AUTH.epoch;
  accountPoll=setInterval(()=>{ if(sessionActive(epoch)) loadInbox(false); },60000);
}
async function detachAccountPush(){
  try{
    if(!navigator.serviceWorker) return;
    const reg=await navigator.serviceWorker.getRegistration('./');
    if(!reg || !reg.scope.startsWith(new URL('./',location.href).href)) return;
    if(reg.getNotifications) for(const note of await reg.getNotifications()) note.close();
    const sub=await reg.pushManager.getSubscription(); if(sub) await sub.unsubscribe();
  }catch(e){}
}
function tokenGet(){try{return localStorage.getItem(TKEY)}catch(e){return null}}
function tokenSet(t){try{t?localStorage.setItem(TKEY,t):localStorage.removeItem(TKEY)}catch(e){}}
function applyUser(u){
  AUTH.user=u||null;
  S.trips=(u&&typeof u.ride_trips==='number')?u.ride_trips:null; S.totalMins=(u&&typeof u.ride_mins==='number')?u.ride_mins:null;
  const initial=u?((u.name||u.username||'').trim().charAt(0)||'؟'):'؟';
  const set=(sel,val)=>{const el=$(sel); if(el)el.textContent=val;};
  set('#tripsTop',numLab(S.trips));
  set('#pName',u?u.name:'—'); $('#pUser').innerHTML=u?un(u.username):'—';
  set('#pAv',initial); const cav=$('#chipAv');
  if(cav){
    let cc=cav.querySelector('canvas');
    if(u&&u.avatar){ if(!cc){ cc=document.createElement('canvas'); cc.className='chipcv'; cav.textContent=''; cav.appendChild(cc); } drawAvatar(cc,u.avatar,18); }
    else { if(cc) cc.remove(); cav.textContent=initial; }
  } set('#chipName',u?u.name:'حسابي');
  const _rt=(u&&typeof u.ride_trips==='number')?u.ride_trips:null, _rm=(u&&typeof u.ride_mins==='number')?u.ride_mins:null;
  set('#pTrips',_rt==null?'—':String(_rt)); set('#pMins',(_rt==null||_rm==null)?'—':minsLab(_rm,_rt));
  { const t1=$('#pTripsT'); if(t1&&_rt!=null) t1.textContent=pl(_rt,'رحلة مكتملة','رحلتين مكتملتين','رحلات مكتملة')+' في حسابك';
    const t2=$('#pMinsT'); if(t2&&_rm!=null) t2.textContent=pl(Math.round(_rm),'دقيقة','دقيقتين','دقايق')+' في الجو'; }
  const ni=$('#pNameInput'); if(ni&&document.activeElement!==ni) ni.value=u?u.name:'';
  const avc=$('#pAvCv'); if(avc) drawAvatar(avc,u?u.avatar:'pilot',56);
  const nav=$('#navStrip'); if(nav) nav.classList.toggle('show',!!u);
  const adm=!!(u&&u.admin);
  const pab=$('#pAdmin'); if(pab) pab.style.display=adm?'':'none';
  const nab=$('#navAdmin'); if(nab) nab.style.display=adm?'':'none';
  if(u) lsSet('sekka.user',u);
  if(u && !window.__rideRestored){ window.__rideRestored=true; const epoch=AUTH.epoch; setTimeout(()=>{ if(sessionActive(epoch)) try{ restoreRide(); }catch(e){} },60); }
}
function authErr(msg){const e=$('#authErr'); if(!e)return; e.textContent=msg||''; e.classList.toggle('on',!!msg);}
function authBusy(b){
  AUTH.busy=b; const g=$('#authGo'); if(!g)return;
  g.disabled=b; g.textContent=b?'لحظة…':(AUTH.mode==='in'?'دخول':'ابدأ الرحلة ✈️');
}
const AUTH_ERR={throttled:'حاول بعد شوية — جرّب تاني بعد 10 دقايق',busy:'مش قادر أعمل حساب دلوقتي، جرّب بعد شوية',taken:'الاسم ده محجوز، جرّب اسم تاني',bad_login:'الاسم أو كلمة السر غلط',bad_password:'كلمة السر 8 حروف على الأقل',bad_username:'اسم المستخدم 3-20 حرف إنجليزي أو رقم أو _',no_session:'الجلسة خلصت، سجّل دخول تاني',bad_name:'الاسم قصير أوي'};
async function doAuth(){
  if(AUTH.busy) return;
  const u=($('#fUser').value||'').trim(), p=$('#fPass').value||'', n=($('#fName').value||'').trim();
  if(!u){authErr('اكتب اسم المستخدم'); $('#fUser').focus(); return;}
  if(!/^[A-Za-z0-9_]{3,20}$/.test(u)){authErr(AUTH_ERR.bad_username); $('#fUser').focus(); return;}
  if(!p){authErr('اكتب كلمة السر'); $('#fPass').focus(); return;}
  if(AUTH.mode!=='in' && p.length<8){authErr(AUTH_ERR.bad_password); $('#fPass').focus(); return;}
  authErr(''); authBusy(true);
  try{
    const res = AUTH.mode==='in'
      ? await rpc('sekka_login',{p_username:u,p_password:p})
      : await rpc('sekka_signup',{p_username:cln(u),p_password:p,p_name:cln(n)||null});
    if(res.error){authErr(AUTH_ERR[res.error]||'مش عارف أعمل الحساب'); authBusy(false);
      const f=(res.error==='taken'||res.error==='bad_username')?$('#fUser'):$('#fPass');
      if(f) f.focus();
      return;}
    resetAccountState();
    AUTH.token=res.token; tokenSet(res.token); applyUser(res.user); authBusy(false); startAccountPoll();
    $('#fPass').value=''; authErr('');
    showScreen('scHome'); setNav('scHome'); drawHero(); loadInbox(false); loadCrew();
    const epoch=AUTH.epoch;
    requestAnimationFrame(()=>{ if(sessionActive(epoch) && $('#scHome').classList.contains('on')) toast('أهلاً '+res.user.name+' 👋',1500,true); });
  }catch(e){ authErr('النت مش راضي يوصل، جرّب تاني'); authBusy(false); }
}
async function refreshMe(){
  const t=tokenGet(); if(!t){AUTH.token=null;return false;}
  try{
    const r=await rpc('sekka_me',{p_token:t});
    if(r.error){resetAccountState();return false;}
    AUTH.token=t; applyUser(r.user); pushStatus(); return true;
  }catch(e){
    if(e===SESSION_CHANGED || tokenGet()!==t) return false;
    const cached=ls('sekka.user',null);
    if(cached){AUTH.token=t;applyUser(cached);return true;}
    return false;
  }
}
function endSession(){
  resetAccountState();
  pushReset=pushReset.then(detachAccountPush);
  showScreen('scAuth'); setNav(null);
  authErr(AUTH_ERR.no_session||'');
}
async function doLogout(){
  if(AUTH.busy) return;
  const sure=await askConfirm('تسجيل خروج','هتخرج من حسابك على الجهاز ده. لو في رحلة ماشية بتفضل محفوظة على السيرفر، وتلاقيها أول ما تدخل تاني.','تسجيل خروج','بلاش');
  if(!sure) return;
  const t=AUTH.token||tokenGet();
  resetAccountState();
  pushReset=pushReset.then(detachAccountPush);
  if(t) rpc('sekka_logout',{p_token:t}).catch(()=>{});
  showScreen('scAuth'); authErr('');
  toast('خرجت من الحساب');
}
async function saveName(){
  const v=($('#pNameInput').value||'').trim();
  if(v.length<2){toast(AUTH_ERR.bad_name);return;}
  try{
    const r=await rpc('sekka_rename',{p_token:AUTH.token,p_name:cln(v)});
    if(r.error){toast(AUTH_ERR[r.error]||'مش عارف أحفظ الاسم');return;}
    applyUser(r.user); toast('تم حفظ الاسم');
  }catch(e){ if(e!==SESSION_CHANGED) toast('النت مش راضي يوصل'); }
}
async function pushTrip(mins){
  if(!AUTH.token) return;
  try{
    const r=await rpc('sekka_trip',{p_token:AUTH.token,p_mins:cmins(mins)});
    if(r.user) applyUser(r.user);
  }catch(e){ toast('الرحلة متسجلة على الجهاز، بس السيرفر مش راضي يرد'); }
}
function wireAuth(){
  document.querySelectorAll('#authTabs .tab').forEach(t=>{
    t.onclick=()=>{
      AUTH.mode=t.dataset.tab;
      document.querySelectorAll('#authTabs .tab').forEach(x=>x.classList.toggle('on',x===t));
      $('#fNameWrap').style.display=AUTH.mode==='in'?'none':'';
      $('#authGo').textContent=AUTH.mode==='in'?'دخول':'ابدأ الرحلة ✈️';
      authErr('');
    };
  });
  ['#fUser','#fPass','#fName'].forEach(function(sel){ const el=$(sel); if(el) el.addEventListener('input',function(){ authErr(''); }); });
  $('#authGo').onclick=doAuth;
  $('#fPass').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();doAuth();}});
  $('#fUser').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();$('#fPass').focus();}});
  $('#chipProfile').onclick=()=>goScreen('scProfile');
  document.querySelectorAll('#navStrip .nv').forEach(b=>{ b.onclick=()=>goScreen(b.dataset.go); });
  $('#fSearch').addEventListener('input',onSearchInput);
  $('#crewCreateBtn').onclick=createCrew;
  $('#crewLeaveBtn').onclick=async()=>{
    /* say what really happens: the owner's seat passes to another member, and the crew only closes when it is empty */
    const n=((CREW.crew&&CREW.crew.members)||[]).length;
    const msg=(n>1)
      ? 'هتسيب الشلة. لو إنت صاحبها، الملك هيتنقل لواحد من الأعضاء، والشلة هتفضل شغالة. متأكد؟'
      : 'هتسيب الشلة، وهي لوحدك فالشلة هتتقفل. متأكد؟';
    const ok=await askConfirm('سيب الشلة',msg,'سيب','بلاش'); if(ok) leaveCrew();
  };
  $('#crewJoinBtn').onclick=()=>{ const nm=($('#crewJoinName').value||'').trim(); if(nm.length<2){toast('اكتب اسم الشلة');return;} joinCrew(null,nm); };
  $('#crewRideBtn').onclick=()=>{ startFlight(); };
  const rj1=$('#rideJoinBtn'), rj2=$('#rideJoinBtn2');
  if(rj1) rj1.onclick=rideJoinServer;
  if(rj2) rj2.onclick=rideJoinServer;
  $('#pSave').onclick=saveName;
  $('#pBack').onclick=()=>showScreen('scHome');
  $('#pOut').onclick=doLogout;
  const pab=$('#pAdmin'); if(pab) pab.onclick=function(){ goScreen('scAdmin'); };
  const cmb=$('#chipMsg'); if(cmb) cmb.onclick=function(){ goScreen('scMessages'); };
  const nbt=$('#notifBtn'); if(nbt) nbt.onclick=enablePush;
  const abk=$('#admBack'); if(abk) abk.onclick=function(){ goScreen('scProfile'); };
  const acb=$('#acBack'); if(acb) acb.onclick=function(){ ADM.tab='crews'; goScreen('scAdmin'); };
  const arb=$('#arBack'); if(arb) arb.onclick=function(){ ADM.tab='rides'; goScreen('scAdmin'); };
  document.querySelectorAll('#admTabs .tab').forEach(function(t){ t.onclick=function(){ ADM.tab=t.dataset.tab; renderAdmin(); }; });
  const aq=$('#admQ'); if(aq) aq.addEventListener('input',function(){ ADM.q=aq.value; renderAdmUsers(); });
}
async function initAuth(){
  captureAccountMarkup(); wireAuth();
  const ok=await refreshMe();
  if(!ok) resetAccountState();
  showScreen(ok?'scHome':'scAuth');
  if(ok){ setNav('scHome'); drawHero(); startAccountPoll(); loadInbox(false); await loadCrew(); }
  drawAuthHero();
  setTimeout(drawAuthHero,320); setTimeout(drawAuthHero,1050);
  addEventListener('resize',()=>{ if($('#scAuth').classList.contains('on')) drawAuthHero(); });
}
function drawAuthHero(){
  const c=$('#authCanvas'); if(!c||!c.clientWidth) return;
  try{ renderScene(c.getContext('2d'),480,180,{p:.42,t:1.4,theme:ROUTES[0].theme,horizon:120,plane:true,yoff:-24}); }catch(e){}
}

/* ---- avatars ---- */
const AVATARS=[
  // humans: [id, name, skin, hair, shirt, style, extra]
  ['boy_omar','عمر','#e0ac80','#2b1c14','#63d2ff','cap','none'],
  ['boy_ziad','زياد','#f0c8a0','#1e1710','#5fe3c0','short','none'],
  ['boy_ali','علي','#e8b48c','#3a2418','#ffb36b','short','beard'],
  ['boy_hazem','حازم','#d9a273','#241a12','#ff8f4d','fade','none'],
  ['boy_karim','كريم','#c98f63','#120d09','#f2a93b','curly','none'],
  ['boy_youssef','يوسف','#eec6a0','#4a2a12','#8f7cff','beanie','none'],
  ['boy_tarek','طارق','#b97f52','#1a1208','#63d2ff','short','glasses'],
  ['boy_adel','عادل','#e0ac80','#2b1c14','#f5efe3','fade','freckles'],
  ['boy_samir','سمير','#d9a273','#3a2418','#5fe3c0','curly','beard'],
  ['boy_nader','نادر','#e8b48c','#1e1710','#ff6b8a','headband','none'],
  ['girl_nour','نور','#f0c8a0','#3a2418','#ff8fb1','long','none'],
  ['girl_salma','سلمى','#e8b48c','#5a2f1a','#f2a93b','pony','none'],
  ['girl_layla','ليلى','#f5d3a8','#7a4a1f','#c9a0ff','long','glasses'],
  ['girl_dina','دينا','#eec6a0','#2b1c14','#5fe3c0','pony','freckles'],
  ['girl_mariam','مريم','#e0ac80','#120d09','#63d2ff','buns','none'],
  ['girl_farida','فريدة','#c98f63','#1a1208','#ffb36b','curly','none'],
  ['girl_heba','هبة','#f0c8a0','#5a2f1a','#8f7cff','long','none'],
  ['girl_aya','آية','#eec6a0','#3a2418','#f5efe3','buns','none'],
  ['hijab_mona','منى','#eec6a0','#c94f6d','#f5efe3','hijab','none'],
  ['hijab_hana','هنا','#f0c8a0','#2f6f8f','#f5efe3','hijab','none'],
  ['hijab_sara','سارة','#e8b48c','#7a4a1f','#f5efe3','hijab','none'],
  ['hijab_nesma','نسما','#d9a273','#8f4a7a','#f5efe3','hijab','glasses'],
  // mascots keep their own look
  ['pilot','كابتن','#f0b98a','#233140','#f2a93b','mascot','pilot'],
  ['student','طالب','#e8b48c','#2b1c14','#63d2ff','mascot','student'],
  ['cat','قط','#f5d3a8','#c98b3a','#f5efe3','mascot','cat'],
  ['fox','ثعلب','#ff9a4d','#c9541f','#fff2da','mascot','fox'],
  ['astro','رائد','#dfe9f5','#3e6482','#5fe3c0','mascot','astro'],
  ['chef','شيف','#f0b98a','#233140','#ffffff','mascot','chef'],
  ['ninja','نينجا','#e3c9a6','#16263d','#ff6b8a','mascot','ninja'],
  ['robot','روبوت','#aec1d4','#73879c','#63d2ff','mascot','robot']
];
function drawMascot(x,px,a,id){
  const shirt=a[4]||'#f2a93b', hair=a[3]||'#233140';
  px(0,0,16,16,'#0e1a2b');
  px(2,12,12,4,'#1b2e45'); px(2,12,12,1,shirt);
  px(3,13,2,3,'#16263d'); px(11,13,2,3,'#16263d');
  px(4,3,8,9,a[2]);
  if(id==='cat'){ px(3,1,3,3,hair); px(10,1,3,3,hair); px(4,2,8,2,hair); }
  else if(id==='fox'){ px(3,1,3,3,hair); px(10,1,3,3,hair); px(4,2,8,2,hair); px(6,3,4,1,'#fff2da'); }
  else if(id==='astro'){ px(3,1,10,5,hair); px(3,5,10,1,'#2a4258'); px(5,3,6,2,'#63d2ff'); }
  else if(id==='robot'){ px(3,1,10,4,hair); px(7,0,2,1,shirt); px(5,3,6,2,'#0e1a2b'); }
  else if(id==='chef'){ px(3,0,10,4,'#ffffff'); px(4,3,8,1,'#e7e0d2'); }
  else if(id==='ninja'){ px(3,1,10,6,hair); px(4,6,8,1,'#f5efe3'); }
  else if(id==='student'){ px(4,2,8,2,hair); px(3,3,2,3,hair); px(11,3,2,3,hair); px(5,11,6,1,shirt); }
  else { // pilot: leather cap, goggles pushed up, amber band
    px(3,0,10,4,'#233140'); px(2,2,12,2,'#1a2635'); px(2,4,12,1,'#0e1a2b');
    px(5,1,6,1,'#f2a93b');
    px(4,3,3,2,'#63d2ff'); px(9,3,3,2,'#63d2ff'); px(7,3,2,1,'#2a4258');
    px(3,1,1,2,'#2e3f52'); px(12,1,1,2,'#2e3f52');
  }
  if(id==='robot'){ px(5,6,2,2,'#63d2ff'); px(9,6,2,2,'#63d2ff'); }
  else if(id==='ninja'){ }
  else { px(6,7,1,2,'#0e1a2b'); px(9,7,1,2,'#0e1a2b'); }
  if(id==='cat') px(7,9,2,1,'#c9541f');
  if(id==='fox') px(7,9,2,1,'#0e1a2b');
}
function drawAvatar(cv,id,size){
  const S=size||34; cv.width=S; cv.height=S;
  const a=AVATARS.find(x=>x[0]===id)||AVATARS[0];
  const x=cv.getContext('2d'); x.imageSmoothingEnabled=false;
  const u=S/16;
  const px=(gx,gy,gw,gh,c)=>{x.fillStyle=c;x.fillRect(Math.round(gx*u),Math.round(gy*u),Math.max(1,Math.round(gw*u)),Math.max(1,Math.round(gh*u)));};
  if(a[5]==='mascot'){ drawMascot(x,px,a,a[6]||a[0]); return; }
  const skin=a[2], hair=a[3], shirt=a[4], style=a[5], extra=a[6]||'none';
  const shade=(hex,k)=>{const n=parseInt(hex.slice(1),16);const r=Math.round(((n>>16)&255)*(1-k)),g=Math.round(((n>>8)&255)*(1-k)),b=Math.round((n&255)*(1-k));return '#'+((1<<24)+(r<<16)+(g<<8)+b).toString(16).slice(1);};
  const skinD=shade(skin,.18), skinDD=shade(skin,.34), hairD=shade(hair,.35), shirtD=shade(shirt,.30), shirtL=shade(shirt,-0.18);
  // backdrop
  px(0,0,16,16,'#132234');
  px(0,0,16,1,'#1a2c42'); px(0,15,16,1,'#0d1826');
  // shoulders (trapezoid, so it reads as a body not a band)
  px(4,12,8,1,shirtL);
  px(2,13,12,1,shirt);
  px(1,14,14,2,shirt);
  px(1,15,14,1,shirtD);
  px(2,14,2,2,shirtD); px(12,14,2,2,shirtD);
  px(6,13,4,1,shirtD);                       // collar
  // neck
  px(7,11,2,1,skinD);
  // head
  px(3,2,10,10,skin);
  px(3,11,10,1,skinD);
  px(2,5,1,3,skinD); px(13,5,1,3,skinD);           // ears
  // hair
  if(style==='short'){ px(3,1,10,3,hair); px(2,3,2,3,hair); px(12,3,2,3,hair); px(4,4,1,1,hair); px(11,4,1,1,hair); }
  else if(style==='fade'){ px(3,1,10,2,hair); px(2,3,2,2,hairD); px(12,3,2,2,hairD); px(4,3,2,1,hair); px(10,3,2,1,hair); }
  else if(style==='curly'){ px(3,1,10,3,hair); px(1,0,4,3,hair); px(6,0,4,2,hair); px(11,0,4,3,hair); px(2,3,1,3,hair); px(13,3,1,3,hair); }
  else if(style==='cap'){ px(2,1,12,3,shirt); px(1,4,14,2,shirt); px(2,2,12,1,shirtL); px(1,6,14,1,shirtD); }
  else if(style==='beanie'){ px(2,0,12,4,hair); px(2,4,12,1,hairD); px(2,5,1,2,hair); px(13,5,1,2,hair); px(3,1,10,1,shade(hair,-0.12)); }
  else if(style==='headband'){ px(3,1,10,3,hair); px(2,3,2,4,hair); px(12,3,2,4,hair); px(3,3,10,1,shirt); }
  else if(style==='pony'){ px(3,1,10,3,hair); px(2,3,1,4,hair); px(13,3,1,3,hair); px(14,4,2,6,hair); px(14,9,2,1,hairD); }
  else if(style==='buns'){ px(3,1,10,3,hair); px(2,3,2,3,hair); px(12,3,2,3,hair); px(1,1,3,3,hair); px(12,1,3,3,hair); px(2,2,1,1,hairD); px(13,2,1,1,hairD); }
  else if(style==='long'){ px(3,1,10,3,hair); px(2,3,2,10,hair); px(12,3,2,10,hair); px(2,12,2,1,hairD); px(12,12,2,1,hairD); px(4,4,1,1,hairD); }
  else if(style==='hijab'){ px(2,0,12,5,hair); px(1,4,2,9,hair); px(13,4,2,9,hair); px(2,12,12,3,hair); px(3,14,10,1,hairD);
                            px(3,1,10,1,shade(hair,-0.14)); px(4,5,8,7,skin); px(3,5,1,7,hair); px(12,5,1,7,hair); px(4,11,8,1,skinD); }
  // eyes: a single dark pixel each, spaced wide, so the face reads friendly at 22px
  if(extra==='glasses'){
    px(4,5,3,1,'#22323f'); px(9,5,3,1,'#22323f');
    px(4,6,1,1,'#22323f'); px(6,6,1,1,'#22323f');
    px(9,6,1,1,'#22323f'); px(11,6,1,1,'#22323f');
    px(5,6,1,1,'#1b2e45'); px(10,6,1,1,'#1b2e45');
    px(7,5,2,1,'#22323f');
  } else {
    px(5,6,1,1,'#1b2e45'); px(10,6,1,1,'#1b2e45');
    px(5,5,1,1,shade(skin,.22)); px(10,5,1,1,shade(skin,.22));
  }
  px(8,7,1,1,skinDD);                                // nose
  if(extra==='freckles'){ px(4,8,1,1,skinDD); px(11,8,1,1,skinDD); px(6,8,1,1,skinDD); px(9,8,1,1,skinDD); }
  if(extra==='beard'){ px(3,8,1,3,hair); px(12,8,1,3,hair); px(4,11,8,1,hair); px(5,9,6,1,hair); px(7,10,2,1,shade(skin,.5)); }
  else { px(7,9,2,1,shade(skin,.5)); px(6,8,1,1,shade(skin,.3)); px(9,8,1,1,shade(skin,.3)); }
  px(3,2,1,9,'rgba(255,255,255,0.08)');              // rim light
}
const __avCache={};
function avatarCache(id,size){ const k=id+'|'+size; if(__avCache[k]) return __avCache[k];
  const c=document.createElement('canvas'); drawAvatar(c,id,size); __avCache[k]=c; return c; }
function avatarCanvas(id,size){const c=document.createElement('canvas');drawAvatar(c,id,size||34);return c;}
function un(u){return '<bdi dir="ltr">@'+esc(u)+'</bdi>';}
function unt(u){return '\u2068@'+(u==null?'':u)+'\u2069';}
function cln(v){ return String(v==null?'':v).replace(/[\u0000-\u001F\u007F]/g,'').trim(); }
function cmins(v){ var n=Math.round(Number(v)); if(!isFinite(n)) n=25; return Math.min(240,Math.max(1,n)); }
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));}

/* ---- friends ---- */
const SOC={friends:[],incoming:[],outgoing:[],search:[],searching:false};
function prow(p,actions){
  const row=document.createElement('div'); row.className='prow';
  row.appendChild(avatarCanvas(p.avatar,34));
  const m=document.createElement('div'); m.className='pmeta';
  m.innerHTML='<b>'+esc(p.name)+'</b><span>'+un(p.username)+' · '+ar(p.trips)+' '+pl(p.trips,'رحلة مكتملة','رحلتين مكتملتين','رحلات مكتملة')+'</span>';
  row.appendChild(m);
  const act=document.createElement('div'); act.className='pact';
  (actions||[]).forEach(a=>{
    const b=document.createElement('button'); b.className=(a.mini?'minibtn ':'btn ')+(a.ghost?'ghost ':'')+(a.mini?'':'small'); b.textContent=a.label;
    if(a.fn) b.onclick=a.fn; else { b.disabled=true; b.style.opacity='.55'; }
    act.appendChild(b);
  });
  row.appendChild(act);
  return row;
}
function section(wrap,title,rows,emptyText){
  wrap.innerHTML='';
  if(!rows.length){ if(emptyText){const e=document.createElement('div');e.className='empty';e.textContent=emptyText;wrap.appendChild(e);} return; }
  if(title){const h=document.createElement('div');h.className='sechead';h.textContent=title;wrap.appendChild(h);}
  const list=document.createElement('div'); list.className='list';
  rows.forEach(r=>list.appendChild(r));
  wrap.appendChild(list);
}
function renderFriends(){
  const sw=$('#fSearchWrap');
  const sq=(SOC.q||'').trim();
  if(SOC.search.length){
    section(sw,'نتائج البحث',SOC.search.map(p=>prow(p,[{label:p.rel==='friends'?'صاحبك':(p.rel==='outgoing'?'اتبعت':(p.rel==='incoming'?'وافق':'إضافة')),
      fn:p.rel==='friends'||p.rel==='outgoing'?null:()=>quickAdd(p)}])),'');
  } else if(sq.length>=2 && SOC.searching){ sw.innerHTML='<div class="empty">بندوّر…</div>'; }
  else if(sq.length>=2){ sw.innerHTML='<div class="empty">مفيش حد بالاسم ده — جرّب اليوزر زي ما هو مكتوب.</div>'; }
  else sw.innerHTML='';
  const reqs=SOC.incoming.map(p=>prow(p,[
      {label:'موافق',fn:()=>respondFriend(p.username,true)},
      {label:'بلاش',ghost:true,fn:()=>respondFriend(p.username,false)}]))
    .concat(SOC.outgoing.map(p=>prow(p,[{label:'مستني',ghost:true,fn:()=>removeFriend(p.username,p.name)}])));
  if(reqs.length) section($('#fReqWrap'),'طلبات الصداقة',reqs,'');
  else $('#fReqWrap').innerHTML='';
  section($('#fListWrap'),'',SOC.friends.map(p=>prow(p,[{label:'شيل',ghost:true,fn:()=>removeFriend(p.username,p.name)}])),
    'لسه مفيش صحاب. دوّر على يوزر فوق وابعتله طلب.');
}
async function loadFriends(force){
  if(!AUTH.token) return;
  if(!force && SOC.at && (Date.now()-SOC.at)<MSG_TTL_MS && (SOC.friends||[]).length){ renderFriends(); return; }
  try{ const r=await rpc('sekka_friends',{p_token:AUTH.token});
    if(r.error) return;
    SOC.friends=r.friends||[]; SOC.incoming=r.incoming||[]; SOC.outgoing=r.outgoing||[];
    SOC.at=Date.now();
    renderFriends();
  }catch(e){
    if(e===SESSION_CHANGED) return;
    const w=$('#fListWrap');
    if(w&&!w.children.length){ w.innerHTML=''; const n=document.createElement('div'); n.className='empty';
      n.textContent='مش قادر أوصل بالسيرفر — اتأكد من النت وجرب تاني.'; w.appendChild(n); }
  }
}
/* ---- messages: friend requests, friends riding, my crew riding ---- */
const MSG={reqs:[],friend:[],crew:[],resolved:[],accepted:[],unseen:0,items:[],at:0,gone:[]};
const MSG_TTL_MS=12000;
const MSG_KEEP_MS=24*3600*1000;
function msgKeyName(){ return 'sekka.msgs.'+(((AUTH.user&&AUTH.user.username)||'anon')); }
function msgStore(){ try{ return JSON.parse(localStorage.getItem(msgKeyName())||'{}')||{}; }catch(e){ return {}; } }
function msgStoreSet(o){ try{ localStorage.setItem(msgKeyName(),JSON.stringify(o)); }catch(e){} }
function msgMarkRead(key){
  if(!key) return;
  const st=msgStore(); st.read=st.read||{}; st.read[key]=1;
  st.items=(st.items||[]).map(it=>it.key===key?Object.assign({},it,{read:true}):it);
  msgStoreSet(st);
  MSG.items=MSG.items.map(it=>it.key===key?Object.assign({},it,{read:true}):it);
}
function relTime(ms){
  const d=Math.max(0,Date.now()-(ms||Date.now())); const m=Math.floor(d/60000);
  if(m<1) return 'دلوقتي';
  if(m===1) return 'من دقيقة';
  if(m===2) return 'من دقيقتين';
  if(m<60) return 'من '+m+' '+(m<=10?'دقايق':'دقيقة');
  const h=Math.floor(m/60);
  if(h===1) return 'من ساعة';
  if(h===2) return 'من ساعتين';
  if(h<24) return 'من '+h+' '+(h<=10?'ساعات':'ساعة');
  const dd=Math.floor(h/24);
  if(dd===1) return 'امبارح';
  if(dd===2) return 'من يومين';
  return 'من '+dd+' '+(dd<=10?'أيام':'يوم');
}
function itemLeft(it){
  if(it.left==null) return null;
  const el=(Date.now()-(it.fetched||it.at||Date.now()))/1000;
  return Math.max(0, it.left-el);
}
function itemExpired(it){
  if(it.kind==='req') return false;
  if(it.gone) return true;
  const l=itemLeft(it);
  return l!=null && l<=0;
}
/* a tombstone is keyed on the account id. The username list is only a fallback for old rows that
   carry no id, because signup lets a new person take a name a deleted account used. The server only
   answers about the ids and names this inbox already holds, never the whole gone list. */
function goneIs(username,uid){
  const ids=MSG.goneIds||[], names=MSG.gone||[];
  return uid?(ids.indexOf(uid)>=0):(!!username&&names.indexOf(username)>=0);
}
async function loadInbox(markSeen,force){
  if(!AUTH.token) return;
  if(!force && MSG.at && (Date.now()-MSG.at)<MSG_TTL_MS && MSG.items.length) { renderMessages(); paintMsgBadge(); return; }
  try{
    const r=await rpc('sekka_inbox',{p_token:AUTH.token});
    if(r&&r.error) return;
    try{
      /* only ask about the senders this inbox already shows, so the server never ships the whole gone list */
      const gIds=[], gNames=[];
      const pushG=function(o){ if(!o) return; if(o.uid) gIds.push(o.uid); if(o.username) gNames.push(o.username); };
      (r.requests||[]).forEach(pushG);
      ((msgStore().items)||[]).forEach(function(it){ pushG(it.data); });
      const gg=await rpc('sekka_gone_check',{p_token:AUTH.token,p_ids:gIds,p_names:gNames});
      MSG.gone=(gg&&gg.gone)||[]; MSG.goneIds=(gg&&gg.gone_ids)||[];
    }catch(e){if(e===SESSION_CHANGED) return;}
    const now=Date.now();
    const st=msgStore(); const read=st.read||{}; const old=st.items||[];
    const cur=[];
    (r.requests||[]).forEach(q=>cur.push({key:'req:'+q.id,kind:'req',data:q,at:Date.parse(q.sent_at)||now}));
    (r.friend_rides||[]).forEach(q=>cur.push({key:'fr:'+q.ride_id,kind:'friend',data:q,at:Date.parse(q.started_at||'')||now,left:q.left,fetched:now}));
    (r.crew_rides||[]).forEach(q=>cur.push({key:'cr:'+q.ride_id,kind:'crew',data:q,at:Date.parse(q.started_at||'')||now,left:q.left,fetched:now}));
    /* an answered request keeps the same key as the pending row it replaces, so the row resolves in place */
    (r.resolved||[]).forEach(q=>cur.push({key:'req:'+q.id,kind:'resolved',data:q,at:Date.parse(q.resolved_at)||now}));
    (r.accepted_by||[]).forEach(q=>cur.push({key:'acc:'+q.id,kind:'accepted',data:q,at:Date.parse(q.resolved_at)||now}));
    cur.forEach(it=>{ it.read=!!read[it.key]; });
    cur.forEach(it=>{ if(it.kind==='resolved') it.read=true; });
    const keep=[];
    old.forEach(it=>{
      if(cur.some(x=>x.key===it.key)) return;
      /* answered requests and acceptances are server history only: when the server stops sending
         them the row must go, never linger from the local store as a stale «اترفض» */
      if(it.kind==='resolved'||it.kind==='accepted') return;
      if(now-(it.at||now)>MSG_KEEP_MS) return;
      if(!it.read && it.kind==='req'){
        const dd=it.data||{};
        if(goneIs(dd.username,dd.uid)){ it.read=true; it.gone=true; keep.push(it); }
        return;
      }
      if(!it.read && it.kind!=='req'){ it.gone=true; it.read=true; }
      keep.push(it);
    });
    MSG.items=cur.concat(keep);
    MSG.reqs=MSG.items.filter(it=>it.kind==='req'&&!it.read).map(it=>Object.assign({},it.data,{_key:it.key,_at:it.at}));
    MSG.friend=MSG.items.filter(it=>it.kind==='friend'&&!it.read).map(it=>Object.assign({},it.data,{_key:it.key,_at:it.at}));
    MSG.crew=MSG.items.filter(it=>it.kind==='crew'&&!it.read).map(it=>Object.assign({},it.data,{_key:it.key,_at:it.at}));
    MSG.resolved=MSG.items.filter(it=>it.kind==='resolved').map(it=>Object.assign({},it.data,{_key:it.key,_at:it.at}));
    MSG.accepted=MSG.items.filter(it=>it.kind==='accepted').map(it=>Object.assign({},it.data,{_key:it.key,_at:it.at}));
    MSG.unseen=(r.unseen||0);

    MSG.reqs=(MSG.reqs||[]).filter(q=>!goneIs(q.username,q.uid));
    MSG.at=Date.now();
    renderMessages(); paintMsgBadge();
    msgStoreSet({read:read,items:MSG.items.map(it=>({key:it.key,kind:it.kind,data:it.data,at:it.at,read:it.read,left:it.left,fetched:it.fetched,gone:it.gone}))});
    if(markSeen && MSG.unseen>0){
      const epoch=AUTH.epoch, token=AUTH.token;
      rpc('sekka_inbox_seen',{p_token:token}).then(async()=>{
        if(!sessionActive(epoch)) return;
        try{ const rr=await rpc('sekka_inbox',{p_token:token}); if(!sessionActive(epoch)) return; MSG.unseen=(rr&&rr.unseen!=null)?rr.unseen:0; }catch(e){ if(!sessionActive(epoch)) return; MSG.unseen=0; }
        paintMsgBadge();
      }).catch(()=>{});
    }
  }catch(e){}
}
function paintMsgBadge(){
  const b=$('#msgBadge'); if(!b) return;
  const n=MSG.unseen||0;
  b.textContent=n>9?'9+':String(n);
  b.style.display=n>0?'inline-block':'none';
}
function mmss(sec){
  const s=Math.max(0,Math.floor(sec||0));
  return '<span class="keep">فاضل <span dir="ltr" class="num">'+String(Math.floor(s/60))+'</span>:<span dir="ltr" class="num">'+String(s%60).padStart(2,'0')+'</span></span>';
}
function msgRow(o,actions){
  const card=document.createElement('div'); card.className='mcard'+(o.dim?' dim':'');
  const top=document.createElement('div'); top.className='mtop';
  top.appendChild(avatarCanvas(o.avatar||'pilot',34));
  const m=document.createElement('div'); m.className='pmeta';
  m.innerHTML='<b>'+esc(o.name||'')+'</b><div class="msub">'+(o.sub||'')+'</div>';
  top.appendChild(m);
  card.appendChild(top);
  if(o.tag){ const t=document.createElement('div'); t.className='mtag'+(o.tagExp?' exp':''); t.textContent=o.tag; card.appendChild(t); }
  if(o.time){ const tm=document.createElement('div'); tm.className='mtime'; tm.textContent=o.time; card.appendChild(tm); }
  if(actions&&actions.length){
    const act=document.createElement('div'); act.className='mact';
    actions.forEach(a=>{
      const b=document.createElement('button'); b.className='btn small'+(a.ghost?' ghost':''); b.textContent=a.label; b.onclick=a.fn; act.appendChild(b);
    });
    card.appendChild(act);
  }
  return card;
}
function renderMessages(){
  const rw=$('#msgReqWrap'), fw=$('#msgFriendWrap'), cw=$('#msgCrewWrap'), rdw=$('#msgReadWrap'), em=$('#msgEmpty');
  if(!rw||!fw||!cw) return;
  const isGone=goneIs;
  const dead=(sub,t)=>({name:'حساب محذوف',avatar:'pilot',sub:sub,time:t,dim:true,tag:'حساب محذوف',tagExp:true});
  const acceptedRows=(MSG.accepted||[]).map(q=>isGone(q.username,q.uid)
    ? msgRow(dead('الحساب ده اتشال',relTime(q._at)),[])
    : msgRow({name:q.name,avatar:q.avatar,sub:un(q.username)+' قبل طلب صداقتك',time:relTime(q._at),
        tag:'بقيتوا صحاب'},[]));
  const resolvedRows=(MSG.resolved||[]).map(q=>isGone(q.username,q.uid)
    ? msgRow(dead('الحساب ده اتشال',relTime(q._at)),[])
    : msgRow({name:q.name,avatar:q.avatar,sub:un(q.username)+' بعتلك طلب صداقة',time:relTime(q._at),dim:true,
        tag:(q.status==='accepted'?'اتقبل':'اترفض')},[]));
  section(rw,'طلبات الصداقة',MSG.reqs.map(q=>isGone(q.username,q.uid)
    ? msgRow(dead('الحساب ده اتشال، الطلب ملغي',relTime(q._at)),[])
    : msgRow(
    {name:q.name,avatar:q.avatar,sub:un(q.username)+' بعتلك طلب صداقة',time:relTime(q._at)},
    [{label:'موافق',fn:()=>respondFriend(q.username,true,q._key)},{label:'بلاش',ghost:true,fn:()=>respondFriend(q.username,false,q._key)}]
  )).concat(acceptedRows).concat(resolvedRows),'');
  section(fw,'صحابك في رحلة',MSG.friend.map(q=>isGone(q.username,q.uid)
    ? msgRow(dead('من '+esc(q.from)+' لـ '+esc(q.to),relTime(q._at)),[])
    : msgRow(
    {name:q.name,avatar:q.avatar,sub:'من '+esc(q.from)+' لـ '+esc(q.to)+' · '+mmss(q.left),time:relTime(q._at)},
    [{label:'انضم ليه',fn:()=>joinFriendRide(q.ride_id,q._key)}]
  )),'');
  section(cw,'شلتك في رحلة',MSG.crew.map(q=>isGone(q.username,q.uid)
    ? msgRow(dead('من '+esc(q.from)+' لـ '+esc(q.to),relTime(q._at)),[])
    : msgRow(
    {name:q.crew_name||'شلتك',avatar:q.avatar,sub:esc(q.name||'')+' من '+esc(q.from)+' لـ '+esc(q.to)+' · '+mmss(q.left),time:relTime(q._at)},
    [{label:'انضم ليه',fn:()=>joinFriendRide(q.ride_id,q._key)}]
  )),'');
  /* read history: stays in place, dimmed, no actions */
  const readItems=MSG.items.filter(it=>it.read&&it.kind!=='resolved'&&it.kind!=='accepted').sort((a,b)=>(b.at||0)-(a.at||0));
  if(rdw) section(rdw,'مقروء',readItems.map(it=>{
    const q=it.data||{}; const exp=itemExpired(it);
    const who=(isGone(q.username,q.uid))?{name:'حساب محذوف',avatar:'pilot',sub:(it.kind==='req')?'الحساب اتشال، والطلب اتقفل':'رحلة من حساب اتشال'}
      :(it.kind==='req')?{name:q.name,avatar:q.avatar,sub:un(q.username)+' بعتلك طلب صداقة'}
      :(it.kind==='crew')?{name:q.crew_name||'شلتك',avatar:q.avatar,sub:esc(q.name||'')+' من '+esc(q.from)+' لـ '+esc(q.to)}
      :{name:q.name,avatar:q.avatar,sub:'من '+esc(q.from)+' لـ '+esc(q.to)};
    return msgRow({name:who.name,avatar:who.avatar,sub:who.sub,time:relTime(it.at),dim:true,
      tag:exp?'انتهت الصلاحية':'مقروء',tagExp:exp});
  }),'');
  const any=MSG.reqs.length+MSG.friend.length+MSG.crew.length+readItems.length+(MSG.accepted||[]).length+(MSG.resolved||[]).length;
  em.style.display=any?'none':'block';
}
/* ---- web push: permission, subscription, notification bar ---- */
const VAPID_PUB='BLiAs-ONV6mJkCgd39gnxIjiWF1eO4nXgs4qV8qBO3jljRvCHHDIVI-F7QQOVhtgkqkY2E4guWC1uh6xj8MXM_s';
const PUSH_FN='https://tlonjsputkfyeybuwlbo.supabase.co/functions/v1/push-send';
let PUSH_FAIL=null;   // {kind:'perm'|'sw'|'sub'|'private', reason:'...'}
let PUSH_SUBS=null;   // server truth: rows this user has in sekka_push_subs (null = not asked yet)
let PUSH_BUSY=false;
function u8(b64){ const pad='='.repeat((4-b64.length%4)%4); const s=(b64+pad).replace(/-/g,'+').replace(/_/g,'/');
  const raw=atob(s); const out=new Uint8Array(raw.length); for(let i=0;i<raw.length;i++) out[i]=raw.charCodeAt(i); return out; }
function pushEnv(){
  const ua=navigator.userAgent||'';
  const isIOS=/iPad|iPhone|iPod/.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  const webview=/(FBAN|FBAV|FB_IAB|Instagram|Line\/|WhatsApp|Snapchat|Pinterest|MicroMessenger|Telegram|musical_ly|TikTok|GSA\/)/i.test(ua)
    ||(isIOS && !/Safari\//.test(ua) && !/CriOS|FxiOS|EdgiOS/.test(ua));
  const standalone=(navigator.standalone===true)||!!(window.matchMedia&&window.matchMedia('(display-mode: standalone)').matches);
  const m=ua.match(/OS (\d+)[_.](\d+)/);
  return {ua,isIOS,webview,standalone,iosVer:m?parseFloat(m[1]+'.'+m[2]):null,
    hasNotif:typeof Notification!=='undefined',
    hasSW:'serviceWorker' in navigator,
    hasPush:typeof PushManager!=='undefined'};
}
/* what the browser can do right now, in the order that decides the message */
function pushState(){
  if(window.__pushSim) return window.__pushSim;          // test hook, used by the QA page
  const e=pushEnv();
  if(!e.hasNotif||!e.hasSW||!e.hasPush) return e.webview?'webview':'old';
  if(e.webview) return 'webview';
  if(e.isIOS&&!e.standalone) return 'ios_home';
  if(e.isIOS&&e.iosVer!==null&&e.iosVer<16.4) return 'ios_old';
  if(PUSH_FAIL&&PUSH_FAIL.kind==='private') return 'private';
  if(PUSH_FAIL&&PUSH_FAIL.kind==='sw') return 'sw_fail';
  if(PUSH_FAIL&&PUSH_FAIL.kind==='sub') return 'sub_fail';
  if(PUSH_FAIL&&PUSH_FAIL.kind==='perm') return 'perm_fail';
  if(Notification.permission==='denied') return 'denied';
  if(PUSH_SUBS===0) return (Notification.permission==='granted')?'no_sub':'ask';
  if(Notification.permission==='granted') return 'granted';
  return 'ask';
}
const PUSH_TEXT={
  webview:'إنت فاتح اللينك جوه تطبيق (واتساب أو انستجرام أو تليجرام). الإشعارات مش بتشتغل جوه التطبيقات دي — اضغط على النقط اللي فوق واختار «افتح في المتصفح»، أو انسخ اللينك وافتحه في Chrome، وعلى الآيفون في Safari.',
  old:'المتصفح ده قديم ومش بيدعم الإشعارات. حدّثه أو افتح سكة من Chrome.',
  ios_home:'على الآيفون الإشعارات بتشتغل بس لما سكة تبقى على الشاشة الرئيسية. زرار المشاركة ⬆️ ← «إضافة للشاشة الرئيسية»، وبعدين فعّلها من هناك.',
  ios_old:'نظام الآيفون عندك أقدم من 16.4، والإشعارات محتاجة 16.4 أو أحدث. حدّث النظام وجرّب تاني.',
  private:'الإشعارات مش بتشتغل في الوضع الخاص (Incognito). افتح سكة في نافذة عادية.',
  denied:'الإشعارات مقفولة من المتصفح، والزرار مش هيسأل تاني. افتح إعدادات الموقع (القفل اللي جنب العنوان) → الإشعارات → اسمح، وبعدين ارجع هنا.',
  ask:'الإشعارات مش مفعّلة، فعّلها عشان يوصلك الانفايت',
  granted:'الإشعارات شغالة على الجهاز ده',
  sw_fail:'المتصفح موافق على الإشعارات بس مش قادر يشغّل خدمتها. اقفل الصفحة وافتحها تاني، ولو كرر جرّب متصفح تاني.',
  sub_fail:'المتصفح موافق بس مش قادر يسجّل الجهاز. اتأكد من النت وجرّب تاني، ولو كرر حدّث الصفحة.',
  perm_fail:'المتصفح مارضيش يوريني طلب الإشعارات. جرّب تاني من نفس الزرار، ولو كرر افتح سكة في تاب جديد.',
  no_sub:'الإشعارات مسموحة في المتصفح بس الجهاز ده مش مسجّل عندنا، فمفيش إشعار بيوصلك. دوس «فعّلها» تاني عشان يتسجّل.'
};
function setPushFail(kind,reason){ PUSH_FAIL={kind:kind,reason:String(reason||'').slice(0,120)}; renderNotifBar(); }
function renderNotifBar(){
  const bar=$('#notifBar'), tx=$('#notifText'), bt=$('#notifBtn'), rs=$('#notifReason');
  if(!bar||!tx||!bt) return;
  const st=pushState();
  if(st==='granted'){ bar.style.display='none'; return; }
  bar.style.display='flex';
  tx.textContent=PUSH_TEXT[st]||PUSH_TEXT.ask;
  bt.style.display=(st==='ask'||st==='no_sub')?'':'none';
  if(rs) rs.textContent=(PUSH_FAIL&&PUSH_FAIL.reason)?('السبب: '+PUSH_FAIL.reason):'';
}
async function pushReg(){
  if(!('serviceWorker' in navigator)) throw new Error('no_service_worker');
  return await navigator.serviceWorker.register('sw.js',{scope:'./'});
}
async function pushSubscribe(reg,epoch){
  let sub=await reg.pushManager.getSubscription();
  if(!sessionActive(epoch)) throw SESSION_CHANGED;
  if(!sub) sub=await reg.pushManager.subscribe({userVisibleOnly:true, applicationServerKey:u8(VAPID_PUB)});
  if(!sessionActive(epoch)){ try{ await sub.unsubscribe(); }catch(e){} throw SESSION_CHANGED; }
  const j=sub.toJSON();
  const res=await rpc('sekka_push_sub',{p_token:AUTH.token,p_endpoint:j.endpoint,p_p256dh:(j.keys||{}).p256dh||'',p_auth:(j.keys||{}).auth||''});
  if(res&&res.error) throw new Error('rpc:'+res.error);
  return sub;
}
async function looksPrivate(){
  try{
    if(!navigator.storage||!navigator.storage.estimate) return false;
    const q=await navigator.storage.estimate();
    return (q.quota||0)>0 && (q.quota||0) < 120*1024*1024;
  }catch(e){ return false; }
}
async function pushStatus(){
  if(!AUTH.token) return null;
  try{
    const r=await rpc('sekka_push_status',{p_token:AUTH.token});
    if(r&&typeof r.subs==='number'){ PUSH_SUBS=r.subs; renderNotifBar(); }
    return PUSH_SUBS;
  }catch(e){ return PUSH_SUBS; }
}
async function enablePush(){
  if(PUSH_BUSY || !AUTH.token) return;
  const epoch=AUTH.epoch;
  const st=pushState();
  if(st!=='ask'&&st!=='no_sub'){ renderNotifBar(); return; }
  PUSH_BUSY=true;
  try{
    await pushReset; if(!sessionActive(epoch)) return;
    const privateMode=await looksPrivate(); if(!sessionActive(epoch)) return;
    if(privateMode){ setPushFail('private','quota'); return; }
    if(st==='ask'){
      let p;
      try{ p=await Notification.requestPermission(); }
      catch(err){ if(!sessionActive(epoch)) return; setPushFail('perm',(err&&err.name)||'request_failed'); return; }
      if(!sessionActive(epoch)) return;
      if(p!=='granted'){ setPushFail('perm','permission:'+p); renderNotifBar(); return; }
    }
    let reg;
    try{ reg=await pushReg(); }
    catch(err){ if(!sessionActive(epoch)) return; setPushFail('sw',(err&&err.name)||'register_failed'); return; }
    if(!sessionActive(epoch)) return;
    try{ await pushSubscribe(reg,epoch); }
    catch(err){
      if(!sessionActive(epoch)) return;
      const pm=String((err&&err.message)||'');
      /* the endpoint already belongs to another account on this device: say so, never fake success */
      if(pm.indexOf('taken')>=0){ setPushFail('sub','الجهاز ده متسجل على حساب تاني'); return; }
      setPushFail('sub',((err&&err.name)||'subscribe_failed')+(err&&err.message?(' · '+err.message.slice(0,70)):'')); return;
    }
    await pushStatus(); if(!sessionActive(epoch)) return;
    if(PUSH_SUBS===0){ setPushFail('sub','stored:0'); return; }
    PUSH_FAIL=null;
    renderNotifBar();
    toast('الإشعارات اتفعّلت 🔔');
  } finally { if(sessionActive(epoch)) PUSH_BUSY=false; }
}
async function pushNotify(kind, rideId){
  try{
    if(!AUTH.token) return;
    await fetch(PUSH_FN,{method:'POST',headers:{'Content-Type':'application/json','apikey':AKEY,'Authorization':'Bearer '+AKEY},
      body:JSON.stringify({token:AUTH.token, kind:kind, ride:rideId||null})});
  }catch(e){}
}
async function joinFriendRide(rideId,key){
  const epoch=AUTH.epoch, snap=msgOptimisticRead(key);
  try{
    const r=await rpc('sekka_ride_join_friend',{p_token:AUTH.token,p_ride:rideId});
    if(r&&r.error){ msgRestore(snap); toast(r.error==='not_joinable'?'الرحلة دي مش متاحة':(r.error==='no_ride'?'الرحلة خلصت':'مش عارف')); await loadInbox(false); return; }
    if(r&&r.ride) rideApply(r.ride);
    broadcastRide();
    toast('دخلت الرحلة ✈️');
    await loadInbox(false);
    if(sessionActive(epoch)) goScreen('scHome');
  }catch(e){ if(e===SESSION_CHANGED) return; msgRestore(snap); toast('النت مش راضي يوصل — الرحلة زي ما هي'); }
}
let searchTimer=null;
function onSearchInput(){
  if(!AUTH.token) return; const epoch=AUTH.epoch;
  const q=($('#fSearch').value||'').trim();
  clearTimeout(searchTimer);
  SOC.q=q;
  if(q.length<2){ SOC.search=[]; SOC.searching=false; renderFriends(); return; }
  SOC.searching=true; renderFriends();
  searchTimer=setTimeout(async()=>{
    let list=[];
    try{ const r=await rpc('sekka_friend_search',{p_token:AUTH.token,p_q:q}); list=r.users||[]; }catch(e){ list=[]; }
    if(!sessionActive(epoch)) return;
    SOC.searching=false;
    if((SOC.q||'')!==q) return;            /* a newer keystroke already owns the box */
    SOC.search=list; renderFriends();
  },320);
}
async function quickAdd(p){
  try{ const r=await rpc('sekka_friend_request',{p_token:AUTH.token,p_username:p.username});
    if(r.error){ toast({already_sent:'الطلب اتبعت قبل كده',already_friends:'إنتوا صحاب خلاص',self:'ده إنت',incoming:'عندك طلب منه — رد عليه من الرسائل'}[r.error]||'مش عارف'); return; }
    toast('الطلب اتبعت — مستني موافقته');
    pushNotify('friend_request');
    SOC.search=[]; SOC.q=''; $('#fSearch').value='';
    await loadFriends(true);
  }catch(e){ if(e!==SESSION_CHANGED) toast('النت مش راضي يوصل'); }
}
function msgSnap(){ return {items:MSG.items.slice(), unseen:MSG.unseen}; }
function msgRestore(snap){ MSG.items=snap.items; MSG.unseen=snap.unseen; renderMessages(); paintMsgBadge(); }
function msgOptimisticRead(key){
  const snap=msgSnap();
  if(key){ msgMarkRead(key); }
  MSG.unseen=Math.max(0,(MSG.unseen||0)-1);
  renderMessages(); paintMsgBadge();
  return snap;
}
async function respondFriend(username,accept,key){
  const snap=msgOptimisticRead(key);
  try{ const r=await rpc('sekka_friend_respond',{p_token:AUTH.token,p_username:username,p_accept:accept});
    if(r&&r.error){ msgRestore(snap); toast('السيرفر رفض الطلب — جرب تاني'); return; }
    toast(accept?'بقيتوا صحاب 🎉':'اتشال'); await loadFriends(true); await loadInbox(true,true);
  }catch(e){ if(e===SESSION_CHANGED) return; msgRestore(snap); toast('النت مش راضي يوصل — الطلب زي ما هو'); }
}
async function removeFriend(username,name){
  const label=String(name||username||'').trim();
  const ok=await askConfirm('شيل من الصحاب','هتشيل «'+label+'» من صحابك؟','تمام','بلاش');
  if(!ok) return;
  try{ await rpc('sekka_friend_remove',{p_token:AUTH.token,p_username:username}); await loadFriends(true); }
  catch(e){ toast('مش عارف أشيله دلوقتي، جرّب تاني'); }
}
function renderAvatarGrid(){
  const g=$('#avGrid'); if(!g) return; g.innerHTML='';
  const cur=(AUTH.user&&AUTH.user.avatar)||'pilot';
  AVATARS.forEach(a=>{
    const b=document.createElement('button'); b.className='avopt'+(a[0]===cur?' on':'');
    b.appendChild(avatarCanvas(a[0],38));
    const s=document.createElement('span'); s.textContent=a[1]; b.appendChild(s);
    b.onclick=()=>setAvatar(a[0]);
    g.appendChild(b);
  });
}
async function setAvatar(id){
  try{ const r=await rpc('sekka_avatar_set',{p_token:AUTH.token,p_avatar:id});
    if(r.user){ applyUser(r.user); renderAvatarGrid(); toast('الشخصية اتغيرت'); }
  }catch(e){ if(e!==SESSION_CHANGED) toast('النت مش راضي يوصل'); }
}
function setNav(id){
  document.querySelectorAll('#navStrip .nv').forEach(b=>b.classList.toggle('on',b.dataset.go===id));
}
function goScreen(id){
  if(!AUTH.token){ showScreen('scAuth'); return; }
  showScreen(id); setNav(id);
  if(id==='scFriends') loadFriends();
  if(id==='scMessages'){ loadInbox(true,true); renderNotifBar(); }
  if(id==='scCrew'){ loadFriends().then(loadCrew); }
  if(id==='scProfile'){ applyUser(AUTH.user); renderAvatarGrid(); }
  if(id==='scAdmin'){ if(!isAdmin()){ showScreen('scProfile'); return; } loadAdmin(); }
  if(id==='scAdminRide'){ if(!isAdmin()){ showScreen('scProfile'); return; } }
  if(id==='scHome') drawHero();
}

/* ---- crews ---- */
const CREW={crew:null,list:[]};
/* ---- crew rides: server-backed, survive refresh, visible to the whole crew ---- */
const RIDE={id:null,members:[],count:0,joined:false,from:'',to:'',mins:0,startedAt:0,by:''};
function rideApply(r){
  if(!r){ RIDE.id=null; RIDE.members=[]; RIDE.count=0; RIDE.joined=false; RIDE.from=''; RIDE.to=''; RIDE.mins=0; RIDE.startedAt=0; RIDE.by=''; RIDE.joinable=true; }
  else {
    RIDE.id=r.id; RIDE.members=r.members||[]; RIDE.count=(r.count!=null?r.count:RIDE.members.length);
    RIDE.joined=!!r.joined; RIDE.mine=!!r.mine; RIDE.from=r.from||''; RIDE.to=r.to||''; RIDE.mins=r.mins||0; RIDE.by=r.by||'';
    RIDE.startedAt=r.started_at?new Date(r.started_at).getTime():0;
    RIDE.breakStop=r.break_stop||''; RIDE.breakUntil=r.break_until?new Date(r.break_until).getTime():0;
    RIDE.breakSecs=r.break_secs||0; RIDE.rests=r.rests||[];
    RIDE.joinable=(r.joinable!==false);
  }
  adoptRideRoute();
  syncJoinableUI();
  renderRideBanner(); buildCrew(); rideChannel();
}
/* the joinable switch is only read when a ride starts, so while a ride is live it shows the
   server's own value and is not editable - a toggle that promises nothing is worse than none */
function syncJoinableUI(){
  const c=$('#joinableChk'); if(!c) return;
  c.checked=!!RIDE.joinable;
  c.disabled=!!(RIDE&&RIDE.id);
  updateFriendsHint();
}
function renderCrewRides(){
  const w=$('#crewRides'); if(!w) return;
  const list=(RIDE.crewList||[]);
  w.innerHTML='';
  /* The list includes the current ride when it belongs to this crew. */
  if(!list.length){ const d=document.createElement('div'); d.className='empty';
    d.textContent=(RIDE.id&&RIDE.joined)?'مفيش حد تاني من الشلة في رحلة دلوقتي.':'مفيش حد من الشلة في رحلة دلوقتي.';
    w.appendChild(d); return; }
  list.forEach(r=>{
    const row=document.createElement('div'); row.className='prow';
    const t=document.createElement('div');
    const who=r.by_name||r.by||'';
    const cnt=(r.count!=null?r.count:1);
    t.innerHTML='<div class="mname">'+esc(who)+' في رحلة</div><div class="msub">'+esc(r.from||'')+' → '+esc(r.to||'')+' · <span dir="ltr" class="num">'+ar(cnt)+'</span> راكب · <span dir="ltr" class="num">'+ar(r.mins||0)+'</span> دقيقة</div>';
    row.appendChild(t);
    /* every open ride in the crew is listed now, so each row says what you can do with it
       instead of hiding the ones you cannot join */
    const badge=document.createElement('span'); badge.className='crewbadge';
    if(r.mine){ badge.textContent='إنت في الرحلة'; row.appendChild(badge); }
    else if(r.landed){ badge.className='crewbadge'; badge.textContent='نزلت من الرحلة دي'; row.appendChild(badge); }
    else if(r.joinable===false){ badge.className='crewbadge'; badge.textContent=(cnt>=10?'مليانة':'مقفولة للانضمام'); row.appendChild(badge); }
    else { const b=document.createElement('button'); b.className='btn small'; b.textContent='انضم ليه'; b.onclick=()=>joinRideById(r.id); row.appendChild(b); }
    w.appendChild(row);
  });
}
async function joinRideById(id){
  try{
    const r=await rpc('sekka_ride_join',{p_token:AUTH.token,p_ride:id});
    if(r&&r.error){ toast(r.error==='not_joinable'?'الرحلة دي مش متاحة للشلة':(r.error==='no_ride'?'الرحلة خلصت':'مش عارف')); await rideRefresh(); return; }
    if(r&&r.ride) rideApply(r.ride);
    broadcastRide(); await rideRefresh(); toast('دخلت الرحلة ✈️');
  }catch(e){ if(e!==SESSION_CHANGED) toast('النت مش راضي يوصل'); }
}
function renderRideBanner(){
  const inRide = !!(RIDE.id && RIDE.joined);
  const on = !!(RIDE.id && !RIDE.joined);
  /* a rider who is already in a ride gets a button that opens it, not one that offers to board */
  { const gb=document.getElementById('goBtn'); if(gb) gb.textContent = inRide ? 'افتح الرحلة' : 'اركب الطيارة ✈️'; }
  [['#rideJoined','#rjLine','#rjAv'],['#rideJoined2','#rjLine2','#rjAv2']].forEach(([barSel,lineSel,avSel])=>{
    const bar=document.querySelector(barSel); if(!bar) return;
    bar.classList.toggle('on',inRide);
    if(!inRide) return;
    const left=Math.max(0,RIDE.mins*60-Math.floor((Date.now()-RIDE.startedAt)/1000));
    const t=document.querySelector(lineSel);
    if(t){
      const brk=RIDE.breakUntil&&RIDE.breakUntil>Date.now();
      const bs=Math.max(0,Math.floor((RIDE.breakUntil-Date.now())/1000));
      if(brk){
        t.textContent = 'راحة في '+(RIDE.breakStop||'المحطة')+' لحد '+new Date(RIDE.breakUntil).toLocaleTimeString(LOC,{hour:'2-digit',minute:'2-digit'})+' · فاضل '+Math.floor(bs/60)+':'+String(bs%60).padStart(2,'0');
      } else {
        /* keep each piece on one line and break only between pieces, so the
           route, the rider count and the countdown never split mid-phrase */
        t.textContent='';
        const p1=document.createElement('span'); p1.className='keep'; p1.textContent=RIDE.from+' → '+RIDE.to;
        const p2=document.createElement('span'); p2.className='keep';
        const ns=document.createElement('span'); ns.setAttribute('dir','ltr'); ns.className='num'; ns.textContent=ar(RIDE.count);
        p2.appendChild(ns); p2.appendChild(document.createTextNode(' راكب'));
        const p3=document.createElement('span'); p3.className='keep'; p3.textContent='فاضل '+fmt(left);
        [p1,document.createTextNode(' · '),p2,document.createTextNode(' · '),p3].forEach(n=>t.appendChild(n));
      }
    }
    const box=document.querySelector(avSel);
    if(box){ box.innerHTML=''; const n=document.createElement('span'); n.className='rbcount'; n.textContent=ar(RIDE.count)+' راكب'; box.appendChild(n); }
  });
  ['#rideBanner','#rideBanner2'].forEach(sel=>{
    const b=$(sel); if(!b) return;
    b.classList.toggle('on',on);
    if(!on) return;
    const line=(sel==='#rideBanner'?'#rbLine':'#rbLine2'), av=(sel==='#rideBanner'?'#rbAv':'#rbAv2');
    const lb=$(line);
    const brk2=RIDE.breakUntil&&RIDE.breakUntil>Date.now();
    if(lb) lb.textContent = brk2
      ? 'راحة في '+(RIDE.breakStop||'المحطة')+' لحد '+new Date(RIDE.breakUntil).toLocaleTimeString(LOC,{hour:'2-digit',minute:'2-digit'})+' · '+ar(RIDE.count)+' راكب'
      : RIDE.from+' → '+RIDE.to+' · '+ar(RIDE.count)+' راكب'+(RIDE.by?' · بدأها '+RIDE.by:'');
    const box=$(av);
    if(box){ box.innerHTML='';
      RIDE.members.slice(0,6).forEach(m=>{ const cv=document.createElement('canvas'); cv.width=20;cv.height=20;
        drawAvatar(cv,m.avatar,20); cv.title=m.name||m.username; box.appendChild(cv); });
    }
  });
}
let SBCH=null, SB=null, SBLOAD=false, SBWAIT=[];
function ensureSupabase(cb){
  if(window.supabase){ try{cb()}catch(e){} return; }
  SBWAIT.push(cb);
  if(SBLOAD) return;
  SBLOAD=true;
  const s=document.createElement('script');
  s.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js';
  s.async=true;
  s.onload=function(){ const w=SBWAIT.slice(); SBWAIT=[]; w.forEach(f=>{try{f()}catch(e){}}); };
  s.onerror=function(){ SBWAIT=[]; };
  document.head.appendChild(s);
}
function rideChannel(){
  if(SBCH||!CREW.crew||!AUTH.token) return SBCH;
  if(!window.supabase){ ensureSupabase(function(){ rideChannel(); }); return null; }
  try{
    if(!SB) SB=window.supabase.createClient('https://tlonjsputkfyeybuwlbo.supabase.co',AKEY);
    if(!SB) return null;
    const epoch=AUTH.epoch;
    SBCH=SB.channel('sekka-ride-'+CREW.crew.id,{config:{broadcast:{self:false}}})
      .on('broadcast',{event:'ride'},()=>{ if(sessionActive(epoch)) rideRefresh(); })
      .subscribe();
  }catch(e){}
  return SBCH;
}
function broadcastRide(){ try{ const c=rideChannel(); if(c) c.send({type:'broadcast',event:'ride',payload:{t:Date.now()}}); }catch(e){} }

async function rideRefresh(){
  const token=AUTH.token; if(!token) return;
  try{
    const r=await rpc('sekka_ride_me',{p_token:token}); if(token!==AUTH.token || !r || r.error) return;
    if(r.auto && r.auto.id) noteAutoEnded(r.auto);
    if(S.landing) return;                                     /* a landing is in flight: do not revive the ride */
    if(S.landedId && r.ride && r.ride.id===S.landedId){       /* the server still has the ride I landed open: close it, do not re-attach */
      try{ await rpc('sekka_ride_end',{p_token:AUTH.token}); }catch(e){}
      return;
    }
    if(!r.ride && !RIDE.id && window.__rideRestored && S.started && !$('#scLanded').classList.contains('on')){   /* the server has no ride: the local copy is a ghost. The landing summary is the exception: right after a landing the server has already closed the ride, so this guard yanked the rider off the summary about a second after it painted. Keep the summary up until the rider taps the buttons on it. */
      clearRide(); resetFlight(); showScreen('scHome'); setNav('scHome'); return;
    }
    if(!r.ride && RIDE.id && RIDE.joined){                    /* the ride ended without me: close the flight here too */
      const _el=serverElapsed();
      RIDE.id=null; RIDE.joined=false;
      if(_el!=null){ S.elapsed=_el; S.p=Math.min(1,_el/(S.mins*60)); }
      land(_el!=null && _el>=S.mins*60-1);
      return;
    }
    rideApply(r.ride);
    RIDE.crewList=Array.isArray(r.crew_rides)?r.crew_rides:[];
    const flying=(Array.isArray(r.crew_flying)?r.crew_flying:[]).slice().sort();
    const rosterChanged=JSON.stringify(RIDE.crewFlying||[])!==JSON.stringify(flying);
    RIDE.crewFlying=flying;
    if(rosterChanged && $('#scCrew').classList.contains('on')) renderCrewMembers();
    renderCrewRides();
    if(RIDE.id && RIDE.joined && RIDE.startedAt && !$('#scFlight').classList.contains('on') && $('#scHome').classList.contains('on')){
      startFlight(true); syncToRide();
    }
    if(RIDE.id && RIDE.joined && RIDE.startedAt && $('#scFlight').classList.contains('on')){
      syncToRide();
    }
  }catch(e){}
}
async function rideStartServer(){
  if(!AUTH.token) return; const epoch=AUTH.epoch;
  if(!CREW.crew){ try{ await loadCrew(); }catch(e){} }
  if(!sessionActive(epoch)) return;
  // a ride does not need a crew: riding alone is fine, and no crew is created for you
  try{
    const jn=document.getElementById('joinableChk'); const jv=jn?!!jn.checked:true; updateFriendsHint();
    const r=await rpc('sekka_ride_start',{p_token:AUTH.token,p_from:cln(S.route.from),p_to:cln(S.route.to),p_mins:cmins(S.mins),p_joinable:jv});
    if(r&&r.error){ toast(r.error==='no_session'?'الجلسة خلصت، سجّل دخول تاني':'مش عارف أبدأ الرحلة'); return; }
    if(r&&r.ride) rideApply(r.ride);
    broadcastRide(); await rideRefresh();
    if(!sessionActive(epoch)) return;
    // tell the friends (and the crew) about the new ride; the server picks who gets it
    if(RIDE.id && RIDE.joined && jv){
      pushNotify('ride_start', RIDE.id);
      if(CREW.crew && CREW.crew.id) pushNotify('crew_ride', RIDE.id);
    }
    // if another member's start won the race, the ride exists but we are not on it yet: join it
    if(RIDE.id && !RIDE.joined){ await rideJoinServer(); }
  }catch(e){ if(e!==SESSION_CHANGED) toast('النت مش راضي يوصل'); }
}
async function rideJoinServer(){
  if(!AUTH.token||!RIDE.id) return; const epoch=AUTH.epoch;
  try{
    const r=await rpc('sekka_ride_join',{p_token:AUTH.token,p_ride:RIDE.id});
    if(r.error){ toast(r.error==='full'?'الرحلة كملت 10 ركاب':'مش عارف أنضم للرحلة'); return; }
    rideApply(r.ride); broadcastRide(); await rideRefresh();
    if(sessionActive(epoch)){ startFlight(true); syncToRide(); toast('انضميت للرحلة ✈️'); }
  }catch(e){ toast('مش عارف أنضم للرحلة دلوقتي، جرّب تاني'); }
}
async function rideLeaveServer(){
  if(!AUTH.token) return;
  try{ await rpc('sekka_ride_leave',{p_token:AUTH.token}); }catch(e){ if(e===SESSION_CHANGED) return; toast('مش عارف أخرج من الرحلة على السيرفر — جرّب تاني'); }
  rideApply(null); broadcastRide();
  toast('خرجت من الرحلة');
}
async function rideEndServer(){
  if(!AUTH.token) return;
  try{ await rpc('sekka_ride_end',{p_token:AUTH.token}); }catch(e){ if(e===SESSION_CHANGED) return; toast('الرحلة لسه مسجّلة على السيرفر — اضغط هبوط تاني'); }
  rideApply(null); broadcastRide();
}
function breakLine(){
  if(!(S.onBreak && S.breakUntil>Date.now())) return '';
  const l=Math.max(0,Math.floor((S.breakUntil-Date.now())/1000));
  return 'راحة في '+(S.breakStop||'المحطة')+' لحد '+new Date(S.breakUntil).toLocaleTimeString(LOC,{hour:'2-digit',minute:'2-digit'})+' — فاضل '+Math.floor(l/60)+':'+String(l%60).padStart(2,'0');
}
/* the ride is the truth: while you are in one, the selected route, the route cards, the banner and the
   flight screen all describe that ride's from/to and its minutes. A locally picked route can only choose
   what you are about to start, never what you are already flying. */
function adoptRideRoute(){
  if(!RIDE.id || !RIDE.joined) return;
  const m=(typeof ROUTES!=='undefined')?ROUTES.filter(r=>r.from===RIDE.from&&r.to===RIDE.to)[0]:null;
  let changed=false;
  if(m && S.route!==m){ S.route=m; S.mins=routeMins(m); changed=true; }
  if(RIDE.mins && S.mins!==RIDE.mins){ S.mins=RIDE.mins; changed=true; }
  if(changed){
    try{ buildRoutes(); buildLens(); paintStamp(); }catch(e){}
    /* the flight screen paints its own copy of the route: repaint it too, or the header keeps the
       route you picked before you joined and disagrees with the banner */
    try{
      const hr=document.getElementById('hudRoute'); if(hr) hr.textContent=S.route.from+' → '+S.route.to;
      const sn=document.getElementById('sessName'); if(sn) sn.textContent='رحلة '+ar(S.mins)+' دقيقة';
      buildPath();
    }catch(e){}
  }
}
function syncToRide(){
  if(!RIDE.id||!RIDE.startedAt) return;
  adoptRideRoute();
  const _se=serverElapsed();
  const el=(_se!=null?_se:(Date.now()-RIDE.startedAt)/1000);
  S.elapsed=Math.max(0,Math.min(S.mins*60,el)); S.p=S.elapsed/(S.mins*60);
  S.started=true;
  if(S.p>=1 && !S.landing){ S.running=false; land(true); return; }   /* the server clock says the flight is over: land, do not freeze */
  S.running=S.p<1;
  const onBr=!!((RIDE.breakUntil && RIDE.breakUntil>Date.now()) || (S.onBreak && S.breakUntil>Date.now()));
  if(onBr){ S.onBreak=true; S.breakStop=RIDE.breakStop||S.breakStop||''; S.breakUntil=RIDE.breakUntil; S.running=false; S.clockBase=S.elapsed; S.resumedAt=0; saveRide(); }
  else if(S.onBreak && !(S.breakUntil>Date.now())){ S.onBreak=false; }
  $('#startBtn').disabled=(onBr?false:S.running); $('#pauseBtn').disabled=(onBr?true:!S.running);
  /* the ride is already running: the button must say what it does, never offer to start it again */
  $('#startBtn').textContent = onBr ? 'كمّل المذاكرة ▶' : (S.running ? 'الرحلة شغالة' : 'ابدأ المذاكرة ▶');
  $('#bubble').textContent=breakLine()||(((RIDE&&RIDE.crew_id&&CREW.crew&&((CREW.crew.members||[]).length>1)))?'إنت مع الشلة في نفس الرحلة — الطيارة ماشية بوقت الرحلة.':'الطيارة ماشية بوقت الرحلة.');
}

async function loadCrew(){
  if(!AUTH.token) return;
  try{
    const r=await rpc('sekka_crew_me',{p_token:AUTH.token});
    CREW.crew=r.crew||null;
    if(!CREW.crew){
      const l=await rpc('sekka_crew_list',{p_token:AUTH.token,p_q:''});
      CREW.list=l.crews||[];
    }
    renderCrew();
  }catch(e){
    if(e===SESSION_CHANGED) return;
    const w=$('#crewListWrap');
    if(w&&!w.children.length){ w.innerHTML=''; const n=document.createElement('div'); n.className='empty';
      n.textContent='مش قادر أوصل بالسيرفر — اتأكد من النت وجرب تاني.'; w.appendChild(n); }
  }
  await rideRefresh();
}
let CREWREQ={pending:[],mine:[]};
async function loadCrewRequests(){
  if(!AUTH.token) return;
  try{ const r=await rpc('sekka_crew_requests_list',{p_token:AUTH.token});
    if(r&&!r.error){ CREWREQ={pending:r.pending||[],mine:r.mine||[]}; renderCrewRequests(); }
  }catch(e){}
}
function renderCrewRequests(){
  /* my own open requests: the server already tells us which crews are waiting on my request and since when,
     so a rider who asked to join a private crew sees that it is waiting - after a reload or on another device too */
  const mw=$('#crewMineReq');
  if(mw){
    mw.innerHTML='';
    const mine=CREWREQ.mine||[];
    if(mine.length){
      const mh=document.createElement('div'); mh.className='sechead'; mh.textContent='طلبك مستني موافقة';
      mw.appendChild(mh);
      const ml=document.createElement('div'); ml.className='list';
      mine.forEach(q=>{
        const row=document.createElement('div'); row.className='prow';
        const ic=document.createElement('div'); ic.className='pdot'; ic.textContent='⏳'; ic.style.width='34px'; ic.style.height='34px';
        const meta=document.createElement('div'); meta.className='pmeta';
        const bb=document.createElement('b'); bb.textContent=(q.crew_name||'—');
        const sp=document.createElement('span'); sp.textContent='مستني موافقة الشلة'+(q.at?' · '+relTime(Date.parse(q.at)):'');
        meta.appendChild(bb); meta.appendChild(sp);
        row.appendChild(ic); row.appendChild(meta); ml.appendChild(row);
      });
      mw.appendChild(ml);
    }
  }
  const w=$('#crewReqWrap'); if(!w) return;
  w.innerHTML='';
  const p=CREWREQ.pending||[];
  if(!p.length) return;
  const h=document.createElement('div'); h.className='sechead'; h.textContent='طلبات انضمام ('+ar(p.length)+')'; w.appendChild(h);
  const list=document.createElement('div'); list.className='list';
  p.forEach(q=>{
    const row=prow(Object.assign({},q,{trips:0}),[]);
    const act=row.querySelector('.pact');
    const ok=document.createElement('button'); ok.className='btn small'; ok.textContent='اقبل';
    ok.onclick=()=>respondCrewRequest(q.username,true);
    const no=document.createElement('button'); no.className='btn small ghost'; no.textContent='بلاش';
    no.onclick=()=>respondCrewRequest(q.username,false);
    act.appendChild(ok); act.appendChild(no);
    list.appendChild(row);
  });
  w.appendChild(list);
}
async function respondCrewRequest(username,accept){
  try{
    const r=await rpc('sekka_crew_request_respond',{p_token:AUTH.token,p_username:username,p_accept:accept});
    if(r&&r.error){ toast({no_request:'الطلب مش موجود',crew_full:'الشلة كملت 10',no_crew:'إنت مش في شلة'}[r.error]||'مش عارف'); return; }
    toast(accept?(r&&r.joined?'دخل الشلة 🎈':'اتقبل'):'اتشال');
    await loadCrew(); await loadCrewRequests();
  }catch(e){ if(e!==SESSION_CHANGED) toast('النت مش راضي يوصل'); }
}
function crewMinutesUnit(n){return Number(n)===0?'دقايق':pl(n,'دقيقة','دقيقتين','دقايق');}
function renderCrewMembers(){
  const w=$('#crewMembers'), crew=CREW.crew;
  if(!w||!crew) return;
  const flying=new Set(RIDE.crewFlying||[]);
  w.replaceChildren(...crew.members.map(m=>{
    const row=prow(m,[]);
    const minutes=typeof m.ride_mins==='number'?m.ride_mins:0;
    const sub=row.querySelector('.pmeta > span');
    if(sub) sub.append(' · ', ar(minutes)+' '+crewMinutesUnit(minutes));
    if(flying.has(m.username)){
      const status=document.createElement('span'); status.className='crew-flight-status'; status.textContent='في الجو دلوقتي';
      row.querySelector('.pmeta > b').append(' ',status);
    }
    const role=document.createElement('span'); role.className='crewbadge';
    role.textContent=m.username===crew.owner?'مالك':'عضو'; row.querySelector('.pact').append(role);
    return row;
  }));
}
function renderCrew(){
  const mine=$('#crewMine'), none=$('#crewNone');
  if(!mine||!none) return;
  const c=CREW.crew;
  mine.style.display=c?'block':'none'; mine.hidden=!c;
  none.style.display=c?'none':'block'; none.hidden=!!c;
  if(c){
    $('#crewName').textContent=c.name;
    const b=$('#crewBadge'); b.textContent=c.private?'خاصة':'عامة'; b.classList.toggle('priv',!!c.private);
    /* if he is already in a ride, the crew button must not invite him to board: it re-attaches to
       the ride he is on, so say that */
    const rb=$('#crewRideBtn');
    if(rb) rb.textContent = (RIDE && RIDE.id && RIDE.joined) ? 'ارجع لرحلتك ✈️' : 'اركبوا الطيارة ✈️';
    /* the crew totals are summed from the same member rows printed right below, so the tile can never
       say «0 رحلة» under a row that says «1 رحلة»: a member who just landed is credited on both at once */
    const _ctrips=(c.members||[]).reduce((s,m)=>s+(m.trips||0),0);
    const _cmins=(c.members||[]).reduce((s,m)=>s+(m.ride_mins||0),0);
    $('#crewTrips').textContent=String(_ctrips);
    { const ct=$('#crewTripsT'); if(ct) ct.textContent=pl(_ctrips,'رحلة مكتملة','رحلتين مكتملتين','رحلات مكتملة')+' في الشلة'; }
    $('#crewMins').textContent=String(_cmins);
    const minsLabel=$('#crewMinsT'); if(minsLabel) minsLabel.textContent=crewMinutesUnit(_cmins)+' في الجو';
    $('#crewCount').textContent='('+c.members.length+' من 10)';
    renderCrewMembers();
    loadCrewRequests();
    const aw=$('#crewAddWrap'); aw.innerHTML='';
    const inCrew=new Set(c.members.map(m=>m.username));
    const addable=SOC.friends.filter(f=>!inCrew.has(f.username));
    if(!addable.length){ const e=document.createElement('div'); e.className='empty'; e.textContent='كل صحابك معاك في الشلة، أو لسه مضفتش صحاب.'; aw.appendChild(e); }
    addable.forEach(f=>aw.appendChild(prow(f,[{label:'ضيفه',mini:true,fn:()=>addToCrew(f.username)}])));
    return;
  }
  loadCrewRequests();
  const lw=$('#crewListWrap'); lw.innerHTML='';
  if(!CREW.list.length){ const e=document.createElement('div'); e.className='empty'; e.textContent='مفيش شلل عامة لسه. اعمل واحدة وابعت لصحابك.'; lw.appendChild(e); return; }
  CREW.list.forEach(cr=>{
    const row=document.createElement('div'); row.className='prow';
    const ic=document.createElement('div'); ic.className='pdot'; ic.textContent='🎈'; ic.style.width='34px'; ic.style.height='34px'; row.appendChild(ic);
    const m=document.createElement('div'); m.className='pmeta';
    m.innerHTML='<b>'+esc(cr.name)+'</b><span>'+ar(cr.members)+' '+pl(cr.members,'عضو','عضوين','أعضاء')+' · '+ar(cr.trips)+' '+pl(cr.trips,'رحلة مكتملة','رحلتين مكتملتين','رحلات مكتملة')+'</span>';
    row.appendChild(m);
    const act=document.createElement('div'); act.className='pact';
    const b=document.createElement('button'); b.className='btn small'; b.textContent='انضم';
    b.onclick=()=>joinCrew(cr.id,null); act.appendChild(b);
    row.appendChild(act);
    lw.appendChild(row);
  });
}
async function createCrew(){
  const nm=($('#crewNewName').value||'').trim();
  if(!nm){ toast('اكتب اسم الشلة'); return; }
  if(nm.length<2){ toast('اسم الشلة حرفين على الأقل'); return; }
  try{
    const r=await rpc('sekka_crew_create',{p_token:AUTH.token,p_name:cln(nm),p_private:$('#crewPrivate').checked});
    if(r.error){ toast({in_crew:'إنت في شلة خلاص',name_taken:'الاسم محجوز، جرّب اسم تاني',bad_name:'الاسم قصير'}[r.error]||'مش عارف'); return; }
    CREW.crew=r.crew; $('#crewNewName').value=''; renderCrew(); toast('الشلة اتعملت 🎈');
  }catch(e){ if(e!==SESSION_CHANGED) toast('النت مش راضي يوصل'); }
}
async function joinCrew(id,name){
  try{
    const r=await rpc('sekka_crew_join',{p_token:AUTH.token,p_crew_id:id,p_name:cln(name)||null});
    if(r&&r.requested){ CREW.crew=null; renderCrew(); toast('بعتنا طلب انضمام لـ«'+((r.crew&&r.crew.name)||'الشلة')+'» — مستني موافقة الشلة'); await loadCrew(); try{ await loadCrewRequests(); }catch(e){} return; }
    if(r.error){ toast({in_crew:'إنت في شلة خلاص',private:'الشلة دي خاصة، محتاج اسمها',no_crew:'مفيش شلة بالاسم ده',crew_full:'الشلة كملت 10'}[r.error]||'مش عارف'); return; }
    CREW.crew=r.crew; renderCrew(); toast('دخلت الشلة 🎈');
    await rideRefresh();
  }catch(e){ if(e!==SESSION_CHANGED) toast('النت مش راضي يوصل'); }
}
async function leaveCrew(){
  try{ try{ await rpc('sekka_ride_soloize',{p_token:AUTH.token}); }catch(e){if(e===SESSION_CHANGED) return;}
       const r=await rpc('sekka_crew_leave',{p_token:AUTH.token}); CREW.crew=r.crew||null; await loadCrew();
       if(RIDE.id && RIDE.joined && RIDE.startedAt && !$('#scFlight').classList.contains('on')){ startFlight(true); syncToRide(); }
       toast('سيبت الشلة'); }catch(e){}
}
async function addToCrew(username){
  try{
    const r=await rpc('sekka_crew_add_friend',{p_token:AUTH.token,p_username:username});
    if(r.error){ toast({they_have_crew:'عنده شلة خلاص',crew_full:'الشلة كملت 10',not_friends:'ده مش من صحابك'}[r.error]||'مش عارف'); return; }
    CREW.crew=r.crew; renderCrew(); toast('اتضاف للشلة');
  }catch(e){ if(e!==SESSION_CHANGED) toast('النت مش راضي يوصل'); }
}

/* ---- pixel confirm dialog ---- */
function askConfirm(title,msg,okLabel,noLabel){
  return new Promise(function(res){
    const w=$('#cfWrap');
    if(!w){ res(window.confirm((title||'')+'\n'+(msg||''))); return; }
    $('#cfTitle').textContent=title||'متأكد؟';
    $('#cfMsg').textContent=msg||'';
    $('#cfOk').textContent=okLabel||'تمام';
    $('#cfNo').textContent=noLabel||'بلاش';
    w.classList.add('on');
    function done(v){
      w.classList.remove('on');
      $('#cfOk').onclick=null; $('#cfNo').onclick=null; w.onclick=null;
      document.removeEventListener('keydown',onKey); cancelConfirm=null;
      res(v);
    }
    function onKey(e){ if(e.key==='Escape'){ e.preventDefault(); done(false); } }
    $('#cfOk').onclick=function(){ done(true); };
    $('#cfNo').onclick=function(){ done(false); };
    w.onclick=function(e){ if(e.target===w) done(false); };
    document.addEventListener('keydown',onKey);
    cancelConfirm=done;
    setTimeout(function(){ const b=$('#cfNo'); if(cancelConfirm===done&&b&&b.focus) b.focus(); },40);
  });
}

/* ---- admin dashboard: everything here is gated on the server, not just hidden ---- */
const ADM={tab:'users',users:[],crews:[],rides:[],tot:{},q:'',detail:null};
function isAdmin(){ return !!(AUTH.user&&AUTH.user.admin); }
function admNum(sel,v){ const e=$(sel); if(e) e.textContent=String(v==null?0:v); }
function fmtWhen(iso){
  if(!iso) return '';
  const d=new Date(iso); if(isNaN(d.getTime())) return '';
  try{ return d.toLocaleString(LOC,{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}); }
  catch(e){ return d.toISOString().slice(0,16).replace('T',' '); }
}
async function loadAdmin(){
  if(!AUTH.token) return;
  const w=$('#admUsersList');
  if(w&&!ADM.users.length) w.innerHTML='<div class="empty">بنجيب البيانات…</div>';
  try{
    const u=await rpc('sekka_admin_users',{p_token:AUTH.token});
    if(u.error){ admFail(u.error); return; }
    const c=await rpc('sekka_admin_crews',{p_token:AUTH.token});
    if(c.error){ admFail(c.error); return; }
    const rd=await rpc('sekka_admin_rides',{p_token:AUTH.token});
    ADM.users=u.users||[]; ADM.tot=u.totals||{}; ADM.crews=c.crews||[]; ADM.rides=(rd&&!rd.error&&rd.rides)||[];
    renderAdmin();
  }catch(e){ if(e!==SESSION_CHANGED) toast('النت مش راضي يوصل'); }
}
function admFail(err){
  if(err==='no_session'){ toast('الجلسة خلصت، سجّل دخول تاني'); return; }
  toast('مش مسموح — الحساب ده مش أدمن');
  showScreen('scProfile');
}
function renderAdmin(){
  admNum('#admUsersN',ADM.tot.users); admNum('#admCrewsN',ADM.tot.crews);
  { const ut=$('#admUsersT'); if(ut) ut.textContent=pl(ADM.tot.users,'مستخدم','مستخدمين','مستخدمين');
    const ct=$('#admCrewsT'); if(ct) ct.textContent=pl(ADM.tot.crews,'شلة','شلتين','شلل'); }
  admNum('#admTripsN',ADM.tot.trips); admNum('#admMinsN',minsLab(ADM.tot.mins,ADM.tot.trips));
  { const at=$('#admTripsT'); if(at) at.textContent=pl(ADM.tot.trips,'رحلة مكتملة','رحلتين مكتملة','رحلات مكتملة');
    const am=$('#admMinsT'); if(am) am.textContent=pl(Math.round(ADM.tot.mins),'دقيقة','دقيقتين','دقايق')+' في الجو'; }
  document.querySelectorAll('#admTabs .tab').forEach(function(t){ t.classList.toggle('on',t.dataset.tab===ADM.tab); });
  const up=$('#admUsersPane'), cp=$('#admCrewsPane'), rp=$('#admRidesPane');
  if(up) up.style.display=ADM.tab==='users'?'':'none';
  if(cp) cp.style.display=ADM.tab==='crews'?'':'none';
  if(rp) rp.style.display=ADM.tab==='rides'?'':'none';
  if(ADM.tab==='users') renderAdmUsers(); else if(ADM.tab==='crews') renderAdmCrews(); else renderAdmRides();
}
function renderAdmRides(){
  const w=$('#admRidesList'); if(!w) return;
  const cc=$('#admRidesCount'); if(cc) cc.textContent='('+ADM.rides.length+')';
  w.innerHTML='';
  if(!ADM.rides.length){ w.innerHTML='<div class="empty">مفيش رحلات دلوقتي.</div>'; return; }
  ADM.rides.forEach(function(r){
    const row=document.createElement('div'); row.className='mrow click';
    const ic=document.createElement('div'); ic.className='mavatar'; ic.textContent='✈️'; row.appendChild(ic);
    const m=document.createElement('div'); m.className='pmeta';
    const st=r.state==='open'?'<span class="tag2 live">شغالة</span>':'<span class="tag2">خلصت</span>';
    m.innerHTML='<div class="mname">'+esc(r['from']||'—')+' → '+esc(r.to||'—')+' '+st+'</div>'+
                '<div class="msub">'+esc(r.crew||'من غير شلة')+' · '+ar((r.riders||[]).length)+' راكب</div>';
    row.appendChild(m);
    const n1=document.createElement('div'); n1.className='mnum';
    n1.innerHTML='<b>'+minsLab(r.mins,1)+'</b><span>'+pl(r.mins,'دقيقة','دقيقتين','دقايق')+'</span>'; row.appendChild(n1);
    row.onclick=function(){ openAdminRide(r.id); };
    w.appendChild(row);
  });
}
function openAdminRide(id){
  const r=(ADM.rides||[]).filter(function(x){ return x.id===id; })[0];
  if(!r){ toast('الرحلة دي مش موجودة'); return; }
  const nm=$('#arName'); if(nm) nm.textContent=(r['from']||'—')+' → '+(r.to||'—');
  const st=$('#arState'); if(st){ st.textContent=r.state==='open'?'شغالة':'خلصت'; st.classList.toggle('priv', r.state!=='open'); }
  const bits=['الشلة: '+(r.crew||'من غير شلة')];
  if(r.started) bits.push('بدأت '+fmtWhen(r.started));
  if(r.ended) bits.push('خلصت '+fmtWhen(r.ended));
  if(r.break_stop) bits.push('راحة عند '+r.break_stop+(r.break_until?' لحد '+fmtWhen(r.break_until):''));
  /* every rest this ride took, so the minute total can be checked instead of trusted */
  const rests=(r.rests||[]).map(function(x){
    const sc=Number(x.secs)||0;
    return esc(x.stop||'محطة')+' '+(sc<60? sc+' ث' : Math.round(sc/60)+' د');
  });
  if(rests.length) bits.push('راحات ('+rests.length+'): '+rests.join(' · '));
  if(Number(r.break_secs)>0) bits.push('وقت الراحة '+Math.round(Number(r.break_secs)/60)+' د');
  const meta=$('#arMeta'); if(meta) meta.textContent=bits.join(' · ');
  admNum('#arMins',minsLab(r.mins,1)); admNum('#arRidersN',(r.riders||[]).length);
  const left=$('#arLeft');
  if(left){
    if(r.state==='open'&&r.started){
      const end=new Date(r.started).getTime()+(r.mins||25)*60000;
      left.textContent=ar(Math.max(0,Math.round((end-Date.now())/60000)))+'د';
    } else left.textContent='—';
  }
  const w=$('#arRidersList');
  if(w){
    w.innerHTML='';
    (r.riders||[]).forEach(function(pp){
      const row=document.createElement('div'); row.className='mrow';
      row.appendChild(avatarCanvas(pp.avatar,34));
      const m=document.createElement('div'); m.className='pmeta';
      m.innerHTML='<div class="mname">'+esc(pp.name||pp.username)+(pp.owner?' <span class="tag2 own">مالك</span>':'')+'</div><div class="msub">'+un(pp.username)+'</div>';
      row.appendChild(m); w.appendChild(row);
    });
  }
  showScreen('scAdminRide'); setNav('scAdmin');
}
function admUserRow(u){
  const row=document.createElement('div'); row.className='mrow';
  row.appendChild(avatarCanvas(u.avatar,34));
  const m=document.createElement('div'); m.className='pmeta';
  const crew=u.crew?('<span class="tag2'+(u.crew_private?' priv':'')+'">🎈 '+esc(u.crew)+'</span>'):'<span style="opacity:.6">من غير شلة</span>';
  m.innerHTML='<div class="mname">'+esc(u.name||u.username)+(u.admin?' <span class="tag2 own">أدمن</span>':'')+'</div>'+
              '<div class="msub">'+un(u.username)+' · '+crew+'</div>';
  row.appendChild(m);
  const n1=document.createElement('div'); n1.className='mnum';
  n1.innerHTML='<b>'+ar(u.trips)+'</b><span>'+pl(u.trips,'رحلة مكتملة','رحلتين مكتملتين','رحلات مكتملة')+'</span>'; row.appendChild(n1);
  const n2=document.createElement('div'); n2.className='mnum';
  n2.innerHTML='<b>'+minsLab(u.mins,u.trips)+'</b><span>'+pl(u.mins,'دقيقة','دقيقتين','دقايق')+'</span>'; row.appendChild(n2);
  if(!u.admin && u.id){
    const del=document.createElement('button'); del.className='btn ghost small'; del.textContent='حذف';
    del.onclick=async function(ev){
      if(ev) ev.stopPropagation();
      const ok=await askConfirm('حذف المستخدم؟','هيتحذف '+u.username+' نهائي. رحلاته وعضويته وصحابه وجلسته بيمشوا معاه، وشلته لو هو مالكها بتنتقل لأقدم عضو فيها، ولو مفيش حد بتتحذف. مفيش رجوع.','احذفه','بلاش');
      if(!ok) return;
      const r=await rpc('sekka_admin_user_del',{p_token:AUTH.token,p_user:u.id});
      if(r.error){ toast(r.error==='self'?'مش تقدر تحذف حسابك':(r.error==='no_user'?'المستخدم مش موجود':'مش عارف أحذف')); return; }
      toast('اتحذف'); ADM.users=[]; ADM.crews=[]; ADM.rides=[]; loadAdmin();
    };
    row.appendChild(del);
  }
  return row;
}
function renderAdmUsers(){
  const w=$('#admUsersList'); if(!w) return;
  const q=(ADM.q||'').trim().toLowerCase();
  const rows=ADM.users.filter(function(u){
    if(!q) return true;
    return (u.username||'').toLowerCase().indexOf(q)>=0 ||
           (u.name||'').toLowerCase().indexOf(q)>=0 ||
           (u.crew||'').toLowerCase().indexOf(q)>=0;
  });
  const cc=$('#admUsersCount'); if(cc) cc.textContent='('+rows.length+(q?' من '+ADM.users.length:'')+')';
  w.innerHTML='';
  if(!rows.length){ w.innerHTML='<div class="empty">مفيش نتايج.</div>'; return; }
  rows.forEach(function(u){ w.appendChild(admUserRow(u)); });
}
function renderAdmCrews(){
  const w=$('#admCrewsList'); if(!w) return;
  const cc=$('#admCrewsCount'); if(cc) cc.textContent='('+ADM.crews.length+')';
  w.innerHTML='';
  if(!ADM.crews.length){ w.innerHTML='<div class="empty">مفيش شلات لسه.</div>'; return; }
  ADM.crews.forEach(function(c){
    const row=document.createElement('div'); row.className='mrow click';
    const ic=document.createElement('div'); ic.className='mavatar'; ic.textContent='🎈'; row.appendChild(ic);
    const m=document.createElement('div'); m.className='pmeta';
    m.innerHTML='<div class="mname">'+esc(c.name)+(c.private?' <span class="tag2 priv">خاصة</span>':'')+(c.riding?' <span class="tag2 live">في رحلة</span>':'')+'</div>'+
                '<div class="msub">'+ar(c.members)+' عضو · المالك '+un(c.owner)+'</div>';
    row.appendChild(m);
    const n1=document.createElement('div'); n1.className='mnum';
    n1.innerHTML='<b>'+ar(c.trips)+'</b><span>'+pl(c.trips,'رحلة مكتملة','رحلتين مكتملتين','رحلات مكتملة')+'</span>'; row.appendChild(n1);
    const n2=document.createElement('div'); n2.className='mnum';
    n2.innerHTML='<b>'+minsLab(c.mins,c.trips)+'</b><span>'+pl(c.mins,'دقيقة','دقيقتين','دقايق')+'</span>'; row.appendChild(n2);
    const del=document.createElement('button'); del.className='btn ghost small'; del.textContent='حذف';
    del.onclick=async function(ev){
      if(ev) ev.stopPropagation();
      const ok=await askConfirm('حذف الشلة؟','هتتحذف شلة '+c.name+' ورحلاتها. الأعضاء مش هيتحذفوا، بس هيخرجوا منها. مفيش رجوع.','احذفها','بلاش');
      if(!ok) return;
      const r=await rpc('sekka_admin_crew_del',{p_token:AUTH.token,p_crew:c.id});
      if(r.error){ toast(r.error==='no_crew'?'الشلة مش موجودة':'مش عارف أحذف'); return; }
      toast('اتحذفت'); ADM.users=[]; ADM.crews=[]; ADM.rides=[]; loadAdmin();
    };
    row.appendChild(del);
    row.onclick=function(){ openAdminCrew(c.id); };
    w.appendChild(row);
  });
}
async function openAdminCrew(id){
  if(!AUTH.token) return;
  try{
    const r=await rpc('sekka_admin_crew',{p_token:AUTH.token,p_crew_id:id});
    if(r.error){
      if(r.error==='no_crew') toast('الشلة دي مش موجودة');
      else admFail(r.error);
      return;
    }
    ADM.detail=r;
    renderAdminCrew();
    showScreen('scAdminCrew'); setNav('scAdmin');
  }catch(e){ if(e!==SESSION_CHANGED) toast('النت مش راضي يوصل'); }
}
function renderAdminCrew(){
  const d=ADM.detail||{}, c=d.crew||{}, ms=d.members||[], rs=d.rides||[];
  const nm=$('#acName'); if(nm) nm.textContent=c.name||'—';
  const bd=$('#acBadge'); if(bd){ bd.textContent=c.private?'خاصة':'عامة'; bd.classList.toggle('priv',!!c.private); }
  const meta=$('#acMeta');
  if(meta){
    const bits=['المالك '+unt(c.owner||'—')];
    if(c.created) bits.push('اتعملت '+fmtWhen(c.created));
    bits.push(c.private?'شلة خاصة':'شلة عامة');
    meta.textContent=bits.join(' · ');
  }
  admNum('#acMembersN',ms.length); admNum('#acTripsN',c.trips); admNum('#acMinsN',minsLab(c.mins,c.trips));
  { const at=$('#acTripsT'); if(at) at.textContent=pl(c.trips,'رحلة مكتملة','رحلتين مكتملة','رحلات مكتملة');
    const am=$('#acMinsT'); if(am) am.textContent=pl(Math.round(c.mins),'دقيقة','دقيقتين','دقايق')+' في الجو'; }
  const live=$('#acLiveN'); if(live){ live.textContent=c.riding?'أيوه':'مفيش'; live.classList.add('txt'); }
  const mc=$('#acMembersCount'); if(mc) mc.textContent='('+ms.length+' من 10)';
  const mw=$('#acMembersList'); mw.innerHTML='';
  if(!ms.length) mw.innerHTML='<div class="empty">الشلة فاضية.</div>';
  ms.forEach(function(m){
    const row=document.createElement('div'); row.className='mrow';
    row.appendChild(avatarCanvas(m.avatar,34));
    const mm=document.createElement('div'); mm.className='pmeta';
    mm.innerHTML='<div class="mname">'+esc(m.name||m.username)+(m.owner?' <span class="tag2 own">مالك</span>':'')+'</div>'+
                 '<div class="msub">'+un(m.username)+' · دخل '+fmtWhen(m.joined)+'</div>';
    row.appendChild(mm);
    const n1=document.createElement('div'); n1.className='mnum';
    n1.innerHTML='<b>'+ar(m.trips)+'</b><span>'+pl(m.trips,'رحلة مكتملة','رحلتين مكتملتين','رحلات مكتملة')+'</span>'; row.appendChild(n1);
    const n2=document.createElement('div'); n2.className='mnum';
    n2.innerHTML='<b>'+minsLab(m.mins,m.trips)+'</b><span>'+pl(m.mins,'دقيقة','دقيقتين','دقايق')+'</span>'; row.appendChild(n2);
    mw.appendChild(row);
  });
  const rc=$('#acRidesCount'); if(rc) rc.textContent='('+rs.length+')';
  const rw=$('#acRidesList'); rw.innerHTML='';
  if(!rs.length){ rw.innerHTML='<div class="empty">الشلة دي لسه مركبتش ولا رحلة.</div>'; return; }
  rs.forEach(function(r){
    const row=document.createElement('div'); row.className='mrow';
    const ic=document.createElement('div'); ic.className='mavatar'; ic.textContent='✈️'; row.appendChild(ic);
    const m=document.createElement('div'); m.className='pmeta';
    const ended=r.ended?('خلصت '+fmtWhen(r.ended)):'ماشية دلوقتي';
    m.innerHTML='<div class="mname">'+esc(r.from)+' → '+esc(r.to)+(r.ended?'':' <span class="tag2 live">ماشية</span>')+'</div>'+
                '<div class="msub">'+ar(r.riders)+' راكب · بدأت '+fmtWhen(r.started)+' · '+ended+'</div>';
    row.appendChild(m);
    const n1=document.createElement('div'); n1.className='mnum';
    n1.innerHTML='<b>'+minsLab(r.mins,1)+'</b><span>'+pl(r.mins,'دقيقة','دقيقتين','دقايق')+'</span>'; row.appendChild(n1);
    rw.appendChild(row);
  });
}

/* ---- debug hooks for screenshots ---- */
const Q=new URLSearchParams(location.search);
if(Q.get('route')){const r=ROUTES.find(r=>r.id===Q.get('route')); if(r)S.route=r;}
if(Q.get('mins'))S.mins=+Q.get('mins');
function boot(){
  const bt=$('#buildTag'); if(bt) bt.textContent=BUILD;
  paintLogo(); setView('cabin');
  // the route chip and the place plaque live under the scene, never over the seats
  const cap=$('#stageCap'), hud=document.querySelector('.stage .hud-top'), pt=$('#placeTag');
  if(cap&&hud){ cap.appendChild(hud); if(pt) cap.appendChild(pt); }
  if(document.fonts&&document.fonts.ready){document.fonts.ready.then(()=>{try{paintStamp(S.trips);drawHero();}catch(e){}});}
  buildRoutes(); buildLens(); $('#tripsTop').textContent=numLab(S.trips);
  buildCrew(); resetFlight(); requestAnimationFrame(loop);
  if(Q.get('screen')==='flight'){
    startFlight();
    if(Q.get('p')){S.p=+Q.get('p'); S.elapsed=S.p*S.mins*60; S.started=true;
      if(Q.get('run')!=='0'){S.running=true;$('#startBtn').disabled=true;$('#pauseBtn').disabled=false;}}
    if(Q.get('bubble'))$('#bubble').textContent=Q.get('bubble');
    if(Q.get('view')==='out')setView('out');
  }
  if(Q.get('screen')==='landed'){startFlight();S.p=1;S.elapsed=S.mins*60;land(true);}
  /* a deploy must be visible on the next load. the service worker keeps the page and the code
     network-first, but a browser with no worker yet can still be served a cached index.html for
     minutes after a deploy - so check the served build once and reload past the cache if it is newer */
  (function(){
    try{
      if(!window.fetch||!window.sessionStorage) return;
      const key='sekka_build_check';
/* one numbering rule for the whole app: Arabic month names, Latin digits (0-9) everywhere */
const LOC='ar-EG-u-nu-latn';
const NAME='سكة';
const P = {
  ink:'#0d1824', body:'#fff2da', bodySh:'#d9c6ab', bodyHi:'#ffffff',
  metal:'#aec1d4', metalD:'#73879c', orange:'#ff8a3d', orangeD:'#c9541f',
  glass:'#6fe0ff', glassD:'#2f9fc9', gold:'#f2a93b', goldD:'#b8832a',
  win:'#ffe08a', red:'#ff5d73', skin:'#f0b98a', hair:'#233140'
};
function mk(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.imageSmoothingEnabled=false;return c;}
function rct(x,px,py,w,h,col){x.fillStyle=col;x.fillRect(px|0,py|0,w|0,h|0);}
/* 1px outline from alpha mask */
function outline(cv,col){
  const x=cv.getContext('2d'),W=cv.width,H=cv.height,d=x.getImageData(0,0,W,H),src=d.data;
  const out=new Uint8ClampedArray(src);
  const rgb=[parseInt(col.slice(1,3),16),parseInt(col.slice(3,5),16),parseInt(col.slice(5,7),16)];
  const on=(i)=>src[i+3]>8;
  for(let y=0;y<H;y++)for(let px=0;px<W;px++){
    const i=(y*W+px)*4; if(src[i+3]>8) continue;
    let near=false;
    for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=px+dx,ny=y+dy;
      if(nx<0||ny<0||nx>=W||ny>=H)continue; if(on((ny*W+nx)*4)){near=true;break;}}
    if(near){out[i]=rgb[0];out[i+1]=rgb[1];out[i+2]=rgb[2];out[i+3]=255;}
  }
  d.data=out;x.putImageData(d,0,0);return cv;
}
/* 5x7 bitmap font */
const G={A:'01110,10001,10001,11111,10001,10001,10001',B:'11110,10001,10001,11110,10001,10001,11110',
C:'01110,10001,10000,10000,10000,10001,01110',D:'11110,10001,10001,10001,10001,10001,11110',
E:'11111,10000,10000,11110,10000,10000,11111',F:'11111,10000,10000,11110,10000,10000,10000',
G:'01110,10001,10000,10111,10001,10001,01110',H:'10001,10001,10001,11111,10001,10001,10001',
I:'11111,00100,00100,00100,00100,00100,11111',J:'00111,00010,00010,00010,00010,10010,01100',
K:'10001,10010,10100,11000,10100,10010,10001',L:'10000,10000,10000,10000,10000,10000,11111',
M:'10001,11011,10101,10101,10001,10001,10001',N:'10001,11001,10101,10011,10001,10001,10001',
O:'01110,10001,10001,10001,10001,10001,01110',P:'11110,10001,10001,11110,10000,10000,10000',
Q:'01110,10001,10001,10001,10101,10010,01101',R:'11110,10001,10001,11110,10100,10010,10001',
S:'01111,10000,10000,01110,00001,00001,11110',T:'11111,00100,00100,00100,00100,00100,00100',
U:'10001,10001,10001,10001,10001,10001,01110',V:'10001,10001,10001,10001,10001,01010,00100',
W:'10001,10001,10001,10101,10101,11011,10001',X:'10001,10001,01010,00100,01010,10001,10001',
Y:'10001,10001,01010,00100,00100,00100,00100',Z:'11111,00001,00010,00100,01000,10000,11111',
'0':'01110,10011,10101,10101,10101,11001,01110','1':'00100,01100,00100,00100,00100,00100,01110',
'2':'01110,10001,00001,00010,00100,01000,11111','3':'11110,00001,00001,01110,00001,00001,11110',
'4':'00010,00110,01010,10010,11111,00010,00010','5':'11111,10000,11110,00001,00001,10001,01110',
'6':'00110,01000,10000,11110,10001,10001,01110','7':'11111,00001,00010,00100,01000,01000,01000',
'8':'01110,10001,10001,01110,10001,10001,01110','9':'01110,10001,10001,01111,00001,00010,01100',
' ':'00000,00000,00000,00000,00000,00000,00000','.':'00000,00000,00000,00000,00000,00110,00110',
'-':'00000,00000,00000,11111,00000,00000,00000',':':'00000,00110,00110,00000,00110,00110,00000',
'/':'00001,00010,00010,00100,01000,01000,10000','>':'01000,00100,00010,00001,00010,00100,01000'};
function drawText(x,txt,px,py,s,col,sp){
  sp=sp==null?1:sp; let cx=px;
  for(const ch of txt.toUpperCase()){
    const g=G[ch]; if(g){const rows=g.split(',');x.fillStyle=col;
      for(let r=0;r<7;r++){const row=rows[r];
        for(let c=0;c<5;c++) if(row[c]==='1') x.fillRect(cx+c*s,py+r*s,s,s);}}
    cx+=(5+sp)*s;
  }
  return cx;
}
function textW(txt,s,sp){sp=sp==null?1:sp;return [...txt].length*(5+sp)*s-s;}

/* ============ plane sprite ============ */
function buildPlane(){
  const S=2, cv=mk(50*S,26*S), x=cv.getContext('2d');
  x.scale(S,S); x.imageSmoothingEnabled=false;
  // far wing
  rct(x,20,6,12,1,P.metalD); rct(x,24,5,8,1,P.metal);
  // tail fin (swept, solid)
  for(let px2=2;px2<=10;px2++){const top=Math.max(2,Math.min(8,2+(px2-3)));
    if(top<8) rct(x,px2,top,1,8-top,P.orange);}
  rct(x,2,2,1,6,P.orangeD);
  // fuselage
  rct(x,5,8,39,8,P.body); rct(x,6,8,37,1,P.bodyHi); rct(x,5,15,39,1,P.bodySh);
  // nose
  for(let i=0;i<5;i++){const t2=Math.round(i*0.7); rct(x,44+i,9+t2,1,6-Math.round(i*1.3),P.body);}
  // livery stripe
  rct(x,5,13,39,1,P.orange); rct(x,5,14,39,1,P.orangeD);
  // tailplane
  rct(x,1,16,8,1,P.metal); rct(x,1,17,6,1,P.metalD);
  // near wing
  [[12,33],[11,31],[10,27],[9,22],[9,16]].forEach(([x0,x1],i)=>
    rct(x,x0,16+i,x1-x0+1,1,i>=3?P.metalD:P.metal));
  rct(x,12,16,21,1,P.bodyHi);
  // engine nacelle
  rct(x,15,19,9,3,P.metalD); rct(x,16,19,7,1,P.metal);
  rct(x,23,20,1,1,P.ink); rct(x,15,21,9,1,P.ink);
  // windows
  [12,16,20,24,28].forEach(wx=>rct(x,wx,10,2,2,P.win));
  // cockpit
  rct(x,36,9,5,3,P.glass); rct(x,37,9,3,1,P.bodyHi); rct(x,36,11,5,1,P.glassD);
  // door + tail mark
  rct(x,8,9,2,6,P.bodySh); rct(x,4,4,2,2,P.gold);
  /* ---- fine grid detail (half-unit) ---- */
  // fuselage top highlight + belly shade bands
  x.fillStyle='rgba(255,255,255,.35)'; x.fillRect(6,8.5,37,0.5);
  x.fillStyle='rgba(0,0,0,.18)'; x.fillRect(6,15,37,0.5);
  x.fillStyle='rgba(255,255,255,.14)'; x.fillRect(6,12,37,0.5);
  // panel seams along the fuselage
  [14.5,22.5,30.5,38.5].forEach(sx2=>{x.fillStyle='rgba(0,0,0,.13)'; x.fillRect(sx2,9,0.5,5.5);});
  // window glass highlights
  [12,16,20,24,28].forEach(wx=>{
    x.fillStyle='rgba(255,255,255,.55)'; x.fillRect(wx+0.5,10.5,1,0.5);
    x.fillStyle='rgba(0,0,0,.25)'; x.fillRect(wx,11.5,2,0.5);
  });
  // cockpit frame divider + glare
  x.fillStyle='rgba(0,0,0,.35)'; x.fillRect(38.5,9,0.5,3);
  x.fillStyle='rgba(255,255,255,.45)'; x.fillRect(37,9.5,1.5,0.5);
  // engine intake ring + pylon
  x.fillStyle='#9fb2c4'; x.fillRect(15.5,19,8,0.5);
  x.fillStyle='rgba(0,0,0,.30)'; x.fillRect(15,20.5,9,0.5);
  x.fillStyle='rgba(255,255,255,.20)'; x.fillRect(16,19.5,6,0.5);
  // wing leading-edge light + flap lines
  x.fillStyle='rgba(255,255,255,.22)'; x.fillRect(12,16.5,21,0.5);
  x.fillStyle='rgba(0,0,0,.16)'; x.fillRect(18,18,9,0.5); x.fillRect(22,19,7,0.5);
  // tail fin stripes + logo
  x.fillStyle='rgba(255,255,255,.18)'; x.fillRect(3,4,1,5);
  x.fillStyle=P.gold; x.fillRect(4.5,3.5,1,1);
  x.fillStyle='rgba(0,0,0,.18)'; x.fillRect(2,7.5,8,0.5);
  // nose highlight
  x.fillStyle='rgba(255,255,255,.35)'; x.fillRect(45,9.5,3,0.5);
  outline(cv,P.ink);
  return cv;
}
const PLANE=buildPlane();
function drawPlane(x,px,py,ang,t){
  x.save(); x.translate(Math.round(px),Math.round(py)); x.rotate(ang||0);
  x.drawImage(PLANE,-32,-16.5,64,33);
  const ph=(t*1.3)%1, rr=ph<0.5?3:1.5;
  x.fillStyle='rgba(255,214,150,.55)';
  for(let i=-rr;i<=rr;i++){const h=Math.round(Math.sqrt(Math.max(0,rr*rr-i*i))*0.7);
    x.fillRect(-33,12+i-h,1.5,h*2);}
  x.fillStyle='#ffe9c7'; x.fillRect(-31,11.5,2,2);
  x.restore();
}
/* ============ pilot + friends ============ */
function buildPlaneMark(){
  const S=2, cv=mk(34*S,18*S), x=cv.getContext('2d');
  x.scale(S,S);
  // ink silhouette (1 unit border)
  rct(x,3,5,27,8,P.ink); rct(x,30,6,4,6,P.ink); rct(x,4,0,6,6,P.ink);
  rct(x,11,12,14,4,P.ink); rct(x,13,3,10,2,P.ink); rct(x,16,14,7,2,P.ink);
  // fuselage
  rct(x,4,6,25,6,P.body); rct(x,5,6,23,1,P.bodyHi); rct(x,4,11,25,1,P.bodySh);
  // nose + cockpit
  rct(x,31,7,3,4,P.body); rct(x,31,7,1,1,P.bodyHi);
  rct(x,26,7,4,3,P.glass); rct(x,26,9,4,1,P.glassD); rct(x,26,7,1,1,P.bodyHi);
  // windows
  [8,12,16,20].forEach(function(wx){rct(x,wx,8,2,2,P.win); rct(x,wx,8,2,1,'#fff0bb');});
  // livery stripe
  rct(x,4,10,25,1,P.orange); rct(x,4,11,25,1,P.orangeD);
  // tail fin + gold mark
  rct(x,5,1,4,5,P.orange); rct(x,5,1,4,1,P.orangeD); rct(x,5,2,1,2,P.gold);
  // wings + engine
  rct(x,12,12,12,2,P.metal); rct(x,12,13,12,1,P.metalD); rct(x,13,5,10,1,P.metalD);
  rct(x,17,15,5,1,P.metalD); rct(x,17,14,5,1,P.metal);
  // door
  rct(x,6,7,1,3,P.bodySh);
  return cv;
}
const PLANE_MARK=buildPlaneMark();
function buildPilot(){
  const cv=mk(26,26),x=cv.getContext('2d');
  rct(x,6,8,14,12,P.skin); rct(x,7,7,12,1,P.skin);
  rct(x,6,15,14,5,P.skin);
  // ears
  for(let i=0;i<4;i++){rct(x,5+i,4+i,1,3-i,P.skin);rct(x,20-i,4+i,1,3-i,P.skin);}
  // headset
  rct(x,5,5,16,2,P.ink); rct(x,3,8,3,7,P.ink); rct(x,20,8,3,7,P.ink);
  rct(x,4,10,1,4,P.gold); rct(x,21,10,1,4,P.gold);
  // visor
  rct(x,7,10,12,4,P.ink); rct(x,8,11,4,1,P.glass); rct(x,14,12,3,1,'#bff2ff');
  // mouth + scarf
  rct(x,11,17,4,1,'#b4744f');
  rct(x,5,19,16,3,P.red); rct(x,5,21,16,1,'#c33a52');
  outline(cv,P.ink);
  return cv;
}
const PILOT=buildPilot();
function buildFriend(i){
  const cv=mk(24,24),x=cv.getContext('2d');
  const skins=['#f0b98a','#c98b5e','#ffd7ae'], hairs=['#2c1a33','#5b2b1f','#1b2440'], shirts=['#63d2ff','#63f0c2','#ff9ecb'];
  rct(x,5,6,14,13,skins[i]); rct(x,5,6,14,4,hairs[i]);
  rct(x,4,9,2,5,hairs[i]); rct(x,18,9,2,5,hairs[i]);
  rct(x,8,12,2,2,P.ink); rct(x,14,12,2,2,P.ink);
  rct(x,10,16,4,1,'#8d5a3c');
  rct(x,4,19,16,4,shirts[i]);
  outline(cv,P.ink);
  return cv;
}
const FRIENDS=[buildFriend(0),buildFriend(1),buildFriend(2)];
/* ============ logo + stamp ============ */
function paintLogo(){ /* wordmark is HTML now */ }
function noteAutoEnded(a){
  try{ const k='sekka.auto.'+a.id; if(localStorage.getItem(k)) return; localStorage.setItem(k,'1'); }catch(e){}
  toast('الرحلة اللي فاتت اتقفلت لوحدها بعد ما وقتها خلص — اتحسبت '+ar(a.mins||0)+' دقيقة');
}
function numLab(v){ return (typeof v==='number'&&isFinite(v))?String(v):'—'; }
function paintLandTotals(){
  const u=AUTH.user; if(!u) return;
  /* server truth only: the ride count is the server's count of rides, the minutes are the server's sum.
     No stored counter, no local fallback - if the server has not answered yet the tile stays as it was. */
  const t=(typeof u.ride_trips==='number')?u.ride_trips:null;
  const m=(typeof u.ride_mins==='number')?u.ride_mins:null;
  if(t!=null) S.trips=t; if(m!=null) S.totalMins=m;
  const a=$('#stTrips'); if(a&&t!=null){ a.textContent=String(t); const at=$('#stTripsT'); if(at) at.textContent=pl(t,'رحلة مكتملة','رحلتين مكتملتين','رحلات مكتملة')+' في حسابك'; }
  const b=$('#stStreak'); if(b&&m!=null) b.textContent=String(m);
}
function paintStamp(trips){
  const box=document.getElementById('landStops'); if(!box) return;
  const stops=(S.route&&S.route.stops)||[];
  /* every station shows its own state: the origin is the start, the rest are passed or still ahead */
  const mid=stops.filter((st,i)=>i>0);
  const got=mid.filter(st=>S.p>=st.f-0.001).length;
  box.innerHTML='<div class="lm-h">محطات الرحلة · عدّيت '+ar(got)+' من '+ar(mid.length)+'</div>'+
    (stops[0]?'<div class="lm-r lm-origin"><span class="lm-d">▪</span><span class="lm-n">'+esc(stops[0].n)+' <em>البداية</em></span></div>':'')+
    mid.map(st=>{
      const ok=S.p>=st.f-0.001;
      return '<div class="lm-r'+(ok?' on':'')+'"><span class="lm-d">'+(ok?'✓':'·')+'</span><span class="lm-n">'+esc(st.n)+'</span></div>';
    }).join('')+
    '<div class="lm-f">'+MINS(S.mins)+'</div>';
}
/* ============ scene renderer ============ */
function rng(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);
  t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;};}
const R=rng(90210);
const STARS=Array.from({length:70},()=>({x:R()*480,y:R()*130,b:.35+R()*.65,ph:R()*6.28}));
const CLOUDS=Array.from({length:9},()=>({x:R()*700,y:40+R()*90,s:.5+R()*.9,sp:.15+R()*.5,dep:R()}));
const BANDS=['#070f19','#0a1420','#0d1a2b','#112334','#16293e','#1b3249','#214055','#2a5065','#356075','#457287','#5a8695','#7c9b9f','#a3ae9f','#c9bb9a'];
function band(h0,h1,col1,col2){ // dithered horizontal band
  const cx2=SCENE_CTX; cx2.fillStyle=col1; cx2.fillRect(0,h0,480,h1-h0);
  cx2.fillStyle=col2;
  for(let y=h1-7;y<h1;y++){const row=(h1-y)&1;
    for(let px=row;px<480;px+=2) cx2.fillRect(px,y,1,1);}
}
let SCENE_CTX=null;
function circlePx(x,cxp,cyp,r,col){
  x.fillStyle=col;
  for(let y=-r;y<=r;y++){const w=Math.round(Math.sqrt(Math.max(0,r*r-y*y)));
    x.fillRect(Math.round(cxp-w),Math.round(cyp+y),w*2+1,1);}
}
function cloudShape(x,cxp,cyp,s,col){
  // one merged silhouette: each scanline is filled from the leftmost to the rightmost blob
  x.fillStyle=col;
  const blobs=[[0,0,14],[11,-3,10],[-12,1,9],[21,2,7],[-21,3,6],[5,4,9]];
  let top=1e9,bot=-1e9;
  blobs.forEach(b=>{top=Math.min(top,b[1]-b[2]);bot=Math.max(bot,b[1]+b[2]);});
  for(let y=Math.ceil(top*s);y<=bot*s;y++){
    let lo=1e9,hi=-1e9,any=false;
    blobs.forEach(b=>{
      const rr=b[2]*s, dy=y-b[1]*s;
      if(Math.abs(dy)>rr) return;
      const w=Math.sqrt(rr*rr-dy*dy)*0.98;
      lo=Math.min(lo,b[0]*s-w); hi=Math.max(hi,b[0]*s+w); any=true;
    });
    if(any) x.fillRect(Math.round(cxp+lo),Math.round(cyp+y),Math.max(1,Math.round(hi-lo)),1);
  }
}
function ridge(x,baseY,amp,freq,phase,col,step){
  x.fillStyle=col;
  for(let px=0;px<480;px+=1){
    const v=Math.sin((px+phase)*freq)*amp+Math.sin((px+phase)*freq*2.7)*amp*.35+Math.sin((px+phase)*freq*.4)*amp*.6;
    const top=Math.round(baseY-v);
    x.fillRect(px,top,1,270-top);
  }
}
function drawPyramid(x,px,baseY,w,col,colD){
  const h=Math.round(w*.72);
  for(let i=0;i<h;i++){
    const ww=Math.round(w*(1-i/h));
    x.fillStyle=i%7===0?colD:col;
    x.fillRect(Math.round(px-ww/2),baseY-i,ww,1);
  }
  x.fillStyle=colD;
  for(let i=0;i<h;i++){const ww=Math.round(w*(1-i/h));x.fillRect(Math.round(px+ww/2)-2,baseY-i,2,1);}
}
function drawPalm(x,px,baseY,h){
  x.fillStyle='#0c1722';
  for(let i=0;i<h;i++){x.fillRect(px+Math.round(i*0.14),baseY-i,2,1);}
  const tx=px+Math.round(h*0.14)+1, ty=baseY-h;
  const fr=[[-5,-2],[-4,-3],[-2,-4],[2,-4],[4,-3],[5,-2],[0,-5]];
  for(const[dx,dy]of fr){
    for(let k=1;k<=3;k++)x.fillRect(tx+Math.round(dx*k/3),ty+Math.round(dy*k/3),1,1);
  }
}
function drawCity(x,off,baseY,col,lit){
  const B=[[0,34,18],[22,20,26],[46,28,14],[78,44,22],[106,24,30],[134,38,16],[158,30,24],[192,50,20],[220,26,34],[252,36,18],[276,22,28],[304,42,16],[330,28,24],[360,34,30],[396,24,18],[424,40,26],[456,20,20]];
  for(const[bx,bw,bh]of B){
    const px=((bx-off)%520+520)%520-20;
    x.fillStyle=col; x.fillRect(px,baseY-bh,bw,bh);
    if(lit){x.fillStyle='rgba(255,214,120,.55)';
      for(let wy=baseY-bh+3;wy<baseY-3;wy+=5)for(let wx=px+3;wx<px+bw-2;wx+=4){
        if(((wx*7+wy*13+Math.floor(off/40))%11)<4)x.fillRect(wx,wy,2,2);}}
  }
}
function planePos(p){
  let y=86+Math.sin(p*Math.PI*3.4)*4;
  let ang=Math.sin(p*Math.PI*3.4+1.2)*0.03;
  if(p<0.07){const k=p/0.07, e=k*k*(3-2*k); y=170-(170-86)*e; ang=-0.30*(1-k);}
  if(p>0.93){y=86+(p-0.93)*380; ang=-0.09;}
  return {x:96+p*320,y,ang};
}
function renderScene(x,W,H,o){
  SCENE_CTX=x;
  const p=o.p, t=o.t, hz=o.horizon;
  // sky: one clean gradient, no dithering
  const n=BANDS.length;
  const skyG=x.createLinearGradient(0,0,0,hz);
  for(let i=0;i<n;i++) skyG.addColorStop(i/(n-1),BANDS[i]);
  x.fillStyle=skyG; x.fillRect(0,0,W,hz);
  // stars
  for(const s of STARS){ if(s.y>hz*0.62) continue;
    const a=s.b*(0.55+0.45*Math.sin(t*1.6+s.ph));
    x.fillStyle=`rgba(255,244,220,${a.toFixed(2)})`;
    x.fillRect(Math.round(s.x),Math.round(s.y),1,1);
    if(s.b>.9)x.fillRect(Math.round(s.x)+1,Math.round(s.y),1,1);}
  // sun
  const sunX=330-p*90, sunY=hz-34;
  circlePx(x,sunX,sunY,34,'rgba(255,140,80,.09)');
  circlePx(x,sunX,sunY,26,'rgba(255,170,90,.14)');
  circlePx(x,sunX,sunY,20,'rgba(255,200,120,.22)');
  circlePx(x,sunX,sunY,15,'#ffd07a');
  circlePx(x,sunX,sunY,12,'#ffeaa6');
  circlePx(x,sunX,sunY,9,'#fff6cf');
  // far mountains
  ridge(x,hz-6,16,0.010,-p*160,'#1e3853');
  // clouds (parallax)
  for(const c of CLOUDS){
    const px=((c.x-p*260*c.sp)%700+700)%700-90;
    const py=c.y+Math.sin(t*.4+c.x)*2;
    if(c.dep<.4) cloudShape(x,px,py,c.s,'rgba(255,190,150,.30)');
    else cloudShape(x,px,py,c.s,'rgba(60,28,74,.55)');
    if(c.dep>.75) cloudShape(x,px,py,c.s*.9,'rgba(255,205,160,.22)');
  }
  // landmarks by theme
  const off=p*900;
  if(o.theme==='desert'){
    ridge(x,hz+2,9,0.018,-off*.7,'#223d59');
    /* no parallax pyramids: the Cairo station landmark carries them, and a second wrapped cluster clipped at the edge read as a duplicate */
    const cityA=Math.max(0,1-p/0.32);
    if(cityA>0.02){x.globalAlpha=cityA; drawCity(x,off*.9,hz+8,'#132538',true); x.globalAlpha=1;}
    for(let i=0;i<7;i++){const px=((i*180+40-off*1.1)%760+760)%760-80;
      drawPalm(x,px,hz+12,16+(i%3)*4);}
  } else if(o.theme==='sea'){
    x.fillStyle='#1d2a5c'; x.fillRect(0,hz,480,H-hz);
    for(let y=hz;y<H;y+=3){x.fillStyle='rgba(120,190,255,.10)';
      for(let px=((y*13+Math.floor(t*8))%6);px<480;px+=9)x.fillRect(px,y,4,1);}
    ridge(x,hz-2,12,0.014,-off*.6,'#1a2f44');
    ridge(x,hz+1,7,0.022,-off*.85,'#16283c');
    for(let i=0;i<4;i++){const px=((i*230+60-off*1.05)%820+820)%820-70;
      drawPalm(x,px,hz+11,13+(i%2)*4);}
    // boats
    for(let i=0;i<3;i++){const px=((i*260+80-off*1.2)%800+800)%800-60;
      x.fillStyle='#0b1520';x.fillRect(px,hz+6,14,3);x.fillRect(px+6,hz,2,7);
      x.fillStyle='#ffe9c7';x.fillRect(px+8,hz+1,5,4);}
  } else {
    ridge(x,hz+1,10,0.016,-off*.7,'#203850');
    drawCity(x,off*.95,hz+6,'#122436',true);
    for(let i=0;i<5;i++){const px=((i*200+70-off*1.15)%820+820)%820-70;
      drawPalm(x,px,hz+14,18+(i%2)*6);}
  }
  // station landmark for the place we are in
  try{
    const st=(typeof S!=='undefined'&&S&&S.route)?S.route.stops:null;
    if(st&&st.length){
      const ns=st.length;
      let kk=ns-2; for(let i=0;i<ns-1;i++){ if(p<st[i+1].f){ kk=i; break; } }
      const f0=st[kk].f, f1=st[kk+1].f;
      const q=Math.min(1,Math.max(0,(p-f0)/((f1-f0)||1)));
      const si = q<0.5 ? kk : kk+1;
      const a=STATION_ART[st[si].n];
      if(a){
        x.save(); x.globalAlpha=0.07; x.fillStyle=a.tint; x.fillRect(0,0,W,hz); x.restore();
        const prog = q<0.5 ? 1-2*q : 2*q-1;
        const cx=300-prog*12;
        const sc=1.24+0.12*prog;
        const base=hz+8; if(o.theme==='sea'){ x.fillStyle='#c9a866'; x.fillRect(Math.round(cx-58*sc),base,Math.round(116*sc),4); x.fillStyle='#9a7a44'; x.fillRect(Math.round(cx-58*sc),base+4,Math.round(116*sc),2); }
        drawStationExtras(x,a.lm,cx,base,sc,hz,t);
        drawLandmark(x,a.lm,cx,base,sc);
      }
    }
  }catch(e){}
  // ground
  const gy=hz+8;
  if(o.theme==='sea'){
    // open water with sun glitter
    const wg=x.createLinearGradient(0,gy,0,H);
    wg.addColorStop(0,'#243a50');wg.addColorStop(.35,'#1c3248');wg.addColorStop(1,'#0d1a28');
    x.fillStyle=wg; x.fillRect(0,gy,480,H-gy);
    for(let i=0;i<26;i++){
      const wy=gy+6+i*4, amp=1+i*.25;
      const wx0=((i*37+t*12)%520)-40;
      x.fillStyle='rgba(255,196,140,'+(0.10+0.10*Math.sin(t+i)).toFixed(2)+')';
      x.fillRect(wx0,wy,14+i*2,1);
      x.fillStyle='rgba(120,170,240,.10)';
      x.fillRect((wx0+180)%500,wy+2,10,1);
    }
    // glitter under the sun
    for(let i=0;i<40;i++){
      const gx=300+Math.sin(i*1.7)*46+Math.sin(t*2+i)*2, gyy=gy+8+i*3;
      x.fillStyle='rgba(255,220,150,'+(0.30*Math.abs(Math.sin(t*1.4+i))).toFixed(2)+')';
      x.fillRect(Math.round(gx),gyy,2+(i%3),1);
    }
    // reef silhouette in the far water
    x.fillStyle='#0a141e';
    for(let i=0;i<4;i++){const rx=((i*180+60-off*.6)%760+760)%760-80;
      x.fillRect(rx,gy+16,26,4); x.fillRect(rx+8,gy+13,10,3);}
    // foreground beach
    x.fillStyle='#070f18';
    for(let px=0;px<480;px++){
      const v=Math.sin((px-off*1.4)*.02)*4+Math.sin((px-off*1.4)*.008)*6;
      x.fillRect(px,Math.round(H-54-v),1,60);
    }
    for(let i=0;i<3;i++){const px=((i*191+40-off*1.4)%700+700)%700-80;drawPalm(x,px,H-52,16);}
  } else {
  x.fillStyle='#162738'; x.fillRect(0,gy,480,H-gy);
  const bands=[[gy+1,6,.016,-off*.30,'#203449','#3e5d7c'],
               [gy+14,8,.012,-off*.45,'#182839','#2b425a'],
               [gy+30,10,.0085,-off*.62,'#0f1d2c','#1d2b3a']];
  for(const [by,amp,fq,ph,col,rim] of bands){
    const tops=[];
    for(let px=0;px<480;px++){
      const v=Math.sin((px+ph)*fq)*amp+Math.sin((px+ph)*fq*2.3)*amp*.45+Math.sin((px+ph)*fq*.4)*amp*.6;
      tops.push(Math.round(by-v));
    }
    x.fillStyle=col;
    for(let px=0;px<480;px++) x.fillRect(px,tops[px],1,H-tops[px]);
    x.fillStyle=rim;
    for(let px=0;px<480;px++) x.fillRect(px,tops[px],1,1);
    // sand ripple texture
    x.fillStyle=rim;
    x.globalAlpha=.45;
    for(let i=0;i<70;i++){
      const rx=Math.round(((i*53+by*31-off*.45)%540+540)%540)-30;
      const ry=by+3+((i*17)%26);
      if(ry>tops[Math.max(0,Math.min(479,rx))]+1) x.fillRect(rx,ry,3+(i%3),1);
    }
    x.globalAlpha=1;
  }
  // village with lit windows
  for(let i=0;i<3;i++){
    const vx=((i*260+120-off*.9)%700+700)%700-90, vy=gy+18;
    x.fillStyle='#0e1a26'; x.fillRect(vx,vy-9,14,10); x.fillRect(vx+15,vy-6,10,7);
    x.fillStyle='rgba(255,196,92,.55)'; x.fillRect(vx+3,vy-6,2,2); x.fillRect(vx+9,vy-6,2,2); x.fillRect(vx+18,vy-4,2,2);
  }
  // distant palms
  for(let i=0;i<7;i++){
    const px=((i*127+40-off*1.15)%640+640)%640-70;
    drawPalm(x,px,gy+24,9+(i%3)*3);
  }
  // foreground silhouette
  x.fillStyle='#060d14';
  for(let px=0;px<480;px++){
    const v=Math.sin((px-off*1.6)*.03)*3+Math.sin((px-off*1.6)*.011)*5;
    x.fillRect(px,Math.round(H-22-v),1,26);
  }
  for(let i=0;i<4;i++){
    const px=((i*171+30-off*1.6)%680+680)%680-80;
    drawPalm(x,px,H-26,13+(i%2)*5);
  }
  }
  // wind streaks
  for(let i=0;i<5;i++){
    const wx=((i*97+t*26)%560)-40, wy=gy+6+i*7;
    x.fillStyle='rgba(255,200,150,.10)'; x.fillRect(Math.round(wx),wy,10,1);
  }
  // birds
  for(let i=0;i<4;i++){
    const bx=((S.t*6+i*137)%560)-40, by=62+i*11+Math.sin(S.t*.9+i)*2;
    x.fillStyle='rgba(26,13,40,.6)';
    x.fillRect(Math.round(bx),Math.round(by),1,1);
    x.fillRect(Math.round(bx)+1,Math.round(by)-1,1,1);
    x.fillRect(Math.round(bx)+2,Math.round(by),1,1);
  }
  // runway near arrival
  if(p>0.84){
    const a=Math.min(1,(p-0.84)/0.08);
    x.globalAlpha=a;
    x.fillStyle='#202b36'; x.fillRect(244,hz+17,236,15);
    x.fillStyle='#2f3e4d'; x.fillRect(244,hz+17,236,1);
    x.fillStyle='#ffe9c7';
    for(let i=0;i<9;i++)x.fillRect(258+i*24,hz+23,12,2);
    for(let i=0;i<10;i++){
      const lx=250+i*23;
      x.fillStyle='rgba(255,196,92,'+(0.45+0.55*Math.abs(Math.sin(t*5+i))).toFixed(2)+')';
      x.fillRect(lx,hz+16,2,2);
    }
    x.globalAlpha=1;
  }
  // departure runway (fades as we climb out)
  if(p<0.12){
    const a=1-p/0.12;
    x.globalAlpha=a*0.9;
    x.fillStyle='#202b36'; x.fillRect(0,hz+16,190,16);
    x.fillStyle='#ffe9c7';
    for(let i=0;i<7;i++)x.fillRect(8+i*25,hz+23,12,2);
    x.globalAlpha=1;
  }
  // contrail
  if(o.plane && p>0.02){
    for(let i=1;i<=16;i++){
      const q=Math.max(0,p-i*0.008), pp=planePos(q);
      const a=(1-i/17)*0.5;
      x.fillStyle=`rgba(255,240,220,${a.toFixed(2)})`;
      const sz=i<5?3:2; x.fillRect(Math.round(pp.x-30),Math.round(pp.y+1+(o.yoff||0)),sz,sz);
    }
  }
  if(o.plane){
    const pp=planePos(p);
    drawPlane(x,pp.x,pp.y+(o.yoff||0),pp.ang,t);
  }
}

/* ============ app ============ */
const ROUTES=[
 {id:'asw',from:'القاهرة',to:'أسوان',code:'CAI-ASW',theme:'desert',realMin:80,
  stops:[{n:'القاهرة',f:0},{n:'المنيا',f:.27},{n:'سوهاج',f:.55},{n:'الأقصر',f:.78},{n:'أسوان',f:1}],
  tag:'صحرا ونيل ونخيل'},
 {id:'ssh',from:'القاهرة',to:'شرم الشيخ',code:'CAI-SSH',theme:'sea',realMin:60,
  stops:[{n:'القاهرة',f:0},{n:'السويس',f:.35},{n:'سانت كاترين',f:.7},{n:'شرم الشيخ',f:1}],
  tag:'بحر وجبال سينا'},
 {id:'alx',from:'الإسكندرية',to:'القاهرة',code:'ALY-CAI',theme:'coast',realMin:45,
  stops:[{n:'الإسكندرية',f:0},{n:'دمنهور',f:.34},{n:'طنطا',f:.66},{n:'القاهرة',f:1}],
  tag:'ساحل وعمارات'}
];

/* ---- per-station landmarks: the famous thing in each place ---- */
const STATION_ART={
  'القاهرة':{lm:'pyramids',tint:'#c96a4a',mon:'أهرامات الجيزة'},
  'المنيا':{lm:'cliffs',tint:'#b07a58',mon:'مقابر بني حسن'},
  'سوهاج':{lm:'temple',tint:'#c98a5a',mon:'معبد أبيدوس'},
  'الأقصر':{lm:'karnak',tint:'#e0a060',mon:'معبد الكرنك'},
  'أسوان':{lm:'abusimbel',tint:'#d98a5a',mon:'معبد أبو سمبل'},
  'السويس':{lm:'canal',tint:'#7fb6d9',mon:'قناة السويس'},
  'شرم الشيخ':{lm:'reef',tint:'#63d2ff',mon:'شعاب البحر الأحمر'},
  'سانت كاترين':{lm:'mount',tint:'#9a8fb0',mon:'جبل موسى'},
  'الإسكندرية':{lm:'lighthouse',tint:'#7fb6d9',mon:'فنار الإسكندرية'},
  'دمنهور':{lm:'palms',tint:'#8fc07a',mon:'النيل والنخيل'},
  'طنطا':{lm:'domes',tint:'#c9a05a',mon:'مسجد السيد البدوي'}
};

function drawStationExtras(x,kind,cx,by,s,hz,t){
  const P=(gx,gy,gw,gh,c)=>{const X0=Math.round(cx+gx*s),X1=Math.round(cx+(gx+gw)*s),Y0=Math.round(by+gy*s),Y1=Math.round(by+(gy+gh)*s);x.fillStyle=c;x.fillRect(X0,Y0,Math.max(1,X1-X0),Math.max(1,Y1-Y0));};
  const palm=(ox,h)=>{ P(ox,-h,3,h,'#2a1d12'); P(ox-7,-h-6,16,5,'#2b7f4a'); P(ox-4,-h-10,10,4,'#35915a'); };
  const water=(w)=>{ P(-w,-2,w*2,2,'#1d4a63'); for(let i=0;i<w/8;i++) P(-w+i*12,-1,5,1,'#2a5a7a'); };
  if(kind==='karnak'||kind==='abusimbel'){
    palm(-92,14); palm(-80,17); palm(84,15); palm(96,12);
  } else if(kind==='cliffs'){
    palm(-96,13); palm(-84,16); palm(88,14); palm(100,12);
  } else if(kind==='pyramids'){
    palm(-98,12); palm(-86,15); palm(-74,11); palm(94,13); palm(106,10);
  } else if(kind==='temple'||kind==='domes'){
    palm(-92,13); palm(90,14);
  } else if(kind==='lighthouse'){
    palm(-92,13); palm(90,14);
  } else if(kind==='palms'){
    water(104);
  } else if(kind==='reef'){
    water(120);
  } else if(kind==='canal'){
    palm(-88,15); palm(86,14);
  }
}

/* Every landmark is drawn in the same frame: 150 wide x 56 tall, base on y=0,
   one unit of ink, one palette, one horizon. */
function drawLandmark(x,kind,cx,by,s){
  const P=(gx,gy,gw,gh,c)=>{const X0=Math.round(cx+gx*s),X1=Math.round(cx+(gx+gw)*s),Y0=Math.round(by+gy*s),Y1=Math.round(by+(gy+gh)*s);x.fillStyle=c;x.fillRect(X0,Y0,Math.max(1,X1-X0),Math.max(1,Y1-Y0));};
  const tri=(w,h,c1,c2,ox)=>{for(let i=0;i<h;i++){const ww=Math.max(2,Math.round(w*(i+1)/h));P(ox-Math.round(ww/2),-h+i,ww,1,c1);P(ox+Math.round(ww*0.20),-h+i,Math.max(1,Math.round(ww*0.30)),1,c2);}};
  const SD={l:'#e3c489',m:'#c9a866',d:'#9a7a44',s:'#6d5228'};
  const SN={l:'#efe0bd',m:'#d6bd8f',d:'#a98c5f',s:'#7a6039'};
  if(kind==='pyramids'){
    P(-75,0,150,2,SD.s);
    tri(62,54,'#dcb35f','#b8903c',30);
    tri(44,38,'#cfa952','#a8813a',-32);
    tri(32,27,'#c9a24c','#9d7833',64);
    P(29,-54,3,3,'#f7e2ab');
    P(6,-6,22,6,SD.d); P(4,-9,9,5,SD.m); P(6,-11,5,3,SD.l);
    P(-70,0,26,2,SD.m);
  } else if(kind==='cliffs'){
    // Beni Hassan: a steep banded cliff with rock-cut tomb porches
    const R={lit:'#e2c68f',mid:'#bd9a5c',sh:'#9a7a44',dk:'#75592d',dk2:'#54401f'};
    P(-75,0,150,3,R.dk2);
    const top=[[-75,3],[-71,14],[-67,30],[-59,43],[-52,40],[-45,47],[-37,44],[-29,51],[-21,48],[-13,53],[-5,50],[3,54],[11,49],[19,52],[27,46],[35,49],[43,42],[51,45],[59,36],[67,32],[71,14],[75,3]];
    for(let i=0;i<top.length-1;i++){ const c=top[i], n=top[i+1];
      for(let gx=c[0];gx<n[0];gx++){ const h=Math.round(c[1]+(n[1]-c[1])*(gx-c[0])/Math.max(1,(n[0]-c[0])));
        P(gx,-h,1,h,R.mid); P(gx,-h,1,2,R.lit);
        if(h>36) P(gx,-h+2,1,1,R.sh);
      } }
    for(let gx=-74;gx<74;gx++){ const d=13+((gx*7)%5); P(gx,-d,1,d,R.sh); }
    // shade the recessed ledges
    [[-52,26,26],[-20,20,22],[12,24,28]].forEach(b=>{ for(let y=0;y<4;y++) P(b[0],-b[1]-y,b[2],1,R.dk); });
    [[-58,30],[-41,26],[-24,32],[-9,24],[7,30],[22,22],[38,28],[53,20]].forEach(c=>{
      for(let y=0;y<c[1];y++){ if((y+c[0])%11<7) P(c[0],-c[1]+y-4,1,1,R.dk); }
    });
    for(let gx=-70;gx<64;gx++){ if((gx%13)<9) P(gx,-24,1,1,R.dk); }
    for(let gx=-64;gx<70;gx++){ if(((gx+5)%17)<11) P(gx,-13,1,1,R.dk); }
    const tomb=(ox,oy,w,h)=>{
      P(ox-2,oy-3,w+4,3,R.lit);
      P(ox-2,oy-1,w+4,1,R.dk);
      P(ox,oy,w,h,'#1b120a');
      P(ox+1,oy-3,Math.max(1,w-2),3,'#1b120a');
      P(ox-2,oy,w+4,1,'#1b120a');
      P(ox-2,oy-3,2,h+3,R.lit); P(ox+w,oy-3,2,h+3,R.sh);
      P(ox+2,oy+1,1,h-1,'#3b2a13'); P(ox+w-3,oy+1,1,h-1,'#3b2a13');
      P(ox-3,oy+h,w+6,2,R.dk);
    };
    tomb(-54,-25,13,12); tomb(-29,-33,12,11); tomb(-4,-37,13,12); tomb(23,-28,11,10);
    for(let i=0;i<15;i++){ const gx=-74+i*10, h=4+((i*5)%5); P(gx,-h,10,h,R.sh); P(gx,-h,10,1,R.mid); }
    P(-75,0,150,2,R.dk2);
  } else if(kind==='temple'){
    // Abydos: the long temple of Seti I — colonnade behind a low wall, one doorway, two flagpoles
    P(-75,0,150,2,SD.s);
    // enclosure wall
    P(-62,-14,124,14,SN.d); P(-62,-14,124,2,SN.m); P(-62,-16,124,2,SN.l);
    // main hall
    P(-34,-44,68,30,SN.m); P(-34,-44,68,3,SN.l); P(-34,-17,68,3,SN.d);
    // cornice
    P(-37,-47,74,3,SN.l); P(-37,-44,74,1,SN.d);
    // colonnade: seven thick columns
    for(let i=0;i<7;i++){ const ox=-31+i*9;
      P(ox,-40,7,23,SN.l); P(ox+5,-40,2,23,SN.d); P(ox,-42,7,2,SN.l); }
    // central doorway with a lintel
    P(-7,-38,14,21,'#17110b'); P(-7,-39,14,2,SN.d); P(-4,-35,8,1,'#f2a93b');
    // steps in front of the door
    P(-10,-9,20,3,SN.d); P(-12,-6,24,3,SN.m); P(-14,-3,28,3,SN.d);
    // two flagpoles with pennants
    P(-46,-58,2,58,SN.d); P(-48,-60,6,3,'#f2a93b'); P(-46,-57,1,4,'#f2a93b'); P(44,-56,2,56,SN.d); P(42,-58,6,3,'#f2a93b'); P(45,-55,1,4,'#f2a93b');
    // sand drifts at the base
    for(let i=0;i<9;i++){ const ox=-70+i*17; P(ox,-3,14,3,SD.d); P(ox+2,-5,10,2,'#b8975a'); }
  } else if(kind==='karnak'){
    P(-75,0,150,2,SD.s);
    const pylon=(ox)=>{ for(let r=0;r<50;r++){ const w=Math.round(24+12*r/49); const x0=ox-Math.round(w/2);
      P(x0,-50+r,w,1,'#cbb083'); P(x0,-50+r,Math.max(1,Math.round(w*0.55)),1,'#e8d3a8'); P(x0+Math.round(w*0.55),-50+r,w-Math.round(w*0.55),1,'#a98c5f'); } };
    pylon(-34); pylon(34);
    P(-34,-52,5,3,'#f2a93b'); P(30,-52,5,3,'#f2a93b');
    P(-12,-40,24,40,'#6b4a2a'); P(-9,-38,18,38,'#17110b'); P(-12,-40,24,2,'#e8d3a8');
    const ob=(ox,h)=>{for(let r=0;r<h;r++){const w=Math.round(4+3*r/h),x0=ox-Math.round(w/2);P(x0,-h+r,w,1,'#f2e3b6');P(x0,-h+r,Math.max(1,Math.round(w*0.5)),1,'#fff6d8');}P(ox-4,-h-3,9,2,'#f2a93b');P(ox-3,-h-1,7,2,'#e0a060');};ob(-58,46);ob(58,42);
    for(let i=0;i<6;i++){ const ox=-30+i*12; P(ox,-13,7,13,'#b98f57'); P(ox,-13,1,13,'#8f6836'); P(ox,-15,7,2,'#e8d3a8'); }
  } else if(kind==='abusimbel'){
    P(-75,0,150,2,SD.s);
    for(let r=0;r<52;r++){ const w=Math.round(84+40*r/51); P(-Math.round(w/2),-52+r,w,1, r<2?'#e0ab63':(r%11===0?'#c08a45':'#b8803f')); }
    P(-58,-46,14,6,'#a87536'); P(44,-46,14,6,'#a87536'); P(-62,-40,8,6,'#a87536'); P(54,-40,8,6,'#a87536');
    P(-42,-52,84,4,'#e0ab63'); P(-42,-48,84,2,'#8f5f28'); P(-40,-44,80,2,'#c99250');
    for(let i=0;i<11;i++){ const w=Math.round(8*Math.sin(Math.PI*(i+0.5)/11)); P(-w,-41+i,w*2,1,'#f2c14e'); }
    P(-2,-36,4,3,'#fff0c0');
    P(-8,-26,16,26,'#1a120b'); P(-5,-24,10,24,'#080604'); P(-8,-27,16,2,'#c99250');
    [-38,-24,10,24].forEach((ox)=>{
      P(ox,-26,14,26,'#a2703a'); P(ox+1,-26,3,26,'#c99250');
      P(ox+1,-34,12,9,'#b8803f'); P(ox+2,-37,10,4,'#c99250');
      P(ox+3,-31,2,2,'#3a2410'); P(ox+9,-31,2,2,'#3a2410');
      P(ox+4,-25,6,25,'#8f5f28'); P(ox+6,-24,2,24,'#6b451c');
      P(ox-1,-18,2,18,'#8f5f28'); P(ox+13,-18,2,18,'#8f5f28');
      P(ox,-2,14,2,'#7d5228');
    });
  } else if(kind==='canal'){
    // Suez Canal: sand banks either side, the channel between them, a container ship sliding through
    for(let gx=-75;gx<75;gx++){ const e=Math.min(1,(gx+75)/18,(75-gx)/18); const hh=Math.max(1,Math.round(6*e)); P(gx,-hh,1,hh,SD.s); }
    for(let gx=-75;gx<75;gx++){ const e=Math.min(1,(gx+75)/16,(75-gx)/16); const hh=Math.max(1,Math.round(12*e)); P(gx,-hh,1,hh,'#1d4a63'); if(hh>5){ P(gx,-hh,1,2,'#2f8fa8'); P(gx,-hh,1,1,'#63d2ff'); } }
    for(let gx=-75;gx<-33;gx++){ const e=Math.min(1,(gx+75)/14); const hh=Math.round(3+6*e); P(gx,-hh,1,hh,SD.m); if(e>.55)P(gx,-hh,1,1,SD.l); }
    for(let gx=33;gx<75;gx++){ const e=Math.min(1,(75-gx)/14); const hh=Math.round(3+6*e); P(gx,-hh,1,hh,SD.m); if(e>.55)P(gx,-hh,1,1,SD.l); }
    for(let i=0;i<5;i++) P(-72+i*16,-13,6,2,SD.d);
    for(let i=0;i<5;i++) P(38+i*8,-13,5,2,SD.d);
    // container ship, side on, in the channel
    P(-30,-18,60,8,'#2a3b4c'); P(-30,-18,60,2,'#3d5568'); P(-30,-11,60,1,'#16222e');
    P(-27,-24,10,6,'#c9541f'); P(-16,-24,10,6,'#2f8fa8'); P(-5,-24,10,6,'#f2a93b');
    P(6,-24,10,6,'#63d2ff'); P(17,-24,9,6,'#8f7cff');
    for(let i=0;i<5;i++) P(-26+i*11,-24,8,1,'#f5efe3');
    P(26,-26,6,8,'#e0d6bd'); P(27,-28,4,3,'#f5efe3'); P(28,-25,2,2,'#16222e');
    P(-32,-20,3,5,'#16222e'); P(29,-16,4,2,'#16222e');
    // channel markers
    P(-36,-20,2,9,'#c9541f'); P(-37,-22,4,2,'#f5efe3');
    P(35,-18,2,8,'#c9541f'); P(34,-20,4,2,'#f5efe3');
  } else if(kind==='reef'){
    // شرم الشيخ: shallow lagoon with a broken surface, reef heads off the sand, a dhow under sail
    const lerp=function(a,b,t){return [Math.round(a[0]+(b[0]-a[0])*t),Math.round(a[1]+(b[1]-a[1])*t),Math.round(a[2]+(b[2]-a[2])*t)];};
    const rgb=function(c){return 'rgb('+c[0]+','+c[1]+','+c[2]+')';};
    const DEEP=[13,53,80], SHAL=[47,168,173];
    for(let gx=-75;gx<75;gx++){
      const e=Math.min(1,(gx+75)/8,(75-gx)/8);
      const wave=Math.round(2.4*Math.sin(gx*0.085)+1.1*Math.sin(gx*0.21+1.1));
      const top=-Math.max(0,Math.round((27+wave)*e));
      const depth=Math.max(1,-top);
      for(let yy=top;yy<0;yy++){
        const t=Math.min(1,Math.max(0,(-yy)/depth));
        P(gx,yy,1,1,rgb(lerp(DEEP,SHAL,t*t)));
      }
    }
    for(let gx=-75;gx<75;gx++){
      const e=Math.min(1,(gx+75)/14,(75-gx)/14);
      const wob=Math.round(1.2*Math.sin(gx*0.21)+0.8*Math.sin(gx*0.07+1.3));
      const hh=Math.max(1,Math.round(7*e)+wob);
      for(let yy=-hh;yy<0;yy++){ P(gx,yy,1,1,yy<-hh+2?'#2a6568':'#31757a'); }
      P(gx,-hh,1,1,'#3a8280');
    }
    const head=function(cx,half,hgt,seed){
      for(let gx=Math.round(cx-half);gx<=Math.round(cx+half);gx++){
        const t=(gx-cx)/half;
        const shape=Math.pow(Math.max(0,1-t*t),0.62);
        const noise=0.74+0.20*Math.sin(gx*0.19+seed)+0.10*Math.sin(gx*0.47+seed*1.7);
        let hh=Math.round(hgt*shape*noise);
        if(hh<=0) continue;
        for(let yy=-hh;yy<0;yy++){
          const d=(-yy)/hh;
          const col=d<0.55?'#24414b':(d<0.82?'#315a5a':'#3f7663');
          P(gx,yy,1,1,col);
        }
        if(hh>4) P(gx,-hh,1,1,'#4f8a6e');
      }
    };
    head(-70,12,14,3.3); head(-46,13,12,0.6); head(-12,8,7,4.1);
    head(46,12,9,1.4); head(70,11,12,5.2);
    const bush=function(ox,foot,hh,c1,c2){
      P(ox-2,foot-2,5,2,c1);
      P(ox-2,foot-4,1,2,c1); P(ox,foot-4,1,3,c2); P(ox+2,foot-4,1,2,c1);
      P(ox-3,foot-2,1,2,c2); P(ox+3,foot-2,1,2,c2);
      if(hh>4){ P(ox,foot-6,1,2,c1); P(ox-1,foot-3,1,1,c2); P(ox+1,foot-3,1,1,c2); }
    };
    bush(-40,-9,4,'#e0736a','#f2a08f');
    bush(-32,-9,5,'#f2a93b','#ffd07a');
    bush(-28,-11,5,'#c96a8f','#e79ab5');
    bush(-20,-6,4,'#e0736a','#f2a08f');
    bush(-6,-6,4,'#f2a93b','#ffd07a');
    bush(2,-6,5,'#e0736a','#f2a08f');
    bush(68,-11,4,'#c96a8f','#e79ab5');
    for(let gx=6;gx<54;gx++){
      const t=(gx-6)/48;
      const endRise=(t<0.125||t>0.875)?1:0; const deckY=-8-endRise;
      const rows=6+Math.round(1*Math.sin(Math.PI*t));
      for(let r=0;r<rows;r++){
        const yy=deckY+r;
        P(gx,yy,1,1,r===0?'#a97a48':(r<rows-2?'#8a5a32':'#5a3619'));
      }
    }
    P(30,-30,2,22,'#c9a866');
    for(let k=0;k<15;k++){ const w=Math.round(14*(k+1)/15); P(32,-7-15+k,w,1,'#f5efe3'); P(32+w-3,-7-15+k,3,1,'#d6c9ae'); }
    P(30,-32,5,2,'#e0736a');
  
} else if(kind==='lighthouse'){
    // فنار الإسكندرية: the Pharos on its stone base, lantern lit, amber beam
    P(-75,0,150,3,SD.s);
    P(-75,-12,150,12,'#1d4a63');
    P(-75,-12,150,2,'#2a6a86');
    for(let i=0;i<24;i++){ const gx=-70+i*6; P(gx,-5+((i*7)%3),4,1,'#2a5a7a'); }
    // stone platform
    P(-30,-18,60,7,SN.d); P(-30,-18,60,2,SN.m); P(-32,-20,64,2,SN.l);
    // tower, tapering in three stages
    P(-13,-44,26,26,SN.l); P(-13,-44,26,2,SN.m); P(7,-44,6,26,SN.d);
    P(-9,-52,18,9,SN.l); P(3,-52,6,9,SN.d); P(-11,-53,22,2,SN.l);
    P(-6,-60,12,8,SN.l); P(2,-60,4,8,SN.d); P(-8,-61,16,2,SN.l);
    // lantern room and amber beam
    P(-4,-66,8,6,'#1b2a3a'); P(-3,-65,6,4,'#ffd07a');
    P(-24,-64,20,2,'#f2a93b'); P(4,-64,20,2,'#f2a93b');
    P(-6,-68,12,2,SN.d);
    // small boats at the waterline
    P(-62,-7,14,3,'#6d4a2a'); P(-56,-10,2,3,'#c9a866');
    P(46,-7,16,3,'#6d4a2a'); P(52,-11,2,4,'#efe6d0');
  } else if(kind==='palms'){
    // دمنهور: Nile bank, date palms and a mud-brick house
    P(-75,0,150,3,SD.s);
    P(-75,-14,150,14,'#1d4a63'); P(-75,-14,150,2,'#2a6a86');
    for(let i=0;i<26;i++){ const gx=-72+i*6; P(gx,-6+((i*5)%3),5,1,'#2a5a7a'); }
    // bank
    P(-75,-18,52,18,SD.m); P(-75,-20,52,2,SD.l);
    P(24,-18,51,18,SD.m); P(24,-20,51,2,SD.l);
    // date palms, tall trunks with crowns
    const date=(ox,h)=>{
      P(ox,-h,3,h,SD.s); P(ox+2,-h,1,h,SD.d);
      for(let a=0;a<5;a++){ const dx=(a-2)*4; P(ox-4+dx,-h-5,4,2,'#2b7f4a'); P(ox-2+dx,-h-8,3,2,'#35915a'); }
      P(ox-1,-h-10,4,3,'#2b7f4a');
    };
    date(-62,30); date(-48,38); date(-34,26); date(34,34); date(50,28); date(64,22);
    // mud-brick house on the far bank
    P(38,-26,18,8,SN.m); P(38,-28,18,2,SN.l); P(44,-31,6,3,SN.d); P(41,-24,4,5,'#3a2a18');
    // felucca
    P(-18,-8,30,4,'#7a4a2a'); P(-4,-40,2,32,'#c9a866');
    for(let i=0;i<28;i++){ const w=Math.round(22*(i+1)/28); P(-3,-40+i,w,1,'#efe6d0'); }
  } else if(kind==='mount'){
    P(-75,0,150,2,'#4b4660');
    const peak=(ox,w,h,cl,cd)=>{ for(let i=0;i<h;i++){ const ww=Math.max(2,Math.round(w*(i+1)/h));
      P(ox-Math.round(ww/2),-h+i,ww,1,cl); P(ox+Math.round(ww*0.18),-h+i,Math.max(1,Math.round(ww*0.34)),1,cd); } };
    peak(-14,62,54,'#6f6889','#4e4963');
    peak(28,44,36,'#665f7f','#48435b');
    peak(-46,30,22,'#5d5772','#423e55');
    P(-44,-38,2,20,'#8d86a8'); P(-42,-20,2,18,'#8d86a8');
    P(-2,-54,3,3,'#efeaf6');
    P(-40,-10,18,10,'#3a3650'); P(-38,-14,14,5,'#4a4560'); P(-33,-18,4,4,'#efeaf6'); P(-31,-12,3,3,'#ffd07a');
  }
}

const LINES=[
 'يلا بينا! الرحلة أحلى مع بعض.',
 'إنت شغال حلو، كمّل كده.',
 'فاضل شوية ونهبط. خلّيك معانا لحد الآخر!',
 'كل دقيقة بتقرّب الطيارة من الأرض.',
 'ركّز في اللي في إيدك وبس، إحنا معاك.',
 'شوف، المحطة جاية في النور هناك.',
 'أحسن رحلة بتبدأ وإنت ماشي، مش مستني.'
];
function nextStopLine(){ const nx=(S.route.stops||[]).find(x=>x.f>S.p); if(!nx) return 'قربنا نوصل.'; const m=Math.max(1,Math.round((nx.f-S.p)*(S.mins||25))); return MINS(m)+' كمان ونعدّي «'+nx.n+'».'; }
function lineText(i){ return LINES[i]; }
const S={route:ROUTES[0],mins:25,running:false,elapsed:0,p:0,landed:false,started:false,
  trips:null,totalMins:null,lineIdx:0,lineAt:0,t:0};
function ls(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v);}catch(e){return d;}}
function lsSet(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}
/* the ride count and lifetime minutes come from the server only (sekka_out: ride_trips / ride_mins).
   The old localStorage counters are removed here so no device can paint a number the server disagrees with. */
try{localStorage.removeItem('skystudy.trips');localStorage.removeItem('skystudy.mins');}catch(e){}
const $=s=>document.querySelector(s);
function toast(msg,ms,protectedHome=false){
  const d=document.createElement('div');d.className='toast';d.textContent=msg;
  const box=$('#toasts');
  for(const old of box.querySelectorAll('[data-welcome]')) old.remove();
  box.appendChild(d);
  if(protectedHome){
    d.dataset.welcome='1';
    d.style.width='max-content'; d.style.maxWidth='calc(100vw - 36px)';
    // Measure the visible home, not the sign-in form. Only use a genuine low gap.
    const place=()=>{
      if(!d.isConnected || !$('#scHome').classList.contains('on')){ finish(); return; }
      const vh=window.visualViewport?.height||innerHeight;
      const h=d.getBoundingClientRect().height+12; // shadow and entry animation
      const blocked=[...document.querySelectorAll('.topbar,.navstrip,#scHome > .hero,#scHome > .panel,footer')]
        .map(el=>el.getBoundingClientRect()).filter(r=>r.height>0&&r.bottom>0&&r.top<vh)
        .sort((a,b)=>b.bottom-a.bottom);
      let end=vh-8;
      for(const r of blocked){
        if(end-Math.max(r.bottom+6,vh*.5)>=h) break;
        end=Math.min(end,r.top-6);
      }
      if(end-h<vh*.5){ finish(); return; }
      box.style.bottom=Math.ceil(innerHeight-end+10)+'px';
    };
    const finish=()=>{ d.remove(); removeEventListener('scroll',place); removeEventListener('resize',place); window.visualViewport?.removeEventListener('resize',place); };
    place();
    if(d.isConnected){
      addEventListener('scroll',place,{passive:true}); addEventListener('resize',place);
      window.visualViewport?.addEventListener('resize',place);
      setTimeout(finish,ms||1500);
    }
    return;
  }
  /* a toast must never cover something tappable: sit it in the tallest band of the screen that no
     control occupies. If the message is too tall for any free band, fall back to just above the
     lowest control. */
  try{
    const vh=window.innerHeight;
    const rects=[];
    document.querySelectorAll('button,.btn,[role=button],input,select,textarea,a[href]').forEach(el=>{
      if(el.offsetParent===null) return;
      const r=el.getBoundingClientRect();
      if(r.height<=0 || r.bottom<=0 || r.top>=vh) return;
      rects.push([Math.max(0,r.top-6), Math.min(vh,r.bottom+6)]);
    });
    rects.sort((a,b)=>a[0]-b[0]);
    const bands=[]; let cur=8;
    for(const seg of rects){ if(seg[0]>cur) bands.push([cur,seg[0]]); if(seg[1]>cur) cur=seg[1]; }
    if(cur<vh-8) bands.push([cur,vh-8]);
    const h=Math.max(28, d.getBoundingClientRect().height || 44);
    /* stay as low on the screen as a free band allows: the lowest band that fits wins */
    bands.sort((a,b)=>b[0]-a[0]);
    let best=bands.find(b=>b[1]-b[0]>=h);
    if(!best){ bands.sort((a,b)=>(b[1]-b[0])-(a[1]-a[0])); best=bands[0]; }
    if(best && best[1]-best[0]>=h){
      const mid=(best[0]+best[1])/2;
      box.style.bottom=Math.round(vh-mid-h/2)+'px';
    }else{
      let lowTop=0;
      document.querySelectorAll('button,.btn,[role=button],input,select,textarea').forEach(el=>{
        if(el.offsetParent===null) return;
        const r=el.getBoundingClientRect();
        if(r.height<=0 || r.top>=vh || r.bottom<=0) return;
        if(r.top>lowTop) lowTop=r.top;
      });
      box.style.bottom = lowTop>0 ? Math.max(8, vh-lowTop+8)+'px' : '8px';
    }
  }catch(e){}
  setTimeout(()=>d.remove(),ms||2600);
}
let OFFLINE=false;
function netPill(on){
  let p=document.getElementById('netPill');
  if(!on){ if(p) p.remove(); return; }
  if(!p){
    p=document.createElement('div'); p.id='netPill';
    p.style.cssText='position:fixed;top:8px;left:50%;transform:translateX(-50%);z-index:99;background:#8a3b32;color:#f5efe3;font:600 12px/1.5 "Baloo Bhaijaan 2",sans-serif;padding:6px 12px;border-radius:999px;border:2px solid #0e1a2b;text-align:center';
    p.textContent='النت قطع — الطيارة ماشية بوقت الرحلة';
    document.body.appendChild(p);
  }
}
window.addEventListener('offline',()=>{
  OFFLINE=true; netPill(true);
  toast('النت قطع — الطيارة ماشية بوقت الرحلة، وهنزامن نفسها أول ما يرجع',5200);
});
window.addEventListener('online',()=>{
  if(!OFFLINE) return;
  OFFLINE=false; netPill(false);
  toast('رجع النت — بنجيب نفس مكان الرحلة',3200);
  Promise.resolve().then(()=>{ try{ rideRefresh(); }catch(e){} try{ loadCrew(); }catch(e){} })
    .then(()=>{ try{ if(RIDE.id&&RIDE.joined) syncToRide(); }catch(e){} })
    .catch(()=>{});
});
function fmt(s){s=Math.max(0,Math.ceil(s));const m=Math.floor(s/60),ss=s%60;
  return String(m).padStart(2,'0')+':'+String(ss).padStart(2,'0');}
function ar(n){return String(n)}
function pl(n,one,two,few){ n=Math.abs(Math.round(Number(n)||0)); if(n===2) return two; if(n>=3&&n<=10) return few; return one; }
function cl(n,one,two,few){ return ar(n)+' '+pl(n,one,two,few); }
function MINS(n){ return cl(n,'دقيقة','دقيقتين','دقايق'); }
function STOPS(n){ return cl(n,'محطة','محطتين','محطات'); }
function RIDES(n){ return cl(n,'رحلة','رحلتين','رحلات'); }
function minsLab(m,trips){ m=Number(m)||0; if(m>0) return ar(m); /* "<1" must be one isolated LTR run, or RTL renders it as "1<" */ return (Number(trips)>0)?'\u2066<1\u2069':'0'; }

/* ---- route cards ---- */
function repaintRouteCards(){
  const list=document.querySelectorAll('#routeList .route');
  for(let i=0;i<list.length;i++){
    const b=list[i], cv=b.querySelector('canvas'); if(!cv) continue;
    const r=ROUTES.filter(function(x){return x.id===b.dataset.id;})[0];
    if(r) paintRouteCard(cv,r,b.classList.contains('sel'));
  }
}
function buildRoutes(){
  const wrap=$('#routeList'); wrap.innerHTML='';
  ROUTES.forEach((r,i)=>{
    const b=document.createElement('button'); b.className='route'+(i===0?' sel':'');
    b.dataset.id=r.id;
    const cv=document.createElement('canvas'); cv.width=160; cv.height=72;
    b.appendChild(cv);
    const meta=document.createElement('div'); meta.className='meta';
    meta.innerHTML='<div class="r1" dir="rtl"><span class="route-place">'+esc(r.from)+'</span><span class="route-destination"><span aria-hidden="true">←</span><span class="sr-only"> إلى </span><span class="route-place">'+esc(r.to)+'</span></span></div><div class="r2">'+esc(r.tag)+'</div><div class="r2"><span class="keep">'+ar(r.stops.length)+' محطات</span></div>';
    b.appendChild(meta);
    
    b.onclick=()=>{S.route=r;[...wrap.children].forEach(c=>c.classList.remove('sel'));b.classList.add('sel');
      paintRouteCard(cv,r,true); buildLens(); toast('اتجاه: '+r.from+' → '+r.to+' · '+routeMins(r)+' دقيقة');};
    wrap.appendChild(b);
    paintRouteCard(cv,r,i===0);
  });
  /* one source of truth: the highlighted card is always the route in S.route */
  try{
    const cur=(typeof S!=='undefined'&&S.route)?S.route.id:ROUTES[0].id;
    [...wrap.children].forEach(function(c){ const on=c.dataset.id===cur; c.classList.toggle('sel',on); const cv=c.querySelector('canvas'); const rr=ROUTES.filter(function(x){return x.id===c.dataset.id;})[0]; if(cv&&rr) paintRouteCard(cv,rr,on); });
    if(typeof buildLens==='function') buildLens();
  }catch(e){}
}
function paintRouteCard(cv,r,sel){
  /* one clean illustrated scene per route: sky, horizon haze, landmark silhouette, plane, contrail */
  const dpr=Math.min(3,Math.max(2,window.devicePixelRatio||2));
  const cw=cv.clientWidth||160;
  const BW=Math.round(cw*dpr), BH=Math.round(cw*(72/160)*dpr);
  if(cv.width!==BW||cv.height!==BH){ cv.width=BW; cv.height=BH; }
  const x=cv.getContext('2d');
  x.setTransform(BW/160,0,0,BW/160,0,0);
  x.imageSmoothingEnabled=true;
  const W=160,H=72, theme=r.theme||'desert';
  const sky = theme==='sea'   ? ['#061424','#0d2a42','#1b5b73','#57a2ae']
            : theme==='coast' ? ['#081226','#16304e','#3b6480','#c99a6a']
                              : ['#0a1424','#1f3352','#6b4a41','#e0a061'];
  const g=x.createLinearGradient(0,0,0,H);
  sky.forEach((c,i)=>g.addColorStop(i/(sky.length-1),c));
  x.fillStyle=g; x.fillRect(0,0,W,H);
  // stars only in the upper sky
  for(const st of STARS){ if(st.y>20) continue; x.fillStyle='rgba(255,246,226,.55)'; x.fillRect(Math.round(st.x*.33),Math.round(st.y*.36),1,1); }
  // sun with a soft halo, sitting on the horizon
  const sunX=theme==='sea'?40:(theme==='coast'?62:58), sunY=46;
  const halo=x.createRadialGradient(sunX,sunY,2,sunX,sunY,22);
  halo.addColorStop(0,'rgba(255,222,160,.55)'); halo.addColorStop(1,'rgba(255,222,160,0)');
  x.fillStyle=halo; x.beginPath(); x.arc(sunX,sunY,22,0,Math.PI*2); x.fill();
  x.fillStyle='rgba(255,232,182,.95)'; x.beginPath(); x.arc(sunX,sunY,5.5,0,Math.PI*2); x.fill();
  // horizon haze so the ground meets the sky instead of cutting it
  const haze=x.createLinearGradient(0,50,0,60);
  haze.addColorStop(0,'rgba(255,214,160,.28)'); haze.addColorStop(1,'rgba(255,214,160,0)');
  x.fillStyle=haze; x.fillRect(0,50,W,10);
  // ground
  if(theme==='sea'){
    x.fillStyle='#0e3247'; x.fillRect(0,56,W,H-56);
    for(let i=0;i<12;i++){ const y=58+((i*3)%12); x.fillStyle='rgba(150,232,238,'+(0.10+((i%3)*0.06))+')'; x.fillRect((i*17)%W,y,9,1); }
  } else if(theme==='coast'){
    x.fillStyle='#0d2438'; x.fillRect(0,57,W,H-57);
    x.fillStyle='#123049'; x.fillRect(0,57,W,3);
    x.fillStyle='#0a1a2a'; x.fillRect(0,64,W,H-64);
  } else {
    x.fillStyle='#c08a52'; x.fillRect(0,57,W,H-57);
    x.fillStyle='#a06d3c'; x.beginPath(); x.moveTo(0,62); x.quadraticCurveTo(52,57,96,61); x.quadraticCurveTo(130,64,160,60); x.lineTo(160,H); x.lineTo(0,H); x.closePath(); x.fill();
    x.fillStyle='#8a5a2c'; x.beginPath(); x.moveTo(0,67); x.quadraticCurveTo(60,63,110,66); x.quadraticCurveTo(140,68,160,65); x.lineTo(160,H); x.lineTo(0,H); x.closePath(); x.fill();
  }
  // landmark silhouette: recognisable, two tone, sitting on the ground line
  const lm = theme==='sea' ? 'reef' : (theme==='coast' ? 'coast' : 'pyramids');
  drawSceneLandmark(x, lm, 104, 57, 1);
  if(theme==='coast'){ /* the corniche looks out on the sea: water sits in front */
    x.fillStyle='#0b2b3d'; x.fillRect(0,63,W,H-63);
    x.fillStyle='#0f3a4f'; x.fillRect(0,63,W,1);
    for(let i=0;i<9;i++){ const y=66+((i*3)%6); x.fillStyle='rgba(150,232,238,'+(0.08+((i%3)*0.05))+')'; x.fillRect((i*19)%W,y,8,1); }
  }
  // plane flies right, so the contrail trails behind it to the left and fades out
  drawScenePlane(x, 84, 15, 0.82);
  const arc=x.createLinearGradient(16,29,84,17);
  arc.addColorStop(0,'rgba(255,236,206,0)');
  arc.addColorStop(.55, sel?'rgba(255,214,150,.35)':'rgba(255,236,206,.22)');
  arc.addColorStop(1, sel?'rgba(255,208,140,.8)':'rgba(255,236,206,.5)');
  x.strokeStyle=arc; x.lineWidth=1.3; x.setLineDash([4,4]);
  x.beginPath(); x.moveTo(18,25); x.quadraticCurveTo(54,22,82,17.5); x.stroke(); x.setLineDash([]);
  // vignette keeps the card from looking flat
  const vg=x.createRadialGradient(W*0.5,H*0.45,H*0.25,W*0.5,H*0.5,H*0.95);
  vg.addColorStop(0,'rgba(0,0,0,0)'); vg.addColorStop(1,'rgba(2,6,12,.45)');
  x.fillStyle=vg; x.fillRect(0,0,W,H);
  if(sel){ x.strokeStyle='rgba(255,196,92,.95)'; x.lineWidth=2; x.strokeRect(1,1,W-2,H-2); }
}
function drawScenePlane(x,cx,cy,k){
  x.save(); x.translate(cx,cy); x.scale(k,k);
  x.fillStyle='#eef3f7';
  // fuselage
  x.beginPath(); x.moveTo(0,0); x.quadraticCurveTo(10,-3.2,26,-1.6); x.quadraticCurveTo(30,-1.2,30,0.4); x.quadraticCurveTo(30,2.2,24,2.6); x.lineTo(6,2.6); x.quadraticCurveTo(1,2.4,0,0); x.closePath(); x.fill();
  // swept wing
  x.fillStyle='#d9e4ee';
  x.beginPath(); x.moveTo(12,1.2); x.lineTo(20,-7.5); x.lineTo(23.5,-7.5); x.lineTo(18,1.6); x.closePath(); x.fill();
  x.beginPath(); x.moveTo(12,2.4); x.lineTo(17,9); x.lineTo(20.5,9); x.lineTo(16.5,2.6); x.closePath(); x.fill();
  // tail
  x.fillStyle='#c9d6e2';
  x.beginPath(); x.moveTo(1.5,0); x.lineTo(3.2,-5.4); x.lineTo(6,-5.4); x.lineTo(5,0.6); x.closePath(); x.fill();
  // windows and a warm nose light
  x.fillStyle='rgba(90,120,150,.75)';
  for(let i=0;i<5;i++) x.fillRect(9+i*3.4,0.2,1.6,1.1);
  x.fillStyle='rgba(255,214,150,.95)'; x.fillRect(28.4,-0.6,1.6,1.4);
  x.restore();
}
function drawSceneLandmark(x,kind,cx,base,k){
  x.save(); x.translate(cx,base); x.scale(k,k);
  if(kind==='pyramids'){
    const pyr=(px,pw,ph,lit,shade)=>{
      x.fillStyle=lit; x.beginPath(); x.moveTo(px,0); x.lineTo(px+pw*0.5,-ph); x.lineTo(px+pw,0); x.closePath(); x.fill();
      x.fillStyle=shade; x.beginPath(); x.moveTo(px+pw*0.5,-ph); x.lineTo(px+pw,0); x.lineTo(px+pw*0.62,0); x.closePath(); x.fill();
    };
    pyr(-30,26,17,'#e8b877','#a97a44');
    pyr(6,20,13,'#dcaa6b','#9d7140');
    pyr(-6,14,9,'#c99a60','#8c6338');
  } else if(kind==='reef'){
    /* شرم الشيخ: coral heads sitting on the sand and a dhow under its lateen sail */
    const coral=(px,w,h,col)=>{ x.fillStyle=col; x.beginPath(); x.moveTo(px-w/2,0); x.quadraticCurveTo(px-w/2,-h,px,-h); x.quadraticCurveTo(px+w/2,-h,px+w/2,0); x.closePath(); x.fill(); };
    coral(-19,17,11,'#2f8f7a'); coral(-3,13,7,'#3fa98f'); coral(9,10,5,'#2f8f7a');
    x.fillStyle='#0f3a4f'; x.fillRect(-26,-1,52,1);
    x.fillStyle='#c9a866'; x.beginPath(); x.moveTo(18,0); x.lineTo(34,0); x.lineTo(32,-3); x.lineTo(20,-3); x.closePath(); x.fill();
    x.fillStyle='#f5efe3'; x.beginPath(); x.moveTo(27,-3); x.lineTo(27,-19); x.lineTo(35,-6); x.closePath(); x.fill();
    x.fillStyle='#c9a866'; x.fillRect(26,-19,1.4,16);
  } else if(kind==='sea'){
    // lighthouse with a beam
    x.fillStyle='#dfe7ee'; x.beginPath(); x.moveTo(-6,0); x.lineTo(-3.4,-26); x.lineTo(3.4,-26); x.lineTo(6,0); x.closePath(); x.fill();
    x.fillStyle='#b9c6d2'; x.fillRect(-4.4,-18,8.8,2); x.fillRect(-4.9,-11,9.8,2); x.fillRect(-5.4,-5,10.8,2);
    x.fillStyle='#f4d9a0'; x.fillRect(-3.2,-30,6.4,4);
    x.fillStyle='#c8d4df'; x.beginPath(); x.moveTo(-4.6,-30); x.lineTo(0,-35); x.lineTo(4.6,-30); x.closePath(); x.fill();
    const bg=x.createLinearGradient(0,-29,22,-29);
    bg.addColorStop(0,'rgba(255,240,200,.6)'); bg.addColorStop(1,'rgba(255,240,200,0)');
    x.fillStyle=bg; x.beginPath(); x.moveTo(0,-29); x.lineTo(22,-25.5); x.lineTo(22,-32.5); x.closePath(); x.fill();
  } else {
    // corniche: two towers and a palm
    x.fillStyle='#123049'; x.fillRect(-26,-18,12,18);
    x.fillStyle='#0d2438'; x.fillRect(-12,-26,10,26);
    x.fillStyle='#e9c98a'; for(let i=0;i<4;i++){ x.fillRect(-24,-15+i*4,2,1.6); x.fillRect(-10,-23+i*5,2,1.6); }
    x.strokeStyle='#245a63'; x.lineWidth=1.6; x.beginPath(); x.moveTo(11,0); x.quadraticCurveTo(13,-8,16,-12); x.stroke();
    x.fillStyle='#1d5a55';
    const fx=16, fy=-12;
    for(let i=0;i<5;i++){
      const a=(-160+i*32)*Math.PI/180, len=8.6;
      const ex=fx+Math.cos(a)*len, ey=fy+Math.sin(a)*len*0.5;
      x.beginPath(); x.moveTo(fx,fy);
      x.quadraticCurveTo(fx+Math.cos(a)*len*0.6, fy+Math.sin(a)*len*0.5*0.6-2.2, ex, ey);
      x.quadraticCurveTo(fx+Math.cos(a)*len*0.55, fy+Math.sin(a)*len*0.5*0.55+1.5, fx, fy);
      x.closePath(); x.fill();
    }
  }
  x.restore();
}
/* ---- lengths ---- */
function buildLens(){
  const wrap=$('#lenRow'); wrap.innerHTML='';
  S.mins=routeMins(S.route);
  const box=document.createElement('div'); box.className='lenbox';
  box.innerHTML='<b><span class="num">'+ar(S.mins)+'</span> دقيقة</b><span>وقت الطيران الحقيقي · '+
    S.route.from+' → '+S.route.to+' ('+ar(S.route.realMin)+' دقيقة طيران)</span>'+
    '<em>الراحة عند المحطات بس · 10 دقايق على الأكثر للمحطة</em>';
  wrap.appendChild(box);
}
function routeMins(r){ return Math.round(((r&&r.realMin)||60)); }
/* ---- crew + path ---- */
function updateFriendsHint(){
  const c0=$('#joinableChk'); if(c0 && !c0.__wired){ c0.__wired=1; c0.addEventListener('change',updateFriendsHint); }
  const h=$('#friendsHint'); if(!h) return;
  const chk=$('#joinableChk');
  const open=chk?!!chk.checked:true;
  const host=(RIDE&&RIDE.id)?((RIDE.by&&AUTH.user&&RIDE.by===AUTH.user.username)?'إنت المضيف':('المضيف '+RIDE.by)):'إنت المضيف';
  h.textContent=(open?'مفتوحة لصحابك':'مقفولة عن صحابك')+' · '+host;
}
function seatAvatar(m){
  const me=(AUTH.user&&AUTH.user.username)||'';
  if(m && m.username===me && AUTH.user && AUTH.user.avatar) return AUTH.user.avatar;
  return (m&&m.avatar)||'pilot';
}
function buildCrew(){
  const c=$('#crew'); c.innerHTML='';
  if(RIDE.id && RIDE.members.length){
    const me=(AUTH.user&&AUTH.user.username)||'';
    RIDE.members.slice(0,10).forEach(m=>{
      const d=document.createElement('div'); d.className='seat crewseat'+(m.username===me?' me':'');
      d.title=(m.name||m.username)+' · راكب في الرحلة';
      const cv=document.createElement('canvas'); cv.width=24; cv.height=24;
      drawAvatar(cv, seatAvatar(m), 24); d.appendChild(cv);
      const nm=document.createElement('span'); nm.className='seatnm'; nm.textContent=m.username; d.appendChild(nm);
      c.appendChild(d);
    });
    for(let i=RIDE.members.length;i<10;i++){
      const d=document.createElement('div'); d.className='seat lock'; d.title='مكان فاضي في الرحلة';
      const cv=document.createElement('canvas'); cv.width=24; cv.height=24;
      const x=cv.getContext('2d'); x.fillStyle='#294664'; x.fillRect(6,6,12,12);
      drawText(x,'+',9,7,1,'#7994af'); d.appendChild(cv); c.appendChild(d);
    }
    const ft=$('#friendsTxt'); if(ft) ft.textContent=ar(RIDE.members.length)+' من 10 في الرحلة';
    return;
  }
  const crew=(CREW&&CREW.crew)?CREW.crew.members:null;
  if(crew&&crew.length){
    crew.slice(0,10).forEach(m=>{
      const d=document.createElement('div'); d.className='seat crewseat'; d.title=m.name+' @'+m.username;
      const cv=document.createElement('canvas'); cv.width=24; cv.height=24;
      drawAvatar(cv, seatAvatar(m), 24); d.appendChild(cv);
      const nm=document.createElement('span'); nm.className='seatnm'; nm.textContent=m.username; d.appendChild(nm);
      if(m.username===(AUTH.user&&AUTH.user.username)) d.classList.add('me');
      c.appendChild(d);
    });
    if(crew.length<10){
      const d=document.createElement('div'); d.className='seat lock'; d.title='مكان فاضي في الشلة';
      const cv=document.createElement('canvas'); cv.width=24; cv.height=24;
      const x=cv.getContext('2d'); x.fillStyle='#294664'; x.fillRect(6,6,12,12);
      drawText(x,'+',9,7,1,'#7994af'); d.appendChild(cv); c.appendChild(d);
    }
    const ft=$('#friendsTxt'); if(ft) ft.textContent=crew.length+' من 10';
    return;
  }
  FRIENDS.forEach((f,i)=>{
    const d=document.createElement('div'); d.className='seat'; d.title='صاحب في الرحلة';
    const cv=document.createElement('canvas'); cv.width=24;cv.height=24;
    cv.getContext('2d').drawImage(f,0,0); d.appendChild(cv); c.appendChild(d);
  });
  const d=document.createElement('div'); d.className='seat lock'; d.title='مكان للصحاب — قريباً';
  const cv=document.createElement('canvas'); cv.width=24;cv.height=24;
  const x=cv.getContext('2d'); x.fillStyle='#294664'; x.fillRect(6,6,12,12);
  drawText(x,'?',9,8,1,'#7994af'); d.appendChild(cv); c.appendChild(d);
}
function buildPath(){
  const p=$('#path'); p.innerHTML='';
  const rail=document.createElement('div'); rail.className='rail'; p.appendChild(rail);
  const fill=document.createElement('div'); fill.className='railfill'; fill.id='railfill';
  fill.style.width='0%'; p.appendChild(fill);
  S.route.stops.forEach((s,i)=>{
    const d=document.createElement('div'); d.className='stop'; d.dataset.i=i;
    d.style.left=(s.f*100)+'%';
    const n=document.createElement('div'); n.className='node'; d.appendChild(n);
    const nm=document.createElement('div'); nm.className='nm'; nm.textContent=s.n; d.appendChild(nm);
    p.appendChild(d);
  });
  const mk2=document.createElement('canvas'); mk2.className='planemk'; mk2.id='planemk';
  mk2.width=68;mk2.height=36;
  const mx=mk2.getContext('2d'); mx.imageSmoothingEnabled=false; mx.drawImage(PLANE_MARK,0,0);
  p.appendChild(mk2);
}

/* ============ cabin view ============ */
const cabinCv=document.getElementById('cabin'), cbx=cabinCv.getContext('2d');
cbx.imageSmoothingEnabled=false;
function rrect(x,px,py,w,h,r,col){
  x.fillStyle=col;
  for(let i=0;i<h;i++){const k=Math.min(i,h-1-i,r),ins=r-k;x.fillRect(px+ins,py+i,w-ins*2,1);}
}
const CAB={
  ceilD:'#0e1a2b', ceil:'#16263d', ceilL:'#1e3350',
  bin:'#22405a', binHi:'#2f5876', binLo:'#16263d', binTop:'#28496a',
  wallD:'#122032', wall:'#1b2e45', wallHi:'#243c57', wallLit:'#31546f',
  trim:'#0e1a2b', trimHi:'#2f5876',
  seatD:'#0f1d2e', seat:'#1e3350', seatM:'#28456a', seatL:'#35597f', seatHi:'#4a7ba6',
  carpet:'#0c1725', carpetHi:'#16263d', runner:'#3a2a12', runnerHi:'#6b4a1c', runnerLo:'#241a0c',
  gold:'#f2a93b', cream:'#f5efe3'
};
const SKINS=['#f0b98a','#c98b5e','#e8a878'];
const HAIRS=['#2c1a33','#5b2b1f','#1b2440'];
const SHIRTS=['#4fb6e8','#48d6ab','#e07fa8'];
const SHIRTD=['#2f7fa8','#2a9c7c','#a8527a'];
const PANTS=['#2b3550','#3a2b45','#2f3a44'];
/* seated passenger: 26 wide, head at (px,py), sits down to py+56 */
function cabinPerson(x,px,py,i,reading){
  const sk=SKINS[i], hr=HAIRS[i], sh=SHIRTS[i], shd=SHIRTD[i], pt=PANTS[i];
  x.fillStyle='rgba(0,0,0,.22)'; x.fillRect(px+4,py+30,18,26);          // body shadow on seat
  // thighs
  x.fillStyle=pt; x.fillRect(px+3,py+34,20,14);
  x.fillStyle='rgba(255,255,255,.06)'; x.fillRect(px+3,py+34,20,1);
  x.fillStyle='rgba(0,0,0,.28)'; x.fillRect(px+3,py+45,20,3);
  // torso
  x.fillStyle=sh;  x.fillRect(px+4,py+15,18,20);
  x.fillStyle=shd; x.fillRect(px+19,py+15,3,20); x.fillRect(px+4,py+32,18,3);
  x.fillStyle='rgba(255,255,255,.16)'; x.fillRect(px+4,py+15,18,1);
  x.fillStyle='rgba(0,0,0,.12)'; x.fillRect(px+12,py+17,1,15);
  // arms
  x.fillStyle=shd; x.fillRect(px+1,py+17,3,17); x.fillRect(px+22,py+17,3,17);
  x.fillStyle=sk;  x.fillRect(px+1,py+32,3,4); x.fillRect(px+22,py+32,3,4);
  // neck
  x.fillStyle=sk; x.fillRect(px+10,py+11,6,5);
  x.fillStyle='rgba(0,0,0,.20)'; x.fillRect(px+10,py+13,6,3);
  // head
  x.fillStyle=sk;   x.fillRect(px+7,py+1,12,12);
  x.fillStyle='rgba(255,255,255,.10)'; x.fillRect(px+7,py+1,12,2);
  x.fillStyle='rgba(0,0,0,.14)'; x.fillRect(px+17,py+3,2,10);
  x.fillStyle=sk; x.fillRect(px+6,py+5,1,4); x.fillRect(px+19,py+5,1,4);
  // hair
  x.fillStyle=hr; x.fillRect(px+7,py,12,3); x.fillRect(px+6,py+1,1,6); x.fillRect(px+19,py+1,1,6);
  if(i===1){x.fillRect(px+8,py-1,10,2);x.fillRect(px+6,py,2,3);x.fillRect(px+18,py,2,3);}
  if(i===2){x.fillRect(px+6,py,14,2);x.fillRect(px+5,py+2,2,3);}
  // face
  x.fillStyle='#1a242e'; x.fillRect(px+10,py+6,2,2); x.fillRect(px+15,py+6,2,2);
  x.fillStyle='rgba(255,255,255,.8)'; x.fillRect(px+10,py+6,1,1); x.fillRect(px+15,py+6,1,1);
  x.fillStyle='rgba(0,0,0,.25)'; x.fillRect(px+11,py+4,1,1); x.fillRect(px+16,py+4,1,1);
  x.fillStyle='#8d5a3c'; x.fillRect(px+12,py+9,3,1);
  x.fillStyle='rgba(255,120,120,.18)'; x.fillRect(px+8,py+7,2,2); x.fillRect(px+17,py+7,2,2);
  /* --- fine grid: brows, nose, lip line, hair sheen, collar, folds --- */
  x.fillStyle='rgba(0,0,0,.34)'; x.fillRect(px+10,py+3.5,2,0.5); x.fillRect(px+15,py+3.5,2,0.5);
  x.fillStyle='rgba(255,255,255,.55)'; x.fillRect(px+11,py+6.5,0.5,0.5); x.fillRect(px+16,py+6.5,0.5,0.5);
  x.fillStyle='rgba(0,0,0,.15)'; x.fillRect(px+13,py+7.5,0.5,1.5);
  x.fillStyle='rgba(0,0,0,.28)'; x.fillRect(px+12,py+9.5,3,0.5);
  x.fillStyle='rgba(255,255,255,.12)'; x.fillRect(px+7,py+2,12,0.5);
  x.fillStyle='rgba(0,0,0,.20)'; x.fillRect(px+8,py+15,10,0.5);
  x.fillStyle='rgba(255,255,255,.16)'; x.fillRect(px+9,py+16,0.5,4);
  x.fillStyle='rgba(0,0,0,.14)'; x.fillRect(px+4,py+24,18,0.5);
  x.fillStyle='rgba(255,255,255,.12)'; x.fillRect(px+1.5,py+18,0.5,10);
  if(reading){
    x.fillStyle=CAB.cream; x.fillRect(px+2,py+36,22,8);
    x.fillStyle='#e6cba4'; x.fillRect(px+2,py+42,22,2);
    x.fillStyle='#c9541f'; x.fillRect(px+12,py+36,2,8);
    x.fillStyle='rgba(120,90,50,.4)'; x.fillRect(px+4,py+38,6,1); x.fillRect(px+16,py+38,6,1);
    x.fillStyle=sk; x.fillRect(px+1,py+34,2,4); x.fillRect(px+23,py+34,2,4);
  }
}
/* one seat, 78 wide, y 136..226 */
function cabinSeat(x,sx){
  x.fillStyle='rgba(0,0,0,.45)'; x.fillRect(sx-3,217,84,11);           // contact shadow
  x.fillStyle='#081018'; x.fillRect(sx+15,208,5,14); x.fillRect(sx+58,208,5,14);
  rrect(x,sx+1,150,76,68,7,CAB.seatD);                                  // shell
  for(let i=0;i<62;i++){                                                // tapered back cushion
    const ins=i<12?Math.round((12-i)*0.45):0;
    x.fillStyle=CAB.seat; x.fillRect(sx+6+ins,158+i,66-ins*2,1);
  }
  x.fillStyle=CAB.seatM; x.fillRect(sx+5,158,4,50); x.fillRect(sx+69,158,4,50);   // wings
  x.fillStyle=CAB.seatHi; x.fillRect(sx+5,158,1,50);
  const sg=x.createLinearGradient(0,156,0,212);                          // light from windows
  sg.addColorStop(0,'rgba(255,200,150,.20)');sg.addColorStop(.4,'rgba(255,190,140,.06)');
  sg.addColorStop(1,'rgba(0,0,0,.32)');
  x.fillStyle=sg; x.fillRect(sx+5,156,68,56);
  x.fillStyle='rgba(0,0,0,.18)'; x.fillRect(sx+27,164,1,46); x.fillRect(sx+50,164,1,46);
  rrect(x,sx+7,135,64,20,5,CAB.seatL);                                  // headrest
  x.fillStyle=CAB.seatHi; x.fillRect(sx+9,136,60,1);
  x.fillStyle='rgba(255,214,170,.30)'; x.fillRect(sx+11,137,56,1);
  x.fillStyle='rgba(0,0,0,.34)'; x.fillRect(sx+8,152,62,4);             // headrest gap
  x.fillStyle='rgba(0,0,0,.16)'; x.fillRect(sx+9,176,60,1);             // tray line
  rrect(x,sx+1,184,11,11,3,CAB.seatD); rrect(x,sx+65,184,13,11,3,CAB.seatD);  // armrests
  x.fillStyle=CAB.seatM; x.fillRect(sx+3,184,8,2); x.fillRect(sx+67,184,9,2);
  x.fillStyle='#081018'; x.fillRect(sx+69,190,7,2);
  rrect(x,sx+4,203,70,13,4,CAB.seatM);                                  // seat pan
  x.fillStyle=CAB.seatL; x.fillRect(sx+6,203,66,2);
  x.fillStyle='rgba(0,0,0,.32)'; x.fillRect(sx+4,212,70,4);
  x.fillStyle=CAB.seatD; x.fillRect(sx+16,207,22,4);                    // life-vest pouch
  x.fillStyle='rgba(255,255,255,.10)'; x.fillRect(sx+16,207,22,1);
  /* --- fine grid: piping, stitching, seams, edge light --- */
  x.fillStyle='rgba(255,255,255,.15)'; x.fillRect(sx+6.5,159,0.5,47);
  x.fillStyle='rgba(255,255,255,.10)'; x.fillRect(sx+70.5,159,0.5,47);
  x.fillStyle='rgba(0,0,0,.20)'; x.fillRect(sx+8,160.5,60,0.5);
  for(let sy=167;sy<206;sy+=6.5){x.fillStyle='rgba(0,0,0,.13)'; x.fillRect(sx+9,sy,60,0.5);}
  x.fillStyle='rgba(255,255,255,.20)'; x.fillRect(sx+8.5,135.5,61,0.5);
  x.fillStyle='rgba(0,0,0,.26)'; x.fillRect(sx+8,148.5,62,0.5);
  x.fillStyle='rgba(255,255,255,.12)'; x.fillRect(sx+2.5,152,0.5,64);
  x.fillStyle='rgba(0,0,0,.26)'; x.fillRect(sx+75.5,152,0.5,64);
  x.fillStyle='rgba(255,255,255,.16)'; x.fillRect(sx+4.5,184.5,7,0.5);
  x.fillStyle='rgba(255,255,255,.16)'; x.fillRect(sx+66.5,184.5,10,0.5);
  x.fillStyle='rgba(0,0,0,.22)'; x.fillRect(sx+5,215.5,68,0.5);
  x.fillStyle='rgba(255,255,255,.10)'; x.fillRect(sx+6.5,203.5,64,0.5);
}
/* window: frame + sunset sky + rim light */
function cabinWindow(x,wx,wy,ww,wh,p,t,idx){
  rrect(x,wx-6,wy-6,ww+12,wh+12,8,'#112030');
  rrect(x,wx-4,wy-4,ww+8,wh+8,7,CAB.trimHi);
  rrect(x,wx-2,wy-2,ww+4,wh+4,6,'#112030');
  const g=x.createLinearGradient(0,wy,0,wy+wh);
  g.addColorStop(0,'#143251');g.addColorStop(.42,'#346290');
  g.addColorStop(.74,'#e8754a');g.addColorStop(1,'#ffcf8a');
  x.fillStyle=g;x.fillRect(wx,wy,ww,wh);
  // one ground line per window: sky above it, ground below it, nothing floating in between
  const hy=wy+Math.round(wh*0.66);
  // sun
  const sunY=hy-Math.round(wh*0.18);
  x.fillStyle='#ffe9a8';x.fillRect(wx+ww*0.60,sunY-1,11,7);
  x.fillStyle='#fff6cf';x.fillRect(wx+ww*0.60+2,sunY,7,5);
  // clouds
  const off=(p*260)%160;
  for(let i=0;i<3;i++){
    const cx2=wx-20+((i*46+off)%(ww+40)), cy=wy+8+i*9;
    x.fillStyle='rgba(255,196,150,.45)';
    x.fillRect(cx2,cy,12,3);x.fillRect(cx2+3,cy-2,7,2);x.fillRect(cx2+8,cy+3,6,1);
  }
  // distant horizon
  x.fillStyle='rgba(90,40,80,.35)';x.fillRect(wx,hy,ww,wy+wh-hy);
  // the place you are over right now, same art as the outside view
  try{
    const st=S.route&&S.route.stops;
    if(st&&st.length){
      const ns=st.length; let kk=ns-2; for(let i=0;i<ns-1;i++){ if(p<st[i+1].f){ kk=i; break; } }
      const f0=st[kk].f,f1=st[kk+1].f,q=Math.min(1,Math.max(0,(p-f0)/((f1-f0)||1)));
      const si=q<0.5?kk:kk+1, prog=q<0.5?1-2*q:2*q-1;
      const a=STATION_ART[st[si].n];
      if(a){
        x.save(); x.beginPath(); x.rect(wx,wy,ww,wh); x.clip();
        x.globalAlpha=0.18; x.fillStyle=a.tint; x.fillRect(wx,wy,ww,wh); x.globalAlpha=1;
        x.fillStyle='rgba(90,40,80,.30)'; x.fillRect(wx,hy,ww,wy+wh-hy);
        /* each window shows its own slice of the same landscape, so four windows read as one view passing by instead of the same stamp repeated */
        const k=typeof idx==='number'?idx:0;
        const wcx=wx+ww*0.5+(k-1.5)*ww*0.42, wby=hy, ws=(ww*1.05)/150;
        drawStationExtras(x,a.lm,wcx,wby,ws,wy+wh-10,t);
        drawLandmark(x,a.lm,wcx,wby,ws);
        x.restore();
      }
    }
  }catch(e){}
  // glass highlight
  x.fillStyle='rgba(255,255,255,.10)';x.fillRect(wx+2,wy+2,ww-4,2);
  x.fillStyle='rgba(255,255,255,.06)';x.fillRect(wx+2,wy+4,6,wh-8);
  // shade
  x.fillStyle='#1b3045';x.fillRect(wx-4,wy-9,ww+8,4);
  x.fillStyle='#294664';x.fillRect(wx-4,wy-9,ww+8,1);
  /* --- fine grid: frame bevel, shade ridges, glass reflection --- */
  x.fillStyle='rgba(255,255,255,.18)';x.fillRect(wx-3.5,wy-5.5,ww+7,0.5);
  x.fillStyle='rgba(0,0,0,.38)';x.fillRect(wx-3.5,wy+wh+4.5,ww+7,0.5);
  x.fillStyle='#0c1826';x.fillRect(wx-4.5,wy-3,0.5,wh+6);
  x.fillStyle='rgba(255,255,255,.12)';x.fillRect(wx-4.5,wy-3,0.5,2);
  x.fillStyle='rgba(255,255,255,.13)';x.fillRect(wx+ww*0.17,wy+1.5,0.5,wh-4);
  x.fillStyle='rgba(255,255,255,.06)';x.fillRect(wx+ww*0.17+1.5,wy+2.5,0.5,wh-7);
  x.fillStyle='rgba(255,233,168,.20)';x.fillRect(wx+ww*0.60-3,sunY-3.5,17,0.5);
  x.fillStyle='rgba(255,246,207,.14)';x.fillRect(wx+ww*0.60-1,sunY+7,13,0.5);
  x.fillStyle='rgba(60,26,54,.30)';x.fillRect(wx,wy+wh-8.5,ww,0.5);
  for(let sr=0;sr<3;sr++){x.fillStyle='rgba(0,0,0,.22)';x.fillRect(wx-4,wy-9+1+sr*0.5,ww+8,0.5);}
}
function renderCabin(x,o){
  const t=o.t,p=o.p,bob=Math.round(Math.sin(t*1.1)*1.2);
  x.save();x.translate(0,bob);
  x.fillStyle=CAB.ceilD;x.fillRect(0,0,480,280);
  // ---- ceiling shell (curved) ----
  x.fillStyle=CAB.ceil;x.beginPath();x.moveTo(0,0);x.lineTo(480,0);x.lineTo(480,30);
  x.quadraticCurveTo(240,16,0,30);x.closePath();x.fill();
  const cg=x.createLinearGradient(0,0,0,32);
  cg.addColorStop(0,'#081018');cg.addColorStop(.55,'#162636');cg.addColorStop(1,'#294664');
  x.fillStyle=cg;x.fillRect(0,0,480,32);
  x.fillStyle='rgba(255,196,92,.10)';x.fillRect(0,7,480,3);
  x.fillStyle='rgba(255,225,180,.22)';x.fillRect(0,8,480,1);
  for(let cx=24;cx<480;cx+=48){x.fillStyle='rgba(0,0,0,.10)';x.fillRect(cx,3,2,13);}
  // ---- overhead bins, slight perspective ----
  for(let i=0;i<5;i++){
    const bx=2+i*96, edge=(i===0||i===4), top=13+Math.round(i*0.8)+(edge?3:0), hh=41-Math.round(i*1.4)-(edge?4:0);
    rrect(x,bx,top,94,hh,4,CAB.bin);
    x.fillStyle=CAB.binTop;x.fillRect(bx+3,top,88,3);
    x.fillStyle=CAB.binHi;x.fillRect(bx+3,top+3,88,2);
    const bg=x.createLinearGradient(0,top+5,0,top+hh);
    bg.addColorStop(0,'rgba(255,255,255,.05)');bg.addColorStop(1,'rgba(0,0,0,.28)');
    x.fillStyle=bg;x.fillRect(bx+3,top+5,88,hh-9);
    x.fillStyle=CAB.binLo;x.fillRect(bx+3,top+hh-4,88,2);
    x.fillStyle='#7191b1';x.fillRect(bx+3,top+hh-2,88,1);
    x.fillStyle='#7191b1';x.fillRect(bx+40,top+hh-12,14,4);
    x.fillStyle='rgba(255,255,255,.35)';x.fillRect(bx+40,top+hh-12,14,1);x.fillStyle='#0d1824';x.fillRect(bx+40,top+hh-8,14,1);
    x.fillStyle='rgba(0,0,0,.34)';x.fillRect(bx,top+hh,94,3);
    x.fillStyle='rgba(0,0,0,.20)';x.fillRect(bx+94,top,2,hh);
  }
  // ---- wall ----
  const wg=x.createLinearGradient(0,52,0,212);
  wg.addColorStop(0,CAB.wallHi);wg.addColorStop(.45,CAB.wall);wg.addColorStop(1,CAB.wallD);
  x.fillStyle=wg;x.fillRect(0,52,480,160);
  x.fillStyle=CAB.trim;x.fillRect(0,52,480,3);
  x.fillStyle=CAB.trimHi;x.fillRect(0,55,480,1);
  for(let i=0;i<7;i++){x.fillStyle='rgba(0,0,0,.10)';x.fillRect(0,74+i*20,480,1);}
  // ---- windows + light spill ----
  for(let i=0;i<4;i++){
    const wx=30+i*117,wy=60,ww=64,wh=44;
    // warm wash around frame
    const rg=x.createRadialGradient(wx+ww/2,wy+wh/2,6,wx+ww/2,wy+wh/2,86);
    rg.addColorStop(0,'rgba(255,186,120,.20)');rg.addColorStop(1,'rgba(255,186,120,0)');
    x.fillStyle=rg;x.fillRect(wx-86,wy-30,ww+172,wh+90);
    cabinWindow(x,wx,wy,ww,wh,p,t,i);
    // light cone down onto the seat below
    const lg=x.createRadialGradient(wx+ww/2,wy+wh+6,3,wx+ww/2,wy+wh+6,64);
    lg.addColorStop(0,'rgba(255,198,136,.20)');lg.addColorStop(.55,'rgba(255,190,130,.09)');
    lg.addColorStop(1,'rgba(255,190,130,0)');
    x.fillStyle=lg;x.fillRect(wx-70,wy+wh-10,ww+140,96);
  }
  // ---- floor + aisle ----
  x.fillStyle=CAB.carpet;x.fillRect(0,208,480,62);
  x.fillStyle=CAB.trimHi;x.fillRect(0,206,480,2);
  x.fillStyle='rgba(0,0,0,.35)';x.fillRect(0,208,480,6);          // wall/floor join
  // runner in slight perspective
  x.fillStyle=CAB.runner;x.beginPath();
  x.moveTo(0,230);x.lineTo(480,236);x.lineTo(480,266);x.lineTo(0,272);x.closePath();x.fill();
  x.fillStyle=CAB.runnerHi;x.fillRect(0,230,480,1);x.fillRect(0,236,480,1);
  for(let ry=240;ry<266;ry+=4){
    x.fillStyle=(ry%8?'rgba(0,0,0,.14)':'rgba(255,196,92,.07)');x.fillRect(0,ry,480,1);
  }
  for(let rx=14;rx<480;rx+=28){x.fillStyle='rgba(0,0,0,.10)';x.fillRect(rx,241,1,23);}
  x.fillStyle='rgba(0,0,0,.18)';x.fillRect(0,262,480,3);
  // carpet texture
  for(let i=0;i<170;i++){
    const rx=(i*97+13)%480, ry=214+((i*53)%48);
    x.fillStyle=(i%3?'rgba(255,255,255,.05)':'rgba(0,0,0,.18)');
    x.fillRect(rx,ry,2,1);
  }
  // ---- seats + passengers ----
  x.save(); x.translate(0,-20);   // lift the row so a floor band shows under the seats
  const seats=[{x:14},{x:102},{x:190},{x:278}];
  const allRiders = (RIDE.id && RIDE.members.length) ? RIDE.members
    : ((typeof CREW!=='undefined' && CREW && CREW.crew) ? CREW.crew.members : []);
  const meU = (typeof AUTH!=='undefined' && AUTH.user) ? AUTH.user.username : '';
  const overflow = allRiders.length > 4 ? allRiders.length-3 : 0;
  const riders = overflow ? allRiders.slice(0,3) : allRiders.slice(0,4);
  if(allRiders.length){
    const mine = riders.filter(r=>r.username===meU)[0];
    const rest = riders.filter(r=>r.username!==meU);
    const order = (mine?[mine]:[]).concat(rest);
    seats.forEach((s,i)=>{
      cabinSeat(x,s.x);
      const r=order[i];
      if(r){
        const isMe = r.username===meU;
        if(isMe){
          const a2=0.40+0.30*Math.sin(t*3);
          x.strokeStyle='rgba(255,196,92,'+a2.toFixed(2)+')';x.lineWidth=2;
          x.strokeRect(s.x+1,134,76,80);
        }
        const av=avatarCache(r.avatar||'pilot',16);
        x.imageSmoothingEnabled=false;
        x.drawImage(av,0,0,16,13,s.x+20,148,42,34);
        x.fillStyle='rgba(0,0,0,.22)'; x.fillRect(s.x+20,180,42,3);
        x.fillStyle='rgba(255,233,199,.35)'; x.fillRect(s.x+22,166,38,2);
      } else if(overflow && i===3){
        // more riders than seats: show the rest as a stack, so seats always add up
        x.fillStyle='#0d1824'; x.fillRect(s.x+14,156,50,40);
        x.fillStyle='#1b2e45'; x.fillRect(s.x+18,160,42,32);
        x.fillStyle='#16263d'; x.fillRect(s.x+14,152,42,30);
        drawText(x,'+'+overflow,s.x+22,160,2,'#f2a93b');
        x.fillStyle='#a8bfd6'; x.font='9px "Noto Sans Arabic",sans-serif'; x.textAlign='center';
        x.fillText('في الرحلة',s.x+39,198); x.textAlign='start';
      } else {
        // empty seat: reads empty at a glance
        x.fillStyle='#16263d'; x.fillRect(s.x+14,152,50,32);
        x.fillStyle='#0f1d2c'; x.fillRect(s.x+14,152,50,4);
        x.setLineDash([4,3]); x.strokeStyle='rgba(121,148,175,.55)'; x.lineWidth=2;
        x.strokeRect(s.x+17,155,44,26); x.setLineDash([]);
        drawText(x,'+',s.x+31,158,2,'rgba(168,191,214,.8)');
        x.fillStyle='rgba(168,191,214,.65)'; x.font='8px "Noto Sans Arabic",sans-serif'; x.textAlign='center';
        x.fillText('فاضي',s.x+39,196); x.textAlign='start';
      }
    });
  } else {
    seats.forEach((s,i)=>{
      cabinSeat(x,s.x);
      if(i===0){
        const a2=0.40+0.30*Math.sin(t*3);
        x.strokeStyle='rgba(255,196,92,'+a2.toFixed(2)+')';x.lineWidth=2;
        x.strokeRect(s.x+1,134,76,80);
        cabinPerson(x,s.x+25,139,2,true);
      } else {
        x.fillStyle='#16263d'; x.fillRect(s.x+14,152,50,32);
        x.fillStyle='#0f1d2c'; x.fillRect(s.x+14,152,50,4);
        x.setLineDash([4,3]); x.strokeStyle='rgba(121,148,175,.55)'; x.lineWidth=2;
        x.strokeRect(s.x+17,155,44,26); x.setLineDash([]);
        drawText(x,'+',s.x+31,158,2,'rgba(168,191,214,.8)');
      }
    });
  }
  x.restore();
  // ---- cockpit door ----
  rrect(x,382,112,90,100,8,'#112030');
  rrect(x,386,116,82,96,7,'#203449');
  x.fillStyle='#294664';x.fillRect(388,118,78,2);
  x.fillStyle='rgba(255,196,140,.20)';x.fillRect(386,118,2,92);
  x.fillStyle='#0d1824';x.fillRect(400,196,52,12);
  x.fillStyle='rgba(255,196,92,.16)';x.fillRect(401,197,50,10);
  x.fillStyle='rgba(0,0,0,.30)';x.fillRect(448,120,20,90);        // door edge shade
  x.fillStyle='#162636';x.fillRect(404,150,44,2);x.fillRect(404,186,44,2);
  rrect(x,406,126,40,26,5,'#0d1824');
  cabinWindow(x,409,129,34,20,p,t,5);
  // captain silhouette
  x.fillStyle='#162636';x.fillRect(412,140,18,8);
  x.fillStyle='#1b2440';x.fillRect(415,136,12,3);
  x.fillStyle='#f0b98a';x.fillRect(415,133,12,7);
  x.fillStyle='#1b2440';x.fillRect(414,131,14,3);x.fillRect(413,133,2,2);x.fillRect(427,133,2,2);
  x.fillStyle='#0d1824';x.fillRect(416,136,10,3);
  x.fillStyle='#63d2ff';x.fillRect(417,137,3,1);
  x.fillStyle='#f2a93b';x.fillRect(424,130,2,1);
  x.fillStyle='rgba(255,196,92,.35)';x.fillRect(404,196,16,2);x.fillRect(404,200,11,2);
  x.fillStyle=CAB.cream;x.fillRect(452,158,3,12);                  // handle
  x.fillStyle='rgba(255,196,92,.30)';x.fillRect(452,158,1,12);
  // ---- signs + seat plate ----
  x.fillStyle=CAB.trim;x.fillRect(0,132,382,3);
  x.fillStyle='rgba(255,255,255,.06)';x.fillRect(0,135,382,1);
  for(let i=0;i<3;i++){const sx=100+i*117;
    rrect(x,sx,102,30,14,2,'#0d1824');
    x.fillStyle='rgba(255,182,46,.20)';x.fillRect(sx+4,105,22,8);
    x.fillStyle='#ffb62e';x.fillRect(sx+12,105,3,8);x.fillRect(sx+10,107,8,4);
    x.fillStyle='rgba(0,0,0,.4)';x.fillRect(sx,114,30,2);
  }
  x.fillStyle='#0d1824';x.fillRect(12,232,68,13);
  x.fillStyle='rgba(255,196,92,.5)';x.fillRect(58,235,16,1);x.fillRect(58,238,10,1);
  x.fillStyle='rgba(255,196,92,.10)';x.fillRect(13,233,66,11);
  drawText(x,'14',16,235,1,'rgba(255,196,92,.95)');
  // ---- warm sunset grade ----
  const wm=x.createLinearGradient(480,0,60,280);
  wm.addColorStop(0,'rgba(255,150,90,.13)');wm.addColorStop(.55,'rgba(255,140,90,.05)');
  wm.addColorStop(1,'rgba(30,16,60,.16)');
  x.fillStyle=wm;x.fillRect(0,0,480,280);
  // ---- depth grade ----
  const vg=x.createRadialGradient(240,150,60,240,150,330);
  vg.addColorStop(0,'rgba(10,6,20,0)');vg.addColorStop(1,'rgba(10,6,20,.55)');
  x.fillStyle=vg;x.fillRect(0,0,480,280);
  const fg=x.createLinearGradient(0,236,0,280);
  fg.addColorStop(0,'rgba(6,14,24,0)');fg.addColorStop(1,'rgba(6,14,24,.55)');
  x.fillStyle=fg;x.fillRect(0,236,480,44);
  x.restore();
}
function drawCabinNow(){
  paintPlaceTag(); renderCabin(cbx,{p:S.p,t:S.t}); }
function setView(v){
  S.view=v;
  document.querySelector('.stage').dataset.view=v;
  document.getElementById('viewBtn').textContent=(v==='cabin')?'شوف الرحلة من بره':'ارجع للكابينة';
}
/* ---- screens ---- */
function showScreen(id){
  document.querySelectorAll('.screen').forEach(s=>s.classList.toggle('on',s.id===id));
  const wr=document.querySelector('.wrap'); if(wr) wr.dataset.auth=(id==='scAuth')?'1':'0';
  window.scrollTo({top:0,behavior:'smooth'});
  if(id==='scAuth') setTimeout(function(){ if(typeof drawAuthHero==='function') drawAuthHero(); const fu=$('#fUser'); if(fu && document.activeElement!==fu) fu.focus(); },30);
  if(id==='scHome') setTimeout(function(){ try{ repaintRouteCards(); updateFriendsHint(); }catch(e){} },40);
}
function resetFlight(){
  S.elapsed=0;S.p=0;S.running=false;S.landed=false;S.started=false;S.lineIdx=0;S.lineAt=S.t;S.breaksUsed={};
  $('#clock').textContent=fmt(S.mins*60);
  $('#hudRoute').textContent=S.route.from+' → '+S.route.to;
  $('#hudStage').textContent='على المدرج';
  $('#sessName').textContent='رحلة '+ar(S.mins)+' دقيقة';
  $('#bubble').textContent='يلا بينا! هنذاكر مع بعض لحد ما نوصل.';
  $('#startBtn').disabled=false; $('#pauseBtn').disabled=true;
  buildPath();
}
const RKEY='sekka.ride';
function saveRide(){
  if(!S.route) return;
  lsSet(RKEY,{f:S.route.from,t:S.route.to,mins:S.mins,el:S.elapsed,run:S.running,view:S.view,at:Date.now(),cb:S.clockBase||0,rs:S.resumedAt||0,bk:S.onBreak?1:0,bs:S.breakStop||'',bu:S.breakUntil||0});
}
function clearRide(){ try{localStorage.removeItem(RKEY);}catch(e){} }
function restoreRide(){
  if(RIDE.id && RIDE.joined) return false;
  const r=ls(RKEY,null); if(!r) return false;
  if(Date.now()-(r.at||0) > 8*3600*1000){ clearRide(); return false; }
  const rt=(typeof ROUTES!=='undefined')?ROUTES.find(x=>x.from===r.f&&x.to===r.t):null;
  if(!rt) return false;
  S.route=rt; S.mins=routeMins(rt);   /* ride length always follows the route's real flight time, even for a ride saved before the fix */
  if(!(r.el>0) || r.el>=S.mins*60){ clearRide(); return false; }
  startFlight(true); S.started=true; S.running=!!r.run;
  const broke=(r.bk&&(r.bu||0)>Date.now());
  if(broke){ S.onBreak=true; S.breakStop=r.bs||''; S.breakUntil=r.bu||0; S.running=false; }
  if(S.running){ S.clockBase=r.cb||r.el; S.resumedAt=Date.now(); S.elapsed=Math.min(S.mins*60,(S.clockBase)+(Date.now()-(r.at||Date.now()))/1000); }
  else { S.clockBase=r.el; S.resumedAt=0; S.elapsed=r.el; }
  S.p=Math.min(1,S.elapsed/(S.mins*60));
  if(S.running){ $('#startBtn').disabled=true; $('#pauseBtn').disabled=false; }
  else if(S.onBreak){ $('#startBtn').disabled=false; $('#pauseBtn').disabled=true; $('#startBtn').textContent='كمّل المذاكرة ▶';
    const left=Math.max(0,Math.round((S.breakUntil-Date.now())/60000));
    $('#bubble').textContent='راحة في '+(S.breakStop||'المحطة')+' — فاضل '+ar(left)+' دقيقة'; }
  setView(r.view==='out'?'out':'cabin');
  return true;
}
async function startFlight(fromRide){
  const epoch=AUTH.epoch;
  resetFlight(); buildCrew(); setView('cabin'); showScreen('scFlight');
  setTimeout(()=>{if(AUTH.epoch===epoch) drawSceneNow();},30);
  if(fromRide) return;
  // never start a new crew ride before we know whether one is already running
  try{ await rideRefresh(); }catch(e){}
  if(!sessionActive(epoch)) return;
  if(RIDE.id && RIDE.joined){ syncToRide(); return; }
  if(RIDE.id && !RIDE.joined){ rideJoinServer(); return; }
  rideStartServer();
}
function beginStudy(){
  if(S.running)return;
  if(S.onBreak){ S.onBreak=false; S.breakUntil=0; RIDE.breakUntil=0; RIDE.breakStop='';
    if(AUTH.token){ rpc('sekka_ride_resume',{p_token:AUTH.token}).then(r=>{ if(r&&r.ride){ rideApply(r.ride); } else if(r&&r.error){ toast('الراحة متسجلتش على السيرفر — جرّب تاني'); } }).catch(e=>{if(e!==SESSION_CHANGED) toast('مش عارف ألغي الراحة على السيرفر');}); } }
  S.running=true; S.started=true;
  S.clockBase=S.elapsed; S.resumedAt=Date.now();
  saveRide();
  $('#startBtn').disabled=true; $('#pauseBtn').disabled=false;
  $('#startBtn').textContent='الرحلة شغالة';
  $('#bubble').textContent='بدأنا! سيب الموبايل واسترخي، وأنا هقود.';
}
function serverElapsed(){
  if(RIDE.id && RIDE.joined && RIDE.startedAt)
    return Math.max(0,Math.min(S.mins*60,(Date.now()-RIDE.startedAt)/1000-(RIDE.breakSecs||0)));
  return null;
}
function nearestStop(){
  /* the rest window opens once the plane has passed a station and stays open for 3.5% of the route,
     so the rest gate and the station count rest on the same condition */
  for(const st of (S.route.stops||[])){
    if(!(st.f>0)) continue;
    const d=S.p-st.f;
    if(d>=0 && d<=0.035) return st;
  }
  return null;
}
const BREAK_MAX_MIN=10;
function pauseStudy(){
  if(S.running && !S.onBreak){
    const st=nearestStop();
    if(!st){
      const nx=S.route.stops.find(x=>x.f>S.p)||S.route.stops[S.route.stops.length-1];
      const minsLeft=Math.max(1,Math.round((nx.f-S.p)*(S.mins||25)));
      toast('الراحة عند المحطات بس — أقرب محطة «'+nx.n+'» لسه حوالي '+MINS(minsLeft));
      return;
    }
    if(st.f===0){ toast('الراحة بعد أول محطة — كمّل لحد «'+((S.route.stops[1]||st).n)+'» الأول'); return; }
    S.breaksUsed=S.breaksUsed||{};
    if(S.breaksUsed[st.n]){ toast('خدت راحة في «'+st.n+'» خلاص — الراحة الجاية في المحطة اللي بعدها'); return; }
    S.breaksUsed[st.n]=1;
    S.onBreak=true; S.breakUntil=Date.now()+BREAK_MAX_MIN*60000; S.breakStop=st.n;
    // share the break with the crew; if the server function is not there yet, the break stays local (old behaviour)
    if(AUTH.token){ Promise.resolve().then(()=>rpc('sekka_ride_break',{p_token:AUTH.token,p_stop:cln(st.n),p_minutes:BREAK_MAX_MIN}))
      .then(r=>{
        if(r&&r.ride){ RIDE.breakStop=r.ride.break_stop||st.n; RIDE.breakUntil=new Date(r.ride.break_until).getTime()||S.breakUntil; broadcastRide(); return; }
        /* the server refused the rest (a rest already here, or too early in the route): undo it on screen and say why */
        if(r&&r.error){
          S.onBreak=false; S.breakUntil=0; S.breakStop=''; S.running=true;
          if(S.breaksUsed) delete S.breaksUsed[st.n];
          if(!S.resumedAt){ S.resumedAt=Date.now(); S.clockBase=S.elapsed; }
          saveRide(); $('#startBtn').disabled=true; $('#pauseBtn').disabled=false;
          $('#bubble').textContent='مفيش راحة هنا — '+({already_rested:'خدت راحة في «'+st.n+'» خلاص',too_early:'الراحة بعد أول محطة',already_resting:'في راحة شغالة دلوقتي'}[r.error]||'السيرفر رفض الراحة');
          toast($('#bubble').textContent);
        }
      })
      .catch(e=>{if(e!==SESSION_CHANGED) toast('الراحة متسجلتش على السيرفر — جرّب تاني');}); }
    S.running=false; { const _se=serverElapsed(); if(_se!=null) S.elapsed=_se; else if(S.resumedAt){ S.elapsed=Math.min(S.mins*60,(S.clockBase||0)+(Date.now()-S.resumedAt)/1000); } }
    S.resumedAt=0; S.clockBase=S.elapsed;
    saveRide(); broadcastRide(); $('#startBtn').disabled=false; $('#pauseBtn').disabled=true;
    $('#bubble').textContent='راحة عند '+st.n+' — 10 دقايق على الأكثر، وبعدها الطيارة تكمّل.';
    $('#startBtn').textContent='كمّل المذاكرة ▶';
    return;
  }
  if(!S.running) return;
  const nx=S.route.stops.find(x=>x.f>S.p)||S.route.stops[S.route.stops.length-1];
  toast('الراحة عند المحطات بس — أقرب محطة «'+nx.n+'»');
}
function land(complete){
  if(S.landing) return;
  S.landing=true; S.landedId=RIDE.id||null;
  S.running=false; clearRide(); S.resumedAt=0;
  /* the server sends mine=true for anyone sitting in the ride, so decide by who started it:
     a member leaving must call leave (his seat frees, the ride keeps flying), never end */
  const _mine=!!(RIDE.by && AUTH.user && RIDE.by===AUTH.user.username);
  const epoch=AUTH.epoch, token=AUTH.token;
  (async function(){
    let ok=false;
    for(let i=0;i<2 && !ok && sessionActive(epoch);i++){
      try{ await rpc(_mine?'sekka_ride_end':'sekka_ride_leave',{p_token:token}); ok=true; }
      catch(e){ if(e===SESSION_CHANGED) return; await new Promise(r=>setTimeout(r,1500)); }
    }
    if(!sessionActive(epoch)) return;
    if(!ok) toast('الرحلة لسه مسجّلة على السيرفر — اضغط هبوط تاني');
    try{ rideApply(null); }catch(e){}
    broadcastRide(); S.landing=false;
  })();
  const mins=Math.round(S.elapsed/60);
  const passed=S.route.stops.filter(s=>S.p>=s.f-0.001).length;
  if(complete){
    pushTrip(S.mins);
    const lh=$('#landHead'); if(lh) lh.textContent='وصلنا';
    $('#landTitle').textContent=S.route.from+' → '+S.route.to;
    $('#landLine').textContent='وصلت بالسلامة. '+MINS(S.mins)+' في الجو من غير توقف — الطيارة هبطت والمحطات كلها عدّت.';
  } else {
    const lh2=$('#landHead'); if(lh2) lh2.textContent='هبوط';
    $('#landTitle').textContent='هبوط بدري · '+S.route.from+' → '+S.route.to;
    /* say exactly what an early landing does and does not count: the ride counts as a ride (here and in
       the crew), the minutes credited are the ones actually flown, and only the stations reached count */
    const _flown=Math.max(0,Math.round(S.elapsed/60));
    const _stops=((S.route&&S.route.stops)||[]).filter((st,i)=>i>0);
    const _got=_stops.filter(st=>S.p>=st.f-0.001).length;
    $('#landLine').textContent='نزلت قبل الآخر. الرحلة دي بتتسجل رحلة في عددك وفي الشلة، بس الدقايق اللي بتتحسب هي اللي طارت ('+ar(_flown)+' من '+ar(S.mins)+')، والمحطات اللي عدّيتها ('+ar(_got)+' من '+ar(_stops.length)+'). المذاكرة اللي عملتها محسوبة.';
    // the screen promises the studied minutes are kept: credit them, without counting a trip
    const studied=Math.max(0,Math.round(S.elapsed/60));
    if(token && studied>0){ rpc('sekka_trip',{p_token:token,p_mins:studied,p_trip:false}).then(r=>{ if(r&&r.user){ AUTH.user=r.user; S.totalMins=(typeof r.user.ride_mins==='number')?r.user.ride_mins:S.totalMins; }
      const sc=document.getElementById('stMins'); if(sc) sc.textContent=String(studied);
      /* the lifetime numbers come from the same place the profile reads them, so the two screens never disagree */
      return refreshMe().then(()=>{if(sessionActive(epoch)) paintLandTotals();}); }).catch(()=>{}); }
  }
  $('#stMins').textContent=String(mins);
  $('#stStops').textContent=String(complete?S.route.stops.length:Math.max(0,passed-1));
  { const t1=document.getElementById('stMinsT'); if(t1) t1.textContent=pl(mins,'دقيقة','دقيقتين','دقايق')+' في الرحلة دي';
    const t3=document.getElementById('stStopsT'); const sv=Number(($('#stStops')||{}).textContent)||0; if(t3) t3.textContent=pl(sv,'محطة','محطتين','محطات')+' في الرحلة دي'; }
  /* stMins and stStops describe the ride that just landed; the account totals are painted from the server */
  paintLandTotals();
  paintStamp(S.trips); paintLogo(); $('#tripsTop').textContent=numLab(S.trips);
  showScreen('scLanded');
  /* the panel paints before the server answers; re-read so an early landing, which the server still counts,
     does not leave the count one ride behind */
  Promise.resolve().then(()=>sessionActive(epoch)&&refreshMe()).then(()=>{if(sessionActive(epoch)) paintLandTotals();}).catch(()=>{});
}
/* ---- hud ---- */
function updateHud(){
  const rem=S.mins*60-S.elapsed;
  $('#clock').textContent=fmt(rem);
  const hn=$('#hudNext');
  if(hn){ const nx=(S.route.stops||[]).find(x=>x.f>S.p+1e-6);
    if(nx&&S.started){ hn.style.display='block'; hn.textContent='«'+nx.n+'» بعد '+MINS(Math.max(1,Math.round((nx.f-S.p)*(S.mins||25)))); }
    else if(hn.style.display!=='none'){ hn.style.display='none'; hn.textContent=''; } }
  $('#tripsTop').textContent=numLab(S.trips);
  const rf=$('#railfill'), pm=$('#planemk');
  if(rf) rf.style.width=(S.p*100).toFixed(1)+'%';
  if(pm) pm.style.left=(S.p*100).toFixed(1)+'%';
  document.querySelectorAll('.stop').forEach(d=>{
    d.classList.toggle('done', S.p>=S.route.stops[+d.dataset.i].f-0.001);
  });
  let stage='على المدرج';
  if(S.p>0.02&&S.p<0.9) stage='في الجو · '+(S.running?'ماشية':'واقفة');
  else if(S.p>=0.9&&S.p<1) stage='بتهبط في '+S.route.to;
  else if(S.p>=1) stage='وصلنا';
  /* the number is progress, so the words must say progress: he covered X%, and the drop station is
     named in the route line above (and again as «بتهبط في …» on the way down) */
  if(S.running) stage=S.p<0.02?'بتقلع من '+S.route.from:(S.p>=0.9?'بتهبط في '+S.route.to:'قطعت <span class="num">'+Math.round(S.p*100)+'%</span> <span class="keep">من الطريق</span>');
  $('#hudStage').innerHTML=stage;
  // encouragement
  if(S.running && S.t-S.lineAt>13){
    S.lineAt=S.t; S.lineIdx=(S.lineIdx+1)%LINES.length;
    const b=$('#bubble'); b.style.opacity=0;
    const epoch=AUTH.epoch;
    setTimeout(()=>{if(sessionActive(epoch)){ b.textContent=breakLine()||lineText(S.lineIdx);b.style.opacity=1; }},180);
  }
}
const sceneCv=$('#scene'), scx=sceneCv.getContext('2d');
scx.imageSmoothingEnabled=false;
function curPlace(){
  const st=S.route.stops; let kk=st.length-2;
  for(let i=0;i<st.length-1;i++){ if(S.p<st[i+1].f){kk=i;break;} }
  const f0=st[kk].f,f1=st[kk+1].f,q=Math.min(1,Math.max(0,(S.p-f0)/((f1-f0)||1)));
  const si=q<0.5?kk:kk+1, n=st[si].n, a=STATION_ART[n]||{};
  return {name:n,mon:a.mon||''};
}
let __ptLast='';
function paintPlaceTag(){
  const t=$('#placeTag'); if(!t)return;
  const c=curPlace(); const sig=c.name+'|'+c.mon;
  if(sig!==__ptLast){ __ptLast=sig; t.querySelector('b').textContent=c.name; t.querySelector('span').textContent=c.mon; }
  t.style.display='block';
}
function drawSceneNow(){
  renderScene(scx,480,320,{p:S.p,t:S.t,theme:S.route.theme,horizon:196,plane:true});
  paintPlaceTag();
}
const heroCv=$('#heroCanvas'), hcx=heroCv.getContext('2d');
hcx.imageSmoothingEnabled=false;
function drawHero(){
  const p=(S.t*0.035)%1;
  renderScene(hcx,480,240,{p,t:S.t,theme:S.route.theme,horizon:176,plane:true,yoff:-62});
  const g=hcx.createLinearGradient(0,110,0,240);
  g.addColorStop(0,'rgba(14,26,43,0)');g.addColorStop(1,'rgba(14,26,43,.96)');
  hcx.fillStyle=g;hcx.fillRect(0,110,480,130);
  /* wordmark is HTML now (crisp Handjet) */
}
/* ---- loop ---- */
let last=performance.now();
S.view='cabin';
function loop(now){
  const dt=Math.min(.06,(now-last)/1000); last=now; S.t+=dt;
  if(S.onBreak){
    const left=Math.round((S.breakUntil-Date.now())/1000);
    if(left<=0){ S.onBreak=false; S.breakUntil=0;
      if(AUTH.token){ rpc('sekka_ride_resume',{p_token:AUTH.token})
        .then(r=>{ if(r&&r.ride){ rideApply(r.ride); } else { RIDE.breakStop=''; RIDE.breakUntil=0; broadcastRide(); if(r&&r.error) toast('الراحة متسجلتش على السيرفر — جرّب تاني'); } })
        .catch(e=>{if(e!==SESSION_CHANGED) toast('النت قطع — الراحة لسه على السيرفر');}); }
      beginStudy(); toast('خلصت الراحة — يلا نكمّل'); }
    else if(left%5===0){ const b=$('#bubble'); if(b&&b.textContent.indexOf('راحة')===0) b.textContent='راحة عند '+(S.breakStop||'المحطة')+' — فاضل '+Math.floor(left/60)+':'+String(left%60).padStart(2,'0'); }
    if(!S._rbb||S.t-S._rbb>1){ S._rbb=S.t; renderRideBanner(); }
  }
  if(S.onBreak){ const bl=breakLine(); if(bl){ const b=$('#bubble'); if(b&&b.textContent!==bl) b.textContent=bl; } }
  if(RIDE.id && RIDE.joined && RIDE.breakUntil){
    const leftMs=RIDE.breakUntil-Date.now();
    if(leftMs>0 && !S.onBreak){
      S.onBreak=true; S.breakUntil=RIDE.breakUntil; S.breakStop=RIDE.breakStop||'المحطة';
      S.running=false; { const _se=serverElapsed(); if(_se!=null) S.elapsed=_se; else if(S.resumedAt){ S.elapsed=Math.min(S.mins*60,(S.clockBase||0)+(Date.now()-S.resumedAt)/1000); } }
      S.resumedAt=0; S.clockBase=S.elapsed;
      const b=$('#bubble'); if(b) b.textContent='راحة في '+S.breakStop+' — الشلة كلها واقفة لحد ما الوقت يخلص.';
    } else if(leftMs<=0 && S.onBreak){
      S.onBreak=false; S.breakUntil=0; beginStudy();
    }
  }
  if(S.running){
    if(RIDE.id && RIDE.joined && RIDE.startedAt){
      // a crew ride runs on the server's start time for everyone
      S.elapsed=serverElapsed();
    }
    else if(S.resumedAt){ S.elapsed=Math.min(S.mins*60,(S.clockBase||0)+(Date.now()-S.resumedAt)/1000); }
    else { S.elapsed+=dt; }
    S.p=Math.min(1,S.elapsed/(S.mins*60));
    if(!S._sv||S.t-S._sv>2){ S._sv=S.t; saveRide(); }
    if(!S._rv||S.t-S._rv>25){ S._rv=S.t; rideRefresh(); }
    if(S.p>=1){ land(true); }
  }
  /* a server ride keeps counting even when the flight screen is not running:
     keep the "you are in a ride" line in step with the server clock */
  if(RIDE.id && RIDE.joined && (!S._rb||S.t-S._rb>1)){ S._rb=S.t; renderRideBanner(); }
  updateHud();
  if($('#scHome').classList.contains('on')) drawHero();
  else if($('#scFlight').classList.contains('on')){ S.view==='cabin'?drawCabinNow():drawSceneNow(); }
  requestAnimationFrame(loop);
}
/* ---- wiring ---- */
['#rideLeaveBtn','#rideLeaveBtn2'].forEach(sel=>{ const b=$(sel); if(b) b.onclick=()=>{ rideLeaveServer(); showScreen('scHome'); setNav('scHome'); }; });
$('#goBtn').onclick=()=>startFlight();
$('#startBtn').onclick=()=>beginStudy();
$('#pauseBtn').onclick=()=>pauseStudy();
$('#landBtn').onclick=async()=>{ if(!S.started&&!S.running){ toast('ابدأ الرحلة الأول'); return; } const ok=await askConfirm('هبوط','هنزّل الطيارة دلوقتي ونسجّل اللي ذاكرته. متأكد؟','هبوط','كمّل'); if(ok) land(false); };
$('#viewBtn').onclick=()=>setView(S.view==='cabin'?'out':'cabin');
$('#againBtn').onclick=()=>startFlight();
$('#homeBtn').onclick=()=>{clearRide();rideEndServer();resetFlight();showScreen('scHome');rideRefresh();};
document.addEventListener('keydown',e=>{
  if(e.key===' '&&$('#scFlight').classList.contains('on')){
    e.preventDefault(); S.running?pauseStudy():beginStudy();
  }
});
/* ---- accounts: username + password on the server (no email anywhere) ---- */
const API='https://tlonjsputkfyeybuwlbo.supabase.co/rest/v1/rpc';
const AKEY='sb_publishable_VlbI1gaxYG0H1Tmoh8LyhQ_3WR0q7rr';
const TKEY='sekka.token';
const BUILD=(function(){try{for(var i=0;i<document.childNodes.length;i++){var n=document.childNodes[i];if(n.nodeType===8){var m=/sekka build:\s*(\d+)/.exec(n.nodeValue||'');if(m)return m[1];}}}catch(e){}return 'dev';})();
const AUTH={token:null,user:null,busy:false,mode:'up',epoch:0,abort:new AbortController()};
const SESSION_CHANGED=Symbol('session changed');
let accountPoll=null, accountMarkup=null, cancelConfirm=null, pushReset=Promise.resolve();
function sessionActive(epoch){ return AUTH.epoch===epoch && !!AUTH.token; }
async function rpc(fn,body){
  const epoch=AUTH.epoch, token=body&&body.p_token;
  const detached=fn==='sekka_logout';
  const entry=detached || fn==='sekka_login' || fn==='sekka_signup';
  if(!entry && (!token || token!==(AUTH.token||tokenGet()))) throw SESSION_CHANGED;
  try {
    const r=await fetch(API+'/'+fn,{method:'POST',headers:{'apikey':AKEY,'Authorization':'Bearer '+AKEY,'Content-Type':'application/json'},body:JSON.stringify(body||{}),...(detached?{}:{signal:AUTH.abort.signal})});
    if(!r.ok) throw new Error('net');
    const result=await r.json();
    if(!detached && epoch!==AUTH.epoch) throw SESSION_CHANGED;
    /* a session the server no longer honours (revoked, expired, deleted) must tear the account
       down the same way the logout button does, wherever the answer arrives */
    if(!detached && result && result.error==='no_session' && epoch===AUTH.epoch) endSession();
    return result;
  } catch(e){ if(!detached && epoch!==AUTH.epoch) throw SESSION_CHANGED; throw e; }
}
const ACCOUNT_CONTENT=[
  'rbLine','rbAv','rjLine','rjAv','rbLine2','rbAv2','rjLine2','rjAv2','friendsHint','crew','stMins','stMinsT','stTrips','stTripsT','stStops','stStopsT','stStreak','landHead','landTitle','landLine','landStops',
  'crewName','crewBadge','crewTrips','crewTripsT','crewMins','crewMinsT','crewCount','crewReqWrap','crewMineReq','crewMembers','crewRides','crewAddWrap','crewListWrap',
  'fSearchWrap','fReqWrap','fListWrap','msgReqWrap','msgFriendWrap','msgCrewWrap','msgReadWrap','msgEmpty','notifText','notifReason','avGrid',
  'admUsersN','admUsersT','admCrewsN','admCrewsT','admTripsN','admTripsT','admMinsN','admMinsT','admUsersCount','admUsersList','admCrewsCount','admCrewsList','admRidesCount','admRidesList',
  'acName','acBadge','acMeta','acMembersN','acTripsN','acTripsT','acMinsN','acMinsT','acLiveN','acMembersCount','acMembersList','acRidesCount','acRidesList',
  'arName','arState','arMeta','arMins','arLeft','arRidersList','cfTitle','cfMsg','toasts'
];
function captureAccountMarkup(){
  if(!accountMarkup) accountMarkup=ACCOUNT_CONTENT.map(id=>document.getElementById(id)).filter(Boolean).map(el=>[el,el.innerHTML,el.className,el.getAttribute('style')]);
}
function removeAccountStorage(){
  try{
    // Pages shares an origin with other projects. Remove Sekka data, not another site's data.
    const keys=Array.from({length:localStorage.length},(_,i)=>localStorage.key(i));
    for(const k of keys) if(k && /^(sekka|skystudy)\./.test(k) && !/^(sekka\.build$|sekka\.pref\.)/.test(k)) localStorage.removeItem(k);
  }catch(e){}
}
function resetAccountState(){
  AUTH.epoch++; AUTH.abort.abort(); AUTH.abort=new AbortController(); AUTH.token=null;
  clearInterval(accountPoll); accountPoll=null;
  clearTimeout(searchTimer); searchTimer=null;
  if(cancelConfirm) cancelConfirm(false);
  if(SB && SBCH){ try{ Promise.resolve(SB.removeChannel(SBCH)).catch(()=>{}); }catch(e){} }
  SBCH=null; SBWAIT=[];
  removeAccountStorage(); window.__rideRestored=false;
  Object.assign(SOC,{friends:[],incoming:[],outgoing:[],search:[],searching:false,q:'',at:0});
  Object.assign(MSG,{reqs:[],friend:[],crew:[],resolved:[],accepted:[],unseen:0,items:[],at:0,gone:[],goneIds:[]});
  Object.assign(CREW,{crew:null,list:[]}); CREWREQ={pending:[],mine:[]};
  Object.assign(ADM,{tab:'users',users:[],crews:[],rides:[],tot:{},q:'',detail:null});
  Object.keys(RIDE).forEach(k=>delete RIDE[k]);
  Object.assign(RIDE,{id:null,members:[],count:0,joined:false,from:'',to:'',mins:0,startedAt:0,by:'',crewList:[],crewFlying:[]});
  Object.keys(S).forEach(k=>delete S[k]);
  Object.assign(S,{route:ROUTES[0],mins:routeMins(ROUTES[0]),running:false,elapsed:0,p:0,landed:false,started:false,trips:null,totalMins:null,lineIdx:0,lineAt:0,t:0,view:'cabin'});
  PUSH_BUSY=false; PUSH_FAIL=null; PUSH_SUBS=null;
  for(const [el,html,cls,style] of accountMarkup||[]){ el.innerHTML=html; el.className=cls; if(style===null) el.removeAttribute('style'); else el.setAttribute('style',style); }
  for(const id of ['fUser','fPass','fName','pNameInput','fSearch','admQ','crewNewName','crewJoinName']) document.getElementById(id).value='';
  $('#crewPrivate').checked=false; $('#joinableChk').checked=true;
  $('#crewMine').hidden=true; $('#crewMine').style.display='none'; $('#crewNone').hidden=false; $('#crewNone').style.display='';
  $('#notifBar').style.display='none'; $('#startBtn').textContent='ابدأ الرحلة ▶'; $('#crewRideBtn').textContent='اركبوا الطيارة ✈️';
  applyUser(null); setNav('scHome'); renderRideBanner(); paintMsgBadge(); resetFlight();
  __ptLast=''; $('#bubble').style.opacity=1; setView('cabin'); buildRoutes();
}
function startAccountPoll(){
  clearInterval(accountPoll);
  const epoch=AUTH.epoch;
  accountPoll=setInterval(()=>{ if(sessionActive(epoch)) loadInbox(false); },60000);
}
async function detachAccountPush(){
  try{
    if(!navigator.serviceWorker) return;
    const reg=await navigator.serviceWorker.getRegistration('./');
    if(!reg || !reg.scope.startsWith(new URL('./',location.href).href)) return;
    if(reg.getNotifications) for(const note of await reg.getNotifications()) note.close();
    const sub=await reg.pushManager.getSubscription(); if(sub) await sub.unsubscribe();
  }catch(e){}
}
function tokenGet(){try{return localStorage.getItem(TKEY)}catch(e){return null}}
function tokenSet(t){try{t?localStorage.setItem(TKEY,t):localStorage.removeItem(TKEY)}catch(e){}}
function applyUser(u){
  AUTH.user=u||null;
  S.trips=(u&&typeof u.ride_trips==='number')?u.ride_trips:null; S.totalMins=(u&&typeof u.ride_mins==='number')?u.ride_mins:null;
  const initial=u?((u.name||u.username||'').trim().charAt(0)||'؟'):'؟';
  const set=(sel,val)=>{const el=$(sel); if(el)el.textContent=val;};
  set('#tripsTop',numLab(S.trips));
  set('#pName',u?u.name:'—'); $('#pUser').innerHTML=u?un(u.username):'—';
  set('#pAv',initial); const cav=$('#chipAv');
  if(cav){
    let cc=cav.querySelector('canvas');
    if(u&&u.avatar){ if(!cc){ cc=document.createElement('canvas'); cc.className='chipcv'; cav.textContent=''; cav.appendChild(cc); } drawAvatar(cc,u.avatar,18); }
    else { if(cc) cc.remove(); cav.textContent=initial; }
  } set('#chipName',u?u.name:'حسابي');
  const _rt=(u&&typeof u.ride_trips==='number')?u.ride_trips:null, _rm=(u&&typeof u.ride_mins==='number')?u.ride_mins:null;
  set('#pTrips',_rt==null?'—':String(_rt)); set('#pMins',(_rt==null||_rm==null)?'—':minsLab(_rm,_rt));
  { const t1=$('#pTripsT'); if(t1&&_rt!=null) t1.textContent=pl(_rt,'رحلة مكتملة','رحلتين مكتملتين','رحلات مكتملة')+' في حسابك';
    const t2=$('#pMinsT'); if(t2&&_rm!=null) t2.textContent=pl(Math.round(_rm),'دقيقة','دقيقتين','دقايق')+' في الجو'; }
  const ni=$('#pNameInput'); if(ni&&document.activeElement!==ni) ni.value=u?u.name:'';
  const avc=$('#pAvCv'); if(avc) drawAvatar(avc,u?u.avatar:'pilot',56);
  const nav=$('#navStrip'); if(nav) nav.classList.toggle('show',!!u);
  const adm=!!(u&&u.admin);
  const pab=$('#pAdmin'); if(pab) pab.style.display=adm?'':'none';
  const nab=$('#navAdmin'); if(nab) nab.style.display=adm?'':'none';
  if(u) lsSet('sekka.user',u);
  if(u && !window.__rideRestored){ window.__rideRestored=true; const epoch=AUTH.epoch; setTimeout(()=>{ if(sessionActive(epoch)) try{ restoreRide(); }catch(e){} },60); }
}
function authErr(msg){const e=$('#authErr'); if(!e)return; e.textContent=msg||''; e.classList.toggle('on',!!msg);}
function authBusy(b){
  AUTH.busy=b; const g=$('#authGo'); if(!g)return;
  g.disabled=b; g.textContent=b?'لحظة…':(AUTH.mode==='in'?'دخول':'ابدأ الرحلة ✈️');
}
const AUTH_ERR={throttled:'حاول بعد شوية — جرّب تاني بعد 10 دقايق',busy:'مش قادر أعمل حساب دلوقتي، جرّب بعد شوية',taken:'الاسم ده محجوز، جرّب اسم تاني',bad_login:'الاسم أو كلمة السر غلط',bad_password:'كلمة السر 8 حروف على الأقل',bad_username:'اسم المستخدم 3-20 حرف إنجليزي أو رقم أو _',no_session:'الجلسة خلصت، سجّل دخول تاني',bad_name:'الاسم قصير أوي'};
async function doAuth(){
  if(AUTH.busy) return;
  const u=($('#fUser').value||'').trim(), p=$('#fPass').value||'', n=($('#fName').value||'').trim();
  if(!u){authErr('اكتب اسم المستخدم'); $('#fUser').focus(); return;}
  if(!/^[A-Za-z0-9_]{3,20}$/.test(u)){authErr(AUTH_ERR.bad_username); $('#fUser').focus(); return;}
  if(!p){authErr('اكتب كلمة السر'); $('#fPass').focus(); return;}
  if(AUTH.mode!=='in' && p.length<8){authErr(AUTH_ERR.bad_password); $('#fPass').focus(); return;}
  authErr(''); authBusy(true);
  try{
    const res = AUTH.mode==='in'
      ? await rpc('sekka_login',{p_username:u,p_password:p})
      : await rpc('sekka_signup',{p_username:cln(u),p_password:p,p_name:cln(n)||null});
    if(res.error){authErr(AUTH_ERR[res.error]||'مش عارف أعمل الحساب'); authBusy(false);
      const f=(res.error==='taken'||res.error==='bad_username')?$('#fUser'):$('#fPass');
      if(f) f.focus();
      return;}
    resetAccountState();
    AUTH.token=res.token; tokenSet(res.token); applyUser(res.user); authBusy(false); startAccountPoll();
    $('#fPass').value=''; authErr('');
    showScreen('scHome'); setNav('scHome'); drawHero(); loadInbox(false); loadCrew();
    const epoch=AUTH.epoch;
    requestAnimationFrame(()=>{ if(sessionActive(epoch) && $('#scHome').classList.contains('on')) toast('أهلاً '+res.user.name+' 👋',1500,true); });
  }catch(e){ authErr('النت مش راضي يوصل، جرّب تاني'); authBusy(false); }
}
async function refreshMe(){
  const t=tokenGet(); if(!t){AUTH.token=null;return false;}
  try{
    const r=await rpc('sekka_me',{p_token:t});
    if(r.error){resetAccountState();return false;}
    AUTH.token=t; applyUser(r.user); pushStatus(); return true;
  }catch(e){
    if(e===SESSION_CHANGED || tokenGet()!==t) return false;
    const cached=ls('sekka.user',null);
    if(cached){AUTH.token=t;applyUser(cached);return true;}
    return false;
  }
}
function endSession(){
  resetAccountState();
  pushReset=pushReset.then(detachAccountPush);
  showScreen('scAuth'); setNav(null);
  authErr(AUTH_ERR.no_session||'');
}
async function doLogout(){
  if(AUTH.busy) return;
  const sure=await askConfirm('تسجيل خروج','هتخرج من حسابك على الجهاز ده. لو في رحلة ماشية بتفضل محفوظة على السيرفر، وتلاقيها أول ما تدخل تاني.','تسجيل خروج','بلاش');
  if(!sure) return;
  const t=AUTH.token||tokenGet();
  resetAccountState();
  pushReset=pushReset.then(detachAccountPush);
  if(t) rpc('sekka_logout',{p_token:t}).catch(()=>{});
  showScreen('scAuth'); authErr('');
  toast('خرجت من الحساب');
}
async function saveName(){
  const v=($('#pNameInput').value||'').trim();
  if(v.length<2){toast(AUTH_ERR.bad_name);return;}
  try{
    const r=await rpc('sekka_rename',{p_token:AUTH.token,p_name:cln(v)});
    if(r.error){toast(AUTH_ERR[r.error]||'مش عارف أحفظ الاسم');return;}
    applyUser(r.user); toast('تم حفظ الاسم');
  }catch(e){ if(e!==SESSION_CHANGED) toast('النت مش راضي يوصل'); }
}
async function pushTrip(mins){
  if(!AUTH.token) return;
  try{
    const r=await rpc('sekka_trip',{p_token:AUTH.token,p_mins:cmins(mins)});
    if(r.user) applyUser(r.user);
  }catch(e){ toast('الرحلة متسجلة على الجهاز، بس السيرفر مش راضي يرد'); }
}
function wireAuth(){
  document.querySelectorAll('#authTabs .tab').forEach(t=>{
    t.onclick=()=>{
      AUTH.mode=t.dataset.tab;
      document.querySelectorAll('#authTabs .tab').forEach(x=>x.classList.toggle('on',x===t));
      $('#fNameWrap').style.display=AUTH.mode==='in'?'none':'';
      $('#authGo').textContent=AUTH.mode==='in'?'دخول':'ابدأ الرحلة ✈️';
      authErr('');
    };
  });
  ['#fUser','#fPass','#fName'].forEach(function(sel){ const el=$(sel); if(el) el.addEventListener('input',function(){ authErr(''); }); });
  $('#authGo').onclick=doAuth;
  $('#fPass').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();doAuth();}});
  $('#fUser').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();$('#fPass').focus();}});
  $('#chipProfile').onclick=()=>goScreen('scProfile');
  document.querySelectorAll('#navStrip .nv').forEach(b=>{ b.onclick=()=>goScreen(b.dataset.go); });
  $('#fSearch').addEventListener('input',onSearchInput);
  $('#crewCreateBtn').onclick=createCrew;
  $('#crewLeaveBtn').onclick=async()=>{
    /* say what really happens: the owner's seat passes to another member, and the crew only closes when it is empty */
    const n=((CREW.crew&&CREW.crew.members)||[]).length;
    const msg=(n>1)
      ? 'هتسيب الشلة. لو إنت صاحبها، الملك هيتنقل لواحد من الأعضاء، والشلة هتفضل شغالة. متأكد؟'
      : 'هتسيب الشلة، وهي لوحدك فالشلة هتتقفل. متأكد؟';
    const ok=await askConfirm('سيب الشلة',msg,'سيب','بلاش'); if(ok) leaveCrew();
  };
  $('#crewJoinBtn').onclick=()=>{ const nm=($('#crewJoinName').value||'').trim(); if(nm.length<2){toast('اكتب اسم الشلة');return;} joinCrew(null,nm); };
  $('#crewRideBtn').onclick=()=>{ startFlight(); };
  const rj1=$('#rideJoinBtn'), rj2=$('#rideJoinBtn2');
  if(rj1) rj1.onclick=rideJoinServer;
  if(rj2) rj2.onclick=rideJoinServer;
  $('#pSave').onclick=saveName;
  $('#pBack').onclick=()=>showScreen('scHome');
  $('#pOut').onclick=doLogout;
  const pab=$('#pAdmin'); if(pab) pab.onclick=function(){ goScreen('scAdmin'); };
  const cmb=$('#chipMsg'); if(cmb) cmb.onclick=function(){ goScreen('scMessages'); };
  const nbt=$('#notifBtn'); if(nbt) nbt.onclick=enablePush;
  const abk=$('#admBack'); if(abk) abk.onclick=function(){ goScreen('scProfile'); };
  const acb=$('#acBack'); if(acb) acb.onclick=function(){ ADM.tab='crews'; goScreen('scAdmin'); };
  const arb=$('#arBack'); if(arb) arb.onclick=function(){ ADM.tab='rides'; goScreen('scAdmin'); };
  document.querySelectorAll('#admTabs .tab').forEach(function(t){ t.onclick=function(){ ADM.tab=t.dataset.tab; renderAdmin(); }; });
  const aq=$('#admQ'); if(aq) aq.addEventListener('input',function(){ ADM.q=aq.value; renderAdmUsers(); });
}
async function initAuth(){
  captureAccountMarkup(); wireAuth();
  const ok=await refreshMe();
  if(!ok) resetAccountState();
  showScreen(ok?'scHome':'scAuth');
  if(ok){ setNav('scHome'); drawHero(); startAccountPoll(); loadInbox(false); await loadCrew(); }
  drawAuthHero();
  setTimeout(drawAuthHero,320); setTimeout(drawAuthHero,1050);
  addEventListener('resize',()=>{ if($('#scAuth').classList.contains('on')) drawAuthHero(); });
}
function drawAuthHero(){
  const c=$('#authCanvas'); if(!c||!c.clientWidth) return;
  try{ renderScene(c.getContext('2d'),480,180,{p:.42,t:1.4,theme:ROUTES[0].theme,horizon:120,plane:true,yoff:-24}); }catch(e){}
}

/* ---- avatars ---- */
const AVATARS=[
  // humans: [id, name, skin, hair, shirt, style, extra]
  ['boy_omar','عمر','#e0ac80','#2b1c14','#63d2ff','cap','none'],
  ['boy_ziad','زياد','#f0c8a0','#1e1710','#5fe3c0','short','none'],
  ['boy_ali','علي','#e8b48c','#3a2418','#ffb36b','short','beard'],
  ['boy_hazem','حازم','#d9a273','#241a12','#ff8f4d','fade','none'],
  ['boy_karim','كريم','#c98f63','#120d09','#f2a93b','curly','none'],
  ['boy_youssef','يوسف','#eec6a0','#4a2a12','#8f7cff','beanie','none'],
  ['boy_tarek','طارق','#b97f52','#1a1208','#63d2ff','short','glasses'],
  ['boy_adel','عادل','#e0ac80','#2b1c14','#f5efe3','fade','freckles'],
  ['boy_samir','سمير','#d9a273','#3a2418','#5fe3c0','curly','beard'],
  ['boy_nader','نادر','#e8b48c','#1e1710','#ff6b8a','headband','none'],
  ['girl_nour','نور','#f0c8a0','#3a2418','#ff8fb1','long','none'],
  ['girl_salma','سلمى','#e8b48c','#5a2f1a','#f2a93b','pony','none'],
  ['girl_layla','ليلى','#f5d3a8','#7a4a1f','#c9a0ff','long','glasses'],
  ['girl_dina','دينا','#eec6a0','#2b1c14','#5fe3c0','pony','freckles'],
  ['girl_mariam','مريم','#e0ac80','#120d09','#63d2ff','buns','none'],
  ['girl_farida','فريدة','#c98f63','#1a1208','#ffb36b','curly','none'],
  ['girl_heba','هبة','#f0c8a0','#5a2f1a','#8f7cff','long','none'],
  ['girl_aya','آية','#eec6a0','#3a2418','#f5efe3','buns','none'],
  ['hijab_mona','منى','#eec6a0','#c94f6d','#f5efe3','hijab','none'],
  ['hijab_hana','هنا','#f0c8a0','#2f6f8f','#f5efe3','hijab','none'],
  ['hijab_sara','سارة','#e8b48c','#7a4a1f','#f5efe3','hijab','none'],
  ['hijab_nesma','نسما','#d9a273','#8f4a7a','#f5efe3','hijab','glasses'],
  // mascots keep their own look
  ['pilot','كابتن','#f0b98a','#233140','#f2a93b','mascot','pilot'],
  ['student','طالب','#e8b48c','#2b1c14','#63d2ff','mascot','student'],
  ['cat','قط','#f5d3a8','#c98b3a','#f5efe3','mascot','cat'],
  ['fox','ثعلب','#ff9a4d','#c9541f','#fff2da','mascot','fox'],
  ['astro','رائد','#dfe9f5','#3e6482','#5fe3c0','mascot','astro'],
  ['chef','شيف','#f0b98a','#233140','#ffffff','mascot','chef'],
  ['ninja','نينجا','#e3c9a6','#16263d','#ff6b8a','mascot','ninja'],
  ['robot','روبوت','#aec1d4','#73879c','#63d2ff','mascot','robot']
];
function drawMascot(x,px,a,id){
  const shirt=a[4]||'#f2a93b', hair=a[3]||'#233140';
  px(0,0,16,16,'#0e1a2b');
  px(2,12,12,4,'#1b2e45'); px(2,12,12,1,shirt);
  px(3,13,2,3,'#16263d'); px(11,13,2,3,'#16263d');
  px(4,3,8,9,a[2]);
  if(id==='cat'){ px(3,1,3,3,hair); px(10,1,3,3,hair); px(4,2,8,2,hair); }
  else if(id==='fox'){ px(3,1,3,3,hair); px(10,1,3,3,hair); px(4,2,8,2,hair); px(6,3,4,1,'#fff2da'); }
  else if(id==='astro'){ px(3,1,10,5,hair); px(3,5,10,1,'#2a4258'); px(5,3,6,2,'#63d2ff'); }
  else if(id==='robot'){ px(3,1,10,4,hair); px(7,0,2,1,shirt); px(5,3,6,2,'#0e1a2b'); }
  else if(id==='chef'){ px(3,0,10,4,'#ffffff'); px(4,3,8,1,'#e7e0d2'); }
  else if(id==='ninja'){ px(3,1,10,6,hair); px(4,6,8,1,'#f5efe3'); }
  else if(id==='student'){ px(4,2,8,2,hair); px(3,3,2,3,hair); px(11,3,2,3,hair); px(5,11,6,1,shirt); }
  else { // pilot: leather cap, goggles pushed up, amber band
    px(3,0,10,4,'#233140'); px(2,2,12,2,'#1a2635'); px(2,4,12,1,'#0e1a2b');
    px(5,1,6,1,'#f2a93b');
    px(4,3,3,2,'#63d2ff'); px(9,3,3,2,'#63d2ff'); px(7,3,2,1,'#2a4258');
    px(3,1,1,2,'#2e3f52'); px(12,1,1,2,'#2e3f52');
  }
  if(id==='robot'){ px(5,6,2,2,'#63d2ff'); px(9,6,2,2,'#63d2ff'); }
  else if(id==='ninja'){ }
  else { px(6,7,1,2,'#0e1a2b'); px(9,7,1,2,'#0e1a2b'); }
  if(id==='cat') px(7,9,2,1,'#c9541f');
  if(id==='fox') px(7,9,2,1,'#0e1a2b');
}
function drawAvatar(cv,id,size){
  const S=size||34; cv.width=S; cv.height=S;
  const a=AVATARS.find(x=>x[0]===id)||AVATARS[0];
  const x=cv.getContext('2d'); x.imageSmoothingEnabled=false;
  const u=S/16;
  const px=(gx,gy,gw,gh,c)=>{x.fillStyle=c;x.fillRect(Math.round(gx*u),Math.round(gy*u),Math.max(1,Math.round(gw*u)),Math.max(1,Math.round(gh*u)));};
  if(a[5]==='mascot'){ drawMascot(x,px,a,a[6]||a[0]); return; }
  const skin=a[2], hair=a[3], shirt=a[4], style=a[5], extra=a[6]||'none';
  const shade=(hex,k)=>{const n=parseInt(hex.slice(1),16);const r=Math.round(((n>>16)&255)*(1-k)),g=Math.round(((n>>8)&255)*(1-k)),b=Math.round((n&255)*(1-k));return '#'+((1<<24)+(r<<16)+(g<<8)+b).toString(16).slice(1);};
  const skinD=shade(skin,.18), skinDD=shade(skin,.34), hairD=shade(hair,.35), shirtD=shade(shirt,.30), shirtL=shade(shirt,-0.18);
  // backdrop
  px(0,0,16,16,'#132234');
  px(0,0,16,1,'#1a2c42'); px(0,15,16,1,'#0d1826');
  // shoulders (trapezoid, so it reads as a body not a band)
  px(4,12,8,1,shirtL);
  px(2,13,12,1,shirt);
  px(1,14,14,2,shirt);
  px(1,15,14,1,shirtD);
  px(2,14,2,2,shirtD); px(12,14,2,2,shirtD);
  px(6,13,4,1,shirtD);                       // collar
  // neck
  px(7,11,2,1,skinD);
  // head
  px(3,2,10,10,skin);
  px(3,11,10,1,skinD);
  px(2,5,1,3,skinD); px(13,5,1,3,skinD);           // ears
  // hair
  if(style==='short'){ px(3,1,10,3,hair); px(2,3,2,3,hair); px(12,3,2,3,hair); px(4,4,1,1,hair); px(11,4,1,1,hair); }
  else if(style==='fade'){ px(3,1,10,2,hair); px(2,3,2,2,hairD); px(12,3,2,2,hairD); px(4,3,2,1,hair); px(10,3,2,1,hair); }
  else if(style==='curly'){ px(3,1,10,3,hair); px(1,0,4,3,hair); px(6,0,4,2,hair); px(11,0,4,3,hair); px(2,3,1,3,hair); px(13,3,1,3,hair); }
  else if(style==='cap'){ px(2,1,12,3,shirt); px(1,4,14,2,shirt); px(2,2,12,1,shirtL); px(1,6,14,1,shirtD); }
  else if(style==='beanie'){ px(2,0,12,4,hair); px(2,4,12,1,hairD); px(2,5,1,2,hair); px(13,5,1,2,hair); px(3,1,10,1,shade(hair,-0.12)); }
  else if(style==='headband'){ px(3,1,10,3,hair); px(2,3,2,4,hair); px(12,3,2,4,hair); px(3,3,10,1,shirt); }
  else if(style==='pony'){ px(3,1,10,3,hair); px(2,3,1,4,hair); px(13,3,1,3,hair); px(14,4,2,6,hair); px(14,9,2,1,hairD); }
  else if(style==='buns'){ px(3,1,10,3,hair); px(2,3,2,3,hair); px(12,3,2,3,hair); px(1,1,3,3,hair); px(12,1,3,3,hair); px(2,2,1,1,hairD); px(13,2,1,1,hairD); }
  else if(style==='long'){ px(3,1,10,3,hair); px(2,3,2,10,hair); px(12,3,2,10,hair); px(2,12,2,1,hairD); px(12,12,2,1,hairD); px(4,4,1,1,hairD); }
  else if(style==='hijab'){ px(2,0,12,5,hair); px(1,4,2,9,hair); px(13,4,2,9,hair); px(2,12,12,3,hair); px(3,14,10,1,hairD);
                            px(3,1,10,1,shade(hair,-0.14)); px(4,5,8,7,skin); px(3,5,1,7,hair); px(12,5,1,7,hair); px(4,11,8,1,skinD); }
  // eyes: a single dark pixel each, spaced wide, so the face reads friendly at 22px
  if(extra==='glasses'){
    px(4,5,3,1,'#22323f'); px(9,5,3,1,'#22323f');
    px(4,6,1,1,'#22323f'); px(6,6,1,1,'#22323f');
    px(9,6,1,1,'#22323f'); px(11,6,1,1,'#22323f');
    px(5,6,1,1,'#1b2e45'); px(10,6,1,1,'#1b2e45');
    px(7,5,2,1,'#22323f');
  } else {
    px(5,6,1,1,'#1b2e45'); px(10,6,1,1,'#1b2e45');
    px(5,5,1,1,shade(skin,.22)); px(10,5,1,1,shade(skin,.22));
  }
  px(8,7,1,1,skinDD);                                // nose
  if(extra==='freckles'){ px(4,8,1,1,skinDD); px(11,8,1,1,skinDD); px(6,8,1,1,skinDD); px(9,8,1,1,skinDD); }
  if(extra==='beard'){ px(3,8,1,3,hair); px(12,8,1,3,hair); px(4,11,8,1,hair); px(5,9,6,1,hair); px(7,10,2,1,shade(skin,.5)); }
  else { px(7,9,2,1,shade(skin,.5)); px(6,8,1,1,shade(skin,.3)); px(9,8,1,1,shade(skin,.3)); }
  px(3,2,1,9,'rgba(255,255,255,0.08)');              // rim light
}
const __avCache={};
function avatarCache(id,size){ const k=id+'|'+size; if(__avCache[k]) return __avCache[k];
  const c=document.createElement('canvas'); drawAvatar(c,id,size); __avCache[k]=c; return c; }
function avatarCanvas(id,size){const c=document.createElement('canvas');drawAvatar(c,id,size||34);return c;}
function un(u){return '<bdi dir="ltr">@'+esc(u)+'</bdi>';}
function unt(u){return '\u2068@'+(u==null?'':u)+'\u2069';}
function cln(v){ return String(v==null?'':v).replace(/[\u0000-\u001F\u007F]/g,'').trim(); }
function cmins(v){ var n=Math.round(Number(v)); if(!isFinite(n)) n=25; return Math.min(240,Math.max(1,n)); }
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));}

/* ---- friends ---- */
const SOC={friends:[],incoming:[],outgoing:[],search:[],searching:false};
function prow(p,actions){
  const row=document.createElement('div'); row.className='prow';
  row.appendChild(avatarCanvas(p.avatar,34));
  const m=document.createElement('div'); m.className='pmeta';
  m.innerHTML='<b>'+esc(p.name)+'</b><span>'+un(p.username)+' · '+ar(p.trips)+' '+pl(p.trips,'رحلة مكتملة','رحلتين مكتملتين','رحلات مكتملة')+'</span>';
  row.appendChild(m);
  const act=document.createElement('div'); act.className='pact';
  (actions||[]).forEach(a=>{
    const b=document.createElement('button'); b.className=(a.mini?'minibtn ':'btn ')+(a.ghost?'ghost ':'')+(a.mini?'':'small'); b.textContent=a.label;
    if(a.fn) b.onclick=a.fn; else { b.disabled=true; b.style.opacity='.55'; }
    act.appendChild(b);
  });
  row.appendChild(act);
  return row;
}
function section(wrap,title,rows,emptyText){
  wrap.innerHTML='';
  if(!rows.length){ if(emptyText){const e=document.createElement('div');e.className='empty';e.textContent=emptyText;wrap.appendChild(e);} return; }
  if(title){const h=document.createElement('div');h.className='sechead';h.textContent=title;wrap.appendChild(h);}
  const list=document.createElement('div'); list.className='list';
  rows.forEach(r=>list.appendChild(r));
  wrap.appendChild(list);
}
function renderFriends(){
  const sw=$('#fSearchWrap');
  const sq=(SOC.q||'').trim();
  if(SOC.search.length){
    section(sw,'نتائج البحث',SOC.search.map(p=>prow(p,[{label:p.rel==='friends'?'صاحبك':(p.rel==='outgoing'?'اتبعت':(p.rel==='incoming'?'وافق':'إضافة')),
      fn:p.rel==='friends'||p.rel==='outgoing'?null:()=>quickAdd(p)}])),'');
  } else if(sq.length>=2 && SOC.searching){ sw.innerHTML='<div class="empty">بندوّر…</div>'; }
  else if(sq.length>=2){ sw.innerHTML='<div class="empty">مفيش حد بالاسم ده — جرّب اليوزر زي ما هو مكتوب.</div>'; }
  else sw.innerHTML='';
  const reqs=SOC.incoming.map(p=>prow(p,[
      {label:'موافق',fn:()=>respondFriend(p.username,true)},
      {label:'بلاش',ghost:true,fn:()=>respondFriend(p.username,false)}]))
    .concat(SOC.outgoing.map(p=>prow(p,[{label:'مستني',ghost:true,fn:()=>removeFriend(p.username,p.name)}])));
  if(reqs.length) section($('#fReqWrap'),'طلبات الصداقة',reqs,'');
  else $('#fReqWrap').innerHTML='';
  section($('#fListWrap'),'',SOC.friends.map(p=>prow(p,[{label:'شيل',ghost:true,fn:()=>removeFriend(p.username,p.name)}])),
    'لسه مفيش صحاب. دوّر على يوزر فوق وابعتله طلب.');
}
async function loadFriends(force){
  if(!AUTH.token) return;
  if(!force && SOC.at && (Date.now()-SOC.at)<MSG_TTL_MS && (SOC.friends||[]).length){ renderFriends(); return; }
  try{ const r=await rpc('sekka_friends',{p_token:AUTH.token});
    if(r.error) return;
    SOC.friends=r.friends||[]; SOC.incoming=r.incoming||[]; SOC.outgoing=r.outgoing||[];
    SOC.at=Date.now();
    renderFriends();
  }catch(e){
    if(e===SESSION_CHANGED) return;
    const w=$('#fListWrap');
    if(w&&!w.children.length){ w.innerHTML=''; const n=document.createElement('div'); n.className='empty';
      n.textContent='مش قادر أوصل بالسيرفر — اتأكد من النت وجرب تاني.'; w.appendChild(n); }
  }
}
/* ---- messages: friend requests, friends riding, my crew riding ---- */
const MSG={reqs:[],friend:[],crew:[],resolved:[],accepted:[],unseen:0,items:[],at:0,gone:[]};
const MSG_TTL_MS=12000;
const MSG_KEEP_MS=24*3600*1000;
function msgKeyName(){ return 'sekka.msgs.'+(((AUTH.user&&AUTH.user.username)||'anon')); }
function msgStore(){ try{ return JSON.parse(localStorage.getItem(msgKeyName())||'{}')||{}; }catch(e){ return {}; } }
function msgStoreSet(o){ try{ localStorage.setItem(msgKeyName(),JSON.stringify(o)); }catch(e){} }
function msgMarkRead(key){
  if(!key) return;
  const st=msgStore(); st.read=st.read||{}; st.read[key]=1;
  st.items=(st.items||[]).map(it=>it.key===key?Object.assign({},it,{read:true}):it);
  msgStoreSet(st);
  MSG.items=MSG.items.map(it=>it.key===key?Object.assign({},it,{read:true}):it);
}
function relTime(ms){
  const d=Math.max(0,Date.now()-(ms||Date.now())); const m=Math.floor(d/60000);
  if(m<1) return 'دلوقتي';
  if(m===1) return 'من دقيقة';
  if(m===2) return 'من دقيقتين';
  if(m<60) return 'من '+m+' '+(m<=10?'دقايق':'دقيقة');
  const h=Math.floor(m/60);
  if(h===1) return 'من ساعة';
  if(h===2) return 'من ساعتين';
  if(h<24) return 'من '+h+' '+(h<=10?'ساعات':'ساعة');
  const dd=Math.floor(h/24);
  if(dd===1) return 'امبارح';
  if(dd===2) return 'من يومين';
  return 'من '+dd+' '+(dd<=10?'أيام':'يوم');
}
function itemLeft(it){
  if(it.left==null) return null;
  const el=(Date.now()-(it.fetched||it.at||Date.now()))/1000;
  return Math.max(0, it.left-el);
}
function itemExpired(it){
  if(it.kind==='req') return false;
  if(it.gone) return true;
  const l=itemLeft(it);
  return l!=null && l<=0;
}
/* a tombstone is keyed on the account id. The username list is only a fallback for old rows that
   carry no id, because signup lets a new person take a name a deleted account used. The server only
   answers about the ids and names this inbox already holds, never the whole gone list. */
function goneIs(username,uid){
  const ids=MSG.goneIds||[], names=MSG.gone||[];
  return uid?(ids.indexOf(uid)>=0):(!!username&&names.indexOf(username)>=0);
}
async function loadInbox(markSeen,force){
  if(!AUTH.token) return;
  if(!force && MSG.at && (Date.now()-MSG.at)<MSG_TTL_MS && MSG.items.length) { renderMessages(); paintMsgBadge(); return; }
  try{
    const r=await rpc('sekka_inbox',{p_token:AUTH.token});
    if(r&&r.error) return;
    try{
      /* only ask about the senders this inbox already shows, so the server never ships the whole gone list */
      const gIds=[], gNames=[];
      const pushG=function(o){ if(!o) return; if(o.uid) gIds.push(o.uid); if(o.username) gNames.push(o.username); };
      (r.requests||[]).forEach(pushG);
      ((msgStore().items)||[]).forEach(function(it){ pushG(it.data); });
      const gg=await rpc('sekka_gone_check',{p_token:AUTH.token,p_ids:gIds,p_names:gNames});
      MSG.gone=(gg&&gg.gone)||[]; MSG.goneIds=(gg&&gg.gone_ids)||[];
    }catch(e){if(e===SESSION_CHANGED) return;}
    const now=Date.now();
    const st=msgStore(); const read=st.read||{}; const old=st.items||[];
    const cur=[];
    (r.requests||[]).forEach(q=>cur.push({key:'req:'+q.id,kind:'req',data:q,at:Date.parse(q.sent_at)||now}));
    (r.friend_rides||[]).forEach(q=>cur.push({key:'fr:'+q.ride_id,kind:'friend',data:q,at:Date.parse(q.started_at||'')||now,left:q.left,fetched:now}));
    (r.crew_rides||[]).forEach(q=>cur.push({key:'cr:'+q.ride_id,kind:'crew',data:q,at:Date.parse(q.started_at||'')||now,left:q.left,fetched:now}));
    /* an answered request keeps the same key as the pending row it replaces, so the row resolves in place */
    (r.resolved||[]).forEach(q=>cur.push({key:'req:'+q.id,kind:'resolved',data:q,at:Date.parse(q.resolved_at)||now}));
    (r.accepted_by||[]).forEach(q=>cur.push({key:'acc:'+q.id,kind:'accepted',data:q,at:Date.parse(q.resolved_at)||now}));
    cur.forEach(it=>{ it.read=!!read[it.key]; });
    cur.forEach(it=>{ if(it.kind==='resolved') it.read=true; });
    const keep=[];
    old.forEach(it=>{
      if(cur.some(x=>x.key===it.key)) return;
      /* answered requests and acceptances are server history only: when the server stops sending
         them the row must go, never linger from the local store as a stale «اترفض» */
      if(it.kind==='resolved'||it.kind==='accepted') return;
      if(now-(it.at||now)>MSG_KEEP_MS) return;
      if(!it.read && it.kind==='req'){
        const dd=it.data||{};
        if(goneIs(dd.username,dd.uid)){ it.read=true; it.gone=true; keep.push(it); }
        return;
      }
      if(!it.read && it.kind!=='req'){ it.gone=true; it.read=true; }
      keep.push(it);
    });
    MSG.items=cur.concat(keep);
    MSG.reqs=MSG.items.filter(it=>it.kind==='req'&&!it.read).map(it=>Object.assign({},it.data,{_key:it.key,_at:it.at}));
    MSG.friend=MSG.items.filter(it=>it.kind==='friend'&&!it.read).map(it=>Object.assign({},it.data,{_key:it.key,_at:it.at}));
    MSG.crew=MSG.items.filter(it=>it.kind==='crew'&&!it.read).map(it=>Object.assign({},it.data,{_key:it.key,_at:it.at}));
    MSG.resolved=MSG.items.filter(it=>it.kind==='resolved').map(it=>Object.assign({},it.data,{_key:it.key,_at:it.at}));
    MSG.accepted=MSG.items.filter(it=>it.kind==='accepted').map(it=>Object.assign({},it.data,{_key:it.key,_at:it.at}));
    MSG.unseen=(r.unseen||0);

    MSG.reqs=(MSG.reqs||[]).filter(q=>!goneIs(q.username,q.uid));
    MSG.at=Date.now();
    renderMessages(); paintMsgBadge();
    msgStoreSet({read:read,items:MSG.items.map(it=>({key:it.key,kind:it.kind,data:it.data,at:it.at,read:it.read,left:it.left,fetched:it.fetched,gone:it.gone}))});
    if(markSeen && MSG.unseen>0){
      const epoch=AUTH.epoch, token=AUTH.token;
      rpc('sekka_inbox_seen',{p_token:token}).then(async()=>{
        if(!sessionActive(epoch)) return;
        try{ const rr=await rpc('sekka_inbox',{p_token:token}); if(!sessionActive(epoch)) return; MSG.unseen=(rr&&rr.unseen!=null)?rr.unseen:0; }catch(e){ if(!sessionActive(epoch)) return; MSG.unseen=0; }
        paintMsgBadge();
      }).catch(()=>{});
    }
  }catch(e){}
}
function paintMsgBadge(){
  const b=$('#msgBadge'); if(!b) return;
  const n=MSG.unseen||0;
  b.textContent=n>9?'9+':String(n);
  b.style.display=n>0?'inline-block':'none';
}
function mmss(sec){
  const s=Math.max(0,Math.floor(sec||0));
  return '<span class="keep">فاضل <span dir="ltr" class="num">'+String(Math.floor(s/60))+'</span>:<span dir="ltr" class="num">'+String(s%60).padStart(2,'0')+'</span></span>';
}
function msgRow(o,actions){
  const card=document.createElement('div'); card.className='mcard'+(o.dim?' dim':'');
  const top=document.createElement('div'); top.className='mtop';
  top.appendChild(avatarCanvas(o.avatar||'pilot',34));
  const m=document.createElement('div'); m.className='pmeta';
  m.innerHTML='<b>'+esc(o.name||'')+'</b><div class="msub">'+(o.sub||'')+'</div>';
  top.appendChild(m);
  card.appendChild(top);
  if(o.tag){ const t=document.createElement('div'); t.className='mtag'+(o.tagExp?' exp':''); t.textContent=o.tag; card.appendChild(t); }
  if(o.time){ const tm=document.createElement('div'); tm.className='mtime'; tm.textContent=o.time; card.appendChild(tm); }
  if(actions&&actions.length){
    const act=document.createElement('div'); act.className='mact';
    actions.forEach(a=>{
      const b=document.createElement('button'); b.className='btn small'+(a.ghost?' ghost':''); b.textContent=a.label; b.onclick=a.fn; act.appendChild(b);
    });
    card.appendChild(act);
  }
  return card;
}
function renderMessages(){
  const rw=$('#msgReqWrap'), fw=$('#msgFriendWrap'), cw=$('#msgCrewWrap'), rdw=$('#msgReadWrap'), em=$('#msgEmpty');
  if(!rw||!fw||!cw) return;
  const isGone=goneIs;
  const dead=(sub,t)=>({name:'حساب محذوف',avatar:'pilot',sub:sub,time:t,dim:true,tag:'حساب محذوف',tagExp:true});
  const acceptedRows=(MSG.accepted||[]).map(q=>isGone(q.username,q.uid)
    ? msgRow(dead('الحساب ده اتشال',relTime(q._at)),[])
    : msgRow({name:q.name,avatar:q.avatar,sub:un(q.username)+' قبل طلب صداقتك',time:relTime(q._at),
        tag:'بقيتوا صحاب'},[]));
  const resolvedRows=(MSG.resolved||[]).map(q=>isGone(q.username,q.uid)
    ? msgRow(dead('الحساب ده اتشال',relTime(q._at)),[])
    : msgRow({name:q.name,avatar:q.avatar,sub:un(q.username)+' بعتلك طلب صداقة',time:relTime(q._at),dim:true,
        tag:(q.status==='accepted'?'اتقبل':'اترفض')},[]));
  section(rw,'طلبات الصداقة',MSG.reqs.map(q=>isGone(q.username,q.uid)
    ? msgRow(dead('الحساب ده اتشال، الطلب ملغي',relTime(q._at)),[])
    : msgRow(
    {name:q.name,avatar:q.avatar,sub:un(q.username)+' بعتلك طلب صداقة',time:relTime(q._at)},
    [{label:'موافق',fn:()=>respondFriend(q.username,true,q._key)},{label:'بلاش',ghost:true,fn:()=>respondFriend(q.username,false,q._key)}]
  )).concat(acceptedRows).concat(resolvedRows),'');
  section(fw,'صحابك في رحلة',MSG.friend.map(q=>isGone(q.username,q.uid)
    ? msgRow(dead('من '+esc(q.from)+' لـ '+esc(q.to),relTime(q._at)),[])
    : msgRow(
    {name:q.name,avatar:q.avatar,sub:'من '+esc(q.from)+' لـ '+esc(q.to)+' · '+mmss(q.left),time:relTime(q._at)},
    [{label:'انضم ليه',fn:()=>joinFriendRide(q.ride_id,q._key)}]
  )),'');
  section(cw,'شلتك في رحلة',MSG.crew.map(q=>isGone(q.username,q.uid)
    ? msgRow(dead('من '+esc(q.from)+' لـ '+esc(q.to),relTime(q._at)),[])
    : msgRow(
    {name:q.crew_name||'شلتك',avatar:q.avatar,sub:esc(q.name||'')+' من '+esc(q.from)+' لـ '+esc(q.to)+' · '+mmss(q.left),time:relTime(q._at)},
    [{label:'انضم ليه',fn:()=>joinFriendRide(q.ride_id,q._key)}]
  )),'');
  /* read history: stays in place, dimmed, no actions */
  const readItems=MSG.items.filter(it=>it.read&&it.kind!=='resolved'&&it.kind!=='accepted').sort((a,b)=>(b.at||0)-(a.at||0));
  if(rdw) section(rdw,'مقروء',readItems.map(it=>{
    const q=it.data||{}; const exp=itemExpired(it);
    const who=(isGone(q.username,q.uid))?{name:'حساب محذوف',avatar:'pilot',sub:(it.kind==='req')?'الحساب اتشال، والطلب اتقفل':'رحلة من حساب اتشال'}
      :(it.kind==='req')?{name:q.name,avatar:q.avatar,sub:un(q.username)+' بعتلك طلب صداقة'}
      :(it.kind==='crew')?{name:q.crew_name||'شلتك',avatar:q.avatar,sub:esc(q.name||'')+' من '+esc(q.from)+' لـ '+esc(q.to)}
      :{name:q.name,avatar:q.avatar,sub:'من '+esc(q.from)+' لـ '+esc(q.to)};
    return msgRow({name:who.name,avatar:who.avatar,sub:who.sub,time:relTime(it.at),dim:true,
      tag:exp?'انتهت الصلاحية':'مقروء',tagExp:exp});
  }),'');
  const any=MSG.reqs.length+MSG.friend.length+MSG.crew.length+readItems.length+(MSG.accepted||[]).length+(MSG.resolved||[]).length;
  em.style.display=any?'none':'block';
}
/* ---- web push: permission, subscription, notification bar ---- */
const VAPID_PUB='BLiAs-ONV6mJkCgd39gnxIjiWF1eO4nXgs4qV8qBO3jljRvCHHDIVI-F7QQOVhtgkqkY2E4guWC1uh6xj8MXM_s';
const PUSH_FN='https://tlonjsputkfyeybuwlbo.supabase.co/functions/v1/push-send';
let PUSH_FAIL=null;   // {kind:'perm'|'sw'|'sub'|'private', reason:'...'}
let PUSH_SUBS=null;   // server truth: rows this user has in sekka_push_subs (null = not asked yet)
let PUSH_BUSY=false;
function u8(b64){ const pad='='.repeat((4-b64.length%4)%4); const s=(b64+pad).replace(/-/g,'+').replace(/_/g,'/');
  const raw=atob(s); const out=new Uint8Array(raw.length); for(let i=0;i<raw.length;i++) out[i]=raw.charCodeAt(i); return out; }
function pushEnv(){
  const ua=navigator.userAgent||'';
  const isIOS=/iPad|iPhone|iPod/.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  const webview=/(FBAN|FBAV|FB_IAB|Instagram|Line\/|WhatsApp|Snapchat|Pinterest|MicroMessenger|Telegram|musical_ly|TikTok|GSA\/)/i.test(ua)
    ||(isIOS && !/Safari\//.test(ua) && !/CriOS|FxiOS|EdgiOS/.test(ua));
  const standalone=(navigator.standalone===true)||!!(window.matchMedia&&window.matchMedia('(display-mode: standalone)').matches);
  const m=ua.match(/OS (\d+)[_.](\d+)/);
  return {ua,isIOS,webview,standalone,iosVer:m?parseFloat(m[1]+'.'+m[2]):null,
    hasNotif:typeof Notification!=='undefined',
    hasSW:'serviceWorker' in navigator,
    hasPush:typeof PushManager!=='undefined'};
}
/* what the browser can do right now, in the order that decides the message */
function pushState(){
  if(window.__pushSim) return window.__pushSim;          // test hook, used by the QA page
  const e=pushEnv();
  if(!e.hasNotif||!e.hasSW||!e.hasPush) return e.webview?'webview':'old';
  if(e.webview) return 'webview';
  if(e.isIOS&&!e.standalone) return 'ios_home';
  if(e.isIOS&&e.iosVer!==null&&e.iosVer<16.4) return 'ios_old';
  if(PUSH_FAIL&&PUSH_FAIL.kind==='private') return 'private';
  if(PUSH_FAIL&&PUSH_FAIL.kind==='sw') return 'sw_fail';
  if(PUSH_FAIL&&PUSH_FAIL.kind==='sub') return 'sub_fail';
  if(PUSH_FAIL&&PUSH_FAIL.kind==='perm') return 'perm_fail';
  if(Notification.permission==='denied') return 'denied';
  if(PUSH_SUBS===0) return (Notification.permission==='granted')?'no_sub':'ask';
  if(Notification.permission==='granted') return 'granted';
  return 'ask';
}
const PUSH_TEXT={
  webview:'إنت فاتح اللينك جوه تطبيق (واتساب أو انستجرام أو تليجرام). الإشعارات مش بتشتغل جوه التطبيقات دي — اضغط على النقط اللي فوق واختار «افتح في المتصفح»، أو انسخ اللينك وافتحه في Chrome، وعلى الآيفون في Safari.',
  old:'المتصفح ده قديم ومش بيدعم الإشعارات. حدّثه أو افتح سكة من Chrome.',
  ios_home:'على الآيفون الإشعارات بتشتغل بس لما سكة تبقى على الشاشة الرئيسية. زرار المشاركة ⬆️ ← «إضافة للشاشة الرئيسية»، وبعدين فعّلها من هناك.',
  ios_old:'نظام الآيفون عندك أقدم من 16.4، والإشعارات محتاجة 16.4 أو أحدث. حدّث النظام وجرّب تاني.',
  private:'الإشعارات مش بتشتغل في الوضع الخاص (Incognito). افتح سكة في نافذة عادية.',
  denied:'الإشعارات مقفولة من المتصفح، والزرار مش هيسأل تاني. افتح إعدادات الموقع (القفل اللي جنب العنوان) → الإشعارات → اسمح، وبعدين ارجع هنا.',
  ask:'الإشعارات مش مفعّلة، فعّلها عشان يوصلك الانفايت',
  granted:'الإشعارات شغالة على الجهاز ده',
  sw_fail:'المتصفح موافق على الإشعارات بس مش قادر يشغّل خدمتها. اقفل الصفحة وافتحها تاني، ولو كرر جرّب متصفح تاني.',
  sub_fail:'المتصفح موافق بس مش قادر يسجّل الجهاز. اتأكد من النت وجرّب تاني، ولو كرر حدّث الصفحة.',
  perm_fail:'المتصفح مارضيش يوريني طلب الإشعارات. جرّب تاني من نفس الزرار، ولو كرر افتح سكة في تاب جديد.',
  no_sub:'الإشعارات مسموحة في المتصفح بس الجهاز ده مش مسجّل عندنا، فمفيش إشعار بيوصلك. دوس «فعّلها» تاني عشان يتسجّل.'
};
function setPushFail(kind,reason){ PUSH_FAIL={kind:kind,reason:String(reason||'').slice(0,120)}; renderNotifBar(); }
function renderNotifBar(){
  const bar=$('#notifBar'), tx=$('#notifText'), bt=$('#notifBtn'), rs=$('#notifReason');
  if(!bar||!tx||!bt) return;
  const st=pushState();
  if(st==='granted'){ bar.style.display='none'; return; }
  bar.style.display='flex';
  tx.textContent=PUSH_TEXT[st]||PUSH_TEXT.ask;
  bt.style.display=(st==='ask'||st==='no_sub')?'':'none';
  if(rs) rs.textContent=(PUSH_FAIL&&PUSH_FAIL.reason)?('السبب: '+PUSH_FAIL.reason):'';
}
async function pushReg(){
  if(!('serviceWorker' in navigator)) throw new Error('no_service_worker');
  return await navigator.serviceWorker.register('sw.js',{scope:'./'});
}
async function pushSubscribe(reg,epoch){
  let sub=await reg.pushManager.getSubscription();
  if(!sessionActive(epoch)) throw SESSION_CHANGED;
  if(!sub) sub=await reg.pushManager.subscribe({userVisibleOnly:true, applicationServerKey:u8(VAPID_PUB)});
  if(!sessionActive(epoch)){ try{ await sub.unsubscribe(); }catch(e){} throw SESSION_CHANGED; }
  const j=sub.toJSON();
  const res=await rpc('sekka_push_sub',{p_token:AUTH.token,p_endpoint:j.endpoint,p_p256dh:(j.keys||{}).p256dh||'',p_auth:(j.keys||{}).auth||''});
  if(res&&res.error) throw new Error('rpc:'+res.error);
  return sub;
}
async function looksPrivate(){
  try{
    if(!navigator.storage||!navigator.storage.estimate) return false;
    const q=await navigator.storage.estimate();
    return (q.quota||0)>0 && (q.quota||0) < 120*1024*1024;
  }catch(e){ return false; }
}
async function pushStatus(){
  if(!AUTH.token) return null;
  try{
    const r=await rpc('sekka_push_status',{p_token:AUTH.token});
    if(r&&typeof r.subs==='number'){ PUSH_SUBS=r.subs; renderNotifBar(); }
    return PUSH_SUBS;
  }catch(e){ return PUSH_SUBS; }
}
async function enablePush(){
  if(PUSH_BUSY || !AUTH.token) return;
  const epoch=AUTH.epoch;
  const st=pushState();
  if(st!=='ask'&&st!=='no_sub'){ renderNotifBar(); return; }
  PUSH_BUSY=true;
  try{
    await pushReset; if(!sessionActive(epoch)) return;
    const privateMode=await looksPrivate(); if(!sessionActive(epoch)) return;
    if(privateMode){ setPushFail('private','quota'); return; }
    if(st==='ask'){
      let p;
      try{ p=await Notification.requestPermission(); }
      catch(err){ if(!sessionActive(epoch)) return; setPushFail('perm',(err&&err.name)||'request_failed'); return; }
      if(!sessionActive(epoch)) return;
      if(p!=='granted'){ setPushFail('perm','permission:'+p); renderNotifBar(); return; }
    }
    let reg;
    try{ reg=await pushReg(); }
    catch(err){ if(!sessionActive(epoch)) return; setPushFail('sw',(err&&err.name)||'register_failed'); return; }
    if(!sessionActive(epoch)) return;
    try{ await pushSubscribe(reg,epoch); }
    catch(err){
      if(!sessionActive(epoch)) return;
      const pm=String((err&&err.message)||'');
      /* the endpoint already belongs to another account on this device: say so, never fake success */
      if(pm.indexOf('taken')>=0){ setPushFail('sub','الجهاز ده متسجل على حساب تاني'); return; }
      setPushFail('sub',((err&&err.name)||'subscribe_failed')+(err&&err.message?(' · '+err.message.slice(0,70)):'')); return;
    }
    await pushStatus(); if(!sessionActive(epoch)) return;
    if(PUSH_SUBS===0){ setPushFail('sub','stored:0'); return; }
    PUSH_FAIL=null;
    renderNotifBar();
    toast('الإشعارات اتفعّلت 🔔');
  } finally { if(sessionActive(epoch)) PUSH_BUSY=false; }
}
async function pushNotify(kind, rideId){
  try{
    if(!AUTH.token) return;
    await fetch(PUSH_FN,{method:'POST',headers:{'Content-Type':'application/json','apikey':AKEY,'Authorization':'Bearer '+AKEY},
      body:JSON.stringify({token:AUTH.token, kind:kind, ride:rideId||null})});
  }catch(e){}
}
async function joinFriendRide(rideId,key){
  const epoch=AUTH.epoch, snap=msgOptimisticRead(key);
  try{
    const r=await rpc('sekka_ride_join_friend',{p_token:AUTH.token,p_ride:rideId});
    if(r&&r.error){ msgRestore(snap); toast(r.error==='not_joinable'?'الرحلة دي مش متاحة':(r.error==='no_ride'?'الرحلة خلصت':'مش عارف')); await loadInbox(false); return; }
    if(r&&r.ride) rideApply(r.ride);
    broadcastRide();
    toast('دخلت الرحلة ✈️');
    await loadInbox(false);
    if(sessionActive(epoch)) goScreen('scHome');
  }catch(e){ if(e===SESSION_CHANGED) return; msgRestore(snap); toast('النت مش راضي يوصل — الرحلة زي ما هي'); }
}
let searchTimer=null;
function onSearchInput(){
  if(!AUTH.token) return; const epoch=AUTH.epoch;
  const q=($('#fSearch').value||'').trim();
  clearTimeout(searchTimer);
  SOC.q=q;
  if(q.length<2){ SOC.search=[]; SOC.searching=false; renderFriends(); return; }
  SOC.searching=true; renderFriends();
  searchTimer=setTimeout(async()=>{
    let list=[];
    try{ const r=await rpc('sekka_friend_search',{p_token:AUTH.token,p_q:q}); list=r.users||[]; }catch(e){ list=[]; }
    if(!sessionActive(epoch)) return;
    SOC.searching=false;
    if((SOC.q||'')!==q) return;            /* a newer keystroke already owns the box */
    SOC.search=list; renderFriends();
  },320);
}
async function quickAdd(p){
  try{ const r=await rpc('sekka_friend_request',{p_token:AUTH.token,p_username:p.username});
    if(r.error){ toast({already_sent:'الطلب اتبعت قبل كده',already_friends:'إنتوا صحاب خلاص',self:'ده إنت',incoming:'عندك طلب منه — رد عليه من الرسائل'}[r.error]||'مش عارف'); return; }
    toast('الطلب اتبعت — مستني موافقته');
    pushNotify('friend_request');
    SOC.search=[]; SOC.q=''; $('#fSearch').value='';
    await loadFriends(true);
  }catch(e){ if(e!==SESSION_CHANGED) toast('النت مش راضي يوصل'); }
}
function msgSnap(){ return {items:MSG.items.slice(), unseen:MSG.unseen}; }
function msgRestore(snap){ MSG.items=snap.items; MSG.unseen=snap.unseen; renderMessages(); paintMsgBadge(); }
function msgOptimisticRead(key){
  const snap=msgSnap();
  if(key){ msgMarkRead(key); }
  MSG.unseen=Math.max(0,(MSG.unseen||0)-1);
  renderMessages(); paintMsgBadge();
  return snap;
}
async function respondFriend(username,accept,key){
  const snap=msgOptimisticRead(key);
  try{ const r=await rpc('sekka_friend_respond',{p_token:AUTH.token,p_username:username,p_accept:accept});
    if(r&&r.error){ msgRestore(snap); toast('السيرفر رفض الطلب — جرب تاني'); return; }
    toast(accept?'بقيتوا صحاب 🎉':'اتشال'); await loadFriends(true); await loadInbox(true,true);
  }catch(e){ if(e===SESSION_CHANGED) return; msgRestore(snap); toast('النت مش راضي يوصل — الطلب زي ما هو'); }
}
async function removeFriend(username,name){
  const label=String(name||username||'').trim();
  const ok=await askConfirm('شيل من الصحاب','هتشيل «'+label+'» من صحابك؟','تمام','بلاش');
  if(!ok) return;
  try{ await rpc('sekka_friend_remove',{p_token:AUTH.token,p_username:username}); await loadFriends(true); }
  catch(e){ toast('مش عارف أشيله دلوقتي، جرّب تاني'); }
}
function renderAvatarGrid(){
  const g=$('#avGrid'); if(!g) return; g.innerHTML='';
  const cur=(AUTH.user&&AUTH.user.avatar)||'pilot';
  AVATARS.forEach(a=>{
    const b=document.createElement('button'); b.className='avopt'+(a[0]===cur?' on':'');
    b.appendChild(avatarCanvas(a[0],38));
    const s=document.createElement('span'); s.textContent=a[1]; b.appendChild(s);
    b.onclick=()=>setAvatar(a[0]);
    g.appendChild(b);
  });
}
async function setAvatar(id){
  try{ const r=await rpc('sekka_avatar_set',{p_token:AUTH.token,p_avatar:id});
    if(r.user){ applyUser(r.user); renderAvatarGrid(); toast('الشخصية اتغيرت'); }
  }catch(e){ if(e!==SESSION_CHANGED) toast('النت مش راضي يوصل'); }
}
function setNav(id){
  document.querySelectorAll('#navStrip .nv').forEach(b=>b.classList.toggle('on',b.dataset.go===id));
}
function goScreen(id){
  if(!AUTH.token){ showScreen('scAuth'); return; }
  showScreen(id); setNav(id);
  if(id==='scFriends') loadFriends();
  if(id==='scMessages'){ loadInbox(true,true); renderNotifBar(); }
  if(id==='scCrew'){ loadFriends().then(loadCrew); }
  if(id==='scProfile'){ applyUser(AUTH.user); renderAvatarGrid(); }
  if(id==='scAdmin'){ if(!isAdmin()){ showScreen('scProfile'); return; } loadAdmin(); }
  if(id==='scAdminRide'){ if(!isAdmin()){ showScreen('scProfile'); return; } }
  if(id==='scHome') drawHero();
}

/* ---- crews ---- */
const CREW={crew:null,list:[]};
/* ---- crew rides: server-backed, survive refresh, visible to the whole crew ---- */
const RIDE={id:null,members:[],count:0,joined:false,from:'',to:'',mins:0,startedAt:0,by:''};
function rideApply(r){
  if(!r){ RIDE.id=null; RIDE.members=[]; RIDE.count=0; RIDE.joined=false; RIDE.from=''; RIDE.to=''; RIDE.mins=0; RIDE.startedAt=0; RIDE.by=''; RIDE.joinable=true; }
  else {
    RIDE.id=r.id; RIDE.members=r.members||[]; RIDE.count=(r.count!=null?r.count:RIDE.members.length);
    RIDE.joined=!!r.joined; RIDE.mine=!!r.mine; RIDE.from=r.from||''; RIDE.to=r.to||''; RIDE.mins=r.mins||0; RIDE.by=r.by||'';
    RIDE.startedAt=r.started_at?new Date(r.started_at).getTime():0;
    RIDE.breakStop=r.break_stop||''; RIDE.breakUntil=r.break_until?new Date(r.break_until).getTime():0;
    RIDE.breakSecs=r.break_secs||0; RIDE.rests=r.rests||[];
    RIDE.joinable=(r.joinable!==false);
  }
  adoptRideRoute();
  syncJoinableUI();
  renderRideBanner(); buildCrew(); rideChannel();
}
/* the joinable switch is only read when a ride starts, so while a ride is live it shows the
   server's own value and is not editable - a toggle that promises nothing is worse than none */
function syncJoinableUI(){
  const c=$('#joinableChk'); if(!c) return;
  c.checked=!!RIDE.joinable;
  c.disabled=!!(RIDE&&RIDE.id);
  updateFriendsHint();
}
function renderCrewRides(){
  const w=$('#crewRides'); if(!w) return;
  const list=(RIDE.crewList||[]);
  w.innerHTML='';
  /* The list includes the current ride when it belongs to this crew. */
  if(!list.length){ const d=document.createElement('div'); d.className='empty';
    d.textContent=(RIDE.id&&RIDE.joined)?'مفيش حد تاني من الشلة في رحلة دلوقتي.':'مفيش حد من الشلة في رحلة دلوقتي.';
    w.appendChild(d); return; }
  list.forEach(r=>{
    const row=document.createElement('div'); row.className='prow';
    const t=document.createElement('div');
    const who=r.by_name||r.by||'';
    const cnt=(r.count!=null?r.count:1);
    t.innerHTML='<div class="mname">'+esc(who)+' في رحلة</div><div class="msub">'+esc(r.from||'')+' → '+esc(r.to||'')+' · <span dir="ltr" class="num">'+ar(cnt)+'</span> راكب · <span dir="ltr" class="num">'+ar(r.mins||0)+'</span> دقيقة</div>';
    row.appendChild(t);
    /* every open ride in the crew is listed now, so each row says what you can do with it
       instead of hiding the ones you cannot join */
    const badge=document.createElement('span'); badge.className='crewbadge';
    if(r.mine){ badge.textContent='إنت في الرحلة'; row.appendChild(badge); }
    else if(r.landed){ badge.className='crewbadge'; badge.textContent='نزلت من الرحلة دي'; row.appendChild(badge); }
    else if(r.joinable===false){ badge.className='crewbadge'; badge.textContent=(cnt>=10?'مليانة':'مقفولة للانضمام'); row.appendChild(badge); }
    else { const b=document.createElement('button'); b.className='btn small'; b.textContent='انضم ليه'; b.onclick=()=>joinRideById(r.id); row.appendChild(b); }
    w.appendChild(row);
  });
}
async function joinRideById(id){
  try{
    const r=await rpc('sekka_ride_join',{p_token:AUTH.token,p_ride:id});
    if(r&&r.error){ toast(r.error==='not_joinable'?'الرحلة دي مش متاحة للشلة':(r.error==='no_ride'?'الرحلة خلصت':'مش عارف')); await rideRefresh(); return; }
    if(r&&r.ride) rideApply(r.ride);
    broadcastRide(); await rideRefresh(); toast('دخلت الرحلة ✈️');
  }catch(e){ if(e!==SESSION_CHANGED) toast('النت مش راضي يوصل'); }
}
function renderRideBanner(){
  const inRide = !!(RIDE.id && RIDE.joined);
  const on = !!(RIDE.id && !RIDE.joined); const gb=document.getElementById('goBtn'); if(gb) gb.textContent = inRide ? 'افتح الرحلة' : 'اركب الطيارة ✈️';
  /* a rider who is already in a ride gets a button that opens it, not one that offers to board */
  { const gb=document.getElementById('goBtn'); if(gb) gb.textContent = inRide ? 'افتح الرحلة' : 'اركب الطيارة ✈️'; }
  [['#rideJoined','#rjLine','#rjAv'],['#rideJoined2','#rjLine2','#rjAv2']].forEach(([barSel,lineSel,avSel])=>{
    const bar=document.querySelector(barSel); if(!bar) return;
    bar.classList.toggle('on',inRide);
    if(!inRide) return;
    const left=Math.max(0,RIDE.mins*60-Math.floor((Date.now()-RIDE.startedAt)/1000));
    const t=document.querySelector(lineSel);
    if(t){
      const brk=RIDE.breakUntil&&RIDE.breakUntil>Date.now();
      const bs=Math.max(0,Math.floor((RIDE.breakUntil-Date.now())/1000));
      if(brk){
        t.textContent = 'راحة في '+(RIDE.breakStop||'المحطة')+' لحد '+new Date(RIDE.breakUntil).toLocaleTimeString(LOC,{hour:'2-digit',minute:'2-digit'})+' · فاضل '+Math.floor(bs/60)+':'+String(bs%60).padStart(2,'0');
      } else {
        /* keep each piece on one line and break only between pieces, so the
           route, the rider count and the countdown never split mid-phrase */
        t.textContent='';
        const p1=document.createElement('span'); p1.className='keep'; p1.textContent=RIDE.from+' → '+RIDE.to;
        const p2=document.createElement('span'); p2.className='keep';
        const ns=document.createElement('span'); ns.setAttribute('dir','ltr'); ns.className='num'; ns.textContent=ar(RIDE.count);
        p2.appendChild(ns); p2.appendChild(document.createTextNode(' راكب'));
        const p3=document.createElement('span'); p3.className='keep'; p3.textContent='فاضل '+fmt(left);
        [p1,document.createTextNode(' · '),p2,document.createTextNode(' · '),p3].forEach(n=>t.appendChild(n));
      }
    }
    const box=document.querySelector(avSel);
    if(box){ box.innerHTML=''; const n=document.createElement('span'); n.className='rbcount'; n.textContent=ar(RIDE.count)+' راكب'; box.appendChild(n); }
  });
  ['#rideBanner','#rideBanner2'].forEach(sel=>{
    const b=$(sel); if(!b) return;
    b.classList.toggle('on',on);
    if(!on) return;
    const line=(sel==='#rideBanner'?'#rbLine':'#rbLine2'), av=(sel==='#rideBanner'?'#rbAv':'#rbAv2');
    const lb=$(line);
    const brk2=RIDE.breakUntil&&RIDE.breakUntil>Date.now();
    if(lb) lb.textContent = brk2
      ? 'راحة في '+(RIDE.breakStop||'المحطة')+' لحد '+new Date(RIDE.breakUntil).toLocaleTimeString(LOC,{hour:'2-digit',minute:'2-digit'})+' · '+ar(RIDE.count)+' راكب'
      : RIDE.from+' → '+RIDE.to+' · '+ar(RIDE.count)+' راكب'+(RIDE.by?' · بدأها '+RIDE.by:'');
    const box=$(av);
    if(box){ box.innerHTML='';
      RIDE.members.slice(0,6).forEach(m=>{ const cv=document.createElement('canvas'); cv.width=20;cv.height=20;
        drawAvatar(cv,m.avatar,20); cv.title=m.name||m.username; box.appendChild(cv); });
    }
  });
}
let SBCH=null, SB=null, SBLOAD=false, SBWAIT=[];
function ensureSupabase(cb){
  if(window.supabase){ try{cb()}catch(e){} return; }
  SBWAIT.push(cb);
  if(SBLOAD) return;
  SBLOAD=true;
  const s=document.createElement('script');
  s.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js';
  s.async=true;
  s.onload=function(){ const w=SBWAIT.slice(); SBWAIT=[]; w.forEach(f=>{try{f()}catch(e){}}); };
  s.onerror=function(){ SBWAIT=[]; };
  document.head.appendChild(s);
}
function rideChannel(){
  if(SBCH||!CREW.crew||!AUTH.token) return SBCH;
  if(!window.supabase){ ensureSupabase(function(){ rideChannel(); }); return null; }
  try{
    if(!SB) SB=window.supabase.createClient('https://tlonjsputkfyeybuwlbo.supabase.co',AKEY);
    if(!SB) return null;
    const epoch=AUTH.epoch;
    SBCH=SB.channel('sekka-ride-'+CREW.crew.id,{config:{broadcast:{self:false}}})
      .on('broadcast',{event:'ride'},()=>{ if(sessionActive(epoch)) rideRefresh(); })
      .subscribe();
  }catch(e){}
  return SBCH;
}
function broadcastRide(){ try{ const c=rideChannel(); if(c) c.send({type:'broadcast',event:'ride',payload:{t:Date.now()}}); }catch(e){} }

async function rideRefresh(){
  const token=AUTH.token; if(!token) return;
  try{
    const r=await rpc('sekka_ride_me',{p_token:token}); if(token!==AUTH.token || !r || r.error) return;
    if(r.auto && r.auto.id) noteAutoEnded(r.auto);
    if(S.landing) return;                                     /* a landing is in flight: do not revive the ride */
    if(S.landedId && r.ride && r.ride.id===S.landedId){       /* the server still has the ride I landed open: close it, do not re-attach */
      try{ await rpc('sekka_ride_end',{p_token:AUTH.token}); }catch(e){}
      return;
    }
    if(!r.ride && !RIDE.id && window.__rideRestored && S.started && !$('#scLanded').classList.contains('on')){   /* the server has no ride: the local copy is a ghost. The landing summary is the exception: right after a landing the server has already closed the ride, so this guard yanked the rider off the summary about a second after it painted. Keep the summary up until the rider taps the buttons on it. */
      clearRide(); resetFlight(); showScreen('scHome'); setNav('scHome'); return;
    }
    if(!r.ride && RIDE.id && RIDE.joined){                    /* the ride ended without me: close the flight here too */
      const _el=serverElapsed();
      RIDE.id=null; RIDE.joined=false;
      if(_el!=null){ S.elapsed=_el; S.p=Math.min(1,_el/(S.mins*60)); }
      land(_el!=null && _el>=S.mins*60-1);
      return;
    }
    rideApply(r.ride);
    RIDE.crewList=Array.isArray(r.crew_rides)?r.crew_rides:[];
    const flying=(Array.isArray(r.crew_flying)?r.crew_flying:[]).slice().sort();
    const rosterChanged=JSON.stringify(RIDE.crewFlying||[])!==JSON.stringify(flying);
    RIDE.crewFlying=flying;
    if(rosterChanged && $('#scCrew').classList.contains('on')) renderCrewMembers();
    renderCrewRides();
    if(RIDE.id && RIDE.joined && RIDE.startedAt && !$('#scFlight').classList.contains('on') && $('#scHome').classList.contains('on')){
      startFlight(true); syncToRide();
    }
    if(RIDE.id && RIDE.joined && RIDE.startedAt && $('#scFlight').classList.contains('on')){
      syncToRide();
    }
  }catch(e){}
}
async function rideStartServer(){
  if(!AUTH.token) return; const epoch=AUTH.epoch;
  if(!CREW.crew){ try{ await loadCrew(); }catch(e){} }
  if(!sessionActive(epoch)) return;
  // a ride does not need a crew: riding alone is fine, and no crew is created for you
  try{
    const jn=document.getElementById('joinableChk'); const jv=jn?!!jn.checked:true; updateFriendsHint();
    const r=await rpc('sekka_ride_start',{p_token:AUTH.token,p_from:cln(S.route.from),p_to:cln(S.route.to),p_mins:cmins(S.mins),p_joinable:jv});
    if(r&&r.error){ toast(r.error==='no_session'?'الجلسة خلصت، سجّل دخول تاني':'مش عارف أبدأ الرحلة'); return; }
    if(r&&r.ride) rideApply(r.ride);
    broadcastRide(); await rideRefresh();
    if(!sessionActive(epoch)) return;
    // tell the friends (and the crew) about the new ride; the server picks who gets it
    if(RIDE.id && RIDE.joined && jv){
      pushNotify('ride_start', RIDE.id);
      if(CREW.crew && CREW.crew.id) pushNotify('crew_ride', RIDE.id);
    }
    // if another member's start won the race, the ride exists but we are not on it yet: join it
    if(RIDE.id && !RIDE.joined){ await rideJoinServer(); }
  }catch(e){ if(e!==SESSION_CHANGED) toast('النت مش راضي يوصل'); }
}
async function rideJoinServer(){
  if(!AUTH.token||!RIDE.id) return; const epoch=AUTH.epoch;
  try{
    const r=await rpc('sekka_ride_join',{p_token:AUTH.token,p_ride:RIDE.id});
    if(r.error){ toast(r.error==='full'?'الرحلة كملت 10 ركاب':'مش عارف أنضم للرحلة'); return; }
    rideApply(r.ride); broadcastRide(); await rideRefresh();
    if(sessionActive(epoch)){ startFlight(true); syncToRide(); toast('انضميت للرحلة ✈️'); }
  }catch(e){ toast('مش عارف أنضم للرحلة دلوقتي، جرّب تاني'); }
}
async function rideLeaveServer(){
  if(!AUTH.token) return;
  try{ await rpc('sekka_ride_leave',{p_token:AUTH.token}); }catch(e){ if(e===SESSION_CHANGED) return; toast('مش عارف أخرج من الرحلة على السيرفر — جرّب تاني'); }
  rideApply(null); broadcastRide();
  toast('خرجت من الرحلة');
}
async function rideEndServer(){
  if(!AUTH.token) return;
  try{ await rpc('sekka_ride_end',{p_token:AUTH.token}); }catch(e){ if(e===SESSION_CHANGED) return; toast('الرحلة لسه مسجّلة على السيرفر — اضغط هبوط تاني'); }
  rideApply(null); broadcastRide();
}
function breakLine(){
  if(!(S.onBreak && S.breakUntil>Date.now())) return '';
  const l=Math.max(0,Math.floor((S.breakUntil-Date.now())/1000));
  return 'راحة في '+(S.breakStop||'المحطة')+' لحد '+new Date(S.breakUntil).toLocaleTimeString(LOC,{hour:'2-digit',minute:'2-digit'})+' — فاضل '+Math.floor(l/60)+':'+String(l%60).padStart(2,'0');
}
/* the ride is the truth: while you are in one, the selected route, the route cards, the banner and the
   flight screen all describe that ride's from/to and its minutes. A locally picked route can only choose
   what you are about to start, never what you are already flying. */
function adoptRideRoute(){
  if(!RIDE.id || !RIDE.joined) return;
  const m=(typeof ROUTES!=='undefined')?ROUTES.filter(r=>r.from===RIDE.from&&r.to===RIDE.to)[0]:null;
  let changed=false;
  if(m && S.route!==m){ S.route=m; S.mins=routeMins(m); changed=true; }
  if(RIDE.mins && S.mins!==RIDE.mins){ S.mins=RIDE.mins; changed=true; }
  if(changed){
    try{ buildRoutes(); buildLens(); paintStamp(); }catch(e){}
    /* the flight screen paints its own copy of the route: repaint it too, or the header keeps the
       route you picked before you joined and disagrees with the banner */
    try{
      const hr=document.getElementById('hudRoute'); if(hr) hr.textContent=S.route.from+' → '+S.route.to;
      const sn=document.getElementById('sessName'); if(sn) sn.textContent='رحلة '+ar(S.mins)+' دقيقة';
      buildPath();
    }catch(e){}
  }
}
function syncToRide(){
  if(!RIDE.id||!RIDE.startedAt) return;
  adoptRideRoute();
  const _se=serverElapsed();
  const el=(_se!=null?_se:(Date.now()-RIDE.startedAt)/1000);
  S.elapsed=Math.max(0,Math.min(S.mins*60,el)); S.p=S.elapsed/(S.mins*60);
  S.started=true;
  if(S.p>=1 && !S.landing){ S.running=false; land(true); return; }   /* the server clock says the flight is over: land, do not freeze */
  S.running=S.p<1;
  const onBr=!!((RIDE.breakUntil && RIDE.breakUntil>Date.now()) || (S.onBreak && S.breakUntil>Date.now()));
  if(onBr){ S.onBreak=true; S.breakStop=RIDE.breakStop||S.breakStop||''; S.breakUntil=RIDE.breakUntil; S.running=false; S.clockBase=S.elapsed; S.resumedAt=0; saveRide(); }
  else if(S.onBreak && !(S.breakUntil>Date.now())){ S.onBreak=false; }
  $('#startBtn').disabled=(onBr?false:S.running); $('#pauseBtn').disabled=(onBr?true:!S.running);
  /* the ride is already running: the button must say what it does, never offer to start it again */
  $('#startBtn').textContent = onBr ? 'كمّل المذاكرة ▶' : (S.running ? 'الرحلة شغالة' : 'ابدأ المذاكرة ▶');
  $('#bubble').textContent=breakLine()||(((RIDE&&RIDE.crew_id&&CREW.crew&&((CREW.crew.members||[]).length>1)))?'إنت مع الشلة في نفس الرحلة — الطيارة ماشية بوقت الرحلة.':'الطيارة ماشية بوقت الرحلة.');
}

async function loadCrew(){
  if(!AUTH.token) return;
  try{
    const r=await rpc('sekka_crew_me',{p_token:AUTH.token});
    CREW.crew=r.crew||null;
    if(!CREW.crew){
      const l=await rpc('sekka_crew_list',{p_token:AUTH.token,p_q:''});
      CREW.list=l.crews||[];
    }
    renderCrew();
  }catch(e){
    if(e===SESSION_CHANGED) return;
    const w=$('#crewListWrap');
    if(w&&!w.children.length){ w.innerHTML=''; const n=document.createElement('div'); n.className='empty';
      n.textContent='مش قادر أوصل بالسيرفر — اتأكد من النت وجرب تاني.'; w.appendChild(n); }
  }
  await rideRefresh();
}
let CREWREQ={pending:[],mine:[]};
async function loadCrewRequests(){
  if(!AUTH.token) return;
  try{ const r=await rpc('sekka_crew_requests_list',{p_token:AUTH.token});
    if(r&&!r.error){ CREWREQ={pending:r.pending||[],mine:r.mine||[]}; renderCrewRequests(); }
  }catch(e){}
}
function renderCrewRequests(){
  /* my own open requests: the server already tells us which crews are waiting on my request and since when,
     so a rider who asked to join a private crew sees that it is waiting - after a reload or on another device too */
  const mw=$('#crewMineReq');
  if(mw){
    mw.innerHTML='';
    const mine=CREWREQ.mine||[];
    if(mine.length){
      const mh=document.createElement('div'); mh.className='sechead'; mh.textContent='طلبك مستني موافقة';
      mw.appendChild(mh);
      const ml=document.createElement('div'); ml.className='list';
      mine.forEach(q=>{
        const row=document.createElement('div'); row.className='prow';
        const ic=document.createElement('div'); ic.className='pdot'; ic.textContent='⏳'; ic.style.width='34px'; ic.style.height='34px';
        const meta=document.createElement('div'); meta.className='pmeta';
        const bb=document.createElement('b'); bb.textContent=(q.crew_name||'—');
        const sp=document.createElement('span'); sp.textContent='مستني موافقة الشلة'+(q.at?' · '+relTime(Date.parse(q.at)):'');
        meta.appendChild(bb); meta.appendChild(sp);
        row.appendChild(ic); row.appendChild(meta); ml.appendChild(row);
      });
      mw.appendChild(ml);
    }
  }
  const w=$('#crewReqWrap'); if(!w) return;
  w.innerHTML='';
  const p=CREWREQ.pending||[];
  if(!p.length) return;
  const h=document.createElement('div'); h.className='sechead'; h.textContent='طلبات انضمام ('+ar(p.length)+')'; w.appendChild(h);
  const list=document.createElement('div'); list.className='list';
  p.forEach(q=>{
    const row=prow(Object.assign({},q,{trips:0}),[]);
    const act=row.querySelector('.pact');
    const ok=document.createElement('button'); ok.className='btn small'; ok.textContent='اقبل';
    ok.onclick=()=>respondCrewRequest(q.username,true);
    const no=document.createElement('button'); no.className='btn small ghost'; no.textContent='بلاش';
    no.onclick=()=>respondCrewRequest(q.username,false);
    act.appendChild(ok); act.appendChild(no);
    list.appendChild(row);
  });
  w.appendChild(list);
}
async function respondCrewRequest(username,accept){
  try{
    const r=await rpc('sekka_crew_request_respond',{p_token:AUTH.token,p_username:username,p_accept:accept});
    if(r&&r.error){ toast({no_request:'الطلب مش موجود',crew_full:'الشلة كملت 10',no_crew:'إنت مش في شلة'}[r.error]||'مش عارف'); return; }
    toast(accept?(r&&r.joined?'دخل الشلة 🎈':'اتقبل'):'اتشال');
    await loadCrew(); await loadCrewRequests();
  }catch(e){ if(e!==SESSION_CHANGED) toast('النت مش راضي يوصل'); }
}
function crewMinutesUnit(n){return Number(n)===0?'دقايق':pl(n,'دقيقة','دقيقتين','دقايق');}
function renderCrewMembers(){
  const w=$('#crewMembers'), crew=CREW.crew;
  if(!w||!crew) return;
  const flying=new Set(RIDE.crewFlying||[]);
  w.replaceChildren(...crew.members.map(m=>{
    const row=prow(m,[]);
    const minutes=typeof m.ride_mins==='number'?m.ride_mins:0;
    const sub=row.querySelector('.pmeta > span');
    if(sub) sub.append(' · ', ar(minutes)+' '+crewMinutesUnit(minutes));
    if(flying.has(m.username)){
      const status=document.createElement('span'); status.className='crew-flight-status'; status.textContent='في الجو دلوقتي';
      row.querySelector('.pmeta > b').append(' ',status);
    }
    const role=document.createElement('span'); role.className='crewbadge';
    role.textContent=m.username===crew.owner?'مالك':'عضو'; row.querySelector('.pact').append(role);
    return row;
  }));
}
function renderCrew(){
  const mine=$('#crewMine'), none=$('#crewNone');
  if(!mine||!none) return;
  const c=CREW.crew;
  mine.style.display=c?'block':'none'; mine.hidden=!c;
  none.style.display=c?'none':'block'; none.hidden=!!c;
  if(c){
    $('#crewName').textContent=c.name;
    const b=$('#crewBadge'); b.textContent=c.private?'خاصة':'عامة'; b.classList.toggle('priv',!!c.private);
    /* if he is already in a ride, the crew button must not invite him to board: it re-attaches to
       the ride he is on, so say that */
    const rb=$('#crewRideBtn');
    if(rb) rb.textContent = (RIDE && RIDE.id && RIDE.joined) ? 'ارجع لرحلتك ✈️' : 'اركبوا الطيارة ✈️';
    /* the crew totals are summed from the same member rows printed right below, so the tile can never
       say «0 رحلة» under a row that says «1 رحلة»: a member who just landed is credited on both at once */
    const _ctrips=(c.members||[]).reduce((s,m)=>s+(m.trips||0),0);
    const _cmins=(c.members||[]).reduce((s,m)=>s+(m.ride_mins||0),0);
    $('#crewTrips').textContent=String(_ctrips);
    { const ct=$('#crewTripsT'); if(ct) ct.textContent=pl(_ctrips,'رحلة مكتملة','رحلتين مكتملتين','رحلات مكتملة')+' في الشلة'; }
    $('#crewMins').textContent=String(_cmins);
    const minsLabel=$('#crewMinsT'); if(minsLabel) minsLabel.textContent=crewMinutesUnit(_cmins)+' في الجو';
    $('#crewCount').textContent='('+c.members.length+' من 10)';
    renderCrewMembers();
    loadCrewRequests();
    const aw=$('#crewAddWrap'); aw.innerHTML='';
    const inCrew=new Set(c.members.map(m=>m.username));
    const addable=SOC.friends.filter(f=>!inCrew.has(f.username));
    if(!addable.length){ const e=document.createElement('div'); e.className='empty'; e.textContent='كل صحابك معاك في الشلة، أو لسه مضفتش صحاب.'; aw.appendChild(e); }
    addable.forEach(f=>aw.appendChild(prow(f,[{label:'ضيفه',mini:true,fn:()=>addToCrew(f.username)}])));
    return;
  }
  loadCrewRequests();
  const lw=$('#crewListWrap'); lw.innerHTML='';
  if(!CREW.list.length){ const e=document.createElement('div'); e.className='empty'; e.textContent='مفيش شلل عامة لسه. اعمل واحدة وابعت لصحابك.'; lw.appendChild(e); return; }
  CREW.list.forEach(cr=>{
    const row=document.createElement('div'); row.className='prow';
    const ic=document.createElement('div'); ic.className='pdot'; ic.textContent='🎈'; ic.style.width='34px'; ic.style.height='34px'; row.appendChild(ic);
    const m=document.createElement('div'); m.className='pmeta';
    m.innerHTML='<b>'+esc(cr.name)+'</b><span>'+ar(cr.members)+' '+pl(cr.members,'عضو','عضوين','أعضاء')+' · '+ar(cr.trips)+' '+pl(cr.trips,'رحلة مكتملة','رحلتين مكتملتين','رحلات مكتملة')+'</span>';
    row.appendChild(m);
    const act=document.createElement('div'); act.className='pact';
    const b=document.createElement('button'); b.className='btn small'; b.textContent='انضم';
    b.onclick=()=>joinCrew(cr.id,null); act.appendChild(b);
    row.appendChild(act);
    lw.appendChild(row);
  });
}
async function createCrew(){
  const nm=($('#crewNewName').value||'').trim();
  if(!nm){ toast('اكتب اسم الشلة'); return; }
  if(nm.length<2){ toast('اسم الشلة حرفين على الأقل'); return; }
  try{
    const r=await rpc('sekka_crew_create',{p_token:AUTH.token,p_name:cln(nm),p_private:$('#crewPrivate').checked});
    if(r.error){ toast({in_crew:'إنت في شلة خلاص',name_taken:'الاسم محجوز، جرّب اسم تاني',bad_name:'الاسم قصير'}[r.error]||'مش عارف'); return; }
    CREW.crew=r.crew; $('#crewNewName').value=''; renderCrew(); toast('الشلة اتعملت 🎈');
  }catch(e){ if(e!==SESSION_CHANGED) toast('النت مش راضي يوصل'); }
}
async function joinCrew(id,name){
  try{
    const r=await rpc('sekka_crew_join',{p_token:AUTH.token,p_crew_id:id,p_name:cln(name)||null});
    if(r&&r.requested){ CREW.crew=null; renderCrew(); toast('بعتنا طلب انضمام لـ«'+((r.crew&&r.crew.name)||'الشلة')+'» — مستني موافقة الشلة'); await loadCrew(); try{ await loadCrewRequests(); }catch(e){} return; }
    if(r.error){ toast({in_crew:'إنت في شلة خلاص',private:'الشلة دي خاصة، محتاج اسمها',no_crew:'مفيش شلة بالاسم ده',crew_full:'الشلة كملت 10'}[r.error]||'مش عارف'); return; }
    CREW.crew=r.crew; renderCrew(); toast('دخلت الشلة 🎈');
    await rideRefresh();
  }catch(e){ if(e!==SESSION_CHANGED) toast('النت مش راضي يوصل'); }
}
async function leaveCrew(){
  try{ try{ await rpc('sekka_ride_soloize',{p_token:AUTH.token}); }catch(e){if(e===SESSION_CHANGED) return;}
       const r=await rpc('sekka_crew_leave',{p_token:AUTH.token}); CREW.crew=r.crew||null; await loadCrew();
       if(RIDE.id && RIDE.joined && RIDE.startedAt && !$('#scFlight').classList.contains('on')){ startFlight(true); syncToRide(); }
       toast('سيبت الشلة'); }catch(e){}
}
async function addToCrew(username){
  try{
    const r=await rpc('sekka_crew_add_friend',{p_token:AUTH.token,p_username:username});
    if(r.error){ toast({they_have_crew:'عنده شلة خلاص',crew_full:'الشلة كملت 10',not_friends:'ده مش من صحابك'}[r.error]||'مش عارف'); return; }
    CREW.crew=r.crew; renderCrew(); toast('اتضاف للشلة');
  }catch(e){ if(e!==SESSION_CHANGED) toast('النت مش راضي يوصل'); }
}

/* ---- pixel confirm dialog ---- */
function askConfirm(title,msg,okLabel,noLabel){
  return new Promise(function(res){
    const w=$('#cfWrap');
    if(!w){ res(window.confirm((title||'')+'\n'+(msg||''))); return; }
    $('#cfTitle').textContent=title||'متأكد؟';
    $('#cfMsg').textContent=msg||'';
    $('#cfOk').textContent=okLabel||'تمام';
    $('#cfNo').textContent=noLabel||'بلاش';
    w.classList.add('on');
    function done(v){
      w.classList.remove('on');
      $('#cfOk').onclick=null; $('#cfNo').onclick=null; w.onclick=null;
      document.removeEventListener('keydown',onKey); cancelConfirm=null;
      res(v);
    }
    function onKey(e){ if(e.key==='Escape'){ e.preventDefault(); done(false); } }
    $('#cfOk').onclick=function(){ done(true); };
    $('#cfNo').onclick=function(){ done(false); };
    w.onclick=function(e){ if(e.target===w) done(false); };
    document.addEventListener('keydown',onKey);
    cancelConfirm=done;
    setTimeout(function(){ const b=$('#cfNo'); if(cancelConfirm===done&&b&&b.focus) b.focus(); },40);
  });
}

/* ---- admin dashboard: everything here is gated on the server, not just hidden ---- */
const ADM={tab:'users',users:[],crews:[],rides:[],tot:{},q:'',detail:null};
function isAdmin(){ return !!(AUTH.user&&AUTH.user.admin); }
function admNum(sel,v){ const e=$(sel); if(e) e.textContent=String(v==null?0:v); }
function fmtWhen(iso){
  if(!iso) return '';
  const d=new Date(iso); if(isNaN(d.getTime())) return '';
  try{ return d.toLocaleString(LOC,{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}); }
  catch(e){ return d.toISOString().slice(0,16).replace('T',' '); }
}
async function loadAdmin(){
  if(!AUTH.token) return;
  const w=$('#admUsersList');
  if(w&&!ADM.users.length) w.innerHTML='<div class="empty">بنجيب البيانات…</div>';
  try{
    const u=await rpc('sekka_admin_users',{p_token:AUTH.token});
    if(u.error){ admFail(u.error); return; }
    const c=await rpc('sekka_admin_crews',{p_token:AUTH.token});
    if(c.error){ admFail(c.error); return; }
    const rd=await rpc('sekka_admin_rides',{p_token:AUTH.token});
    ADM.users=u.users||[]; ADM.tot=u.totals||{}; ADM.crews=c.crews||[]; ADM.rides=(rd&&!rd.error&&rd.rides)||[];
    renderAdmin();
  }catch(e){ if(e!==SESSION_CHANGED) toast('النت مش راضي يوصل'); }
}
function admFail(err){
  if(err==='no_session'){ toast('الجلسة خلصت، سجّل دخول تاني'); return; }
  toast('مش مسموح — الحساب ده مش أدمن');
  showScreen('scProfile');
}
function renderAdmin(){
  admNum('#admUsersN',ADM.tot.users); admNum('#admCrewsN',ADM.tot.crews);
  { const ut=$('#admUsersT'); if(ut) ut.textContent=pl(ADM.tot.users,'مستخدم','مستخدمين','مستخدمين');
    const ct=$('#admCrewsT'); if(ct) ct.textContent=pl(ADM.tot.crews,'شلة','شلتين','شلل'); }
  admNum('#admTripsN',ADM.tot.trips); admNum('#admMinsN',minsLab(ADM.tot.mins,ADM.tot.trips));
  { const at=$('#admTripsT'); if(at) at.textContent=pl(ADM.tot.trips,'رحلة مكتملة','رحلتين مكتملة','رحلات مكتملة');
    const am=$('#admMinsT'); if(am) am.textContent=pl(Math.round(ADM.tot.mins),'دقيقة','دقيقتين','دقايق')+' في الجو'; }
  document.querySelectorAll('#admTabs .tab').forEach(function(t){ t.classList.toggle('on',t.dataset.tab===ADM.tab); });
  const up=$('#admUsersPane'), cp=$('#admCrewsPane'), rp=$('#admRidesPane');
  if(up) up.style.display=ADM.tab==='users'?'':'none';
  if(cp) cp.style.display=ADM.tab==='crews'?'':'none';
  if(rp) rp.style.display=ADM.tab==='rides'?'':'none';
  if(ADM.tab==='users') renderAdmUsers(); else if(ADM.tab==='crews') renderAdmCrews(); else renderAdmRides();
}
function renderAdmRides(){
  const w=$('#admRidesList'); if(!w) return;
  const cc=$('#admRidesCount'); if(cc) cc.textContent='('+ADM.rides.length+')';
  w.innerHTML='';
  if(!ADM.rides.length){ w.innerHTML='<div class="empty">مفيش رحلات دلوقتي.</div>'; return; }
  ADM.rides.forEach(function(r){
    const row=document.createElement('div'); row.className='mrow click';
    const ic=document.createElement('div'); ic.className='mavatar'; ic.textContent='✈️'; row.appendChild(ic);
    const m=document.createElement('div'); m.className='pmeta';
    const st=r.state==='open'?'<span class="tag2 live">شغالة</span>':'<span class="tag2">خلصت</span>';
    m.innerHTML='<div class="mname">'+esc(r['from']||'—')+' → '+esc(r.to||'—')+' '+st+'</div>'+
                '<div class="msub">'+esc(r.crew||'من غير شلة')+' · '+ar((r.riders||[]).length)+' راكب</div>';
    row.appendChild(m);
    const n1=document.createElement('div'); n1.className='mnum';
    n1.innerHTML='<b>'+minsLab(r.mins,1)+'</b><span>'+pl(r.mins,'دقيقة','دقيقتين','دقايق')+'</span>'; row.appendChild(n1);
    row.onclick=function(){ openAdminRide(r.id); };
    w.appendChild(row);
  });
}
function openAdminRide(id){
  const r=(ADM.rides||[]).filter(function(x){ return x.id===id; })[0];
  if(!r){ toast('الرحلة دي مش موجودة'); return; }
  const nm=$('#arName'); if(nm) nm.textContent=(r['from']||'—')+' → '+(r.to||'—');
  const st=$('#arState'); if(st){ st.textContent=r.state==='open'?'شغالة':'خلصت'; st.classList.toggle('priv', r.state!=='open'); }
  const bits=['الشلة: '+(r.crew||'من غير شلة')];
  if(r.started) bits.push('بدأت '+fmtWhen(r.started));
  if(r.ended) bits.push('خلصت '+fmtWhen(r.ended));
  if(r.break_stop) bits.push('راحة عند '+r.break_stop+(r.break_until?' لحد '+fmtWhen(r.break_until):''));
  /* every rest this ride took, so the minute total can be checked instead of trusted */
  const rests=(r.rests||[]).map(function(x){
    const sc=Number(x.secs)||0;
    return esc(x.stop||'محطة')+' '+(sc<60? sc+' ث' : Math.round(sc/60)+' د');
  });
  if(rests.length) bits.push('راحات ('+rests.length+'): '+rests.join(' · '));
  if(Number(r.break_secs)>0) bits.push('وقت الراحة '+Math.round(Number(r.break_secs)/60)+' د');
  const meta=$('#arMeta'); if(meta) meta.textContent=bits.join(' · ');
  admNum('#arMins',minsLab(r.mins,1)); admNum('#arRidersN',(r.riders||[]).length);
  const left=$('#arLeft');
  if(left){
    if(r.state==='open'&&r.started){
      const end=new Date(r.started).getTime()+(r.mins||25)*60000;
      left.textContent=ar(Math.max(0,Math.round((end-Date.now())/60000)))+'د';
    } else left.textContent='—';
  }
  const w=$('#arRidersList');
  if(w){
    w.innerHTML='';
    (r.riders||[]).forEach(function(pp){
      const row=document.createElement('div'); row.className='mrow';
      row.appendChild(avatarCanvas(pp.avatar,34));
      const m=document.createElement('div'); m.className='pmeta';
      m.innerHTML='<div class="mname">'+esc(pp.name||pp.username)+(pp.owner?' <span class="tag2 own">مالك</span>':'')+'</div><div class="msub">'+un(pp.username)+'</div>';
      row.appendChild(m); w.appendChild(row);
    });
  }
  showScreen('scAdminRide'); setNav('scAdmin');
}
function admUserRow(u){
  const row=document.createElement('div'); row.className='mrow';
  row.appendChild(avatarCanvas(u.avatar,34));
  const m=document.createElement('div'); m.className='pmeta';
  const crew=u.crew?('<span class="tag2'+(u.crew_private?' priv':'')+'">🎈 '+esc(u.crew)+'</span>'):'<span style="opacity:.6">من غير شلة</span>';
  m.innerHTML='<div class="mname">'+esc(u.name||u.username)+(u.admin?' <span class="tag2 own">أدمن</span>':'')+'</div>'+
              '<div class="msub">'+un(u.username)+' · '+crew+'</div>';
  row.appendChild(m);
  const n1=document.createElement('div'); n1.className='mnum';
  n1.innerHTML='<b>'+ar(u.trips)+'</b><span>'+pl(u.trips,'رحلة مكتملة','رحلتين مكتملتين','رحلات مكتملة')+'</span>'; row.appendChild(n1);
  const n2=document.createElement('div'); n2.className='mnum';
  n2.innerHTML='<b>'+minsLab(u.mins,u.trips)+'</b><span>'+pl(u.mins,'دقيقة','دقيقتين','دقايق')+'</span>'; row.appendChild(n2);
  if(!u.admin && u.id){
    const del=document.createElement('button'); del.className='btn ghost small'; del.textContent='حذف';
    del.onclick=async function(ev){
      if(ev) ev.stopPropagation();
      const ok=await askConfirm('حذف المستخدم؟','هيتحذف '+u.username+' نهائي. رحلاته وعضويته وصحابه وجلسته بيمشوا معاه، وشلته لو هو مالكها بتنتقل لأقدم عضو فيها، ولو مفيش حد بتتحذف. مفيش رجوع.','احذفه','بلاش');
      if(!ok) return;
      const r=await rpc('sekka_admin_user_del',{p_token:AUTH.token,p_user:u.id});
      if(r.error){ toast(r.error==='self'?'مش تقدر تحذف حسابك':(r.error==='no_user'?'المستخدم مش موجود':'مش عارف أحذف')); return; }
      toast('اتحذف'); ADM.users=[]; ADM.crews=[]; ADM.rides=[]; loadAdmin();
    };
    row.appendChild(del);
  }
  return row;
}
function renderAdmUsers(){
  const w=$('#admUsersList'); if(!w) return;
  const q=(ADM.q||'').trim().toLowerCase();
  const rows=ADM.users.filter(function(u){
    if(!q) return true;
    return (u.username||'').toLowerCase().indexOf(q)>=0 ||
           (u.name||'').toLowerCase().indexOf(q)>=0 ||
           (u.crew||'').toLowerCase().indexOf(q)>=0;
  });
  const cc=$('#admUsersCount'); if(cc) cc.textContent='('+rows.length+(q?' من '+ADM.users.length:'')+')';
  w.innerHTML='';
  if(!rows.length){ w.innerHTML='<div class="empty">مفيش نتايج.</div>'; return; }
  rows.forEach(function(u){ w.appendChild(admUserRow(u)); });
}
function renderAdmCrews(){
  const w=$('#admCrewsList'); if(!w) return;
  const cc=$('#admCrewsCount'); if(cc) cc.textContent='('+ADM.crews.length+')';
  w.innerHTML='';
  if(!ADM.crews.length){ w.innerHTML='<div class="empty">مفيش شلات لسه.</div>'; return; }
  ADM.crews.forEach(function(c){
    const row=document.createElement('div'); row.className='mrow click';
    const ic=document.createElement('div'); ic.className='mavatar'; ic.textContent='🎈'; row.appendChild(ic);
    const m=document.createElement('div'); m.className='pmeta';
    m.innerHTML='<div class="mname">'+esc(c.name)+(c.private?' <span class="tag2 priv">خاصة</span>':'')+(c.riding?' <span class="tag2 live">في رحلة</span>':'')+'</div>'+
                '<div class="msub">'+ar(c.members)+' عضو · المالك '+un(c.owner)+'</div>';
    row.appendChild(m);
    const n1=document.createElement('div'); n1.className='mnum';
    n1.innerHTML='<b>'+ar(c.trips)+'</b><span>'+pl(c.trips,'رحلة مكتملة','رحلتين مكتملتين','رحلات مكتملة')+'</span>'; row.appendChild(n1);
    const n2=document.createElement('div'); n2.className='mnum';
    n2.innerHTML='<b>'+minsLab(c.mins,c.trips)+'</b><span>'+pl(c.mins,'دقيقة','دقيقتين','دقايق')+'</span>'; row.appendChild(n2);
    const del=document.createElement('button'); del.className='btn ghost small'; del.textContent='حذف';
    del.onclick=async function(ev){
      if(ev) ev.stopPropagation();
      const ok=await askConfirm('حذف الشلة؟','هتتحذف شلة '+c.name+' ورحلاتها. الأعضاء مش هيتحذفوا، بس هيخرجوا منها. مفيش رجوع.','احذفها','بلاش');
      if(!ok) return;
      const r=await rpc('sekka_admin_crew_del',{p_token:AUTH.token,p_crew:c.id});
      if(r.error){ toast(r.error==='no_crew'?'الشلة مش موجودة':'مش عارف أحذف'); return; }
      toast('اتحذفت'); ADM.users=[]; ADM.crews=[]; ADM.rides=[]; loadAdmin();
    };
    row.appendChild(del);
    row.onclick=function(){ openAdminCrew(c.id); };
    w.appendChild(row);
  });
}
async function openAdminCrew(id){
  if(!AUTH.token) return;
  try{
    const r=await rpc('sekka_admin_crew',{p_token:AUTH.token,p_crew_id:id});
    if(r.error){
      if(r.error==='no_crew') toast('الشلة دي مش موجودة');
      else admFail(r.error);
      return;
    }
    ADM.detail=r;
    renderAdminCrew();
    showScreen('scAdminCrew'); setNav('scAdmin');
  }catch(e){ if(e!==SESSION_CHANGED) toast('النت مش راضي يوصل'); }
}
function renderAdminCrew(){
  const d=ADM.detail||{}, c=d.crew||{}, ms=d.members||[], rs=d.rides||[];
  const nm=$('#acName'); if(nm) nm.textContent=c.name||'—';
  const bd=$('#acBadge'); if(bd){ bd.textContent=c.private?'خاصة':'عامة'; bd.classList.toggle('priv',!!c.private); }
  const meta=$('#acMeta');
  if(meta){
    const bits=['المالك '+unt(c.owner||'—')];
    if(c.created) bits.push('اتعملت '+fmtWhen(c.created));
    bits.push(c.private?'شلة خاصة':'شلة عامة');
    meta.textContent=bits.join(' · ');
  }
  admNum('#acMembersN',ms.length); admNum('#acTripsN',c.trips); admNum('#acMinsN',minsLab(c.mins,c.trips));
  { const at=$('#acTripsT'); if(at) at.textContent=pl(c.trips,'رحلة مكتملة','رحلتين مكتملة','رحلات مكتملة');
    const am=$('#acMinsT'); if(am) am.textContent=pl(Math.round(c.mins),'دقيقة','دقيقتين','دقايق')+' في الجو'; }
  const live=$('#acLiveN'); if(live){ live.textContent=c.riding?'أيوه':'مفيش'; live.classList.add('txt'); }
  const mc=$('#acMembersCount'); if(mc) mc.textContent='('+ms.length+' من 10)';
  const mw=$('#acMembersList'); mw.innerHTML='';
  if(!ms.length) mw.innerHTML='<div class="empty">الشلة فاضية.</div>';
  ms.forEach(function(m){
    const row=document.createElement('div'); row.className='mrow';
    row.appendChild(avatarCanvas(m.avatar,34));
    const mm=document.createElement('div'); mm.className='pmeta';
    mm.innerHTML='<div class="mname">'+esc(m.name||m.username)+(m.owner?' <span class="tag2 own">مالك</span>':'')+'</div>'+
                 '<div class="msub">'+un(m.username)+' · دخل '+fmtWhen(m.joined)+'</div>';
    row.appendChild(mm);
    const n1=document.createElement('div'); n1.className='mnum';
    n1.innerHTML='<b>'+ar(m.trips)+'</b><span>'+pl(m.trips,'رحلة مكتملة','رحلتين مكتملتين','رحلات مكتملة')+'</span>'; row.appendChild(n1);
    const n2=document.createElement('div'); n2.className='mnum';
    n2.innerHTML='<b>'+minsLab(m.mins,m.trips)+'</b><span>'+pl(m.mins,'دقيقة','دقيقتين','دقايق')+'</span>'; row.appendChild(n2);
    mw.appendChild(row);
  });
  const rc=$('#acRidesCount'); if(rc) rc.textContent='('+rs.length+')';
  const rw=$('#acRidesList'); rw.innerHTML='';
  if(!rs.length){ rw.innerHTML='<div class="empty">الشلة دي لسه مركبتش ولا رحلة.</div>'; return; }
  rs.forEach(function(r){
    const row=document.createElement('div'); row.className='mrow';
    const ic=document.createElement('div'); ic.className='mavatar'; ic.textContent='✈️'; row.appendChild(ic);
    const m=document.createElement('div'); m.className='pmeta';
    const ended=r.ended?('خلصت '+fmtWhen(r.ended)):'ماشية دلوقتي';
    m.innerHTML='<div class="mname">'+esc(r.from)+' → '+esc(r.to)+(r.ended?'':' <span class="tag2 live">ماشية</span>')+'</div>'+
                '<div class="msub">'+ar(r.riders)+' راكب · بدأت '+fmtWhen(r.started)+' · '+ended+'</div>';
    row.appendChild(m);
    const n1=document.createElement('div'); n1.className='mnum';
    n1.innerHTML='<b>'+minsLab(r.mins,1)+'</b><span>'+pl(r.mins,'دقيقة','دقيقتين','دقايق')+'</span>'; row.appendChild(n1);
    rw.appendChild(row);
  });
}

/* ---- debug hooks for screenshots ---- */
const Q=new URLSearchParams(location.search);
if(Q.get('route')){const r=ROUTES.find(r=>r.id===Q.get('route')); if(r)S.route=r;}
if(Q.get('mins'))S.mins=+Q.get('mins');
function boot(){
  const bt=$('#buildTag'); if(bt) bt.textContent=BUILD;
  paintLogo(); setView('cabin');
  // the route chip and the place plaque live under the scene, never over the seats
  const cap=$('#stageCap'), hud=document.querySelector('.stage .hud-top'), pt=$('#placeTag');
  if(cap&&hud){ cap.appendChild(hud); if(pt) cap.appendChild(pt); }
  if(document.fonts&&document.fonts.ready){document.fonts.ready.then(()=>{try{paintStamp(S.trips);drawHero();}catch(e){}});}
  buildRoutes(); buildLens(); $('#tripsTop').textContent=numLab(S.trips);
  buildCrew(); resetFlight(); requestAnimationFrame(loop);
  if(Q.get('screen')==='flight'){
    startFlight();
    if(Q.get('p')){S.p=+Q.get('p'); S.elapsed=S.p*S.mins*60; S.started=true;
      if(Q.get('run')!=='0'){S.running=true;$('#startBtn').disabled=true;$('#pauseBtn').disabled=false;}}
    if(Q.get('bubble'))$('#bubble').textContent=Q.get('bubble');
    if(Q.get('view')==='out')setView('out');
  }
  if(Q.get('screen')==='landed'){startFlight();S.p=1;S.elapsed=S.mins*60;land(true);}
  /* a deploy must be visible on the next load. the service worker keeps the page and the code
     network-first, but a browser with no worker yet can still be served a cached index.html for
     minutes after a deploy - so check the served build once and reload past the cache if it is newer */
  (function(){
/* one numbering rule for the whole app: Arabic month names, Latin digits (0-9) everywhere */
const LOC='ar-EG-u-nu-latn';
const NAME='سكة';
const P = {
  ink:'#0d1824', body:'#fff2da', bodySh:'#d9c6ab', bodyHi:'#ffffff',
  metal:'#aec1d4', metalD:'#73879c', orange:'#ff8a3d', orangeD:'#c9541f',
  glass:'#6fe0ff', glassD:'#2f9fc9', gold:'#f2a93b', goldD:'#b8832a',
  win:'#ffe08a', red:'#ff5d73', skin:'#f0b98a', hair:'#233140'
};
function mk(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.imageSmoothingEnabled=false;return c;}
function rct(x,px,py,w,h,col){x.fillStyle=col;x.fillRect(px|0,py|0,w|0,h|0);}
/* 1px outline from alpha mask */
function outline(cv,col){
  const x=cv.getContext('2d'),W=cv.width,H=cv.height,d=x.getImageData(0,0,W,H),src=d.data;
  const out=new Uint8ClampedArray(src);
  const rgb=[parseInt(col.slice(1,3),16),parseInt(col.slice(3,5),16),parseInt(col.slice(5,7),16)];
  const on=(i)=>src[i+3]>8;
  for(let y=0;y<H;y++)for(let px=0;px<W;px++){
    const i=(y*W+px)*4; if(src[i+3]>8) continue;
    let near=false;
    for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=px+dx,ny=y+dy;
      if(nx<0||ny<0||nx>=W||ny>=H)continue; if(on((ny*W+nx)*4)){near=true;break;}}
    if(near){out[i]=rgb[0];out[i+1]=rgb[1];out[i+2]=rgb[2];out[i+3]=255;}
  }
  d.data=out;x.putImageData(d,0,0);return cv;
}
/* 5x7 bitmap font */
const G={A:'01110,10001,10001,11111,10001,10001,10001',B:'11110,10001,10001,11110,10001,10001,11110',
C:'01110,10001,10000,10000,10000,10001,01110',D:'11110,10001,10001,10001,10001,10001,11110',
E:'11111,10000,10000,11110,10000,10000,11111',F:'11111,10000,10000,11110,10000,10000,10000',
G:'01110,10001,10000,10111,10001,10001,01110',H:'10001,10001,10001,11111,10001,10001,10001',
I:'11111,00100,00100,00100,00100,00100,11111',J:'00111,00010,00010,00010,00010,10010,01100',
K:'10001,10010,10100,11000,10100,10010,10001',L:'10000,10000,10000,10000,10000,10000,11111',
M:'10001,11011,10101,10101,10001,10001,10001',N:'10001,11001,10101,10011,10001,10001,10001',
O:'01110,10001,10001,10001,10001,10001,01110',P:'11110,10001,10001,11110,10000,10000,10000',
Q:'01110,10001,10001,10001,10101,10010,01101',R:'11110,10001,10001,11110,10100,10010,10001',
S:'01111,10000,10000,01110,00001,00001,11110',T:'11111,00100,00100,00100,00100,00100,00100',
U:'10001,10001,10001,10001,10001,10001,01110',V:'10001,10001,10001,10001,10001,01010,00100',
W:'10001,10001,10001,10101,10101,11011,10001',X:'10001,10001,01010,00100,01010,10001,10001',
Y:'10001,10001,01010,00100,00100,00100,00100',Z:'11111,00001,00010,00100,01000,10000,11111',
'0':'01110,10011,10101,10101,10101,11001,01110','1':'00100,01100,00100,00100,00100,00100,01110',
'2':'01110,10001,00001,00010,00100,01000,11111','3':'11110,00001,00001,01110,00001,00001,11110',
'4':'00010,00110,01010,10010,11111,00010,00010','5':'11111,10000,11110,00001,00001,10001,01110',
'6':'00110,01000,10000,11110,10001,10001,01110','7':'11111,00001,00010,00100,01000,01000,01000',
'8':'01110,10001,10001,01110,10001,10001,01110','9':'01110,10001,10001,01111,00001,00010,01100',
' ':'00000,00000,00000,00000,00000,00000,00000','.':'00000,00000,00000,00000,00000,00110,00110',
'-':'00000,00000,00000,11111,00000,00000,00000',':':'00000,00110,00110,00000,00110,00110,00000',
'/':'00001,00010,00010,00100,01000,01000,10000','>':'01000,00100,00010,00001,00010,00100,01000'};
function drawText(x,txt,px,py,s,col,sp){
  sp=sp==null?1:sp; let cx=px;
  for(const ch of txt.toUpperCase()){
    const g=G[ch]; if(g){const rows=g.split(',');x.fillStyle=col;
      for(let r=0;r<7;r++){const row=rows[r];
        for(let c=0;c<5;c++) if(row[c]==='1') x.fillRect(cx+c*s,py+r*s,s,s);}}
    cx+=(5+sp)*s;
  }
  return cx;
}
function textW(txt,s,sp){sp=sp==null?1:sp;return [...txt].length*(5+sp)*s-s;}

/* ============ plane sprite ============ */
function buildPlane(){
  const S=2, cv=mk(50*S,26*S), x=cv.getContext('2d');
  x.scale(S,S); x.imageSmoothingEnabled=false;
  // far wing
  rct(x,20,6,12,1,P.metalD); rct(x,24,5,8,1,P.metal);
  // tail fin (swept, solid)
  for(let px2=2;px2<=10;px2++){const top=Math.max(2,Math.min(8,2+(px2-3)));
    if(top<8) rct(x,px2,top,1,8-top,P.orange);}
  rct(x,2,2,1,6,P.orangeD);
  // fuselage
  rct(x,5,8,39,8,P.body); rct(x,6,8,37,1,P.bodyHi); rct(x,5,15,39,1,P.bodySh);
  // nose
  for(let i=0;i<5;i++){const t2=Math.round(i*0.7); rct(x,44+i,9+t2,1,6-Math.round(i*1.3),P.body);}
  // livery stripe
  rct(x,5,13,39,1,P.orange); rct(x,5,14,39,1,P.orangeD);
  // tailplane
  rct(x,1,16,8,1,P.metal); rct(x,1,17,6,1,P.metalD);
  // near wing
  [[12,33],[11,31],[10,27],[9,22],[9,16]].forEach(([x0,x1],i)=>
    rct(x,x0,16+i,x1-x0+1,1,i>=3?P.metalD:P.metal));
  rct(x,12,16,21,1,P.bodyHi);
  // engine nacelle
  rct(x,15,19,9,3,P.metalD); rct(x,16,19,7,1,P.metal);
  rct(x,23,20,1,1,P.ink); rct(x,15,21,9,1,P.ink);
  // windows
  [12,16,20,24,28].forEach(wx=>rct(x,wx,10,2,2,P.win));
  // cockpit
  rct(x,36,9,5,3,P.glass); rct(x,37,9,3,1,P.bodyHi); rct(x,36,11,5,1,P.glassD);
  // door + tail mark
  rct(x,8,9,2,6,P.bodySh); rct(x,4,4,2,2,P.gold);
  /* ---- fine grid detail (half-unit) ---- */
  // fuselage top highlight + belly shade bands
  x.fillStyle='rgba(255,255,255,.35)'; x.fillRect(6,8.5,37,0.5);
  x.fillStyle='rgba(0,0,0,.18)'; x.fillRect(6,15,37,0.5);
  x.fillStyle='rgba(255,255,255,.14)'; x.fillRect(6,12,37,0.5);
  // panel seams along the fuselage
  [14.5,22.5,30.5,38.5].forEach(sx2=>{x.fillStyle='rgba(0,0,0,.13)'; x.fillRect(sx2,9,0.5,5.5);});
  // window glass highlights
  [12,16,20,24,28].forEach(wx=>{
    x.fillStyle='rgba(255,255,255,.55)'; x.fillRect(wx+0.5,10.5,1,0.5);
    x.fillStyle='rgba(0,0,0,.25)'; x.fillRect(wx,11.5,2,0.5);
  });
  // cockpit frame divider + glare
  x.fillStyle='rgba(0,0,0,.35)'; x.fillRect(38.5,9,0.5,3);
  x.fillStyle='rgba(255,255,255,.45)'; x.fillRect(37,9.5,1.5,0.5);
  // engine intake ring + pylon
  x.fillStyle='#9fb2c4'; x.fillRect(15.5,19,8,0.5);
  x.fillStyle='rgba(0,0,0,.30)'; x.fillRect(15,20.5,9,0.5);
  x.fillStyle='rgba(255,255,255,.20)'; x.fillRect(16,19.5,6,0.5);
  // wing leading-edge light + flap lines
  x.fillStyle='rgba(255,255,255,.22)'; x.fillRect(12,16.5,21,0.5);
  x.fillStyle='rgba(0,0,0,.16)'; x.fillRect(18,18,9,0.5); x.fillRect(22,19,7,0.5);
  // tail fin stripes + logo
  x.fillStyle='rgba(255,255,255,.18)'; x.fillRect(3,4,1,5);
  x.fillStyle=P.gold; x.fillRect(4.5,3.5,1,1);
  x.fillStyle='rgba(0,0,0,.18)'; x.fillRect(2,7.5,8,0.5);
  // nose highlight
  x.fillStyle='rgba(255,255,255,.35)'; x.fillRect(45,9.5,3,0.5);
  outline(cv,P.ink);
  return cv;
}
const PLANE=buildPlane();
function drawPlane(x,px,py,ang,t){
  x.save(); x.translate(Math.round(px),Math.round(py)); x.rotate(ang||0);
  x.drawImage(PLANE,-32,-16.5,64,33);
  const ph=(t*1.3)%1, rr=ph<0.5?3:1.5;
  x.fillStyle='rgba(255,214,150,.55)';
  for(let i=-rr;i<=rr;i++){const h=Math.round(Math.sqrt(Math.max(0,rr*rr-i*i))*0.7);
    x.fillRect(-33,12+i-h,1.5,h*2);}
  x.fillStyle='#ffe9c7'; x.fillRect(-31,11.5,2,2);
  x.restore();
}
/* ============ pilot + friends ============ */
function buildPlaneMark(){
  const S=2, cv=mk(34*S,18*S), x=cv.getContext('2d');
  x.scale(S,S);
  // ink silhouette (1 unit border)
  rct(x,3,5,27,8,P.ink); rct(x,30,6,4,6,P.ink); rct(x,4,0,6,6,P.ink);
  rct(x,11,12,14,4,P.ink); rct(x,13,3,10,2,P.ink); rct(x,16,14,7,2,P.ink);
  // fuselage
  rct(x,4,6,25,6,P.body); rct(x,5,6,23,1,P.bodyHi); rct(x,4,11,25,1,P.bodySh);
  // nose + cockpit
  rct(x,31,7,3,4,P.body); rct(x,31,7,1,1,P.bodyHi);
  rct(x,26,7,4,3,P.glass); rct(x,26,9,4,1,P.glassD); rct(x,26,7,1,1,P.bodyHi);
  // windows
  [8,12,16,20].forEach(function(wx){rct(x,wx,8,2,2,P.win); rct(x,wx,8,2,1,'#fff0bb');});
  // livery stripe
  rct(x,4,10,25,1,P.orange); rct(x,4,11,25,1,P.orangeD);
  // tail fin + gold mark
  rct(x,5,1,4,5,P.orange); rct(x,5,1,4,1,P.orangeD); rct(x,5,2,1,2,P.gold);
  // wings + engine
  rct(x,12,12,12,2,P.metal); rct(x,12,13,12,1,P.metalD); rct(x,13,5,10,1,P.metalD);
  rct(x,17,15,5,1,P.metalD); rct(x,17,14,5,1,P.metal);
  // door
  rct(x,6,7,1,3,P.bodySh);
  return cv;
}
const PLANE_MARK=buildPlaneMark();
function buildPilot(){
  const cv=mk(26,26),x=cv.getContext('2d');
  rct(x,6,8,14,12,P.skin); rct(x,7,7,12,1,P.skin);
  rct(x,6,15,14,5,P.skin);
  // ears
  for(let i=0;i<4;i++){rct(x,5+i,4+i,1,3-i,P.skin);rct(x,20-i,4+i,1,3-i,P.skin);}
  // headset
  rct(x,5,5,16,2,P.ink); rct(x,3,8,3,7,P.ink); rct(x,20,8,3,7,P.ink);
  rct(x,4,10,1,4,P.gold); rct(x,21,10,1,4,P.gold);
  // visor
  rct(x,7,10,12,4,P.ink); rct(x,8,11,4,1,P.glass); rct(x,14,12,3,1,'#bff2ff');
  // mouth + scarf
  rct(x,11,17,4,1,'#b4744f');
  rct(x,5,19,16,3,P.red); rct(x,5,21,16,1,'#c33a52');
  outline(cv,P.ink);
  return cv;
}
const PILOT=buildPilot();
function buildFriend(i){
  const cv=mk(24,24),x=cv.getContext('2d');
  const skins=['#f0b98a','#c98b5e','#ffd7ae'], hairs=['#2c1a33','#5b2b1f','#1b2440'], shirts=['#63d2ff','#63f0c2','#ff9ecb'];
  rct(x,5,6,14,13,skins[i]); rct(x,5,6,14,4,hairs[i]);
  rct(x,4,9,2,5,hairs[i]); rct(x,18,9,2,5,hairs[i]);
  rct(x,8,12,2,2,P.ink); rct(x,14,12,2,2,P.ink);
  rct(x,10,16,4,1,'#8d5a3c');
  rct(x,4,19,16,4,shirts[i]);
  outline(cv,P.ink);
  return cv;
}
const FRIENDS=[buildFriend(0),buildFriend(1),buildFriend(2)];
/* ============ logo + stamp ============ */
function paintLogo(){ /* wordmark is HTML now */ }
function noteAutoEnded(a){
  try{ const k='sekka.auto.'+a.id; if(localStorage.getItem(k)) return; localStorage.setItem(k,'1'); }catch(e){}
  toast('الرحلة اللي فاتت اتقفلت لوحدها بعد ما وقتها خلص — اتحسبت '+ar(a.mins||0)+' دقيقة');
}
function numLab(v){ return (typeof v==='number'&&isFinite(v))?String(v):'—'; }
function paintLandTotals(){
  const u=AUTH.user; if(!u) return;
  /* server truth only: the ride count is the server's count of rides, the minutes are the server's sum.
     No stored counter, no local fallback - if the server has not answered yet the tile stays as it was. */
  const t=(typeof u.ride_trips==='number')?u.ride_trips:null;
  const m=(typeof u.ride_mins==='number')?u.ride_mins:null;
  if(t!=null) S.trips=t; if(m!=null) S.totalMins=m;
  const a=$('#stTrips'); if(a&&t!=null){ a.textContent=String(t); const at=$('#stTripsT'); if(at) at.textContent=pl(t,'رحلة مكتملة','رحلتين مكتملتين','رحلات مكتملة')+' في حسابك'; }
  const b=$('#stStreak'); if(b&&m!=null) b.textContent=String(m);
}
function paintStamp(trips){
  const box=document.getElementById('landStops'); if(!box) return;
  const stops=(S.route&&S.route.stops)||[];
  /* every station shows its own state: the origin is the start, the rest are passed or still ahead */
  const mid=stops.filter((st,i)=>i>0);
  const got=mid.filter(st=>S.p>=st.f-0.001).length;
  box.innerHTML='<div class="lm-h">محطات الرحلة · عدّيت '+ar(got)+' من '+ar(mid.length)+'</div>'+
    (stops[0]?'<div class="lm-r lm-origin"><span class="lm-d">▪</span><span class="lm-n">'+esc(stops[0].n)+' <em>البداية</em></span></div>':'')+
    mid.map(st=>{
      const ok=S.p>=st.f-0.001;
      return '<div class="lm-r'+(ok?' on':'')+'"><span class="lm-d">'+(ok?'✓':'·')+'</span><span class="lm-n">'+esc(st.n)+'</span></div>';
    }).join('')+
    '<div class="lm-f">'+MINS(S.mins)+'</div>';
}
/* ============ scene renderer ============ */
function rng(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);
  t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;};}
const R=rng(90210);
const STARS=Array.from({length:70},()=>({x:R()*480,y:R()*130,b:.35+R()*.65,ph:R()*6.28}));
const CLOUDS=Array.from({length:9},()=>({x:R()*700,y:40+R()*90,s:.5+R()*.9,sp:.15+R()*.5,dep:R()}));
const BANDS=['#070f19','#0a1420','#0d1a2b','#112334','#16293e','#1b3249','#214055','#2a5065','#356075','#457287','#5a8695','#7c9b9f','#a3ae9f','#c9bb9a'];
function band(h0,h1,col1,col2){ // dithered horizontal band
  const cx2=SCENE_CTX; cx2.fillStyle=col1; cx2.fillRect(0,h0,480,h1-h0);
  cx2.fillStyle=col2;
  for(let y=h1-7;y<h1;y++){const row=(h1-y)&1;
    for(let px=row;px<480;px+=2) cx2.fillRect(px,y,1,1);}
}
let SCENE_CTX=null;
function circlePx(x,cxp,cyp,r,col){
  x.fillStyle=col;
  for(let y=-r;y<=r;y++){const w=Math.round(Math.sqrt(Math.max(0,r*r-y*y)));
    x.fillRect(Math.round(cxp-w),Math.round(cyp+y),w*2+1,1);}
}
function cloudShape(x,cxp,cyp,s,col){
  // one merged silhouette: each scanline is filled from the leftmost to the rightmost blob
  x.fillStyle=col;
  const blobs=[[0,0,14],[11,-3,10],[-12,1,9],[21,2,7],[-21,3,6],[5,4,9]];
  let top=1e9,bot=-1e9;
  blobs.forEach(b=>{top=Math.min(top,b[1]-b[2]);bot=Math.max(bot,b[1]+b[2]);});
  for(let y=Math.ceil(top*s);y<=bot*s;y++){
    let lo=1e9,hi=-1e9,any=false;
    blobs.forEach(b=>{
      const rr=b[2]*s, dy=y-b[1]*s;
      if(Math.abs(dy)>rr) return;
      const w=Math.sqrt(rr*rr-dy*dy)*0.98;
      lo=Math.min(lo,b[0]*s-w); hi=Math.max(hi,b[0]*s+w); any=true;
    });
    if(any) x.fillRect(Math.round(cxp+lo),Math.round(cyp+y),Math.max(1,Math.round(hi-lo)),1);
  }
}
function ridge(x,baseY,amp,freq,phase,col,step){
  x.fillStyle=col;
  for(let px=0;px<480;px+=1){
    const v=Math.sin((px+phase)*freq)*amp+Math.sin((px+phase)*freq*2.7)*amp*.35+Math.sin((px+phase)*freq*.4)*amp*.6;
    const top=Math.round(baseY-v);
    x.fillRect(px,top,1,270-top);
  }
}
function drawPyramid(x,px,baseY,w,col,colD){
  const h=Math.round(w*.72);
  for(let i=0;i<h;i++){
    const ww=Math.round(w*(1-i/h));
    x.fillStyle=i%7===0?colD:col;
    x.fillRect(Math.round(px-ww/2),baseY-i,ww,1);
  }
  x.fillStyle=colD;
  for(let i=0;i<h;i++){const ww=Math.round(w*(1-i/h));x.fillRect(Math.round(px+ww/2)-2,baseY-i,2,1);}
}
function drawPalm(x,px,baseY,h){
  x.fillStyle='#0c1722';
  for(let i=0;i<h;i++){x.fillRect(px+Math.round(i*0.14),baseY-i,2,1);}
  const tx=px+Math.round(h*0.14)+1, ty=baseY-h;
  const fr=[[-5,-2],[-4,-3],[-2,-4],[2,-4],[4,-3],[5,-2],[0,-5]];
  for(const[dx,dy]of fr){
    for(let k=1;k<=3;k++)x.fillRect(tx+Math.round(dx*k/3),ty+Math.round(dy*k/3),1,1);
  }
}
function drawCity(x,off,baseY,col,lit){
  const B=[[0,34,18],[22,20,26],[46,28,14],[78,44,22],[106,24,30],[134,38,16],[158,30,24],[192,50,20],[220,26,34],[252,36,18],[276,22,28],[304,42,16],[330,28,24],[360,34,30],[396,24,18],[424,40,26],[456,20,20]];
  for(const[bx,bw,bh]of B){
    const px=((bx-off)%520+520)%520-20;
    x.fillStyle=col; x.fillRect(px,baseY-bh,bw,bh);
    if(lit){x.fillStyle='rgba(255,214,120,.55)';
      for(let wy=baseY-bh+3;wy<baseY-3;wy+=5)for(let wx=px+3;wx<px+bw-2;wx+=4){
        if(((wx*7+wy*13+Math.floor(off/40))%11)<4)x.fillRect(wx,wy,2,2);}}
  }
}
function planePos(p){
  let y=86+Math.sin(p*Math.PI*3.4)*4;
  let ang=Math.sin(p*Math.PI*3.4+1.2)*0.03;
  if(p<0.07){const k=p/0.07, e=k*k*(3-2*k); y=170-(170-86)*e; ang=-0.30*(1-k);}
  if(p>0.93){y=86+(p-0.93)*380; ang=-0.09;}
  return {x:96+p*320,y,ang};
}
function renderScene(x,W,H,o){
  SCENE_CTX=x;
  const p=o.p, t=o.t, hz=o.horizon;
  // sky: one clean gradient, no dithering
  const n=BANDS.length;
  const skyG=x.createLinearGradient(0,0,0,hz);
  for(let i=0;i<n;i++) skyG.addColorStop(i/(n-1),BANDS[i]);
  x.fillStyle=skyG; x.fillRect(0,0,W,hz);
  // stars
  for(const s of STARS){ if(s.y>hz*0.62) continue;
    const a=s.b*(0.55+0.45*Math.sin(t*1.6+s.ph));
    x.fillStyle=`rgba(255,244,220,${a.toFixed(2)})`;
    x.fillRect(Math.round(s.x),Math.round(s.y),1,1);
    if(s.b>.9)x.fillRect(Math.round(s.x)+1,Math.round(s.y),1,1);}
  // sun
  const sunX=330-p*90, sunY=hz-34;
  circlePx(x,sunX,sunY,34,'rgba(255,140,80,.09)');
  circlePx(x,sunX,sunY,26,'rgba(255,170,90,.14)');
  circlePx(x,sunX,sunY,20,'rgba(255,200,120,.22)');
  circlePx(x,sunX,sunY,15,'#ffd07a');
  circlePx(x,sunX,sunY,12,'#ffeaa6');
  circlePx(x,sunX,sunY,9,'#fff6cf');
  // far mountains
  ridge(x,hz-6,16,0.010,-p*160,'#1e3853');
  // clouds (parallax)
  for(const c of CLOUDS){
    const px=((c.x-p*260*c.sp)%700+700)%700-90;
    const py=c.y+Math.sin(t*.4+c.x)*2;
    if(c.dep<.4) cloudShape(x,px,py,c.s,'rgba(255,190,150,.30)');
    else cloudShape(x,px,py,c.s,'rgba(60,28,74,.55)');
    if(c.dep>.75) cloudShape(x,px,py,c.s*.9,'rgba(255,205,160,.22)');
  }
  // landmarks by theme
  const off=p*900;
  if(o.theme==='desert'){
    ridge(x,hz+2,9,0.018,-off*.7,'#223d59');
    /* no parallax pyramids: the Cairo station landmark carries them, and a second wrapped cluster clipped at the edge read as a duplicate */
    const cityA=Math.max(0,1-p/0.32);
    if(cityA>0.02){x.globalAlpha=cityA; drawCity(x,off*.9,hz+8,'#132538',true); x.globalAlpha=1;}
    for(let i=0;i<7;i++){const px=((i*180+40-off*1.1)%760+760)%760-80;
      drawPalm(x,px,hz+12,16+(i%3)*4);}
  } else if(o.theme==='sea'){
    x.fillStyle='#1d2a5c'; x.fillRect(0,hz,480,H-hz);
    for(let y=hz;y<H;y+=3){x.fillStyle='rgba(120,190,255,.10)';
      for(let px=((y*13+Math.floor(t*8))%6);px<480;px+=9)x.fillRect(px,y,4,1);}
    ridge(x,hz-2,12,0.014,-off*.6,'#1a2f44');
    ridge(x,hz+1,7,0.022,-off*.85,'#16283c');
    for(let i=0;i<4;i++){const px=((i*230+60-off*1.05)%820+820)%820-70;
      drawPalm(x,px,hz+11,13+(i%2)*4);}
    // boats
    for(let i=0;i<3;i++){const px=((i*260+80-off*1.2)%800+800)%800-60;
      x.fillStyle='#0b1520';x.fillRect(px,hz+6,14,3);x.fillRect(px+6,hz,2,7);
      x.fillStyle='#ffe9c7';x.fillRect(px+8,hz+1,5,4);}
  } else {
    ridge(x,hz+1,10,0.016,-off*.7,'#203850');
    drawCity(x,off*.95,hz+6,'#122436',true);
    for(let i=0;i<5;i++){const px=((i*200+70-off*1.15)%820+820)%820-70;
      drawPalm(x,px,hz+14,18+(i%2)*6);}
  }
  // station landmark for the place we are in
  try{
    const st=(typeof S!=='undefined'&&S&&S.route)?S.route.stops:null;
    if(st&&st.length){
      const ns=st.length;
      let kk=ns-2; for(let i=0;i<ns-1;i++){ if(p<st[i+1].f){ kk=i; break; } }
      const f0=st[kk].f, f1=st[kk+1].f;
      const q=Math.min(1,Math.max(0,(p-f0)/((f1-f0)||1)));
      const si = q<0.5 ? kk : kk+1;
      const a=STATION_ART[st[si].n];
      if(a){
        x.save(); x.globalAlpha=0.07; x.fillStyle=a.tint; x.fillRect(0,0,W,hz); x.restore();
        const prog = q<0.5 ? 1-2*q : 2*q-1;
        const cx=300-prog*12;
        const sc=1.24+0.12*prog;
        const base=hz+8; if(o.theme==='sea'){ x.fillStyle='#c9a866'; x.fillRect(Math.round(cx-58*sc),base,Math.round(116*sc),4); x.fillStyle='#9a7a44'; x.fillRect(Math.round(cx-58*sc),base+4,Math.round(116*sc),2); }
        drawStationExtras(x,a.lm,cx,base,sc,hz,t);
        drawLandmark(x,a.lm,cx,base,sc);
      }
    }
  }catch(e){}
  // ground
  const gy=hz+8;
  if(o.theme==='sea'){
    // open water with sun glitter
    const wg=x.createLinearGradient(0,gy,0,H);
    wg.addColorStop(0,'#243a50');wg.addColorStop(.35,'#1c3248');wg.addColorStop(1,'#0d1a28');
    x.fillStyle=wg; x.fillRect(0,gy,480,H-gy);
    for(let i=0;i<26;i++){
      const wy=gy+6+i*4, amp=1+i*.25;
      const wx0=((i*37+t*12)%520)-40;
      x.fillStyle='rgba(255,196,140,'+(0.10+0.10*Math.sin(t+i)).toFixed(2)+')';
      x.fillRect(wx0,wy,14+i*2,1);
      x.fillStyle='rgba(120,170,240,.10)';
      x.fillRect((wx0+180)%500,wy+2,10,1);
    }
    // glitter under the sun
    for(let i=0;i<40;i++){
      const gx=300+Math.sin(i*1.7)*46+Math.sin(t*2+i)*2, gyy=gy+8+i*3;
      x.fillStyle='rgba(255,220,150,'+(0.30*Math.abs(Math.sin(t*1.4+i))).toFixed(2)+')';
      x.fillRect(Math.round(gx),gyy,2+(i%3),1);
    }
    // reef silhouette in the far water
    x.fillStyle='#0a141e';
    for(let i=0;i<4;i++){const rx=((i*180+60-off*.6)%760+760)%760-80;
      x.fillRect(rx,gy+16,26,4); x.fillRect(rx+8,gy+13,10,3);}
    // foreground beach
    x.fillStyle='#070f18';
    for(let px=0;px<480;px++){
      const v=Math.sin((px-off*1.4)*.02)*4+Math.sin((px-off*1.4)*.008)*6;
      x.fillRect(px,Math.round(H-54-v),1,60);
    }
    for(let i=0;i<3;i++){const px=((i*191+40-off*1.4)%700+700)%700-80;drawPalm(x,px,H-52,16);}
  } else {
  x.fillStyle='#162738'; x.fillRect(0,gy,480,H-gy);
  const bands=[[gy+1,6,.016,-off*.30,'#203449','#3e5d7c'],
               [gy+14,8,.012,-off*.45,'#182839','#2b425a'],
               [gy+30,10,.0085,-off*.62,'#0f1d2c','#1d2b3a']];
  for(const [by,amp,fq,ph,col,rim] of bands){
    const tops=[];
    for(let px=0;px<480;px++){
      const v=Math.sin((px+ph)*fq)*amp+Math.sin((px+ph)*fq*2.3)*amp*.45+Math.sin((px+ph)*fq*.4)*amp*.6;
      tops.push(Math.round(by-v));
    }
    x.fillStyle=col;
    for(let px=0;px<480;px++) x.fillRect(px,tops[px],1,H-tops[px]);
    x.fillStyle=rim;
    for(let px=0;px<480;px++) x.fillRect(px,tops[px],1,1);
    // sand ripple texture
    x.fillStyle=rim;
    x.globalAlpha=.45;
    for(let i=0;i<70;i++){
      const rx=Math.round(((i*53+by*31-off*.45)%540+540)%540)-30;
      const ry=by+3+((i*17)%26);
      if(ry>tops[Math.max(0,Math.min(479,rx))]+1) x.fillRect(rx,ry,3+(i%3),1);
    }
    x.globalAlpha=1;
  }
  // village with lit windows
  for(let i=0;i<3;i++){
    const vx=((i*260+120-off*.9)%700+700)%700-90, vy=gy+18;
    x.fillStyle='#0e1a26'; x.fillRect(vx,vy-9,14,10); x.fillRect(vx+15,vy-6,10,7);
    x.fillStyle='rgba(255,196,92,.55)'; x.fillRect(vx+3,vy-6,2,2); x.fillRect(vx+9,vy-6,2,2); x.fillRect(vx+18,vy-4,2,2);
  }
  // distant palms
  for(let i=0;i<7;i++){
    const px=((i*127+40-off*1.15)%640+640)%640-70;
    drawPalm(x,px,gy+24,9+(i%3)*3);
  }
  // foreground silhouette
  x.fillStyle='#060d14';
  for(let px=0;px<480;px++){
    const v=Math.sin((px-off*1.6)*.03)*3+Math.sin((px-off*1.6)*.011)*5;
    x.fillRect(px,Math.round(H-22-v),1,26);
  }
  for(let i=0;i<4;i++){
    const px=((i*171+30-off*1.6)%680+680)%680-80;
    drawPalm(x,px,H-26,13+(i%2)*5);
  }
  }
  // wind streaks
  for(let i=0;i<5;i++){
    const wx=((i*97+t*26)%560)-40, wy=gy+6+i*7;
    x.fillStyle='rgba(255,200,150,.10)'; x.fillRect(Math.round(wx),wy,10,1);
  }
  // birds
  for(let i=0;i<4;i++){
    const bx=((S.t*6+i*137)%560)-40, by=62+i*11+Math.sin(S.t*.9+i)*2;
    x.fillStyle='rgba(26,13,40,.6)';
    x.fillRect(Math.round(bx),Math.round(by),1,1);
    x.fillRect(Math.round(bx)+1,Math.round(by)-1,1,1);
    x.fillRect(Math.round(bx)+2,Math.round(by),1,1);
  }
  // runway near arrival
  if(p>0.84){
    const a=Math.min(1,(p-0.84)/0.08);
    x.globalAlpha=a;
    x.fillStyle='#202b36'; x.fillRect(244,hz+17,236,15);
    x.fillStyle='#2f3e4d'; x.fillRect(244,hz+17,236,1);
    x.fillStyle='#ffe9c7';
    for(let i=0;i<9;i++)x.fillRect(258+i*24,hz+23,12,2);
    for(let i=0;i<10;i++){
      const lx=250+i*23;
      x.fillStyle='rgba(255,196,92,'+(0.45+0.55*Math.abs(Math.sin(t*5+i))).toFixed(2)+')';
      x.fillRect(lx,hz+16,2,2);
    }
    x.globalAlpha=1;
  }
  // departure runway (fades as we climb out)
  if(p<0.12){
    const a=1-p/0.12;
    x.globalAlpha=a*0.9;
    x.fillStyle='#202b36'; x.fillRect(0,hz+16,190,16);
    x.fillStyle='#ffe9c7';
    for(let i=0;i<7;i++)x.fillRect(8+i*25,hz+23,12,2);
    x.globalAlpha=1;
  }
  // contrail
  if(o.plane && p>0.02){
    for(let i=1;i<=16;i++){
      const q=Math.max(0,p-i*0.008), pp=planePos(q);
      const a=(1-i/17)*0.5;
      x.fillStyle=`rgba(255,240,220,${a.toFixed(2)})`;
      const sz=i<5?3:2; x.fillRect(Math.round(pp.x-30),Math.round(pp.y+1+(o.yoff||0)),sz,sz);
    }
  }
  if(o.plane){
    const pp=planePos(p);
    drawPlane(x,pp.x,pp.y+(o.yoff||0),pp.ang,t);
  }
}

/* ============ app ============ */
const ROUTES=[
 {id:'asw',from:'القاهرة',to:'أسوان',code:'CAI-ASW',theme:'desert',realMin:80,
  stops:[{n:'القاهرة',f:0},{n:'المنيا',f:.27},{n:'سوهاج',f:.55},{n:'الأقصر',f:.78},{n:'أسوان',f:1}],
  tag:'صحرا ونيل ونخيل'},
 {id:'ssh',from:'القاهرة',to:'شرم الشيخ',code:'CAI-SSH',theme:'sea',realMin:60,
  stops:[{n:'القاهرة',f:0},{n:'السويس',f:.35},{n:'سانت كاترين',f:.7},{n:'شرم الشيخ',f:1}],
  tag:'بحر وجبال سينا'},
 {id:'alx',from:'الإسكندرية',to:'القاهرة',code:'ALY-CAI',theme:'coast',realMin:45,
  stops:[{n:'الإسكندرية',f:0},{n:'دمنهور',f:.34},{n:'طنطا',f:.66},{n:'القاهرة',f:1}],
  tag:'ساحل وعمارات'}
];

/* ---- per-station landmarks: the famous thing in each place ---- */
const STATION_ART={
  'القاهرة':{lm:'pyramids',tint:'#c96a4a',mon:'أهرامات الجيزة'},
  'المنيا':{lm:'cliffs',tint:'#b07a58',mon:'مقابر بني حسن'},
  'سوهاج':{lm:'temple',tint:'#c98a5a',mon:'معبد أبيدوس'},
  'الأقصر':{lm:'karnak',tint:'#e0a060',mon:'معبد الكرنك'},
  'أسوان':{lm:'abusimbel',tint:'#d98a5a',mon:'معبد أبو سمبل'},
  'السويس':{lm:'canal',tint:'#7fb6d9',mon:'قناة السويس'},
  'شرم الشيخ':{lm:'reef',tint:'#63d2ff',mon:'شعاب البحر الأحمر'},
  'سانت كاترين':{lm:'mount',tint:'#9a8fb0',mon:'جبل موسى'},
  'الإسكندرية':{lm:'lighthouse',tint:'#7fb6d9',mon:'فنار الإسكندرية'},
  'دمنهور':{lm:'palms',tint:'#8fc07a',mon:'النيل والنخيل'},
  'طنطا':{lm:'domes',tint:'#c9a05a',mon:'مسجد السيد البدوي'}
};

function drawStationExtras(x,kind,cx,by,s,hz,t){
  const P=(gx,gy,gw,gh,c)=>{const X0=Math.round(cx+gx*s),X1=Math.round(cx+(gx+gw)*s),Y0=Math.round(by+gy*s),Y1=Math.round(by+(gy+gh)*s);x.fillStyle=c;x.fillRect(X0,Y0,Math.max(1,X1-X0),Math.max(1,Y1-Y0));};
  const palm=(ox,h)=>{ P(ox,-h,3,h,'#2a1d12'); P(ox-7,-h-6,16,5,'#2b7f4a'); P(ox-4,-h-10,10,4,'#35915a'); };
  const water=(w)=>{ P(-w,-2,w*2,2,'#1d4a63'); for(let i=0;i<w/8;i++) P(-w+i*12,-1,5,1,'#2a5a7a'); };
  if(kind==='karnak'||kind==='abusimbel'){
    palm(-92,14); palm(-80,17); palm(84,15); palm(96,12);
  } else if(kind==='cliffs'){
    palm(-96,13); palm(-84,16); palm(88,14); palm(100,12);
  } else if(kind==='pyramids'){
    palm(-98,12); palm(-86,15); palm(-74,11); palm(94,13); palm(106,10);
  } else if(kind==='temple'||kind==='domes'){
    palm(-92,13); palm(90,14);
  } else if(kind==='lighthouse'){
    palm(-92,13); palm(90,14);
  } else if(kind==='palms'){
    water(104);
  } else if(kind==='reef'){
    water(120);
  } else if(kind==='canal'){
    palm(-88,15); palm(86,14);
  }
}

/* Every landmark is drawn in the same frame: 150 wide x 56 tall, base on y=0,
   one unit of ink, one palette, one horizon. */
function drawLandmark(x,kind,cx,by,s){
  const P=(gx,gy,gw,gh,c)=>{const X0=Math.round(cx+gx*s),X1=Math.round(cx+(gx+gw)*s),Y0=Math.round(by+gy*s),Y1=Math.round(by+(gy+gh)*s);x.fillStyle=c;x.fillRect(X0,Y0,Math.max(1,X1-X0),Math.max(1,Y1-Y0));};
  const tri=(w,h,c1,c2,ox)=>{for(let i=0;i<h;i++){const ww=Math.max(2,Math.round(w*(i+1)/h));P(ox-Math.round(ww/2),-h+i,ww,1,c1);P(ox+Math.round(ww*0.20),-h+i,Math.max(1,Math.round(ww*0.30)),1,c2);}};
  const SD={l:'#e3c489',m:'#c9a866',d:'#9a7a44',s:'#6d5228'};
  const SN={l:'#efe0bd',m:'#d6bd8f',d:'#a98c5f',s:'#7a6039'};
  if(kind==='pyramids'){
    P(-75,0,150,2,SD.s);
    tri(62,54,'#dcb35f','#b8903c',30);
    tri(44,38,'#cfa952','#a8813a',-32);
    tri(32,27,'#c9a24c','#9d7833',64);
    P(29,-54,3,3,'#f7e2ab');
    P(6,-6,22,6,SD.d); P(4,-9,9,5,SD.m); P(6,-11,5,3,SD.l);
    P(-70,0,26,2,SD.m);
  } else if(kind==='cliffs'){
    // Beni Hassan: a steep banded cliff with rock-cut tomb porches
    const R={lit:'#e2c68f',mid:'#bd9a5c',sh:'#9a7a44',dk:'#75592d',dk2:'#54401f'};
    P(-75,0,150,3,R.dk2);
    const top=[[-75,3],[-71,14],[-67,30],[-59,43],[-52,40],[-45,47],[-37,44],[-29,51],[-21,48],[-13,53],[-5,50],[3,54],[11,49],[19,52],[27,46],[35,49],[43,42],[51,45],[59,36],[67,32],[71,14],[75,3]];
    for(let i=0;i<top.length-1;i++){ const c=top[i], n=top[i+1];
      for(let gx=c[0];gx<n[0];gx++){ const h=Math.round(c[1]+(n[1]-c[1])*(gx-c[0])/Math.max(1,(n[0]-c[0])));
        P(gx,-h,1,h,R.mid); P(gx,-h,1,2,R.lit);
        if(h>36) P(gx,-h+2,1,1,R.sh);
      } }
    for(let gx=-74;gx<74;gx++){ const d=13+((gx*7)%5); P(gx,-d,1,d,R.sh); }
    // shade the recessed ledges
    [[-52,26,26],[-20,20,22],[12,24,28]].forEach(b=>{ for(let y=0;y<4;y++) P(b[0],-b[1]-y,b[2],1,R.dk); });
    [[-58,30],[-41,26],[-24,32],[-9,24],[7,30],[22,22],[38,28],[53,20]].forEach(c=>{
      for(let y=0;y<c[1];y++){ if((y+c[0])%11<7) P(c[0],-c[1]+y-4,1,1,R.dk); }
    });
    for(let gx=-70;gx<64;gx++){ if((gx%13)<9) P(gx,-24,1,1,R.dk); }
    for(let gx=-64;gx<70;gx++){ if(((gx+5)%17)<11) P(gx,-13,1,1,R.dk); }
    const tomb=(ox,oy,w,h)=>{
      P(ox-2,oy-3,w+4,3,R.lit);
      P(ox-2,oy-1,w+4,1,R.dk);
      P(ox,oy,w,h,'#1b120a');
      P(ox+1,oy-3,Math.max(1,w-2),3,'#1b120a');
      P(ox-2,oy,w+4,1,'#1b120a');
      P(ox-2,oy-3,2,h+3,R.lit); P(ox+w,oy-3,2,h+3,R.sh);
      P(ox+2,oy+1,1,h-1,'#3b2a13'); P(ox+w-3,oy+1,1,h-1,'#3b2a13');
      P(ox-3,oy+h,w+6,2,R.dk);
    };
    tomb(-54,-25,13,12); tomb(-29,-33,12,11); tomb(-4,-37,13,12); tomb(23,-28,11,10);
    for(let i=0;i<15;i++){ const gx=-74+i*10, h=4+((i*5)%5); P(gx,-h,10,h,R.sh); P(gx,-h,10,1,R.mid); }
    P(-75,0,150,2,R.dk2);
  } else if(kind==='temple'){
    // Abydos: the long temple of Seti I — colonnade behind a low wall, one doorway, two flagpoles
    P(-75,0,150,2,SD.s);
    // enclosure wall
    P(-62,-14,124,14,SN.d); P(-62,-14,124,2,SN.m); P(-62,-16,124,2,SN.l);
    // main hall
    P(-34,-44,68,30,SN.m); P(-34,-44,68,3,SN.l); P(-34,-17,68,3,SN.d);
    // cornice
    P(-37,-47,74,3,SN.l); P(-37,-44,74,1,SN.d);
    // colonnade: seven thick columns
    for(let i=0;i<7;i++){ const ox=-31+i*9;
      P(ox,-40,7,23,SN.l); P(ox+5,-40,2,23,SN.d); P(ox,-42,7,2,SN.l); }
    // central doorway with a lintel
    P(-7,-38,14,21,'#17110b'); P(-7,-39,14,2,SN.d); P(-4,-35,8,1,'#f2a93b');
    // steps in front of the door
    P(-10,-9,20,3,SN.d); P(-12,-6,24,3,SN.m); P(-14,-3,28,3,SN.d);
    // two flagpoles with pennants
    P(-46,-58,2,58,SN.d); P(-48,-60,6,3,'#f2a93b'); P(-46,-57,1,4,'#f2a93b'); P(44,-56,2,56,SN.d); P(42,-58,6,3,'#f2a93b'); P(45,-55,1,4,'#f2a93b');
    // sand drifts at the base
    for(let i=0;i<9;i++){ const ox=-70+i*17; P(ox,-3,14,3,SD.d); P(ox+2,-5,10,2,'#b8975a'); }
  } else if(kind==='karnak'){
    P(-75,0,150,2,SD.s);
    const pylon=(ox)=>{ for(let r=0;r<50;r++){ const w=Math.round(24+12*r/49); const x0=ox-Math.round(w/2);
      P(x0,-50+r,w,1,'#cbb083'); P(x0,-50+r,Math.max(1,Math.round(w*0.55)),1,'#e8d3a8'); P(x0+Math.round(w*0.55),-50+r,w-Math.round(w*0.55),1,'#a98c5f'); } };
    pylon(-34); pylon(34);
    P(-34,-52,5,3,'#f2a93b'); P(30,-52,5,3,'#f2a93b');
    P(-12,-40,24,40,'#6b4a2a'); P(-9,-38,18,38,'#17110b'); P(-12,-40,24,2,'#e8d3a8');
    const ob=(ox,h)=>{for(let r=0;r<h;r++){const w=Math.round(4+3*r/h),x0=ox-Math.round(w/2);P(x0,-h+r,w,1,'#f2e3b6');P(x0,-h+r,Math.max(1,Math.round(w*0.5)),1,'#fff6d8');}P(ox-4,-h-3,9,2,'#f2a93b');P(ox-3,-h-1,7,2,'#e0a060');};ob(-58,46);ob(58,42);
    for(let i=0;i<6;i++){ const ox=-30+i*12; P(ox,-13,7,13,'#b98f57'); P(ox,-13,1,13,'#8f6836'); P(ox,-15,7,2,'#e8d3a8'); }
  } else if(kind==='abusimbel'){
    P(-75,0,150,2,SD.s);
    for(let r=0;r<52;r++){ const w=Math.round(84+40*r/51); P(-Math.round(w/2),-52+r,w,1, r<2?'#e0ab63':(r%11===0?'#c08a45':'#b8803f')); }
    P(-58,-46,14,6,'#a87536'); P(44,-46,14,6,'#a87536'); P(-62,-40,8,6,'#a87536'); P(54,-40,8,6,'#a87536');
    P(-42,-52,84,4,'#e0ab63'); P(-42,-48,84,2,'#8f5f28'); P(-40,-44,80,2,'#c99250');
    for(let i=0;i<11;i++){ const w=Math.round(8*Math.sin(Math.PI*(i+0.5)/11)); P(-w,-41+i,w*2,1,'#f2c14e'); }
    P(-2,-36,4,3,'#fff0c0');
    P(-8,-26,16,26,'#1a120b'); P(-5,-24,10,24,'#080604'); P(-8,-27,16,2,'#c99250');
    [-38,-24,10,24].forEach((ox)=>{
      P(ox,-26,14,26,'#a2703a'); P(ox+1,-26,3,26,'#c99250');
      P(ox+1,-34,12,9,'#b8803f'); P(ox+2,-37,10,4,'#c99250');
      P(ox+3,-31,2,2,'#3a2410'); P(ox+9,-31,2,2,'#3a2410');
      P(ox+4,-25,6,25,'#8f5f28'); P(ox+6,-24,2,24,'#6b451c');
      P(ox-1,-18,2,18,'#8f5f28'); P(ox+13,-18,2,18,'#8f5f28');
      P(ox,-2,14,2,'#7d5228');
    });
  } else if(kind==='canal'){
    // Suez Canal: sand banks either side, the channel between them, a container ship sliding through
    for(let gx=-75;gx<75;gx++){ const e=Math.min(1,(gx+75)/18,(75-gx)/18); const hh=Math.max(1,Math.round(6*e)); P(gx,-hh,1,hh,SD.s); }
    for(let gx=-75;gx<75;gx++){ const e=Math.min(1,(gx+75)/16,(75-gx)/16); const hh=Math.max(1,Math.round(12*e)); P(gx,-hh,1,hh,'#1d4a63'); if(hh>5){ P(gx,-hh,1,2,'#2f8fa8'); P(gx,-hh,1,1,'#63d2ff'); } }
    for(let gx=-75;gx<-33;gx++){ const e=Math.min(1,(gx+75)/14); const hh=Math.round(3+6*e); P(gx,-hh,1,hh,SD.m); if(e>.55)P(gx,-hh,1,1,SD.l); }
    for(let gx=33;gx<75;gx++){ const e=Math.min(1,(75-gx)/14); const hh=Math.round(3+6*e); P(gx,-hh,1,hh,SD.m); if(e>.55)P(gx,-hh,1,1,SD.l); }
    for(let i=0;i<5;i++) P(-72+i*16,-13,6,2,SD.d);
    for(let i=0;i<5;i++) P(38+i*8,-13,5,2,SD.d);
    // container ship, side on, in the channel
    P(-30,-18,60,8,'#2a3b4c'); P(-30,-18,60,2,'#3d5568'); P(-30,-11,60,1,'#16222e');
    P(-27,-24,10,6,'#c9541f'); P(-16,-24,10,6,'#2f8fa8'); P(-5,-24,10,6,'#f2a93b');
    P(6,-24,10,6,'#63d2ff'); P(17,-24,9,6,'#8f7cff');
    for(let i=0;i<5;i++) P(-26+i*11,-24,8,1,'#f5efe3');
    P(26,-26,6,8,'#e0d6bd'); P(27,-28,4,3,'#f5efe3'); P(28,-25,2,2,'#16222e');
    P(-32,-20,3,5,'#16222e'); P(29,-16,4,2,'#16222e');
    // channel markers
    P(-36,-20,2,9,'#c9541f'); P(-37,-22,4,2,'#f5efe3');
    P(35,-18,2,8,'#c9541f'); P(34,-20,4,2,'#f5efe3');
  } else if(kind==='reef'){
    // شرم الشيخ: shallow lagoon with a broken surface, reef heads off the sand, a dhow under sail
    const lerp=function(a,b,t){return [Math.round(a[0]+(b[0]-a[0])*t),Math.round(a[1]+(b[1]-a[1])*t),Math.round(a[2]+(b[2]-a[2])*t)];};
    const rgb=function(c){return 'rgb('+c[0]+','+c[1]+','+c[2]+')';};
    const DEEP=[13,53,80], SHAL=[47,168,173];
    for(let gx=-75;gx<75;gx++){
      const e=Math.min(1,(gx+75)/8,(75-gx)/8);
      const wave=Math.round(2.4*Math.sin(gx*0.085)+1.1*Math.sin(gx*0.21+1.1));
      const top=-Math.max(0,Math.round((27+wave)*e));
      const depth=Math.max(1,-top);
      for(let yy=top;yy<0;yy++){
        const t=Math.min(1,Math.max(0,(-yy)/depth));
        P(gx,yy,1,1,rgb(lerp(DEEP,SHAL,t*t)));
      }
    }
    for(let gx=-75;gx<75;gx++){
      const e=Math.min(1,(gx+75)/14,(75-gx)/14);
      const wob=Math.round(1.2*Math.sin(gx*0.21)+0.8*Math.sin(gx*0.07+1.3));
      const hh=Math.max(1,Math.round(7*e)+wob);
      for(let yy=-hh;yy<0;yy++){ P(gx,yy,1,1,yy<-hh+2?'#2a6568':'#31757a'); }
      P(gx,-hh,1,1,'#3a8280');
    }
    const head=function(cx,half,hgt,seed){
      for(let gx=Math.round(cx-half);gx<=Math.round(cx+half);gx++){
        const t=(gx-cx)/half;
        const shape=Math.pow(Math.max(0,1-t*t),0.62);
        const noise=0.74+0.20*Math.sin(gx*0.19+seed)+0.10*Math.sin(gx*0.47+seed*1.7);
        let hh=Math.round(hgt*shape*noise);
        if(hh<=0) continue;
        for(let yy=-hh;yy<0;yy++){
          const d=(-yy)/hh;
          const col=d<0.55?'#24414b':(d<0.82?'#315a5a':'#3f7663');
          P(gx,yy,1,1,col);
        }
        if(hh>4) P(gx,-hh,1,1,'#4f8a6e');
      }
    };
    head(-70,12,14,3.3); head(-46,13,12,0.6); head(-12,8,7,4.1);
    head(46,12,9,1.4); head(70,11,12,5.2);
    const bush=function(ox,foot,hh,c1,c2){
      P(ox-2,foot-2,5,2,c1);
      P(ox-2,foot-4,1,2,c1); P(ox,foot-4,1,3,c2); P(ox+2,foot-4,1,2,c1);
      P(ox-3,foot-2,1,2,c2); P(ox+3,foot-2,1,2,c2);
      if(hh>4){ P(ox,foot-6,1,2,c1); P(ox-1,foot-3,1,1,c2); P(ox+1,foot-3,1,1,c2); }
    };
    bush(-40,-9,4,'#e0736a','#f2a08f');
    bush(-32,-9,5,'#f2a93b','#ffd07a');
    bush(-28,-11,5,'#c96a8f','#e79ab5');
    bush(-20,-6,4,'#e0736a','#f2a08f');
    bush(-6,-6,4,'#f2a93b','#ffd07a');
    bush(2,-6,5,'#e0736a','#f2a08f');
    bush(68,-11,4,'#c96a8f','#e79ab5');
    for(let gx=6;gx<54;gx++){
      const t=(gx-6)/48;
      const endRise=(t<0.125||t>0.875)?1:0; const deckY=-8-endRise;
      const rows=6+Math.round(1*Math.sin(Math.PI*t));
      for(let r=0;r<rows;r++){
        const yy=deckY+r;
        P(gx,yy,1,1,r===0?'#a97a48':(r<rows-2?'#8a5a32':'#5a3619'));
      }
    }
    P(30,-30,2,22,'#c9a866');
    for(let k=0;k<15;k++){ const w=Math.round(14*(k+1)/15); P(32,-7-15+k,w,1,'#f5efe3'); P(32+w-3,-7-15+k,3,1,'#d6c9ae'); }
    P(30,-32,5,2,'#e0736a');
  
} else if(kind==='lighthouse'){
    // فنار الإسكندرية: the Pharos on its stone base, lantern lit, amber beam
    P(-75,0,150,3,SD.s);
    P(-75,-12,150,12,'#1d4a63');
    P(-75,-12,150,2,'#2a6a86');
    for(let i=0;i<24;i++){ const gx=-70+i*6; P(gx,-5+((i*7)%3),4,1,'#2a5a7a'); }
    // stone platform
    P(-30,-18,60,7,SN.d); P(-30,-18,60,2,SN.m); P(-32,-20,64,2,SN.l);
    // tower, tapering in three stages
    P(-13,-44,26,26,SN.l); P(-13,-44,26,2,SN.m); P(7,-44,6,26,SN.d);
    P(-9,-52,18,9,SN.l); P(3,-52,6,9,SN.d); P(-11,-53,22,2,SN.l);
    P(-6,-60,12,8,SN.l); P(2,-60,4,8,SN.d); P(-8,-61,16,2,SN.l);
    // lantern room and amber beam
    P(-4,-66,8,6,'#1b2a3a'); P(-3,-65,6,4,'#ffd07a');
    P(-24,-64,20,2,'#f2a93b'); P(4,-64,20,2,'#f2a93b');
    P(-6,-68,12,2,SN.d);
    // small boats at the waterline
    P(-62,-7,14,3,'#6d4a2a'); P(-56,-10,2,3,'#c9a866');
    P(46,-7,16,3,'#6d4a2a'); P(52,-11,2,4,'#efe6d0');
  } else if(kind==='palms'){
    // دمنهور: Nile bank, date palms and a mud-brick house
    P(-75,0,150,3,SD.s);
    P(-75,-14,150,14,'#1d4a63'); P(-75,-14,150,2,'#2a6a86');
    for(let i=0;i<26;i++){ const gx=-72+i*6; P(gx,-6+((i*5)%3),5,1,'#2a5a7a'); }
    // bank
    P(-75,-18,52,18,SD.m); P(-75,-20,52,2,SD.l);
    P(24,-18,51,18,SD.m); P(24,-20,51,2,SD.l);
    // date palms, tall trunks with crowns
    const date=(ox,h)=>{
      P(ox,-h,3,h,SD.s); P(ox+2,-h,1,h,SD.d);
      for(let a=0;a<5;a++){ const dx=(a-2)*4; P(ox-4+dx,-h-5,4,2,'#2b7f4a'); P(ox-2+dx,-h-8,3,2,'#35915a'); }
      P(ox-1,-h-10,4,3,'#2b7f4a');
    };
    date(-62,30); date(-48,38); date(-34,26); date(34,34); date(50,28); date(64,22);
    // mud-brick house on the far bank
    P(38,-26,18,8,SN.m); P(38,-28,18,2,SN.l); P(44,-31,6,3,SN.d); P(41,-24,4,5,'#3a2a18');
    // felucca
    P(-18,-8,30,4,'#7a4a2a'); P(-4,-40,2,32,'#c9a866');
    for(let i=0;i<28;i++){ const w=Math.round(22*(i+1)/28); P(-3,-40+i,w,1,'#efe6d0'); }
  } else if(kind==='mount'){
    P(-75,0,150,2,'#4b4660');
    const peak=(ox,w,h,cl,cd)=>{ for(let i=0;i<h;i++){ const ww=Math.max(2,Math.round(w*(i+1)/h));
      P(ox-Math.round(ww/2),-h+i,ww,1,cl); P(ox+Math.round(ww*0.18),-h+i,Math.max(1,Math.round(ww*0.34)),1,cd); } };
    peak(-14,62,54,'#6f6889','#4e4963');
    peak(28,44,36,'#665f7f','#48435b');
    peak(-46,30,22,'#5d5772','#423e55');
    P(-44,-38,2,20,'#8d86a8'); P(-42,-20,2,18,'#8d86a8');
    P(-2,-54,3,3,'#efeaf6');
    P(-40,-10,18,10,'#3a3650'); P(-38,-14,14,5,'#4a4560'); P(-33,-18,4,4,'#efeaf6'); P(-31,-12,3,3,'#ffd07a');
  }
}

const LINES=[
 'يلا بينا! الرحلة أحلى مع بعض.',
 'إنت شغال حلو، كمّل كده.',
 'فاضل شوية ونهبط. خلّيك معانا لحد الآخر!',
 'كل دقيقة بتقرّب الطيارة من الأرض.',
 'ركّز في اللي في إيدك وبس، إحنا معاك.',
 'شوف، المحطة جاية في النور هناك.',
 'أحسن رحلة بتبدأ وإنت ماشي، مش مستني.'
];
function nextStopLine(){ const nx=(S.route.stops||[]).find(x=>x.f>S.p); if(!nx) return 'قربنا نوصل.'; const m=Math.max(1,Math.round((nx.f-S.p)*(S.mins||25))); return MINS(m)+' كمان ونعدّي «'+nx.n+'».'; }
function lineText(i){ return LINES[i]; }
const S={route:ROUTES[0],mins:25,running:false,elapsed:0,p:0,landed:false,started:false,
  trips:null,totalMins:null,lineIdx:0,lineAt:0,t:0};
function ls(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v);}catch(e){return d;}}
function lsSet(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}
/* the ride count and lifetime minutes come from the server only (sekka_out: ride_trips / ride_mins).
   The old localStorage counters are removed here so no device can paint a number the server disagrees with. */
try{localStorage.removeItem('skystudy.trips');localStorage.removeItem('skystudy.mins');}catch(e){}
const $=s=>document.querySelector(s);
function toast(msg,ms,protectedHome=false){
  const d=document.createElement('div');d.className='toast';d.textContent=msg;
  const box=$('#toasts');
  for(const old of box.querySelectorAll('[data-welcome]')) old.remove();
  box.appendChild(d);
  if(protectedHome){
    d.dataset.welcome='1';
    d.style.width='max-content'; d.style.maxWidth='calc(100vw - 36px)';
    // Measure the visible home, not the sign-in form. Only use a genuine low gap.
    const place=()=>{
      if(!d.isConnected || !$('#scHome').classList.contains('on')){ finish(); return; }
      const vh=window.visualViewport?.height||innerHeight;
      const h=d.getBoundingClientRect().height+12; // shadow and entry animation
      const blocked=[...document.querySelectorAll('.topbar,.navstrip,#scHome > .hero,#scHome > .panel,footer')]
        .map(el=>el.getBoundingClientRect()).filter(r=>r.height>0&&r.bottom>0&&r.top<vh)
        .sort((a,b)=>b.bottom-a.bottom);
      let end=vh-8;
      for(const r of blocked){
        if(end-Math.max(r.bottom+6,vh*.5)>=h) break;
        end=Math.min(end,r.top-6);
      }
      if(end-h<vh*.5){ finish(); return; }
      box.style.bottom=Math.ceil(innerHeight-end+10)+'px';
    };
    const finish=()=>{ d.remove(); removeEventListener('scroll',place); removeEventListener('resize',place); window.visualViewport?.removeEventListener('resize',place); };
    place();
    if(d.isConnected){
      addEventListener('scroll',place,{passive:true}); addEventListener('resize',place);
      window.visualViewport?.addEventListener('resize',place);
      setTimeout(finish,ms||1500);
    }
    return;
  }
  /* a toast must never cover something tappable: sit it in the tallest band of the screen that no
     control occupies. If the message is too tall for any free band, fall back to just above the
     lowest control. */
  try{
    const vh=window.innerHeight;
    const rects=[];
    document.querySelectorAll('button,.btn,[role=button],input,select,textarea,a[href]').forEach(el=>{
      if(el.offsetParent===null) return;
      const r=el.getBoundingClientRect();
      if(r.height<=0 || r.bottom<=0 || r.top>=vh) return;
      rects.push([Math.max(0,r.top-6), Math.min(vh,r.bottom+6)]);
    });
    rects.sort((a,b)=>a[0]-b[0]);
    const bands=[]; let cur=8;
    for(const seg of rects){ if(seg[0]>cur) bands.push([cur,seg[0]]); if(seg[1]>cur) cur=seg[1]; }
    if(cur<vh-8) bands.push([cur,vh-8]);
    const h=Math.max(28, d.getBoundingClientRect().height || 44);
    /* stay as low on the screen as a free band allows: the lowest band that fits wins */
    bands.sort((a,b)=>b[0]-a[0]);
    let best=bands.find(b=>b[1]-b[0]>=h);
    if(!best){ bands.sort((a,b)=>(b[1]-b[0])-(a[1]-a[0])); best=bands[0]; }
    if(best && best[1]-best[0]>=h){
      const mid=(best[0]+best[1])/2;
      box.style.bottom=Math.round(vh-mid-h/2)+'px';
    }else{
      let lowTop=0;
      document.querySelectorAll('button,.btn,[role=button],input,select,textarea').forEach(el=>{
        if(el.offsetParent===null) return;
        const r=el.getBoundingClientRect();
        if(r.height<=0 || r.top>=vh || r.bottom<=0) return;
        if(r.top>lowTop) lowTop=r.top;
      });
      box.style.bottom = lowTop>0 ? Math.max(8, vh-lowTop+8)+'px' : '8px';
    }
  }catch(e){}
  setTimeout(()=>d.remove(),ms||2600);
}
let OFFLINE=false;
function netPill(on){
  let p=document.getElementById('netPill');
  if(!on){ if(p) p.remove(); return; }
  if(!p){
    p=document.createElement('div'); p.id='netPill';
    p.style.cssText='position:fixed;top:8px;left:50%;transform:translateX(-50%);z-index:99;background:#8a3b32;color:#f5efe3;font:600 12px/1.5 "Baloo Bhaijaan 2",sans-serif;padding:6px 12px;border-radius:999px;border:2px solid #0e1a2b;text-align:center';
    p.textContent='النت قطع — الطيارة ماشية بوقت الرحلة';
    document.body.appendChild(p);
  }
}
window.addEventListener('offline',()=>{
  OFFLINE=true; netPill(true);
  toast('النت قطع — الطيارة ماشية بوقت الرحلة، وهنزامن نفسها أول ما يرجع',5200);
});
window.addEventListener('online',()=>{
  if(!OFFLINE) return;
  OFFLINE=false; netPill(false);
  toast('رجع النت — بنجيب نفس مكان الرحلة',3200);
  Promise.resolve().then(()=>{ try{ rideRefresh(); }catch(e){} try{ loadCrew(); }catch(e){} })
    .then(()=>{ try{ if(RIDE.id&&RIDE.joined) syncToRide(); }catch(e){} })
    .catch(()=>{});
});
function fmt(s){s=Math.max(0,Math.ceil(s));const m=Math.floor(s/60),ss=s%60;
  return String(m).padStart(2,'0')+':'+String(ss).padStart(2,'0');}
function ar(n){return String(n)}
function pl(n,one,two,few){ n=Math.abs(Math.round(Number(n)||0)); if(n===2) return two; if(n>=3&&n<=10) return few; return one; }
function cl(n,one,two,few){ return ar(n)+' '+pl(n,one,two,few); }
function MINS(n){ return cl(n,'دقيقة','دقيقتين','دقايق'); }
function STOPS(n){ return cl(n,'محطة','محطتين','محطات'); }
function RIDES(n){ return cl(n,'رحلة','رحلتين','رحلات'); }
function minsLab(m,trips){ m=Number(m)||0; if(m>0) return ar(m); /* "<1" must be one isolated LTR run, or RTL renders it as "1<" */ return (Number(trips)>0)?'\u2066<1\u2069':'0'; }

/* ---- route cards ---- */
function repaintRouteCards(){
  const list=document.querySelectorAll('#routeList .route');
  for(let i=0;i<list.length;i++){
    const b=list[i], cv=b.querySelector('canvas'); if(!cv) continue;
    const r=ROUTES.filter(function(x){return x.id===b.dataset.id;})[0];
    if(r) paintRouteCard(cv,r,b.classList.contains('sel'));
  }
}
function buildRoutes(){
  const wrap=$('#routeList'); wrap.innerHTML='';
  ROUTES.forEach((r,i)=>{
    const b=document.createElement('button'); b.className='route'+(i===0?' sel':'');
    b.dataset.id=r.id;
    const cv=document.createElement('canvas'); cv.width=160; cv.height=72;
    b.appendChild(cv);
    const meta=document.createElement('div'); meta.className='meta';
    meta.innerHTML='<div class="r1" dir="rtl"><span class="route-place">'+esc(r.from)+'</span><span class="route-destination"><span aria-hidden="true">←</span><span class="sr-only"> إلى </span><span class="route-place">'+esc(r.to)+'</span></span></div><div class="r2">'+esc(r.tag)+'</div><div class="r2"><span class="keep">'+ar(r.stops.length)+' محطات</span></div>';
    b.appendChild(meta);
    
    b.onclick=()=>{S.route=r;[...wrap.children].forEach(c=>c.classList.remove('sel'));b.classList.add('sel');
      paintRouteCard(cv,r,true); buildLens(); toast('اتجاه: '+r.from+' → '+r.to+' · '+routeMins(r)+' دقيقة');};
    wrap.appendChild(b);
    paintRouteCard(cv,r,i===0);
  });
  /* one source of truth: the highlighted card is always the route in S.route */
  try{
    const cur=(typeof S!=='undefined'&&S.route)?S.route.id:ROUTES[0].id;
    [...wrap.children].forEach(function(c){ const on=c.dataset.id===cur; c.classList.toggle('sel',on); const cv=c.querySelector('canvas'); const rr=ROUTES.filter(function(x){return x.id===c.dataset.id;})[0]; if(cv&&rr) paintRouteCard(cv,rr,on); });
    if(typeof buildLens==='function') buildLens();
  }catch(e){}
}
function paintRouteCard(cv,r,sel){
  /* one clean illustrated scene per route: sky, horizon haze, landmark silhouette, plane, contrail */
  const dpr=Math.min(3,Math.max(2,window.devicePixelRatio||2));
  const cw=cv.clientWidth||160;
  const BW=Math.round(cw*dpr), BH=Math.round(cw*(72/160)*dpr);
  if(cv.width!==BW||cv.height!==BH){ cv.width=BW; cv.height=BH; }
  const x=cv.getContext('2d');
  x.setTransform(BW/160,0,0,BW/160,0,0);
  x.imageSmoothingEnabled=true;
  const W=160,H=72, theme=r.theme||'desert';
  const sky = theme==='sea'   ? ['#061424','#0d2a42','#1b5b73','#57a2ae']
            : theme==='coast' ? ['#081226','#16304e','#3b6480','#c99a6a']
                              : ['#0a1424','#1f3352','#6b4a41','#e0a061'];
  const g=x.createLinearGradient(0,0,0,H);
  sky.forEach((c,i)=>g.addColorStop(i/(sky.length-1),c));
  x.fillStyle=g; x.fillRect(0,0,W,H);
  // stars only in the upper sky
  for(const st of STARS){ if(st.y>20) continue; x.fillStyle='rgba(255,246,226,.55)'; x.fillRect(Math.round(st.x*.33),Math.round(st.y*.36),1,1); }
  // sun with a soft halo, sitting on the horizon
  const sunX=theme==='sea'?40:(theme==='coast'?62:58), sunY=46;
  const halo=x.createRadialGradient(sunX,sunY,2,sunX,sunY,22);
  halo.addColorStop(0,'rgba(255,222,160,.55)'); halo.addColorStop(1,'rgba(255,222,160,0)');
  x.fillStyle=halo; x.beginPath(); x.arc(sunX,sunY,22,0,Math.PI*2); x.fill();
  x.fillStyle='rgba(255,232,182,.95)'; x.beginPath(); x.arc(sunX,sunY,5.5,0,Math.PI*2); x.fill();
  // horizon haze so the ground meets the sky instead of cutting it
  const haze=x.createLinearGradient(0,50,0,60);
  haze.addColorStop(0,'rgba(255,214,160,.28)'); haze.addColorStop(1,'rgba(255,214,160,0)');
  x.fillStyle=haze; x.fillRect(0,50,W,10);
  // ground
  if(theme==='sea'){
    x.fillStyle='#0e3247'; x.fillRect(0,56,W,H-56);
    for(let i=0;i<12;i++){ const y=58+((i*3)%12); x.fillStyle='rgba(150,232,238,'+(0.10+((i%3)*0.06))+')'; x.fillRect((i*17)%W,y,9,1); }
  } else if(theme==='coast'){
    x.fillStyle='#0d2438'; x.fillRect(0,57,W,H-57);
    x.fillStyle='#123049'; x.fillRect(0,57,W,3);
    x.fillStyle='#0a1a2a'; x.fillRect(0,64,W,H-64);
  } else {
    x.fillStyle='#c08a52'; x.fillRect(0,57,W,H-57);
    x.fillStyle='#a06d3c'; x.beginPath(); x.moveTo(0,62); x.quadraticCurveTo(52,57,96,61); x.quadraticCurveTo(130,64,160,60); x.lineTo(160,H); x.lineTo(0,H); x.closePath(); x.fill();
    x.fillStyle='#8a5a2c'; x.beginPath(); x.moveTo(0,67); x.quadraticCurveTo(60,63,110,66); x.quadraticCurveTo(140,68,160,65); x.lineTo(160,H); x.lineTo(0,H); x.closePath(); x.fill();
  }
  // landmark silhouette: recognisable, two tone, sitting on the ground line
  const lm = theme==='sea' ? 'reef' : (theme==='coast' ? 'coast' : 'pyramids');
  drawSceneLandmark(x, lm, 104, 57, 1);
  if(theme==='coast'){ /* the corniche looks out on the sea: water sits in front */
    x.fillStyle='#0b2b3d'; x.fillRect(0,63,W,H-63);
    x.fillStyle='#0f3a4f'; x.fillRect(0,63,W,1);
    for(let i=0;i<9;i++){ const y=66+((i*3)%6); x.fillStyle='rgba(150,232,238,'+(0.08+((i%3)*0.05))+')'; x.fillRect((i*19)%W,y,8,1); }
  }
  // plane flies right, so the contrail trails behind it to the left and fades out
  drawScenePlane(x, 84, 15, 0.82);
  const arc=x.createLinearGradient(16,29,84,17);
  arc.addColorStop(0,'rgba(255,236,206,0)');
  arc.addColorStop(.55, sel?'rgba(255,214,150,.35)':'rgba(255,236,206,.22)');
  arc.addColorStop(1, sel?'rgba(255,208,140,.8)':'rgba(255,236,206,.5)');
  x.strokeStyle=arc; x.lineWidth=1.3; x.setLineDash([4,4]);
  x.beginPath(); x.moveTo(18,25); x.quadraticCurveTo(54,22,82,17.5); x.stroke(); x.setLineDash([]);
  // vignette keeps the card from looking flat
  const vg=x.createRadialGradient(W*0.5,H*0.45,H*0.25,W*0.5,H*0.5,H*0.95);
  vg.addColorStop(0,'rgba(0,0,0,0)'); vg.addColorStop(1,'rgba(2,6,12,.45)');
  x.fillStyle=vg; x.fillRect(0,0,W,H);
  if(sel){ x.strokeStyle='rgba(255,196,92,.95)'; x.lineWidth=2; x.strokeRect(1,1,W-2,H-2); }
}
function drawScenePlane(x,cx,cy,k){
  x.save(); x.translate(cx,cy); x.scale(k,k);
  x.fillStyle='#eef3f7';
  // fuselage
  x.beginPath(); x.moveTo(0,0); x.quadraticCurveTo(10,-3.2,26,-1.6); x.quadraticCurveTo(30,-1.2,30,0.4); x.quadraticCurveTo(30,2.2,24,2.6); x.lineTo(6,2.6); x.quadraticCurveTo(1,2.4,0,0); x.closePath(); x.fill();
  // swept wing
  x.fillStyle='#d9e4ee';
  x.beginPath(); x.moveTo(12,1.2); x.lineTo(20,-7.5); x.lineTo(23.5,-7.5); x.lineTo(18,1.6); x.closePath(); x.fill();
  x.beginPath(); x.moveTo(12,2.4); x.lineTo(17,9); x.lineTo(20.5,9); x.lineTo(16.5,2.6); x.closePath(); x.fill();
  // tail
  x.fillStyle='#c9d6e2';
  x.beginPath(); x.moveTo(1.5,0); x.lineTo(3.2,-5.4); x.lineTo(6,-5.4); x.lineTo(5,0.6); x.closePath(); x.fill();
  // windows and a warm nose light
  x.fillStyle='rgba(90,120,150,.75)';
  for(let i=0;i<5;i++) x.fillRect(9+i*3.4,0.2,1.6,1.1);
  x.fillStyle='rgba(255,214,150,.95)'; x.fillRect(28.4,-0.6,1.6,1.4);
  x.restore();
}
function drawSceneLandmark(x,kind,cx,base,k){
  x.save(); x.translate(cx,base); x.scale(k,k);
  if(kind==='pyramids'){
    const pyr=(px,pw,ph,lit,shade)=>{
      x.fillStyle=lit; x.beginPath(); x.moveTo(px,0); x.lineTo(px+pw*0.5,-ph); x.lineTo(px+pw,0); x.closePath(); x.fill();
      x.fillStyle=shade; x.beginPath(); x.moveTo(px+pw*0.5,-ph); x.lineTo(px+pw,0); x.lineTo(px+pw*0.62,0); x.closePath(); x.fill();
    };
    pyr(-30,26,17,'#e8b877','#a97a44');
    pyr(6,20,13,'#dcaa6b','#9d7140');
    pyr(-6,14,9,'#c99a60','#8c6338');
  } else if(kind==='reef'){
    /* شرم الشيخ: coral heads sitting on the sand and a dhow under its lateen sail */
    const coral=(px,w,h,col)=>{ x.fillStyle=col; x.beginPath(); x.moveTo(px-w/2,0); x.quadraticCurveTo(px-w/2,-h,px,-h); x.quadraticCurveTo(px+w/2,-h,px+w/2,0); x.closePath(); x.fill(); };
    coral(-19,17,11,'#2f8f7a'); coral(-3,13,7,'#3fa98f'); coral(9,10,5,'#2f8f7a');
    x.fillStyle='#0f3a4f'; x.fillRect(-26,-1,52,1);
    x.fillStyle='#c9a866'; x.beginPath(); x.moveTo(18,0); x.lineTo(34,0); x.lineTo(32,-3); x.lineTo(20,-3); x.closePath(); x.fill();
    x.fillStyle='#f5efe3'; x.beginPath(); x.moveTo(27,-3); x.lineTo(27,-19); x.lineTo(35,-6); x.closePath(); x.fill();
    x.fillStyle='#c9a866'; x.fillRect(26,-19,1.4,16);
  } else if(kind==='sea'){
    // lighthouse with a beam
    x.fillStyle='#dfe7ee'; x.beginPath(); x.moveTo(-6,0); x.lineTo(-3.4,-26); x.lineTo(3.4,-26); x.lineTo(6,0); x.closePath(); x.fill();
    x.fillStyle='#b9c6d2'; x.fillRect(-4.4,-18,8.8,2); x.fillRect(-4.9,-11,9.8,2); x.fillRect(-5.4,-5,10.8,2);
    x.fillStyle='#f4d9a0'; x.fillRect(-3.2,-30,6.4,4);
    x.fillStyle='#c8d4df'; x.beginPath(); x.moveTo(-4.6,-30); x.lineTo(0,-35); x.lineTo(4.6,-30); x.closePath(); x.fill();
    const bg=x.createLinearGradient(0,-29,22,-29);
    bg.addColorStop(0,'rgba(255,240,200,.6)'); bg.addColorStop(1,'rgba(255,240,200,0)');
    x.fillStyle=bg; x.beginPath(); x.moveTo(0,-29); x.lineTo(22,-25.5); x.lineTo(22,-32.5); x.closePath(); x.fill();
  } else {
    // corniche: two towers and a palm
    x.fillStyle='#123049'; x.fillRect(-26,-18,12,18);
    x.fillStyle='#0d2438'; x.fillRect(-12,-26,10,26);
    x.fillStyle='#e9c98a'; for(let i=0;i<4;i++){ x.fillRect(-24,-15+i*4,2,1.6); x.fillRect(-10,-23+i*5,2,1.6); }
    x.strokeStyle='#245a63'; x.lineWidth=1.6; x.beginPath(); x.moveTo(11,0); x.quadraticCurveTo(13,-8,16,-12); x.stroke();
    x.fillStyle='#1d5a55';
    const fx=16, fy=-12;
    for(let i=0;i<5;i++){
      const a=(-160+i*32)*Math.PI/180, len=8.6;
      const ex=fx+Math.cos(a)*len, ey=fy+Math.sin(a)*len*0.5;
      x.beginPath(); x.moveTo(fx,fy);
      x.quadraticCurveTo(fx+Math.cos(a)*len*0.6, fy+Math.sin(a)*len*0.5*0.6-2.2, ex, ey);
      x.quadraticCurveTo(fx+Math.cos(a)*len*0.55, fy+Math.sin(a)*len*0.5*0.55+1.5, fx, fy);
      x.closePath(); x.fill();
    }
  }
  x.restore();
}
/* ---- lengths ---- */
function buildLens(){
  const wrap=$('#lenRow'); wrap.innerHTML='';
  S.mins=routeMins(S.route);
  const box=document.createElement('div'); box.className='lenbox';
  box.innerHTML='<b><span class="num">'+ar(S.mins)+'</span> دقيقة</b><span>وقت الطيران الحقيقي · '+
    S.route.from+' → '+S.route.to+' ('+ar(S.route.realMin)+' دقيقة طيران)</span>'+
    '<em>الراحة عند المحطات بس · 10 دقايق على الأكثر للمحطة</em>';
  wrap.appendChild(box);
}
function routeMins(r){ return Math.round(((r&&r.realMin)||60)); }
/* ---- crew + path ---- */
function updateFriendsHint(){
  const c0=$('#joinableChk'); if(c0 && !c0.__wired){ c0.__wired=1; c0.addEventListener('change',updateFriendsHint); }
  const h=$('#friendsHint'); if(!h) return;
  const chk=$('#joinableChk');
  const open=chk?!!chk.checked:true;
  const host=(RIDE&&RIDE.id)?((RIDE.by&&AUTH.user&&RIDE.by===AUTH.user.username)?'إنت المضيف':('المضيف '+RIDE.by)):'إنت المضيف';
  h.textContent=(open?'مفتوحة لصحابك':'مقفولة عن صحابك')+' · '+host;
}
function seatAvatar(m){
  const me=(AUTH.user&&AUTH.user.username)||'';
  if(m && m.username===me && AUTH.user && AUTH.user.avatar) return AUTH.user.avatar;
  return (m&&m.avatar)||'pilot';
}
function buildCrew(){
  const c=$('#crew'); c.innerHTML='';
  if(RIDE.id && RIDE.members.length){
    const me=(AUTH.user&&AUTH.user.username)||'';
    RIDE.members.slice(0,10).forEach(m=>{
      const d=document.createElement('div'); d.className='seat crewseat'+(m.username===me?' me':'');
      d.title=(m.name||m.username)+' · راكب في الرحلة';
      const cv=document.createElement('canvas'); cv.width=24; cv.height=24;
      drawAvatar(cv, seatAvatar(m), 24); d.appendChild(cv);
      const nm=document.createElement('span'); nm.className='seatnm'; nm.textContent=m.username; d.appendChild(nm);
      c.appendChild(d);
    });
    for(let i=RIDE.members.length;i<10;i++){
      const d=document.createElement('div'); d.className='seat lock'; d.title='مكان فاضي في الرحلة';
      const cv=document.createElement('canvas'); cv.width=24; cv.height=24;
      const x=cv.getContext('2d'); x.fillStyle='#294664'; x.fillRect(6,6,12,12);
      drawText(x,'+',9,7,1,'#7994af'); d.appendChild(cv); c.appendChild(d);
    }
    const ft=$('#friendsTxt'); if(ft) ft.textContent=ar(RIDE.members.length)+' من 10 في الرحلة';
    return;
  }
  const crew=(CREW&&CREW.crew)?CREW.crew.members:null;
  if(crew&&crew.length){
    crew.slice(0,10).forEach(m=>{
      const d=document.createElement('div'); d.className='seat crewseat'; d.title=m.name+' @'+m.username;
      const cv=document.createElement('canvas'); cv.width=24; cv.height=24;
      drawAvatar(cv, seatAvatar(m), 24); d.appendChild(cv);
      const nm=document.createElement('span'); nm.className='seatnm'; nm.textContent=m.username; d.appendChild(nm);
      if(m.username===(AUTH.user&&AUTH.user.username)) d.classList.add('me');
      c.appendChild(d);
    });
    if(crew.length<10){
      const d=document.createElement('div'); d.className='seat lock'; d.title='مكان فاضي في الشلة';
      const cv=document.createElement('canvas'); cv.width=24; cv.height=24;
      const x=cv.getContext('2d'); x.fillStyle='#294664'; x.fillRect(6,6,12,12);
      drawText(x,'+',9,7,1,'#7994af'); d.appendChild(cv); c.appendChild(d);
    }
    const ft=$('#friendsTxt'); if(ft) ft.textContent=crew.length+' من 10';
    return;
  }
  FRIENDS.forEach((f,i)=>{
    const d=document.createElement('div'); d.className='seat'; d.title='صاحب في الرحلة';
    const cv=document.createElement('canvas'); cv.width=24;cv.height=24;
    cv.getContext('2d').drawImage(f,0,0); d.appendChild(cv); c.appendChild(d);
  });
  const d=document.createElement('div'); d.className='seat lock'; d.title='مكان للصحاب — قريباً';
  const cv=document.createElement('canvas'); cv.width=24;cv.height=24;
  const x=cv.getContext('2d'); x.fillStyle='#294664'; x.fillRect(6,6,12,12);
  drawText(x,'?',9,8,1,'#7994af'); d.appendChild(cv); c.appendChild(d);
}
function buildPath(){
  const p=$('#path'); p.innerHTML='';
  const rail=document.createElement('div'); rail.className='rail'; p.appendChild(rail);
  const fill=document.createElement('div'); fill.className='railfill'; fill.id='railfill';
  fill.style.width='0%'; p.appendChild(fill);
  S.route.stops.forEach((s,i)=>{
    const d=document.createElement('div'); d.className='stop'; d.dataset.i=i;
    d.style.left=(s.f*100)+'%';
    const n=document.createElement('div'); n.className='node'; d.appendChild(n);
    const nm=document.createElement('div'); nm.className='nm'; nm.textContent=s.n; d.appendChild(nm);
    p.appendChild(d);
  });
  const mk2=document.createElement('canvas'); mk2.className='planemk'; mk2.id='planemk';
  mk2.width=68;mk2.height=36;
  const mx=mk2.getContext('2d'); mx.imageSmoothingEnabled=false; mx.drawImage(PLANE_MARK,0,0);
  p.appendChild(mk2);
}

/* ============ cabin view ============ */
const cabinCv=document.getElementById('cabin'), cbx=cabinCv.getContext('2d');
cbx.imageSmoothingEnabled=false;
function rrect(x,px,py,w,h,r,col){
  x.fillStyle=col;
  for(let i=0;i<h;i++){const k=Math.min(i,h-1-i,r),ins=r-k;x.fillRect(px+ins,py+i,w-ins*2,1);}
}
const CAB={
  ceilD:'#0e1a2b', ceil:'#16263d', ceilL:'#1e3350',
  bin:'#22405a', binHi:'#2f5876', binLo:'#16263d', binTop:'#28496a',
  wallD:'#122032', wall:'#1b2e45', wallHi:'#243c57', wallLit:'#31546f',
  trim:'#0e1a2b', trimHi:'#2f5876',
  seatD:'#0f1d2e', seat:'#1e3350', seatM:'#28456a', seatL:'#35597f', seatHi:'#4a7ba6',
  carpet:'#0c1725', carpetHi:'#16263d', runner:'#3a2a12', runnerHi:'#6b4a1c', runnerLo:'#241a0c',
  gold:'#f2a93b', cream:'#f5efe3'
};
const SKINS=['#f0b98a','#c98b5e','#e8a878'];
const HAIRS=['#2c1a33','#5b2b1f','#1b2440'];
const SHIRTS=['#4fb6e8','#48d6ab','#e07fa8'];
const SHIRTD=['#2f7fa8','#2a9c7c','#a8527a'];
const PANTS=['#2b3550','#3a2b45','#2f3a44'];
/* seated passenger: 26 wide, head at (px,py), sits down to py+56 */
function cabinPerson(x,px,py,i,reading){
  const sk=SKINS[i], hr=HAIRS[i], sh=SHIRTS[i], shd=SHIRTD[i], pt=PANTS[i];
  x.fillStyle='rgba(0,0,0,.22)'; x.fillRect(px+4,py+30,18,26);          // body shadow on seat
  // thighs
  x.fillStyle=pt; x.fillRect(px+3,py+34,20,14);
  x.fillStyle='rgba(255,255,255,.06)'; x.fillRect(px+3,py+34,20,1);
  x.fillStyle='rgba(0,0,0,.28)'; x.fillRect(px+3,py+45,20,3);
  // torso
  x.fillStyle=sh;  x.fillRect(px+4,py+15,18,20);
  x.fillStyle=shd; x.fillRect(px+19,py+15,3,20); x.fillRect(px+4,py+32,18,3);
  x.fillStyle='rgba(255,255,255,.16)'; x.fillRect(px+4,py+15,18,1);
  x.fillStyle='rgba(0,0,0,.12)'; x.fillRect(px+12,py+17,1,15);
  // arms
  x.fillStyle=shd; x.fillRect(px+1,py+17,3,17); x.fillRect(px+22,py+17,3,17);
  x.fillStyle=sk;  x.fillRect(px+1,py+32,3,4); x.fillRect(px+22,py+32,3,4);
  // neck
  x.fillStyle=sk; x.fillRect(px+10,py+11,6,5);
  x.fillStyle='rgba(0,0,0,.20)'; x.fillRect(px+10,py+13,6,3);
  // head
  x.fillStyle=sk;   x.fillRect(px+7,py+1,12,12);
  x.fillStyle='rgba(255,255,255,.10)'; x.fillRect(px+7,py+1,12,2);
  x.fillStyle='rgba(0,0,0,.14)'; x.fillRect(px+17,py+3,2,10);
  x.fillStyle=sk; x.fillRect(px+6,py+5,1,4); x.fillRect(px+19,py+5,1,4);
  // hair
  x.fillStyle=hr; x.fillRect(px+7,py,12,3); x.fillRect(px+6,py+1,1,6); x.fillRect(px+19,py+1,1,6);
  if(i===1){x.fillRect(px+8,py-1,10,2);x.fillRect(px+6,py,2,3);x.fillRect(px+18,py,2,3);}
  if(i===2){x.fillRect(px+6,py,14,2);x.fillRect(px+5,py+2,2,3);}
  // face
  x.fillStyle='#1a242e'; x.fillRect(px+10,py+6,2,2); x.fillRect(px+15,py+6,2,2);
  x.fillStyle='rgba(255,255,255,.8)'; x.fillRect(px+10,py+6,1,1); x.fillRect(px+15,py+6,1,1);
  x.fillStyle='rgba(0,0,0,.25)'; x.fillRect(px+11,py+4,1,1); x.fillRect(px+16,py+4,1,1);
  x.fillStyle='#8d5a3c'; x.fillRect(px+12,py+9,3,1);
  x.fillStyle='rgba(255,120,120,.18)'; x.fillRect(px+8,py+7,2,2); x.fillRect(px+17,py+7,2,2);
  /* --- fine grid: brows, nose, lip line, hair sheen, collar, folds --- */
  x.fillStyle='rgba(0,0,0,.34)'; x.fillRect(px+10,py+3.5,2,0.5); x.fillRect(px+15,py+3.5,2,0.5);
  x.fillStyle='rgba(255,255,255,.55)'; x.fillRect(px+11,py+6.5,0.5,0.5); x.fillRect(px+16,py+6.5,0.5,0.5);
  x.fillStyle='rgba(0,0,0,.15)'; x.fillRect(px+13,py+7.5,0.5,1.5);
  x.fillStyle='rgba(0,0,0,.28)'; x.fillRect(px+12,py+9.5,3,0.5);
  x.fillStyle='rgba(255,255,255,.12)'; x.fillRect(px+7,py+2,12,0.5);
  x.fillStyle='rgba(0,0,0,.20)'; x.fillRect(px+8,py+15,10,0.5);
  x.fillStyle='rgba(255,255,255,.16)'; x.fillRect(px+9,py+16,0.5,4);
  x.fillStyle='rgba(0,0,0,.14)'; x.fillRect(px+4,py+24,18,0.5);
  x.fillStyle='rgba(255,255,255,.12)'; x.fillRect(px+1.5,py+18,0.5,10);
  if(reading){
    x.fillStyle=CAB.cream; x.fillRect(px+2,py+36,22,8);
    x.fillStyle='#e6cba4'; x.fillRect(px+2,py+42,22,2);
    x.fillStyle='#c9541f'; x.fillRect(px+12,py+36,2,8);
    x.fillStyle='rgba(120,90,50,.4)'; x.fillRect(px+4,py+38,6,1); x.fillRect(px+16,py+38,6,1);
    x.fillStyle=sk; x.fillRect(px+1,py+34,2,4); x.fillRect(px+23,py+34,2,4);
  }
}
/* one seat, 78 wide, y 136..226 */
function cabinSeat(x,sx){
  x.fillStyle='rgba(0,0,0,.45)'; x.fillRect(sx-3,217,84,11);           // contact shadow
  x.fillStyle='#081018'; x.fillRect(sx+15,208,5,14); x.fillRect(sx+58,208,5,14);
  rrect(x,sx+1,150,76,68,7,CAB.seatD);                                  // shell
  for(let i=0;i<62;i++){                                                // tapered back cushion
    const ins=i<12?Math.round((12-i)*0.45):0;
    x.fillStyle=CAB.seat; x.fillRect(sx+6+ins,158+i,66-ins*2,1);
  }
  x.fillStyle=CAB.seatM; x.fillRect(sx+5,158,4,50); x.fillRect(sx+69,158,4,50);   // wings
  x.fillStyle=CAB.seatHi; x.fillRect(sx+5,158,1,50);
  const sg=x.createLinearGradient(0,156,0,212);                          // light from windows
  sg.addColorStop(0,'rgba(255,200,150,.20)');sg.addColorStop(.4,'rgba(255,190,140,.06)');
  sg.addColorStop(1,'rgba(0,0,0,.32)');
  x.fillStyle=sg; x.fillRect(sx+5,156,68,56);
  x.fillStyle='rgba(0,0,0,.18)'; x.fillRect(sx+27,164,1,46); x.fillRect(sx+50,164,1,46);
  rrect(x,sx+7,135,64,20,5,CAB.seatL);                                  // headrest
  x.fillStyle=CAB.seatHi; x.fillRect(sx+9,136,60,1);
  x.fillStyle='rgba(255,214,170,.30)'; x.fillRect(sx+11,137,56,1);
  x.fillStyle='rgba(0,0,0,.34)'; x.fillRect(sx+8,152,62,4);             // headrest gap
  x.fillStyle='rgba(0,0,0,.16)'; x.fillRect(sx+9,176,60,1);             // tray line
  rrect(x,sx+1,184,11,11,3,CAB.seatD); rrect(x,sx+65,184,13,11,3,CAB.seatD);  // armrests
  x.fillStyle=CAB.seatM; x.fillRect(sx+3,184,8,2); x.fillRect(sx+67,184,9,2);
  x.fillStyle='#081018'; x.fillRect(sx+69,190,7,2);
  rrect(x,sx+4,203,70,13,4,CAB.seatM);                                  // seat pan
  x.fillStyle=CAB.seatL; x.fillRect(sx+6,203,66,2);
  x.fillStyle='rgba(0,0,0,.32)'; x.fillRect(sx+4,212,70,4);
  x.fillStyle=CAB.seatD; x.fillRect(sx+16,207,22,4);                    // life-vest pouch
  x.fillStyle='rgba(255,255,255,.10)'; x.fillRect(sx+16,207,22,1);
  /* --- fine grid: piping, stitching, seams, edge light --- */
  x.fillStyle='rgba(255,255,255,.15)'; x.fillRect(sx+6.5,159,0.5,47);
  x.fillStyle='rgba(255,255,255,.10)'; x.fillRect(sx+70.5,159,0.5,47);
  x.fillStyle='rgba(0,0,0,.20)'; x.fillRect(sx+8,160.5,60,0.5);
  for(let sy=167;sy<206;sy+=6.5){x.fillStyle='rgba(0,0,0,.13)'; x.fillRect(sx+9,sy,60,0.5);}
  x.fillStyle='rgba(255,255,255,.20)'; x.fillRect(sx+8.5,135.5,61,0.5);
  x.fillStyle='rgba(0,0,0,.26)'; x.fillRect(sx+8,148.5,62,0.5);
  x.fillStyle='rgba(255,255,255,.12)'; x.fillRect(sx+2.5,152,0.5,64);
  x.fillStyle='rgba(0,0,0,.26)'; x.fillRect(sx+75.5,152,0.5,64);
  x.fillStyle='rgba(255,255,255,.16)'; x.fillRect(sx+4.5,184.5,7,0.5);
  x.fillStyle='rgba(255,255,255,.16)'; x.fillRect(sx+66.5,184.5,10,0.5);
  x.fillStyle='rgba(0,0,0,.22)'; x.fillRect(sx+5,215.5,68,0.5);
  x.fillStyle='rgba(255,255,255,.10)'; x.fillRect(sx+6.5,203.5,64,0.5);
}
/* window: frame + sunset sky + rim light */
function cabinWindow(x,wx,wy,ww,wh,p,t,idx){
  rrect(x,wx-6,wy-6,ww+12,wh+12,8,'#112030');
  rrect(x,wx-4,wy-4,ww+8,wh+8,7,CAB.trimHi);
  rrect(x,wx-2,wy-2,ww+4,wh+4,6,'#112030');
  const g=x.createLinearGradient(0,wy,0,wy+wh);
  g.addColorStop(0,'#143251');g.addColorStop(.42,'#346290');
  g.addColorStop(.74,'#e8754a');g.addColorStop(1,'#ffcf8a');
  x.fillStyle=g;x.fillRect(wx,wy,ww,wh);
  // one ground line per window: sky above it, ground below it, nothing floating in between
  const hy=wy+Math.round(wh*0.66);
  // sun
  const sunY=hy-Math.round(wh*0.18);
  x.fillStyle='#ffe9a8';x.fillRect(wx+ww*0.60,sunY-1,11,7);
  x.fillStyle='#fff6cf';x.fillRect(wx+ww*0.60+2,sunY,7,5);
  // clouds
  const off=(p*260)%160;
  for(let i=0;i<3;i++){
    const cx2=wx-20+((i*46+off)%(ww+40)), cy=wy+8+i*9;
    x.fillStyle='rgba(255,196,150,.45)';
    x.fillRect(cx2,cy,12,3);x.fillRect(cx2+3,cy-2,7,2);x.fillRect(cx2+8,cy+3,6,1);
  }
  // distant horizon
  x.fillStyle='rgba(90,40,80,.35)';x.fillRect(wx,hy,ww,wy+wh-hy);
  // the place you are over right now, same art as the outside view
  try{
    const st=S.route&&S.route.stops;
    if(st&&st.length){
      const ns=st.length; let kk=ns-2; for(let i=0;i<ns-1;i++){ if(p<st[i+1].f){ kk=i; break; } }
      const f0=st[kk].f,f1=st[kk+1].f,q=Math.min(1,Math.max(0,(p-f0)/((f1-f0)||1)));
      const si=q<0.5?kk:kk+1, prog=q<0.5?1-2*q:2*q-1;
      const a=STATION_ART[st[si].n];
      if(a){
        x.save(); x.beginPath(); x.rect(wx,wy,ww,wh); x.clip();
        x.globalAlpha=0.18; x.fillStyle=a.tint; x.fillRect(wx,wy,ww,wh); x.globalAlpha=1;
        x.fillStyle='rgba(90,40,80,.30)'; x.fillRect(wx,hy,ww,wy+wh-hy);
        /* each window shows its own slice of the same landscape, so four windows read as one view passing by instead of the same stamp repeated */
        const k=typeof idx==='number'?idx:0;
        const wcx=wx+ww*0.5+(k-1.5)*ww*0.42, wby=hy, ws=(ww*1.05)/150;
        drawStationExtras(x,a.lm,wcx,wby,ws,wy+wh-10,t);
        drawLandmark(x,a.lm,wcx,wby,ws);
        x.restore();
      }
    }
  }catch(e){}
  // glass highlight
  x.fillStyle='rgba(255,255,255,.10)';x.fillRect(wx+2,wy+2,ww-4,2);
  x.fillStyle='rgba(255,255,255,.06)';x.fillRect(wx+2,wy+4,6,wh-8);
  // shade
  x.fillStyle='#1b3045';x.fillRect(wx-4,wy-9,ww+8,4);
  x.fillStyle='#294664';x.fillRect(wx-4,wy-9,ww+8,1);
  /* --- fine grid: frame bevel, shade ridges, glass reflection --- */
  x.fillStyle='rgba(255,255,255,.18)';x.fillRect(wx-3.5,wy-5.5,ww+7,0.5);
  x.fillStyle='rgba(0,0,0,.38)';x.fillRect(wx-3.5,wy+wh+4.5,ww+7,0.5);
  x.fillStyle='#0c1826';x.fillRect(wx-4.5,wy-3,0.5,wh+6);
  x.fillStyle='rgba(255,255,255,.12)';x.fillRect(wx-4.5,wy-3,0.5,2);
  x.fillStyle='rgba(255,255,255,.13)';x.fillRect(wx+ww*0.17,wy+1.5,0.5,wh-4);
  x.fillStyle='rgba(255,255,255,.06)';x.fillRect(wx+ww*0.17+1.5,wy+2.5,0.5,wh-7);
  x.fillStyle='rgba(255,233,168,.20)';x.fillRect(wx+ww*0.60-3,sunY-3.5,17,0.5);
  x.fillStyle='rgba(255,246,207,.14)';x.fillRect(wx+ww*0.60-1,sunY+7,13,0.5);
  x.fillStyle='rgba(60,26,54,.30)';x.fillRect(wx,wy+wh-8.5,ww,0.5);
  for(let sr=0;sr<3;sr++){x.fillStyle='rgba(0,0,0,.22)';x.fillRect(wx-4,wy-9+1+sr*0.5,ww+8,0.5);}
}
function renderCabin(x,o){
  const t=o.t,p=o.p,bob=Math.round(Math.sin(t*1.1)*1.2);
  x.save();x.translate(0,bob);
  x.fillStyle=CAB.ceilD;x.fillRect(0,0,480,280);
  // ---- ceiling shell (curved) ----
  x.fillStyle=CAB.ceil;x.beginPath();x.moveTo(0,0);x.lineTo(480,0);x.lineTo(480,30);
  x.quadraticCurveTo(240,16,0,30);x.closePath();x.fill();
  const cg=x.createLinearGradient(0,0,0,32);
  cg.addColorStop(0,'#081018');cg.addColorStop(.55,'#162636');cg.addColorStop(1,'#294664');
  x.fillStyle=cg;x.fillRect(0,0,480,32);
  x.fillStyle='rgba(255,196,92,.10)';x.fillRect(0,7,480,3);
  x.fillStyle='rgba(255,225,180,.22)';x.fillRect(0,8,480,1);
  for(let cx=24;cx<480;cx+=48){x.fillStyle='rgba(0,0,0,.10)';x.fillRect(cx,3,2,13);}
  // ---- overhead bins, slight perspective ----
  for(let i=0;i<5;i++){
    const bx=2+i*96, edge=(i===0||i===4), top=13+Math.round(i*0.8)+(edge?3:0), hh=41-Math.round(i*1.4)-(edge?4:0);
    rrect(x,bx,top,94,hh,4,CAB.bin);
    x.fillStyle=CAB.binTop;x.fillRect(bx+3,top,88,3);
    x.fillStyle=CAB.binHi;x.fillRect(bx+3,top+3,88,2);
    const bg=x.createLinearGradient(0,top+5,0,top+hh);
    bg.addColorStop(0,'rgba(255,255,255,.05)');bg.addColorStop(1,'rgba(0,0,0,.28)');
    x.fillStyle=bg;x.fillRect(bx+3,top+5,88,hh-9);
    x.fillStyle=CAB.binLo;x.fillRect(bx+3,top+hh-4,88,2);
    x.fillStyle='#7191b1';x.fillRect(bx+3,top+hh-2,88,1);
    x.fillStyle='#7191b1';x.fillRect(bx+40,top+hh-12,14,4);
    x.fillStyle='rgba(255,255,255,.35)';x.fillRect(bx+40,top+hh-12,14,1);x.fillStyle='#0d1824';x.fillRect(bx+40,top+hh-8,14,1);
    x.fillStyle='rgba(0,0,0,.34)';x.fillRect(bx,top+hh,94,3);
    x.fillStyle='rgba(0,0,0,.20)';x.fillRect(bx+94,top,2,hh);
  }
  // ---- wall ----
  const wg=x.createLinearGradient(0,52,0,212);
  wg.addColorStop(0,CAB.wallHi);wg.addColorStop(.45,CAB.wall);wg.addColorStop(1,CAB.wallD);
  x.fillStyle=wg;x.fillRect(0,52,480,160);
  x.fillStyle=CAB.trim;x.fillRect(0,52,480,3);
  x.fillStyle=CAB.trimHi;x.fillRect(0,55,480,1);
  for(let i=0;i<7;i++){x.fillStyle='rgba(0,0,0,.10)';x.fillRect(0,74+i*20,480,1);}
  // ---- windows + light spill ----
  for(let i=0;i<4;i++){
    const wx=30+i*117,wy=60,ww=64,wh=44;
    // warm wash around frame
    const rg=x.createRadialGradient(wx+ww/2,wy+wh/2,6,wx+ww/2,wy+wh/2,86);
    rg.addColorStop(0,'rgba(255,186,120,.20)');rg.addColorStop(1,'rgba(255,186,120,0)');
    x.fillStyle=rg;x.fillRect(wx-86,wy-30,ww+172,wh+90);
    cabinWindow(x,wx,wy,ww,wh,p,t,i);
    // light cone down onto the seat below
    const lg=x.createRadialGradient(wx+ww/2,wy+wh+6,3,wx+ww/2,wy+wh+6,64);
    lg.addColorStop(0,'rgba(255,198,136,.20)');lg.addColorStop(.55,'rgba(255,190,130,.09)');
    lg.addColorStop(1,'rgba(255,190,130,0)');
    x.fillStyle=lg;x.fillRect(wx-70,wy+wh-10,ww+140,96);
  }
  // ---- floor + aisle ----
  x.fillStyle=CAB.carpet;x.fillRect(0,208,480,62);
  x.fillStyle=CAB.trimHi;x.fillRect(0,206,480,2);
  x.fillStyle='rgba(0,0,0,.35)';x.fillRect(0,208,480,6);          // wall/floor join
  // runner in slight perspective
  x.fillStyle=CAB.runner;x.beginPath();
  x.moveTo(0,230);x.lineTo(480,236);x.lineTo(480,266);x.lineTo(0,272);x.closePath();x.fill();
  x.fillStyle=CAB.runnerHi;x.fillRect(0,230,480,1);x.fillRect(0,236,480,1);
  for(let ry=240;ry<266;ry+=4){
    x.fillStyle=(ry%8?'rgba(0,0,0,.14)':'rgba(255,196,92,.07)');x.fillRect(0,ry,480,1);
  }
  for(let rx=14;rx<480;rx+=28){x.fillStyle='rgba(0,0,0,.10)';x.fillRect(rx,241,1,23);}
  x.fillStyle='rgba(0,0,0,.18)';x.fillRect(0,262,480,3);
  // carpet texture
  for(let i=0;i<170;i++){
    const rx=(i*97+13)%480, ry=214+((i*53)%48);
    x.fillStyle=(i%3?'rgba(255,255,255,.05)':'rgba(0,0,0,.18)');
    x.fillRect(rx,ry,2,1);
  }
  // ---- seats + passengers ----
  x.save(); x.translate(0,-20);   // lift the row so a floor band shows under the seats
  const seats=[{x:14},{x:102},{x:190},{x:278}];
  const allRiders = (RIDE.id && RIDE.members.length) ? RIDE.members
    : ((typeof CREW!=='undefined' && CREW && CREW.crew) ? CREW.crew.members : []);
  const meU = (typeof AUTH!=='undefined' && AUTH.user) ? AUTH.user.username : '';
  const overflow = allRiders.length > 4 ? allRiders.length-3 : 0;
  const riders = overflow ? allRiders.slice(0,3) : allRiders.slice(0,4);
  if(allRiders.length){
    const mine = riders.filter(r=>r.username===meU)[0];
    const rest = riders.filter(r=>r.username!==meU);
    const order = (mine?[mine]:[]).concat(rest);
    seats.forEach((s,i)=>{
      cabinSeat(x,s.x);
      const r=order[i];
      if(r){
        const isMe = r.username===meU;
        if(isMe){
          const a2=0.40+0.30*Math.sin(t*3);
          x.strokeStyle='rgba(255,196,92,'+a2.toFixed(2)+')';x.lineWidth=2;
          x.strokeRect(s.x+1,134,76,80);
        }
        const av=avatarCache(r.avatar||'pilot',16);
        x.imageSmoothingEnabled=false;
        x.drawImage(av,0,0,16,13,s.x+20,148,42,34);
        x.fillStyle='rgba(0,0,0,.22)'; x.fillRect(s.x+20,180,42,3);
        x.fillStyle='rgba(255,233,199,.35)'; x.fillRect(s.x+22,166,38,2);
      } else if(overflow && i===3){
        // more riders than seats: show the rest as a stack, so seats always add up
        x.fillStyle='#0d1824'; x.fillRect(s.x+14,156,50,40);
        x.fillStyle='#1b2e45'; x.fillRect(s.x+18,160,42,32);
        x.fillStyle='#16263d'; x.fillRect(s.x+14,152,42,30);
        drawText(x,'+'+overflow,s.x+22,160,2,'#f2a93b');
        x.fillStyle='#a8bfd6'; x.font='9px "Noto Sans Arabic",sans-serif'; x.textAlign='center';
        x.fillText('في الرحلة',s.x+39,198); x.textAlign='start';
      } else {
        // empty seat: reads empty at a glance
        x.fillStyle='#16263d'; x.fillRect(s.x+14,152,50,32);
        x.fillStyle='#0f1d2c'; x.fillRect(s.x+14,152,50,4);
        x.setLineDash([4,3]); x.strokeStyle='rgba(121,148,175,.55)'; x.lineWidth=2;
        x.strokeRect(s.x+17,155,44,26); x.setLineDash([]);
        drawText(x,'+',s.x+31,158,2,'rgba(168,191,214,.8)');
        x.fillStyle='rgba(168,191,214,.65)'; x.font='8px "Noto Sans Arabic",sans-serif'; x.textAlign='center';
        x.fillText('فاضي',s.x+39,196); x.textAlign='start';
      }
    });
  } else {
    seats.forEach((s,i)=>{
      cabinSeat(x,s.x);
      if(i===0){
        const a2=0.40+0.30*Math.sin(t*3);
        x.strokeStyle='rgba(255,196,92,'+a2.toFixed(2)+')';x.lineWidth=2;
        x.strokeRect(s.x+1,134,76,80);
        cabinPerson(x,s.x+25,139,2,true);
      } else {
        x.fillStyle='#16263d'; x.fillRect(s.x+14,152,50,32);
        x.fillStyle='#0f1d2c'; x.fillRect(s.x+14,152,50,4);
        x.setLineDash([4,3]); x.strokeStyle='rgba(121,148,175,.55)'; x.lineWidth=2;
        x.strokeRect(s.x+17,155,44,26); x.setLineDash([]);
        drawText(x,'+',s.x+31,158,2,'rgba(168,191,214,.8)');
      }
    });
  }
  x.restore();
  // ---- cockpit door ----
  rrect(x,382,112,90,100,8,'#112030');
  rrect(x,386,116,82,96,7,'#203449');
  x.fillStyle='#294664';x.fillRect(388,118,78,2);
  x.fillStyle='rgba(255,196,140,.20)';x.fillRect(386,118,2,92);
  x.fillStyle='#0d1824';x.fillRect(400,196,52,12);
  x.fillStyle='rgba(255,196,92,.16)';x.fillRect(401,197,50,10);
  x.fillStyle='rgba(0,0,0,.30)';x.fillRect(448,120,20,90);        // door edge shade
  x.fillStyle='#162636';x.fillRect(404,150,44,2);x.fillRect(404,186,44,2);
  rrect(x,406,126,40,26,5,'#0d1824');
  cabinWindow(x,409,129,34,20,p,t,5);
  // captain silhouette
  x.fillStyle='#162636';x.fillRect(412,140,18,8);
  x.fillStyle='#1b2440';x.fillRect(415,136,12,3);
  x.fillStyle='#f0b98a';x.fillRect(415,133,12,7);
  x.fillStyle='#1b2440';x.fillRect(414,131,14,3);x.fillRect(413,133,2,2);x.fillRect(427,133,2,2);
  x.fillStyle='#0d1824';x.fillRect(416,136,10,3);
  x.fillStyle='#63d2ff';x.fillRect(417,137,3,1);
  x.fillStyle='#f2a93b';x.fillRect(424,130,2,1);
  x.fillStyle='rgba(255,196,92,.35)';x.fillRect(404,196,16,2);x.fillRect(404,200,11,2);
  x.fillStyle=CAB.cream;x.fillRect(452,158,3,12);                  // handle
  x.fillStyle='rgba(255,196,92,.30)';x.fillRect(452,158,1,12);
  // ---- signs + seat plate ----
  x.fillStyle=CAB.trim;x.fillRect(0,132,382,3);
  x.fillStyle='rgba(255,255,255,.06)';x.fillRect(0,135,382,1);
  for(let i=0;i<3;i++){const sx=100+i*117;
    rrect(x,sx,102,30,14,2,'#0d1824');
    x.fillStyle='rgba(255,182,46,.20)';x.fillRect(sx+4,105,22,8);
    x.fillStyle='#ffb62e';x.fillRect(sx+12,105,3,8);x.fillRect(sx+10,107,8,4);
    x.fillStyle='rgba(0,0,0,.4)';x.fillRect(sx,114,30,2);
  }
  x.fillStyle='#0d1824';x.fillRect(12,232,68,13);
  x.fillStyle='rgba(255,196,92,.5)';x.fillRect(58,235,16,1);x.fillRect(58,238,10,1);
  x.fillStyle='rgba(255,196,92,.10)';x.fillRect(13,233,66,11);
  drawText(x,'14',16,235,1,'rgba(255,196,92,.95)');
  // ---- warm sunset grade ----
  const wm=x.createLinearGradient(480,0,60,280);
  wm.addColorStop(0,'rgba(255,150,90,.13)');wm.addColorStop(.55,'rgba(255,140,90,.05)');
  wm.addColorStop(1,'rgba(30,16,60,.16)');
  x.fillStyle=wm;x.fillRect(0,0,480,280);
  // ---- depth grade ----
  const vg=x.createRadialGradient(240,150,60,240,150,330);
  vg.addColorStop(0,'rgba(10,6,20,0)');vg.addColorStop(1,'rgba(10,6,20,.55)');
  x.fillStyle=vg;x.fillRect(0,0,480,280);
  const fg=x.createLinearGradient(0,236,0,280);
  fg.addColorStop(0,'rgba(6,14,24,0)');fg.addColorStop(1,'rgba(6,14,24,.55)');
  x.fillStyle=fg;x.fillRect(0,236,480,44);
  x.restore();
}
function drawCabinNow(){
  paintPlaceTag(); renderCabin(cbx,{p:S.p,t:S.t}); }
function setView(v){
  S.view=v;
  document.querySelector('.stage').dataset.view=v;
  document.getElementById('viewBtn').textContent=(v==='cabin')?'شوف الرحلة من بره':'ارجع للكابينة';
}
/* ---- screens ---- */
function showScreen(id){
  document.querySelectorAll('.screen').forEach(s=>s.classList.toggle('on',s.id===id));
  const wr=document.querySelector('.wrap'); if(wr) wr.dataset.auth=(id==='scAuth')?'1':'0';
  window.scrollTo({top:0,behavior:'smooth'});
  if(id==='scAuth') setTimeout(function(){ if(typeof drawAuthHero==='function') drawAuthHero(); const fu=$('#fUser'); if(fu && document.activeElement!==fu) fu.focus(); },30);
  if(id==='scHome') setTimeout(function(){ try{ repaintRouteCards(); updateFriendsHint(); }catch(e){} },40);
}
function resetFlight(){
  S.elapsed=0;S.p=0;S.running=false;S.landed=false;S.started=false;S.lineIdx=0;S.lineAt=S.t;S.breaksUsed={};
  $('#clock').textContent=fmt(S.mins*60);
  $('#hudRoute').textContent=S.route.from+' → '+S.route.to;
  $('#hudStage').textContent='على المدرج';
  $('#sessName').textContent='رحلة '+ar(S.mins)+' دقيقة';
  $('#bubble').textContent='يلا بينا! هنذاكر مع بعض لحد ما نوصل.';
  $('#startBtn').disabled=false; $('#pauseBtn').disabled=true;
  buildPath();
}
const RKEY='sekka.ride';
function saveRide(){
  if(!S.route) return;
  lsSet(RKEY,{f:S.route.from,t:S.route.to,mins:S.mins,el:S.elapsed,run:S.running,view:S.view,at:Date.now(),cb:S.clockBase||0,rs:S.resumedAt||0,bk:S.onBreak?1:0,bs:S.breakStop||'',bu:S.breakUntil||0});
}
function clearRide(){ try{localStorage.removeItem(RKEY);}catch(e){} }
function restoreRide(){
  if(RIDE.id && RIDE.joined) return false;
  const r=ls(RKEY,null); if(!r) return false;
  if(Date.now()-(r.at||0) > 8*3600*1000){ clearRide(); return false; }
  const rt=(typeof ROUTES!=='undefined')?ROUTES.find(x=>x.from===r.f&&x.to===r.t):null;
  if(!rt) return false;
  S.route=rt; S.mins=routeMins(rt);   /* ride length always follows the route's real flight time, even for a ride saved before the fix */
  if(!(r.el>0) || r.el>=S.mins*60){ clearRide(); return false; }
  startFlight(true); S.started=true; S.running=!!r.run;
  const broke=(r.bk&&(r.bu||0)>Date.now());
  if(broke){ S.onBreak=true; S.breakStop=r.bs||''; S.breakUntil=r.bu||0; S.running=false; }
  if(S.running){ S.clockBase=r.cb||r.el; S.resumedAt=Date.now(); S.elapsed=Math.min(S.mins*60,(S.clockBase)+(Date.now()-(r.at||Date.now()))/1000); }
  else { S.clockBase=r.el; S.resumedAt=0; S.elapsed=r.el; }
  S.p=Math.min(1,S.elapsed/(S.mins*60));
  if(S.running){ $('#startBtn').disabled=true; $('#pauseBtn').disabled=false; }
  else if(S.onBreak){ $('#startBtn').disabled=false; $('#pauseBtn').disabled=true; $('#startBtn').textContent='كمّل المذاكرة ▶';
    const left=Math.max(0,Math.round((S.breakUntil-Date.now())/60000));
    $('#bubble').textContent='راحة في '+(S.breakStop||'المحطة')+' — فاضل '+ar(left)+' دقيقة'; }
  setView(r.view==='out'?'out':'cabin');
  return true;
}
async function startFlight(fromRide){
  const epoch=AUTH.epoch;
  resetFlight(); buildCrew(); setView('cabin'); showScreen('scFlight');
  setTimeout(()=>{if(AUTH.epoch===epoch) drawSceneNow();},30);
  if(fromRide) return;
  // never start a new crew ride before we know whether one is already running
  try{ await rideRefresh(); }catch(e){}
  if(!sessionActive(epoch)) return;
  if(RIDE.id && RIDE.joined){ syncToRide(); return; }
  if(RIDE.id && !RIDE.joined){ rideJoinServer(); return; }
  rideStartServer();
}
function beginStudy(){
  if(S.running)return;
  if(S.onBreak){ S.onBreak=false; S.breakUntil=0; RIDE.breakUntil=0; RIDE.breakStop='';
    if(AUTH.token){ rpc('sekka_ride_resume',{p_token:AUTH.token}).then(r=>{ if(r&&r.ride){ rideApply(r.ride); } else if(r&&r.error){ toast('الراحة متسجلتش على السيرفر — جرّب تاني'); } }).catch(e=>{if(e!==SESSION_CHANGED) toast('مش عارف ألغي الراحة على السيرفر');}); } }
  S.running=true; S.started=true;
  S.clockBase=S.elapsed; S.resumedAt=Date.now();
  saveRide();
  $('#startBtn').disabled=true; $('#pauseBtn').disabled=false;
  $('#startBtn').textContent='الرحلة شغالة';
  $('#bubble').textContent='بدأنا! سيب الموبايل واسترخي، وأنا هقود.';
}
function serverElapsed(){
  if(RIDE.id && RIDE.joined && RIDE.startedAt)
    return Math.max(0,Math.min(S.mins*60,(Date.now()-RIDE.startedAt)/1000-(RIDE.breakSecs||0)));
  return null;
}
function nearestStop(){
  /* the rest window opens once the plane has passed a station and stays open for 3.5% of the route,
     so the rest gate and the station count rest on the same condition */
  for(const st of (S.route.stops||[])){
    if(!(st.f>0)) continue;
    const d=S.p-st.f;
    if(d>=0 && d<=0.035) return st;
  }
  return null;
}
const BREAK_MAX_MIN=10;
function pauseStudy(){
  if(S.running && !S.onBreak){
    const st=nearestStop();
    if(!st){
      const nx=S.route.stops.find(x=>x.f>S.p)||S.route.stops[S.route.stops.length-1];
      const minsLeft=Math.max(1,Math.round((nx.f-S.p)*(S.mins||25)));
      toast('الراحة عند المحطات بس — أقرب محطة «'+nx.n+'» لسه حوالي '+MINS(minsLeft));
      return;
    }
    if(st.f===0){ toast('الراحة بعد أول محطة — كمّل لحد «'+((S.route.stops[1]||st).n)+'» الأول'); return; }
    S.breaksUsed=S.breaksUsed||{};
    if(S.breaksUsed[st.n]){ toast('خدت راحة في «'+st.n+'» خلاص — الراحة الجاية في المحطة اللي بعدها'); return; }
    S.breaksUsed[st.n]=1;
    S.onBreak=true; S.breakUntil=Date.now()+BREAK_MAX_MIN*60000; S.breakStop=st.n;
    // share the break with the crew; if the server function is not there yet, the break stays local (old behaviour)
    if(AUTH.token){ Promise.resolve().then(()=>rpc('sekka_ride_break',{p_token:AUTH.token,p_stop:cln(st.n),p_minutes:BREAK_MAX_MIN}))
      .then(r=>{
        if(r&&r.ride){ RIDE.breakStop=r.ride.break_stop||st.n; RIDE.breakUntil=new Date(r.ride.break_until).getTime()||S.breakUntil; broadcastRide(); return; }
        /* the server refused the rest (a rest already here, or too early in the route): undo it on screen and say why */
        if(r&&r.error){
          S.onBreak=false; S.breakUntil=0; S.breakStop=''; S.running=true;
          if(S.breaksUsed) delete S.breaksUsed[st.n];
          if(!S.resumedAt){ S.resumedAt=Date.now(); S.clockBase=S.elapsed; }
          saveRide(); $('#startBtn').disabled=true; $('#pauseBtn').disabled=false;
          $('#bubble').textContent='مفيش راحة هنا — '+({already_rested:'خدت راحة في «'+st.n+'» خلاص',too_early:'الراحة بعد أول محطة',already_resting:'في راحة شغالة دلوقتي'}[r.error]||'السيرفر رفض الراحة');
          toast($('#bubble').textContent);
        }
      })
      .catch(e=>{if(e!==SESSION_CHANGED) toast('الراحة متسجلتش على السيرفر — جرّب تاني');}); }
    S.running=false; { const _se=serverElapsed(); if(_se!=null) S.elapsed=_se; else if(S.resumedAt){ S.elapsed=Math.min(S.mins*60,(S.clockBase||0)+(Date.now()-S.resumedAt)/1000); } }
    S.resumedAt=0; S.clockBase=S.elapsed;
    saveRide(); broadcastRide(); $('#startBtn').disabled=false; $('#pauseBtn').disabled=true;
    $('#bubble').textContent='راحة عند '+st.n+' — 10 دقايق على الأكثر، وبعدها الطيارة تكمّل.';
    $('#startBtn').textContent='كمّل المذاكرة ▶';
    return;
  }
  if(!S.running) return;
  const nx=S.route.stops.find(x=>x.f>S.p)||S.route.stops[S.route.stops.length-1];
  toast('الراحة عند المحطات بس — أقرب محطة «'+nx.n+'»');
}
function land(complete){
  if(S.landing) return;
  S.landing=true; S.landedId=RIDE.id||null;
  S.running=false; clearRide(); S.resumedAt=0;
  /* the server sends mine=true for anyone sitting in the ride, so decide by who started it:
     a member leaving must call leave (his seat frees, the ride keeps flying), never end */
  const _mine=!!(RIDE.by && AUTH.user && RIDE.by===AUTH.user.username);
  const epoch=AUTH.epoch, token=AUTH.token;
  (async function(){
    let ok=false;
    for(let i=0;i<2 && !ok && sessionActive(epoch);i++){
      try{ await rpc(_mine?'sekka_ride_end':'sekka_ride_leave',{p_token:token}); ok=true; }
      catch(e){ if(e===SESSION_CHANGED) return; await new Promise(r=>setTimeout(r,1500)); }
    }
    if(!sessionActive(epoch)) return;
    if(!ok) toast('الرحلة لسه مسجّلة على السيرفر — اضغط هبوط تاني');
    try{ rideApply(null); }catch(e){}
    broadcastRide(); S.landing=false;
  })();
  const mins=Math.round(S.elapsed/60);
  const passed=S.route.stops.filter(s=>S.p>=s.f-0.001).length;
  if(complete){
    pushTrip(S.mins);
    const lh=$('#landHead'); if(lh) lh.textContent='وصلنا';
    $('#landTitle').textContent=S.route.from+' → '+S.route.to;
    $('#landLine').textContent='وصلت بالسلامة. '+MINS(S.mins)+' في الجو من غير توقف — الطيارة هبطت والمحطات كلها عدّت.';
  } else {
    const lh2=$('#landHead'); if(lh2) lh2.textContent='هبوط';
    $('#landTitle').textContent='هبوط بدري · '+S.route.from+' → '+S.route.to;
    /* say exactly what an early landing does and does not count: the ride counts as a ride (here and in
       the crew), the minutes credited are the ones actually flown, and only the stations reached count */
    const _flown=Math.max(0,Math.round(S.elapsed/60));
    const _stops=((S.route&&S.route.stops)||[]).filter((st,i)=>i>0);
    const _got=_stops.filter(st=>S.p>=st.f-0.001).length;
    $('#landLine').textContent='نزلت قبل الآخر. الرحلة دي بتتسجل رحلة في عددك وفي الشلة، بس الدقايق اللي بتتحسب هي اللي طارت ('+ar(_flown)+' من '+ar(S.mins)+')، والمحطات اللي عدّيتها ('+ar(_got)+' من '+ar(_stops.length)+'). المذاكرة اللي عملتها محسوبة.';
    // the screen promises the studied minutes are kept: credit them, without counting a trip
    const studied=Math.max(0,Math.round(S.elapsed/60));
    if(token && studied>0){ rpc('sekka_trip',{p_token:token,p_mins:studied,p_trip:false}).then(r=>{ if(r&&r.user){ AUTH.user=r.user; S.totalMins=(typeof r.user.ride_mins==='number')?r.user.ride_mins:S.totalMins; }
      const sc=document.getElementById('stMins'); if(sc) sc.textContent=String(studied);
      /* the lifetime numbers come from the same place the profile reads them, so the two screens never disagree */
      return refreshMe().then(()=>{if(sessionActive(epoch)) paintLandTotals();}); }).catch(()=>{}); }
  }
  $('#stMins').textContent=String(mins);
  $('#stStops').textContent=String(complete?S.route.stops.length:Math.max(0,passed-1));
  { const t1=document.getElementById('stMinsT'); if(t1) t1.textContent=pl(mins,'دقيقة','دقيقتين','دقايق')+' في الرحلة دي';
    const t3=document.getElementById('stStopsT'); const sv=Number(($('#stStops')||{}).textContent)||0; if(t3) t3.textContent=pl(sv,'محطة','محطتين','محطات')+' في الرحلة دي'; }
  /* stMins and stStops describe the ride that just landed; the account totals are painted from the server */
  paintLandTotals();
  paintStamp(S.trips); paintLogo(); $('#tripsTop').textContent=numLab(S.trips);
  showScreen('scLanded');
  /* the panel paints before the server answers; re-read so an early landing, which the server still counts,
     does not leave the count one ride behind */
  Promise.resolve().then(()=>sessionActive(epoch)&&refreshMe()).then(()=>{if(sessionActive(epoch)) paintLandTotals();}).catch(()=>{});
}
/* ---- hud ---- */
function updateHud(){
  const rem=S.mins*60-S.elapsed;
  $('#clock').textContent=fmt(rem);
  const hn=$('#hudNext');
  if(hn){ const nx=(S.route.stops||[]).find(x=>x.f>S.p+1e-6);
    if(nx&&S.started){ hn.style.display='block'; hn.textContent='«'+nx.n+'» بعد '+MINS(Math.max(1,Math.round((nx.f-S.p)*(S.mins||25)))); }
    else if(hn.style.display!=='none'){ hn.style.display='none'; hn.textContent=''; } }
  $('#tripsTop').textContent=numLab(S.trips);
  const rf=$('#railfill'), pm=$('#planemk');
  if(rf) rf.style.width=(S.p*100).toFixed(1)+'%';
  if(pm) pm.style.left=(S.p*100).toFixed(1)+'%';
  document.querySelectorAll('.stop').forEach(d=>{
    d.classList.toggle('done', S.p>=S.route.stops[+d.dataset.i].f-0.001);
  });
  let stage='على المدرج';
  if(S.p>0.02&&S.p<0.9) stage='في الجو · '+(S.running?'ماشية':'واقفة');
  else if(S.p>=0.9&&S.p<1) stage='بتهبط في '+S.route.to;
  else if(S.p>=1) stage='وصلنا';
  /* the number is progress, so the words must say progress: he covered X%, and the drop station is
     named in the route line above (and again as «بتهبط في …» on the way down) */
  if(S.running) stage=S.p<0.02?'بتقلع من '+S.route.from:(S.p>=0.9?'بتهبط في '+S.route.to:'قطعت <span class="num">'+Math.round(S.p*100)+'%</span> <span class="keep">من الطريق</span>');
  $('#hudStage').innerHTML=stage;
  // encouragement
  if(S.running && S.t-S.lineAt>13){
    S.lineAt=S.t; S.lineIdx=(S.lineIdx+1)%LINES.length;
    const b=$('#bubble'); b.style.opacity=0;
    const epoch=AUTH.epoch;
    setTimeout(()=>{if(sessionActive(epoch)){ b.textContent=breakLine()||lineText(S.lineIdx);b.style.opacity=1; }},180);
  }
}
const sceneCv=$('#scene'), scx=sceneCv.getContext('2d');
scx.imageSmoothingEnabled=false;
function curPlace(){
  const st=S.route.stops; let kk=st.length-2;
  for(let i=0;i<st.length-1;i++){ if(S.p<st[i+1].f){kk=i;break;} }
  const f0=st[kk].f,f1=st[kk+1].f,q=Math.min(1,Math.max(0,(S.p-f0)/((f1-f0)||1)));
  const si=q<0.5?kk:kk+1, n=st[si].n, a=STATION_ART[n]||{};
  return {name:n,mon:a.mon||''};
}
let __ptLast='';
function paintPlaceTag(){
  const t=$('#placeTag'); if(!t)return;
  const c=curPlace(); const sig=c.name+'|'+c.mon;
  if(sig!==__ptLast){ __ptLast=sig; t.querySelector('b').textContent=c.name; t.querySelector('span').textContent=c.mon; }
  t.style.display='block';
}
function drawSceneNow(){
  renderScene(scx,480,320,{p:S.p,t:S.t,theme:S.route.theme,horizon:196,plane:true});
  paintPlaceTag();
}
const heroCv=$('#heroCanvas'), hcx=heroCv.getContext('2d');
hcx.imageSmoothingEnabled=false;
function drawHero(){
  const p=(S.t*0.035)%1;
  renderScene(hcx,480,240,{p,t:S.t,theme:S.route.theme,horizon:176,plane:true,yoff:-62});
  const g=hcx.createLinearGradient(0,110,0,240);
  g.addColorStop(0,'rgba(14,26,43,0)');g.addColorStop(1,'rgba(14,26,43,.96)');
  hcx.fillStyle=g;hcx.fillRect(0,110,480,130);
  /* wordmark is HTML now (crisp Handjet) */
}
/* ---- loop ---- */
let last=performance.now();
S.view='cabin';
function loop(now){
  const dt=Math.min(.06,(now-last)/1000); last=now; S.t+=dt;
  if(S.onBreak){
    const left=Math.round((S.breakUntil-Date.now())/1000);
    if(left<=0){ S.onBreak=false; S.breakUntil=0;
      if(AUTH.token){ rpc('sekka_ride_resume',{p_token:AUTH.token})
        .then(r=>{ if(r&&r.ride){ rideApply(r.ride); } else { RIDE.breakStop=''; RIDE.breakUntil=0; broadcastRide(); if(r&&r.error) toast('الراحة متسجلتش على السيرفر — جرّب تاني'); } })
        .catch(e=>{if(e!==SESSION_CHANGED) toast('النت قطع — الراحة لسه على السيرفر');}); }
      beginStudy(); toast('خلصت الراحة — يلا نكمّل'); }
    else if(left%5===0){ const b=$('#bubble'); if(b&&b.textContent.indexOf('راحة')===0) b.textContent='راحة عند '+(S.breakStop||'المحطة')+' — فاضل '+Math.floor(left/60)+':'+String(left%60).padStart(2,'0'); }
    if(!S._rbb||S.t-S._rbb>1){ S._rbb=S.t; renderRideBanner(); }
  }
  if(S.onBreak){ const bl=breakLine(); if(bl){ const b=$('#bubble'); if(b&&b.textContent!==bl) b.textContent=bl; } }
  if(RIDE.id && RIDE.joined && RIDE.breakUntil){
    const leftMs=RIDE.breakUntil-Date.now();
    if(leftMs>0 && !S.onBreak){
      S.onBreak=true; S.breakUntil=RIDE.breakUntil; S.breakStop=RIDE.breakStop||'المحطة';
      S.running=false; { const _se=serverElapsed(); if(_se!=null) S.elapsed=_se; else if(S.resumedAt){ S.elapsed=Math.min(S.mins*60,(S.clockBase||0)+(Date.now()-S.resumedAt)/1000); } }
      S.resumedAt=0; S.clockBase=S.elapsed;
      const b=$('#bubble'); if(b) b.textContent='راحة في '+S.breakStop+' — الشلة كلها واقفة لحد ما الوقت يخلص.';
    } else if(leftMs<=0 && S.onBreak){
      S.onBreak=false; S.breakUntil=0; beginStudy();
    }
  }
  if(S.running){
    if(RIDE.id && RIDE.joined && RIDE.startedAt){
      // a crew ride runs on the server's start time for everyone
      S.elapsed=serverElapsed();
    }
    else if(S.resumedAt){ S.elapsed=Math.min(S.mins*60,(S.clockBase||0)+(Date.now()-S.resumedAt)/1000); }
    else { S.elapsed+=dt; }
    S.p=Math.min(1,S.elapsed/(S.mins*60));
    if(!S._sv||S.t-S._sv>2){ S._sv=S.t; saveRide(); }
    if(!S._rv||S.t-S._rv>25){ S._rv=S.t; rideRefresh(); }
    if(S.p>=1){ land(true); }
  }
  /* a server ride keeps counting even when the flight screen is not running:
     keep the "you are in a ride" line in step with the server clock */
  if(RIDE.id && RIDE.joined && (!S._rb||S.t-S._rb>1)){ S._rb=S.t; renderRideBanner(); }
  updateHud();
  if($('#scHome').classList.contains('on')) drawHero();
  else if($('#scFlight').classList.contains('on')){ S.view==='cabin'?drawCabinNow():drawSceneNow(); }
  requestAnimationFrame(loop);
}
/* ---- wiring ---- */
['#rideLeaveBtn','#rideLeaveBtn2'].forEach(sel=>{ const b=$(sel); if(b) b.onclick=()=>{ rideLeaveServer(); showScreen('scHome'); setNav('scHome'); }; });
$('#goBtn').onclick=()=>startFlight();
$('#startBtn').onclick=()=>beginStudy();
$('#pauseBtn').onclick=()=>pauseStudy();
$('#landBtn').onclick=async()=>{ if(!S.started&&!S.running){ toast('ابدأ الرحلة الأول'); return; } const ok=await askConfirm('هبوط','هنزّل الطيارة دلوقتي ونسجّل اللي ذاكرته. متأكد؟','هبوط','كمّل'); if(ok) land(false); };
$('#viewBtn').onclick=()=>setView(S.view==='cabin'?'out':'cabin');
$('#againBtn').onclick=()=>startFlight();
$('#homeBtn').onclick=()=>{clearRide();rideEndServer();resetFlight();showScreen('scHome');rideRefresh();};
document.addEventListener('keydown',e=>{
  if(e.key===' '&&$('#scFlight').classList.contains('on')){
    e.preventDefault(); S.running?pauseStudy():beginStudy();
  }
});
/* ---- accounts: username + password on the server (no email anywhere) ---- */
const API='https://tlonjsputkfyeybuwlbo.supabase.co/rest/v1/rpc';
const AKEY='sb_publishable_VlbI1gaxYG0H1Tmoh8LyhQ_3WR0q7rr';
const TKEY='sekka.token';
const BUILD=(function(){try{for(var i=0;i<document.childNodes.length;i++){var n=document.childNodes[i];if(n.nodeType===8){var m=/sekka build:\s*(\d+)/.exec(n.nodeValue||'');if(m)return m[1];}}}catch(e){}return 'dev';})();
const AUTH={token:null,user:null,busy:false,mode:'up',epoch:0,abort:new AbortController()};
const SESSION_CHANGED=Symbol('session changed');
let accountPoll=null, accountMarkup=null, cancelConfirm=null, pushReset=Promise.resolve();
function sessionActive(epoch){ return AUTH.epoch===epoch && !!AUTH.token; }
async function rpc(fn,body){
  const epoch=AUTH.epoch, token=body&&body.p_token;
  const detached=fn==='sekka_logout';
  const entry=detached || fn==='sekka_login' || fn==='sekka_signup';
  if(!entry && (!token || token!==(AUTH.token||tokenGet()))) throw SESSION_CHANGED;
  try {
    const r=await fetch(API+'/'+fn,{method:'POST',headers:{'apikey':AKEY,'Authorization':'Bearer '+AKEY,'Content-Type':'application/json'},body:JSON.stringify(body||{}),...(detached?{}:{signal:AUTH.abort.signal})});
    if(!r.ok) throw new Error('net');
    const result=await r.json();
    if(!detached && epoch!==AUTH.epoch) throw SESSION_CHANGED;
    /* a session the server no longer honours (revoked, expired, deleted) must tear the account
       down the same way the logout button does, wherever the answer arrives */
    if(!detached && result && result.error==='no_session' && epoch===AUTH.epoch) endSession();
    return result;
  } catch(e){ if(!detached && epoch!==AUTH.epoch) throw SESSION_CHANGED; throw e; }
}
const ACCOUNT_CONTENT=[
  'rbLine','rbAv','rjLine','rjAv','rbLine2','rbAv2','rjLine2','rjAv2','friendsHint','crew','stMins','stMinsT','stTrips','stTripsT','stStops','stStopsT','stStreak','landHead','landTitle','landLine','landStops',
  'crewName','crewBadge','crewTrips','crewTripsT','crewMins','crewMinsT','crewCount','crewReqWrap','crewMineReq','crewMembers','crewRides','crewAddWrap','crewListWrap',
  'fSearchWrap','fReqWrap','fListWrap','msgReqWrap','msgFriendWrap','msgCrewWrap','msgReadWrap','msgEmpty','notifText','notifReason','avGrid',
  'admUsersN','admUsersT','admCrewsN','admCrewsT','admTripsN','admTripsT','admMinsN','admMinsT','admUsersCount','admUsersList','admCrewsCount','admCrewsList','admRidesCount','admRidesList',
  'acName','acBadge','acMeta','acMembersN','acTripsN','acTripsT','acMinsN','acMinsT','acLiveN','acMembersCount','acMembersList','acRidesCount','acRidesList',
  'arName','arState','arMeta','arMins','arLeft','arRidersList','cfTitle','cfMsg','toasts'
];
function captureAccountMarkup(){
  if(!accountMarkup) accountMarkup=ACCOUNT_CONTENT.map(id=>document.getElementById(id)).filter(Boolean).map(el=>[el,el.innerHTML,el.className,el.getAttribute('style')]);
}
function removeAccountStorage(){
  try{
    // Pages shares an origin with other projects. Remove Sekka data, not another site's data.
    const keys=Array.from({length:localStorage.length},(_,i)=>localStorage.key(i));
    for(const k of keys) if(k && /^(sekka|skystudy)\./.test(k) && !/^(sekka\.build$|sekka\.pref\.)/.test(k)) localStorage.removeItem(k);
  }catch(e){}
}
function resetAccountState(){
  AUTH.epoch++; AUTH.abort.abort(); AUTH.abort=new AbortController(); AUTH.token=null;
  clearInterval(accountPoll); accountPoll=null;
  clearTimeout(searchTimer); searchTimer=null;
  if(cancelConfirm) cancelConfirm(false);
  if(SB && SBCH){ try{ Promise.resolve(SB.removeChannel(SBCH)).catch(()=>{}); }catch(e){} }
  SBCH=null; SBWAIT=[];
  removeAccountStorage(); window.__rideRestored=false;
  Object.assign(SOC,{friends:[],incoming:[],outgoing:[],search:[],searching:false,q:'',at:0});
  Object.assign(MSG,{reqs:[],friend:[],crew:[],resolved:[],accepted:[],unseen:0,items:[],at:0,gone:[],goneIds:[]});
  Object.assign(CREW,{crew:null,list:[]}); CREWREQ={pending:[],mine:[]};
  Object.assign(ADM,{tab:'users',users:[],crews:[],rides:[],tot:{},q:'',detail:null});
  Object.keys(RIDE).forEach(k=>delete RIDE[k]);
  Object.assign(RIDE,{id:null,members:[],count:0,joined:false,from:'',to:'',mins:0,startedAt:0,by:'',crewList:[],crewFlying:[]});
  Object.keys(S).forEach(k=>delete S[k]);
  Object.assign(S,{route:ROUTES[0],mins:routeMins(ROUTES[0]),running:false,elapsed:0,p:0,landed:false,started:false,trips:null,totalMins:null,lineIdx:0,lineAt:0,t:0,view:'cabin'});
  PUSH_BUSY=false; PUSH_FAIL=null; PUSH_SUBS=null;
  for(const [el,html,cls,style] of accountMarkup||[]){ el.innerHTML=html; el.className=cls; if(style===null) el.removeAttribute('style'); else el.setAttribute('style',style); }
  for(const id of ['fUser','fPass','fName','pNameInput','fSearch','admQ','crewNewName','crewJoinName']) document.getElementById(id).value='';
  $('#crewPrivate').checked=false; $('#joinableChk').checked=true;
  $('#crewMine').hidden=true; $('#crewMine').style.display='none'; $('#crewNone').hidden=false; $('#crewNone').style.display='';
  $('#notifBar').style.display='none'; $('#startBtn').textContent='ابدأ الرحلة ▶'; $('#crewRideBtn').textContent='اركبوا الطيارة ✈️';
  applyUser(null); setNav('scHome'); renderRideBanner(); paintMsgBadge(); resetFlight();
  __ptLast=''; $('#bubble').style.opacity=1; setView('cabin'); buildRoutes();
}
function startAccountPoll(){
  clearInterval(accountPoll);
  const epoch=AUTH.epoch;
  accountPoll=setInterval(()=>{ if(sessionActive(epoch)) loadInbox(false); },60000);
}
async function detachAccountPush(){
  try{
    if(!navigator.serviceWorker) return;
    const reg=await navigator.serviceWorker.getRegistration('./');
    if(!reg || !reg.scope.startsWith(new URL('./',location.href).href)) return;
    if(reg.getNotifications) for(const note of await reg.getNotifications()) note.close();
    const sub=await reg.pushManager.getSubscription(); if(sub) await sub.unsubscribe();
  }catch(e){}
}
function tokenGet(){try{return localStorage.getItem(TKEY)}catch(e){return null}}
function tokenSet(t){try{t?localStorage.setItem(TKEY,t):localStorage.removeItem(TKEY)}catch(e){}}
function applyUser(u){
  AUTH.user=u||null;
  S.trips=(u&&typeof u.ride_trips==='number')?u.ride_trips:null; S.totalMins=(u&&typeof u.ride_mins==='number')?u.ride_mins:null;
  const initial=u?((u.name||u.username||'').trim().charAt(0)||'؟'):'؟';
  const set=(sel,val)=>{const el=$(sel); if(el)el.textContent=val;};
  set('#tripsTop',numLab(S.trips));
  set('#pName',u?u.name:'—'); $('#pUser').innerHTML=u?un(u.username):'—';
  set('#pAv',initial); const cav=$('#chipAv');
  if(cav){
    let cc=cav.querySelector('canvas');
    if(u&&u.avatar){ if(!cc){ cc=document.createElement('canvas'); cc.className='chipcv'; cav.textContent=''; cav.appendChild(cc); } drawAvatar(cc,u.avatar,18); }
    else { if(cc) cc.remove(); cav.textContent=initial; }
  } set('#chipName',u?u.name:'حسابي');
  const _rt=(u&&typeof u.ride_trips==='number')?u.ride_trips:null, _rm=(u&&typeof u.ride_mins==='number')?u.ride_mins:null;
  set('#pTrips',_rt==null?'—':String(_rt)); set('#pMins',(_rt==null||_rm==null)?'—':minsLab(_rm,_rt));
  { const t1=$('#pTripsT'); if(t1&&_rt!=null) t1.textContent=pl(_rt,'رحلة مكتملة','رحلتين مكتملتين','رحلات مكتملة')+' في حسابك';
    const t2=$('#pMinsT'); if(t2&&_rm!=null) t2.textContent=pl(Math.round(_rm),'دقيقة','دقيقتين','دقايق')+' في الجو'; }
  const ni=$('#pNameInput'); if(ni&&document.activeElement!==ni) ni.value=u?u.name:'';
  const avc=$('#pAvCv'); if(avc) drawAvatar(avc,u?u.avatar:'pilot',56);
  const nav=$('#navStrip'); if(nav) nav.classList.toggle('show',!!u);
  const adm=!!(u&&u.admin);
  const pab=$('#pAdmin'); if(pab) pab.style.display=adm?'':'none';
  const nab=$('#navAdmin'); if(nab) nab.style.display=adm?'':'none';
  if(u) lsSet('sekka.user',u);
  if(u && !window.__rideRestored){ window.__rideRestored=true; const epoch=AUTH.epoch; setTimeout(()=>{ if(sessionActive(epoch)) try{ restoreRide(); }catch(e){} },60); }
}
function authErr(msg){const e=$('#authErr'); if(!e)return; e.textContent=msg||''; e.classList.toggle('on',!!msg);}
function authBusy(b){
  AUTH.busy=b; const g=$('#authGo'); if(!g)return;
  g.disabled=b; g.textContent=b?'لحظة…':(AUTH.mode==='in'?'دخول':'ابدأ الرحلة ✈️');
}
const AUTH_ERR={throttled:'حاول بعد شوية — جرّب تاني بعد 10 دقايق',busy:'مش قادر أعمل حساب دلوقتي، جرّب بعد شوية',taken:'الاسم ده محجوز، جرّب اسم تاني',bad_login:'الاسم أو كلمة السر غلط',bad_password:'كلمة السر 8 حروف على الأقل',bad_username:'اسم المستخدم 3-20 حرف إنجليزي أو رقم أو _',no_session:'الجلسة خلصت، سجّل دخول تاني',bad_name:'الاسم قصير أوي'};
async function doAuth(){
  if(AUTH.busy) return;
  const u=($('#fUser').value||'').trim(), p=$('#fPass').value||'', n=($('#fName').value||'').trim();
  if(!u){authErr('اكتب اسم المستخدم'); $('#fUser').focus(); return;}
  if(!/^[A-Za-z0-9_]{3,20}$/.test(u)){authErr(AUTH_ERR.bad_username); $('#fUser').focus(); return;}
  if(!p){authErr('اكتب كلمة السر'); $('#fPass').focus(); return;}
  if(AUTH.mode!=='in' && p.length<8){authErr(AUTH_ERR.bad_password); $('#fPass').focus(); return;}
  authErr(''); authBusy(true);
  try{
    const res = AUTH.mode==='in'
      ? await rpc('sekka_login',{p_username:u,p_password:p})
      : await rpc('sekka_signup',{p_username:cln(u),p_password:p,p_name:cln(n)||null});
    if(res.error){authErr(AUTH_ERR[res.error]||'مش عارف أعمل الحساب'); authBusy(false);
      const f=(res.error==='taken'||res.error==='bad_username')?$('#fUser'):$('#fPass');
      if(f) f.focus();
      return;}
    resetAccountState();
    AUTH.token=res.token; tokenSet(res.token); applyUser(res.user); authBusy(false); startAccountPoll();
    $('#fPass').value=''; authErr('');
    showScreen('scHome'); setNav('scHome'); drawHero(); loadInbox(false); loadCrew();
    const epoch=AUTH.epoch;
    requestAnimationFrame(()=>{ if(sessionActive(epoch) && $('#scHome').classList.contains('on')) toast('أهلاً '+res.user.name+' 👋',1500,true); });
  }catch(e){ authErr('النت مش راضي يوصل، جرّب تاني'); authBusy(false); }
}
async function refreshMe(){
  const t=tokenGet(); if(!t){AUTH.token=null;return false;}
  try{
    const r=await rpc('sekka_me',{p_token:t});
    if(r.error){resetAccountState();return false;}
    AUTH.token=t; applyUser(r.user); pushStatus(); return true;
  }catch(e){
    if(e===SESSION_CHANGED || tokenGet()!==t) return false;
    const cached=ls('sekka.user',null);
    if(cached){AUTH.token=t;applyUser(cached);return true;}
    return false;
  }
}
function endSession(){
  resetAccountState();
  pushReset=pushReset.then(detachAccountPush);
  showScreen('scAuth'); setNav(null);
  authErr(AUTH_ERR.no_session||'');
}
async function doLogout(){
  if(AUTH.busy) return;
  const sure=await askConfirm('تسجيل خروج','هتخرج من حسابك على الجهاز ده. لو في رحلة ماشية بتفضل محفوظة على السيرفر، وتلاقيها أول ما تدخل تاني.','تسجيل خروج','بلاش');
  if(!sure) return;
  const t=AUTH.token||tokenGet();
  resetAccountState();
  pushReset=pushReset.then(detachAccountPush);
  if(t) rpc('sekka_logout',{p_token:t}).catch(()=>{});
  showScreen('scAuth'); authErr('');
  toast('خرجت من الحساب');
}
async function saveName(){
  const v=($('#pNameInput').value||'').trim();
  if(v.length<2){toast(AUTH_ERR.bad_name);return;}
  try{
    const r=await rpc('sekka_rename',{p_token:AUTH.token,p_name:cln(v)});
    if(r.error){toast(AUTH_ERR[r.error]||'مش عارف أحفظ الاسم');return;}
    applyUser(r.user); toast('تم حفظ الاسم');
  }catch(e){ if(e!==SESSION_CHANGED) toast('النت مش راضي يوصل'); }
}
async function pushTrip(mins){
  if(!AUTH.token) return;
  try{
    const r=await rpc('sekka_trip',{p_token:AUTH.token,p_mins:cmins(mins)});
    if(r.user) applyUser(r.user);
  }catch(e){ toast('الرحلة متسجلة على الجهاز، بس السيرفر مش راضي يرد'); }
}
function wireAuth(){
  document.querySelectorAll('#authTabs .tab').forEach(t=>{
    t.onclick=()=>{
      AUTH.mode=t.dataset.tab;
      document.querySelectorAll('#authTabs .tab').forEach(x=>x.classList.toggle('on',x===t));
      $('#fNameWrap').style.display=AUTH.mode==='in'?'none':'';
      $('#authGo').textContent=AUTH.mode==='in'?'دخول':'ابدأ الرحلة ✈️';
      authErr('');
    };
  });
  ['#fUser','#fPass','#fName'].forEach(function(sel){ const el=$(sel); if(el) el.addEventListener('input',function(){ authErr(''); }); });
  $('#authGo').onclick=doAuth;
  $('#fPass').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();doAuth();}});
  $('#fUser').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();$('#fPass').focus();}});
  $('#chipProfile').onclick=()=>goScreen('scProfile');
  document.querySelectorAll('#navStrip .nv').forEach(b=>{ b.onclick=()=>goScreen(b.dataset.go); });
  $('#fSearch').addEventListener('input',onSearchInput);
  $('#crewCreateBtn').onclick=createCrew;
  $('#crewLeaveBtn').onclick=async()=>{
    /* say what really happens: the owner's seat passes to another member, and the crew only closes when it is empty */
    const n=((CREW.crew&&CREW.crew.members)||[]).length;
    const msg=(n>1)
      ? 'هتسيب الشلة. لو إنت صاحبها، الملك هيتنقل لواحد من الأعضاء، والشلة هتفضل شغالة. متأكد؟'
      : 'هتسيب الشلة، وهي لوحدك فالشلة هتتقفل. متأكد؟';
    const ok=await askConfirm('سيب الشلة',msg,'سيب','بلاش'); if(ok) leaveCrew();
  };
  $('#crewJoinBtn').onclick=()=>{ const nm=($('#crewJoinName').value||'').trim(); if(nm.length<2){toast('اكتب اسم الشلة');return;} joinCrew(null,nm); };
  $('#crewRideBtn').onclick=()=>{ startFlight(); };
  const rj1=$('#rideJoinBtn'), rj2=$('#rideJoinBtn2');
  if(rj1) rj1.onclick=rideJoinServer;
  if(rj2) rj2.onclick=rideJoinServer;
  $('#pSave').onclick=saveName;
  $('#pBack').onclick=()=>showScreen('scHome');
  $('#pOut').onclick=doLogout;
  const pab=$('#pAdmin'); if(pab) pab.onclick=function(){ goScreen('scAdmin'); };
  const cmb=$('#chipMsg'); if(cmb) cmb.onclick=function(){ goScreen('scMessages'); };
  const nbt=$('#notifBtn'); if(nbt) nbt.onclick=enablePush;
  const abk=$('#admBack'); if(abk) abk.onclick=function(){ goScreen('scProfile'); };
  const acb=$('#acBack'); if(acb) acb.onclick=function(){ ADM.tab='crews'; goScreen('scAdmin'); };
  const arb=$('#arBack'); if(arb) arb.onclick=function(){ ADM.tab='rides'; goScreen('scAdmin'); };
  document.querySelectorAll('#admTabs .tab').forEach(function(t){ t.onclick=function(){ ADM.tab=t.dataset.tab; renderAdmin(); }; });
  const aq=$('#admQ'); if(aq) aq.addEventListener('input',function(){ ADM.q=aq.value; renderAdmUsers(); });
}
async function initAuth(){
  captureAccountMarkup(); wireAuth();
  const ok=await refreshMe();
  if(!ok) resetAccountState();
  showScreen(ok?'scHome':'scAuth');
  if(ok){ setNav('scHome'); drawHero(); startAccountPoll(); loadInbox(false); await loadCrew(); }
  drawAuthHero();
  setTimeout(drawAuthHero,320); setTimeout(drawAuthHero,1050);
  addEventListener('resize',()=>{ if($('#scAuth').classList.contains('on')) drawAuthHero(); });
}
function drawAuthHero(){
  const c=$('#authCanvas'); if(!c||!c.clientWidth) return;
  try{ renderScene(c.getContext('2d'),480,180,{p:.42,t:1.4,theme:ROUTES[0].theme,horizon:120,plane:true,yoff:-24}); }catch(e){}
}

/* ---- avatars ---- */
const AVATARS=[
  // humans: [id, name, skin, hair, shirt, style, extra]
  ['boy_omar','عمر','#e0ac80','#2b1c14','#63d2ff','cap','none'],
  ['boy_ziad','زياد','#f0c8a0','#1e1710','#5fe3c0','short','none'],
  ['boy_ali','علي','#e8b48c','#3a2418','#ffb36b','short','beard'],
  ['boy_hazem','حازم','#d9a273','#241a12','#ff8f4d','fade','none'],
  ['boy_karim','كريم','#c98f63','#120d09','#f2a93b','curly','none'],
  ['boy_youssef','يوسف','#eec6a0','#4a2a12','#8f7cff','beanie','none'],
  ['boy_tarek','طارق','#b97f52','#1a1208','#63d2ff','short','glasses'],
  ['boy_adel','عادل','#e0ac80','#2b1c14','#f5efe3','fade','freckles'],
  ['boy_samir','سمير','#d9a273','#3a2418','#5fe3c0','curly','beard'],
  ['boy_nader','نادر','#e8b48c','#1e1710','#ff6b8a','headband','none'],
  ['girl_nour','نور','#f0c8a0','#3a2418','#ff8fb1','long','none'],
  ['girl_salma','سلمى','#e8b48c','#5a2f1a','#f2a93b','pony','none'],
  ['girl_layla','ليلى','#f5d3a8','#7a4a1f','#c9a0ff','long','glasses'],
  ['girl_dina','دينا','#eec6a0','#2b1c14','#5fe3c0','pony','freckles'],
  ['girl_mariam','مريم','#e0ac80','#120d09','#63d2ff','buns','none'],
  ['girl_farida','فريدة','#c98f63','#1a1208','#ffb36b','curly','none'],
  ['girl_heba','هبة','#f0c8a0','#5a2f1a','#8f7cff','long','none'],
  ['girl_aya','آية','#eec6a0','#3a2418','#f5efe3','buns','none'],
  ['hijab_mona','منى','#eec6a0','#c94f6d','#f5efe3','hijab','none'],
  ['hijab_hana','هنا','#f0c8a0','#2f6f8f','#f5efe3','hijab','none'],
  ['hijab_sara','سارة','#e8b48c','#7a4a1f','#f5efe3','hijab','none'],
  ['hijab_nesma','نسما','#d9a273','#8f4a7a','#f5efe3','hijab','glasses'],
  // mascots keep their own look
  ['pilot','كابتن','#f0b98a','#233140','#f2a93b','mascot','pilot'],
  ['student','طالب','#e8b48c','#2b1c14','#63d2ff','mascot','student'],
  ['cat','قط','#f5d3a8','#c98b3a','#f5efe3','mascot','cat'],
  ['fox','ثعلب','#ff9a4d','#c9541f','#fff2da','mascot','fox'],
  ['astro','رائد','#dfe9f5','#3e6482','#5fe3c0','mascot','astro'],
  ['chef','شيف','#f0b98a','#233140','#ffffff','mascot','chef'],
  ['ninja','نينجا','#e3c9a6','#16263d','#ff6b8a','mascot','ninja'],
  ['robot','روبوت','#aec1d4','#73879c','#63d2ff','mascot','robot']
];
function drawMascot(x,px,a,id){
  const shirt=a[4]||'#f2a93b', hair=a[3]||'#233140';
  px(0,0,16,16,'#0e1a2b');
  px(2,12,12,4,'#1b2e45'); px(2,12,12,1,shirt);
  px(3,13,2,3,'#16263d'); px(11,13,2,3,'#16263d');
  px(4,3,8,9,a[2]);
  if(id==='cat'){ px(3,1,3,3,hair); px(10,1,3,3,hair); px(4,2,8,2,hair); }
  else if(id==='fox'){ px(3,1,3,3,hair); px(10,1,3,3,hair); px(4,2,8,2,hair); px(6,3,4,1,'#fff2da'); }
  else if(id==='astro'){ px(3,1,10,5,hair); px(3,5,10,1,'#2a4258'); px(5,3,6,2,'#63d2ff'); }
  else if(id==='robot'){ px(3,1,10,4,hair); px(7,0,2,1,shirt); px(5,3,6,2,'#0e1a2b'); }
  else if(id==='chef'){ px(3,0,10,4,'#ffffff'); px(4,3,8,1,'#e7e0d2'); }
  else if(id==='ninja'){ px(3,1,10,6,hair); px(4,6,8,1,'#f5efe3'); }
  else if(id==='student'){ px(4,2,8,2,hair); px(3,3,2,3,hair); px(11,3,2,3,hair); px(5,11,6,1,shirt); }
  else { // pilot: leather cap, goggles pushed up, amber band
    px(3,0,10,4,'#233140'); px(2,2,12,2,'#1a2635'); px(2,4,12,1,'#0e1a2b');
    px(5,1,6,1,'#f2a93b');
    px(4,3,3,2,'#63d2ff'); px(9,3,3,2,'#63d2ff'); px(7,3,2,1,'#2a4258');
    px(3,1,1,2,'#2e3f52'); px(12,1,1,2,'#2e3f52');
  }
  if(id==='robot'){ px(5,6,2,2,'#63d2ff'); px(9,6,2,2,'#63d2ff'); }
  else if(id==='ninja'){ }
  else { px(6,7,1,2,'#0e1a2b'); px(9,7,1,2,'#0e1a2b'); }
  if(id==='cat') px(7,9,2,1,'#c9541f');
  if(id==='fox') px(7,9,2,1,'#0e1a2b');
}
function drawAvatar(cv,id,size){
  const S=size||34; cv.width=S; cv.height=S;
  const a=AVATARS.find(x=>x[0]===id)||AVATARS[0];
  const x=cv.getContext('2d'); x.imageSmoothingEnabled=false;
  const u=S/16;
  const px=(gx,gy,gw,gh,c)=>{x.fillStyle=c;x.fillRect(Math.round(gx*u),Math.round(gy*u),Math.max(1,Math.round(gw*u)),Math.max(1,Math.round(gh*u)));};
  if(a[5]==='mascot'){ drawMascot(x,px,a,a[6]||a[0]); return; }
  const skin=a[2], hair=a[3], shirt=a[4], style=a[5], extra=a[6]||'none';
  const shade=(hex,k)=>{const n=parseInt(hex.slice(1),16);const r=Math.round(((n>>16)&255)*(1-k)),g=Math.round(((n>>8)&255)*(1-k)),b=Math.round((n&255)*(1-k));return '#'+((1<<24)+(r<<16)+(g<<8)+b).toString(16).slice(1);};
  const skinD=shade(skin,.18), skinDD=shade(skin,.34), hairD=shade(hair,.35), shirtD=shade(shirt,.30), shirtL=shade(shirt,-0.18);
  // backdrop
  px(0,0,16,16,'#132234');
  px(0,0,16,1,'#1a2c42'); px(0,15,16,1,'#0d1826');
  // shoulders (trapezoid, so it reads as a body not a band)
  px(4,12,8,1,shirtL);
  px(2,13,12,1,shirt);
  px(1,14,14,2,shirt);
  px(1,15,14,1,shirtD);
  px(2,14,2,2,shirtD); px(12,14,2,2,shirtD);
  px(6,13,4,1,shirtD);                       // collar
  // neck
  px(7,11,2,1,skinD);
  // head
  px(3,2,10,10,skin);
  px(3,11,10,1,skinD);
  px(2,5,1,3,skinD); px(13,5,1,3,skinD);           // ears
  // hair
  if(style==='short'){ px(3,1,10,3,hair); px(2,3,2,3,hair); px(12,3,2,3,hair); px(4,4,1,1,hair); px(11,4,1,1,hair); }
  else if(style==='fade'){ px(3,1,10,2,hair); px(2,3,2,2,hairD); px(12,3,2,2,hairD); px(4,3,2,1,hair); px(10,3,2,1,hair); }
  else if(style==='curly'){ px(3,1,10,3,hair); px(1,0,4,3,hair); px(6,0,4,2,hair); px(11,0,4,3,hair); px(2,3,1,3,hair); px(13,3,1,3,hair); }
  else if(style==='cap'){ px(2,1,12,3,shirt); px(1,4,14,2,shirt); px(2,2,12,1,shirtL); px(1,6,14,1,shirtD); }
  else if(style==='beanie'){ px(2,0,12,4,hair); px(2,4,12,1,hairD); px(2,5,1,2,hair); px(13,5,1,2,hair); px(3,1,10,1,shade(hair,-0.12)); }
  else if(style==='headband'){ px(3,1,10,3,hair); px(2,3,2,4,hair); px(12,3,2,4,hair); px(3,3,10,1,shirt); }
  else if(style==='pony'){ px(3,1,10,3,hair); px(2,3,1,4,hair); px(13,3,1,3,hair); px(14,4,2,6,hair); px(14,9,2,1,hairD); }
  else if(style==='buns'){ px(3,1,10,3,hair); px(2,3,2,3,hair); px(12,3,2,3,hair); px(1,1,3,3,hair); px(12,1,3,3,hair); px(2,2,1,1,hairD); px(13,2,1,1,hairD); }
  else if(style==='long'){ px(3,1,10,3,hair); px(2,3,2,10,hair); px(12,3,2,10,hair); px(2,12,2,1,hairD); px(12,12,2,1,hairD); px(4,4,1,1,hairD); }
  else if(style==='hijab'){ px(2,0,12,5,hair); px(1,4,2,9,hair); px(13,4,2,9,hair); px(2,12,12,3,hair); px(3,14,10,1,hairD);
                            px(3,1,10,1,shade(hair,-0.14)); px(4,5,8,7,skin); px(3,5,1,7,hair); px(12,5,1,7,hair); px(4,11,8,1,skinD); }
  // eyes: a single dark pixel each, spaced wide, so the face reads friendly at 22px
  if(extra==='glasses'){
    px(4,5,3,1,'#22323f'); px(9,5,3,1,'#22323f');
    px(4,6,1,1,'#22323f'); px(6,6,1,1,'#22323f');
    px(9,6,1,1,'#22323f'); px(11,6,1,1,'#22323f');
    px(5,6,1,1,'#1b2e45'); px(10,6,1,1,'#1b2e45');
    px(7,5,2,1,'#22323f');
  } else {
    px(5,6,1,1,'#1b2e45'); px(10,6,1,1,'#1b2e45');
    px(5,5,1,1,shade(skin,.22)); px(10,5,1,1,shade(skin,.22));
  }
  px(8,7,1,1,skinDD);                                // nose
  if(extra==='freckles'){ px(4,8,1,1,skinDD); px(11,8,1,1,skinDD); px(6,8,1,1,skinDD); px(9,8,1,1,skinDD); }
  if(extra==='beard'){ px(3,8,1,3,hair); px(12,8,1,3,hair); px(4,11,8,1,hair); px(5,9,6,1,hair); px(7,10,2,1,shade(skin,.5)); }
  else { px(7,9,2,1,shade(skin,.5)); px(6,8,1,1,shade(skin,.3)); px(9,8,1,1,shade(skin,.3)); }
  px(3,2,1,9,'rgba(255,255,255,0.08)');              // rim light
}
const __avCache={};
function avatarCache(id,size){ const k=id+'|'+size; if(__avCache[k]) return __avCache[k];
  const c=document.createElement('canvas'); drawAvatar(c,id,size); __avCache[k]=c; return c; }
function avatarCanvas(id,size){const c=document.createElement('canvas');drawAvatar(c,id,size||34);return c;}
function un(u){return '<bdi dir="ltr">@'+esc(u)+'</bdi>';}
function unt(u){return '\u2068@'+(u==null?'':u)+'\u2069';}
function cln(v){ return String(v==null?'':v).replace(/[\u0000-\u001F\u007F]/g,'').trim(); }
function cmins(v){ var n=Math.round(Number(v)); if(!isFinite(n)) n=25; return Math.min(240,Math.max(1,n)); }
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));}

/* ---- friends ---- */
const SOC={friends:[],incoming:[],outgoing:[],search:[],searching:false};
function prow(p,actions){
  const row=document.createElement('div'); row.className='prow';
  row.appendChild(avatarCanvas(p.avatar,34));
  const m=document.createElement('div'); m.className='pmeta';
  m.innerHTML='<b>'+esc(p.name)+'</b><span>'+un(p.username)+' · '+ar(p.trips)+' '+pl(p.trips,'رحلة مكتملة','رحلتين مكتملتين','رحلات مكتملة')+'</span>';
  row.appendChild(m);
  const act=document.createElement('div'); act.className='pact';
  (actions||[]).forEach(a=>{
    const b=document.createElement('button'); b.className=(a.mini?'minibtn ':'btn ')+(a.ghost?'ghost ':'')+(a.mini?'':'small'); b.textContent=a.label;
    if(a.fn) b.onclick=a.fn; else { b.disabled=true; b.style.opacity='.55'; }
    act.appendChild(b);
  });
  row.appendChild(act);
  return row;
}
function section(wrap,title,rows,emptyText){
  wrap.innerHTML='';
  if(!rows.length){ if(emptyText){const e=document.createElement('div');e.className='empty';e.textContent=emptyText;wrap.appendChild(e);} return; }
  if(title){const h=document.createElement('div');h.className='sechead';h.textContent=title;wrap.appendChild(h);}
  const list=document.createElement('div'); list.className='list';
  rows.forEach(r=>list.appendChild(r));
  wrap.appendChild(list);
}
function renderFriends(){
  const sw=$('#fSearchWrap');
  const sq=(SOC.q||'').trim();
  if(SOC.search.length){
    section(sw,'نتائج البحث',SOC.search.map(p=>prow(p,[{label:p.rel==='friends'?'صاحبك':(p.rel==='outgoing'?'اتبعت':(p.rel==='incoming'?'وافق':'إضافة')),
      fn:p.rel==='friends'||p.rel==='outgoing'?null:()=>quickAdd(p)}])),'');
  } else if(sq.length>=2 && SOC.searching){ sw.innerHTML='<div class="empty">بندوّر…</div>'; }
  else if(sq.length>=2){ sw.innerHTML='<div class="empty">مفيش حد بالاسم ده — جرّب اليوزر زي ما هو مكتوب.</div>'; }
  else sw.innerHTML='';
  const reqs=SOC.incoming.map(p=>prow(p,[
      {label:'موافق',fn:()=>respondFriend(p.username,true)},
      {label:'بلاش',ghost:true,fn:()=>respondFriend(p.username,false)}]))
    .concat(SOC.outgoing.map(p=>prow(p,[{label:'مستني',ghost:true,fn:()=>removeFriend(p.username,p.name)}])));
  if(reqs.length) section($('#fReqWrap'),'طلبات الصداقة',reqs,'');
  else $('#fReqWrap').innerHTML='';
  section($('#fListWrap'),'',SOC.friends.map(p=>prow(p,[{label:'شيل',ghost:true,fn:()=>removeFriend(p.username,p.name)}])),
    'لسه مفيش صحاب. دوّر على يوزر فوق وابعتله طلب.');
}
async function loadFriends(force){
  if(!AUTH.token) return;
  if(!force && SOC.at && (Date.now()-SOC.at)<MSG_TTL_MS && (SOC.friends||[]).length){ renderFriends(); return; }
  try{ const r=await rpc('sekka_friends',{p_token:AUTH.token});
    if(r.error) return;
    SOC.friends=r.friends||[]; SOC.incoming=r.incoming||[]; SOC.outgoing=r.outgoing||[];
    SOC.at=Date.now();
    renderFriends();
  }catch(e){
    if(e===SESSION_CHANGED) return;
    const w=$('#fListWrap');
    if(w&&!w.children.length){ w.innerHTML=''; const n=document.createElement('div'); n.className='empty';
      n.textContent='مش قادر أوصل بالسيرفر — اتأكد من النت وجرب تاني.'; w.appendChild(n); }
  }
}
/* ---- messages: friend requests, friends riding, my crew riding ---- */
const MSG={reqs:[],friend:[],crew:[],resolved:[],accepted:[],unseen:0,items:[],at:0,gone:[]};
const MSG_TTL_MS=12000;
const MSG_KEEP_MS=24*3600*1000;
function msgKeyName(){ return 'sekka.msgs.'+(((AUTH.user&&AUTH.user.username)||'anon')); }
function msgStore(){ try{ return JSON.parse(localStorage.getItem(msgKeyName())||'{}')||{}; }catch(e){ return {}; } }
function msgStoreSet(o){ try{ localStorage.setItem(msgKeyName(),JSON.stringify(o)); }catch(e){} }
function msgMarkRead(key){
  if(!key) return;
  const st=msgStore(); st.read=st.read||{}; st.read[key]=1;
  st.items=(st.items||[]).map(it=>it.key===key?Object.assign({},it,{read:true}):it);
  msgStoreSet(st);
  MSG.items=MSG.items.map(it=>it.key===key?Object.assign({},it,{read:true}):it);
}
function relTime(ms){
  const d=Math.max(0,Date.now()-(ms||Date.now())); const m=Math.floor(d/60000);
  if(m<1) return 'دلوقتي';
  if(m===1) return 'من دقيقة';
  if(m===2) return 'من دقيقتين';
  if(m<60) return 'من '+m+' '+(m<=10?'دقايق':'دقيقة');
  const h=Math.floor(m/60);
  if(h===1) return 'من ساعة';
  if(h===2) return 'من ساعتين';
  if(h<24) return 'من '+h+' '+(h<=10?'ساعات':'ساعة');
  const dd=Math.floor(h/24);
  if(dd===1) return 'امبارح';
  if(dd===2) return 'من يومين';
  return 'من '+dd+' '+(dd<=10?'أيام':'يوم');
}
function itemLeft(it){
  if(it.left==null) return null;
  const el=(Date.now()-(it.fetched||it.at||Date.now()))/1000;
  return Math.max(0, it.left-el);
}
function itemExpired(it){
  if(it.kind==='req') return false;
  if(it.gone) return true;
  const l=itemLeft(it);
  return l!=null && l<=0;
}
/* a tombstone is keyed on the account id. The username list is only a fallback for old rows that
   carry no id, because signup lets a new person take a name a deleted account used. The server only
   answers about the ids and names this inbox already holds, never the whole gone list. */
function goneIs(username,uid){
  const ids=MSG.goneIds||[], names=MSG.gone||[];
  return uid?(ids.indexOf(uid)>=0):(!!username&&names.indexOf(username)>=0);
}
async function loadInbox(markSeen,force){
  if(!AUTH.token) return;
  if(!force && MSG.at && (Date.now()-MSG.at)<MSG_TTL_MS && MSG.items.length) { renderMessages(); paintMsgBadge(); return; }
  try{
    const r=await rpc('sekka_inbox',{p_token:AUTH.token});
    if(r&&r.error) return;
    try{
      /* only ask about the senders this inbox already shows, so the server never ships the whole gone list */
      const gIds=[], gNames=[];
      const pushG=function(o){ if(!o) return; if(o.uid) gIds.push(o.uid); if(o.username) gNames.push(o.username); };
      (r.requests||[]).forEach(pushG);
      ((msgStore().items)||[]).forEach(function(it){ pushG(it.data); });
      const gg=await rpc('sekka_gone_check',{p_token:AUTH.token,p_ids:gIds,p_names:gNames});
      MSG.gone=(gg&&gg.gone)||[]; MSG.goneIds=(gg&&gg.gone_ids)||[];
    }catch(e){if(e===SESSION_CHANGED) return;}
    const now=Date.now();
    const st=msgStore(); const read=st.read||{}; const old=st.items||[];
    const cur=[];
    (r.requests||[]).forEach(q=>cur.push({key:'req:'+q.id,kind:'req',data:q,at:Date.parse(q.sent_at)||now}));
    (r.friend_rides||[]).forEach(q=>cur.push({key:'fr:'+q.ride_id,kind:'friend',data:q,at:Date.parse(q.started_at||'')||now,left:q.left,fetched:now}));
    (r.crew_rides||[]).forEach(q=>cur.push({key:'cr:'+q.ride_id,kind:'crew',data:q,at:Date.parse(q.started_at||'')||now,left:q.left,fetched:now}));
    /* an answered request keeps the same key as the pending row it replaces, so the row resolves in place */
    (r.resolved||[]).forEach(q=>cur.push({key:'req:'+q.id,kind:'resolved',data:q,at:Date.parse(q.resolved_at)||now}));
    (r.accepted_by||[]).forEach(q=>cur.push({key:'acc:'+q.id,kind:'accepted',data:q,at:Date.parse(q.resolved_at)||now}));
    cur.forEach(it=>{ it.read=!!read[it.key]; });
    cur.forEach(it=>{ if(it.kind==='resolved') it.read=true; });
    const keep=[];
    old.forEach(it=>{
      if(cur.some(x=>x.key===it.key)) return;
      /* answered requests and acceptances are server history only: when the server stops sending
         them the row must go, never linger from the local store as a stale «اترفض» */
      if(it.kind==='resolved'||it.kind==='accepted') return;
      if(now-(it.at||now)>MSG_KEEP_MS) return;
      if(!it.read && it.kind==='req'){
        const dd=it.data||{};
        if(goneIs(dd.username,dd.uid)){ it.read=true; it.gone=true; keep.push(it); }
        return;
      }
      if(!it.read && it.kind!=='req'){ it.gone=true; it.read=true; }
      keep.push(it);
    });
    MSG.items=cur.concat(keep);
    MSG.reqs=MSG.items.filter(it=>it.kind==='req'&&!it.read).map(it=>Object.assign({},it.data,{_key:it.key,_at:it.at}));
    MSG.friend=MSG.items.filter(it=>it.kind==='friend'&&!it.read).map(it=>Object.assign({},it.data,{_key:it.key,_at:it.at}));
    MSG.crew=MSG.items.filter(it=>it.kind==='crew'&&!it.read).map(it=>Object.assign({},it.data,{_key:it.key,_at:it.at}));
    MSG.resolved=MSG.items.filter(it=>it.kind==='resolved').map(it=>Object.assign({},it.data,{_key:it.key,_at:it.at}));
    MSG.accepted=MSG.items.filter(it=>it.kind==='accepted').map(it=>Object.assign({},it.data,{_key:it.key,_at:it.at}));
    MSG.unseen=(r.unseen||0);

    MSG.reqs=(MSG.reqs||[]).filter(q=>!goneIs(q.username,q.uid));
    MSG.at=Date.now();
    renderMessages(); paintMsgBadge();
    msgStoreSet({read:read,items:MSG.items.map(it=>({key:it.key,kind:it.kind,data:it.data,at:it.at,read:it.read,left:it.left,fetched:it.fetched,gone:it.gone}))});
    if(markSeen && MSG.unseen>0){
      const epoch=AUTH.epoch, token=AUTH.token;
      rpc('sekka_inbox_seen',{p_token:token}).then(async()=>{
        if(!sessionActive(epoch)) return;
        try{ const rr=await rpc('sekka_inbox',{p_token:token}); if(!sessionActive(epoch)) return; MSG.unseen=(rr&&rr.unseen!=null)?rr.unseen:0; }catch(e){ if(!sessionActive(epoch)) return; MSG.unseen=0; }
        paintMsgBadge();
      }).catch(()=>{});
    }
  }catch(e){}
}
function paintMsgBadge(){
  const b=$('#msgBadge'); if(!b) return;
  const n=MSG.unseen||0;
  b.textContent=n>9?'9+':String(n);
  b.style.display=n>0?'inline-block':'none';
}
function mmss(sec){
  const s=Math.max(0,Math.floor(sec||0));
  return '<span class="keep">فاضل <span dir="ltr" class="num">'+String(Math.floor(s/60))+'</span>:<span dir="ltr" class="num">'+String(s%60).padStart(2,'0')+'</span></span>';
}
function msgRow(o,actions){
  const card=document.createElement('div'); card.className='mcard'+(o.dim?' dim':'');
  const top=document.createElement('div'); top.className='mtop';
  top.appendChild(avatarCanvas(o.avatar||'pilot',34));
  const m=document.createElement('div'); m.className='pmeta';
  m.innerHTML='<b>'+esc(o.name||'')+'</b><div class="msub">'+(o.sub||'')+'</div>';
  top.appendChild(m);
  card.appendChild(top);
  if(o.tag){ const t=document.createElement('div'); t.className='mtag'+(o.tagExp?' exp':''); t.textContent=o.tag; card.appendChild(t); }
  if(o.time){ const tm=document.createElement('div'); tm.className='mtime'; tm.textContent=o.time; card.appendChild(tm); }
  if(actions&&actions.length){
    const act=document.createElement('div'); act.className='mact';
    actions.forEach(a=>{
      const b=document.createElement('button'); b.className='btn small'+(a.ghost?' ghost':''); b.textContent=a.label; b.onclick=a.fn; act.appendChild(b);
    });
    card.appendChild(act);
  }
  return card;
}
function renderMessages(){
  const rw=$('#msgReqWrap'), fw=$('#msgFriendWrap'), cw=$('#msgCrewWrap'), rdw=$('#msgReadWrap'), em=$('#msgEmpty');
  if(!rw||!fw||!cw) return;
  const isGone=goneIs;
  const dead=(sub,t)=>({name:'حساب محذوف',avatar:'pilot',sub:sub,time:t,dim:true,tag:'حساب محذوف',tagExp:true});
  const acceptedRows=(MSG.accepted||[]).map(q=>isGone(q.username,q.uid)
    ? msgRow(dead('الحساب ده اتشال',relTime(q._at)),[])
    : msgRow({name:q.name,avatar:q.avatar,sub:un(q.username)+' قبل طلب صداقتك',time:relTime(q._at),
        tag:'بقيتوا صحاب'},[]));
  const resolvedRows=(MSG.resolved||[]).map(q=>isGone(q.username,q.uid)
    ? msgRow(dead('الحساب ده اتشال',relTime(q._at)),[])
    : msgRow({name:q.name,avatar:q.avatar,sub:un(q.username)+' بعتلك طلب صداقة',time:relTime(q._at),dim:true,
        tag:(q.status==='accepted'?'اتقبل':'اترفض')},[]));
  section(rw,'طلبات الصداقة',MSG.reqs.map(q=>isGone(q.username,q.uid)
    ? msgRow(dead('الحساب ده اتشال، الطلب ملغي',relTime(q._at)),[])
    : msgRow(
    {name:q.name,avatar:q.avatar,sub:un(q.username)+' بعتلك طلب صداقة',time:relTime(q._at)},
    [{label:'موافق',fn:()=>respondFriend(q.username,true,q._key)},{label:'بلاش',ghost:true,fn:()=>respondFriend(q.username,false,q._key)}]
  )).concat(acceptedRows).concat(resolvedRows),'');
  section(fw,'صحابك في رحلة',MSG.friend.map(q=>isGone(q.username,q.uid)
    ? msgRow(dead('من '+esc(q.from)+' لـ '+esc(q.to),relTime(q._at)),[])
    : msgRow(
    {name:q.name,avatar:q.avatar,sub:'من '+esc(q.from)+' لـ '+esc(q.to)+' · '+mmss(q.left),time:relTime(q._at)},
    [{label:'انضم ليه',fn:()=>joinFriendRide(q.ride_id,q._key)}]
  )),'');
  section(cw,'شلتك في رحلة',MSG.crew.map(q=>isGone(q.username,q.uid)
    ? msgRow(dead('من '+esc(q.from)+' لـ '+esc(q.to),relTime(q._at)),[])
    : msgRow(
    {name:q.crew_name||'شلتك',avatar:q.avatar,sub:esc(q.name||'')+' من '+esc(q.from)+' لـ '+esc(q.to)+' · '+mmss(q.left),time:relTime(q._at)},
    [{label:'انضم ليه',fn:()=>joinFriendRide(q.ride_id,q._key)}]
  )),'');
  /* read history: stays in place, dimmed, no actions */
  const readItems=MSG.items.filter(it=>it.read&&it.kind!=='resolved'&&it.kind!=='accepted').sort((a,b)=>(b.at||0)-(a.at||0));
  if(rdw) section(rdw,'مقروء',readItems.map(it=>{
    const q=it.data||{}; const exp=itemExpired(it);
    const who=(isGone(q.username,q.uid))?{name:'حساب محذوف',avatar:'pilot',sub:(it.kind==='req')?'الحساب اتشال، والطلب اتقفل':'رحلة من حساب اتشال'}
      :(it.kind==='req')?{name:q.name,avatar:q.avatar,sub:un(q.username)+' بعتلك طلب صداقة'}
      :(it.kind==='crew')?{name:q.crew_name||'شلتك',avatar:q.avatar,sub:esc(q.name||'')+' من '+esc(q.from)+' لـ '+esc(q.to)}
      :{name:q.name,avatar:q.avatar,sub:'من '+esc(q.from)+' لـ '+esc(q.to)};
    return msgRow({name:who.name,avatar:who.avatar,sub:who.sub,time:relTime(it.at),dim:true,
      tag:exp?'انتهت الصلاحية':'مقروء',tagExp:exp});
  }),'');
  const any=MSG.reqs.length+MSG.friend.length+MSG.crew.length+readItems.length+(MSG.accepted||[]).length+(MSG.resolved||[]).length;
  em.style.display=any?'none':'block';
}
/* ---- web push: permission, subscription, notification bar ---- */
const VAPID_PUB='BLiAs-ONV6mJkCgd39gnxIjiWF1eO4nXgs4qV8qBO3jljRvCHHDIVI-F7QQOVhtgkqkY2E4guWC1uh6xj8MXM_s';
const PUSH_FN='https://tlonjsputkfyeybuwlbo.supabase.co/functions/v1/push-send';
let PUSH_FAIL=null;   // {kind:'perm'|'sw'|'sub'|'private', reason:'...'}
let PUSH_SUBS=null;   // server truth: rows this user has in sekka_push_subs (null = not asked yet)
let PUSH_BUSY=false;
function u8(b64){ const pad='='.repeat((4-b64.length%4)%4); const s=(b64+pad).replace(/-/g,'+').replace(/_/g,'/');
  const raw=atob(s); const out=new Uint8Array(raw.length); for(let i=0;i<raw.length;i++) out[i]=raw.charCodeAt(i); return out; }
function pushEnv(){
  const ua=navigator.userAgent||'';
  const isIOS=/iPad|iPhone|iPod/.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  const webview=/(FBAN|FBAV|FB_IAB|Instagram|Line\/|WhatsApp|Snapchat|Pinterest|MicroMessenger|Telegram|musical_ly|TikTok|GSA\/)/i.test(ua)
    ||(isIOS && !/Safari\//.test(ua) && !/CriOS|FxiOS|EdgiOS/.test(ua));
  const standalone=(navigator.standalone===true)||!!(window.matchMedia&&window.matchMedia('(display-mode: standalone)').matches);
  const m=ua.match(/OS (\d+)[_.](\d+)/);
  return {ua,isIOS,webview,standalone,iosVer:m?parseFloat(m[1]+'.'+m[2]):null,
    hasNotif:typeof Notification!=='undefined',
    hasSW:'serviceWorker' in navigator,
    hasPush:typeof PushManager!=='undefined'};
}
/* what the browser can do right now, in the order that decides the message */
function pushState(){
  if(window.__pushSim) return window.__pushSim;          // test hook, used by the QA page
  const e=pushEnv();
  if(!e.hasNotif||!e.hasSW||!e.hasPush) return e.webview?'webview':'old';
  if(e.webview) return 'webview';
  if(e.isIOS&&!e.standalone) return 'ios_home';
  if(e.isIOS&&e.iosVer!==null&&e.iosVer<16.4) return 'ios_old';
  if(PUSH_FAIL&&PUSH_FAIL.kind==='private') return 'private';
  if(PUSH_FAIL&&PUSH_FAIL.kind==='sw') return 'sw_fail';
  if(PUSH_FAIL&&PUSH_FAIL.kind==='sub') return 'sub_fail';
  if(PUSH_FAIL&&PUSH_FAIL.kind==='perm') return 'perm_fail';
  if(Notification.permission==='denied') return 'denied';
  if(PUSH_SUBS===0) return (Notification.permission==='granted')?'no_sub':'ask';
  if(Notification.permission==='granted') return 'granted';
  return 'ask';
}
const PUSH_TEXT={
  webview:'إنت فاتح اللينك جوه تطبيق (واتساب أو انستجرام أو تليجرام). الإشعارات مش بتشتغل جوه التطبيقات دي — اضغط على النقط اللي فوق واختار «افتح في المتصفح»، أو انسخ اللينك وافتحه في Chrome، وعلى الآيفون في Safari.',
  old:'المتصفح ده قديم ومش بيدعم الإشعارات. حدّثه أو افتح سكة من Chrome.',
  ios_home:'على الآيفون الإشعارات بتشتغل بس لما سكة تبقى على الشاشة الرئيسية. زرار المشاركة ⬆️ ← «إضافة للشاشة الرئيسية»، وبعدين فعّلها من هناك.',
  ios_old:'نظام الآيفون عندك أقدم من 16.4، والإشعارات محتاجة 16.4 أو أحدث. حدّث النظام وجرّب تاني.',
  private:'الإشعارات مش بتشتغل في الوضع الخاص (Incognito). افتح سكة في نافذة عادية.',
  denied:'الإشعارات مقفولة من المتصفح، والزرار مش هيسأل تاني. افتح إعدادات الموقع (القفل اللي جنب العنوان) → الإشعارات → اسمح، وبعدين ارجع هنا.',
  ask:'الإشعارات مش مفعّلة، فعّلها عشان يوصلك الانفايت',
  granted:'الإشعارات شغالة على الجهاز ده',
  sw_fail:'المتصفح موافق على الإشعارات بس مش قادر يشغّل خدمتها. اقفل الصفحة وافتحها تاني، ولو كرر جرّب متصفح تاني.',
  sub_fail:'المتصفح موافق بس مش قادر يسجّل الجهاز. اتأكد من النت وجرّب تاني، ولو كرر حدّث الصفحة.',
  perm_fail:'المتصفح مارضيش يوريني طلب الإشعارات. جرّب تاني من نفس الزرار، ولو كرر افتح سكة في تاب جديد.',
  no_sub:'الإشعارات مسموحة في المتصفح بس الجهاز ده مش مسجّل عندنا، فمفيش إشعار بيوصلك. دوس «فعّلها» تاني عشان يتسجّل.'
};
function setPushFail(kind,reason){ PUSH_FAIL={kind:kind,reason:String(reason||'').slice(0,120)}; renderNotifBar(); }
function renderNotifBar(){
  const bar=$('#notifBar'), tx=$('#notifText'), bt=$('#notifBtn'), rs=$('#notifReason');
  if(!bar||!tx||!bt) return;
  const st=pushState();
  if(st==='granted'){ bar.style.display='none'; return; }
  bar.style.display='flex';
  tx.textContent=PUSH_TEXT[st]||PUSH_TEXT.ask;
  bt.style.display=(st==='ask'||st==='no_sub')?'':'none';
  if(rs) rs.textContent=(PUSH_FAIL&&PUSH_FAIL.reason)?('السبب: '+PUSH_FAIL.reason):'';
}
async function pushReg(){
  if(!('serviceWorker' in navigator)) throw new Error('no_service_worker');
  return await navigator.serviceWorker.register('sw.js',{scope:'./'});
}
async function pushSubscribe(reg,epoch){
  let sub=await reg.pushManager.getSubscription();
  if(!sessionActive(epoch)) throw SESSION_CHANGED;
  if(!sub) sub=await reg.pushManager.subscribe({userVisibleOnly:true, applicationServerKey:u8(VAPID_PUB)});
  if(!sessionActive(epoch)){ try{ await sub.unsubscribe(); }catch(e){} throw SESSION_CHANGED; }
  const j=sub.toJSON();
  const res=await rpc('sekka_push_sub',{p_token:AUTH.token,p_endpoint:j.endpoint,p_p256dh:(j.keys||{}).p256dh||'',p_auth:(j.keys||{}).auth||''});
  if(res&&res.error) throw new Error('rpc:'+res.error);
  return sub;
}
async function looksPrivate(){
  try{
    if(!navigator.storage||!navigator.storage.estimate) return false;
    const q=await navigator.storage.estimate();
    return (q.quota||0)>0 && (q.quota||0) < 120*1024*1024;
  }catch(e){ return false; }
}
async function pushStatus(){
  if(!AUTH.token) return null;
  try{
    const r=await rpc('sekka_push_status',{p_token:AUTH.token});
    if(r&&typeof r.subs==='number'){ PUSH_SUBS=r.subs; renderNotifBar(); }
    return PUSH_SUBS;
  }catch(e){ return PUSH_SUBS; }
}
async function enablePush(){
  if(PUSH_BUSY || !AUTH.token) return;
  const epoch=AUTH.epoch;
  const st=pushState();
  if(st!=='ask'&&st!=='no_sub'){ renderNotifBar(); return; }
  PUSH_BUSY=true;
  try{
    await pushReset; if(!sessionActive(epoch)) return;
    const privateMode=await looksPrivate(); if(!sessionActive(epoch)) return;
    if(privateMode){ setPushFail('private','quota'); return; }
    if(st==='ask'){
      let p;
      try{ p=await Notification.requestPermission(); }
      catch(err){ if(!sessionActive(epoch)) return; setPushFail('perm',(err&&err.name)||'request_failed'); return; }
      if(!sessionActive(epoch)) return;
      if(p!=='granted'){ setPushFail('perm','permission:'+p); renderNotifBar(); return; }
    }
    let reg;
    try{ reg=await pushReg(); }
    catch(err){ if(!sessionActive(epoch)) return; setPushFail('sw',(err&&err.name)||'register_failed'); return; }
    if(!sessionActive(epoch)) return;
    try{ await pushSubscribe(reg,epoch); }
    catch(err){
      if(!sessionActive(epoch)) return;
      const pm=String((err&&err.message)||'');
      /* the endpoint already belongs to another account on this device: say so, never fake success */
      if(pm.indexOf('taken')>=0){ setPushFail('sub','الجهاز ده متسجل على حساب تاني'); return; }
      setPushFail('sub',((err&&err.name)||'subscribe_failed')+(err&&err.message?(' · '+err.message.slice(0,70)):'')); return;
    }
    await pushStatus(); if(!sessionActive(epoch)) return;
    if(PUSH_SUBS===0){ setPushFail('sub','stored:0'); return; }
    PUSH_FAIL=null;
    renderNotifBar();
    toast('الإشعارات اتفعّلت 🔔');
  } finally { if(sessionActive(epoch)) PUSH_BUSY=false; }
}
async function pushNotify(kind, rideId){
  try{
    if(!AUTH.token) return;
    await fetch(PUSH_FN,{method:'POST',headers:{'Content-Type':'application/json','apikey':AKEY,'Authorization':'Bearer '+AKEY},
      body:JSON.stringify({token:AUTH.token, kind:kind, ride:rideId||null})});
  }catch(e){}
}
async function joinFriendRide(rideId,key){
  const epoch=AUTH.epoch, snap=msgOptimisticRead(key);
  try{
    const r=await rpc('sekka_ride_join_friend',{p_token:AUTH.token,p_ride:rideId});
    if(r&&r.error){ msgRestore(snap); toast(r.error==='not_joinable'?'الرحلة دي مش متاحة':(r.error==='no_ride'?'الرحلة خلصت':'مش عارف')); await loadInbox(false); return; }
    if(r&&r.ride) rideApply(r.ride);
    broadcastRide();
    toast('دخلت الرحلة ✈️');
    await loadInbox(false);
    if(sessionActive(epoch)) goScreen('scHome');
  }catch(e){ if(e===SESSION_CHANGED) return; msgRestore(snap); toast('النت مش راضي يوصل — الرحلة زي ما هي'); }
}
let searchTimer=null;
function onSearchInput(){
  if(!AUTH.token) return; const epoch=AUTH.epoch;
  const q=($('#fSearch').value||'').trim();
  clearTimeout(searchTimer);
  SOC.q=q;
  if(q.length<2){ SOC.search=[]; SOC.searching=false; renderFriends(); return; }
  SOC.searching=true; renderFriends();
  searchTimer=setTimeout(async()=>{
    let list=[];
    try{ const r=await rpc('sekka_friend_search',{p_token:AUTH.token,p_q:q}); list=r.users||[]; }catch(e){ list=[]; }
    if(!sessionActive(epoch)) return;
    SOC.searching=false;
    if((SOC.q||'')!==q) return;            /* a newer keystroke already owns the box */
    SOC.search=list; renderFriends();
  },320);
}
async function quickAdd(p){
  try{ const r=await rpc('sekka_friend_request',{p_token:AUTH.token,p_username:p.username});
    if(r.error){ toast({already_sent:'الطلب اتبعت قبل كده',already_friends:'إنتوا صحاب خلاص',self:'ده إنت',incoming:'عندك طلب منه — رد عليه من الرسائل'}[r.error]||'مش عارف'); return; }
    toast('الطلب اتبعت — مستني موافقته');
    pushNotify('friend_request');
    SOC.search=[]; SOC.q=''; $('#fSearch').value='';
    await loadFriends(true);
  }catch(e){ if(e!==SESSION_CHANGED) toast('النت مش راضي يوصل'); }
}
function msgSnap(){ return {items:MSG.items.slice(), unseen:MSG.unseen}; }
function msgRestore(snap){ MSG.items=snap.items; MSG.unseen=snap.unseen; renderMessages(); paintMsgBadge(); }
function msgOptimisticRead(key){
  const snap=msgSnap();
  if(key){ msgMarkRead(key); }
  MSG.unseen=Math.max(0,(MSG.unseen||0)-1);
  renderMessages(); paintMsgBadge();
  return snap;
}
async function respondFriend(username,accept,key){
  const snap=msgOptimisticRead(key);
  try{ const r=await rpc('sekka_friend_respond',{p_token:AUTH.token,p_username:username,p_accept:accept});
    if(r&&r.error){ msgRestore(snap); toast('السيرفر رفض الطلب — جرب تاني'); return; }
    toast(accept?'بقيتوا صحاب 🎉':'اتشال'); await loadFriends(true); await loadInbox(true,true);
  }catch(e){ if(e===SESSION_CHANGED) return; msgRestore(snap); toast('النت مش راضي يوصل — الطلب زي ما هو'); }
}
async function removeFriend(username,name){
  const label=String(name||username||'').trim();
  const ok=await askConfirm('شيل من الصحاب','هتشيل «'+label+'» من صحابك؟','تمام','بلاش');
  if(!ok) return;
  try{ await rpc('sekka_friend_remove',{p_token:AUTH.token,p_username:username}); await loadFriends(true); }
  catch(e){ toast('مش عارف أشيله دلوقتي، جرّب تاني'); }
}
function renderAvatarGrid(){
  const g=$('#avGrid'); if(!g) return; g.innerHTML='';
  const cur=(AUTH.user&&AUTH.user.avatar)||'pilot';
  AVATARS.forEach(a=>{
    const b=document.createElement('button'); b.className='avopt'+(a[0]===cur?' on':'');
    b.appendChild(avatarCanvas(a[0],38));
    const s=document.createElement('span'); s.textContent=a[1]; b.appendChild(s);
    b.onclick=()=>setAvatar(a[0]);
    g.appendChild(b);
  });
}
async function setAvatar(id){
  try{ const r=await rpc('sekka_avatar_set',{p_token:AUTH.token,p_avatar:id});
    if(r.user){ applyUser(r.user); renderAvatarGrid(); toast('الشخصية اتغيرت'); }
  }catch(e){ if(e!==SESSION_CHANGED) toast('النت مش راضي يوصل'); }
}
function setNav(id){
  document.querySelectorAll('#navStrip .nv').forEach(b=>b.classList.toggle('on',b.dataset.go===id));
}
function goScreen(id){
  if(!AUTH.token){ showScreen('scAuth'); return; }
  showScreen(id); setNav(id);
  if(id==='scFriends') loadFriends();
  if(id==='scMessages'){ loadInbox(true,true); renderNotifBar(); }
  if(id==='scCrew'){ loadFriends().then(loadCrew); }
  if(id==='scProfile'){ applyUser(AUTH.user); renderAvatarGrid(); }
  if(id==='scAdmin'){ if(!isAdmin()){ showScreen('scProfile'); return; } loadAdmin(); }
  if(id==='scAdminRide'){ if(!isAdmin()){ showScreen('scProfile'); return; } }
  if(id==='scHome') drawHero();
}

/* ---- crews ---- */
const CREW={crew:null,list:[]};
/* ---- crew rides: server-backed, survive refresh, visible to the whole crew ---- */
const RIDE={id:null,members:[],count:0,joined:false,from:'',to:'',mins:0,startedAt:0,by:''};
function rideApply(r){
  if(!r){ RIDE.id=null; RIDE.members=[]; RIDE.count=0; RIDE.joined=false; RIDE.from=''; RIDE.to=''; RIDE.mins=0; RIDE.startedAt=0; RIDE.by=''; RIDE.joinable=true; }
  else {
    RIDE.id=r.id; RIDE.members=r.members||[]; RIDE.count=(r.count!=null?r.count:RIDE.members.length);
    RIDE.joined=!!r.joined; RIDE.mine=!!r.mine; RIDE.from=r.from||''; RIDE.to=r.to||''; RIDE.mins=r.mins||0; RIDE.by=r.by||'';
    RIDE.startedAt=r.started_at?new Date(r.started_at).getTime():0;
    RIDE.breakStop=r.break_stop||''; RIDE.breakUntil=r.break_until?new Date(r.break_until).getTime():0;
    RIDE.breakSecs=r.break_secs||0; RIDE.rests=r.rests||[];
    RIDE.joinable=(r.joinable!==false);
  }
  adoptRideRoute();
  syncJoinableUI();
  renderRideBanner(); buildCrew(); rideChannel();
}
/* the joinable switch is only read when a ride starts, so while a ride is live it shows the
   server's own value and is not editable - a toggle that promises nothing is worse than none */
function syncJoinableUI(){
  const c=$('#joinableChk'); if(!c) return;
  c.checked=!!RIDE.joinable;
  c.disabled=!!(RIDE&&RIDE.id);
  updateFriendsHint();
}
function renderCrewRides(){
  const w=$('#crewRides'); if(!w) return;
  const list=(RIDE.crewList||[]);
  w.innerHTML='';
  /* The list includes the current ride when it belongs to this crew. */
  if(!list.length){ const d=document.createElement('div'); d.className='empty';
    d.textContent=(RIDE.id&&RIDE.joined)?'مفيش حد تاني من الشلة في رحلة دلوقتي.':'مفيش حد من الشلة في رحلة دلوقتي.';
    w.appendChild(d); return; }
  list.forEach(r=>{
    const row=document.createElement('div'); row.className='prow';
    const t=document.createElement('div');
    const who=r.by_name||r.by||'';
    const cnt=(r.count!=null?r.count:1);
    t.innerHTML='<div class="mname">'+esc(who)+' في رحلة</div><div class="msub">'+esc(r.from||'')+' → '+esc(r.to||'')+' · <span dir="ltr" class="num">'+ar(cnt)+'</span> راكب · <span dir="ltr" class="num">'+ar(r.mins||0)+'</span> دقيقة</div>';
    row.appendChild(t);
    /* every open ride in the crew is listed now, so each row says what you can do with it
       instead of hiding the ones you cannot join */
    const badge=document.createElement('span'); badge.className='crewbadge';
    if(r.mine){ badge.textContent='إنت في الرحلة'; row.appendChild(badge); }
    else if(r.landed){ badge.className='crewbadge'; badge.textContent='نزلت من الرحلة دي'; row.appendChild(badge); }
    else if(r.joinable===false){ badge.className='crewbadge'; badge.textContent=(cnt>=10?'مليانة':'مقفولة للانضمام'); row.appendChild(badge); }
    else { const b=document.createElement('button'); b.className='btn small'; b.textContent='انضم ليه'; b.onclick=()=>joinRideById(r.id); row.appendChild(b); }
    w.appendChild(row);
  });
}
async function joinRideById(id){
  try{
    const r=await rpc('sekka_ride_join',{p_token:AUTH.token,p_ride:id});
    if(r&&r.error){ toast(r.error==='not_joinable'?'الرحلة دي مش متاحة للشلة':(r.error==='no_ride'?'الرحلة خلصت':'مش عارف')); await rideRefresh(); return; }
    if(r&&r.ride) rideApply(r.ride);
    broadcastRide(); await rideRefresh(); toast('دخلت الرحلة ✈️');
  }catch(e){ if(e!==SESSION_CHANGED) toast('النت مش راضي يوصل'); }
}
function renderRideBanner(){
  const inRide = !!(RIDE.id && RIDE.joined);
  const on = !!(RIDE.id && !RIDE.joined);
  /* a rider who is already in a ride gets a button that opens it, not one that offers to board */
  { const gb=document.getElementById('goBtn'); if(gb) gb.textContent = inRide ? 'افتح الرحلة' : 'اركب الطيارة ✈️'; }
  [['#rideJoined','#rjLine','#rjAv'],['#rideJoined2','#rjLine2','#rjAv2']].forEach(([barSel,lineSel,avSel])=>{
    const bar=document.querySelector(barSel); if(!bar) return;
    bar.classList.toggle('on',inRide);
    if(!inRide) return;
    const left=Math.max(0,RIDE.mins*60-Math.floor((Date.now()-RIDE.startedAt)/1000));
    const t=document.querySelector(lineSel);
    if(t){
      const brk=RIDE.breakUntil&&RIDE.breakUntil>Date.now();
      const bs=Math.max(0,Math.floor((RIDE.breakUntil-Date.now())/1000));
      if(brk){
        t.textContent = 'راحة في '+(RIDE.breakStop||'المحطة')+' لحد '+new Date(RIDE.breakUntil).toLocaleTimeString(LOC,{hour:'2-digit',minute:'2-digit'})+' · فاضل '+Math.floor(bs/60)+':'+String(bs%60).padStart(2,'0');
      } else {
        /* keep each piece on one line and break only between pieces, so the
           route, the rider count and the countdown never split mid-phrase */
        t.textContent='';
        const p1=document.createElement('span'); p1.className='keep'; p1.textContent=RIDE.from+' → '+RIDE.to;
        const p2=document.createElement('span'); p2.className='keep';
        const ns=document.createElement('span'); ns.setAttribute('dir','ltr'); ns.className='num'; ns.textContent=ar(RIDE.count);
        p2.appendChild(ns); p2.appendChild(document.createTextNode(' راكب'));
        const p3=document.createElement('span'); p3.className='keep'; p3.textContent='فاضل '+fmt(left);
        [p1,document.createTextNode(' · '),p2,document.createTextNode(' · '),p3].forEach(n=>t.appendChild(n));
      }
    }
    const box=document.querySelector(avSel);
    if(box){ box.innerHTML=''; const n=document.createElement('span'); n.className='rbcount'; n.textContent=ar(RIDE.count)+' راكب'; box.appendChild(n); }
  });
  ['#rideBanner','#rideBanner2'].forEach(sel=>{
    const b=$(sel); if(!b) return;
    b.classList.toggle('on',on);
    if(!on) return;
    const line=(sel==='#rideBanner'?'#rbLine':'#rbLine2'), av=(sel==='#rideBanner'?'#rbAv':'#rbAv2');
    const lb=$(line);
    const brk2=RIDE.breakUntil&&RIDE.breakUntil>Date.now();
    if(lb) lb.textContent = brk2
      ? 'راحة في '+(RIDE.breakStop||'المحطة')+' لحد '+new Date(RIDE.breakUntil).toLocaleTimeString(LOC,{hour:'2-digit',minute:'2-digit'})+' · '+ar(RIDE.count)+' راكب'
      : RIDE.from+' → '+RIDE.to+' · '+ar(RIDE.count)+' راكب'+(RIDE.by?' · بدأها '+RIDE.by:'');
    const box=$(av);
    if(box){ box.innerHTML='';
      RIDE.members.slice(0,6).forEach(m=>{ const cv=document.createElement('canvas'); cv.width=20;cv.height=20;
        drawAvatar(cv,m.avatar,20); cv.title=m.name||m.username; box.appendChild(cv); });
    }
  });
}
let SBCH=null, SB=null, SBLOAD=false, SBWAIT=[];
function ensureSupabase(cb){
  if(window.supabase){ try{cb()}catch(e){} return; }
  SBWAIT.push(cb);
  if(SBLOAD) return;
  SBLOAD=true;
  const s=document.createElement('script');
  s.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js';
  s.async=true;
  s.onload=function(){ const w=SBWAIT.slice(); SBWAIT=[]; w.forEach(f=>{try{f()}catch(e){}}); };
  s.onerror=function(){ SBWAIT=[]; };
  document.head.appendChild(s);
}
function rideChannel(){
  if(SBCH||!CREW.crew||!AUTH.token) return SBCH;
  if(!window.supabase){ ensureSupabase(function(){ rideChannel(); }); return null; }
  try{
    if(!SB) SB=window.supabase.createClient('https://tlonjsputkfyeybuwlbo.supabase.co',AKEY);
    if(!SB) return null;
    const epoch=AUTH.epoch;
    SBCH=SB.channel('sekka-ride-'+CREW.crew.id,{config:{broadcast:{self:false}}})
      .on('broadcast',{event:'ride'},()=>{ if(sessionActive(epoch)) rideRefresh(); })
      .subscribe();
  }catch(e){}
  return SBCH;
}
function broadcastRide(){ try{ const c=rideChannel(); if(c) c.send({type:'broadcast',event:'ride',payload:{t:Date.now()}}); }catch(e){} }

async function rideRefresh(){
  const token=AUTH.token; if(!token) return;
  try{
    const r=await rpc('sekka_ride_me',{p_token:token}); if(token!==AUTH.token || !r || r.error) return;
    if(r.auto && r.auto.id) noteAutoEnded(r.auto);
    if(S.landing) return;                                     /* a landing is in flight: do not revive the ride */
    if(S.landedId && r.ride && r.ride.id===S.landedId){       /* the server still has the ride I landed open: close it, do not re-attach */
      try{ await rpc('sekka_ride_end',{p_token:AUTH.token}); }catch(e){}
      return;
    }
    if(!r.ride && !RIDE.id && window.__rideRestored && S.started && !$('#scLanded').classList.contains('on')){   /* the server has no ride: the local copy is a ghost. The landing summary is the exception: right after a landing the server has already closed the ride, so this guard yanked the rider off the summary about a second after it painted. Keep the summary up until the rider taps the buttons on it. */
      clearRide(); resetFlight(); showScreen('scHome'); setNav('scHome'); return;
    }
    if(!r.ride && RIDE.id && RIDE.joined){                    /* the ride ended without me: close the flight here too */
      const _el=serverElapsed();
      RIDE.id=null; RIDE.joined=false;
      if(_el!=null){ S.elapsed=_el; S.p=Math.min(1,_el/(S.mins*60)); }
      land(_el!=null && _el>=S.mins*60-1);
      return;
    }
    rideApply(r.ride);
    RIDE.crewList=Array.isArray(r.crew_rides)?r.crew_rides:[];
    const flying=(Array.isArray(r.crew_flying)?r.crew_flying:[]).slice().sort();
    const rosterChanged=JSON.stringify(RIDE.crewFlying||[])!==JSON.stringify(flying);
    RIDE.crewFlying=flying;
    if(rosterChanged && $('#scCrew').classList.contains('on')) renderCrewMembers();
    renderCrewRides();
    if(RIDE.id && RIDE.joined && RIDE.startedAt && !$('#scFlight').classList.contains('on') && $('#scHome').classList.contains('on')){
      startFlight(true); syncToRide();
    }
    if(RIDE.id && RIDE.joined && RIDE.startedAt && $('#scFlight').classList.contains('on')){
      syncToRide();
    }
  }catch(e){}
}
async function rideStartServer(){
  if(!AUTH.token) return; const epoch=AUTH.epoch;
  if(!CREW.crew){ try{ await loadCrew(); }catch(e){} }
  if(!sessionActive(epoch)) return;
  // a ride does not need a crew: riding alone is fine, and no crew is created for you
  try{
    const jn=document.getElementById('joinableChk'); const jv=jn?!!jn.checked:true; updateFriendsHint();
    const r=await rpc('sekka_ride_start',{p_token:AUTH.token,p_from:cln(S.route.from),p_to:cln(S.route.to),p_mins:cmins(S.mins),p_joinable:jv});
    if(r&&r.error){ toast(r.error==='no_session'?'الجلسة خلصت، سجّل دخول تاني':'مش عارف أبدأ الرحلة'); return; }
    if(r&&r.ride) rideApply(r.ride);
    broadcastRide(); await rideRefresh();
    if(!sessionActive(epoch)) return;
    // tell the friends (and the crew) about the new ride; the server picks who gets it
    if(RIDE.id && RIDE.joined && jv){
      pushNotify('ride_start', RIDE.id);
      if(CREW.crew && CREW.crew.id) pushNotify('crew_ride', RIDE.id);
    }
    // if another member's start won the race, the ride exists but we are not on it yet: join it
    if(RIDE.id && !RIDE.joined){ await rideJoinServer(); }
  }catch(e){ if(e!==SESSION_CHANGED) toast('النت مش راضي يوصل'); }
}
async function rideJoinServer(){
  if(!AUTH.token||!RIDE.id) return; const epoch=AUTH.epoch;
  try{
    const r=await rpc('sekka_ride_join',{p_token:AUTH.token,p_ride:RIDE.id});
    if(r.error){ toast(r.error==='full'?'الرحلة كملت 10 ركاب':'مش عارف أنضم للرحلة'); return; }
    rideApply(r.ride); broadcastRide(); await rideRefresh();
    if(sessionActive(epoch)){ startFlight(true); syncToRide(); toast('انضميت للرحلة ✈️'); }
  }catch(e){ toast('مش عارف أنضم للرحلة دلوقتي، جرّب تاني'); }
}
async function rideLeaveServer(){
  if(!AUTH.token) return;
  try{ await rpc('sekka_ride_leave',{p_token:AUTH.token}); }catch(e){ if(e===SESSION_CHANGED) return; toast('مش عارف أخرج من الرحلة على السيرفر — جرّب تاني'); }
  rideApply(null); broadcastRide();
  toast('خرجت من الرحلة');
}
async function rideEndServer(){
  if(!AUTH.token) return;
  try{ await rpc('sekka_ride_end',{p_token:AUTH.token}); }catch(e){ if(e===SESSION_CHANGED) return; toast('الرحلة لسه مسجّلة على السيرفر — اضغط هبوط تاني'); }
  rideApply(null); broadcastRide();
}
function breakLine(){
  if(!(S.onBreak && S.breakUntil>Date.now())) return '';
  const l=Math.max(0,Math.floor((S.breakUntil-Date.now())/1000));
  return 'راحة في '+(S.breakStop||'المحطة')+' لحد '+new Date(S.breakUntil).toLocaleTimeString(LOC,{hour:'2-digit',minute:'2-digit'})+' — فاضل '+Math.floor(l/60)+':'+String(l%60).padStart(2,'0');
}
/* the ride is the truth: while you are in one, the selected route, the route cards, the banner and the
   flight screen all describe that ride's from/to and its minutes. A locally picked route can only choose
   what you are about to start, never what you are already flying. */
function adoptRideRoute(){
  if(!RIDE.id || !RIDE.joined) return;
  const m=(typeof ROUTES!=='undefined')?ROUTES.filter(r=>r.from===RIDE.from&&r.to===RIDE.to)[0]:null;
  let changed=false;
  if(m && S.route!==m){ S.route=m; S.mins=routeMins(m); changed=true; }
  if(RIDE.mins && S.mins!==RIDE.mins){ S.mins=RIDE.mins; changed=true; }
  if(changed){
    try{ buildRoutes(); buildLens(); paintStamp(); }catch(e){}
    /* the flight screen paints its own copy of the route: repaint it too, or the header keeps the
       route you picked before you joined and disagrees with the banner */
    try{
      const hr=document.getElementById('hudRoute'); if(hr) hr.textContent=S.route.from+' → '+S.route.to;
      const sn=document.getElementById('sessName'); if(sn) sn.textContent='رحلة '+ar(S.mins)+' دقيقة';
      buildPath();
    }catch(e){}
  }
}
function syncToRide(){
  if(!RIDE.id||!RIDE.startedAt) return;
  adoptRideRoute();
  const _se=serverElapsed();
  const el=(_se!=null?_se:(Date.now()-RIDE.startedAt)/1000);
  S.elapsed=Math.max(0,Math.min(S.mins*60,el)); S.p=S.elapsed/(S.mins*60);
  S.started=true;
  if(S.p>=1 && !S.landing){ S.running=false; land(true); return; }   /* the server clock says the flight is over: land, do not freeze */
  S.running=S.p<1;
  const onBr=!!((RIDE.breakUntil && RIDE.breakUntil>Date.now()) || (S.onBreak && S.breakUntil>Date.now()));
  if(onBr){ S.onBreak=true; S.breakStop=RIDE.breakStop||S.breakStop||''; S.breakUntil=RIDE.breakUntil; S.running=false; S.clockBase=S.elapsed; S.resumedAt=0; saveRide(); }
  else if(S.onBreak && !(S.breakUntil>Date.now())){ S.onBreak=false; }
  $('#startBtn').disabled=(onBr?false:S.running); $('#pauseBtn').disabled=(onBr?true:!S.running);
  /* the ride is already running: the button must say what it does, never offer to start it again */
  $('#startBtn').textContent = onBr ? 'كمّل المذاكرة ▶' : (S.running ? 'الرحلة شغالة' : 'ابدأ المذاكرة ▶');
  $('#bubble').textContent=breakLine()||(((RIDE&&RIDE.crew_id&&CREW.crew&&((CREW.crew.members||[]).length>1)))?'إنت مع الشلة في نفس الرحلة — الطيارة ماشية بوقت الرحلة.':'الطيارة ماشية بوقت الرحلة.');
}

async function loadCrew(){
  if(!AUTH.token) return;
  try{
    const r=await rpc('sekka_crew_me',{p_token:AUTH.token});
    CREW.crew=r.crew||null;
    if(!CREW.crew){
      const l=await rpc('sekka_crew_list',{p_token:AUTH.token,p_q:''});
      CREW.list=l.crews||[];
    }
    renderCrew();
  }catch(e){
    if(e===SESSION_CHANGED) return;
    const w=$('#crewListWrap');
    if(w&&!w.children.length){ w.innerHTML=''; const n=document.createElement('div'); n.className='empty';
      n.textContent='مش قادر أوصل بالسيرفر — اتأكد من النت وجرب تاني.'; w.appendChild(n); }
  }
  await rideRefresh();
}
let CREWREQ={pending:[],mine:[]};
async function loadCrewRequests(){
  if(!AUTH.token) return;
  try{ const r=await rpc('sekka_crew_requests_list',{p_token:AUTH.token});
    if(r&&!r.error){ CREWREQ={pending:r.pending||[],mine:r.mine||[]}; renderCrewRequests(); }
  }catch(e){}
}
function renderCrewRequests(){
  /* my own open requests: the server already tells us which crews are waiting on my request and since when,
     so a rider who asked to join a private crew sees that it is waiting - after a reload or on another device too */
  const mw=$('#crewMineReq');
  if(mw){
    mw.innerHTML='';
    const mine=CREWREQ.mine||[];
    if(mine.length){
      const mh=document.createElement('div'); mh.className='sechead'; mh.textContent='طلبك مستني موافقة';
      mw.appendChild(mh);
      const ml=document.createElement('div'); ml.className='list';
      mine.forEach(q=>{
        const row=document.createElement('div'); row.className='prow';
        const ic=document.createElement('div'); ic.className='pdot'; ic.textContent='⏳'; ic.style.width='34px'; ic.style.height='34px';
        const meta=document.createElement('div'); meta.className='pmeta';
        const bb=document.createElement('b'); bb.textContent=(q.crew_name||'—');
        const sp=document.createElement('span'); sp.textContent='مستني موافقة الشلة'+(q.at?' · '+relTime(Date.parse(q.at)):'');
        meta.appendChild(bb); meta.appendChild(sp);
        row.appendChild(ic); row.appendChild(meta); ml.appendChild(row);
      });
      mw.appendChild(ml);
    }
  }
  const w=$('#crewReqWrap'); if(!w) return;
  w.innerHTML='';
  const p=CREWREQ.pending||[];
  if(!p.length) return;
  const h=document.createElement('div'); h.className='sechead'; h.textContent='طلبات انضمام ('+ar(p.length)+')'; w.appendChild(h);
  const list=document.createElement('div'); list.className='list';
  p.forEach(q=>{
    const row=prow(Object.assign({},q,{trips:0}),[]);
    const act=row.querySelector('.pact');
    const ok=document.createElement('button'); ok.className='btn small'; ok.textContent='اقبل';
    ok.onclick=()=>respondCrewRequest(q.username,true);
    const no=document.createElement('button'); no.className='btn small ghost'; no.textContent='بلاش';
    no.onclick=()=>respondCrewRequest(q.username,false);
    act.appendChild(ok); act.appendChild(no);
    list.appendChild(row);
  });
  w.appendChild(list);
}
async function respondCrewRequest(username,accept){
  try{
    const r=await rpc('sekka_crew_request_respond',{p_token:AUTH.token,p_username:username,p_accept:accept});
    if(r&&r.error){ toast({no_request:'الطلب مش موجود',crew_full:'الشلة كملت 10',no_crew:'إنت مش في شلة'}[r.error]||'مش عارف'); return; }
    toast(accept?(r&&r.joined?'دخل الشلة 🎈':'اتقبل'):'اتشال');
    await loadCrew(); await loadCrewRequests();
  }catch(e){ if(e!==SESSION_CHANGED) toast('النت مش راضي يوصل'); }
}
function crewMinutesUnit(n){return Number(n)===0?'دقايق':pl(n,'دقيقة','دقيقتين','دقايق');}
function renderCrewMembers(){
  const w=$('#crewMembers'), crew=CREW.crew;
  if(!w||!crew) return;
  const flying=new Set(RIDE.crewFlying||[]);
  w.replaceChildren(...crew.members.map(m=>{
    const row=prow(m,[]);
    const minutes=typeof m.ride_mins==='number'?m.ride_mins:0;
    const sub=row.querySelector('.pmeta > span');
    if(sub) sub.append(' · ', ar(minutes)+' '+crewMinutesUnit(minutes));
    if(flying.has(m.username)){
      const status=document.createElement('span'); status.className='crew-flight-status'; status.textContent='في الجو دلوقتي';
      row.querySelector('.pmeta > b').append(' ',status);
    }
    const role=document.createElement('span'); role.className='crewbadge';
    role.textContent=m.username===crew.owner?'مالك':'عضو'; row.querySelector('.pact').append(role);
    return row;
  }));
}
function renderCrew(){
  const mine=$('#crewMine'), none=$('#crewNone');
  if(!mine||!none) return;
  const c=CREW.crew;
  mine.style.display=c?'block':'none'; mine.hidden=!c;
  none.style.display=c?'none':'block'; none.hidden=!!c;
  if(c){
    $('#crewName').textContent=c.name;
    const b=$('#crewBadge'); b.textContent=c.private?'خاصة':'عامة'; b.classList.toggle('priv',!!c.private);
    /* if he is already in a ride, the crew button must not invite him to board: it re-attaches to
       the ride he is on, so say that */
    const rb=$('#crewRideBtn');
    if(rb) rb.textContent = (RIDE && RIDE.id && RIDE.joined) ? 'ارجع لرحلتك ✈️' : 'اركبوا الطيارة ✈️';
    /* the crew totals are summed from the same member rows printed right below, so the tile can never
       say «0 رحلة» under a row that says «1 رحلة»: a member who just landed is credited on both at once */
    const _ctrips=(c.members||[]).reduce((s,m)=>s+(m.trips||0),0);
    const _cmins=(c.members||[]).reduce((s,m)=>s+(m.ride_mins||0),0);
    $('#crewTrips').textContent=String(_ctrips);
    { const ct=$('#crewTripsT'); if(ct) ct.textContent=pl(_ctrips,'رحلة مكتملة','رحلتين مكتملتين','رحلات مكتملة')+' في الشلة'; }
    $('#crewMins').textContent=String(_cmins);
    const minsLabel=$('#crewMinsT'); if(minsLabel) minsLabel.textContent=crewMinutesUnit(_cmins)+' في الجو';
    $('#crewCount').textContent='('+c.members.length+' من 10)';
    renderCrewMembers();
    loadCrewRequests();
    const aw=$('#crewAddWrap'); aw.innerHTML='';
    const inCrew=new Set(c.members.map(m=>m.username));
    const addable=SOC.friends.filter(f=>!inCrew.has(f.username));
    if(!addable.length){ const e=document.createElement('div'); e.className='empty'; e.textContent='كل صحابك معاك في الشلة، أو لسه مضفتش صحاب.'; aw.appendChild(e); }
    addable.forEach(f=>aw.appendChild(prow(f,[{label:'ضيفه',mini:true,fn:()=>addToCrew(f.username)}])));
    return;
  }
  loadCrewRequests();
  const lw=$('#crewListWrap'); lw.innerHTML='';
  if(!CREW.list.length){ const e=document.createElement('div'); e.className='empty'; e.textContent='مفيش شلل عامة لسه. اعمل واحدة وابعت لصحابك.'; lw.appendChild(e); return; }
  CREW.list.forEach(cr=>{
    const row=document.createElement('div'); row.className='prow';
    const ic=document.createElement('div'); ic.className='pdot'; ic.textContent='🎈'; ic.style.width='34px'; ic.style.height='34px'; row.appendChild(ic);
    const m=document.createElement('div'); m.className='pmeta';
    m.innerHTML='<b>'+esc(cr.name)+'</b><span>'+ar(cr.members)+' '+pl(cr.members,'عضو','عضوين','أعضاء')+' · '+ar(cr.trips)+' '+pl(cr.trips,'رحلة مكتملة','رحلتين مكتملتين','رحلات مكتملة')+'</span>';
    row.appendChild(m);
    const act=document.createElement('div'); act.className='pact';
    const b=document.createElement('button'); b.className='btn small'; b.textContent='انضم';
    b.onclick=()=>joinCrew(cr.id,null); act.appendChild(b);
    row.appendChild(act);
    lw.appendChild(row);
  });
}
async function createCrew(){
  const nm=($('#crewNewName').value||'').trim();
  if(!nm){ toast('اكتب اسم الشلة'); return; }
  if(nm.length<2){ toast('اسم الشلة حرفين على الأقل'); return; }
  try{
    const r=await rpc('sekka_crew_create',{p_token:AUTH.token,p_name:cln(nm),p_private:$('#crewPrivate').checked});
    if(r.error){ toast({in_crew:'إنت في شلة خلاص',name_taken:'الاسم محجوز، جرّب اسم تاني',bad_name:'الاسم قصير'}[r.error]||'مش عارف'); return; }
    CREW.crew=r.crew; $('#crewNewName').value=''; renderCrew(); toast('الشلة اتعملت 🎈');
  }catch(e){ if(e!==SESSION_CHANGED) toast('النت مش راضي يوصل'); }
}
async function joinCrew(id,name){
  try{
    const r=await rpc('sekka_crew_join',{p_token:AUTH.token,p_crew_id:id,p_name:cln(name)||null});
    if(r&&r.requested){ CREW.crew=null; renderCrew(); toast('بعتنا طلب انضمام لـ«'+((r.crew&&r.crew.name)||'الشلة')+'» — مستني موافقة الشلة'); await loadCrew(); try{ await loadCrewRequests(); }catch(e){} return; }
    if(r.error){ toast({in_crew:'إنت في شلة خلاص',private:'الشلة دي خاصة، محتاج اسمها',no_crew:'مفيش شلة بالاسم ده',crew_full:'الشلة كملت 10'}[r.error]||'مش عارف'); return; }
    CREW.crew=r.crew; renderCrew(); toast('دخلت الشلة 🎈');
    await rideRefresh();
  }catch(e){ if(e!==SESSION_CHANGED) toast('النت مش راضي يوصل'); }
}
async function leaveCrew(){
  try{ try{ await rpc('sekka_ride_soloize',{p_token:AUTH.token}); }catch(e){if(e===SESSION_CHANGED) return;}
       const r=await rpc('sekka_crew_leave',{p_token:AUTH.token}); CREW.crew=r.crew||null; await loadCrew();
       if(RIDE.id && RIDE.joined && RIDE.startedAt && !$('#scFlight').classList.contains('on')){ startFlight(true); syncToRide(); }
       toast('سيبت الشلة'); }catch(e){}
}
async function addToCrew(username){
  try{
    const r=await rpc('sekka_crew_add_friend',{p_token:AUTH.token,p_username:username});
    if(r.error){ toast({they_have_crew:'عنده شلة خلاص',crew_full:'الشلة كملت 10',not_friends:'ده مش من صحابك'}[r.error]||'مش عارف'); return; }
    CREW.crew=r.crew; renderCrew(); toast('اتضاف للشلة');
  }catch(e){ if(e!==SESSION_CHANGED) toast('النت مش راضي يوصل'); }
}

/* ---- pixel confirm dialog ---- */
function askConfirm(title,msg,okLabel,noLabel){
  return new Promise(function(res){
    const w=$('#cfWrap');
    if(!w){ res(window.confirm((title||'')+'\n'+(msg||''))); return; }
    $('#cfTitle').textContent=title||'متأكد؟';
    $('#cfMsg').textContent=msg||'';
    $('#cfOk').textContent=okLabel||'تمام';
    $('#cfNo').textContent=noLabel||'بلاش';
    w.classList.add('on');
    function done(v){
      w.classList.remove('on');
      $('#cfOk').onclick=null; $('#cfNo').onclick=null; w.onclick=null;
      document.removeEventListener('keydown',onKey); cancelConfirm=null;
      res(v);
    }
    function onKey(e){ if(e.key==='Escape'){ e.preventDefault(); done(false); } }
    $('#cfOk').onclick=function(){ done(true); };
    $('#cfNo').onclick=function(){ done(false); };
    w.onclick=function(e){ if(e.target===w) done(false); };
    document.addEventListener('keydown',onKey);
    cancelConfirm=done;
    setTimeout(function(){ const b=$('#cfNo'); if(cancelConfirm===done&&b&&b.focus) b.focus(); },40);
  });
}

/* ---- admin dashboard: everything here is gated on the server, not just hidden ---- */
const ADM={tab:'users',users:[],crews:[],rides:[],tot:{},q:'',detail:null};
function isAdmin(){ return !!(AUTH.user&&AUTH.user.admin); }
function admNum(sel,v){ const e=$(sel); if(e) e.textContent=String(v==null?0:v); }
function fmtWhen(iso){
  if(!iso) return '';
  const d=new Date(iso); if(isNaN(d.getTime())) return '';
  try{ return d.toLocaleString(LOC,{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}); }
  catch(e){ return d.toISOString().slice(0,16).replace('T',' '); }
}
async function loadAdmin(){
  if(!AUTH.token) return;
  const w=$('#admUsersList');
  if(w&&!ADM.users.length) w.innerHTML='<div class="empty">بنجيب البيانات…</div>';
  try{
    const u=await rpc('sekka_admin_users',{p_token:AUTH.token});
    if(u.error){ admFail(u.error); return; }
    const c=await rpc('sekka_admin_crews',{p_token:AUTH.token});
    if(c.error){ admFail(c.error); return; }
    const rd=await rpc('sekka_admin_rides',{p_token:AUTH.token});
    ADM.users=u.users||[]; ADM.tot=u.totals||{}; ADM.crews=c.crews||[]; ADM.rides=(rd&&!rd.error&&rd.rides)||[];
    renderAdmin();
  }catch(e){ if(e!==SESSION_CHANGED) toast('النت مش راضي يوصل'); }
}
function admFail(err){
  if(err==='no_session'){ toast('الجلسة خلصت، سجّل دخول تاني'); return; }
  toast('مش مسموح — الحساب ده مش أدمن');
  showScreen('scProfile');
}
function renderAdmin(){
  admNum('#admUsersN',ADM.tot.users); admNum('#admCrewsN',ADM.tot.crews);
  { const ut=$('#admUsersT'); if(ut) ut.textContent=pl(ADM.tot.users,'مستخدم','مستخدمين','مستخدمين');
    const ct=$('#admCrewsT'); if(ct) ct.textContent=pl(ADM.tot.crews,'شلة','شلتين','شلل'); }
  admNum('#admTripsN',ADM.tot.trips); admNum('#admMinsN',minsLab(ADM.tot.mins,ADM.tot.trips));
  { const at=$('#admTripsT'); if(at) at.textContent=pl(ADM.tot.trips,'رحلة مكتملة','رحلتين مكتملة','رحلات مكتملة');
    const am=$('#admMinsT'); if(am) am.textContent=pl(Math.round(ADM.tot.mins),'دقيقة','دقيقتين','دقايق')+' في الجو'; }
  document.querySelectorAll('#admTabs .tab').forEach(function(t){ t.classList.toggle('on',t.dataset.tab===ADM.tab); });
  const up=$('#admUsersPane'), cp=$('#admCrewsPane'), rp=$('#admRidesPane');
  if(up) up.style.display=ADM.tab==='users'?'':'none';
  if(cp) cp.style.display=ADM.tab==='crews'?'':'none';
  if(rp) rp.style.display=ADM.tab==='rides'?'':'none';
  if(ADM.tab==='users') renderAdmUsers(); else if(ADM.tab==='crews') renderAdmCrews(); else renderAdmRides();
}
function renderAdmRides(){
  const w=$('#admRidesList'); if(!w) return;
  const cc=$('#admRidesCount'); if(cc) cc.textContent='('+ADM.rides.length+')';
  w.innerHTML='';
  if(!ADM.rides.length){ w.innerHTML='<div class="empty">مفيش رحلات دلوقتي.</div>'; return; }
  ADM.rides.forEach(function(r){
    const row=document.createElement('div'); row.className='mrow click';
    const ic=document.createElement('div'); ic.className='mavatar'; ic.textContent='✈️'; row.appendChild(ic);
    const m=document.createElement('div'); m.className='pmeta';
    const st=r.state==='open'?'<span class="tag2 live">شغالة</span>':'<span class="tag2">خلصت</span>';
    m.innerHTML='<div class="mname">'+esc(r['from']||'—')+' → '+esc(r.to||'—')+' '+st+'</div>'+
                '<div class="msub">'+esc(r.crew||'من غير شلة')+' · '+ar((r.riders||[]).length)+' راكب</div>';
    row.appendChild(m);
    const n1=document.createElement('div'); n1.className='mnum';
    n1.innerHTML='<b>'+minsLab(r.mins,1)+'</b><span>'+pl(r.mins,'دقيقة','دقيقتين','دقايق')+'</span>'; row.appendChild(n1);
    row.onclick=function(){ openAdminRide(r.id); };
    w.appendChild(row);
  });
}
function openAdminRide(id){
  const r=(ADM.rides||[]).filter(function(x){ return x.id===id; })[0];
  if(!r){ toast('الرحلة دي مش موجودة'); return; }
  const nm=$('#arName'); if(nm) nm.textContent=(r['from']||'—')+' → '+(r.to||'—');
  const st=$('#arState'); if(st){ st.textContent=r.state==='open'?'شغالة':'خلصت'; st.classList.toggle('priv', r.state!=='open'); }
  const bits=['الشلة: '+(r.crew||'من غير شلة')];
  if(r.started) bits.push('بدأت '+fmtWhen(r.started));
  if(r.ended) bits.push('خلصت '+fmtWhen(r.ended));
  if(r.break_stop) bits.push('راحة عند '+r.break_stop+(r.break_until?' لحد '+fmtWhen(r.break_until):''));
  /* every rest this ride took, so the minute total can be checked instead of trusted */
  const rests=(r.rests||[]).map(function(x){
    const sc=Number(x.secs)||0;
    return esc(x.stop||'محطة')+' '+(sc<60? sc+' ث' : Math.round(sc/60)+' د');
  });
  if(rests.length) bits.push('راحات ('+rests.length+'): '+rests.join(' · '));
  if(Number(r.break_secs)>0) bits.push('وقت الراحة '+Math.round(Number(r.break_secs)/60)+' د');
  const meta=$('#arMeta'); if(meta) meta.textContent=bits.join(' · ');
  admNum('#arMins',minsLab(r.mins,1)); admNum('#arRidersN',(r.riders||[]).length);
  const left=$('#arLeft');
  if(left){
    if(r.state==='open'&&r.started){
      const end=new Date(r.started).getTime()+(r.mins||25)*60000;
      left.textContent=ar(Math.max(0,Math.round((end-Date.now())/60000)))+'د';
    } else left.textContent='—';
  }
  const w=$('#arRidersList');
  if(w){
    w.innerHTML='';
    (r.riders||[]).forEach(function(pp){
      const row=document.createElement('div'); row.className='mrow';
      row.appendChild(avatarCanvas(pp.avatar,34));
      const m=document.createElement('div'); m.className='pmeta';
      m.innerHTML='<div class="mname">'+esc(pp.name||pp.username)+(pp.owner?' <span class="tag2 own">مالك</span>':'')+'</div><div class="msub">'+un(pp.username)+'</div>';
      row.appendChild(m); w.appendChild(row);
    });
  }
  showScreen('scAdminRide'); setNav('scAdmin');
}
function admUserRow(u){
  const row=document.createElement('div'); row.className='mrow';
  row.appendChild(avatarCanvas(u.avatar,34));
  const m=document.createElement('div'); m.className='pmeta';
  const crew=u.crew?('<span class="tag2'+(u.crew_private?' priv':'')+'">🎈 '+esc(u.crew)+'</span>'):'<span style="opacity:.6">من غير شلة</span>';
  m.innerHTML='<div class="mname">'+esc(u.name||u.username)+(u.admin?' <span class="tag2 own">أدمن</span>':'')+'</div>'+
              '<div class="msub">'+un(u.username)+' · '+crew+'</div>';
  row.appendChild(m);
  const n1=document.createElement('div'); n1.className='mnum';
  n1.innerHTML='<b>'+ar(u.trips)+'</b><span>'+pl(u.trips,'رحلة مكتملة','رحلتين مكتملتين','رحلات مكتملة')+'</span>'; row.appendChild(n1);
  const n2=document.createElement('div'); n2.className='mnum';
  n2.innerHTML='<b>'+minsLab(u.mins,u.trips)+'</b><span>'+pl(u.mins,'دقيقة','دقيقتين','دقايق')+'</span>'; row.appendChild(n2);
  if(!u.admin && u.id){
    const del=document.createElement('button'); del.className='btn ghost small'; del.textContent='حذف';
    del.onclick=async function(ev){
      if(ev) ev.stopPropagation();
      const ok=await askConfirm('حذف المستخدم؟','هيتحذف '+u.username+' نهائي. رحلاته وعضويته وصحابه وجلسته بيمشوا معاه، وشلته لو هو مالكها بتنتقل لأقدم عضو فيها، ولو مفيش حد بتتحذف. مفيش رجوع.','احذفه','بلاش');
      if(!ok) return;
      const r=await rpc('sekka_admin_user_del',{p_token:AUTH.token,p_user:u.id});
      if(r.error){ toast(r.error==='self'?'مش تقدر تحذف حسابك':(r.error==='no_user'?'المستخدم مش موجود':'مش عارف أحذف')); return; }
      toast('اتحذف'); ADM.users=[]; ADM.crews=[]; ADM.rides=[]; loadAdmin();
    };
    row.appendChild(del);
  }
  return row;
}
function renderAdmUsers(){
  const w=$('#admUsersList'); if(!w) return;
  const q=(ADM.q||'').trim().toLowerCase();
  const rows=ADM.users.filter(function(u){
    if(!q) return true;
    return (u.username||'').toLowerCase().indexOf(q)>=0 ||
           (u.name||'').toLowerCase().indexOf(q)>=0 ||
           (u.crew||'').toLowerCase().indexOf(q)>=0;
  });
  const cc=$('#admUsersCount'); if(cc) cc.textContent='('+rows.length+(q?' من '+ADM.users.length:'')+')';
  w.innerHTML='';
  if(!rows.length){ w.innerHTML='<div class="empty">مفيش نتايج.</div>'; return; }
  rows.forEach(function(u){ w.appendChild(admUserRow(u)); });
}
function renderAdmCrews(){
  const w=$('#admCrewsList'); if(!w) return;
  const cc=$('#admCrewsCount'); if(cc) cc.textContent='('+ADM.crews.length+')';
  w.innerHTML='';
  if(!ADM.crews.length){ w.innerHTML='<div class="empty">مفيش شلات لسه.</div>'; return; }
  ADM.crews.forEach(function(c){
    const row=document.createElement('div'); row.className='mrow click';
    const ic=document.createElement('div'); ic.className='mavatar'; ic.textContent='🎈'; row.appendChild(ic);
    const m=document.createElement('div'); m.className='pmeta';
    m.innerHTML='<div class="mname">'+esc(c.name)+(c.private?' <span class="tag2 priv">خاصة</span>':'')+(c.riding?' <span class="tag2 live">في رحلة</span>':'')+'</div>'+
                '<div class="msub">'+ar(c.members)+' عضو · المالك '+un(c.owner)+'</div>';
    row.appendChild(m);
    const n1=document.createElement('div'); n1.className='mnum';
    n1.innerHTML='<b>'+ar(c.trips)+'</b><span>'+pl(c.trips,'رحلة مكتملة','رحلتين مكتملتين','رحلات مكتملة')+'</span>'; row.appendChild(n1);
    const n2=document.createElement('div'); n2.className='mnum';
    n2.innerHTML='<b>'+minsLab(c.mins,c.trips)+'</b><span>'+pl(c.mins,'دقيقة','دقيقتين','دقايق')+'</span>'; row.appendChild(n2);
    const del=document.createElement('button'); del.className='btn ghost small'; del.textContent='حذف';
    del.onclick=async function(ev){
      if(ev) ev.stopPropagation();
      const ok=await askConfirm('حذف الشلة؟','هتتحذف شلة '+c.name+' ورحلاتها. الأعضاء مش هيتحذفوا، بس هيخرجوا منها. مفيش رجوع.','احذفها','بلاش');
      if(!ok) return;
      const r=await rpc('sekka_admin_crew_del',{p_token:AUTH.token,p_crew:c.id});
      if(r.error){ toast(r.error==='no_crew'?'الشلة مش موجودة':'مش عارف أحذف'); return; }
      toast('اتحذفت'); ADM.users=[]; ADM.crews=[]; ADM.rides=[]; loadAdmin();
    };
    row.appendChild(del);
    row.onclick=function(){ openAdminCrew(c.id); };
    w.appendChild(row);
  });
}
async function openAdminCrew(id){
  if(!AUTH.token) return;
  try{
    const r=await rpc('sekka_admin_crew',{p_token:AUTH.token,p_crew_id:id});
    if(r.error){
      if(r.error==='no_crew') toast('الشلة دي مش موجودة');
      else admFail(r.error);
      return;
    }
    ADM.detail=r;
    renderAdminCrew();
    showScreen('scAdminCrew'); setNav('scAdmin');
  }catch(e){ if(e!==SESSION_CHANGED) toast('النت مش راضي يوصل'); }
}
function renderAdminCrew(){
  const d=ADM.detail||{}, c=d.crew||{}, ms=d.members||[], rs=d.rides||[];
  const nm=$('#acName'); if(nm) nm.textContent=c.name||'—';
  const bd=$('#acBadge'); if(bd){ bd.textContent=c.private?'خاصة':'عامة'; bd.classList.toggle('priv',!!c.private); }
  const meta=$('#acMeta');
  if(meta){
    const bits=['المالك '+unt(c.owner||'—')];
    if(c.created) bits.push('اتعملت '+fmtWhen(c.created));
    bits.push(c.private?'شلة خاصة':'شلة عامة');
    meta.textContent=bits.join(' · ');
  }
  admNum('#acMembersN',ms.length); admNum('#acTripsN',c.trips); admNum('#acMinsN',minsLab(c.mins,c.trips));
  { const at=$('#acTripsT'); if(at) at.textContent=pl(c.trips,'رحلة مكتملة','رحلتين مكتملة','رحلات مكتملة');
    const am=$('#acMinsT'); if(am) am.textContent=pl(Math.round(c.mins),'دقيقة','دقيقتين','دقايق')+' في الجو'; }
  const live=$('#acLiveN'); if(live){ live.textContent=c.riding?'أيوه':'مفيش'; live.classList.add('txt'); }
  const mc=$('#acMembersCount'); if(mc) mc.textContent='('+ms.length+' من 10)';
  const mw=$('#acMembersList'); mw.innerHTML='';
  if(!ms.length) mw.innerHTML='<div class="empty">الشلة فاضية.</div>';
  ms.forEach(function(m){
    const row=document.createElement('div'); row.className='mrow';
    row.appendChild(avatarCanvas(m.avatar,34));
    const mm=document.createElement('div'); mm.className='pmeta';
    mm.innerHTML='<div class="mname">'+esc(m.name||m.username)+(m.owner?' <span class="tag2 own">مالك</span>':'')+'</div>'+
                 '<div class="msub">'+un(m.username)+' · دخل '+fmtWhen(m.joined)+'</div>';
    row.appendChild(mm);
    const n1=document.createElement('div'); n1.className='mnum';
    n1.innerHTML='<b>'+ar(m.trips)+'</b><span>'+pl(m.trips,'رحلة مكتملة','رحلتين مكتملتين','رحلات مكتملة')+'</span>'; row.appendChild(n1);
    const n2=document.createElement('div'); n2.className='mnum';
    n2.innerHTML='<b>'+minsLab(m.mins,m.trips)+'</b><span>'+pl(m.mins,'دقيقة','دقيقتين','دقايق')+'</span>'; row.appendChild(n2);
    mw.appendChild(row);
  });
  const rc=$('#acRidesCount'); if(rc) rc.textContent='('+rs.length+')';
  const rw=$('#acRidesList'); rw.innerHTML='';
  if(!rs.length){ rw.innerHTML='<div class="empty">الشلة دي لسه مركبتش ولا رحلة.</div>'; return; }
  rs.forEach(function(r){
    const row=document.createElement('div'); row.className='mrow';
    const ic=document.createElement('div'); ic.className='mavatar'; ic.textContent='✈️'; row.appendChild(ic);
    const m=document.createElement('div'); m.className='pmeta';
    const ended=r.ended?('خلصت '+fmtWhen(r.ended)):'ماشية دلوقتي';
    m.innerHTML='<div class="mname">'+esc(r.from)+' → '+esc(r.to)+(r.ended?'':' <span class="tag2 live">ماشية</span>')+'</div>'+
                '<div class="msub">'+ar(r.riders)+' راكب · بدأت '+fmtWhen(r.started)+' · '+ended+'</div>';
    row.appendChild(m);
    const n1=document.createElement('div'); n1.className='mnum';
    n1.innerHTML='<b>'+minsLab(r.mins,1)+'</b><span>'+pl(r.mins,'دقيقة','دقيقتين','دقايق')+'</span>'; row.appendChild(n1);
    rw.appendChild(row);
  });
}

/* ---- debug hooks for screenshots ---- */
const Q=new URLSearchParams(location.search);
if(Q.get('route')){const r=ROUTES.find(r=>r.id===Q.get('route')); if(r)S.route=r;}
if(Q.get('mins'))S.mins=+Q.get('mins');
function boot(){
  const bt=$('#buildTag'); if(bt) bt.textContent=BUILD;
  paintLogo(); setView('cabin');
  // the route chip and the place plaque live under the scene, never over the seats
  const cap=$('#stageCap'), hud=document.querySelector('.stage .hud-top'), pt=$('#placeTag');
  if(cap&&hud){ cap.appendChild(hud); if(pt) cap.appendChild(pt); }
  if(document.fonts&&document.fonts.ready){document.fonts.ready.then(()=>{try{paintStamp(S.trips);drawHero();}catch(e){}});}
  buildRoutes(); buildLens(); $('#tripsTop').textContent=numLab(S.trips);
  buildCrew(); resetFlight(); requestAnimationFrame(loop);
  if(Q.get('screen')==='flight'){
    startFlight();
    if(Q.get('p')){S.p=+Q.get('p'); S.elapsed=S.p*S.mins*60; S.started=true;
      if(Q.get('run')!=='0'){S.running=true;$('#startBtn').disabled=true;$('#pauseBtn').disabled=false;}}
    if(Q.get('bubble'))$('#bubble').textContent=Q.get('bubble');
    if(Q.get('view')==='out')setView('out');
  }
  if(Q.get('screen')==='landed'){startFlight();S.p=1;S.elapsed=S.mins*60;land(true);}
  /* a deploy must be visible on the next load. the service worker keeps the page and the code
     network-first, but a browser with no worker yet can still be served a cached index.html for
     minutes after a deploy - so check the served build once and reload past the cache if it is newer */
  (function(){
    try{
      if(!window.fetch||!window.sessionStorage) return;
      const key='sekka_build_check';
      const seen=+(sessionStorage.getItem(key)||0);
      if(seen>=2) return;
      fetch('index.html?cb='+Date.now(),{cache:'no-store'}).then(function(r){ return r.ok?r.text():''; }).then(function(t){
        const m=/sekka build: (\d+)/.exec(t||''); if(!m) return;
        if(!(+m[1] > +BUILD)) return;
        sessionStorage.setItem(key,String(seen+1));
        location.replace(location.pathname+'?cb='+Date.now());
      }).catch(function(){});
    }catch(e){}
  })();
  try{ if('serviceWorker' in navigator){ navigator.serviceWorker.register('sw.js',{scope:'./'}).catch(function(){}); } }catch(e){}
  if(Q.get('auto')){
    setTimeout(()=>{document.getElementById('goBtn').click();
      setTimeout(()=>{document.getElementById('startBtn').click();},250);},250);
  }
}
boot();
initAuth();


/* ===== crisp rendering: draw at device resolution, snap edges to device pixels ===== */
(function(){
  const _fr=CanvasRenderingContext2D.prototype.fillRect;
  CanvasRenderingContext2D.prototype.fillRect=function(x,y,w,h){
    const m=this.getTransform(), s=m.a||1;
    if(s!==1&&m.b===0&&m.c===0){
      const X0=Math.round(x*s),X1=Math.round((x+w)*s),Y0=Math.round(y*s),Y1=Math.round((y+h)*s);
      x=X0/s; y=Y0/s;
      w=Math.max(1/s,(X1-X0)/s); h=Math.max(1/s,(Y1-Y0)/s);
    }
    return _fr.call(this,x,y,w,h);
  };
  const T=[[document.getElementById('scene'),480,320],[document.getElementById('cabin'),480,270],[document.getElementById('heroCanvas'),480,240],[document.getElementById('authCanvas'),480,180]];
  window.__fitCanvases=function(){
    const dpr=Math.min(3,Math.max(2,window.devicePixelRatio||2));
    T.forEach(function(p){
      const cv=p[0], lw=p[1], lh=p[2];
      if(!cv||!cv.clientWidth) return;
      const W=Math.round(cv.clientWidth*dpr), H=Math.round(cv.clientWidth*(lh/lw)*dpr);
      if(cv.width!==W||cv.height!==H){ cv.width=W; cv.height=H; }
      const x=cv.getContext('2d'), s=W/lw;
      x.setTransform(s,0,0,s,0,0);
      x.imageSmoothingEnabled=false;
    });
  };
  window.__fitCanvases();
  addEventListener('resize',window.__fitCanvases);
  addEventListener('orientationchange',window.__fitCanvases);
  setTimeout(window.__fitCanvases,250);
  setTimeout(window.__fitCanvases,900);
})();
