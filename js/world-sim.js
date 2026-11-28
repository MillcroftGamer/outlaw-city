'use strict';
/* ===== EVENTS & WORLD SIMULATION: extends Ev (events), Traf (traffic), NPC (routines), Eco (economy), Env (weather), Fac (factions) ===== */
const SERIOUS=['accident','fire','outage','invest','fdisp','race'];
const EV_ICON={market:'🛒',works:'🚧',broke:'🚗',busk:'🎵',deliv:'📦',fall:'🌳',accident:'💥',fire:'🔥',outage:'💡',gather:'🎉',argue:'💢',jam:'🚦',invest:'🚔',trkbrk:'🚚',lost:'🔑',race:'🏁',fdisp:'⚔',clean:'♻',request:'🙋'};
const EV_RAR={market:'common',works:'common',broke:'common',busk:'common',deliv:'common',fall:'uncommon',accident:'uncommon',fire:'uncommon',outage:'uncommon',gather:'uncommon',argue:'common',jam:'common',invest:'uncommon',trkbrk:'uncommon',lost:'rare',race:'rare',fdisp:'uncommon',clean:'uncommon',request:'common'};
const EV_JOIN=['race','gather','clean','request','fdisp','argue','accident','fire','trkbrk','lost','broke','deliv','busk','fall'];
const Sim={clock:0,t4:0,log:[],last:{},lastTs:-99,blocks:[],dk:[],jz:[],race:null,req:null,hid:false,vr:null,stormed:false,hh:-1,
 reset(){this.clock=0;this.t4=0;this.log=[];this.last={};this.lastTs=-99;this.blocks=[];this.dk=[];this.jz=[];this.race=null;this.req=null;this.hid=false;this.stormed=false;this.hh=-1;this.hudShow('')},
 dist(o,x,y){return Math.hypot(o.x-x,o.y-y)},
 dark(x,y){for(const d of this.dk)if(Math.hypot(d.x-x,d.y-y)<d.r)return true;return false},
 trafMul(c){if(c.emg)return 1;let m=1;if(Env.fog>.4)m*=.8;if(Env.tgt==='storm'&&Env.rain>.6)m*=.85;for(const z of this.jz)if(Math.hypot(c.x-z.x,c.y-z.y)<z.r)m*=.35;return m},
 level(){const h=Env.t;const b=(h>=7.5&&h<9.5)||(h>=16.5&&h<18.5)?'Heavy (rush hour)':h>=23||h<5?'Very light':h>=10&&h<16?'Moderate':'Light';return this.jz.length?'Congested nearby':b},
 /* ----- notifications: throttled, logged ----- */
 note(e,txt,hi){this.log.unshift({d:Ev.day,h:Env.t,t:txt,x:e&&e.x,y:e&&e.y});if(this.log.length>30)this.log.pop();if(e)e.seen=true;
  if(this.clock-this.lastTs<(hi?4:11))return;this.lastTs=this.clock;toast(txt)},
 announce(e){const d=Math.hypot(e.x-Pl.x,e.y-Pl.y);if(d>900){this.log.unshift({d:Ev.day,h:Env.t,t:e.label+' (far away)',x:e.x,y:e.y});return}
  this.note(e,(EV_ICON[e.t]||'•')+' '+e.label+' to the '+Ev.dir(e.x,e.y)+' (~'+Math.round(d/TS)+' tiles)',SERIOUS.includes(e.t))},
 hudShow(t){const h=document.getElementById('simhud');if(!h)return;if(t!==this._ht){this._ht=t;h.textContent=t;h.style.display=t?'block':'none'}},
 /* ----- emergency services ----- */
 dispatch(e,vt){if(Traf.l.filter(c=>c.emg).length>=5)return;e.cars=e.cars||[];
  for(let k=0;k<50;k++){const a=NPC.rn()*6.283,r=300+NPC.rn()*180,x=e.x+Math.cos(a)*r,y=e.y+Math.sin(a)*r,tx=x/TS|0,ty=y/TS|0;if(!Traf.road(tx,ty))continue;const X=tx*TS+8,Y=ty*TS+8;
   if(World.hit(X-8,Y-8,16,8)||Traf.l.some(q=>Math.hypot(q.x-X,q.y-Y)<30))continue;const ds=[];for(let d=0;d<4;d++)if(Traf.road(tx+DX[d],ty+DY[d]))ds.push(d);if(!ds.length)continue;
   const t=VT[vt],car={k:'tcar',x:X,y:Y,v:vt,vt,len:t.len,dir:ds[NPC.rn()*ds.length|0],spd:0,tg:t.top*.9,key:Y,lt:-1,bl:0,emg:{x:e.x,y:e.y+10},sir:true,siren:true,d:null,ev:e,born:this.clock};Traf.l.push(car);e.cars.push(car);return car}},
 arrive(e,c){c.park=true;c.spd=0;e.resp=e.resp||{};if(e.resp[c.vt])return;e.resp[c.vt]=this.clock;
  const k=c.vt===16?'paramed':c.vt===17?'fireman':'officer',s=(i)=>({k,x:c.x+DX[(c.dir+1)%4]*(14+i*9),y:c.y+DY[(c.dir+1)%4]*(14+i*9)+4,ev:e});
  for(let i=0;i<(c.vt===15?2:2);i++){const o=Dyn.add(s(i));e.objs.push(o)}
  if(e.t==='accident'||e.t==='fire')this.note(e,(c.vt===16?'🚑 An ambulance':c.vt===17?'🚒 The fire brigade':'🚓 Police')+' has arrived at the scene.')},
 finish(e,txt){if(e.fin)return;e.fin=1;this.note(e,txt);Ev.end(e)},
 onEnd(e){if(e.ended)return;e.ended=1;
  for(const c of e.cars||[]){c.park=false;c.emg=null;c.cop=false;c.exp=this.clock+50;c.tg=Math.min(c.tg,95)}
  if(e.blk)this.blocks=this.blocks.filter(b=>!e.blk.includes(b));
  if(e.jz)this.jz=this.jz.filter(z=>z!==e.jz);
  if(e.dk){this.dk=this.dk.filter(d=>d!==e.dk);for(const b of e.bl||[])b.pwr=0;this.note(e,'💡 Power has been restored.')}
  for(const d of e.npcs||[])if(d.mode==='inv'||d.mode==='watch'){d.mode='norm';d.goal=null;d.wt=1;d.em=null}
  if(e.t==='trkbrk'&&!e.helped&&e.shop&&e.shop.stk){for(const id in e.shop.stk)e.shop.stk[id]=Math.max(0,e.shop.stk[id]-1);this.log.unshift({d:Ev.day,h:Env.t,t:'A delayed delivery left '+bName(e.shop)+' short on stock.'})}
  if(e.t==='fdisp'&&!e.fin)this.fdResolve(e)},
 /* ----- faction disputes ----- */
 fdResolve(e,win){if(e.fres)return;e.fres=1;const[a,b]=e.pair,s=Fac.siteAt(e.x,e.y),o=Fac.inf[s]||{};if(!win)win=(o[a]||10)+NPC.rn()*20>(o[b]||10)+NPC.rn()*20?a:b;const lose=win===a?b:a;
  Fac.addInf(s,10,win);if(Fac.inf[s])Fac.inf[s][lose]=Math.max(0,(Fac.inf[s][lose]||0)-8);Fac.relAdd(a,b,-4);const fa=FD.find(f=>f.id===win);
  Eco.news.unshift({d:Ev.day,t:fa.sym+' '+fa.n+' won a street dispute in '+World.sites[s].n+' and gained influence.'});if(Eco.news.length>25)Eco.news.pop()},
 /* ----- main update ----- */
 update(dt){if(state!=='play')return;this.clock+=dt;this.t4+=dt;
  if(this.race||this.req)this.raceReq(dt);
  if(this.t4<.25)return;const q=this.t4;this.t4=0;
  for(const e of Ev.ev.slice()){const age=this.clock-(e.born||0);
   if(e.hid&&!e.seen&&Math.hypot(e.x-Pl.x,e.y-Pl.y)<380)e.seen=true;
   if(e.disp)for(let i=e.disp.length-1;i>=0;i--)if(age>=e.disp[i][1]){this.dispatch(e,e.disp[i][0]);e.disp.splice(i,1)}
   for(const c of e.cars||[]){if(!c.emg||c.park)continue;if(Math.hypot(c.x-e.x,c.y-e.y)<52||this.clock-c.born>100){if(this.clock-c.born>100&&Math.hypot(c.x-e.x,c.y-e.y)>150){const i=Traf.l.indexOf(c);if(i>=0)Traf.l.splice(i,1);c.dead=1;(e.resp=e.resp||{})[c.vt]=this.clock}else this.arrive(e,c)}}
   if(e.t==='accident'&&e.resp&&e.resp[16]&&this.clock-e.resp[16]>38)this.finish(e,'💥 The accident has been cleared.');
   const f=e.t==='fire'&&e.objs.find(o=>o.k==='sfire');
   if(f){if(f.hp>0){if(e.resp&&e.resp[17])f.hp-=q*7;if(!Pl.in&&Math.hypot(Pl.x-f.x,Pl.y-f.y)<17){f.bt=(f.bt||0)-q;if(f.bt<=0){f.bt=.8;damage(3)}}if(f.hp<=0){f.out=1;f.hp=0;this.finish(e,'🔥 The fire has been put out.')}}}
   if(e.t==='invest'&&PD.heat>0&&!Pl.in&&Math.hypot(Pl.x-e.x,Pl.y-e.y)<110&&this.clock>(e.al||0)){e.al=this.clock+25;const ps=NPC.all.filter(p=>p.type==='police'&&p.mode!=='down').sort((a,b)=>Math.hypot(a.x-e.x,a.y-e.y)-Math.hypot(b.x-e.x,b.y-e.y))[0];if(ps){ps.mode='chase';ps.host=0;ps.warn=0;ps.ft=30;ps.goal=null;ps.path=null;ps.em='❗';ps.emt=1.5;toast('Officers at the scene spot you!')}}
   if(e.bys&&!e.bd&&age>1){e.bd=1;let n=0;for(const d of NPC.act){if(n>=6)break;if(d.mode==='norm'&&d.type!=='police'&&Math.hypot(d.x-e.x,d.y-e.y)<340&&NPC.rn()<.5){NPC.toward(d,e.x+(NPC.rn()*50-25),e.y+22,e.bys,22,30);n++}}}}
  for(let i=Traf.l.length-1;i>=0;i--){const c=Traf.l[i];if(c.exp&&this.clock>c.exp)Traf.l.splice(i,1)}
  if(Env.tgt==='storm'&&!this.stormed){this.stormed=true;Eco.ev.push({t:'short',ids:['wood','plank','rope','cbottle','water','medkit','bandage'],m:1.2,until:Ev.day+1});Eco.news.unshift({d:Ev.day,t:'A storm is hitting the city: demand for supplies is up.'});if(Eco.news.length>25)Eco.news.pop();this.log.unshift({d:Ev.day,h:Env.t,t:'⛈ A storm has rolled in: slower traffic, fewer people outside.'});toast('⛈ A storm is coming in. Traffic is slower and fewer people are outside.')}
  else if(Env.tgt!=='storm')this.stormed=false;
  if(Env.rain>.55&&Math.random()<.002*q&&!Pl.in&&Ev.ev.length<5&&!Ev.ev.some(e=>e.t==='fall'))Ev.mk_fall()},
 raceReq(dt){const R=this.race,Q=this.req;let tx='';
  if(R){R.t-=dt;const cp=R.cps[R.i];if(Pl.veh&&cp&&Math.hypot(Pl.x-cp.x,Pl.y-cp.y)<26){R.i++;if(R.m[R.i-1]){Dyn.remove(R.m[R.i-1])}if(R.i>=R.cps.length){this.raceEnd(true)}else toast('Checkpoint '+R.i+'/'+R.cps.length)}
   if(R&&this.race===R){if(R.t<=0)this.raceEnd(false);else tx='🏁 Street race · checkpoint '+(R.i+1)+'/'+R.cps.length+' · '+Math.ceil(R.t)+'s'+(Pl.veh?'':' · get in a vehicle')}}
  if(Q){Q.t-=dt;if(Q.t<=0){toast('The parcel is late. The sender will find someone else.');if(Q.m)Dyn.remove(Q.m);this.req=null}else tx=(tx?tx+' | ':'')+'📦 Parcel to '+bName(Q.b)+' · '+Math.ceil(Q.t)+'s'}
  this.hudShow(tx)},
 raceEnd(win){const R=this.race;this.race=null;for(const m of R.m)if(m)Dyn.remove(m);
  if(win){Eco.q(R.prize,'Street race prize');PD.rep=Math.min(100,PD.rep+2);if(Fac.on&&Fac.F.kings)Fac.add('kings',3,'Won a street race',true);toast('🏁 You won the street race! +$'+R.prize)}else toast('🏁 Too slow. Better luck next time.');
  if(R.e&&Ev.ev.includes(R.e))Ev.end(R.e)},
 /* ----- hourly world changes: restocks, closures, popularity, openings ----- */
 hour(h){if(h===this.hh)return;this.hh=h;const sh=World.blds.filter(b=>b.biz&&BIZ[b.biz]&&!b.own&&!b.leg),rn=NPC.rn,near=b=>Math.hypot(b.dx-Pl.x,b.dy-Pl.y)<520;if(!sh.length)return;
  for(let i=0;i<3;i++){const b=sh[rn()*sh.length|0];b.pop=Math.max(.8,Math.min(1.25,(b.pop||1)+(rn()-.5)*.08))}
  if(h>=6&&h<=10&&rn()<.7){const b=sh[rn()*sh.length|0];Eco.resupply(b,4+(rn()*6|0));if(near(b))this.note({x:b.dx,y:b.dy},'📦 '+bName(b)+' has received new stock.');else this.log.unshift({d:Ev.day,h,t:bName(b)+' received new stock.'})}
  if(rn()<.05&&sh.filter(b=>b.closed>Ev.day).length<3){const b=sh[rn()*sh.length|0];if(!(b.closed>Ev.day)){b.closed=Ev.day+1;const why=['a staff shortage','a water leak','an inspection','a family emergency'][rn()*4|0];this.log.unshift({d:Ev.day,h,t:bName(b)+' is closed for the day ('+why+').'});if(near(b))toast('🔒 '+bName(b)+' is closed today ('+why+').')}}
  if(rn()<.035){const b=sh[rn()*sh.length|0];Eco.ev.push({t:'new',b,m:.85,until:Ev.day+3});this.log.unshift({d:Ev.day,h,t:bName(b)+' is running opening-week discounts.'});if(near(b))toast('🏷 '+bName(b)+' has a special offer.')}},
 /* ----- events menu ----- */
 ui(el,row,btn){const names={};
  el('h3',null,'📡 Events & world');
  row('Conditions','Weather: '+(Env.tgt==='clear'?(Env.t>=7&&Env.t<19?'sunny':'clear'):Env.tgt)+' · Traffic: '+this.level()+' · Day '+(Ev.day+1));
  const act=Ev.ev.filter(e=>!e.hid||e.seen);
  el('h3',null,'Active events nearby ('+act.length+')');
  if(!act.length)el('p','sm','Nothing special is going on nearby right now. Explore, and check back later.');
  for(const e of act.sort((a,b)=>Math.hypot(a.x-Pl.x,a.y-Pl.y)-Math.hypot(b.x-Pl.x,b.y-Pl.y)))row((EV_ICON[e.t]||'•')+' <b>'+e.label+'</b><br><small>'+EV_RAR[e.t]+(EV_JOIN.includes(e.t)?' · you can get involved':'')+(e.hid?' · you spotted this':'')+'</small>',Math.round(Math.hypot(e.x-Pl.x,e.y-Pl.y)/TS)+' tiles '+Ev.dir(e.x,e.y)+' · ends in ~'+Math.max(1,Math.round(e.life/60))+' min');
  const cl=World.blds.filter(b=>b.closed>Ev.day&&b.biz&&Math.hypot(b.dx-Pl.x,b.dy-Pl.y)<900);
  if(cl.length||this.dk.length){el('h3',null,'Closures');for(const b of cl)row('🔒 '+bName(b),Math.round(Math.hypot(b.dx-Pl.x,b.dy-Pl.y)/TS)+' tiles '+Ev.dir(b.dx,b.dy));for(const d of this.dk)row('💡 Power outage',Math.round(Math.hypot(d.x-Pl.x,d.y-Pl.y)/TS)+' tiles '+Ev.dir(d.x,d.y))}
  el('h3',null,'Recent news');for(const n of this.log.slice(0,8))row(n.t,'Day '+(n.d+1)+' '+(n.h<10?'0':'')+(n.h|0)+':00');if(!this.log.length)el('p','sm','Nothing reported yet.')}
};
/* ===== hooks into existing systems ===== */
{const rs=Ev.reset;Ev.reset=function(){rs.call(this);Sim.reset()};
 const st=Ev.start;Ev.start=function(t,label,x,y,life,objs){const e={t,label,x,y,life,objs,born:Sim.clock,hid:Sim.hid,vr:Sim.vr};objs.forEach(o=>o.ev=e);this.ev.push(e);Sim.last[t]=Sim.clock;if(!e.hid)Sim.announce(e);return e};
 const en=Ev.end;Ev.end=function(e){if(!e)return;Sim.onEnd(e);en.call(this,e)};
 const sp=Ev.spot;Ev.spot=function(p,a,b){if(Sim.hid){a=620;b=950}return sp.call(this,p,a,b)};
 Ev.spawn=function(){Sim.pick()};
 const ob=Traf.blocked;Traf.blocked=function(c){const b=ob.call(this,c);if(b||c.emg||!Sim.blocks.length)return b;const ln=(c.len||12)+3,ax=c.x+DX[c.dir]*ln,ay=c.y+DY[c.dir]*ln;for(const r of Sim.blocks)if(ax>r.x&&ax<r.x+r.w&&ay>r.y&&ay<r.y+r.h)return 6;return 0};
 const ts=Traf.step;Traf.step=function(c,dt){if(c.park){c.spd=0;return}return ts.call(this,c,dt)};
 const oa=NPC.openAt;NPC.openAt=function(b,h){if(b&&b.pwr)return false;return oa.call(this,b,h)};
 const os=NPC.sched;NPC.sched=function(d,h){const a=os.call(this,d,h);if(Env.rain>.55&&d.type!=='police'&&d.type!=='medic'&&d.type!=='guard'&&d.type!=='crim'&&d.type!=='driver'&&d.type!=='deliv'){if(a==='leisure'||a==='yard')return d.roam?'off':(d.id%2?'home':'errand');if(a==='errand'&&d.id%3===0)return'home'}return a};
 const ed=Env.draw;Env.draw=function(t){if(Sim.dk.length&&Render.list){const rl=Render.list;Render.list=rl.filter(o=>!((o.k==='lamp'||o.k==='tlight')&&Sim.dark(o.x,o.y)||o.k==='b'&&Sim.dark(o.x*TS,o.y*TS)));try{return ed.call(this,t)}finally{Render.list=rl}}return ed.call(this,t)};
 const eh=Eco.hourTick;Eco.hourTick=function(h){eh.call(this,h);Sim.hour(h)};
 const em=Eco.evMul;Eco.evMul=function(b,id){return em.call(this,b,id)*(b&&b.pop?1+(b.pop-1)*.25:1)};
 const dt=Ev.dots,bd=Ev.bigDots,col=e=>SERIOUS.includes(e.t)?'#ff5a4a':EV_JOIN.includes(e.t)?'#5be07a':'#ffd23f';
 Ev.dots=function(c,sx,sy){for(const e of this.ev){if(e.hid&&!e.seen)continue;const px=(e.x/TS-sx)*2,py=(e.y/TS-sy)*2;if(px<2||py<2||px>158||py>158)continue;c.fillStyle=col(e);c.fillRect(px-2,py-2,4,4);c.fillStyle='#000';c.fillRect(px-1,py-1,2,2)}
  const R=Sim.race;if(R&&R.cps[R.i]){const px=(R.cps[R.i].x/TS-sx)*2,py=(R.cps[R.i].y/TS-sy)*2;if(px>2&&py>2&&px<158&&py<158){c.fillStyle='#fff';c.fillRect(px-3,py-3,6,6)}}};
 Ev.bigDots=function(c){for(const e of this.ev){if(e.hid&&!e.seen)continue;c.fillStyle='#000';c.fillRect(e.x/TS-4,e.y/TS-4,8,8);c.fillStyle=col(e);c.fillRect(e.x/TS-3,e.y/TS-3,6,6)}
  const R=Sim.race;if(R&&R.cps[R.i]){c.fillStyle='#fff';c.fillRect(R.cps[R.i].x/TS-4,R.cps[R.i].y/TS-4,8,8)}}}
/* ===== event table: rarity, conditions, cooldowns, caps ===== */
Object.assign(Sim,{
 CD:{market:300,works:240,broke:200,busk:200,deliv:240,fall:300,accident:420,fire:520,outage:700,gather:480,argue:120,jam:360,invest:420,trkbrk:420,lost:900,race:1200,fdisp:600,clean:600,request:150},
 pick(){const h=Env.t,rg=World.sites[World.region[Math.min(H-1,Pl.y/TS|0)*W+Math.min(W-1,Pl.x/TS|0)]].t,urb=rg===0||rg===1||rg===4||rg===5,rain=Env.rain,storm=Env.tgt==='storm',has=t=>Ev.ev.some(e=>e.t===t);
  if(Ev.ev.length>=5||Pl.in)return;if(Ev.ev.filter(e=>SERIOUS.includes(e.t)).length>=2)return;
  const rush=(h>=7.5&&h<9.5)||(h>=16.5&&h<18.5),T=[['market',5,h>=9&&h<15&&rain<.3&&urb],['works',4,h>=8&&h<17],['broke',4,1],['busk',4,h>=10&&h<22&&rain<.4&&urb],['deliv',4,h>=8&&h<18],['fall',rain>.5?5:0,1],
   ['argue',4,h>=7&&h<23&&!storm],['jam',rush?5:2,urb&&Traf.l.length>2],['accident',2.2+(rain>.5?2:0),Traf.l.length>1],['fire',1.6,1],['outage',(storm?4:1.1),1],['gather',2,h>=11&&h<22&&rain<.4&&urb],
   ['invest',1.8,rg!==2],['trkbrk',1.6,h>=7&&h<18],['lost',.8,1],['race',.7,(h>=20||h<4)&&urb&&rain<.5],['fdisp',1.5,Fac.on&&Fac.inf&&Fac.inf.length],['clean',1.5,h>=8&&h<17&&rain<.3],['request',3.5,h>=7&&h<22&&rain<.6]];
  const L=T.filter(([t,w,ok])=>w>0&&ok&&!(Sim.last[t]!=null&&Sim.clock-Sim.last[t]<(Sim.CD[t]||200))&&!(['market','race','outage','jam','fdisp','gather'].includes(t)&&has(t)));
  if(!L.length)return;let tot=0;for(const x of L)tot+=x[1];let r=NPC.rn()*tot,t=L[0][0];for(const x of L){r-=x[1];if(r<=0){t=x[0];break}}
  this.hid=['invest','fdisp','argue','trkbrk','works','lost'].includes(t)&&NPC.rn()<.3;this.vr=null;const n=Ev.ev.length;
  if(Ev['mk_'+t])Ev['mk_'+t]();this.hid=false;if(Ev.ev.length>n)this.last[t]=this.clock}});
/* ===== new events ===== */
Object.assign(Ev,{
 mk_accident(){const p=this.spot(t=>t===T.ROAD);if(!p)return;const x=p[0],y=p[1],v1=NPC.rn()*6|0,v2=NPC.rn()*6|0,sev=NPC.rn()<.35;
  const o=[Dyn.add({k:'wreck',v:v1,x:x-10,y,sm:1},{x:x-22,y:y-8,w:24,h:8}),Dyn.add({k:'wreck',v:v2,x:x+14,y:y+10},{x:x+2,y:y+2,w:24,h:8}),Dyn.add({k:'injured',x:x+2,y:y+24})];
  const e=this.start('accident',sev?'A serious traffic accident has been reported':'A minor traffic accident has been reported',x,y,300,o);e.blk=[{x:x-34,y:y-18,w:68,h:46}];Sim.blocks.push(e.blk[0]);e.cars=[];e.bys='😮';e.disp=[[15,sev?5:9],[16,sev?9:14]];
  if(sev&&NPC.rn()<.4){e.disp.push([17,16]);}},
 mk_fire(){const car=NPC.rn()<.4,p=car?this.spot(t=>t===T.ROAD):this.spot(t=>t===T.WALK||t===T.CONC||t===T.GRASS||t===T.DIRT);if(!p)return;const x=p[0],y=p[1];
  const o=[Dyn.add({k:'sfire',x,y,hp:car?90:60},{x:x-6,y:y-6,w:12,h:6})];if(car)o.push(Dyn.add({k:'wreck',v:NPC.rn()*6|0,x:x+16,y:y+8},{x:x+4,y:y+2,w:24,h:8}));
  const e=this.start('fire',car?'A car is on fire':'A small fire has broken out',x,y,260,o);e.cars=[];e.bys='😱';e.disp=[[17,7],[16,18]];if(car){e.blk=[{x:x-22,y:y-14,w:60,h:36}];Sim.blocks.push(e.blk[0])}},
 mk_outage(){const p=this.spot(t=>t===T.WALK||t===T.CONC);if(!p)return;const r=230+NPC.rn()*130,o=[Dyn.add({k:'pbox',x:p[0],y:p[1]})];
  const e=this.start('outage','A power outage has hit the area',p[0],p[1],220+NPC.rn()*180,o);e.dk={x:p[0],y:p[1],r};Sim.dk.push(e.dk);e.bl=[];for(const b of World.blds)if(Math.hypot(b.dx-p[0],b.dy-p[1])<r&&b.biz){b.pwr=e;e.bl.push(b)}},
 mk_gather(){const p=this.spot(t=>t===T.WALK||t===T.CONC);if(!p)return;const V=['concert','festival','fair'][NPC.rn()*3|0],lb={concert:'A street concert is starting',festival:'A local festival has started',fair:'A community fair is under way'};
  const o=[Dyn.add({k:'stage',x:p[0],y:p[1],c:['#c0392b','#2c6fb5','#8a4ab5'][NPC.rn()*3|0],vr:V},{x:p[0]-14,y:p[1]-8,w:28,h:8})];Sim.vr=V;const e=this.start('gather',lb[V],p[0],p[1],240+NPC.rn()*120,o);e.vr=V;
  let n=0;for(const d of NPC.act)if(n<10&&d.mode==='norm'&&d.type!=='police'&&Math.hypot(d.x-p[0],d.y-p[1])<420){NPC.toward(d,p[0]+(NPC.rn()*60-30),p[1]+16+NPC.rn()*18,'🎉',60,12);n++}
  if(!Eco.ev.some(q=>q.t==='short'&&q.fest)){Eco.ev.push({t:'short',ids:['snack','juice','soda','chips','water'],m:1.2,until:Ev.day+1,fest:1})}},
 mk_argue(){const c=NPC.act.filter(d=>d.mode==='norm'&&(d.type==='civ'||d.type==='work'||d.type==='shop')&&Math.hypot(d.x-Pl.x,d.y-Pl.y)>90&&Math.hypot(d.x-Pl.x,d.y-Pl.y)<420);if(c.length<2)return;const a=c[NPC.rn()*c.length|0],b=c.find(d=>d!==a&&Math.hypot(d.x-a.x,d.y-a.y)<160);if(!b)return;
  const x=(a.x+b.x)/2,y=(a.y+b.y)/2,o=[Dyn.add({k:'argmark',x,y})];NPC.toward(a,x-9,y,'💢',70,4);NPC.toward(b,x+9,y,'💢',70,4);
  const e=this.start('argue',['Two people are arguing loudly','A heated argument has broken out','Raised voices can be heard'][NPC.rn()*3|0],x,y,70+NPC.rn()*50,o);e.npcs=[a,b];e.bys='👀'},
 mk_jam(){const p=this.spot(t=>t===T.ROAD);if(!p)return;const z={x:p[0],y:p[1],r:170},e=this.start('jam','Heavy traffic is building',p[0],p[1],170+NPC.rn()*90,[]);e.jz=z;Sim.jz.push(z)},
 mk_invest(){const car=NPC.rn()<.5,p=this.spot(t=>car?t===T.ROAD:(t===T.WALK||t===T.CONC));if(!p)return;const x=p[0],y=p[1];
  const o=[Dyn.add({k:'tape',x:x-18,y},{x:x-30,y:y-4,w:24,h:4}),Dyn.add({k:'tape',x:x+18,y},{x:x+6,y:y-4,w:24,h:4}),Dyn.add({k:'officer',x:x,y:y+10})];
  const e=this.start('invest',car?'Police have set up a roadblock':'Police are investigating an incident',x,y,240,o);e.cars=[];e.disp=[[15,4]];if(car){e.blk=[{x:x-34,y:y-14,w:68,h:30}];Sim.blocks.push(e.blk[0])}},
 mk_trkbrk(){const p=this.spot(t=>t===T.ROAD);if(!p)return;const sh=World.blds.filter(b=>b.biz&&BIZ[b.biz]&&Math.hypot(b.dx-p[0],b.dy-p[1])<900).sort((a,b)=>Math.hypot(a.dx-p[0],a.dy-p[1])-Math.hypot(b.dx-p[0],b.dy-p[1]))[0];
  const o=[Dyn.add({k:'trk',x:p[0],y:p[1],box:3},{x:p[0]-14,y:p[1]-8,w:28,h:8})];const e=this.start('trkbrk','A delivery truck has broken down',p[0],p[1],380,o);e.shop=sh;e.blk=[{x:p[0]-30,y:p[1]-14,w:60,h:28}];Sim.blocks.push(e.blk[0])},
 mk_lost(){const p=this.spot(t=>t===T.ROAD||t===T.WALK||t===T.CONC);if(!p)return;const o=[Dyn.add({k:'lostcar',v:NPC.rn()*6|0,x:p[0],y:p[1]},{x:p[0]-12,y:p[1]-8,w:24,h:8})];this.start('lost','An abandoned vehicle has been spotted',p[0],p[1],500,o)},
 mk_race(){const p=this.spot(t=>t===T.ROAD);if(!p)return;const x=p[0],y=p[1],cps=[];
  for(let i=0;i<3;i++){const a0=NPC.rn()*6.283+i*2.1;let f=null;for(let r=230;r<=330&&!f;r+=25)for(let k=0;k<8&&!f;k++){const a=a0+k*.35,tx=(x+Math.cos(a)*r)/TS|0,ty=(y+Math.sin(a)*r)/TS|0;if(Traf.road(tx,ty))f={x:tx*TS+8,y:ty*TS+8}}if(!f)return;cps.push(f)}
  cps.push({x,y});const o=[Dyn.add({k:'rgate',x,y},{x:x-16,y:y-4,w:32,h:4}),Dyn.add({k:'racer',x:x-26,y:y+14,col:'#e8c14a'},{x:x-38,y:y+8,w:24,h:8}),Dyn.add({k:'racer',x:x+26,y:y+14,col:'#c0392b'},{x:x+14,y:y+8,w:24,h:8})];
  const e=this.start('race','An illegal street race is about to start',x,y,420,o);e.cps=cps},
 mk_fdisp(){const pr=Fac.pickPair(-100,15);if(!pr)return;const p=this.spot(t=>t===T.WALK||t===T.CONC);if(!p)return;const A=FD.find(f=>f.id===pr[0]),B=FD.find(f=>f.id===pr[1]);if(!A||!B)return;const x=p[0],y=p[1];
  const o=[Dyn.add({k:'fdmk',x,y,a:A,b:B})];for(let i=0;i<3;i++){o.push(Dyn.add({k:'thug',x:x-26-i*8,y:y+i*7-6,c:A.col,s:A.sym}));o.push(Dyn.add({k:'thug',x:x+26+i*8,y:y+i*7-6,c:B.col,s:B.sym,r:1}))}
  const e=this.start('fdisp',A.n+' and '+B.n+' are squaring up',x,y,150+NPC.rn()*60,o);e.pair=pr;e.bys='😨'},
 mk_clean(){const p=this.spot(t=>t===T.WALK||t===T.CONC||t===T.GRASS);if(!p)return;const o=[];for(let i=0;i<5;i++){const x=p[0]+NPC.rn()*120-60,y=p[1]+NPC.rn()*60-30;if(World.hit(x-4,y-4,8,6))continue;o.push(Dyn.add({k:'litter',x,y,c:['#6aa8d8','#c9b79a','#9aa7b8'][i%3]}))}if(o.length<3){o.forEach(q=>Dyn.remove(q));return}
  const e=this.start('clean','A community clean-up needs volunteers',p[0],p[1],320,o);e.left=o.length},
 mk_request(){const p=this.spot(t=>t===T.WALK||t===T.CONC);if(!p)return;const V=['water','food','bandage','parcel'][NPC.rn()*4|0];const o=[Dyn.add({k:'req',x:p[0],y:p[1],vr:V})];
  this.vr=V;this.start('request',{water:'Someone nearby is desperate for water',food:'Someone nearby is hungry and asking for food',bandage:'Someone nearby needs a bandage',parcel:'Someone needs a parcel delivered in a hurry'}[V],p[0],p[1],170,o)}});
/* ===== drawing ===== */
{const FIG=(g,x,y,body,hat,leg)=>{Q(g,'rgba(0,0,0,.25)',x-5,y-1,10,2);Q(g,leg||'#2b3a67',x-3,y-5,2,5);Q(g,leg||'#2b3a67',x+1,y-5,2,5);Q(g,body,x-4,y-11,8,6);Q(g,'#f0c08a',x-3,y-16,6,5);Q(g,'#3a2616',x-3,y-16,6,2);if(hat)Q(g,hat,x-4,y-18,8,3)},
 R=o=>[Math.round(o.x),Math.round(o.y)],smoke=(g,x,y,t,n)=>{for(let i=0;i<n;i++){const k=(t*.8+i/n)%1;g.globalAlpha=.4*(1-k);Q(g,'#555',x+Math.sin(t*2+i*2)*4-3,y-12-k*22,5+k*4,5+k*4)}g.globalAlpha=1};
 Object.assign(DR,{
  officer:(g,o)=>{const[x,y]=R(o);FIG(g,x,y,'#26407a','#1b2b55')},paramed:(g,o)=>{const[x,y]=R(o);FIG(g,x,y,'#f4f4f4','#d22');Q(g,'#d22',x-1,y-10,2,4);Q(g,'#d22',x-2,y-9,4,2)},fireman:(g,o)=>{const[x,y]=R(o);FIG(g,x,y,'#c0281e','#e8c14a','#3a3a3a')},
  thug:(g,o)=>{const[x,y]=R(o);FIG(g,x,y,o.c,'#222');g.fillStyle='#fff';g.font='7px sans-serif';g.textAlign='center';g.fillText(o.s,x,y-20);g.textAlign='left'},
  req:(g,o,t)=>{const[x,y]=R(o),b=Math.sin(t*5)>.3?1:0;FIG(g,x,y-b,'#4a90d9','#fff');g.fillStyle='#ffd23f';g.font='bold 9px sans-serif';g.textAlign='center';g.fillText('!',x,y-22-b);g.textAlign='left'},
  injured:(g,o)=>{const[x,y]=R(o);Q(g,'rgba(0,0,0,.25)',x-7,y-1,14,2);Q(g,'#a33',x-6,y-5,11,4);Q(g,'#2b3a67',x-9,y-4,4,3);Q(g,'#f0c08a',x+5,y-6,4,4);Q(g,'#fff',x-1,y-7,2,2)},
  wreck:(g,o,t)=>{DR.bdcar(g,o,t);const[x,y]=R(o);smoke(g,x,y,t,3)},
  trk:(g,o,t)=>{const[x,y]=R(o);Veh.spr(g,x,y,1,0,VT[13],'#e8e8e8',.3,t,o);for(let i=0;i<o.box;i++)Q(g,'#c9a15a',x+16,y-6-i*5,7,5);smoke(g,x-8,y,t,3)},
  lostcar:(g,o,t)=>{const[x,y]=R(o);Veh.spr(g,x,y,1,0,VT[o.v%6],CARC[o.v%6],0,t,o);Q(g,'#e8c14a',x-2,y-14,4,3)},
  racer:(g,o,t)=>{const[x,y]=R(o);Veh.spr(g,x,y,1,0,VT[4],o.col,1,t,o);if(Math.sin(t*20)>0)Q(g,'#fa4',x-15,y-3,3,2)},
  sfire:(g,o,t)=>{const[x,y]=R(o),s=Math.max(.3,o.hp/100),f=Math.sin(t*14+o.x)>0?1:0;Q(g,'#333',x-6,y-3,12,3);if(o.hp>0){Q(g,'#e8601a',x-5*s,y-3-10*s-f,10*s,10*s+f);Q(g,'#ffb020',x-3*s,y-3-7*s,6*s,7*s);Q(g,'#fff2a0',x-1.5*s,y-3-4*s,3*s,4*s)}smoke(g,x,y,t,o.hp>0?4:2)},
  tape:(g,o)=>{const[x,y]=R(o);Q(g,'#555',x-12,y-8,2,8);Q(g,'#555',x+10,y-8,2,8);for(let i=0;i<12;i++)Q(g,i%2?'#222':'#f4d03f',x-12+i*2,y-6,2,2)},
  pbox:(g,o,t)=>{const[x,y]=R(o);Q(g,'rgba(0,0,0,.25)',x-6,y-1,12,3);Q(g,'#8a929c',x-5,y-12,10,12);Q(g,'#5a6068',x-5,y-12,10,2);if(o.ev&&Sim.dk.length&&Math.sin(t*9)>.5)Q(g,'#ffe65a',x-1,y-17,2,3)},
  stage:(g,o,t)=>{const[x,y]=R(o);Q(g,'rgba(0,0,0,.25)',x-14,y-1,28,3);Q(g,'#5a3a1c',x-14,y-6,28,6);Q(g,o.c,x-14,y-22,28,4);for(let i=0;i<7;i++)Q(g,i%2?'#fff':o.c,x-14+i*4,y-18,4,3);const b=Math.sin(t*8)>.3?1:0;FIG(g,x-5,y-6-b,'#8a4ab5','#fc4');FIG(g,x+6,y-6,'#e8c14a');g.fillStyle='#fff';g.font='8px sans-serif';g.fillText('♪',x+2+Math.sin(t*3)*4,y-28-(t*9%10))},
  argmark:(g,o,t)=>{const[x,y]=R(o);g.fillStyle='#ff6a4a';g.font='bold 10px sans-serif';g.textAlign='center';g.fillText('💢',x,y-24-(Math.sin(t*6)>0?1:0));g.textAlign='left'},
  rgate:(g,o,t)=>{const[x,y]=R(o);Q(g,'#555',x-16,y-16,2,16);Q(g,'#555',x+14,y-16,2,16);for(let i=0;i<16;i++)Q(g,(i+(t*3|0))%2?'#fff':'#111',x-14+i*2,y-18,2,3);Q(g,'#e8c14a',x-14,y-21,28,3)},
  cpmark:(g,o,t)=>{const[x,y]=R(o),p=Math.sin(t*6)>0?1:0;Q(g,'#ffd23f',x-10,y-24-p,2,24+p);Q(g,'#ffd23f',x+8,y-24-p,2,24+p);Q(g,'#fff',x-10,y-26-p,20,3)},
  fdmk:(g,o,t)=>{const[x,y]=R(o);Q(g,'#555',x-1,y-22,2,22);Q(g,o.a.col,x+1,y-22,9,5);Q(g,o.b.col,x-10,y-22,9,5);g.fillStyle='#fff';g.font='bold 9px sans-serif';g.textAlign='center';g.fillText('⚔',x,y-26);g.textAlign='left'},
  litter:(g,o)=>{const[x,y]=R(o);Q(g,o.c,x-2,y-3,4,3);Q(g,'#ddd',x+1,y-4,2,2)},
  dropoff:(g,o,t)=>{const[x,y]=R(o);Q(g,'#4a90d9',x-1,y-18,2,18);Q(g,'#ffd23f',x-5,y-22-(Math.sin(t*6)>0?1:0),10,5);g.fillStyle='#000';g.font='bold 7px sans-serif';g.textAlign='center';g.fillText('📦',x,y-26);g.textAlign='left'}})}
/* ===== interactions: every event can be ignored without penalty ===== */
{const rep=n=>{PD.rep=Math.min(100,PD.rep+n)},oneFood=()=>PD.inv.findIndex(s=>s&&ITEMS[s.id].cat==='food'&&(ITEMS[s.id].hu||0)>=15&&!ITEMS[s.id].place);
 const talk=(n,t)=>panel(n,t);
 Object.assign(AC,{
  officer:o=>({n:'Police Officer',a:[E_('Talk',()=>{if(PD.heat>0){toast('"Hey! Stop right there!"');const ps=NPC.all.filter(p=>p.type==='police'&&p.mode!=='down')[0];if(ps){ps.mode='chase';ps.host=0;ps.warn=0;ps.ft=30;ps.goal=null;ps.path=null;ps.em='❗';ps.emt=1.5}}else talk('Police Officer',['"Move along, please. We are handling it."','"Stay behind the tape. Nothing to see here."','"Please keep clear of the scene."'][NPC.rn()*3|0])})]}),
  paramed:o=>({n:'Paramedic',a:[E_('Talk',()=>{if(PD.hp<PD.max*.8){PD.hp=Math.min(PD.max,PD.hp+15);toast('The paramedic patches you up. +15 HP')}else talk('Paramedic','"Everything is under control. Thanks for staying back."')})]}),
  fireman:o=>({n:'Firefighter',a:[E_('Talk',()=>talk('Firefighter','"Keep your distance. We will have this out shortly."'))]}),
  injured:o=>({n:'Injured Driver',a:[E_('Give first aid (Bandage)',()=>{if(o.done2){toast('They are being looked after.');return}if(!take('bandage',1)){toast('You need a Bandage to help.');return}o.done2=1;Eco.q(30,'Tip: first aid');rep(3);if(o.ev)o.ev.helped=true;toast('You tend to the driver. They thank you. +$30')}),R_('Call emergency services',()=>{const e=o.ev;if(!e)return;if(e.called){toast('Help is already on the way.');return}e.called=1;if(e.disp)for(const d of e.disp)d[1]=Math.min(d[1],Sim.clock-e.born+3);toast('You call 000. Help is on the way.')})]}),
  sfire:o=>({n:o.hp>0?'Fire':'Smouldering ashes',a:[E_(o.hp>0?'Douse with water':'Nothing left to burn',()=>{if(o.hp<=0)return;if(!take('water',1)){toast('You need a bottle of clean water to put this out.');return}addItem('cbottle',1);o.hp-=45;Pl.use=.5;if(o.hp<=0){o.out=1;o.hp=0;Eco.q(25,'Tip: helped with a fire');rep(3);if(o.ev)Sim.finish(o.ev,'🔥 You put the fire out!')}else toast('The flames shrink. Keep going!')})]}),
  pbox:o=>({n:'Power Box',a:[E_('Reset the breaker (Repair Kit)',()=>{if(!take('repair',1)){toast('You need a Repair Kit to fix the power box.');return}Eco.q(40,'Utility tip');rep(3);if(o.ev)Ev.end(o.ev)}),R_('Inspect',()=>talk('Power Box','The breaker has tripped. The utility crew will get to it eventually. A Repair Kit would fix it faster.'))]}),
  stage:o=>({n:o.vr==='concert'?'Street Concert':o.vr==='festival'?'Local Festival':'Community Fair',a:[E_('Join in',()=>{if(o.j===Ev.day){toast('You have already joined in today.');return}o.j=Ev.day;PD.st=PD.smax;if(typeof Surv!=='undefined'){Surv.feed(8,6);Surv.rested(6)}if(NPC.rn()<.5)addItem('snack',1);rep(2);toast('You join the fun. Stamina restored and you feel great.')}),R_('Tip the performers ($10)',()=>{if(!Eco.spend(10,'Tips: performers'))return;rep(2);toast('"Thank you!"')})]}),
  argmark:o=>({n:'Argument',a:[E_('Break it up',()=>{if(NPC.rn()<.7){rep(2);toast('You calm them down. They both wander off.');if(o.ev)Ev.end(o.ev)}else{damage(4);toast('They shove you aside and carry on shouting.')}}),R_('Listen in',()=>talk('Overheard','"...and you never returned my ladder!" "I gave it back on Tuesday!"'))]}),
  trk:o=>({n:'Broken-down Truck',a:[E_('Help (Repair Kit)',()=>{if(!take('repair',1)){toast('You need a Repair Kit to help the driver.');return}Eco.q(50,'Work: tip');rep(3);const e=o.ev;if(e){e.helped=true;if(e.shop)Eco.resupply(e.shop,10)}toast('The truck is going again. +$50, and the shop gets its delivery.');if(e)Ev.end(e)}),R_('Ask the driver',()=>talk('Driver','"Engine died halfway through my route. The shop is waiting on this load."'))]}),
  lostcar:o=>({n:'Abandoned Vehicle',a:[E_('Check inside',()=>{if(o.lo){toast('Nothing more inside.');return}o.lo=1;giveLoot(LOOT)}),R_('Report to police (+$25)',()=>{Eco.q(25,'Reward: reported vehicle');rep(2);toast('Police thank you for the report.');if(o.ev)Ev.end(o.ev)})]}),
  rgate:o=>({n:'Street Race',a:[E_('Enter the race ($40)',()=>{const e=o.ev;if(!e||!e.cps)return;if(Sim.race){toast('You are already racing.');return}if(!Pl.veh){toast('You need a vehicle to race.');return}if(!Eco.spend(40,'Street race entry'))return;
    const m=e.cps.map(c=>Dyn.add({k:'cpmark',x:c.x,y:c.y}));Sim.race={cps:e.cps,i:0,t:90,prize:150,m,e};toast('🏁 Go! Hit every checkpoint within 90 seconds.')}),R_('Talk to the racers',()=>talk('Racer','"$40 to enter, first to every checkpoint wins $150. Bring wheels. No cops."'))]}),
  fdmk:o=>({n:'Faction Dispute',a:[E_('Get involved',()=>{const e=o.ev;if(!e)return;panel('Faction Dispute',o.a.n+' and '+o.b.n+' are squaring up.',[['Back '+o.a.n,()=>{Fac.add(o.a.id,3,'Backed in a street dispute');Fac.add(o.b.id,-4,'Opposed in a street dispute');Sim.fdResolve(e,o.a.id);Ev.end(e);return null}],['Back '+o.b.n,()=>{Fac.add(o.b.id,3,'Backed in a street dispute');Fac.add(o.a.id,-4,'Opposed in a street dispute');Sim.fdResolve(e,o.b.id);Ev.end(e);return null}],['Calm things down',()=>{if(NPC.rn()<.6){Fac.add(o.a.id,1,'Calmed a dispute',true);Fac.add(o.b.id,1,'Calmed a dispute',true);rep(3);e.fres=1;toast('Both sides back off. Nobody gets hurt.');Ev.end(e)}else toast('They ignore you.');return null}],['Walk away',()=>null]])})]}),
  litter:o=>({n:'Litter',a:[E_('Pick up',()=>{const e=o.ev;const x=['plastic','scrap','cloth'][NPC.rn()*3|0];addItem(x,1);Eco.q(3,'Clean-up');Dyn.remove(o);if(e){e.left--;if(e.left<=0){Eco.q(25,'Clean-up bonus');rep(3);Sim.finish(e,'♻ The area is clean. The community thanks you! +$25')}else toast('Picked up '+ITEMS[x].n+'. '+e.left+' left.')}})]}),
  req:o=>({n:'Person in need',a:[E_(o.vr==='parcel'?'Take the parcel':'Help',()=>{const e=o.ev,V=o.vr;
    if(V==='water'){if(!take('water',1)){toast('"I need clean drinking water." You have none.');return}addItem('cbottle',1);Eco.q(20,'Thanks: water');rep(2);toast('They drink gratefully. +$20');if(e)Ev.end(e)}
    else if(V==='food'){const i=oneFood();if(i<0){toast('"I haven\'t eaten all day." You have no food to spare.');return}take(PD.inv[i].id,1);Eco.q(25,'Thanks: food');rep(2);toast('They eat hungrily. +$25');if(e)Ev.end(e)}
    else if(V==='bandage'){if(!take('bandage',1)){toast('"I cut my hand." You have no Bandage.');return}Eco.q(35,'Thanks: bandage');rep(3);toast('They thank you. +$35');if(e)Ev.end(e)}
    else{if(Sim.req){toast('You are already delivering a parcel.');return}const bs=World.blds.filter(b=>b.biz&&BIZ[b.biz]&&NPC.open(b)&&Math.hypot(b.dx-Pl.x,b.dy-Pl.y)>180&&Math.hypot(b.dx-Pl.x,b.dy-Pl.y)<650);if(!bs.length){toast('"Never mind, nobody is open."');return}const b=bs[NPC.rn()*bs.length|0];
     Sim.req={b,t:110,reward:60,m:Dyn.add({k:'dropoff',x:b.dx,y:b.dy+12,rq:1})};toast('📦 Deliver the parcel to '+bName(b)+' within 110 seconds. You can ignore this if you like.');if(e)Ev.end(e)}}),R_('Ask what is wrong',()=>talk('Person in need',{water:'"I am so thirsty... clean water, please?"',food:'"I am starving. Anything filling would help."',bandage:'"I cut my hand. A bandage would be great."',parcel:'"I am late! Can you take this parcel to a shop for me? I will pay you."'}[o.vr]))]}),
  dropoff:o=>({n:'Parcel Drop-off',a:[E_('Hand over the parcel',()=>{const Q=Sim.req;if(!Q||Q.m!==o){toast('This is nobody\'s drop-off.');return}Eco.q(Q.reward,'Delivery: parcel');rep(2);Dyn.remove(o);Sim.req=null;toast('Delivered! +$'+Q.reward)})]})})}
