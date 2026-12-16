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
 menu(st){const ds=this.stops.filter(s=>s!==st).sort((a,b)=>Math.hypot(a.x-st.x,a.y-st.y)-Math.hypot(b.x-st.x,b.y-st.y)),nb=this.nextBus(),mins=Math.round(nb*60),ch=ds.slice(0,10).map(s=>{const f=this.fare(st,s);return[s.n+' stop - $'+f+' · '+Math.round(Math.hypot(s.x-st.x,s.y-st.y)/TS*.35)+' min',()=>this.go(st,s,f,false)]});ch.push(['Leave',()=>null]);
  return N('🚌 '+st.n+' bus stop\nServices run 05:00 - 23:30, every 15 minutes. Next bus in '+(mins<1?'under a minute':mins+' min')+'.\nChoose a destination (the fare is paid when you board):',...ch)},
 go(a,b,f,taxi){if(PD.money<f)return N('You do not have enough cash for the $'+f+' fare.',['OK',()=>null]);if(Pl.veh)return N('Leave your vehicle first.',['OK',()=>null]);
  Eco.spend(f,taxi?'Taxi fare':'Bus fare');const dist=Math.hypot(a.x-b.x,a.y-b.y)/TS,wait=taxi?.05:this.nextBus(),dur=wait+dist*.006*(taxi?.7:1.1);this.start(b,dur,taxi);return null},
 start(b,dur,taxi){if(!this.ov){const d=document.createElement('div');d.id='ride';d.style.cssText='position:fixed;inset:0;background:#000;color:#fff;font:bold 18px monospace;display:flex;align-items:center;justify-content:center;opacity:0;transition:opacity .5s;z-index:20;pointer-events:none';document.body.appendChild(d);this.ov=d}
  this.ride={b,dur,taxi,t:0,done:0,prev:state};state='ride';this.ov.textContent=(taxi?'🚕 Taxi to ':'🚌 Bus to ')+b.n+'...';this.ov.style.opacity=1;if(typeof Aud!=='undefined')Aud.ding()},
 tickRide(dt){const r=this.ride;if(!r)return;r.t+=dt;if(!r.done&&r.t>.7){r.done=1;Env.t=Math.min(23.9,Env.t+r.dur);Pl.x=r.b.x;Pl.y=r.b.y+14;Pl.vx=Pl.vy=0;if(typeof Cam!=='undefined')Cam.follow(1)}
  if(r.t>1.6){this.ov.style.opacity=0;state='play';toast('You arrived at '+r.b.n+'.');this.ride=null}},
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
HB.busstop=[8,4];
DR.busstop=function(g,o){const x=Math.round(o.x),y=Math.round(o.y);sh(g,x,y,12);Q(g,'#3a4048',x-9,y-20,2,20);Q(g,'#3a4048',x+7,y-20,2,20);Q(g,'#4f7fbf',x-10,y-24,20,5);Q(g,'#9fd3f0',x-8,y-19,16,10);Q(g,'#e8e8e8',x-6,y-28,12,4);Q(g,'#2a8a52',x-5,y-27,10,2);Q(g,'#6a4426',x-7,y-8,14,2)};
AC.busstop=function(o){const st=Transport.near(o.x,o.y);return{n:'Bus Stop'+(st?' · '+st.n:''),a:[E_('Timetable / Take the bus',()=>{Dlg.d=null;Dlg.title='Bus stop';Dlg.go(Transport.menu(st));show('dlg')})]}};
/* ===== VEHICLE AUDIO (WebAudio synthesis, honours the Sound effects setting) ===== */
const Aud={eo:null,sirn:null,hc:0,ctx(){if(Cfg.sfx===false)return null;try{if(!Cmb.ac){const A=window.AudioContext||window.webkitAudioContext;if(!A)return null;Cmb.ac=new A()}const a=Cmb.ac;if(a.state==='suspended')a.resume();return a}catch(e){return null}},
 engineOn(o){const a=this.ctx();if(!a)return;this.engineOff();this.eo=this.engineSound(a,Veh.t(o).cls)},
 engineSound(a,cls){const g=a.createGain(),f=a.createBiquadFilter(),o1=a.createOscillator(),o2=a.createOscillator();f.type='lowpass';f.frequency.value=700;g.gain.value=0;
  o1.type=cls==='moto'?'sawtooth':cls==='bus'||cls==='truck'||cls==='constr'||cls==='tractor'?'square':'sawtooth';o2.type='triangle';o1.connect(f);o2.connect(f);f.connect(g);g.connect(Sfx.output(a,'engine'));o1.start();o2.start();
  const base=cls==='moto'?90:cls==='bus'||cls==='truck'?42:cls==='tractor'||cls==='constr'?34:cls==='van'?52:60,mul=cls==='moto'?2.2:cls==='tractor'?1.2:1.7;return {a,g,f,o1,o2,base,mul,cls}},
 engineOff(){const e=this.eo;if(!e)return;try{e.g.gain.setTargetAtTime(0,e.a.currentTime,.05);e.o1.stop(e.a.currentTime+.3);e.o2.stop(e.a.currentTime+.3)}catch(x){}this.eo=null},
 update(dt){let e=this.eo;if(e&&(!Pl.veh||Cfg.sfx===false)){this.engineOff();e=null}if(!e&&Pl.veh&&Cfg.sfx!==false){this.engineOn(Pl.veh);e=this.eo}if(e&&Pl.veh){const o=Pl.veh,t=Veh.t(o),r=Math.min(1,Math.abs(o.spd)/t.top),th=(K.KeyW||K.ArrowUp||K.KeyS||K.ArrowDown)?1:0,gear=Math.min(5,Math.floor(r*5.2)),gr=r*5.2-gear,rpm=.25+(o.fuel<=0||o.hp<=0?0:gr*.75+th*.1);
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
