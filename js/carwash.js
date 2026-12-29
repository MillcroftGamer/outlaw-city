'use strict';
/* ===== VEHICLE DIRT AND CAR WASHES =====
   Every vehicle has its own dirt value (o.dirt, 0 to 100) that grows with the distance driven, faster on dirt, grass, fields and in
   rain (mud), and in dusty industrial and farm areas. It is drawn low on the bodywork so windows and lights stay clear.
   Owned vehicles keep it in the save with the rest of the vehicle (PD.cars); older saves simply start clean.
   Car washes are placed beside petrol stations and garages after the world is generated (no world random numbers used).
   Drive into a bay and press R. Never put plain values for this on a saved object (see the Transport.RIDE lesson). */
const CW={list:[],npc:[],busy:false,iv:null,job:null,t:6,
 LV:['Clean','Slightly dirty','Dirty','Very dirty','Extremely dirty'],
 SERVICES:[{k:'basic',n:'Basic Wash',p:10,secs:4,mins:10,d:'Removes most of the dirt'},{k:'premium',n:'Premium Wash',p:20,secs:6,mins:20,d:'Completely clean, with foam and brushes'},{k:'deluxe',n:'Deluxe Wash',p:35,secs:8,mins:30,d:'Completely clean, polished to a shine'}],
 level(o){return Math.min(4,Math.floor((o.dirt||0)/20))},
 label(o){return this.LV[this.level(o)]},
 ty(o){return VT[o.vt!=null?o.vt:o.v%6]},
 price(o,s){const c=this.ty(o).cls;return Math.max(3,Math.round(s.p*Eco.ci()*(c==='moto'?.6:c==='truck'||c==='bus'||c==='constr'?1.5:1)))},
 /* dirt picked up over a distance (pixels) at a place */
 rate(ty,x,y){const tile=World.tileAt(x/TS|0,(y-4)/TS|0),wet=Env.rain>.3;
  let m=tile===T.DIRT?4:tile===T.GRASS?3:tile===T.FIELD||tile===T.FOREST?5:tile===T.WALK||tile===T.CONC?1.2:1;
  if(wet)m*=m>2?2.5:1.8;/* rain turns loose ground to mud */
  const site=World.sites[World.region[Math.min(H-1,Math.max(0,y/TS|0))*W+Math.min(W-1,Math.max(0,x/TS|0))]];if(site)m*=site.t===4?1.5:site.t===3?1.3:1;
  m*=ty.cls==='moto'?1.25:ty.cls==='constr'||ty.cls==='tractor'?1.3:ty.cls==='truck'?1.15:ty.cls==='bus'?1.05:1;return .0008*m},
 accrue(o,dist,mine){if(!(dist>0)||dist>60)return;const before=o.dirt||0;o.dirt=Math.min(100,before+dist*this.rate(this.ty(o),o.x,o.y));
  if(o.shine>0)o.shine=Math.max(0,o.shine-dist/110);
  if(mine){if(before<40&&o.dirt>=40)toast('Your '+this.ty(o).n+' is getting dirty. A car wash can sort that out.');else if(before<80&&o.dirt>=80)toast('Your '+this.ty(o).n+' is filthy.')}},
 /* vehicles that have never been looked at: parked ones are a mix, your own start clean */
 ensure(o){if(o.dirt==null)o.dirt=o.own?0:(hash(o.x|0,o.y|0,911)<.4?20+hash(o.x|0,o.y|0,912)*55:hash(o.x|0,o.y|0,913)*14);if(o.dseed==null)o.dseed=Math.random()*1e9|0},
 /* ---- drawing: mud and dust low on the body, more and higher as it gets worse ---- */
 paint(g,x,y,c,s,ty,o){const lv=this.level(o),hz=Math.abs(c)>=Math.abs(s),seed=o.dseed|0;
  if(lv>0){const small=ty.cls==='moto',L=hz?ty.len:6,n=Math.round([0,6,14,24,36][lv]*(small?.4:ty.len>15?1.6:1)),f=hz?(c>=0?1:-1):1;
   g.save();g.globalAlpha=[0,.55,.7,.8,.9][lv];
   for(let i=0;i<n;i++){const a=hash(seed,i,921),b=hash(seed,i,922),k=hash(seed,i,923);let px,py;
    if(hz){px=x+f*Math.round((a*2-1)*(L-1));py=y-4-Math.round(b*b*(lv>=4?7:5));if(lv>=3&&i%7===0){px=x-f*Math.round(L-1-a*5);py=y-9-Math.round(b*3)}}
    else{px=x+Math.round((a*2-1)*5);py=y-2-Math.round(b*b*(lv>=4?8:5));if(lv>=3&&i%7===0)py=y-12-Math.round(b*3)}
    g.fillStyle=k<.5?'#6b4a2a':k<.8?'#8a6a42':'#4a3520';g.fillRect(px,py,k<.25&&lv>=3?2:1,1+(k>.9&&lv>=2?1:0))}
   if(lv>=3&&hz){g.fillStyle='#5a3d22';g.fillRect(x-L+2,y-3,5,2);g.fillRect(x+L-7,y-3,5,2)}
   g.restore()}
  if(o.shine>0){const p=(Date.now()/350+seed)%3|0,px=x+[-6,3,8][p],py=y-[12,9,7][p];g.fillStyle='#fff';g.fillRect(px,py-2,1,5);g.fillRect(px-2,py,5,1)}},
 /* ---- the washes themselves ---- */
 bayOk(x,y){const tx0=(x-28)/TS|0,tx1=(x+28)/TS|0,ty0=(y-30)/TS|0,ty1=(y+4)/TS|0;if(tx0<3||ty0<3||tx1>=W-3||ty1>=H-3)return false;
  for(let ty=ty0;ty<=ty1;ty++)for(let tx=tx0;tx<=tx1;tx++){const t=World.tiles[ty*W+tx];if(t!==T.WALK&&t!==T.CONC&&t!==T.GRASS)return false/* never across a road, paved or dirt */}
  if(World.hit(x-28,y-30,56,34))return false;if(!Disc.free(x,y,56,34))return false;
  let road=false;for(let r=1;r<=4&&!road;r++)for(const[dx,dy]of[[r,0],[-r,0],[0,r],[0,-r]])if(Traf.road((x/TS|0)+dx*1,(y/TS|0)+dy*1)){road=true;break}
  if(!road)return false;for(const b of World.blds)if(x+30>b.x*TS&&x-30<(b.x+b.w)*TS&&y+6>b.y*TS&&y-34<(b.y+b.h)*TS)return false;return true},
 gen(){this.list=[];this.npc=[];this.busy=false;const pumps=[];for(const a of World.draw.values())for(const o of a)if(o.k==='pump')pumps.push(o);
  const sites=World.blds.filter(b=>(b.biz==='petrol'||b.biz==='repair')&&!b.ab&&b.dc!=null).sort((a,b)=>hash(a.x,a.y,931)-hash(b.x,b.y,931));
  for(const b of sites){if(this.list.length>=9)break;const cx=(b.x+b.dc)*TS+8,cy=(b.y+b.h)*TS;if(this.list.some(w=>Math.hypot(w.x-cx,w.y-cy)<40*TS))continue;let spot=null;
   for(let r=3;r<=14&&!spot;r++)for(let a=0;a<28&&!spot;a++){const x=(Math.round(cx/TS+Math.cos(a*.2244)*r))*TS+8,y=(Math.round(cy/TS+Math.sin(a*.2244)*r))*TS+12;if(!pumps.some(p=>Math.hypot(p.x-x,p.y-y)<70)&&this.bayOk(x,y))spot={x,y}}
   if(!spot)continue;const o=World.addProp('carwash',spot.x,spot.y,this.list.length);o.key=spot.y-28;World.addDraw(o,spot.x-32,spot.y-46,64,52);
   const names=['Sparkle','Splash & Go','Bubble Bay','Shiny Wheels','Quick Rinse','Gleam','Blue Wave','Foam Garage','Clean Machine'];o.name=names[this.list.length%names.length]+' Car Wash';this.list.push(o)}},
 near(x,y,r){return this.list.find(w=>Math.abs(x-w.x)<r&&Math.abs(y-(w.y-10))<r*.75)},
 /* ---- menu ---- */
 open(w){const o=Pl.veh;if(!o)return;if(this.busy)return;if(Math.abs(o.spd)>30){toast('Slow down first.');return}this.ensure(o);o.spd=0;Dlg.d=null;Dlg.title=w.name;Dlg.go(this.menu(w,o));show('dlg')},
 menu(w,o){const ch=this.SERVICES.map(s=>{const p=this.price(o,s);return[s.n+' · $'+p+' · '+s.secs+'s ('+s.mins+' min)'+(PD.money<p?' · not enough cash':''),()=>this.confirm(w,o,s)]});ch.push(['Cancel',()=>null]);
  return N('🚿 '+w.name+'\n'+this.ty(o).n+': '+this.label(o)+' ('+Math.round(o.dirt)+'%)\n'+this.SERVICES.map(s=>s.n+': '+s.d).join('\n'),...ch)},
 confirm(w,o,s){const p=this.price(o,s),back=['Back',()=>this.menu(w,o)];if(PD.money<p)return N('You cannot afford the '+s.n+'. It costs $'+p+' and you have $'+PD.money+' in cash.',back);
  if((o.dirt||0)<3&&s.k!=='deluxe')return N('Your vehicle is already clean.',back);
  return N(s.n+' for $'+p+'. Go ahead?',['Confirm',()=>{this.wash(w,o,s,p);return 0}],['Cancel',()=>this.menu(w,o)])},
 /* paid once, cleaned at once (so a save is never left half done), then the sequence plays */
 wash(w,o,s,p){if(this.busy||Pl.veh!==o)return false;if(!Eco.spend(p,'Car wash: '+s.n))return false;this.busy=true;
  const from=o.dirt||0,to=s.k==='basic'?Math.min(from,8):0;o.dirt=to;o.shine=s.k==='deluxe'?150:0;
  if(Dlg.close)Dlg.close(true);const t0=Env.t;state='wash';this.job={w,o,s,from,to,t:0,t0};this.scene();
  let last=Date.now();this.iv=setInterval(()=>{const n=Date.now(),dt=Math.min(.1,(n-last)/1000);last=n;this.tick(dt)},33);return true},
 tick(dt){const j=this.job;if(!j)return;j.t+=dt;Env.t=(j.t0+j.s.mins/60*Math.min(1,j.t/j.s.secs))%24;if(j.t>=j.s.secs+.9){this.finish();return}this.draw()},
 skip(){const j=this.job;if(j&&j.t<j.s.secs)j.t=j.s.secs},
 finish(){const j=this.job;clearInterval(this.iv);this.iv=null;this.job=null;this.busy=false;const e=document.getElementById('wash');if(e)e.remove();state='play';show('play');toast('✨ '+j.s.n+' complete. Your '+this.ty(j.o).n+' is '+this.label(j.o).toLowerCase()+'.')},
 scene(){const d=document.createElement('div');d.id='wash';d.style.cssText='position:fixed;inset:0;z-index:22;background:#1a2030;font-family:monospace';
  d.innerHTML='<canvas width="480" height="270" style="width:100%;height:100%;object-fit:contain;image-rendering:pixelated;display:block"></canvas><div id="washt" style="position:absolute;left:50%;bottom:5%;transform:translateX(-50%);background:rgba(10,14,20,.9);border:3px solid #55657d;color:#fff;font-weight:bold;font-size:15px;padding:8px 16px;white-space:nowrap"></div>';
  d.onclick=()=>this.skip();document.body.appendChild(d);this.draw()},
 draw(){const j=this.job,e=document.getElementById('wash');if(!j||!e)return;const g=e.querySelector('canvas').getContext('2d'),t=j.t,D=j.s.secs,p=Math.min(1,t/D),R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.ceil(w),Math.ceil(h))};
  const deluxe=j.s.k==='deluxe',fancy=j.s.k!=='basic',ty=this.ty(j.o),col=j.o.col||'#c0392b';
  R('#26344a',0,0,480,270);for(let i=0;i<12;i++)R(i%2?'#2c3c56':'#31435f',i*40,0,40,200);R('#8a8f96',0,200,480,70);for(let i=0;i<10;i++)R('#6f747c',i*52,232,30,5);
  R('#2f8fd0',40,30,400,22);g.fillStyle='#fff';g.font='bold 14px monospace';g.textAlign='center';g.fillText(j.w.name.toUpperCase(),240,46);g.textAlign='left';R('#c8ced6',48,52,10,150);R('#c8ced6',422,52,10,150);
  /* the vehicle, side on */
  const wheel=(x,y,r)=>{R('#15171c',x-r,y-r,r*2,r*2);R('#9aa4b0',x-r*.4,y-r*.4,r*.8,r*.8)};let bx,bw,top;
  if(ty.cls==='moto'){bx=190;bw=100;top=150;wheel(200,194,16);wheel(280,194,16);R(col,212,160,62,18);R('#222',222,152,30,9);R('#9aa4b0',270,140,6,26)}
  else if(ty.cls==='truck'||ty.cls==='constr'||ty.cls==='tractor'||ty.cls==='bus'){bx=105;bw=270;top=100;R(col,105,108,200,76);R(col,308,124,67,60);R('#9fd3f0',318,132,44,24);R('#2a2f38',105,184,270,8);wheel(145,196,18);wheel(200,196,18);wheel(345,196,18)}
  else if(ty.cls==='van'){bx=125;bw=230;top=110;R(col,125,112,230,72);R('#9fd3f0',300,122,44,28);R('#2a2f38',125,184,230,8);wheel(168,194,19);wheel(312,194,19)}
  else{bx=130;bw=220;top=132;R(col,130,156,220,32);R(col,180,132,110,26);R('#9fd3f0',188,138,44,20);R('#9fd3f0',238,138,44,20);R('#2a2f38',130,184,220,6);wheel(172,192,18);wheel(308,192,18)}
  R('#fff6c0',bx+bw-6,top+((ty.cls==='car')?30:48),6,8);R('#d33',bx,top+((ty.cls==='car')?30:48),5,8);
  /* dirt washing away from left to right */
  const lv=Math.min(4,Math.floor(j.from/20));for(let i=0;i<[4,30,70,120,180][lv];i++){const a=hash(7,i,941),b=hash(7,i,942),k=hash(7,i,943),x=bx+a*bw,y=188-b*b*(188-top)*(lv>=4?.75:.55);
   if(x<bx+bw*Math.min(1,p*1.25)&&!(j.to>0&&k<.08))continue;g.globalAlpha=.85;R(k<.5?'#6b4a2a':'#8a6a42',x,y,2+k*4,2+b*3);g.globalAlpha=1}
  /* water, then foam and brushes, then polish */
  if(p<1){for(let i=0;i<60;i++){const x=(i*37+t*40)%360+60,y=60+((i*53+t*330)%135);R('rgba(150,205,255,.75)',x,y,2,7)}for(let i=0;i<8;i++)R('#c8ced6',80+i*46,52,8,8);
   if(fancy&&p>.2&&p<.85){for(let i=0;i<46;i++){const a=hash(3,i,944),b=hash(3,i,945),s=4+hash(3,i,946)*8,wob=Math.sin(t*4+i)*2;R('rgba(255,255,255,.85)',bx+a*bw+wob,top+b*(186-top),s,s)}
    for(const bxp of[bx-24+Math.sin(t*2.2)*36+36,bx+bw-12-Math.sin(t*2.2)*36-36]){R('#3a4048',bxp+7,52,4,138);for(let i=0;i<13;i++)R((i+(t*18|0))%2?'#2f8fd0':'#e8e8e8',bxp,top-8+i*8,18,7)}}}
  if(deluxe&&p>.75){const sx=bx+((t*220)%(bw+40))-20;g.globalAlpha=.35;R('#fff',sx,top,16,186-top);g.globalAlpha=1}
  if(p>=1||(deluxe&&p>.75))for(let i=0;i<(deluxe?14:6);i++){if(((t*6+i*1.7)|0)%3===0)continue;const x=bx+hash(5,i,947)*bw,y=top+hash(5,i,948)*(180-top);R('#fff',x,y-4,2,10);R('#fff',x-4,y,10,2)}
  const txt=document.getElementById('washt');if(txt)txt.textContent=p>=1?'✨ All done!':j.s.n+' · '+(fancy&&p>.2&&p<.85?'scrubbing':deluxe&&p>=.85?'polishing':'rinsing')+'... '+Math.round(p*100)+'% · SPACE to skip'},
 /* ---- other drivers: now and then a dirty car near a wash pulls in, then carries on ---- */
 update(dt){for(let i=this.npc.length-1;i>=0;i--){const n=this.npc[i];n.t+=dt;n.c.dirt=Math.max(0,n.from*(1-n.t/4));if(n.t>=4.5){this.npc.splice(i,1);n.c.spd=0;n.c.lt=-1;if(!Traf.l.includes(n.c))Traf.l.push(n.c)}}
  this.t-=dt;if(this.t>0)return;this.t=5;for(const w of this.list){if(Math.hypot(w.x-plx(),w.y-ply())>420||this.npc.some(n=>n.w===w)||(Pl.veh&&this.near(Pl.x,Pl.y,60)===w))continue;
   const c=Traf.l.find(c=>!c.cop&&!c.emg&&(c.dirt||0)>55&&this.ty(c).cls==='car'&&Math.hypot(c.x-w.x,c.y-w.y)<100);if(c){Traf.l.splice(Traf.l.indexOf(c),1);this.npc.push({w,c,t:0,from:c.dirt});return}}}};
INTER.add('carwash');
AC.carwash=o=>({n:o.name,a:[E_('How to use',()=>toast('Drive a vehicle into the bay and press R.'))]});
DR.carwash=function(g,o,t){const x=Math.round(o.x),y=Math.round(o.y),R=(c,a,b,w,h)=>{g.fillStyle=c;g.fillRect(a,b,w,h)};
 R('#5f6b7a',x-27,y-26,54,30);R('#8fb8d8',x-25,y-24,50,26);for(let i=0;i<5;i++)R('rgba(255,255,255,.35)',x-22+i*10,y-2,4,2);
 R('#3a4552',x-29,y-34,4,38);R('#3a4552',x+25,y-34,4,38);R('#2f8fd0',x-29,y-42,58,10);g.fillStyle='#fff';g.font='6px monospace';g.textAlign='center';g.fillText('CAR WASH',x,y-35);g.textAlign='left';
 const busy=CW.npc.find(n=>n.w===o);for(const bx of[x-24,x+20]){for(let i=0;i<6;i++)R((i+(busy?(t*14|0):0))%2?'#2f8fd0':'#e8e8e8',bx,y-22+i*4,4,4)}
 if(busy){const c=busy.c,ty=CW.ty(c);Veh.spr(g,x,y-4,1,0,ty,c.col||CARC[c.v%CARC.length],1,t,c);for(let i=0;i<16;i++)R('rgba(190,225,255,.85)',x-20+(i*17)%40,y-30+((i*11+t*90)%24),1,3);for(let i=0;i<6;i++)R('#fff',x-16+(i*13)%32,y-12+((i*5)%9),3,3)}};
/* dirt is drawn on top of whatever the vehicle looks like */
{const os=Veh.spr;Veh.spr=function(g,x,y,c,s,ty,col,hf,t,o){os.apply(this,arguments);if(o){CW.ensure(o);if(o.dirt>=20||o.shine>0)CW.paint(g,x,y,c,s,ty,o)}}}
{const on=Veh.name;Veh.name=function(o){const r=on.apply(this,arguments);CW.ensure(o);return r+' · '+CW.label(o)}}
/* driving: yours and everyone else's */
{const od=Veh.drive;Veh.drive=function(dt){const o=Pl.veh;if(!o)return od.apply(this,arguments);CW.ensure(o);const x=o.x,y=o.y;const r=od.apply(this,arguments);CW.accrue(o,Math.hypot(o.x-x,o.y-y),true);return r}}
{const od=Transport.dress;Transport.dress=function(c){const r=od.apply(this,arguments);c.dirt=Math.random()<.35?30+Math.random()*60:Math.random()*25;c.dseed=Math.random()*1e9|0;return r}}
{const os=Traf.step;Traf.step=function(c,dt){const x=c.x,y=c.y,r=os.apply(this,arguments);if(c.dirt!=null)CW.accrue(c,Math.hypot(c.x-x,c.y-y));return r}}
/* in the bay, R opens the wash: it is offered to the normal vehicle prompt for a moment */
{const os=scanCand;scanCand=function(){let p=null;try{if(Pl.veh){const w=CW.near(Pl.x,Pl.y,34);if(w){p={k:'jt',x:Pl.x,y:Pl.y,Rl:'Car wash: '+w.name,R:()=>CW.open(w)};Dyn.list.push(p)}}}catch(e){}
 try{return os.apply(this,arguments)}finally{if(p){const i=Dyn.list.lastIndexOf(p);if(i>=0)Dyn.list.splice(i,1)}}}}
addEventListener('keydown',e=>{if(state!=='wash')return;if(e.code==='Space'||e.code==='Enter'){e.preventDefault();e.stopImmediatePropagation();CW.skip()}},true);
UIP.LEG.push(['wash','Car washes','#35d0d0']);
{const om=UIP.mapDyn;UIP.mapDyn=function(){const o=om.apply(this,arguments);for(const w of CW.list)o.push({k:'wash',x:w.x/TS,y:w.y/TS,n:w.name});return o}}
{const og=genWorld;genWorld=function(){const r=og.apply(this,arguments);try{CW.gen()}catch(e){console.warn('car wash',e)}return r}}
{const ou=Legal.update;Legal.update=function(dt){try{CW.update(dt)}catch(e){console.warn('car wash',e)}return ou.apply(this,arguments)}}
