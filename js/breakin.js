'use strict';
/* ===== BREAKING IN: parked trucks and motorbikes are locked; stopped ones in traffic can be taken =====
   Parked cars, vans, pickups, trucks, tractors, construction vehicles, motorbikes and scooters (not owned, not company vehicles) are usually locked.
   E on one opens "Break in": pick the lock (timing game, 3 pins), force it with a Crowbar, or smash the window (hurts, loud).
   A truck or motorbike that is stopped in traffic can be taken too: E pulls the driver out. Taking either counts as car theft, as before. */
const Brk={
 rough(o){try{Veh.init(o);const t=Veh.t(o);return t.cls==='moto'||t.cls==='truck'||t.cls==='van'||t.cls==='constr'||t.cls==='tractor'||t.n==='Pickup Truck'}catch(e){return false}},
 locked(o){if(!o||o.own||o.co||o.k!=='car'||o.lk===0||o.hp<=0)return false;try{Veh.init(o)}catch(e){}if(o.lk==null)o.lk=hash(o.x|0,o.y|0,905)<.85?1:0;return o.lk===1},
 witnessed(){try{if(typeof Law!=='undefined'&&Law.witnesses(140)){NPC.report(Pl.x,Pl.y);toast('Someone saw you!')}}catch(e){}},
 open(o){o.lk=0;toast('🔓 The '+Veh.t(o).n+' is open.')},
 alarm(o){PD.heat=Math.max(PD.heat,1);toast('🚨 The alarm goes off!');this.witnessed()},
 menu(o){const t=Veh.t(o),crow=typeof hasItem==='function'&&hasItem('crowbar'),ch=[];
  ch.push(['Pick the lock (timing game)',()=>{setTimeout(()=>this.pick(o,crow),150);return null}]);
  if(crow)ch.push(['Force it with the Crowbar',()=>{PD.heat=Math.max(PD.heat,1);this.open(o);this.witnessed();return null}]);
  ch.push(['Smash the window (hurts, loud)',()=>{try{damage(6)}catch(e){}PD.heat=Math.max(PD.heat,2);this.open(o);this.witnessed();return null}]);
  ch.push(['Leave it',()=>null]);
  panel('🔒 Locked '+t.n,'The doors are locked.'+(crow?' You have a Crowbar.':' A Crowbar (hardware store) makes it quick.')+' Picking the lock is quiet but one slip sets off the alarm.',ch)},
 pick(o,crow){if(typeof Climb==='undefined'||Climb.on)return;
  Climb.start({w:crow?.34:.28,freeze:1,x:{title:'🔓 PICK THE LOCK',help:'Press <b>SPACE</b> (or click PICK) while the marker is in the <b style="color:#7be07b">green</b>. Set all 3 pins to open it. One slip sets off the alarm.',icon:'🔑',btn:'PICK (SPACE)',esc:'Esc: give up',win:'Click! The lock opens.',grip:'Pin set!',fail:'Slip! The alarm goes off!',cancel:'You give up on the lock.'},
   win:()=>this.open(o),fail:()=>this.alarm(o)})},
 /* a stopped truck or motorbike in traffic: pull the driver out and take it */
 stopped(c){if(!c||Math.abs(c.spd||0)>3||c.emg||c.sir)return false;const t=VT[c.vt!=null?c.vt:c.v%6];return !!t&&(t.cls==='moto'||t.cls==='truck'||t.cls==='van'||t.cls==='constr'||t.cls==='tractor'||t.n==='Pickup Truck')},
 jack(c){if(!this.stopped(c)){toast('It is moving. Wait until it stops.');return}const i=Traf.l.indexOf(c);if(i<0)return;const vt=c.vt!=null?c.vt:c.v%6;
  Traf.l.splice(i,1);const o=World.addProp('car',c.x,c.y,c.v);o.vt=vt;o.col=c.col;o.fr=c.fr;o.ang=Math.atan2(DY[c.dir],DX[c.dir]);o.spd=0;o.lk=0;
  if(c.d){try{if(NPC.on(c.d,c.x+(DX[c.dir]?0:10),c.y+(DY[c.dir]?0:10)))NPC.runAway(c.d,6)}catch(e){}}
  PD.heat=Math.max(PD.heat,2);toast('You haul the driver out of the '+VT[vt].n+'!');Veh.enter(o)}};
/* every way into a vehicle goes through Veh.enter, so locked ones always ask first */
{const oe=Veh.enter;Veh.enter=function(o){if(Brk.locked(o)){Brk.menu(o);return}return oe.apply(this,arguments)}}
{const ac=AC.car;AC.car=function(o){const r=ac(o);try{if(Brk.locked(o)){r.n='🔒 '+r.n;r.a[0]=E_('Break in',()=>Veh.enter(o))}}catch(e){}return r}}
AC.tcar=o=>({n:Veh.name(o)+' (stopped)',a:[E_('Take it (pull the driver out)',()=>Brk.jack(o))]});
/* stopped trucks and bikes in traffic can be picked as the thing you are looking at: lend them to the normal search for a moment */
{const os=scanCand;scanCand=function(){let add=[];try{if(!Pl.veh&&!Pl.in&&typeof Traf!=='undefined')for(const c of Traf.l)if(Math.abs(c.x-Pl.x)<40&&Math.abs(c.y-Pl.y)<40&&Brk.stopped(c))add.push(c)}catch(e){}
 for(const c of add)Dyn.list.push(c);try{return os.apply(this,arguments)}finally{for(const c of add){const i=Dyn.list.lastIndexOf(c);if(i>=0)Dyn.list.splice(i,1)}}}}
