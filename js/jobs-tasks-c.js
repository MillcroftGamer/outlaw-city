'use strict';
/* ===== JOB TASKS (part 3: outdoor site jobs – construction, mechanic, security, farmer, owner) ===== */
{const J=Jobs,pk=a=>a[NPC.rn()*a.length|0],hrs=()=>Ev.day*24+Env.t,
 hasHammer=()=>{try{return(JSON.stringify(PD.eq)+JSON.stringify(PD.inv)).toLowerCase().includes('hammer')}catch(e){return false}},
 ground=t=>t===T.GRASS||t===T.DIRT||t===T.CONC||t===T.WALK;
 /* ---- Construction: go to a site, haul bricks, mix cement, hammer the frame ---- */
 JT.construction={begin(sh){sh.data={};this.site(sh)},
  /* the brick pile, mixer and wall frame sit at fixed offsets around the site: all three must be on open ground, not inside or behind a building, and in sight of the site centre */
  /* every tile you can walk to from the employer's door (flood fill, 50 tiles out) */
  reach(b){const set=new Set(),s0=NPC.nearPass(b.dx,b.dy,6);if(!s0)return null;const sx=s0[0]/TS|0,sy=s0[1]/TS|0,q=[sx+sy*W];set.add(q[0]);for(let h=0;h<q.length&&h<16000;h++){const v=q[h],x=v%W,y=v/W|0;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy;if(nx<2||ny<2||nx>=W-2||ny>=H-2||Math.abs(nx-sx)>50||Math.abs(ny-sy)>50)continue;const k=nx+ny*W;if(set.has(k)||NPC.ps(nx,ny)!==1)continue;set.add(k);q.push(k)}}return set},
  /* a straight line from a to b with nothing solid in the way */
  clear(ax,ay,bx,by){const n=Math.ceil(Math.hypot(bx-ax,by-ay)/3);for(let k=1;k<n;k++){const x=ax+(bx-ax)*k/n,y=ay+(by-ay)*k/n;if(World.hit(x-3,y-3,6,6))return false}return true},
  /* strict: the whole work area is an open lot (no building or fence in it or hugging it). loose: just the objects themselves are fine. */
  okSite(q,rs,strict){const at=(x,y)=>(x/TS|0)+(y/TS|0)*W;if(rs&&!rs.has(at(q[0],q[1])))return false;if(strict&&World.hit(q[0]-62,q[1]-36,124,64))return false;
   for(const[ox,oy]of[[-36,8],[34,8],[0,-6]]){const x=q[0]+ox,y=q[1]+oy;if(rs&&!rs.has(at(x,y)))return false;if(!ground(World.tileAt(x/TS|0,y/TS|0)))return false;if(!Disc.free(x,y,16,16))return false;if(World.hit(x-6,y-8,12,8))return false;if(!this.clear(q[0],q[1]-4,x,y-4))return false}return true},
  site(sh){const d=sh.data;let sp=null;const rs=this.reach(sh.b);for(let k=0;k<90&&!sp;k++){const q=J.spotNear(sh.b.dx,sh.b.dy,260,560,ground);if(q&&this.okSite(q,rs,true))sp=q}for(let k=0;k<60&&!sp;k++){const q=J.spotNear(sh.b.dx,sh.b.dy,260,560,ground);if(q&&this.okSite(q,rs,false))sp=q}if(!sp)sp=J.spotNear(sh.b.dx,sh.b.dy,260,560,ground);if(!sp){J.task(sh,{label:'No site available – wait'});d.w=3;return}d.c=sp;d.step=0;d.carry=0;d.bricks=3;
   J.task(sh,{label:'Travel to the building site',tx:sp[0],ty:sp[1]});d.os=[];const arr=J.wobj(sh,{x:sp[0],y:sp[1],sub:'site',name:'Building Site',El:'Start work',E:()=>{J.drop(sh,arr);this.build(sh)}})},
  build(sh){const d=sh.data,[cx,cy]=d.c;d.step=1;
   const pile=J.wobj(sh,{x:cx-36,y:cy+8,sub:'bricks',name:'Brick Pile',El:'Carry bricks',E:()=>{if(d.carry)return toast('Already carrying bricks.');J.work('Loading bricks...',1.2,()=>{d.carry=1;toast('🧱 Carry the bricks to the wall frame.')},4)}});
   const mix=J.wobj(sh,{x:cx+34,y:cy+8,sub:'mixer',name:'Cement Mixer',El:'Mix cement',E:()=>{if(d.cem)return toast('Cement is ready – use it on the wall.');J.work('Mixing cement...',2,()=>{d.cem=1;toast('Cement ready.')},4)}});
   const wall=J.wobj(sh,{x:cx,y:cy-6,sub:'wall',name:'Wall Frame ('+d.bricks+' left)',El:'Lay bricks',E:()=>{if(!d.carry)return toast('Fetch bricks from the pile.');if(!d.cem)return toast('Mix some cement first.');
    const sp=hasHammer()?1.4:2.6;J.work('Hammering the frame...'+(hasHammer()?'':' (slow without a hammer)'),sp,()=>{d.carry=0;d.cem=0;d.bricks--;wall.name='Wall Frame ('+d.bricks+' left)';J.pay(sh,7,6,'Wall section built');if(d.bricks<=0){[pile,mix,wall].forEach(o=>J.drop(sh,o));J.pay(sh,16,10,'Site complete');this.site(sh)}},7)}});
   J.task(sh,{label:'Build the wall: bricks + cement, then lay them',tx:cx,ty:cy});sh.task.hide=false},
  tick(sh,dt){const d=sh.data;if(d.w>0){d.w-=dt;if(d.w<=0)this.site(sh)}if(d.step===1&&sh.task&&sh.task.tx!=null)sh.task.label=!d.carry?'Fetch bricks from the pile':!d.cem?'Mix cement':'Lay the bricks on the wall ('+d.bricks+' left)'}};
 /* ---- Mechanic: find the broken car, inspect, fit the right part ---- */
 const PARTS=[['Battery','The engine will not turn over.'],['Spark plugs','It misfires and stalls.'],['Brake pads','The brakes are squealing and weak.'],['Radiator hose','Steam is pouring from the bonnet.']];
 JT.mechanic={begin(sh){sh.data={};this.req(sh)},
  req(sh){const d=sh.data,sp=J.spotNear(sh.b.dx,sh.b.dy,200,520,t=>t===T.WALK||t===T.CONC||t===T.ROAD);if(!sp){d.w=3;J.task(sh,{label:'Waiting for a repair request'});return}
   const nm=pk(FN),f=pk(PARTS);d.f=f;J.task(sh,{label:'Repair request from '+nm+': find the broken-down car',tx:sp[0],ty:sp[1]});
   const car=J.wobj(sh,{x:sp[0],y:sp[1],sub:'brokencar',name:nm+'\'s Broken Car',w:22,h:14,El:'Inspect the car',E:()=>J.work('Diagnosing...',2,()=>{
    const opts=PARTS.slice().sort(()=>NPC.rn()-.5);const n=N('Diagnosis: '+f[1]+' Which part should you fit?',...opts.map(p=>[p[0],()=>{if(p!==f)return N('That did not fix it. Wrong part – you wasted time.',['Inspect again',()=>null]);
     J.drop(sh,car);J.timing('Repair: hit the green zone!',3,sc=>{J.pay(sh,15+sc*14,10+Math.round(sc*6),sc>=.66?'Repair complete':'Patched up (rough)');this.req(sh)});return N('Right part! Time to fit it.',['Start repair',()=>null])}]));panel('Mechanic',n.t,n.c)})})},
  tick(sh,dt){const d=sh.data;if(d.w>0){d.w-=dt;if(d.w<=0)this.req(sh)}}};
 /* ---- Security: walk the checkpoints, then catch trespassers ---- */
 JT.security={begin(sh){sh.data={i:0,n:0,t:25};this.cp(sh,0)},
  cp(sh,i){const d=sh.data,b=sh.b,P=[[-46,26],[46,26],[46,-30],[-46,-30]];d.i=i;const p=P[i%4],x=b.dx+p[0],y=b.dy+p[1];
   J.task(sh,{label:'Patrol checkpoint '+(i%4+1)+' of 4',tx:x,ty:y});const o=J.wobj(sh,{x,y,sub:'cp',name:'Checkpoint '+(i%4+1),El:'Check in',E:()=>J.work('Checking the area...',1.6,()=>{J.drop(sh,o);J.pay(sh,5,4,'Checkpoint ' + (i%4+1));if(i%4===3){d.n++}this.cp(sh,i+1)})})},
  tick(sh,dt){const d=sh.data;if(d.tr){d.tr.t-=dt;if(d.tr.t<=0){J.drop(sh,d.tr.o);d.tr=null;toast('The trespasser got away.');d.t=30}return}
   d.t-=dt;if(d.t<=0){const b=sh.b,x=b.dx+(NPC.rn()<.5?-60:60),y=b.dy+10+NPC.rn()*20;d.t=40;const o=J.wobj(sh,{x,y,sub:'tres',name:'Trespasser',El:'Confront',E:()=>J.timing('Escort them out: keep calm!',2,sc=>{J.drop(sh,o);d.tr=null;J.pay(sh,sc>=.5?22:8,10,sc>=.5?'Trespasser removed':'Trespasser fled');d.t=45})});d.tr={o,t:50};toast('🚨 A trespasser has been spotted near '+bName(b)+'!')}}};
 /* ---- Farmer: till, sow, water, wait for growth, harvest, deliver ---- */
 JT.farmer={begin(sh){sh.data={pl:[],car:0};const b=sh.b;for(let i=0;i<4;i++){const sp=J.spotNear(b.dx,b.dy,50+i*6,130,ground);if(sp)this.plot(sh,sp,i)}J.task(sh,{label:'Tend the crop plots',tx:b.dx,ty:b.dy})},
  plot(sh,sp,i){const d=sh.data,p={s:0,g:0};d.pl.push(p);p.o=J.wobj(sh,{x:sp[0],y:sp[1],sub:'plot',name:'Crop Plot '+(i+1),El:'Work the plot',E:()=>{
    if(p.s===0)J.work('Tilling...',1.6,()=>{p.s=1;toast('Tilled. Sow seeds next.')},3);
    else if(p.s===1)J.work('Sowing...',1.2,()=>{p.s=2;toast('Sown. Water it.')},2);
    else if(p.s===2)J.work('Watering...',1.2,()=>{p.s=3;p.g=hrs();J.pay(sh,3,3,'Crop planted');toast('Growing – ready in about 2 game hours.')},2);
    else if(p.s===3)toast('Still growing…');
    else if(p.s===4)J.work('Harvesting...',1.6,()=>{p.s=5;d.car++;toast('🌾 Harvested! Deliver to the farmhouse ('+d.car+' crates).')},4)}})},
  tick(sh){const d=sh.data;for(const p of d.pl){if(p.s===3&&hrs()-p.g>=2){p.s=4;p.o.name='Ripe Crop';toast('🌾 A crop is ready to harvest.')}if(p.s===5){p.s=0;p.o.name='Crop Plot'}}
   const rdy=d.pl.some(p=>p.s===4);sh.task.label=d.car?'Deliver the harvest to the farmhouse':rdy?'Harvest the ripe crops':'Till, sow and water the plots';
   if(d.car&&Math.hypot(Pl.x-sh.b.dx,Pl.y-sh.b.dy)<30&&!Pl.in){const n=d.car;d.car=0;J.pay(sh,14*n,8*n,'Harvest delivered ('+n+')');if(Eco.resupply)for(const b of World.blds)if(b.biz==='grocery'&&b.ec&&Math.hypot(b.dx-sh.b.dx,b.dy-sh.b.dy)<500)Eco.resupply(b,2*n)}}};
 /* ---- Business owner: do the rounds – inspect each business (restocks), then collect profits ---- */
 JT.owner={begin(sh){sh.data={i:0,ph:0};this.next(sh)},
  next(sh){const d=sh.data,O=Biz.owned();if(!O.length){J.task(sh,{label:'You own no businesses – buy one first'});d.w=3;return}
   const b=O[d.i++%O.length],sp=J.doorSpot(b);J.task(sh,{label:'Do the rounds: visit '+bName(b),tx:sp[0],ty:sp[1]});
   const o=J.wobj(sh,{x:sp[0],y:sp[1],sub:'pkg',name:bName(b)+' (owner check)',El:'Inspect the business',E:()=>J.work('Reviewing stock, staff and takings...',2.5,()=>{J.drop(sh,o);let n=0;if(b.ec==='retail')n=Biz.restock(b);const t=Math.floor(b.till*.4);if(t>0&&b.till>300)Biz.collect(b,t);
     J.pay(sh,0,10+Math.min(14,(b.emp.length*3)+(n?4:0)),'Business reviewed: '+bName(b));this.next(sh)})})},
  tick(sh,dt){const d=sh.data;if(d.w>0){d.w-=dt;if(d.w<=0)this.next(sh)}}};
}
