'use strict';
/* ===== POLICE & LAW ENFORCEMENT (part 2): police vehicles, patrols, wanted response, dispatch, investigations,
   arrests of suspects, traffic police and tickets, street events and the phone app. */
/* ---------- vehicles (added at the end of VT so saved vehicle numbers do not change) ---------- */
{const A=(n,top,len,vl,vw,hp,ft)=>VT.push({n,cls:'emerg',top,acc:100,turn:2.6,brk:1.1,hp,fuel:70,burn:1.3,price:0,cw:len,ch:8,len,vl,vw,ft,nosale:1,pol:1});
 A('Police SUV',120,13,19,7,170,'petrol');A('Traffic Patrol Car',132,12,17,6,130,'petrol');A('Detective Sedan',126,12,17,6,130,'petrol');A('Police Van',104,15,23,7,200,'diesel');A('Response Truck',96,18,27,8,260,'diesel')}
{const os=Veh.spr;Veh.spr=function(g,x,y,c,s,ty,col,hf,t,o){if(!ty||!ty.pol)return os.apply(this,arguments);
 const hz=Math.abs(c)>=Math.abs(s),n=ty.n,flash=(t*7|0)%2,lit=!!(o&&(o.sir||o.siren)),night=Env.night>.3,
  unm=n==='Detective Sedan',big=n==='Police Van'||n==='Response Truck',suv=n==='Police SUV',
  body=unm?'#4a5058':n==='Response Truck'?'#1c2440':n==='Police Van'?'#eef1f6':n==='Traffic Patrol Car'?'#f2f2f2':'#1a1d24',
  band=n==='Traffic Patrol Car'?'#d8e828':n==='Police Van'?'#1f3a9a':n==='Response Truck'?'#e8c14a':'#f2f2f2';
 sh(g,x,y,hz?ty.len*2+2:ty.vw*2+2);
 if(hz){const f=c>=0?1:-1,L=ty.len,R=(cl,dx,dy,w,h)=>Q(g,cl,f>0?x+dx:x-dx-w,y+dy,w,h);
  for(const wx of big?[-L+2,L-8]:[-L+2,L-7]){R('#111',wx,-4,5,4);R('#8a929c',wx+2,-3,1,2)}
  if(big){R(body,-L,-18,L*2-7,15);R(body,L-7,-13,7,10);R('#9fd3f0',L-6,-12,4,4);R('#9fd3f0',L-13,-16,5,5);R(band,-L,-8,L*2,2);if(n==='Response Truck'){R('#0e1428',-L+3,-15,4,6);R('#0e1428',-L+9,-15,4,6);R('#888',-L+2,-20,L,1)}}
  else{R(body,-L,-10,L*2,7);R(body,suv?-L+1:-6,suv?-16:-14,suv?L+7:12,suv?6:4);R('#9fd3f0',-5,suv?-14:-13,5,3);R('#9fd3f0',1,suv?-14:-13,4,3);if(suv)R('#9fd3f0',-L+3,-14,5,3);
   if(!unm)R(band,-5,-9,11,5);if(n==='Traffic Patrol Car')for(let i=-L;i<L-1;i+=4)R((i+L)%8?'#1f3a9a':'#d8e828',i,-7,3,3)}
  R('#ffe9a0',L-1,-8,1,2);R('#c33',-L,-8,1,2);if(night)R('rgba(255,235,160,.25)',L,-10,10,6);
  const ly=big?-21:suv?-18:-16;if(!unm){R(lit&&flash?'#ff2a2a':'#661111',-4,ly,4,2);R(lit&&!flash?'#2a6aff':'#14307a',0,ly,4,2)}else if(lit){R(flash?'#2a6aff':'#14307a',L-4,-11,2,2);R(flash?'#14307a':'#2a6aff',-L+2,-11,2,2)}
  if(lit){g.globalAlpha=.25;Q(g,flash?'#ff2a2a':'#2a6aff',x-10,y+ly-4,20,7);g.globalAlpha=1}}
 else{const dn=s>0,L=ty.vl,bw=ty.vw,top=y-L;
  for(const wy of[top+3,y-6]){Q(g,'#111',x-bw-1,wy,2,4);Q(g,'#111',x+bw-1,wy,2,4)}
  Q(g,body,x-bw,top,bw*2,L);if(!unm)Q(g,band,x-bw+1,top+Math.round(L*.38),bw*2-2,Math.round(L*.3));Q(g,'#9fd3f0',x-bw+2,dn?y-Math.round(L*.42):top+3,bw*2-4,4);
  Q(g,dn?'#ffe9a0':'#c33',x-bw+1,y-2,2,1);Q(g,dn?'#ffe9a0':'#c33',x+bw-3,y-2,2,1);
  const ly=top+Math.round(L*.5);if(!unm){Q(g,lit&&flash?'#ff2a2a':'#661111',x-bw+1,ly,bw-1,2);Q(g,lit&&!flash?'#2a6aff':'#14307a',x,ly,bw-1,2)}else if(lit)Q(g,flash?'#2a6aff':'#14307a',x-2,ly,4,2);
  if(lit){g.globalAlpha=.25;Q(g,flash?'#ff2a2a':'#2a6aff',x-bw-3,ly-3,bw*2+6,8);g.globalAlpha=1}}}}
/* ---------- fixed text ---------- */
const PWL=['','Minor police attention','Increased patrol attention','Active pursuit','Major police response','Citywide high priority'];
const PFINE={speed:[60,'Speeding'],red:[80,'Running a red light'],park:[30,'Leaving a vehicle in the road'],damage:[70,'Property damage (collision)'],noise:[40,'Public disturbance']};
const PCLUE={crime:['Officers are collecting statements nearby.','Camera footage has been requested.','A description is being circulated.'],
 theft:['The owner gave a list of what is missing.','A neighbour saw someone leaving.','Property is being traced through local shops.'],
 disturb:['Residents describe raised voices.','Two names have come up.','Officers spoke to both sides.'],
 suspect:['A patrol checked the area.','The description matches an earlier sighting.','Nothing further has been seen.'],
 invest:['The scene has been taped off and photographed.','A witness came forward.','Forensics have finished at the scene.'],
 accident:['Drivers’ accounts were taken.','Skid marks were measured.','A traffic report is being written.'],
 fire:['The fire crew passed on their notes.','Detectives are asking who was there first.','The cause looks accidental so far.'],
 fdisp:['Witnesses describe members of two groups.','Known associates are being spoken to.','Extra patrols were requested.']};
const PNOTE=['Police notice: keep valuables out of sight in parked cars.','Police notice: traffic officers are on the main junctions today.','Police notice: report anything suspicious at a front desk.'];
/* ---------- operations ---------- */
const Ops={units:[],job:null,queue:[],bust:null,scene:null,ev:null,block:null,postL:[],lastL:0,why:null,whyT:-99,parked:null,cd:{},_t:0,_b:0,_c:0,rt:0,pv:'status',
 reset(){this.pcar=null;this.sus=null;this.susT=0;this.units=[];this.job=null;this.queue=[];this.bust=null;this.scene=null;this.ev=null;this.block=null;this.postL=[];this.lastL=0;this.why=null;this.whyT=-99;this.parked=null;this.cd={};this._t=this._b=this._c=this.rt=0},
 lvl(){return Math.max(0,Math.min(5,Math.ceil(PD.heat-.001)))},
 reason(t){this.why=t;this.whyT=NPC.clock},
 /* ---------- ranks of the officers walking the streets (fixed per person) ---------- */
 rank(d){const r=hash(d.id,7,1610);return r<.08?0:r<.52?1:r<.72?2:r<.86?3:r<.94?4:r<.985?5:6},
 duty(d){const r=hash(d.id,11,1611),k=this.rank(d);return k>=3?(r<.5?'supervisor':r<.8?'detective':'patrol'):r<.7?'patrol':r<.85?'traffic':'station'},
 /* ---------- police cars driving on road routes ---------- */
 roadSpot(x,y,r0,r1){for(let k=0;k<30;k++){const a=Math.random()*6.283,r=r0+Math.random()*(r1-r0),tx=(x+Math.cos(a)*r)/TS|0,ty=(y+Math.sin(a)*r)/TS|0;if(tx<2||ty<2||tx>W-3||ty>H-3||!Traf.road(tx,ty))continue;const X=tx*TS+8,Y=ty*TS+8;if(Math.hypot(X-Pl.x,Y-Pl.y)<230||Traf.l.some(q=>Math.hypot(q.x-X,q.y-Y)<34))continue;return[X,Y]}return null},
 car(name,x,y,mode){const vt=VT.findIndex(v=>v.n===name),t=VT[vt];const c={k:'tcar',x,y,v:vt,vt,len:t.len,dir:0,spd:0,tg:mode==='patrol'?52:Math.min(115,t.top*.85),key:y,lt:-1,bl:0,cop:true,sir:false,d:null,born:Sim.clock,mpath:[],pu:mode,hold:0};Traf.l.push(c);this.units.push(c);return c},
 drop(c){if(!c)return;const i=Traf.l.indexOf(c);if(i>=0)Traf.l.splice(i,1);const j=this.units.indexOf(c);if(j>=0)this.units.splice(j,1)},
 /* a wandering route: somewhere a fair way off along the roads */
 wander(c){const a=Med.roadNear(c.x,c.y);if(a<0)return false;const r=Med.spread(a,null,28+Math.random()*30|0),keys=[...r.prev.keys()],k=keys[keys.length-1-(Math.random()*keys.length*.25|0)];c.mpath=Med.trail(r.prev,k);return c.mpath.length>1},
 drive(c,x,y,sir){const a=Med.roadNear(c.x,c.y),to=Med.roadNear(x,y);c.mpath=[];c.park=false;c.born=Sim.clock;c.goal=[x,y];c.sir=c.siren=sir;if(a<0||to<0)return;const r=Med.spread(a,to,2000);if(r.end>=0)c.mpath=Med.trail(r.prev,to)},
 /* a car sent to a place: the route is worked outwards from there, so it always joins up; it starts out of sight if it can */
 sent(name,x,y,mode){const to=Med.roadNear(x,y);if(to<0)return null;const r=Med.spread(to,null,34),keys=[...r.prev.keys()].reverse(),at=k=>[(k%W)*TS+8,(k/W|0)*TS+8];
  const k=keys.find(k=>{const[X,Y]=at(k);return Math.hypot(X-Pl.x,Y-Pl.y)>230&&!Traf.l.some(q=>Math.hypot(q.x-X,q.y-Y)<34)})??keys[0],[X,Y]=at(k),c=this.car(name,X,Y,mode);c.mpath=Med.trail(r.prev,k).reverse();c.goal=[x,y];c.sir=c.siren=true;return c},
 /* an active or sleeping officer from the existing police NPCs, brought to a spot */
 officer(x,y,avoid){let d=NPC.act.filter(p=>p.type==='police'&&p.mode==='norm'&&!(avoid||[]).includes(p)).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0];
  if(d&&Math.hypot(d.x-x,d.y-y)<60)return d;d=NPC.all.find(p=>p.type==='police'&&!p.on&&p.mode!=='down'&&NPC.clock>=p.inU);if(d&&NPC.on(d,x,y))return d;return null},
 chase(c,n){const got=[];for(let i=0;i<n;i++){const s=(c.dir+1)%4,d=this.officer(c.x+DX[s]*14+i*8,c.y+DY[s]*14+4,got);if(!d)break;got.push(d);Object.assign(d,{mode:'chase',host:0,warn:0,ft:30,goal:null,path:null,em:'❗',emt:1.5})}return got.length},
 /* ---------- patrols ---------- */
 wantPatrols(){const h=Env.t,day=h>=7&&h<21,site=Police.site(Pl.x,Pl.y),urban=[0,1,4].includes(World.sites[site].t),S=Police.S();
  let n=urban?(day?2:1):(day?1:0);if(S.boost&&S.boost.site===site&&Police.now()<S.boost.until)n++;if((S.att[site]||0)>=3)n++;if(this.lvl()===2)n++;return Math.min(4,n)},
 patrols(){const want=this.wantPatrols(),mine=this.units.filter(c=>c.pu==='patrol');
  if(mine.length<want&&Traf.l.length<18&&Math.random()<.35){const p=this.roadSpot(Pl.x,Pl.y,320,520);if(p){const r=Math.random(),n=r<.45?'Police Cruiser':r<.62?'Police SUV':r<.8?'Traffic Patrol Car':r<.92?'Detective Sedan':'Police Van',c=this.car(n,p[0],p[1],'patrol');if(!this.wander(c))this.drop(c)}}
  for(const c of mine){if(Math.hypot(c.x-Pl.x,c.y-Pl.y)>760){this.drop(c);continue}
   if(!c.mpath.length){/* at level 2 the patrols take an interest in the area you are in; otherwise they carry on their round */
    if(this.lvl()===2)this.drive(c,Pl.x+(Math.random()-.5)*300,Pl.y+(Math.random()-.5)*300,false);if(!c.mpath.length&&!this.wander(c))this.drop(c)}}},
 /* ---------- wanted response on top of the existing single pursuit car ---------- */
 response(){const L=this.lvl(),types=[[],[],[],['Police Cruiser'],['Police SUV','Police Van'],['Police SUV','Response Truck','Traffic Patrol Car']][L],mine=this.units.filter(c=>c.pu==='respond');
  if(mine.length<types.length&&Traf.l.length<20&&(this.cd.unit||0)<=NPC.clock&&!Pl.in){const p=this.roadSpot(Pl.x,Pl.y,360,560);if(p){this.cd.unit=NPC.clock+12;const have=mine.map(c=>VT[c.vt].n),n=types.find(t=>!have.includes(t))||types[0],c=this.car(n,p[0],p[1],'respond');this.drive(c,Pl.x,Pl.y,true);if(!c.mpath.length)this.drop(c);else Police.tell(n+' responding to your last known position.')}}
  for(const c of mine){const d=Math.hypot(c.x-Pl.x,c.y-Pl.y);
   if(L<3){c.pu='leave';c.sir=c.siren=false;c.tg=60;c.park=false;this.wander(c);continue}
   if(Pl.in)continue;
   if(d<95&&!Pl.veh){if(!c.park){c.park=true;c.spd=0}if(!c.out){c.out=1;this.chase(c,c.len>=15?2:1)}}
   else if(d>150&&(c.park||!c.mpath.length||Math.hypot(c.goal[0]-Pl.x,c.goal[1]-Pl.y)>TS*10)){c.out=0;this.drive(c,Pl.x,Pl.y,true)}
   if(d>1100)this.drop(c)}
  for(const c of this.units.filter(c=>c.pu==='leave'))if(Math.hypot(c.x-Pl.x,c.y-Pl.y)>460||!c.mpath.length&&!this.wander(c))this.drop(c);
  this.roadblock(L)},
 roadblock(L){const B=this.block;if(B){if(L<4||Math.hypot(B.x-Pl.x,B.y-Pl.y)>900){for(const o of B.o)Dyn.remove(o);const i=Sim.blocks.indexOf(B.r);if(i>=0)Sim.blocks.splice(i,1);this.block=null}return}
  if(L<5||Pl.in||(this.cd.block||0)>NPC.clock)return;const f={u:[0,-1],d:[0,1],l:[-1,0],r:[1,0]}[Pl.face]||[0,1],p=this.roadSpot(Pl.x+f[0]*360,Pl.y+f[1]*360,0,120);if(!p)return;this.cd.block=NPC.clock+60;const[x,y]=p,r={x:x-32,y:y-10,w:64,h:22};Sim.blocks.push(r);
  this.block={x,y,r,o:[Dyn.add({k:'pblock',x,y},{x:x-24,y:y-4,w:48,h:8}),Dyn.add({k:'pofficer',x:x-30,y:y+10,i:3}),Dyn.add({k:'pofficer',x:x+30,y:y+10,i:5})]};Police.tell('Roadblock set up to the '+Ev.dir(x,y)+'.')},
 /* ---------- wanted level: reasons, notices and clearing ---------- */
 wanted(){const L=this.lvl(),S=Police.S();if(S.cleanT==null&&!L)S.cleanT=Police.now();
  if(L===this.lastL)return;const up=L>this.lastL;
  if(up){const why=this.why&&NPC.clock-this.whyT<8?this.why:Pl.veh?'A traffic offence':this.lastL?'Continued offences':'A disturbance';
   S.reasons.unshift({d:Ev.day,h:Env.t,lvl:L,why});if(S.reasons.length>15)S.reasons.pop();S.lv[L]=1;S.cleanT=null;if(!S.met)Police.meet();
   const site=Police.site(Pl.x,Pl.y);S.att[site]=Math.min(8,(S.att[site]||0)+1);Police.tell('Wanted level '+L+' – '+PWL[L]+'. '+why+'.');
   if(L>=2&&this.lastL<2)Police.std(-4,'Wanted by police')}
  else if(!L){S.cleanT=Police.now();Police.tell('You are no longer wanted.')}
  else toast('🚓 Police attention easing: '+PWL[L]+'.');
  this.lastL=L},
 hud(){let e=this.el;if(!e){e=this.el=document.createElement('div');e.id='pwant';e.style.cssText='position:fixed;left:50%;top:8px;transform:translateX(-50%);z-index:5;background:rgba(14,18,30,.92);border:3px solid #c8343a;color:#fff;font:12px monospace;padding:4px 12px;text-align:center;pointer-events:none;display:none';document.body.appendChild(e)}
  const L=this.lvl(),on=L>0&&state==='play';e.style.display=on?'block':'none';if(!on)return;const r=Police.S().reasons[0],txt='<b style="color:#ffd23f">WANTED '+'★'.repeat(L)+'☆'.repeat(5-L)+'</b> '+PWL[L]+(r?'<br><span style="opacity:.8">'+r.why+(NPC.clock-NPC.lastCrime>20?' · cooling off':'')+'</span>':'');if(e._t!==txt){e._t=txt;e.innerHTML=txt}},
 /* ---------- dispatch ---------- */
 call(what,x,y,src){const S=Police.S(),c={what,x:Math.round(x),y:Math.round(y),area:Police.area(x,y),st:'Received',d:Ev.day};S.calls.unshift(c);if(S.calls.length>8)S.calls.pop();this.queue.push(c);if(this.queue.length>3)this.queue.shift().st='Closed';if(src==='you')Police.tell('Dispatch: "'+what+' in '+c.area+'. Any unit?"');return c},
 dispatch(dt){const J=this.job;
  if(!J){if(!this.queue.length||Pl.in)return;const c=this.queue.shift();
   if(Math.hypot(c.x-Pl.x,c.y-Pl.y)>900){c.st='Resolved';return}
   const car=this.sent(Math.random()<.6?'Police Cruiser':'Police SUV',c.x,c.y,'job');if(!car){c.st='No road access';return}
   c.st='Unit responding';this.job={c,car,phase:'go',t:0,o:[]};Police.tell('Unit assigned: '+c.what+', '+c.area+'.');return}
  J.t+=dt;const{c,car}=J;
  if(J.phase==='go'){if(Med.arrived(car,40)){Med.park(car);J.phase='scene';J.t=0;c.st='Officers on scene';J.o=[0,1].map(i=>Dyn.add({k:'pofficer',x:car.x+(i?10:-10),y:car.y+10,gx:c.x+(i?16:-16),gy:c.y+6,i}))}}
  else if(J.phase==='scene'){this.walk(J.o,dt);if(J.t>18){c.st='Resolved';for(const o of J.o)Dyn.remove(o);J.o=[];Police.tell('Resolved: '+c.what+', '+c.area+'.');
    const crim=NPC.act.find(d=>d.type==='crim'&&d.mode!=='down'&&Math.hypot(d.x-c.x,d.y-c.y)<130);car.pu='leave';car.park=false;car.sir=car.siren=false;car.tg=60;this.wander(car);this.job=null;if(crim)this.startBust(crim,c.what)}}
  if(this.job===J&&J.t>60){c.st='Resolved';for(const o of J.o)Dyn.remove(o);this.drop(car);this.job=null}},
 walk(list,dt){for(const o of list){if(o.gx==null)continue;const dx=o.gx-o.x,dy=o.gy-o.y,L=Math.hypot(dx,dy);o.mv=L>2;if(L>2){const st=Math.min(L,42*dt);o.x+=dx/L*st;o.y+=dy/L*st;o.key=o.y}}},
 /* ---------- arresting a suspect (never the player: that uses the existing arrest) ---------- */
 startBust(crim,why){if(this.bust||!crim||!crim.on)return false;const cop=this.officer(crim.x+40,crim.y,[]);if(!cop)return false;NPC.toward(cop,crim.x,crim.y,'❗',20,14);this.bust={crim,cop,why:why||'Suspected theft',phase:'approach',t:0,o:[]};return true},
 endBust(){const B=this.bust;if(!B)return;for(const o of B.o)Dyn.remove(o);if(B.car)this.drop(B.car);this.bust=null},
 /* the suspect is cuffed where they stand and a van comes to take them in */
 cuff(B){const crim=B.crim,p=Med.roadNear(crim.x,crim.y);if(p<0)return false;B.car=this.car('Police Van',(p%W)*TS+8,(p/W|0)*TS+8,'job');B.car.park=true;B.phase='talk';B.t=0;
  B.o=[Dyn.add({k:'pofficer',x:crim.x-12,y:crim.y,i:2,say:'Hands where I can see them.'}),Dyn.add({k:'pofficer',x:crim.x,y:crim.y,i:9,det:1,look:crim.id%900})];B.name=crim.name;NPC.off(crim);crim.inU=NPC.clock+600;return true},
 tickBust(dt){const B=this.bust;if(!B)return;B.t+=dt;const{crim,cop}=B;
  if(B.phase==='approach'){if(!crim.on||crim.mode==='down'||!cop.on)return this.endBust();crim.wt=2;crim.goal=null;crim.path=null;
   if(Math.hypot(cop.x-crim.x,cop.y-crim.y)<24||B.t>9){if(!this.cuff(B))return this.endBust();NPC.off(cop);cop.inU=NPC.clock+30}}
  else if(B.phase==='talk'){if(B.t>4){B.o[0].say=null;B.phase='escort';B.t=0;B.o[0].gx=B.car.x-8;B.o[0].gy=B.car.y+6;B.o[1].gx=B.car.x+4;B.o[1].gy=B.car.y+6}}
  else if(B.phase==='escort'){this.walk(B.o,dt);if(!B.o.some(o=>o.mv)&&B.t>1||B.t>20){for(const o of B.o)Dyn.remove(o);B.o=[];const h=Police.bld.filter(b=>b.pol==='hq'||b.pol==='district').sort((a,c)=>Math.hypot(a.dx-B.car.x,a.dy-B.car.y)-Math.hypot(c.dx-B.car.x,c.dy-B.car.y))[0];if(!h)return this.endBust();B.h=h;B.phase='drive';B.t=0;this.drive(B.car,h.dx,h.dy+14,false);B.car.tg=80}}
  else{if(Med.arrived(B.car,50)){const S=Police.S();S.held.push({bi:Police.bi(B.h),name:B.name,why:B.why,look:crim.id%900,until:Police.now()+8});if(S.held.length>6)S.held.shift();Police.tell(B.name+' was taken to '+bName(B.h)+'.');if(B.byYou)this.reward();this.endBust()}}},
 /* ---------- police work for the player: arrests while on shift, and pool vehicles ---------- */
 ARREST:['police','traffic','detective','polsgt','polinsp','polmgr'],
 onDuty(){return!!(Jobs.shift&&this.ARREST.includes(Jobs.shift.id))},
 canDrive(){return[Jobs.main,Jobs.side].some(j=>j&&this.ARREST.includes(j.id))},
 wanted_(d){return d.k==='npc'&&d.mode!=='down'&&d.type!=='police'&&(d.type==='crim'||!!d.host||(this.sus&&this.sus.d===d))},
 arrestBy(d){if(!this.onDuty()||!this.wanted_(d))return false;if(this.bust){if(this.bust.byYou){toast('The van is still dealing with your last arrest.');return false}this.endBust()}
  if(!d.ran&&Math.random()<.3){d.ran=1;d.host=0;NPC.scare(d,Pl.x,Pl.y,'💨');toast('They are running! Catch up and arrest them.');return true}
  d.mode='norm';d.host=0;d.goal=null;d.path=null;const B={crim:d,why:this.sus&&this.sus.d===d?this.sus.why:'Caught by an officer',byYou:1,o:[],t:0};if(!this.cuff(B)){toast('No van can reach this spot.');return false}this.bust=B;if(this.sus&&this.sus.d===d)this.sus=null;
  toast('"You are under arrest." A van is collecting them.');return true},
 reward(){const S=Police.S(),n=Math.round(45*Eco.ci());S.arr=(S.arr||0)+1;Eco.earn(n,'Police: arrest');Police.std(3,'Made an arrest');try{if(Jobs.shift)Career.bump(Jobs.shift.id,'q',95)}catch(e){}Police.tell('Arrest processed. $'+n+' added to your pay.')},
 /* while you are on shift, dispatch points you at someone to arrest now and then */
 suspects(){const U=this.sus;if(!this.onDuty()){this.sus=null;return}
  if(U){const d=U.d;if(!d.on||d.mode==='down'||Math.hypot(d.x-Pl.x,d.y-Pl.y)>900){this.sus=null;this.susT=NPC.clock+30}else{d.em='❗';d.emt=2}return}
  if(this.bust&&this.bust.byYou||NPC.clock<this.susT||Pl.in)return;const free=d=>d.type==='crim'&&d.mode!=='down'&&!d.story&&!d.fixed&&!d.qmark;
  let d=NPC.act.find(d=>free(d)&&Math.hypot(d.x-Pl.x,d.y-Pl.y)<420);if(!d){d=NPC.all.find(d=>free(d)&&!d.on&&NPC.clock>=d.inU);const p=d&&NPC.ring();if(!p||!NPC.on(d,p[0],p[1]))return}
  this.sus={d,why:pickA(['Theft','Outstanding warrant','Vandalism','Causing a disturbance'])};this.susT=NPC.clock+60;Police.tell('Dispatch: '+d.name+' is wanted for '+this.sus.why.toLowerCase()+', to the '+Ev.dir(d.x,d.y)+'. Get close and arrest them.')},
 signOut(o){if(!this.canDrive())return false;if(Pl.veh)return false;this.returnCar();const n=o.n,c=World.addProp('car',o.x,o.y,0);c.vt=VT.findIndex(v=>v.n===n);c.co=1;c.police=1;Veh.init(c);const t=VT[c.vt];c.hp=t.hp;c.fuel=t.fuel;
  Dyn.remove(o);this.pcar={c,home:o};Veh.enter(c);toast(n+' signed out. H switches the lights and siren on and off.');return true},
 /* put the pool vehicle back in its bay */
 returnCar(){const P=this.pcar;if(!P)return;const c=P.c;if(Pl.veh===c)return;for(const a of World.draw.values()){const i=a.indexOf(c);if(i>=0)a.splice(i,1)}if(c.sol)c.sol.off=true;const h=P.home;Dyn.add({k:'pparked',x:h.x,y:h.y,n:h.n},{x:h.x-14,y:h.y-8,w:28,h:9});this.pcar=null},
 /* ---------- your own arrest: the drive to the station before booking ---------- */
 ride(d,done){const h=Police.bld.filter(b=>b.pol==='hq'||b.pol==='district').sort((a,c)=>Math.hypot(a.dx-Pl.x,a.dy-Pl.y)-Math.hypot(c.dx-Pl.x,c.dy-Pl.y))[0];if(!h){done();return}
  let over=false,iv=null;const end=()=>{if(over)return;over=true;clearInterval(iv);if(Pl.in)Int.exit();Pl.x=h.dx;Pl.y=h.dy+12;Cam.snap=true;done()};
  Legal.scr('🚓 TAKEN TO THE STATION','<canvas id="prc" width="320" height="110" style="width:100%;image-rendering:pixelated"></canvas><div style="text-align:center">'+d.name+' is driving you to '+bName(h)+'.</div>',[['Skip',end]]);
  const t0=performance.now(),ty=VT.find(v=>v.n==='Police Cruiser');
  iv=setInterval(()=>{const c=document.getElementById('prc');if(!c||over){clearInterval(iv);return}const t=(performance.now()-t0)/1000,g=c.getContext('2d'),k=Math.min(1,t/4.5),road=(1-(1-k)*(1-k))*900;g.imageSmoothingEnabled=false;
   Q(g,Env.night>.4?'#141a33':'#78b4eb',0,0,320,70);for(let i=-1;i<8;i++){const x=i*60-(road*.4)%60,hh=28+((i+Math.floor(road*.4/60))*37%23+23)%23;Q(g,'#3a4668',x,70-hh,52,hh);for(let y=76-hh;y<64;y+=10)Q(g,'#ffd86a',x+8,y,5,4),Q(g,'#ffd86a',x+30,y,5,4)}
   Q(g,'#b8bcc2',0,70,320,8);Q(g,'#3a4048',0,78,320,32);for(let i=-1;i<8;i++)Q(g,'#e8d870',i*60-road%60,96,28,3);
   if(k>.7){const x=420-(k-.7)/.3*190;Q(g,'#c8d0dc',x,24,80,46);Q(g,'#1f3a9a',x,24,80,10);g.fillStyle='#fff';g.font='8px monospace';g.fillText('POLICE',x+25,32);Q(g,'#9fd3f0',x+30,46,20,24)}
   g.save();g.translate(110,90);g.scale(2,2);Veh.spr(g,0,0,1,0,ty,null,1,t,{sir:true});g.restore();Q(g,'#f0c08a',100,66,6,6);
   if(t>5.2)end()},33)},
 /* ---------- investigations ---------- */
 cases(){const S=Police.S(),now=Police.now();
  for(const r of Jail.R())if(r.seen&&!r.pinv&&JCH[r.k][1]>=2){r.pinv=1;Police.openCase(JCH[r.k][0]+' in '+Police.area(Pl.x,Pl.y),Pl.x,Pl.y,'crime',1)}
  for(const e of Ev.ev){const k=e.t;if(e.pinv||!['invest','accident','fire','fdisp'].includes(k))continue;e.pinv=1;const area=Police.area(e.x,e.y),n={invest:'Incident',accident:'Traffic collision',fire:'Fire',fdisp:'Group disturbance'}[k];
   Police.openCase(n+' in '+area,e.x,e.y,k,0);S.calls.unshift({what:n,x:Math.round(e.x),y:Math.round(e.y),area,st:'Unit responding',d:Ev.day,ev:1});if(S.calls.length>8)S.calls.pop()}
  for(const c of S.calls)if(c.ev&&c.st!=='Resolved'&&!Ev.ev.some(e=>Math.round(e.x)===c.x&&Math.round(e.y)===c.y))c.st='Resolved';
  for(const c of S.inv){if(c.status!=='open')continue;const f=(now-c.t0)/c.dur,L=PCLUE[c.kind]||PCLUE.suspect;
   while(c.stage<3&&f>(c.stage+1)*.25){c.clues.push(L[c.stage]);c.stage++}
   if(f>=1){c.status='closed';c.clues.push(c.you?'The file has been passed on.':'Case closed.');if(S.stmt[c.id])Police.tell('Case #'+c.id+' ('+c.title+') is closed. Your statement helped.')}}},
 /* a detective goes back to a scene while you are nearby */
 startScene(c){if(this.scene||Pl.in)return false;const x=c.x,y=c.y,p=NPC.nearPass(x,y,4);if(!p)return false;const o=[Dyn.add({k:'pofficer',x:p[0],y:p[1],i:4,det:2,say:'Tell me what you saw.',who:c}),Dyn.add({k:'pofficer',x:p[0]+18,y:p[1],i:11,det:1,look:(c.id*37)%900})];
  const r=Med.roadNear(p[0],p[1]);if(r>=0){const X=(r%W)*TS+8,Y=(r/W|0)*TS+8;if(Math.hypot(X-p[0],Y-p[1])<140)o.push(Dyn.add({k:'pparked',x:X,y:Y+6,n:'Detective Sedan'}))}
  this.scene={c,o,t:0};c.seen=Ev.day;return true},
 tickScene(dt){const s=this.scene;if(!s){if((this.cd.scene||0)>NPC.clock||this.lvl())return;const h=Env.t;if(h<8||h>=20)return;const c=Police.S().inv.find(c=>c.status==='open'&&!c.you&&c.seen!==Ev.day&&Math.hypot(c.x-Pl.x,c.y-Pl.y)<420);if(c&&this.startScene(c)){this.cd.scene=NPC.clock+90;Police.tell(c.det+' is back at the scene of case #'+c.id+'.')}return}
  s.t+=dt;const a=s.o[0],b=s.o[1];a.say=(s.t%9)<4?'Tell me what you saw.':null;b.say=(s.t%9)>=4.5&&(s.t%9)<8?'It all happened so fast.':null;
  if(s.t>50){for(const o of s.o)Dyn.remove(o);this.scene=null}},
 /* ---------- traffic police ---------- */
 gen(){this.postL=[];const L=(Signals.list||[]).slice().sort((a,b)=>hash(a.x0,a.y0,1620)-hash(b.x0,b.y0,1620));
  for(const j of L){if(this.postL.length>=6)break;if(this.postL.some(p=>Math.hypot(p.x-j.cx,p.y-j.cy)<34*TS))continue;
   const c=[[j.x0-1,j.y0-1],[j.x1+1,j.y0-1],[j.x0-1,j.y1+1],[j.x1+1,j.y1+1]].find(([x,y])=>!Traf.road(x,y)&&World.tileAt(x,y)!==T.WATER&&!World.hit(x*TS+4,y*TS+6,8,8));if(c)this.postL.push({x:c[0]*TS+8,y:c[1]*TS+12,o:null})}},
 staffed(){return Env.t>=7&&Env.t<20},
 posts(){return this.staffed()?this.postL:[]},
 manPosts(){const on=this.staffed();this.postL.forEach((p,i)=>{if(on&&!p.o)p.o=Dyn.add({k:'ptraffic',x:p.x,y:p.y,i});else if(!on&&p.o){Dyn.remove(p.o);p.o=null}})},
 watched(x,y,r){return this.posts().some(p=>Math.hypot(p.x-x,p.y-y)<r)||this.units.some(c=>VT[c.vt].n==='Traffic Patrol Car'&&Math.hypot(c.x-x,c.y-y)<r)},
 fine(k,extra){if((this.cd[k]||0)>NPC.clock)return null;this.cd[k]=NPC.clock+90;const[amt,why]=PFINE[k],S=Police.S(),f=Legal.addFine(amt*Eco.ci(),why+(extra||''));f.pol=1;S.due[f.id]=Ev.day+3;S.hadFine=1;if(!S.met)Police.meet();
  Police.tell('Fine '+f.id+': '+why+', '+mny(f.amt)+'. Pay by day '+(S.due[f.id]+1)+' at a police desk or in the Police app.');return f},
 traffic(){const o=Pl.veh;
  if(o&&!o.police&&Veh.t(o)){const kmh=Math.abs(o.spd)*.6;
   if(Transport.urban()&&this.watched(Pl.x,Pl.y,190)){if(kmh>66&&kmh<=75&&!this.lvl())this.fine('speed',' ('+Math.round(kmh)+' km/h)');
    else if(kmh>25&&!Law.policeNear(200)&&Transport.isInt(Pl.x/TS|0,Pl.y/TS|0)&&Transport.phase(Math.abs(Math.cos(o.ang||0))>Math.abs(Math.sin(o.ang||0))?0:1)>=2)this.fine('red')}}},
 parking(dt){const P=this.parked;if(!P)return;const o=P.o;if(o.police||Pl.veh===o||!Traf.road(o.x/TS|0,o.y/TS|0)){this.parked=null;return}P.t+=dt;if(P.t>60&&(this.watched(o.x,o.y,320)||this.units.some(c=>Math.hypot(c.x-o.x,c.y-o.y)<200))){this.fine('park');this.parked=null}},
 /* ---------- fine deadlines ---------- */
 dues(){const S=Police.S(),F=Legal.S().fines;if(F.length)S.hadFine=1;for(const f of F){if(f.paid||!f.pol||f.late)continue;if(Ev.day>S.due[f.id]){f.late=1;f.amt=Math.round(f.amt*1.25);Police.std(-3,'Unpaid fine');Police.tell('Fine '+f.id+' is overdue. A late fee takes it to '+mny(f.amt)+'.')}}
  if(S.hadFine&&!Legal.owed()&&!S.cleared){S.cleared=1;Police.std(2,'Fines cleared');Jobs.chk()}},
 /* ---------- things that happen now and then ---------- */
 startEvent(t){if(this.ev||Pl.in)return false;const S=Police.S();
  if(t==='boost'){const site=World.sites.map((s,i)=>i).filter(i=>[0,1,4].includes(World.sites[i].t));const i=pickA(site);S.boost={site:i,until:Police.now()+6};Police.tell('Extra patrols in '+World.sites[i].n+' for the next few hours.');return true}
  if(t==='note'){Police.tell(pickA(PNOTE));return true}
  const p=Jobs.spotNear(Pl.x,Pl.y,150,330,v=>v===T.WALK||v===T.CONC);if(!p)return false;const o=[];
  if(t==='check'){const r=Med.roadNear(p[0],p[1]);if(r<0)return false;const X=(r%W)*TS+8,Y=(r/W|0)*TS+8;o.push(Dyn.add({k:'pparked',x:X,y:Y+6,n:'Traffic Patrol Car'}),Dyn.add({k:'pofficer',x:X+28,y:Y+8,i:6,hv:1,say:'Licence, please. Thank you.'}));Police.tell('Traffic check to the '+Ev.dir(X,Y)+'.')}
  else{o.push(Dyn.add({k:'pofficer',x:p[0],y:p[1],i:7,say:'Come and ask us anything.',safety:1}),Dyn.add({k:'pofficer',x:p[0]+22,y:p[1],i:8}));Police.tell('Community safety stall to the '+Ev.dir(p[0],p[1])+'.')}
  this.ev={t,o,left:90,x:p[0],y:p[1]};return true},
 events(dt){const E=this.ev;if(E&&(E.left-=dt)<=0){for(const o of E.o)Dyn.remove(o);this.ev=null}
  const S=Police.S(),now=Police.now();if(!S.nextEv)S.nextEv=now+2+Math.random()*3;if(now<S.nextEv||this.lvl()||Pl.in)return;S.nextEv=now+3+Math.random()*5;const h=Env.t;if(h<7||h>=21)return;this.startEvent(pickA(['check','safety','boost','note']))},
 /* ---------- street officers: where they walk and who they talk to ---------- */
 assign(d){const rn=NPC.rn,r=rn(),h=Env.t,day=h>=8&&h<20,duty=this.duty(d);
  const stn=Police.bld.filter(b=>b.site===d.site)[0],shops=NPC.shopsBy[d.site];
  if(stn&&r<(day?.1:.25)){d.pvis=1;NPC.go(d,stn,true);return true}
  if(day&&shops&&r<.3){const s=shops[rn()*shops.length|0];if(NPC.open(s)){d.pvis=rn()<.5?1:0;NPC.go(d,s,!!d.pvis,d.pvis?0:16,8);return true}}
  if(r<(duty==='traffic'?.8:.45)){const J=(Signals.list||[]).filter(j=>Math.hypot(j.cx-d.x,j.cy-d.y)<420);if(J.length){const j=J[rn()*J.length|0];d.gb=null;d.enter=false;NPC.goTo(d,(rn()<.5?j.x0-1:j.x1+1)*TS+8,(rn()<.5?j.y0-1:j.y1+1)*TS+8);d.goal=1;return true}}
  return false},
 chatter(){const cops=NPC.act.filter(d=>d.type==='police'&&d.mode==='norm'&&NPC.clock>=(d.pc||0)&&Math.hypot(d.x-Pl.x,d.y-Pl.y)<320);
  for(const d of cops){const o=NPC.act.find(o=>o!==d&&o.mode==='norm'&&(o.type==='police'||o.type==='civ'||o.type==='shop')&&Math.abs(o.x-d.x)<26&&Math.abs(o.y-d.y)<26);if(!o||Math.random()>.4)continue;
   d.wt=o.wt=4;d.face=NPC.fdir(o.x-d.x,o.y-d.y);o.face=NPC.fdir(d.x-o.x,d.y-o.y);d.em=o.type==='police'?(this.duty(d)==='detective'?'🔎':'💬'):'📝';o.em='💬';d.emt=o.emt=3;d.pc=o.pc2=NPC.clock+40;return}},
 /* ---------- every frame ---------- */
 update(dt){const prison=typeof Prison!=='undefined'&&Prison.on;Police.tickInside(dt);this.hud();if(prison)return;
  this.wanted();this.dispatch(dt);this.tickBust(dt);this.tickScene(dt);this.parking(dt);this.traffic();this.events(dt);
  if((this._t-=dt)>0)return;this._t=1;const S=Police.S();
  this.patrols();this.response();this.suspects();if(this.pcar&&Pl.veh!==this.pcar.c&&!this.canDrive())this.returnCar();this.cases();this.dues();this.manPosts();this.chatter();
  S.held=S.held.filter(x=>x.until>Police.now());
  if(S.attDay!==Ev.day){S.attDay=Ev.day;for(const k in S.att)if(--S.att[k]<=0)delete S.att[k]}
  if(!S.nextBust)S.nextBust=Police.now()+3;
  if(!this.bust&&Police.now()>=S.nextBust&&!this.lvl()&&!Pl.in){const crim=NPC.act.find(d=>d.type==='crim'&&d.mode==='norm'&&!d.story&&!d.fixed&&!d.qmark&&Math.hypot(d.x-Pl.x,d.y-Pl.y)<230&&NPC.act.some(p=>p.type==='police'&&p.mode==='norm'&&Math.hypot(p.x-d.x,p.y-d.y)<200));if(crim&&this.startBust(crim,pickA(['Suspected theft','Outstanding warrant','Causing a disturbance'])))S.nextBust=Police.now()+4+Math.random()*4}},
 afterLoad(){const u=this.units.slice(),p=this.postL.slice();for(const c of u)this.drop(c);for(const o of Dyn.list.filter(o=>['pofficer','ptraffic','pblock'].includes(o.k)))Dyn.remove(o);
  this.reset();this.postL=p;p.forEach(x=>x.o=null);for(let i=Traf.l.length-1;i>=0;i--)if(Traf.l[i].pu)Traf.l.splice(i,1);this.lastL=this.lvl();
  for(const c of Police.S().calls)if(c.st!=='Resolved'&&!c.ev)c.st='Resolved'},
 /* ---------- the phone app ---------- */
 emergency(){if(typeof Prison!=='undefined'&&Prison.on)return toast('No calls from here.');if(this.lvl())return toast('The operator says: "Stay where you are. Officers want a word."');
  const x=Pl.in?Pl.in.dx:Pl.x,y=Pl.in?Pl.in.dy+14:Pl.y;if((this.cd.sos||0)>NPC.clock)return toast('A unit has already been asked for.');this.cd.sos=NPC.clock+60;const threat=NPC.act.find(d=>(d.type==='crim'||d.host)&&d.mode!=='down'&&Math.hypot(d.x-x,d.y-y)<220);
  this.call(threat?'Emergency: threat to the public':'Emergency call',threat?threat.x:x,threat?threat.y:y,'you')},
 phone(ui){const{el,btn,title,body}=ui,S=Police.S(),card=()=>el('div','padding:6px;margin:4px 0;background:rgba(255,255,255,.07);border-radius:8px'),tx=(t,p)=>el('div','font-size:10px;opacity:.85;white-space:pre-line',t,p),bold=(t,p)=>el('div','font-size:12px;font-weight:bold',t,p),wide='width:100%';
  title('Police');const bar=el('div','display:flex;gap:3px;flex-wrap:wrap');for(const[k,n]of[['status','Me'],['fines','Fines'],['report','Report'],['alerts','Alerts'],['places','Stations']])btn((this.pv===k?'● ':'')+n,()=>{this.pv=k},'flex:1;font-size:10px;padding:4px',bar);
  const L=this.lvl(),R=Legal.rsum();
  if(this.pv==='status'){btn('Emergency police call',()=>{Ph.close();this.emergency()},wide+';background:#1f3a9a');
   tx('Wanted: '+(L?'level '+L+' – '+PWL[L]:'not wanted')+'\nStanding: '+Math.round(S.std)+'. '+Police.attitudeTxt()+'\nUnpaid fines: '+mny(Legal.owed())+'\nArrests: '+R.arrests+' · Convictions: '+R.conv+'\nStations visited: '+Object.keys(S.seen).length+' of '+Police.bld.length,card());
   if(S.reasons.length){const c=card();bold('Why police took an interest',c);for(const r of S.reasons.slice(0,5))tx('Day '+(r.d+1)+' · level '+r.lvl+' · '+r.why,c)}}
  else if(this.pv==='fines'){const F=Legal.S().fines,un=F.filter(f=>!f.paid);if(!un.length)tx('You owe nothing.');
   for(const f of un){const c=card();bold(f.id+' · '+mny(f.amt),c);tx(f.why+'\nIssued day '+(f.day+1)+(f.pol?(f.late?' · OVERDUE, late fee added':' · due by day '+(S.due[f.id]+1)):''),c);btn('Pay now',()=>Legal.payFine(f),wide,c)}
   const paid=F.filter(f=>f.paid).slice(-4);if(paid.length){const c=card();bold('Recently paid',c);for(const f of paid)tx(f.id+' · '+f.why+' · '+mny(f.amt),c)}}
  else if(this.pv==='report'){for(const[k,n]of[['theft','Report a theft'],['disturb','Report a disturbance'],['suspect','Report someone suspicious'],['crash','Report a collision']])btn(n,()=>{const at=Pl.in?[Pl.in.dx,Pl.in.dy+14]:null;Police.tell(Police.report(k,at,'phone'))},wide+';margin:2px 0');
   const c=card();bold('Investigations',c);if(!S.inv.length)tx('No open cases.',c);for(const i of S.inv.slice(0,5))tx(Police.caseTxt(i,false),c)}
  else if(this.pv==='alerts'){const d=card();bold('Dispatch',d);if(!S.calls.length)tx('No calls logged.',d);for(const c of S.calls.slice(0,4))tx(c.what+' · '+c.area+' · '+c.st,d);
   const n=card();bold('Notifications',n);if(!S.log.length)tx('Nothing yet.',n);for(const l of S.log.slice(0,8))tx('Day '+(l.d+1)+' · '+l.t,n)}
  else for(const b of Police.near()){const c=card();bold(bName(b),c);tx(PSTN[b.pol].kind+' · '+Police.dist(b)+' tiles',c);btn('Directions',()=>Police.mark(b),'',c)}}};
/* ---------- outside objects ---------- */
const pFig=(g,o,t,o2)=>{const d=o._d||(o._d=o.det===1?Food.look(o.look||0,{sc:'#7a5a4a'}):o.det===2?Food.look(300+o.i,{sc:'#5a4a3a',pc:'#1a2540'}):Food.look(200+o.i,{sc:o.hv?'#c8d828':'#26407a',pc:'#1a2540'}));d.id=o.i;d.x=o.x;d.y=o.y;d.vx=o.mv?40:0;d.anim=t;d.face=o2||(o.mv?NPC.fdir(o.gx-o.x,o.gy-o.y):Math.hypot(Pl.x-o.x,Pl.y-o.y)<60?NPC.fdir(Pl.x-o.x,Pl.y-o.y):'d');DR.npc(g,d,t);
 if(o.det!==1)pBadge(g,o.x,o.y,o.det===2?4:1,o.det===2?'detective':o.hv?'traffic':'patrol',d)};
DR.pofficer=(g,o,t)=>{pFig(g,o,t);if(o.say)fBubble(g,o.x,o.y-25,o.say)};
DR.ptraffic=(g,o,t)=>{o.hv=1;const k=(t/2.4+o.i)%3|0;pFig(g,o,t,['d','l','r'][k]);/* the arm signal */const x=Math.round(o.x),y=Math.round(o.y);if(k){Q(g,'#d8e828',k===1?x-11:x+5,y-13,6,2);Q(g,'#fff',k===1?x-12:x+11,y-14,2,3)}else{Q(g,'#fff',x+4,y-18,2,4)}};
DR.pblock=(g,o,t)=>{const x=Math.round(o.x),y=Math.round(o.y);Q(g,'rgba(0,0,0,.3)',x-24,y+1,48,3);for(let i=-24;i<24;i+=8)Q(g,(i/8)&1?'#f4f4f4':'#d22',x+i,y-7,8,5);Q(g,'#555',x-22,y-2,2,5);Q(g,'#555',x+20,y-2,2,5);if((t*3|0)%2){Q(g,'#2a6aff',x-24,y-12,4,4);Q(g,'#2a6aff',x+20,y-12,4,4)}};
const pChat=(name,line,extra)=>({n:name,a:[E_('Talk',()=>{Police.meet0();panel(name,'"'+line()+'"',[...(extra||[]),['Goodbye',()=>{}]])})]});
AC.pofficer=o=>{if(o.det===1)return{n:'Member of the public',a:[E_('Talk',()=>panel('Member of the public','"I am just telling them what I know."',[['OK',()=>{}]]))]};
 if(o.det===2){const c=o.who;return pChat('Detective',()=>'Case #'+c.id+', '+c.title+'. If you saw something, a desk will take your statement.')}
 if(o.safety)return pChat('Community Officer',()=>'Lock your car, mind the lights, and tell us what you see. '+Police.attitudeTxt(),[['Take a safety leaflet',()=>{const S=Police.S();if(S.leaf!==Ev.day){S.leaf=Ev.day;Police.std(2,'Community event')}toast('Leaflet: keep valuables out of sight.')}]]);
 return pChat('Police Officer',()=>pickA(['Nothing to worry about. Carry on.','Stand back, please.','We have this under control.']))};
AC.ptraffic=o=>pChat('Traffic Officer',()=>pickA(['Green means go, not go faster.','I have seen every excuse for a red light.','Park it off the road and we stay friends.']),[['What are the fines?',()=>{setTimeout(()=>panel('Traffic fines',Object.values(PFINE).map(([a,n])=>n+': '+mny(Math.round(a*Eco.ci()))).join('\n')+'\nPay within 3 days.',[['Close',()=>{}]]),0)}]]);
AC.pblock=o=>({n:'Police Roadblock',a:[E_('Look',()=>toast('Police roadblock. Find another way round.'))]});
/* ---------- hooks: wrap what is already there ---------- */
/* patrol cars obey lights and queue behind traffic when they are not on a call */
{const ts=Traf.step;Traf.step=function(c,dt){if(c.pu&&!c.sir&&!c.park){const em=c.emg,cop=c.cop;c.emg=null;c.cop=false;const red=Transport.red(c);c.emg=em;c.cop=cop;
   if(red||(Traf.blocked(c)===2&&(c.hold+=dt)<4)){c.spd=0;return}if(c.hold>6)c.hold=0}return ts.apply(this,arguments)}}
{const oa=Jail.add;Jail.add=function(k){const n=this.R().length,r=oa.apply(this,arguments);if(this.R().length!==n||PD.heat>0)Ops.reason(JCH[k][0]);return r}}
{const orp=NPC.report;NPC.report=function(x,y){if(!Ops.why||NPC.clock-Ops.whyT>8)Ops.reason('A witness called the police');return orp.apply(this,arguments)}}
{const ou=Law.update;Law.update=function(dt){const h=PD.heat,r=ou.apply(this,arguments);if(PD.heat>h&&Pl.veh)Ops.reason(Math.abs(Pl.veh.spd)*.6>75?'Dangerous speeding':'Running a red light in front of police');return r}}
{const oc=Law.crash;Law.crash=function(o,q){const s=Math.abs(o.spd),r=oc.apply(this,arguments);if(s>=35&&s<=60&&this.policeNear(200))Ops.fine('damage');return r}}
{const ox=Veh.exit;Veh.exit=function(){const o=Pl.veh,r=ox.apply(this,arguments);if(o&&!Pl.veh&&Traf.road(o.x/TS|0,o.y/TS|0))Ops.parked={o,t:0};return r}}
/* a first, small matter can end with a warning instead of a fine */
{const oa=arrestNode;arrestNode=function(d){const S=Police.S();if(!S.met)Police.meet();
  if(Ops.lvl()===1&&!Jail.on&&!Legal.cust&&Jail.days()<1&&!Legal.warrant()&&S.warnDay!==Ev.day&&Police.attitude()>-30){S.warnDay=Ev.day;
   return N('"Hold on a moment. This one is small, so I am giving you a verbal warning. Do not make me regret it."',['Understood, officer.',()=>{PD.heat=0;d.cool=NPC.clock+8;Police.std(1,'Took a warning well');S.log.unshift({d:Ev.day,h:Env.t,t:'Verbal warning received.'});return null}],
    ['"I did nothing."',()=>oa(d)],['Run!',()=>NPC.runAway(d,5)])}
  return oa.apply(this,arguments)}}
{const op=NPC.pick;NPC.pick=function(d,act){if(d.type==='police'&&act==='patrol'&&d.mode==='norm'&&!d.story&&!d.fixed&&!d.qmark&&Ops.assign(d))return;return op.apply(this,arguments)}}
{const oa=NPC.arrive;NPC.arrive=function(d,act){const v=d.type==='police'&&d.pvis&&d.enter;const r=oa.apply(this,arguments);if(v){d.pvis=0;d.inU=this.clock+12+Math.random()*25}return r}}
/* rank shown on the person and in conversation */
{const od=DR.npc;DR.npc=function(g,d,t){const r=od.apply(this,arguments);if(d.type==='police'&&d.mode!=='down'&&d.on)pBadge(g,d.x,d.y,Ops.rank(d),Ops.duty(d),d);return r}}
{const og=Dlg.go;Dlg.go=function(n){const r=og.apply(this,arguments);const d=this.d;if(d&&d.type==='police'&&NPC.all[d.id]===d)$('dnm').textContent=$('dnm').textContent.replace(NT.police.l,PRANK[Ops.rank(d)]);return r}}
{const ot=topNode;topNode=function(d){const n=ot.apply(this,arguments);if(NPC.all[d.id]!==d)return n;const add=(...c)=>n.c.splice(Math.max(0,n.c.length-1),0,...c),back=['Back',()=>topNode(d)],S=Police.S();
  if(d.type==='police'){Police.meet0();const k=Ops.rank(d),g=k>=6?3:k>=4?2:k===3?1:0;if(!d.mem.hit&&d.lik>-20&&PD.heat<=0)n.t=(Police.attitude()<=-30?'I know your face. ':'')+PSAY[g][PPERS[d.id%4]][(d.id+d.mem.met)%3];
   add(['Any investigations going on?',()=>{const c=S.inv.find(c=>c.status==='open'&&!c.you);return N(c?(Ops.duty(d)==='detective'||k>=4?'"'+c.det+' has case #'+c.id+': '+c.title+'. '+(c.clues[c.clues.length-1]||'Early days.')+'"':'"I hear there is something about '+c.title.toLowerCase()+'. Ask a detective."'):'"Nothing I can talk about."',back)}],
     ['Where is the nearest station?',()=>{const b=Police.near()[0];if(b)Police.mark(b);return N(b?'"'+bName(b)+', '+Police.dist(b)+' tiles to the '+Ev.dir(b.dx,b.dy)+'. I have marked it for you."':'"Keep walking."',back)}])}
  else if(d.type==='civ'||d.type==='shop'){const c=S.inv.find(c=>c.status==='open'&&!c.you&&Math.hypot(c.x-d.x,c.y-d.y)<320);if(c)add(['Did you see what happened round here?',()=>N('"'+['I heard it, mostly. The police have been asking.','A detective took my number. '+(c.clues[0]||''),'Something about '+c.title.toLowerCase()+'. I did not get involved.'][d.id%3]+'"',back)])}
  return n}}
/* the officer on shift can arrest suspects in the street */
{const oc=AC.npc;AC.npc=function(o){const r=oc.apply(this,arguments);if(r&&Ops.onDuty()&&Ops.wanted_(o))r.a=[E_('Arrest',()=>Ops.arrestBy(o)),...r.a.filter(q=>q[0]!=='E')];return r}}
{const ot=Jobs.targets;Jobs.targets=function(){const a=ot.apply(this,arguments);if(Ops.sus&&Ops.sus.d.on)a.push([Ops.sus.d.x,Ops.sus.d.y,'Suspect','#ff5a4a']);return a}}
/* pool vehicles: your own force's car, so no road tickets, lights and siren on H, and it is theft if you have left the job */
{const oe=Veh.enter;Veh.enter=function(o){if(o.police&&!Ops.canDrive()){Jail.add('cartheft');NPC.report(Pl.x,Pl.y);o.co=0;o.police=0;o.siren=o.sir=false}return oe.apply(this,arguments)}}
{const oh=Aud.horn;Aud.horn=function(o){if(o&&o.police&&o===Pl.veh){if(!(this.pt>Date.now())){this.pt=Date.now()+300;o.siren=o.sir=!o.siren}return}return oh.apply(this,arguments)}
 const os=Aud.siren;Aud.siren=function(on){return os.call(this,on||!!(Pl.veh&&Pl.veh.police&&Pl.veh.siren))}}
{const ou=Law.update;Law.update=function(dt){if(Pl.veh&&Pl.veh.police)return;return ou.apply(this,arguments)}}
{const ac=AC.car;AC.car=function(o){const r=ac.apply(this,arguments);if(o.police&&Ops.pcar&&Ops.pcar.c===o){r.n='Police '+r.n.replace('Police ','');r.a=[r.a[0],R_('Return to the car park',()=>Ops.returnCar())]}return r}}
/* arrested away from a station: you are driven there before booking */
{const ob=Legal.booking;Legal.booking=function(c,d,loc){const args=arguments;if(Pl.in&&Pl.in.pol)return ob.apply(this,args);Ops.ride(d||{name:'The officer'},()=>ob.apply(Legal,args))}}
/* ---------- wiring ---------- */
{const oup=Jobs.update;Jobs.update=function(dt){const r=oup.apply(this,arguments);try{Ops.update(dt)}catch(e){console.warn('police',e)}return r}}
{const og=genWorld;genWorld=function(){PLS.S=Police.fresh();Police.actors=[];Police.bld=[];Ops.reset();const r=og.apply(this,arguments);try{Police.gen();Ops.gen()}catch(e){console.warn('police gen',e)}return r}}
Save.ROOTS.push(['Police',()=>PLS.S]);
{const oa=Save.apply;Save.apply=function(){const r=oa.apply(this,arguments);try{Police.afterLoad1();Ops.afterLoad()}catch(e){console.warn('police load',e)}return r}}
