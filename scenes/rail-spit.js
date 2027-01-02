// Red stain on a wall: a few drops and a drip
const stain=(x,y,s,k=1)=>k<=0?'':g(x,y,circ(0,0,40,'#b4532f')+circ(38,-22,18,'#b4532f')+circ(-36,20,22,'#b4532f')+circ(20,36,16,'#c4663d')+circ(-52,-26,9,'#b4532f')+circ(62,16,8,'#b4532f')+rect(-14,20,13,95*k,'#b4532f',7)+rect(14,22,9,62*k,'#c4663d',5),{s:s*Math.min(1,k*1.2)});
const STAINS=[[270,980,1.1],[420,930,.85],[560,1010,1.2],[700,950,.9],[830,1000,1.05],[160,900,.7]];
function stationWall(dirty=1,clean=false,board=true){
  let b=rect(0,0,1080,1920,'#f1e3c3')+rect(0,0,1080,130,'#39678f')+rect(0,120,1080,20,'#274a69')+rect(0,800,1080,330,clean?'#e2a25c':'#d9a066')+rect(0,792,1080,14,'#8f5f36');
  b+=rect(0,1120,1080,800,'#cdbfa9')+rect(0,1116,1080,14,'#a5967f');
  for(let i=-4;i<9;i++)b+=line([[540+(i-2.5)*130,1130],[540+(i-2.5)*330,1920]],'#b9aa93',4);
  if(board)b+=rect(250,210,580,150,'#f5c92e',14,'stroke="#1d2733" stroke-width="8"')+txt(540,310,'रेलवे स्टेशन',76,'#1d2733');
  STAINS.forEach((p,i)=>b+=stain(...p,clamp(dirty*STAINS.length-i)));
  return b;
}
SCENES['rail-spit']=[
// 1. Red stains on the station wall, a passenger notices them
c=>{const t=c.t,a=cue(c,'laal'),k=.35+.65*prog(t,a-.2,.9),n=prog(t,a+.1,.4),x=mix(60,300,prog(t,0,1.3)),walk=t<1.3?Math.sin(t*9)*14:0;
  return stationWall(k)+shadow(x,1290,150)+g(x,1290-Math.abs(walk)*.4,person({...WOMAN,hand:mixp([60+walk*2,-380],[20,-640],n),hand2:[-30-walk*2,-370],mouth:n>.5?'sad':'flat',brow:-12*n,blink:blinkAt(t),nod:6*n}),{s:1.06})
   +(n>0?g(820,560,circ(0,0,80,'#d92d2d')+txt(0,42,'!',122,'#fff'),{s:pop(t,a+.3)}):'')},
// 2. Sign: spitting is not allowed
c=>{const t=c.t,a=pop(t,.05),sl=prog(t,cue(c,'thookna')+.1,.35),st=pop(t,cue(c,'khilaaf'),.3),d=(t*1.5)%1;
  const icon=circ(-44,-16,62,'#1d2733')+path('M0 -30 l34 22 l-26 14 l8 14 l-20 8z','#1d2733')+rect(-84,30,62,70,'#1d2733',20)+[0,1,2].map(i=>circ(40+((d+i/3)%1)*52,18+((d+i/3)%1)**2*62,9,'#c0392b')).join('');
  return platform(t,{train:-t*40})+rect(526,760,28,420,'#6b7780')+shadow(540,1182,150)
   +g(540,610,rect(-300,-330,600,690,'#f8f6f0',34,'stroke="#c9242b" stroke-width="18"')+noSign(0,-72,icon,sl,1.35)+txt(0,232,'थूकना',74,'#1d2733')+(st>0?g(0,300,rect(-170,-44,340,84,'#d3222a',16)+txt(0,20,'मना है',62,'#fff'),{s:st}):''),{s:a})},
// 3. Fine of up to 500 rupees
c=>fineScene(c),
// 4. Use the washroom basin
c=>{const t=c.t,w=cue(c,'washroom'),u=cue(c,'basin'),k=prog(t,.1,Math.max(.5,w-.1)),lean=prog(t,u-.1,.45),on=t>u+.15,ok=pop(t,cue(c,'istemaal')+.3);
  let b=rect(0,0,1080,1920,'#d8ecee');for(let i=0;i<9;i++)b+=rect(0,i*140,1080,4,'#bcd9dc');for(let i=0;i<9;i++)b+=rect(i*140,0,4,1180,'#bcd9dc');
  b+=rect(0,1170,1080,750,'#a9b9bd')+rect(0,1164,1080,14,'#84979c')+rect(60,190,440,140,'#2c5fa8',18)+txt(280,286,'वॉशरूम',82,'#fff');
  b+=rect(620,400,330,350,'#9fb3b8',20)+rect(636,416,298,318,'#e9f7fa',12)+line([[680,640],[790,470]],'#fff',16);
  b+=rect(750,960,76,250,'#cfd8db',10)+shadow(790,1215,150);
  if(on)b+=rect(744,845,18,80,'#6fc3e6',8);
  b+=path('M590 890 h400 q-6 110 -120 118 h-160 q-114 -8 -120 -118z','#fff')+`<ellipse cx="790" cy="892" rx="200" ry="26" fill="#dfe9ec"/>`+(on?`<ellipse cx="755" cy="896" rx="90" ry="12" fill="#8fd3ef"/>`:'')+line([[850,886],[850,815],[756,815],[756,838]],'#8b989e',22)+circ(850,800,17,'#d3222a');
  const x=mix(120,455,k);
  b+=shadow(x,1290,150)+g(x,1290,person({...MAN,hand:mixp([70,-380],[205,-395],lean),hand2:[mix(-45,90,lean),-370],lean:16*lean,mouth:lean>.5?'open':'flat',jaw:.2,blink:blinkAt(t)}),{s:1.06});
  return b+(ok>0?g(300,500,circ(0,0,88,'#2f9e4f')+line([[-38,2],[-10,32],[42,-30]],'#fff',20),{s:ok}):'')},
// 5. Dirty station or clean station: which one is yours?
c=>{const t=c.t,y=cue(c,'yahi'),q=pop(t,y-.1),k=prog(t,.1,.45);
  const clip=(id,x)=>`<clipPath id="${id}"><rect x="${x}" y="-100" width="540" height="2200"/></clipPath>`;
  return clip('l',0)+clip('r',540)+`<g clip-path="url(#l)">${g(-130,0,stationWall(1,false,false))}</g><g clip-path="url(#r)">${g(mix(340,130,k),0,stationWall(0,true,false)+bins(600,1215,{s:.72}))}</g>`
   +rect(532,-100,16,2200,'#fff')+label(270,420,'गंदा',84,'#c9242b','#fff',{s:pop(t,.15)})+label(810,420,'साफ',84,'#1f7a3a','#fff',{s:pop(t,.45)})
   +(q>0?g(540,700,circ(0,0,120,'#f2b632','stroke="#fff" stroke-width="12"')+txt(0,66,'?',188,'#1d2733'),{s:q,r:6*Math.sin(t*5)}):'')},
];
