'use strict';
/* ===== JOB TASKS (part 1: driving + courier jobs) – each job has its own mechanic ===== */
{const J=Jobs,pk=a=>a[NPC.rn()*a.length|0],slow=()=>Pl.veh&&Math.abs(Pl.veh.spd)<30,tl=px=>px/TS;
 /* ---- Delivery driver: load parcels at the depot, then a chain of timed drop-offs ---- */
 JT.delivery={begin(sh){sh.data={stops:[],n:0};this.depot(sh)},
  depot(sh){const b=sh.b,sp=J.doorSpot(b),d=sh.data;d.stops=[];J.task(sh,{label:'Go to the depot and load parcels',tx:sp[0],ty:sp[1]});
   const load=()=>{if(Pl.veh)return toast('Get out of the vehicle to load parcels.');J.work('Loading parcels...',2,()=>{const n=3+(J.lvl('delivery')>2?1:0)+(J.lvl('delivery')>4?1:0);let px=b.dx,py=b.dy;
     for(let i=0;i<n;i++){const s=J.pickB(q=>q!==b&&!d.stops.some(z=>z.b===q),px,py,10+i*3,48);if(!s)break;d.stops.push({b:s,leg:Math.hypot(s.dx-px,s.dy-py),shop:s.ec==='retail'});px=s.dx;py=s.dy}
     J.drop(sh,o);toast('📦 '+d.stops.length+' parcels loaded. Deliver them – a vehicle helps!');this.next(sh)})};
   const o=J.wobj(sh,{x:sp[0],y:sp[1],sub:'pkg',name:'Parcel Bay',El:'Load parcels',E:load})},
  next(sh){const d=sh.data,b=sh.b;if(!d.stops.length){const sp=J.doorSpot(b);J.task(sh,{label:'Return to the depot (run complete)',tx:sp[0],ty:sp[1]});
    const o=J.wobj(sh,{x:sp[0],y:sp[1],sub:'pkg',name:'Depot',El:'Clock the run in',E:()=>fin(),Rl:'Clock the run in',R:()=>{if(slow())fin();else toast('Stop the vehicle first')}});
    const fin=()=>{J.drop(sh,o);J.pay(sh,18,10,'Run complete');this.depot(sh)};return}
   const s=d.stops[0],sp=J.doorSpot(s.b),t=J.task(sh,{label:'Deliver parcel to '+bName(s.b)+(s.shop?' (restocks shelves)':'')+' · '+d.stops.length+' left',tx:sp[0],ty:sp[1],tl:s.leg/45+35});
   const go=()=>{const late=t.late||t.el>t.tl;let p=8+s.leg/TS*.7;if(late)p*=.5;else p+=4;if(s.shop){const n=Eco.resupply(s.b,6);p+=n?6:0;if(n)toast('🛒 '+bName(s.b)+' restocked ('+n+' items)')}J.st.deliv++;d.stops.shift();J.drop(sh,o);J.pay(sh,p,8+(s.shop?3:0),'Parcel delivered'+(late?' (late)':''));this.next(sh)};
   const o=J.wobj(sh,{x:sp[0],y:sp[1],sub:'pkg',name:'Delivery: '+bName(s.b),El:'Deliver parcel',E:go,Rl:'Deliver parcel',R:()=>{if(slow())go();else toast('Stop the vehicle first')}})}};
 /* ---- Taxi: wait for fares, collect passengers by car, drive them, tips depend on smoothness ---- */
 const CHAT=['"Nice weather, isn\'t it?"','"Could you hurry a little?"','"I love this town."','"Mind the potholes!"','"First time in a cab with a view like this."'];
 JT.taxi={begin(sh){sh.data={ride:null,need:false,pax:null,wt:0};this.wait(sh)},
  wait(sh){const d=sh.data;if(!Pl.veh){d.need=true;J.task(sh,{label:'Get into a vehicle (E next to a car) to start taking fares'});return}d.need=false;
   const sp=J.spotNear(Pl.x,Pl.y,240,640,t=>t===T.WALK||t===T.CONC);if(!sp){d.wt=3;J.task(sh,{label:'Looking for passengers...'});return}
   const dest=J.pickB(()=>true,sp[0],sp[1],16,50);if(!dest){d.wt=3;return}const nm=pk(FN),dist=Math.hypot(dest.dx-sp[0],dest.dy-sp[1]);
   J.task(sh,{label:'Pick up '+nm+' (waiting nearby)',tx:sp[0],ty:sp[1]});
   d.pax=J.wobj(sh,{x:sp[0],y:sp[1],sub:'pax',name:nm+' (passenger)',El:'Wave',E:()=>toast('"'+nm+'": Taxi! Pull up next to me!"'),Rl:'Pick up passenger',R:()=>{if(!slow())return toast('Slow down to pick up '+nm);if(Math.hypot(Pl.x-sp[0],Pl.y-sp[1])>46)return toast('Pull up closer to '+nm);
     J.drop(sh,d.pax);d.pax=null;const v=Pl.veh,ty=Veh.t(v),fare=6+dist/TS*.6;d.ride={nm,dest,fare,hp0:v.hp,hpMax:ty.hp,out:0,ch:6,eta:dist/48+25,tx:Env.t};
     const dp=J.doorSpot(dest,0);J.task(sh,{label:'Drive '+nm+' to '+bName(dest),tx:dp[0],ty:dp[1],tl:d.ride.eta});toast('🚕 '+nm+' gets in.');
     const od=J.wobj(sh,{x:dp[0],y:dp[1],sub:'pkg',name:'Drop-off: '+bName(dest),Rl:'Drop off '+nm,R:()=>{if(!slow())return toast('Stop to let '+nm+' out');if(Pl.veh&&Math.hypot(Pl.x-dp[0],Pl.y-dp[1])>46)return toast('Closer to the entrance, please');
      const r=d.ride,t=sh.task,loss=Math.max(0,(r.hp0-Pl.veh.hp)/r.hpMax),rate=Math.max(0,1-loss*3-(t.el>t.tl?.4:0)),tip=r.fare*(.1+.3*rate)*(Veh.t(Pl.veh).n==='Taxi'?1.15:1);
      J.drop(sh,od);d.ride=null;J.st.fares++;J.pay(sh,r.fare+tip,10+Math.round(rate*5),'Fare: '+r.nm+(rate>.8?' (5★ tip!)':''));setTimeout(()=>{},0);this.wait(sh)}})}})},
  tick(sh,dt){const d=sh.data;if(d.need&&Pl.veh)this.wait(sh);if(d.wt>0){d.wt-=dt;if(d.wt<=0)this.wait(sh)}
   if(d.ride){const r=d.ride;if(!Pl.veh){r.out+=dt;if(r.out>20){toast('💢 '+r.nm+' got fed up and walked away.');d.ride=null;sh.objs.slice().forEach(o=>J.drop(sh,o));this.wait(sh)}}else{r.out=0;r.ch-=dt;if(r.ch<=0){r.ch=12+NPC.rn()*10;toast(r.nm+': '+pk(CHAT))}}}
   else if(!d.need&&!Pl.veh&&!d.pax){d.need=true;J.task(sh,{label:'Get into a vehicle to keep taking fares'})}
   if(d.pax&&Math.hypot(Pl.x-d.pax.x,Pl.y-d.pax.y)>900){J.drop(sh,d.pax);d.pax=null;this.wait(sh)}}};
 /* ---- Truck driver: needs a van/pickup, long hauls with a backhaul, cargo damage cuts pay ---- */
 const isTruck=()=>{if(!Pl.veh)return false;const t=Veh.t(Pl.veh);return t.cls==='van'||t.cls==='truck'||t.n==='Pickup Truck'};
 JT.truck={begin(sh){sh.data={a:sh.b,dest:null,leg:0,phase:'veh',cargo:null};this.setup(sh)},
  setup(sh){const d=sh.data;if(!isTruck()){d.phase='veh';J.task(sh,{label:'Drive a Delivery Van or Pickup Truck (company ones are parked at depots)'});return}
   d.phase='load';const sp=J.doorSpot(d.a);J.task(sh,{label:'Load cargo at '+bName(d.a),tx:sp[0],ty:sp[1]});
   const o=J.wobj(sh,{x:sp[0],y:sp[1],sub:'pkg',name:'Freight Bay',Rl:'Load cargo',R:()=>{if(!isTruck())return toast('You need a Delivery Van or Pickup Truck.');if(!slow())return toast('Stop the truck to load.');if(Math.hypot(Pl.x-sp[0],Pl.y-sp[1])>50)return toast('Back up closer to the bay.');
     if(Pl.veh.fuel<Veh.t(Pl.veh).fuel*.2)toast('⚠ Low fuel for a long haul!');J.drop(sh,o);const dst=J.pickB(q=>(q.n==='Warehouse'||q.n==='Factory')&&q!==d.a,d.a.dx,d.a.dy,55,120)||J.pickB(q=>q!==d.a,d.a.dx,d.a.dy,40,120);if(!dst)return;
     d.cargo={hp0:Pl.veh.hp,mx:Veh.t(Pl.veh).hp};d.dest=dst;d.leg=Math.hypot(dst.dx-d.a.dx,dst.dy-d.a.dy);this.haul(sh,dst,1)}})},
  haul(sh,dst,full){const d=sh.data,dp=J.doorSpot(dst);d.phase='haul';J.task(sh,{label:(full===1?'Haul cargo to ':'Return load to ')+bName(dst),tx:dp[0],ty:dp[1],tl:d.leg/50+70});
   const o=J.wobj(sh,{x:dp[0],y:dp[1],sub:'pkg',name:'Unloading Bay',Rl:'Unload cargo',R:()=>{if(!slow())return toast('Stop the truck to unload.');if(Math.hypot(Pl.x-dp[0],Pl.y-dp[1])>50)return toast('Back up closer to the bay.');
    const t=sh.task,integ=Math.max(.3,1-(d.cargo.hp0-Pl.veh.hp)/d.cargo.mx*2.5),late=t.el>t.tl;let p=(25+d.leg/TS*.5)*integ*(late?.7:1)*(full===1?1:.6);J.drop(sh,o);J.st.deliv++;J.pay(sh,p,16,'Freight '+(integ<.9?'(damaged '+Math.round((1-integ)*100)+'%)':'(intact)'));
    if(full===1){d.cargo.hp0=Pl.veh.hp;const a=d.a;d.a=dst;this.haul(sh,a,0);d.a=a}else this.setup(sh)}})},
  tick(sh){const d=sh.data;if(d.phase==='veh'&&isTruck())this.setup(sh)}};
 /* ---- Courier: envelopes on foot, streak multiplier ---- */
 JT.courier={begin(sh){sh.data={streak:0};this.pickup(sh)},
  pickup(sh){const d=sh.data,b=J.pickB(q=>q.ec||q.n==='Office',Pl.x,Pl.y,6,28);if(!b)return J.end('No work available');const sp=J.doorSpot(b,-13);J.task(sh,{label:'Collect an envelope at '+bName(b)+(d.streak?'  (streak ×'+d.streak+')':''),tx:sp[0],ty:sp[1]});
   const o=J.wobj(sh,{x:sp[0],y:sp[1],sub:'env',name:'Envelope: '+bName(b),El:'Collect envelope',E:()=>J.work('Collecting...',.8,()=>{J.drop(sh,o);this.deliver(sh,b)})})},
  deliver(sh,from){const d=sh.data,to=J.pickB(q=>q!==from,from.dx,from.dy,14,42);if(!to)return this.pickup(sh);const dist=Math.hypot(to.dx-from.dx,to.dy-from.dy),sp=J.doorSpot(to);const t=J.task(sh,{label:'RUSH: deliver to '+bName(to),tx:sp[0],ty:sp[1],tl:dist/80+18});
   const o=J.wobj(sh,{x:sp[0],y:sp[1],sub:'env',name:'Deliver: '+bName(to),El:'Hand over envelope',E:()=>{const ok=t.el<=t.tl;if(ok)d.streak=Math.min(6,d.streak+1);else d.streak=0;const p=(9+dist/TS*.75)*(1+Math.min(.9,d.streak*.15))*(ok?1:.5);J.drop(sh,o);J.st.deliv++;J.pay(sh,p,7,ok?'Express delivery'+(d.streak>1?' ×'+d.streak:''):'Late delivery');this.pickup(sh)}})}};
}
