'use strict';
/* ===== TRANSPORT: traffic variety + traffic lights, bus stops, taxis, police vehicle response, vehicle law, vehicle audio ===== */
const Law={cd:0,spCd:0,rlCd:0,
 /* witnesses = awake people nearby who could see you */
 witnesses(r){let n=0;for(const d of NPC.act)if(d.mode!=='down'&&d.type!=='crim'&&Math.hypot(d.x-Pl.x,d.y-Pl.y)<(r||150))n++;return n},
 policeNear(r){return NPC.act.some(d=>d.type==='police'&&d.mode!=='down'&&Math.hypot(d.x-Pl.x,d.y-Pl.y)<(r||200))||Traf.l.some(c=>c.cop&&Math.hypot(c.x-Pl.x,c.y-Pl.y)<(r||200))},
 theft(o){if(Jobs.shift||o.co||o.own||o.stolenAt)return;o.stolenAt=1;if(this.witnesses(140)){if(typeof Jail!=='undefined')Jail.add('cartheft');NPC.report(Pl.x,Pl.y);toast('Someone saw you take that car!')}else if(typeof Jail!=='undefined')Jail.add('cartheft')},
 crash(o,q){if(Math.abs(o.spd)<35)return;q.bl=0;q.spd=0;q.hit=2;if(typeof Aud!=='undefined')Aud.horn(q);
  if(Math.abs(o.spd)>60&&this.cd<=0){this.cd=6;if(this.witnesses(160)||this.policeNear(200)){if(typeof Jail!=='undefined')Jail.add('hitrun');NPC.report(Pl.x,Pl.y);toast('🚔 Someone reported the collision')}}},
 update(dt){this.cd-=dt;this.spCd-=dt;this.rlCd-=dt;const o=Pl.veh;if(!o||!Veh.t(o))return;const kmh=Math.abs(o.spd)*.6,u=Transport.urban();
  if(u&&kmh>75&&this.spCd<=0&&this.policeNear(190)){this.spCd=25;if(typeof Jail!=='undefined')Jail.add('reckless');PD.heat=Math.max(PD.heat,1);NPC.lastCrime=NPC.clock;toast('🚔 Speeding! A police officer noticed you.')}
  /* red light running: crossing an intersection on red with police watching */
  const tx=Pl.x/TS|0,ty=Pl.y/TS|0;if(u&&Transport.isInt(tx,ty)&&kmh>25&&this.rlCd<=0){const ax=Math.abs(Math.cos(o.ang||0))>Math.abs(Math.sin(o.ang||0))?0:1;if(Transport.phase(ax)>=1&&this.policeNear(200)){this.rlCd=20;PD.heat=Math.max(PD.heat,1);NPC.lastCrime=NPC.clock;toast('🚔 You ran a red light!')}}}};
const RIDE_S=5.6;/* cutscene length. Not a property of Transport: loading an older save deletes plain values it does not contain */
const Transport={clk:0,ints:new Map(),stops:[],cool:0,cop:null,ride:null,
 reset(){this.clk=0;this.ints.clear();this.stops=[];this.cool=0;this.cop=null;this.ride=null},
 urban(){const r=World.sites[World.region[Math.min(H-1,Pl.y/TS|0)*W+Math.min(W-1,Pl.x/TS|0)]].t;return r===0||r===1||r===4},
 /* ---- traffic lights: 24 s cycle, the two axes alternate. phase 0 green, 1 yellow, 2 red ---- */
 phase(ax){const t=(this.clk+12*ax)%24;return t<10?0:t<12?1:2},
 lightP(o){const ax=((o.x/TS|0)+(o.y/TS|0))&1,p=this.phase(ax);return p===0?.2:p===1?.5:.8},
 isInt(tx,ty){const k=ty*W+tx;let v=this.ints.get(k);if(v!==undefined)return v;if(!Traf.road(tx,ty)){this.ints.set(k,false);return false}
  const run=(dx,dy)=>{let n=1;for(let i=1;i<=8&&Traf.road(tx+dx*i,ty+dy*i);i++)n++;for(let i=1;i<=8&&Traf.road(tx-dx*i,ty-dy*i);i++)n++;return n};
  const r=World.sites[World.region[Math.min(H-1,ty)*W+Math.min(W-1,tx)]].t;v=run(1,0)>=7&&run(0,1)>=7&&(r===0||r===1||r===4);this.ints.set(k,v);return v},
 red(c){if(c.cop||c.emg)return false;if(typeof Sim!=='undefined'&&Sim.dark(c.x,c.y))return false;const ln=(c.len||12)+6,ax=c.dir%2,nx=(c.x+DX[c.dir]*ln)/TS|0,ny=(c.y+DY[c.dir]*ln)/TS|0;if(nx===(c.x/TS|0)&&ny===(c.y/TS|0))return false;
  if(!this.isInt(nx,ny)||this.isInt(c.x/TS|0,c.y/TS|0))return false;return this.phase(ax)>=1},
 /* ---- varied traffic ---- */
 pick(){const h=Env.t,rg=World.sites[World.region[Math.min(H-1,Pl.y/TS|0)*W+Math.min(W-1,Pl.x/TS|0)]].t,r=NPC.rn(),day=h>=6&&h<21;
  if(rg===3||rg===5||rg===2){if(r<.1)return 20;if(r<.25)return 5;if(r<.3)return 10;if(r<.4)return 13}
  if(rg===4){if(r<.18)return 14;if(r<.3)return 13;if(r<.38)return 18;if(r<.44)return 19}
  if(r<(day?.07:.02))return 12;if(r<.16)return 2;if(r<.2&&day)return 13;if(r<.23)return 10;if(r<.25)return 11;if(r<.27)return 14;if(r<.285)return 16;
  const m=[6,1,0,7,8,6,1,6,4,5,3][NPC.rn()*11|0];return m},
 dress(car){const vt=this.pick(),t=VT[vt];car.vt=vt;car.v=vt;car.len=t.len;car.tg=Math.min(118,52+t.top*.55+NPC.rn()*8);if(vt===12||vt===20||vt===19)car.tg*=.8;
  car.col=t.cls==='bus'?'#2a8a52':t.cls==='emerg'?null:VPAL[NPC.rn()*VPAL.length|0][1];car.pax=t.cls==='bus'?2+(NPC.rn()*10|0):vt===2?(NPC.rn()<.5?1:0):0;car.sir=t.cls==='emerg'&&NPC.rn()<.4;
  if(t.cls==='emerg'&&vt!==15)car.tg=Math.min(118,car.tg+10)},
 pickParked(o){if(o.v<6)return null;const t=[6,1,7,0,8,6,11,10,5,1];return t[o.v%t.length]},
 /* ---- bus stops ---- */
 gen(){this.reset();for(const s of World.sites){if(s.t===2||s.t===3)continue;let best=null;for(let r=2;r<=16&&!best;r++)for(let a=0;a<20&&!best;a++){const an=a/20*6.283,tx=Math.round(s.x+Math.cos(an)*r),ty=Math.round(s.y+Math.sin(an)*r);const tt=World.tileAt(tx,ty);if(tt!==T.WALK)continue;
    if(!Traf.road(tx,ty+1)&&!Traf.road(tx,ty-1)&&!Traf.road(tx+1,ty)&&!Traf.road(tx-1,ty))continue;const x=tx*TS+8,y=ty*TS+14;if(!Disc.free(x,y,14,14))continue;best={x,y,site:s}}
   if(best){World.addProp('busstop',best.x,best.y,0);this.stops.push({x:best.x,y:best.y,n:s.n,t:s.t,site:s})}}},
 near(x,y){let b=null,bd=1e9;for(const s of this.stops){const d=Math.hypot(s.x-x,s.y-y);if(d<bd){bd=d;b=s}}return b},
 nextBus(){const t=Env.t;if(t<5||t>=23.5)return 5+(t>=23.5?24-t:5-t);const m=(t*60)%15;return(15-m)/60},
 fare(a,b,taxi){const d=Math.hypot(a.x-b.x,a.y-b.y)/TS;return Math.max(taxi?6:2,Math.round((taxi?5+d*.45:1.5+d*.12)*Eco.ci()))},
 menu(st){const ds=this.stops.filter(s=>s!==st).sort((a,b)=>Math.hypot(a.x-st.x,a.y-st.y)-Math.hypot(b.x-st.x,b.y-st.y)),nb=this.nextBus(),mins=Math.round(nb*60),ch=ds.slice(0,10).map(s=>{const f=this.fare(st,s),d=this.trip(st,s,false);return[s.n+' stop - $'+f+' · '+Math.max(1,Math.round(d*60))+' min',()=>this.go(st,s,f,false,d)]});ch.push(['Leave',()=>null]);
  return N('🚌 '+st.n+' bus stop\nServices run 05:00 - 23:30, every 15 minutes. Next bus in '+(mins<1?'under a minute':mins+' min')+'.\nChoose a destination (times include the wait; the fare is paid when you board):',...ch)},
 /* hours from now until you arrive: the wait for the vehicle plus the drive. The timetable and the cutscene both use this. */
 trip(a,b,taxi){return(taxi?.05:this.nextBus())+Math.hypot(a.x-b.x,a.y-b.y)/TS*.006*(taxi?.7:1.1)},
 go(a,b,f,taxi,d){if(PD.money<f)return N('You do not have enough cash for the $'+f+' fare.',['OK',()=>null]);if(Pl.veh)return N('Leave your vehicle first.',['OK',()=>null]);
  Eco.spend(f,taxi?'Taxi fare':'Bus fare');this.start(b,d||this.trip(a,b,taxi),taxi);return null},
 /* the ride is a short drawn cutscene: pull up, board, drive through the city, get off. SPACE or click skips it. */
 start(b,dur,taxi){if(!this.ov){const d=document.createElement('div');d.id='ride';d.style.cssText='position:fixed;inset:0;z-index:20;opacity:0;transition:opacity .35s;pointer-events:none;background:#1a2030;font-family:monospace';
    d.innerHTML='<canvas width="480" height="270" style="width:100%;height:100%;object-fit:cover;image-rendering:pixelated;display:block"></canvas><div id="ridet" style="position:absolute;left:50%;bottom:7%;transform:translateX(-50%);background:rgba(10,14,20,.85);border:3px solid #55657d;color:#fff;font-weight:bold;font-size:15px;padding:8px 16px;white-space:nowrap;text-align:center"></div>';
    d.onclick=()=>this.skipRide();document.body.appendChild(d);this.ov=d}
  this.ride={b,dur,taxi,t:0,done:0,prev:state,t0:Env.t};state='ride';this.ov.style.opacity=1;this.ov.style.pointerEvents='auto';this.drawRide(this.ride);if(typeof Aud!=='undefined')Aud.ding()},
 skipRide(){const r=this.ride;if(r&&r.t<RIDE_S-.2)r.t=RIDE_S-.2},
 tickRide(dt){const r=this.ride;if(!r)return;r.t+=dt;/* the game clock moves by exactly the time on the timetable, however long the cutscene takes to watch (midnight wraps; the day rolls over as usual) */Env.t=(r.t0+r.dur*Math.min(1,r.t/(RIDE_S-.8)))%24;if(!r.done&&r.t>1.7){r.done=1;Pl.x=r.b.x;Pl.y=r.b.y+14;Pl.vx=Pl.vy=0;if(typeof Cam!=='undefined')Cam.follow(1)}
  if(r.t>=RIDE_S){this.ov.style.opacity=0;this.ov.style.pointerEvents='none';state='play';toast('You arrived at '+r.b.n+'.');this.ride=null;if(typeof Aud!=='undefined')Aud.ding();return}
  this.drawRide(r)},
 drawRide(r){const cv=this.ov.querySelector('canvas'),g=cv.getContext('2d'),t=r.t,T=RIDE_S,R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.ceil(w),Math.ceil(h))};
  const hour=r.t0+(r.dur*Math.min(1,t/T)),h=hour%24,night=h<6.5||h>=19;
  /* how far the street has scrolled: still while boarding and alighting, fast in between */
  const ease=v=>v<0?0:v>1?1:v*v*(3-2*v),drive=ease((t-1.5)/(T-3)),road=drive*1700;
  g.fillStyle=typeof Scene!=='undefined'?Scene.sky(h):night?'#141a33':'#78b4eb';g.fillRect(0,0,480,270);
  if(night){for(let i=0;i<40;i++)R('#dfe6ff',(i*97)%480,(i*41)%110,1,1);R('#f2f0d8',400,30,16,16);R(typeof Scene!=='undefined'?Scene.sky(h):'#141a33',406,26,14,14)}else R('#ffd75a',400,28,20,20);
  for(let i=0;i<6;i++){const x=((i*110-road*.08)%620+620)%620-80;R('rgba(255,255,255,'+(night?.08:.7)+')',x,30+(i%3)*18,44,9);R('rgba(255,255,255,'+(night?.08:.7)+')',x+10,24+(i%3)*18,24,8)}
  /* far and near buildings */
  for(const[sp,base,w,col]of[[.25,185,56,night?'#1d2440':'#8fa3bf'],[.55,200,70,night?'#2a3352':'#b07a62']]){for(let i=-1;i<10;i++){const n=Math.floor((road*sp)/w)+i,x=i*w-((road*sp)%w),hh=50+((n*53)%9+9)%9*(sp>.3?8:10);
    R(col,x,base-hh,w-6,hh);for(let wy=base-hh+7;wy<base-10;wy+=14)for(let wx=x+6;wx<x+w-14;wx+=13)R(night&&((n*7+(wy|0)+((wx-x)|0))%3)?'#ffd86a':'rgba(30,40,60,.55)',wx,wy,6,7)}}
  R('#b8bcc2',0,200,480,16);R('#8a8f96',0,214,480,3);R('#3a4048',0,217,480,53);for(let i=-1;i<9;i++)R('#e8d870',i*70-(road%70),244,34,4);
  for(let i=-1;i<5;i++){const x=i*160-(road%160)+60;R('#2a2f38',x,142,4,62);R('#3a4048',x-8,140,20,5);R(night?'#ffe9a0':'#cfd6de',x-6,145,8,4);if(night)R('rgba(255,230,150,.16)',x-22,149,40,56)}
  /* the stop where you get on, then the one where you get off */
  const stop=x=>{R('#3a4048',x,160,4,44);R('#3a4048',x+46,160,4,44);R('#4f7fbf',x-4,152,58,10);R('#9fd3f0',x+4,166,42,24);R('#e8e8e8',x+20,146,10,6)};
  if(road<400)stop(300-road);if(road>1300)stop(300+(1700-road));
  /* the vehicle: rolls in, waits, drives, stops */
  const come=ease(t/1),bx=t<1.1?-230+come*320:90,moving=t>1.6&&t<T-1.3,bob=moving?Math.round(Math.sin(t*22)):0,by=150+bob,spin=road/7;
  const wheel=(x,y)=>{R('#15171c',x-12,y-12,24,24);R('#9aa4b0',x-5,y-5,10,10);R('#15171c',x-1+Math.cos(spin)*3,y-1+Math.sin(spin)*3,3,3)};
  R('rgba(0,0,0,.3)',bx+4,232,206,6);
  const doorOpen=(t>1&&t<1.6)||(t>T-1.2&&t<T-.3);
  if(r.taxi){R('#f2c230',bx+10,by+34,180,36);R('#f2c230',bx+52,by+8,96,28);R('#9fd3f0',bx+60,by+14,36,20);R('#9fd3f0',bx+104,by+14,36,20);R('#222',bx+86,by-2,28,10);R('#fff',bx+92,by,16,5);R('#222',bx+10,by+52,180,5);R('#fff6c0',bx+186,by+42,6,9);R('#d33',bx+8,by+42,5,9)
    if(r.done&&t<T-1.2||t>1.35&&t<=1.7){R('#e8b890',bx+70,by+18,14,14);R(Wardrobe.colour('top'),bx+68,by+28,18,7)}wheel(bx+48,by+72);wheel(bx+154,by+72)}
  else{R('#2f9a5a',bx,by,200,70);R('#e8f0ea',bx,by+44,200,8);R('#1f6a3e',bx,by+62,200,8);R('#2f9a5a',bx+4,by-6,190,6);
   for(let i=0;i<5;i++)R('#9fd3f0',bx+10+i*30,by+10,24,26);R(doorOpen?'#10141c':'#bfe6f8',bx+166,by+10,26,52);R('#1f6a3e',bx+178,by+10,2,52);
   R('#10141c',bx+56,by-2,88,10);g.fillStyle='#ffd23f';g.font='7px monospace';g.textAlign='center';g.fillText(r.b.n.slice(0,20).toUpperCase(),bx+100,by+6);g.textAlign='left';
   /* you in a window, and another passenger */
   if(t>1.45&&t<T-.9){R('#e8b890',bx+76,by+18,11,11);R('#3a2616',bx+76,by+16,11,4);R(Wardrobe.colour('top'),bx+73,by+28,17,8)}R('#c68642',bx+136,by+20,10,10);R('#4a6ab0',bx+133,by+29,16,7);
   R('#fff6c0',bx+196,by+48,5,9);R('#d33',bx,by+48,4,9);wheel(bx+40,by+70);wheel(bx+160,by+70)}
  /* walking on and off */
  const man=(x,y)=>{const s=Math.sin(t*18)*3;R(Wardrobe.colour('legs'),x-4,y-10,3,10-Math.max(0,s));R(Wardrobe.colour('legs'),x+2,y-10,3,10-Math.max(0,-s));R(Wardrobe.colour(Wardrobe.S().worn.jacket?'jacket':'top'),x-6,y-24,12,14);R('#f0c08a',x-4,y-34,9,10);R('#3a2616',x-4,y-34,9,4)};
  if(t>.3&&t<1.45){const k=ease((t-.3)/1.1),door=r.taxi?170:269;man(330+(door-330)*k,232)}
  if(t>T-1.05){const k=ease((t-(T-1.05))/.9),door=r.taxi?170:269;man(door+(345-door)*k,232)}
  if(typeof Env!=='undefined'&&Env.rain>.3)for(let i=0;i<90;i++)R('rgba(190,210,255,.5)',((i*71-t*120)%480+480)%480,(i*37+t*320)%250,1,7);
  const txt=document.getElementById('ridet');if(txt){const mins=Math.max(1,Math.round(r.dur*60*Math.min(1,t/(T-.8))));txt.textContent=(r.taxi?'🚕 Taxi':'🚌 Bus')+' to '+r.b.n+' · '+mins+' min · SPACE to skip'}},
 taxiUI(el,row,btn){const d=this.stops.slice().sort((a,b)=>Math.hypot(a.x-Pl.x,a.y-Pl.y)-Math.hypot(b.x-Pl.x,b.y-Pl.y));if(!d.length)return;const me={x:Pl.x,y:Pl.y};
  d.slice(0,12).forEach(s=>{const f=this.fare(me,s,true);row(s.n+' <span class="sm">'+Math.round(Math.hypot(s.x-Pl.x,s.y-Pl.y)/TS)+' tiles</span>',dd=>btn('Taxi $'+f,()=>{if(Pl.veh)return toast('Leave your vehicle first.');if(PD.money<f)return toast('Not enough cash');show('play');this.go(me,s,f,true)},dd,PD.money<f))})},
 /* ---- police vehicle response ---- */
 policeUpdate(dt){this.cool-=dt;let c=this.cop;if(c&&!Traf.l.includes(c))c=this.cop=null;
  if(c){c.sir=true;const d=Math.hypot(c.x-Pl.x,c.y-Pl.y);if(PD.heat<1){c.leave=(c.leave||0)+dt;if(c.leave>25){Traf.l.splice(Traf.l.indexOf(c),1);this.cop=null;c.cop=false}}
   else{c.leave=0;c.tg=Pl.veh?Math.min(120,60+Math.abs(Pl.veh.spd)*.5):100;if(d<70&&!c.out){c.out=1;c.cop=false;const ps=NPC.all.filter(p=>p.type==='police'&&p.mode!=='down').sort((a,b)=>Math.hypot(a.x-c.x,a.y-c.y)-Math.hypot(b.x-c.x,b.y-c.y))[0];if(ps){ps.x=c.x+DX[(c.dir+1)%4]*14;ps.y=c.y+DY[(c.dir+1)%4]*14+4;ps.mode='chase';ps.host=0;ps.warn=0;ps.ft=30;ps.goal=null;ps.path=null;ps.em='❗';ps.emt=1.5;toast('🚓 Police have arrived!')}}
    /* a cruiser that catches a player in a car pulls them over */
    if(Pl.veh&&d<28&&Math.abs(Pl.veh.spd)<75&&!this.pull){this.pull=1;const ps=NPC.all.filter(p=>p.type==='police'&&p.mode!=='down').sort((a,b)=>Math.hypot(a.x-Pl.x,a.y-Pl.y)-Math.hypot(b.x-Pl.x,b.y-Pl.y))[0];if(ps){Pl.veh.spd=0;Veh.exit();if(!Pl.veh){toast('🚓 You were pulled over!');Dlg.open(ps,arrestNode(ps))}}}}return}
  if(PD.heat>=2&&this.cool<=0&&Traf.l.length<14){this.cool=40;for(let k=0;k<30;k++){const a=NPC.rn()*6.283,r=380+NPC.rn()*140,x=Pl.x+Math.cos(a)*r,y=Pl.y+Math.sin(a)*r,tx=x/TS|0,ty=y/TS|0;if(!Traf.road(tx,ty))continue;const X=tx*TS+8,Y=ty*TS+8;if(World.hit(X-8,Y-8,16,8)||Traf.l.some(q=>Math.hypot(q.x-X,q.y-Y)<30))continue;
    const ds=[];for(let d=0;d<4;d++)if(Traf.road(tx+DX[d],ty+DY[d]))ds.push(d);if(!ds.length)continue;const t=VT[15],car={k:'tcar',x:X,y:Y,v:15,vt:15,len:t.len,dir:ds[0],spd:0,tg:110,key:Y,lt:-1,bl:0,cop:true,sir:true,d:null};Traf.l.push(car);this.cop=car;this.pull=0;toast('🚨 A police car has been dispatched');break}}},
 update(dt){this.clk+=dt;if(typeof Aud!=='undefined'&&state!=='play'&&state!=='ride'){Aud.engineOff();Aud.siren(false)}if(state==='ride'){this.tickRide(dt);return}if(state!=='play')return;Law.update(dt);this.policeUpdate(dt);if(typeof Aud!=='undefined')Aud.update(dt)}};
/* ---- bus stop object ---- */
HB.busstop=[8,4];INTER.add('busstop');/* without this the stops cannot be used */
DR.busstop=function(g,o){const x=Math.round(o.x),y=Math.round(o.y);sh(g,x,y,12);Q(g,'#3a4048',x-9,y-20,2,20);Q(g,'#3a4048',x+7,y-20,2,20);Q(g,'#4f7fbf',x-10,y-24,20,5);Q(g,'#9fd3f0',x-8,y-19,16,10);Q(g,'#e8e8e8',x-6,y-28,12,4);Q(g,'#2a8a52',x-5,y-27,10,2);Q(g,'#6a4426',x-7,y-8,14,2)};
AC.busstop=function(o){const st=Transport.near(o.x,o.y);return{n:'Bus Stop'+(st?' · '+st.n:''),a:[E_('Timetable / Take the bus',()=>{Dlg.d=null;Dlg.title='Bus stop';Dlg.go(Transport.menu(st));show('dlg')})]}};
/* ===== VEHICLE AUDIO (WebAudio synthesis, honours the Sound effects setting) ===== */
const Aud={eo:null,sirn:null,hc:0,ctx(){if(Cfg.sfx===false)return null;try{if(!Cmb.ac){const A=window.AudioContext||window.webkitAudioContext;if(!A)return null;Cmb.ac=new A()}const a=Cmb.ac;if(a.state==='suspended')a.resume();return a}catch(e){return null}},
 engineOn(o){const a=this.ctx();if(!a)return;this.engineOff();this.eo=this.engineSound(a,Veh.t(o).cls)},
 engineSound(a,cls){const g=a.createGain(),f=a.createBiquadFilter(),o1=a.createOscillator(),o2=a.createOscillator();f.type='lowpass';f.frequency.value=700;g.gain.value=0;
  o1.type=cls==='moto'?'sawtooth':cls==='bus'||cls==='truck'||cls==='constr'||cls==='tractor'?'square':'sawtooth';o2.type='triangle';o1.connect(f);o2.connect(f);f.connect(g);g.connect(Sfx.output(a,'engine'));o1.start();o2.start();
  const base=cls==='moto'?90:cls==='bus'||cls==='truck'?42:cls==='tractor'||cls==='constr'?34:cls==='van'?52:60,mul=cls==='moto'?2.2:cls==='tractor'?1.2:1.7;return {a,g,f,o1,o2,base,mul,cls}},
 engineOff(){const e=this.eo;if(!e)return;try{e.g.gain.setTargetAtTime(0,e.a.currentTime,.05);e.o1.stop(e.a.currentTime+.3);e.o2.stop(e.a.currentTime+.3)}catch(x){}this.eo=null},
 update(dt){let e=this.eo;if(e&&(!Pl.veh||Cfg.sfx===false||Pl.veh.fuel<=0)){this.engineOff();e=null}if(!e&&Pl.veh&&Cfg.sfx!==false&&Pl.veh.fuel>0){this.engineOn(Pl.veh);e=this.eo}if(e&&Pl.veh){const o=Pl.veh,t=Veh.t(o),r=Math.min(1,Math.abs(o.spd)/t.top),th=(K.KeyW||K.ArrowUp||K.KeyS||K.ArrowDown)?1:0,gear=Math.min(5,Math.floor(r*5.2)),gr=r*5.2-gear,rpm=.25+(o.fuel<=0||o.hp<=0?0:gr*.75+th*.1);
   const fr=e.base*(1+rpm*e.mul*2.2),n=e.a.currentTime;e.o1.frequency.setTargetAtTime(fr,n,.04);e.o2.frequency.setTargetAtTime(fr*.5,n,.04);e.f.frequency.setTargetAtTime(380+rpm*900,n,.05);e.g.gain.setTargetAtTime(o.fuel<=0||o.hp<=0||o.stall>0?0:.035+th*.025,n,.05)}
  /* sirens of nearby emergency vehicles */
  let sr=false;for(const c of Traf.l)if(c.sir&&Math.hypot(c.x-Pl.x,c.y-Pl.y)<320){sr=true;break}this.siren(sr)},
 sirenSound(a){const o=a.createOscillator(),g=a.createGain(),l=a.createOscillator(),lg=a.createGain();o.type='sine';o.frequency.value=800;l.frequency.value=.9;lg.gain.value=220;l.connect(lg);lg.connect(o.frequency);g.gain.value=.025;o.connect(g);g.connect(Sfx.output(a,'siren'));o.start();l.start();return {o,l,g,a}},
 preview(k){
  const a=this.ctx();if(!a)return;const n=a.currentTime;
  if(k==='engine'){
   const e=this.engineSound(a,'car');
   for(const [o,f] of [[e.o1,120],[e.o2,60]]){o.frequency.setValueAtTime(f,n);o.frequency.linearRampToValueAtTime(f*1.8,n+.65);o.stop(n+1)}
   e.g.gain.setTargetAtTime(.05,n,.04);e.g.gain.setTargetAtTime(0,n+.7,.05)
  }else{
   const s=this.sirenSound(a);s.g.gain.setTargetAtTime(0,n+1,.05);s.o.stop(n+1.3);s.l.stop(n+1.3)
  }
 },
 siren(on){if(on&&Cfg.sfx!==false){if(!this.sirn){const a=this.ctx();if(a)this.sirn=this.sirenSound(a)}}
  else if(this.sirn){try{this.sirn.g.gain.setTargetAtTime(0,this.sirn.a.currentTime,.1);this.sirn.o.stop(this.sirn.a.currentTime+.5);this.sirn.l.stop(this.sirn.a.currentTime+.5)}catch(e){}this.sirn=null}},
 tone(key,f,d,ty,v,sl){const a=this.ctx();if(!a)return;const o=a.createOscillator(),g=a.createGain(),n=a.currentTime;o.type=ty||'square';o.frequency.setValueAtTime(f,n);if(sl)o.frequency.exponentialRampToValueAtTime(sl,n+d);g.gain.setValueAtTime(v||.05,n);g.gain.exponentialRampToValueAtTime(.001,n+d);o.connect(g);g.connect(Sfx.output(a,key));o.start(n);o.stop(n+d+.02)},
 noise(key,d,v,fc){const a=this.ctx();if(!a)return;const n=a.sampleRate*d|0,b=a.createBuffer(1,n,a.sampleRate),x=b.getChannelData(0);for(let i=0;i<n;i++)x[i]=(Math.random()*2-1)*(1-i/n);const s=a.createBufferSource(),g=a.createGain(),f=a.createBiquadFilter();f.type='lowpass';f.frequency.value=fc||1200;g.gain.value=v||.15;s.buffer=b;s.connect(f);f.connect(g);g.connect(Sfx.output(a,key));s.start()},
 horn(o){if(this.hc>Date.now())return;this.hc=Date.now()+260;const t=o&&o.vt!=null?VT[o.vt]:null,cls=t?t.cls:'car',f=cls==='bus'||cls==='truck'?210:cls==='moto'?520:cls==='emerg'?440:360;this.tone('horn',f,.28,'square',.05);this.tone('horn',f*1.26,.28,'square',.04)},
 crash(im){this.noise('crash',.25+Math.min(.3,im/400),Math.min(.3,.08+im/500),600+im*4);this.tone('crash',90,.18,'sawtooth',.05,40)},
 skid(){this.noise('skid',.18,.05,3000)},ding(){this.tone('ding',880,.16,'sine',.04);setTimeout(()=>this.tone('ding',660,.2,'sine',.04),160)}};

/* SPACE or Enter skips the ride cutscene */
addEventListener('keydown',e=>{if(state!=='ride'||!Transport.ride)return;if(e.code==='Space'||e.code==='Enter'){e.preventDefault();e.stopImmediatePropagation();Transport.skipRide()}},true);
