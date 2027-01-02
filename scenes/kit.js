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
  const h=84,y=1500+Math.max(0,rows.length-3)*h/2-rows.length*h/2;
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

// People used in every video
const MAN={shirt:'#e88a2e',dark:'#c46f1d',pants:'#3a4766'};
const WOMAN={shirt:'#1f9a8a',dark:'#167568',pants:'#f0e6d6',long:true,kurta:true,skin:'#c48a5c'};
const blinkAt=t=>t%2.3>2.18;

// The railway officer hands over a challan: up to 500 rupees
function fineScene(c){const t=c.t,p=cue(c,'paanch'),give=prog(t,p-.1,.5),big=pop(t,p+.15);
  let b=platform(t);
  const slip=`<g transform="translate(@)"><g transform="translate(42 -30) rotate(${mix(-20,4,give)})">`+rect(-52,-70,104,140,'#fffdf5',6,'stroke="#c9bfa9" stroke-width="3"')+txt(0,-30,'CHALLAN',21,'#c9242b')+line([[-34,-14],[34,-14]],'#9aa0a6',5)+line([[-34,6],[34,6]],'#9aa0a6',5)+line([[-34,26],[10,26]],'#9aa0a6',5)+circ(24,46,13,'none','stroke="#3d5fb0" stroke-width="4"')+'</g></g>';
  b+=shadow(270,1262,150)+shadow(815,1262,150);
  b+=g(270,1262,person({shirt:'#20242c',dark:'#15181e',pants:'#20242c',coat:true,tash:true,hand:mixp([90,-430],[205,-500],give),held:slip,hand2:[30,-400],blink:blinkAt(t+.7),mouth:'open',jaw:Math.abs(Math.sin(t*9))*.7}),{s:1.06});
  b+=g(815,1262,person({...MAN,hand:mixp([60,-350],[120,-420],give),hand2:[-40,-340],mouth:'sad',brow:-12,blink:blinkAt(t),nod:mix(0,9,give)}),{s:1.06,sx:-1});
  if(big>0)b+=g(540,262,rect(-330,-135,660,250,'#c9242b',40)+rect(-312,-117,624,214,'none',30,'stroke="#fff" stroke-width="6"')+txt(0,24,'₹500 TAK',112,'#fff')+txt(0,78,'FINE',46,'#ffd95a'),{s:big,r:-3});
  return b}

// Curved "sound" lines from a horn
const honk=(x,y,t,dir=1,c='#d92d2d')=>{let b='';for(let i=0;i<3;i++){const p=(t*1.8+i/3)%1,r=40+p*110;b+=`<path d="M${x+dir*r*.5} ${y-r*.8} q${dir*r*.75} ${r*.8} 0 ${r*1.6}" fill="none" stroke="${c}" stroke-width="13" stroke-linecap="round" opacity="${1-p}"/>`}return b};
const label=(x,y,t,sz,bg,f='#fff',e={})=>g(x,y,rect(-t.length*sz*.33-26,-sz*.82,t.length*sz*.66+52,sz*1.42,bg,18)+txt(0,sz*.25,t,sz,f),e);
// Car facing right, wheels on y=0
function car(x,y,{c='#d9483b',d='#a8322a',roll=0,s=1,driver=true,flip=1}={}){
  const wheel=wx=>g(wx,-46,circ(0,0,50,'#22252b')+circ(0,0,26,'#aeb6bd')+line([[-20,0],[20,0]],'#6d757c',7)+line([[0,-20],[0,20]],'#6d757c',7),{r:roll});
  return g(x,y,`<ellipse cx="0" cy="2" rx="270" ry="20" fill="#000" opacity=".2"/>`
    +path('M-250 -62 q-10 -100 60 -112 l70 -14 q50 -92 120 -94 h60 q70 4 112 96 l60 14 q36 12 30 110z',c)
    +path('M-98 -190 q34 -62 84 -66 v66z','#cfeaf4')+path('M10 -256 h48 q46 4 76 66 h-124z','#cfeaf4')
    +(driver?circ(52,-206,28,'#b9784a')+path('M22 -210 q0 -34 34 -32 q28 2 26 22 q-34 -6 -60 10z','#1f1a1a'):'')
    +path('M-250 -62 q-4 -30 2 -50 h508 q6 24 2 50z',d)+rect(228,-138,32,24,'#ffe58a',8)+rect(-252,-140,22,26,'#ff8d7a',6)+wheel(-150)+wheel(160),{s,sx:flip});
}
function auto(x,y,{roll=0,s=1}={}){
  const w=wx=>circ(wx,-36,38,'#22252b')+circ(wx,-36,18,'#aeb6bd');
  return g(x,y,`<ellipse cx="0" cy="2" rx="170" ry="16" fill="#000" opacity=".2"/>`+path('M-150 -50 v-120 h300 q16 60 10 120z','#2f9e4f')+path('M-150 -170 q0 -120 50 -130 h170 q50 10 80 130z','#f2c12e')
    +rect(-112,-262,86,104,'#31424d',10)+path('M6 -262 h52 q26 34 40 104 h-92z','#cfeaf4')+rect(148,-120,18,24,'#ffe58a',6)+w(-96)+w(112),{s});
}
function road(t,scroll=0){
  let b=rect(0,0,1080,1920,'#c6e6f0')+circ(880,190,80,'#fff0c2')+path('M0 820 q200 -130 420 -40 q260 -120 660 20 v300 h-1080z','#9ccb95');
  b+=rect(0,1060,1080,70,'#d8cdbb')+rect(0,1118,1080,16,'#a99d89')+rect(0,1134,1080,786,'#59616a');
  for(let i=-1;i<7;i++)b+=rect(((i*240-scroll)%1680+1680)%1680-240,1318,140,16,'#e9ecef',4);
  return b;
}
function hospital(x,y,s=1){
  let b=rect(-230,-560,460,560,'#f7f7f4',10)+rect(-250,-584,500,34,'#c9d3d8',8)+rect(-60,-150,120,150,'#5b8ea6',8)+line([[0,-146],[0,-4]],'#f7f7f4',6);
  for(const wy of [-440,-310])for(const wx of [-180,-70,40])b+=rect(wx+10,wy,90,84,'#a7d3e2',8);
  b+=rect(-170,-236,340,62,'#d3222a',10)+txt(0,-190,'HOSPITAL',50,'#fff')+circ(0,-520,58,'#fff','stroke="#d3222a" stroke-width="8"')+rect(-10,-556,20,72,'#d3222a')+rect(-36,-530,72,20,'#d3222a');
  return g(x,y,b,{s});
}
function school(x,y,s=1){
  let b=rect(-220,-380,440,380,'#f3d9a4',8)+path('M-250 -376 l250 -130 l250 130z','#b5523b')+circ(0,-420,34,'#fff')+line([[0,-420],[0,-440]],'#333',6)+line([[0,-420],[14,-414]],'#333',6)+rect(-50,-130,100,130,'#8a5a3a',6);
  for(const wx of [-180,90])for(const wy of [-270,-150])b+=rect(wx,wy,90,74,'#a7d3e2',6);
  return g(x,y,b+rect(-130,-360,260,58,'#2c5fa8',8)+txt(0,-316,'SCHOOL',46,'#fff'),{s});
}
const hornIcon=(s=1,c='#1d2733')=>g(0,0,path('M-70 -26 h40 l74 -48 v148 l-74 -48 h-40z',c)+rect(-52,24,30,58,c,8),{s});
// Round sign with a red slash. slash goes from 0 to 1.
const noSign=(x,y,icon,slash,s=1)=>g(x,y,circ(0,0,150,'#fff','stroke="#d3222a" stroke-width="28"')+icon+(slash>0?line([[-100,-100],[-100+200*slash,-100+200*slash]],'#d3222a',26):''),{s});
// One home dustbin, standing at y=0
function homeBin(x,y,c,d,a,b,{s=1,lid=0}={}){
  return g(x,y,`<ellipse cx="0" cy="2" rx="120" ry="16" fill="#000" opacity=".16"/>`+path('M-100 -240 h200 l-18 222 q-2 18 -20 18 h-124 q-18 0 -20 -18z',c)+path('M56 -240 h44 l-18 222 q-2 18 -20 18 h-22z',d)
    +g(-104,-244,path('M0 0 q4 -46 40 -48 h128 q36 2 40 48z',d)+rect(84,-62,40,18,d,8),{r:-58*lid})+txt(-4,-128,a,a.length>6?37:50,'#fff')+rect(-76,-100,144,42,'rgba(255,255,255,.94)',8)+txt(-4,-69,b,b.length>8?20:25,d),{s});
}
const BINS=[['#2f9e4f','#1f7a3a','गीला','WET'],['#2371c9','#17529a','सूखा','DRY'],['#cf3a35','#9c2522','सैनिटरी','SANITARY'],['#596270','#3b424d','स्पेशल','SPECIAL CARE']];
const bin4=(i,x,y,o)=>homeBin(x,y,...BINS[i],o);
