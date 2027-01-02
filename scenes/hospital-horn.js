SCENES['hospital-horn']=[
// 1. Non-stop horns outside, a patient trying to sleep inside
c=>{const t=c.t,cut=cue(c,'andar')-.12;
  if(t<cut){const x=Math.sin(t*26)*3;return road(t)+hospital(300,1110,1.05)+auto(150,1290,{s:1})+car(660+x,1420-80,{s:1.15})+honk(950,1180,t)+honk(330,1090,t+.3)
    +label(830,820,'PEEP!',76,'#d92d2d','#fff',{s:pop(t,.15),r:8+4*Math.sin(t*18)})+(t>.8?label(760,660,'PEEEP!',62,'#e8742a','#fff',{s:pop(t,.8),r:-7+4*Math.sin(t*16)}):'')}
  const u=t-cut,wake=prog(u,(c.dur-cut)*.5,.3),sh=Math.sin(u*30)*3*wake;
  let b=rect(0,0,1080,1920,'#dcecf0')+rect(0,1180,1080,740,'#b9c8cd')+rect(0,1172,1080,14,'#93a6ac');
  b+=rect(640+sh,260,330,380,'#8f9a95',16)+rect(660+sh,280,290,340,'#a9dbee',8)+rect(798+sh,280,14,340,'#8f9a95')+honk(960,450,u,-1);
  b+=rect(120,520,16,560,'#9aa7ad',6)+rect(90,520,76,12,'#9aa7ad',6)+rect(104,540,48,92,'#e4f4f8',12,'stroke="#9fc3cf" stroke-width="4"')+line([[128,632],[170,800],[260,900]],'#9fc3cf',5);
  b+=shadow(560,1262,430)+rect(150,800,24,450,'#7d8a90',8)+rect(950,930,24,320,'#7d8a90',8)+rect(160,1040,800,54,'#8b989e',12)+rect(170,960,780,90,'#fff',26)+rect(190,880,220,110,'#f4fafb',44,'stroke="#c9dadf" stroke-width="5"');
  b+=g(330,880+sh*.5,circ(0,0,80,'#b9784a')+path('M-80 4 q-10 -90 72 -88 q50 0 62 30 q-70 2 -96 40 q-22 8 -38 18z','#8d9196')+(wake<.5?line([[-6,-6],[18,-4]],'#1c1512',7)+line([[40,-4],[60,-6]],'#1c1512',7)+line([[20,40],[44,40]],'#6b2320',7):circ(8,-6,11,'#1c1512')+circ(50,-6,11,'#1c1512')+line([[-8,-34],[20,-26]],'#77797d',9)+line([[40,-26],[66,-34]],'#77797d',9)+`<ellipse cx="32" cy="42" rx="17" ry="12" fill="#6b2320"/>`));
  b+=path(`M400 1040 v-90 q20 -60 120 -62 h300 q120 6 130 70 v82z`,'#5fa8c4')+rect(400,1000,550,46,'#4a8fab',10);
  if(wake<.5)for(let i=0;i<3;i++){const p=(u*.7+i/3)%1;b+=txt(420+p*130,790-p*190,'Z',50+p*50,'#4a6b7a',`opacity="${1-p}"`)}
  else b+=label(330,690,'!',90,'#d92d2d','#fff',{s:pop(u,(c.dur-cut)*.5)});
  return b},
// 2. Hospital and school areas can be declared silence zones
c=>{const t=c.t,h=pop(t,cue(c,'hospital')-.1),s=pop(t,cue(c,'school')-.1),z=cue(c,'silence'),p=pop(t,z-.05);
  let b=road(t);if(h>0)b+=hospital(270,1110,.95*h);if(s>0)b+=school(805,1110,.98*s);
  if(p>0)b+=g(540,385,rect(-235,-250,470,540,'#f8f6f0',34,'stroke="#2c5fa8" stroke-width="16"')+noSign(0,-60,hornIcon(1),prog(t,z+.15,.35),1.08)+rect(-205,140,410,120,'#2c5fa8',18)+txt(0,190,'SILENCE',52,'#fff')+txt(0,242,'ZONE',46,'#ffd95a'),{s:p});
  return b+car(mix(-300,560,ease(t/c.dur)),1345,{c:'#3d7fc4',d:'#2b5e96',s:.9,roll:t*200})},
// 3. The zone is at least 100 metres
c=>{const t=c.t,k=prog(t,.15,1),m=pop(t,cue(c,'sau')-.1),a=pop(t,cue(c,'kam se')),p=1+.02*Math.sin(t*5);
  let b=rect(0,0,1080,1920,'#b9dca9');b+=rect(0,1010,1080,130,'#59616a');for(let i=0;i<7;i++)b+=rect(i*170+20,1070,90,10,'#e9ecef',3);
  for(const [x,y,r] of [[110,330,60],[960,300,70],[930,1230,55],[120,1230,60],[200,160,46],[850,120,50]])b+=circ(x,y+10,r,'#6da568')+circ(x,y,r,'#4f9a4d');
  b+=`<circle cx="540" cy="700" r="${430*k*p}" fill="#2c5fa8" fill-opacity=".2" stroke="#2c5fa8" stroke-width="12" stroke-dasharray="36 24" stroke-dashoffset="${-t*60}"/>`;
  b+=hospital(540,860,.62);
  const e=540+430*k;if(k>.1)b+=line([[540,930],[e-14,930]],'#d3222a',14)+(k>.3?path(`M${e-4} 930 l-44 -28 v56z`,'#d3222a')+circ(540,930,16,'#d3222a'):'');
  if(a>0)b+=label(540,330,'कम से कम',58,'#1d2733','#fff',{s:a});
  if(m>0)b+=label(770,1000,'100 METRE',74,'#d3222a','#fff',{s:m});
  return b},
// 4. Do not honk, wait a little
c=>{const t=c.t,cut=cue(c,'thoda')-.1;
  if(t<cut){const n=cue(c,'mat'),off=prog(t,n,.35),near=prog(t,.1,.5);
    let b=rect(0,0,1080,1920,'#c6e6f0')+rect(0,620,1080,300,'#8d959c')+path('M380 620 h320 l380 420 h-1080z','#59616a')+hospital(250,640,.62);
    b+=line([[540,640],[540,720]],'#e9ecef',10)+line([[540,760],[540,880]],'#e9ecef',16);
    b+=rect(0,0,1080,90,'#2a2d33')+path('M0 0 h70 l-50 900 h-20z','#2a2d33')+path('M1080 0 h-70 l50 900 h20z','#2a2d33')+path('M0 900 q540 -90 1080 0 v1020 h-1080z','#353a42')+rect(700,960,300,130,'#20242a',20)+circ(780,1025,44,'#454c55')+circ(900,1025,44,'#454c55');
    b+=circ(430,1130,250,'none','stroke="#15181c" stroke-width="52"')+line([[200,1130],[660,1130]],'#15181c',50)+line([[430,1130],[430,1360]],'#15181c',50)+circ(430,1130,92,'#2b3038')+g(430,1130,hornIcon(.72,'#e9ecef'));
    const hx=mix(mix(860,540,near),880,off),hy=mix(mix(1330,1190,near),1250,off);
    b+=line([[1130,1480],[hx+80,hy+60]],MAN.shirt,120)+line([[hx+120,hy+90],[hx+20,hy+14]],'#b9784a',84)+circ(hx,hy,54,'#b9784a')+line([[hx-20,hy-10],[hx-72,hy-34]],'#b9784a',30);
    const s=pop(t,n-.05);if(s>0)b+=noSign(800,420,hornIcon(1),prog(t,n+.1,.3),s);
    return b}
  const u=t-cut,x=mix(-120,330,ease(u/.7)),ok=pop(u,.75);
  let b=road(t)+hospital(850,1110,.82);
  for(let i=0;i<5;i++)b+=rect(690,1150+i*62,150,32,'#f4f4f2',4);
  const w=mix(880,690,clamp(u/(c.dur-cut)));
  b+=rect(600,760,22,370,'#4b545c',6)+rect(566,560,90,220,'#22272d',20)+circ(611,606,28,'#ff3b30')+circ(611,670,28,'#5b4a1a')+circ(611,734,28,'#1f4a2a');
  b+=g(w,1330,person({...WOMAN,hand:[60+25*Math.sin(u*8),-370],hand2:[-40-25*Math.sin(u*8),-370],mouth:'smile',blink:blinkAt(t)}),{s:.62,sx:-1});
  b+=car(x,1345,{s:1,roll:x*.9});
  return b+(ok>0?label(330,930,'रुकिए',66,'#1f7a3a','#fff',{s:ok}):'')},
// 5. How many times a day do you honk for no reason?
c=>{const t=c.t,a=cue(c,'kitni'),q=pop(t,cue(c,'bina')),n=Math.floor(clamp((t-.25)/(c.s1-.2))*27),hit=((t*5)%1)<.4&&t<c.s1;
  let b=rect(0,0,1080,1920,'#f6d9a8')+circ(540,800,520,'#fbe7c4')+rect(0,1200,1080,720,'#dcb67a')+shadow(390,1262,190);
  b+=g(390,1262,person({...MAN,hand:[hit?232:190,hit?-430:-460],hand2:[-45,-350],mouth:'flat',brow:-8,blink:blinkAt(t)}),{s:1.08});
  b+=g(770,800,circ(0,0,130,'#2b3038','stroke="#15181c" stroke-width="26"')+g(0,0,hornIcon(.95,'#fff')),{s:hit?.94:1})+(hit?honk(900,800,t):'');
  b+=g(620,215,rect(-250,-120,500,230,'#1d2733',36)+txt(0,42,String(n),165,'#ffd95a')+txt(0,90,'HORN AAJ',38,'#fff'));
  return b+(q>0?g(880,470,circ(0,0,100,'#f2b632')+txt(0,55,'?',156,'#1d2733'),{s:q,r:6*Math.sin(t*5)}):'')},
];
