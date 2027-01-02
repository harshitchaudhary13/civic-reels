const room=()=>rect(0,0,1080,1920,'#fbeed6')+rect(0,1180,1080,740,'#d9b98c')+rect(0,1170,1080,16,'#b8946a')+[0,1,2,3].map(i=>rect(0,1320+i*130+i*i*14,1080,5,'#c9a677')).join('');
// Small waste drawings, centre at 0,0
const PEEL=path('M-44 -10 q20 -46 60 -30 q34 16 22 50 q-20 -26 -44 -16 q-10 30 -40 24 q-10 -14 2 -28z','#f2c12e')+circ(28,24,20,'#d9483b')+path('M20 6 q8 -16 22 -12','none','stroke="#3b7a3a" stroke-width="7"');
const BOTTLE=rect(-20,-34,40,82,'#a9dff3',12)+rect(-10,-56,20,24,'#2b7fc4',5)+rect(-20,-6,40,24,'#fff');
const PAD=rect(-46,-24,92,48,'#f3f3f0',24,'stroke="#c9c9c4" stroke-width="4"')+rect(-26,-9,52,18,'#e3e6ea',9);
const BULB=circ(0,-16,32,'#ffe58a','stroke="#d8b04a" stroke-width="5"')+rect(-15,14,30,32,'#8b939b',6)+line([[-10,-14],[0,-2],[10,-14]],'#c98a1e',5);
const ITEMS=[PEEL,BOTTLE,PAD,BULB];
const XS=[150,410,670,930];
SCENES['four-bins']=[
// 1. Only wet and dry? That is not enough any more
c=>{const t=c.t,n=cue(c,'ab itna'),x=pop(t,n),sh=x>0&&t<n+.5?Math.sin(t*40)*8:0;
  let b=room();const a=pop(t,cue(c,'geela')-.1),d=pop(t,cue(c,'sookha')-.1);
  if(a>0)b+=bin4(0,320+sh,1230,{s:1.5*a});if(d>0)b+=bin4(1,760+sh,1230,{s:1.5*d});
  return b+(x>0?g(540,520,circ(0,0,150,'#d92d2d')+line([[-62,-62],[62,62]],'#fff',34)+line([[62,-62],[-62,62]],'#fff',34),{s:x}):label(540,520,'बस दो?',88,'#1d2733','#fff',{s:pop(t,.2)}))},
// 2. From 1 April 2026, four separate parts
c=>{const t=c.t,f=cue(c,'chaar'),k=prog(t,f-.1,.6),a=pop(t,.05);let b=room();
  const y=mix(620,420,prog(t,cue(c,'kachra')-.2,.5)),s=mix(1.15,.78,prog(t,cue(c,'kachra')-.2,.5));
  b+=g(540,y,rect(-230,-240,460,480,'#fff',30,'stroke="#d8cdbb" stroke-width="6"')+rect(-230,-240,460,130,'#d3222a',30)+rect(-230,-150,460,40,'#d3222a')+circ(-120,-240,20,'#6b7780')+circ(120,-240,20,'#6b7780')+txt(0,-142,'APRIL 2026',62,'#fff')+txt(0,150,'1',290,'#1d2733'),{s:s*a});
  const w=cue(c,'kachra');if(t>w-.1){const ap=pop(t,w-.1);
    XS.forEach((x,i)=>{const d=pop(t,f+i*.1);if(d>0)b+=bin4(i,x,1250,{s:.98*d});
      const fx=clamp((t-f-.55-i*.1)/.45),sx=mix(540+(i-1.5)*85,x,k),sy=mix(1120-(i%2)*70,870,k);
      if(fx<1)b+=g(sx,mix(sy,1050,fx*fx),ITEMS[i],{s:mix(1.35,.7,fx)*ap,r:(i-1.5)*14*(1-k),o:fx>.85?(1-fx)/.15:1})})}
  return b},
// 3. Wet, dry, sanitary and special care, each named as it is said
c=>{const t=c.t;let b=room();
  [['geela',300,760],['sookha',780,760],['sanitary',300,1290],['special',780,1290]].forEach(([w,x,y],i)=>{const at=cue(c,w)-.08,s=pop(t,at);
    if(s>0){const on=t<at+.75?1:0;b+=bin4(i,x,y,{s:1.32*(s+.05*on)})+g(x+150,y-330+6*Math.sin(t*5+i),circ(0,0,66,'#fff','stroke="#e2d3b6" stroke-width="5"')+g(0,4,ITEMS[i],{s:.82}),{s})}});
  return b},
// 4. Keep separate bins at home, start today
c=>{const t=c.t,d=cue(c,'dibbe'),k=prog(t,.15,.7),f=clamp((t-d)/.45),lid=prog(t,.3,.4)*(1-prog(t,d+.5,.3)),a=pop(t,cue(c,'aaj')-.08);
  let b=room()+rect(620,300,360,400,'#c9dfe3',16)+rect(640,320,320,360,'#a9dbee',8)+rect(794,320,12,360,'#fff')+rect(40,420,420,24,'#a9794a',6)+rect(80,330,70,90,'#d9483b',12)+rect(180,350,60,70,'#2f9e4f',12)+rect(270,320,76,100,'#f2b632',12);
  [1,2,3].forEach((i,n)=>b+=bin4(i,640+n*175,1240,{s:.74}));b+=bin4(0,445,1240,{s:.8,lid});
  b+=shadow(205,1290,140)+g(205,1290,person({...WOMAN,hand:mixp([80,-380],[215,-470],k),held:f>0?'':`<g transform="translate(@)"><g transform="translate(20 -30)">${PEEL}</g></g>`,hand2:[-30,-360],mouth:'smile',blink:blinkAt(t)}),{s:1.06});
  if(f>0&&f<1)b+=g(mix(450,445,f),mix(770,1040,f*f),PEEL,{r:f*120});
  return b+(a>0?label(540,560,'आज से!',104,'#1f7a3a','#fff',{s:a,r:-4}):'')},
// 5. How many bins at home?
c=>{const t=c.t,k=cue(c,'kitne'),q=pop(t,k);let b=room();const n=1+Math.floor(clamp((t-k)/1)*3.99);
  [0,1,2,3].forEach(i=>{const s=pop(t,k+i*.25);b+=s>0?bin4(i,XS[i]*.62+395,1230,{s:.66*s}):g(XS[i]*.62+395,1230,path('M-66 -165 h132 l-12 165 h-108z','none','stroke="#b8946a" stroke-width="6" stroke-dasharray="14 12"'))});
  b+=shadow(190,1290,140)+g(190,1290,person({...WOMAN,hand:mixp([60,-380],[170,-560],prog(t,k-.2,.4)),hand2:[-30,-360],mouth:'open',jaw:Math.abs(Math.sin(t*8)),blink:blinkAt(t)}),{s:1.06});
  return b+(q>0?g(700,560,circ(0,0,170,'#f2b632')+txt(0,84,t<k+1.1?String(n):'?',240,'#1d2733'),{s:q}):'')},
];
