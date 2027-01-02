// Small drawing kit. Everything is a pure function of time, so every frame is repeatable.
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const ease=v=>{v=clamp(v);return v*v*(3-2*v)};
const prog=(t,a,d)=>ease((t-a)/d);
const pop=(t,a,d=.35)=>{const v=clamp((t-a)/d);return v<=0?0:1+Math.pow(2,-9*v)*Math.sin((v*9-.75)*2.1)*(v<1?1:0)};
const mix=(a,b,k)=>a+(b-a)*k;
const mixp=(a,b,k)=>[mix(a[0],b[0],k),mix(a[1],b[1],k)];
const g=(x,y,body,{s=1,r=0,sx=1,o=1}={})=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s*sx} ${s})" opacity="${o}">${body}</g>`;
const rect=(x,y,w,h,f,r=0,e='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${e}/>`;
const circ=(x,y,r,f,e='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${e}/>`;
const path=(d,f,e='')=>`<path d="${d}" fill="${f}" ${e}/>`;
const line=(pts,c,w)=>`<polyline points="${pts.map(p=>p.join(',')).join(' ')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const txt=(x,y,t,sz,f,e='')=>`<text x="${x}" y="${y}" font-size="${sz}" fill="${f}" text-anchor="middle" ${e}>${t}</text>`;

// Elbow position for a two-part arm from shoulder a to hand b.
function elbow(a,b,l=132,side=1){
  const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.min(Math.hypot(dx,dy),2*l-1)||1;
  const h=Math.sqrt(Math.max(0,l*l-d*d/4)),m=[a[0]+dx/2,a[1]+dy/2],n=Math.hypot(dx,dy)||1;
  return [m[0]-side*dy/n*h,m[1]+side*dx/n*h];
}
const reach=(a,b,l=132)=>{const d=Math.hypot(b[0]-a[0],b[1]-a[1]),m=2*l-2;return d<=m?b:[a[0]+(b[0]-a[0])*m/d,a[1]+(b[1]-a[1])*m/d]};

// A person facing right. Feet at 0,0 when standing; hips at 0,0 when sitting.
function person(o){
  const {skin='#b9784a',shirt='#2f7fb5',dark='#256793',pants='#34405a',hair='#1f1a1a',sit=false,hand=[70,-380],hand2=[-40,-350],
    held='',held2='',mouth='flat',blink=false,long=false,coat=false,lean=0,brow=0,tash=false,kurta=false,jaw=0}=o;
  const hy=sit?0:-330,sh=[0,hy-235],sh2=[-14,hy-232];
  const h1=reach(sh,[hand[0],hand[1]]),h2=reach(sh2,[hand2[0],hand2[1]]);
  const shoe='#2b2422';let b='';
  const arm=(s,h,c,side)=>{const e=elbow(s,h,132,side);return line([s,e,h],c,54)+line([mixp(e,h,.55),h],skin,40)+circ(h[0],h[1],27,skin)};
  const legs=sit
    ? line([[0,-18],[185,-14],[190,190]],'#28324a',76)+rect(158,180,96,36,shoe,16)+line([[-5,-10],[165,0],[160,196]],pants,80)+rect(126,188,102,36,shoe,16)
    : line([[-26,hy],[-34,-30]],'#28324a',74)+rect(-66,-36,100,36,shoe,16)+line([[22,hy],[30,-30]],pants,76)+rect(-4,-36,104,36,shoe,16);
  let u=arm(sh2,h2,dark,1)+held2.replace('@',`${h2[0]} ${h2[1]}`);
  if(long)u+=path(`M-72 ${hy-430} q-52 120 -22 260 q50 26 96 -6 l20 -230 z`,hair);
  const hem=kurta?140:18;
  u+=path(`M-74 ${hy-225} q4 -40 52 -42 h40 q50 4 56 46 l${kurta?16:6} ${225+hem} q-82 20 -166 0 z`,shirt);
  if(coat)u+=path(`M6 ${hy-266} l34 0 l16 120 l-26 40 z`,'#f4f1ea')+path(`M24 ${hy-262} l14 0 l8 88 l-14 20 l-12 -20 z`,'#8d2430')+rect(-40,hy-170,50,18,'#d8b04a',4);
  u+=rect(-20,hy-298,48,54,skin,18);
  const H=[8,hy-368];
  let f=circ(-44,8,18,skin)+rect(-62,-84,136,168,skin,64);
  f+=long?path('M-76 20 q-22 -128 72 -128 q92 0 86 78 q-40 -6 -66 -40 q-22 44 -62 46 q-10 20 -6 44 z',hair)
         :path('M-72 2 q-16 -108 70 -112 q92 -4 82 62 q-60 8 -96 -14 q-14 30 -32 32 q-4 20 -6 34 z',hair);
  const ey=-8;
  f+=blink?line([[14,ey],[30,ey]],'#1c1512',6)+line([[52,ey],[66,ey]],'#1c1512',6):circ(24,ey,8,'#1c1512')+circ(58,ey,8,'#1c1512');
  f+=line([[10,ey-26+brow],[34,ey-30]],hair,8)+line([[50,ey-30],[70,ey-26+brow]],hair,8);
  f+=path('M42 0 q14 16 2 24',"none",'stroke="#8f5731" stroke-width="5" stroke-linecap="round"');
  if(tash)f+=path('M14 38 q28 -18 56 0 q-28 10 -56 0',hair);
  const my=tash?54:48;
  f+=mouth==='chew'?`<ellipse cx="42" cy="${my}" rx="${15-3*jaw}" ry="${4+8*jaw}" fill="#6b2320"/>`
    :mouth==='open'?`<ellipse cx="42" cy="${my+2}" rx="17" ry="${7+9*jaw}" fill="#6b2320"/>`
    :mouth==='sad'?path(`M26 ${my+10} q16 -16 34 0`,'none','stroke="#6b2320" stroke-width="6" stroke-linecap="round"')
    :mouth==='smile'?path(`M24 ${my-4} q18 20 38 0`,'none','stroke="#6b2320" stroke-width="6" stroke-linecap="round"')
    :line([[28,my],[56,my]],'#6b2320',6);
  if(long)f+=circ(4,-44,6,'#c62839')+circ(-44,32,7,'#e8b93c');
  u+=g(H[0],H[1],f,{r:o.nod||0});
  u+=arm(sh,h1,shirt,o.side||1)+held.replace('@',`${h1[0]} ${h1[1]}`);
  return legs+`<g transform="rotate(${lean} 0 ${hy})">${u}</g>`;
}
// Snack packet, centre at 0,0
const packetArt=(open=true)=>path('M-44 -62 l8 8 8 -8 8 8 8 -8 8 8 8 -8 8 8 8 -8 8 8 8 -8 4 124 -8 -8 -8 8 -8 -8 -8 8 -8 -8 -8 8 -8 -8 -8 8 -8 -8 -8 8z','#e23b2e')
  +path('M-42 -6 q42 -34 84 0 l1 30 q-42 30 -86 0z','#ffcf3a')+txt(0,20,'CHIPS',23,'#b3201a')+(open?path('M-36 -56 l12 -12 14 10 14 -10 14 10 14 -8 4 10z','#f4f1ea'):'');
const packet=(x,y,r=0,s=1)=>g(x,y,packetArt(),{r,s});
// flip keeps the writing readable when the person faces left
const heldPacket=(r=0,s=1,dx=18,dy=-38,flip=false)=>`<g transform="translate(@)"><g transform="translate(${dx} ${dy}) rotate(${r}) scale(${flip?-s:s} ${s})">${packetArt()}</g></g>`;
const shadow=(x,y,w,o=.18)=>`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${w*.13}" fill="#000" opacity="${o}"/>`;

// Indian-style twin litter bins on a steel frame: green for wet waste, blue for dry waste.
function bins(x,y,{swing=0,s=1,dryFirst=false}={}){const w=dryFirst?112:-112;
  const bin=(bx,c,d,l,a,b,sw)=>g(bx,-330,
    path('M-92 0 h184 l-16 236 q-2 18 -20 18 h-112 q-18 0 -20 -18z',c)+path('M48 0 h44 l-16 236 q-2 18 -20 18 h-20z',d)
    +path('M-98 2 q4 -104 98 -106 q94 2 98 106z',c)+path('M40 -94 q54 24 58 96 h-44z',d)
    +`<g transform="translate(0 -72)">`+rect(-62,0,124,58,'#14201a',10)+`<g transform="scale(1 ${1-.85*sw})">`+rect(-58,2,116,54,l,8)+rect(-22,40,44,7,d,3)+`</g></g>`
    +txt(0,92,a,45,'#fff')+txt(0,142,'कचरा',38,'#fff')+rect(-62,164,124,40,'rgba(255,255,255,.94)',8)+txt(0,193,b,25,d));
  return g(x,y,shadow(0,4,270)+rect(-232,-450,18,450,'#7d8790',6)+rect(214,-450,18,450,'#7d8790',6)+rect(-9,-450,18,450,'#7d8790',6)
    +rect(-238,-456,476,18,'#98a2ab',8)
    +bin(w,'#2f9e4f','#1f7a3a','#3fb765','गीला','WET',0)+bin(-w,'#2371c9','#17529a','#3d8be0','सूखा','DRY',swing),{s});
}
// Indian coach side: blue with cream band, barred windows
function coach(x,y){
  let b=rect(0,0,2400,470,'#2c5fa8')+rect(0,92,2400,180,'#e9dcc0')+rect(0,-26,2400,34,'#8b939b',10)+rect(0,440,2400,40,'#2a2d33');
  for(let i=0;i<8;i++){const wx=60+i*290;b+=rect(wx,112,200,140,'#22303c',12);for(let k=1;k<5;k++)b+=rect(wx+4,112+k*28-3,192,6,'#aab4bc',3)}
  return g(x,y,b);
}
function platform(t,{train=0,board=true}={}){
  let b=rect(0,0,1080,1920,'#bfe0ea')+circ(860,210,90,'#fff0c2')+path('M0 640 q160 -90 330 -20 q190 -120 400 -10 q180 -70 350 20 v300 h-1080z','#8fc08d')
    +coach(-620+train,610)+rect(0,1070,1080,70,'#3b3a3c')+rect(0,1120,1080,800,'#cdbfa9')+rect(0,1120,1080,26,'#f0c530')+rect(0,1146,1080,16,'#a5967f');
  for(let i=0;i<5;i++)b+=rect(0,1250+i*i*26+i*70,1080,4,'#b9aa93');
  for(let i=-4;i<9;i++)b+=line([[540+(i-2.5)*130,1162],[540+(i-2.5)*330,1920]],'#b9aa93',4);
  b+=rect(0,0,1080,120,'#39678f')+rect(0,112,1080,20,'#274a69');for(let i=0;i<14;i++)b+=rect(i*80,0,6,112,'#2f587b');
  b+=rect(40,120,42,1010,'#6b7780')+rect(998,120,42,1010,'#6b7780');
  return b;
}
function caption(s){
  const words=s.split(' '),rows=[''];for(const w of words){if((rows.at(-1)+' '+w).trim().length>24)rows.push(w);else rows[rows.length-1]=(rows.at(-1)+' '+w).trim()}
  const h=84,y=1500-rows.length*h/2;
  return rect(60,y-26,960,rows.length*h+46,'rgba(14,18,26,.86)',34)+rows.map((r,i)=>txt(540,y+56+i*h,r,62,'#fff')).join('');
}
// c = {line, t, dur, s0, s1}: time in the scene and when the voice starts and ends in it.
const SCENES={};
function cue(c,word){const i=c.line.toLowerCase().indexOf(word.toLowerCase());if(i<0)throw Error('no word '+word);return c.s0+(c.s1-c.s0)*i/c.line.length}
window.draw=(id,n,c)=>{
  const z=1+.035*c.t/c.dur;
  document.getElementById('s').innerHTML=`<g transform="translate(540 900) scale(${z}) translate(-540 -900)">${SCENES[id][n](c)}</g>`+caption(c.line);
};
window.sceneCount=id=>(SCENES[id]||[]).length;
