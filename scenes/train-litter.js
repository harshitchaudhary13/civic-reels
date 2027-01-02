const MAN={shirt:'#e88a2e',dark:'#c46f1d',pants:'#3a4766'};
const WOMAN={shirt:'#1f9a8a',dark:'#167568',pants:'#f0e6d6',long:true,kurta:true,skin:'#c48a5c'};
const blinkAt=t=>t%2.3>2.18;

function coachInside(t){
  let b=rect(0,0,1080,1920,'#dfe6df')+rect(0,0,1080,150,'#c4cec6');
  const wx=390,wy=380,ww=330,wh=400;
  let out=rect(wx,wy,ww,wh,'#a9dbee')+rect(wx,wy+250,ww,160,'#8cc26a');
  for(let i=0;i<7;i++){const x=wx+((i*170-t*260)%1190+1190)%1190-200;out+=circ(x,wy+240,58,'#4f9a4d')+rect(x-7,wy+250,14,60,'#7a5636')}
  for(let i=0;i<2;i++){const x=wx+((i*700-t*1100)%1400+1400)%1400-200;out+=rect(x,wy,14,wh,'#59636b')}
  b+=rect(wx-26,wy-26,ww+52,wh+52,'#8f9a95',26)+`<clipPath id="w"><rect x="${wx}" y="${wy}" width="${ww}" height="${wh}" rx="12"/></clipPath><g clip-path="url(#w)">${out}</g>`;
  for(let k=1;k<7;k++)b+=rect(wx,wy+k*57-5,ww,9,'#727d84',4);
  for(const [x,f] of [[-30,1],[760,0]]){b+=rect(x,230,350,54,'#2f5fa6',14)+rect(x,284,350,16,'#1f4379');
    b+=rect(f?-30:1000,600,110,400,'#2f5fa6',22)}
  b+=rect(-30,985,400,76,'#3a6fbe',24)+rect(-30,1050,370,150,'#5d6a72')+rect(740,985,400,76,'#3a6fbe',24)+rect(770,1050,370,150,'#5d6a72');
  b+=rect(0,1200,1080,720,'#8b958f')+rect(0,1200,1080,14,'#6e7873');
  for(let i=-3;i<8;i++)b+=line([[540+(i-2)*130,1214],[540+(i-2)*330,1920]],'#7d8781',4);
  return b;
}
SCENES['train-litter']=[
// 1. Eats chips in the train, then drops the packet on the floor
c=>{const t=c.t,drop=cue(c,'packet')+.15,fall=cue(c,'mein hi'),eat=t<drop-.1;
  const cyc=(t*1.9)%1,bite=eat?Math.sin(Math.PI*cyc):0;
  const k=prog(t,drop,fall-drop),pk=[mix(205,255,k),mix(-170,-95,k)];
  const fx=clamp((t-fall)/.42),held=t<fall;
  const man=person({...MAN,sit:true,hand:held?pk:mixp([255,-95],[150,-60],prog(t,fall,.4)),held:held?heldPacket(mix(6,60,k),1,8,-34):'',
    hand2:eat?mixp([190,-215],[92,-325],ease(bite)):[130,-70],mouth:eat?'chew':'flat',jaw:Math.abs(Math.sin(t*11)),blink:blinkAt(t),nod:held?4:-4});
  let b=coachInside(t)+shadow(330,1262,150)+g(215,985,man,{s:1.1});
  if(!held){const x=mix(520,640,ease(fx)),y=mix(850,1250,fx*fx)-(fx>=1?Math.abs(Math.sin(clamp((t-fall-.42)/.3)*Math.PI))*34:0);
    b+=shadow(640,1300,70,.2*fx)+packet(x,y,mix(60,98,fx),1.25);
    const a=pop(t,fall+.5);if(a>0)b+=g(850,1130,circ(0,0,70,'#d92d2d')+txt(0,38,'!',108,'#fff'),{s:a})}
  for(let i=0;i<3;i++){const a=clamp((t-fall-.1-i*.08)/.5);if(!held&&a<1&&a>0)b+=circ(560+i*55+a*40,1180+a*90,9,'#f2b632')}
  return b},
// 2. "Littering is not allowed": platform sign with litter around it
c=>{const t=c.t,a=pop(t,.05),m=cue(c,'phenkna'),sl=prog(t,m,.28),st=pop(t,cue(c,'mana'),.3);
  let b=platform(t,{train:-t*40});
  b+=rect(526,760,28,420,'#6b7780')+shadow(540,1182,150);
  const icon=g(-6,-52,circ(-52,-98,34,'#1d2733')+line([[-52,-44],[-52,44]],'#1d2733',62)+line([[-66,50],[-82,142]],'#1d2733',28)+line([[-40,50],[-28,142]],'#1d2733',28)
      +line([[-42,-50],[10,-16],[56,-34]],'#1d2733',24)+packetArt(false).replace(/^/,`<g transform="translate(${78+18*Math.sin(t*3)*.3} ${18+((t*130)%90)}) rotate(${t*90%360}) scale(.5)">`)+'</g>');
  b+=g(540,610,rect(-300,-330,600,690,'#f8f6f0',34,'stroke="#c9242b" stroke-width="18"')+circ(0,-70,205,'#fff','stroke="#d3222a" stroke-width="36"')+icon
      +(sl>0?line([[-140,-210],[-140+280*sl,-210+280*sl]],'#d3222a',34):'')+txt(0,232,'कचरा फेंकना',66,'#1d2733')+(st>0?g(0,300,rect(-170,-44,340,84,'#d3222a',16)+txt(0,20,'मना है',62,'#fff'),{s:st}):''),{s:a});
  b+=packet(190,1235,96,1.1)+g(330,1262,rect(-50,-20,90,40,'#bfe3f2',14)+rect(38,-11,22,22,'#2b7fc4',4),{r:-8})+g(800,1240,path('M-34 -36 h68 l-10 76 h-48z','#f3ede2')+rect(-38,-44,76,14,'#d6cbb8',5),{r:82})+packet(925,1262,70,.9);
  return b},
// 3. The officer writes and hands over a fine of up to 500 rupees
c=>{const t=c.t,p=cue(c,'paanch'),give=prog(t,p-.1,.5),big=pop(t,p+.15);
  let b=platform(t);
  const slip=`<g transform="translate(@)"><g transform="translate(42 -30) rotate(${mix(-20,4,give)})">`+rect(-52,-70,104,140,'#fffdf5',6,'stroke="#c9bfa9" stroke-width="3"')+txt(0,-30,'CHALLAN',21,'#c9242b')+line([[-34,-14],[34,-14]],'#9aa0a6',5)+line([[-34,6],[34,6]],'#9aa0a6',5)+line([[-34,26],[10,26]],'#9aa0a6',5)+circ(24,46,13,'none','stroke="#3d5fb0" stroke-width="4"')+'</g></g>';
  b+=shadow(270,1262,150)+shadow(815,1262,150);
  b+=g(270,1262,person({shirt:'#20242c',dark:'#15181e',pants:'#20242c',coat:true,tash:true,hand:mixp([90,-430],[205,-500],give),held:slip,hand2:[30,-400],blink:blinkAt(t+.7),mouth:'open',jaw:Math.abs(Math.sin(t*9))*.7}),{s:1.06});
  b+=g(815,1262,person({...MAN,hand:mixp([60,-350],[120,-420],give),hand2:[-40,-340],mouth:'sad',brow:-12,blink:blinkAt(t),nod:mix(0,9,give)}),{s:1.06,sx:-1});
  if(big>0)b+=g(540,262,rect(-330,-135,660,250,'#c9242b',40)+rect(-312,-117,624,214,'none',30,'stroke="#fff" stroke-width="6"')+txt(0,24,'₹500 TAK',112,'#fff')+txt(0,78,'FINE',46,'#ffd95a'),{s:big,r:-3});
  return b},
// 4. Packet into the bag, then into an Indian dustbin (dry waste, blue)
c=>{const t=c.t,cut=cue(c,'aur dustbin')-.05;
  if(t<cut){const k=prog(t,.15,cut*.62),q=Math.sin(Math.PI*k);
    const px=mix(300,560,k),py=mix(640,760,k)-q*210;
    let b=rect(0,0,1080,1920,'#f6d9a8')+circ(540,820,520,'#fbe7c4')+rect(0,1200,1080,720,'#dcb67a')+shadow(560,1215,330);
    const bag=path('M-250 -350 q0 -120 120 -130 h260 q120 10 120 130 v390 q0 60 -60 60 h-380 q-60 0 -60 -60z','#3c5a99');
    b+=g(560,1110,line([[-70,-470],[-70,-560],[70,-560],[70,-470]],'#2c4375',30)+bag+`<ellipse cx="0" cy="-400" rx="185" ry="46" fill="#1a2747"/>`);
    b+=line([[px-250-60,py+330],[px-90,py+120],[px-20,py+30]],MAN.shirt,90)+line([[px-120,py+160],[px-20,py+30]],'#b9784a',66)+circ(px-10,py+20,46,'#b9784a');
    b+=packet(px+30,py-50,mix(-10,14,k),1.7);
    b+=g(560,1110,path('M-250 -380 q250 70 500 0 v420 q0 60 -60 60 h-380 q-60 0 -60 -60z','#3c5a99')+rect(-170,-190,340,210,'#4c6db3',30)+rect(-170,-190,340,20,'#2c4375',10)+rect(-14,-184,28,54,'#f2b632',8));
    return b}
  const u=t-cut,d=c.dur-cut,k=prog(u,.1,d*.38),f=clamp((u-.1-d*.38)/.28),sw=clamp(1-Math.abs(u-(.1+d*.38+.16))/.3);
  let b=platform(t);
  b+=bins(730,1262,{swing:sw,s:1.25,dryFirst:true});
  const dx=730-112*1.25,dy=1262-(330+45)*1.25;
  const hand=mixp([90,-400],[262,-560],k);
  const man=person({...MAN,hand:f>0?mixp([262,-560],[120,-380],prog(f,.3,.7)):hand,held:f>0?'':heldPacket(mix(0,20,k),.95,20,-30),hand2:[-50,-340],mouth:'smile',blink:blinkAt(t)});
  b+=shadow(mix(200,270,k),1300,150)+g(mix(180,250,k),1300,man,{s:1.12});
  if(f>0&&f<1)b+=packet(mix(545,dx,f),mix(655,dy,f)-Math.sin(f*Math.PI)*60,mix(20,80,f),mix(1.05,.6,f));
  const ok=pop(t,cut+.1+d*.38+.36);if(ok>0)b+=g(590,500,circ(0,0,88,'#2f9e4f')+line([[-38,2],[-10,32],[42,-30]],'#fff',20),{s:ok});
  return b},
// 5. Someone politely stops a person who is about to litter
c=>{const t=c.t,k=cue(c,'toka')-.45,call=cue(c,'kisi'),s=pop(t,call),stop=prog(t,call,.35),q=pop(t,k+.1);
  let b=platform(t,{train:t*30});
  b+=bins(540,1215,{s:.72});
  b+=shadow(235,1290,150)+shadow(850,1290,150);
  b+=g(235,1290,person({...WOMAN,hand:mixp([60,-400],[190,-600],stop),hand2:[-20,-360],side:1,mouth:stop>.3?'open':'flat',jaw:Math.abs(Math.sin(t*8)),blink:blinkAt(t+1)}),{s:1.06});
  b+=g(850,1290,person({...MAN,hand:mixp([150,-330],[95,-430],stop),held:heldPacket(mix(70,0,stop),.95,10,-20,true),hand2:[-45,-340],mouth:stop>.5?'smile':'flat',brow:-8*stop,blink:blinkAt(t),nod:-5*stop}),{s:1.06,sx:-1});
  if(s>0)b+=g(330,330,path('M-250 -110 h520 q40 0 40 40 v130 q0 40 -40 40 h-390 l-50 74 l4 -74 h-84 q-40 0 -40 -40 v-130 q0 -40 40 -40z','#fff')+txt(10,-22,'Bhaiya,',60,'#1d2733')+txt(10,54,'dustbin mein!',62,'#1f7a3a'),{s});
  if(q>0)b+=g(860,285,circ(0,0,105,'#f2b632')+txt(0,58,'?',165,'#1d2733'),{s:q,r:6*Math.sin(t*5)});
  return b},
];
