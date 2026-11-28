'use strict';
/* ===== VEHICLE MISSIONS (built, but switched OFF until the general missions stage). VM.on=false: nothing is offered in the game. =====
   Each kind builds a mission description from the existing world: pickup/dropoff sites, a required vehicle class, a reward scaled by the
   economy (Eco.ci) and distance, and a time limit. VM.gen(kind) only returns data; VM.begin(m) would hand it to the mission system. */
const VM={on:false,kinds:{
 taxi:{n:'Taxi passenger',cls:['car'],w:1.0,desc:'Pick up a passenger and drive them to their destination.'},
 package:{n:'Package delivery',cls:['car','van','moto'],w:.9,desc:'Deliver a package across town before the deadline.'},
 freight:{n:'Truck transport',cls:['truck'],w:1.6,desc:'Haul a load to another settlement.'},
 repair:{n:'Vehicle repair job',cls:['car','van'],w:.6,desc:'Collect a broken-down car and bring it to the garage.'},
 challenge:{n:'Driving challenge',cls:['car'],w:1.2,desc:'Reach the checkpoint without crashing before time runs out.'},
 collect:{n:'Vehicle collection',cls:['car','van','truck'],w:1.4,desc:'Collect a vehicle from one site and deliver it to another.'},
 escort:{n:'Transport an NPC',cls:['car','van','bus'],w:1.0,desc:'Drive a person safely to where they need to go.'},
 business:{n:'Business delivery',cls:['van','truck'],w:1.2,desc:'Deliver stock from a depot to a shop.'}},
 gen(kind){const k=this.kinds[kind];if(!k)return null;const S=World.sites,a=S[NPC.rn()*S.length|0];let b=a,g=0;while((b===a||Math.hypot(a.x-b.x,a.y-b.y)<20)&&g++<40)b=S[NPC.rn()*S.length|0];
  const d=Math.hypot(a.x-b.x,a.y-b.y);return{kind,title:k.n,desc:k.desc,from:{x:a.x*TS,y:a.y*TS,n:a.n},to:{x:b.x*TS,y:b.y*TS,n:b.n},cls:k.cls,reward:Math.round((20+d*.9)*k.w*Eco.ci()),limit:Math.round(60+d*2.2),dist:Math.round(d)}},
 begin(m){if(!this.on)return false;/* hands over to the mission system once the missions stage exists */Jobs.wp=m.from;return true}};
