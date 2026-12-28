'use strict';
/* ===== BUS ROUTES: builds on the existing bus stops (Transport.stops), fares and road traffic.
   Each route is a fixed road path found once after the world is generated. A bus position is a pure function of the bus clock,
   so arrival times are exact and buses cannot get lost. A bus only loses time when something is in its way (that is a delay).
   Nothing here is stored in the save: routes are rebuilt from the world. Keep it that way, or see the Transport.RIDE lesson:
   plain values on a saved object are deleted when an older save is loaded. */
const Bus={clk:0,routes:[],buses:[],extra:[],ride:null,SPEED:110,DWELL:6,
 stops(){return Transport.stops.concat(this.extra)},
 mins(sec){return Math.max(1,Math.round(sec*3))},/* one real second is three game minutes */
 skip(sec){this.clk+=sec;Env.t=(Env.t+sec*.05)%24},
 /* ---- building ---- */
 /* buses use paved roads, bridges and the dirt roads that join the districts (paved is preferred) */
 cost(i){const t=World.tiles[i];if(World.pier&&World.pier.has(i))return 0;return t===T.ROAD||t===T.BRIDGE?1:t===T.DIRT?3:0},
 road(x,y){let dirt=-1;for(let r=0;r<=8;r++)for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue;const tx=(x/TS|0)+dx,ty=(y/TS|0)+dy;if(tx<0||ty<0||tx>=W||ty>=H)continue;const c=this.cost(ty*W+tx);if(c===1)return ty*W+tx;if(c&&dirt<0)dirt=ty*W+tx}return dirt},
 /* shortest road path (small whole-number costs, so a ring of buckets does the job of a priority queue) */
 find(a,b){const N=W*H,dist=this.dist||(this.dist=new Int32Array(N)),prev=this.prev||(this.prev=new Int32Array(N)),ring=[[],[],[],[]];dist.fill(2e9);dist[a]=0;ring[0].push(a);let left=1,d=0;
  while(left>0){const q=ring[d%4];while(q.length){const i=q.pop();left--;if(dist[i]!==d)continue;if(i===b){const p=[];for(let k=b;k!==a;k=prev[k])p.push(k);p.push(a);return p.reverse()}
    const x=i%W,y=i/W|0;for(let n=0;n<4;n++){const nx=x+DX[n],ny=y+DY[n];if(nx<0||ny<0||nx>=W||ny>=H)continue;const j=ny*W+nx,c=this.cost(j);if(!c||d+c>=dist[j])continue;dist[j]=d+c;prev[j]=i;ring[(d+c)%4].push(j);left++}}d++}
  return null},
 /* extra stops by places people need to reach (placed with no random numbers, after everything else) */
 addExtra(){this.extra=[];for(const[leg,name]of[['police','Police Station'],['court','Courthouse'],['prison','Prison Gate']]){const b=World.blds.find(b=>b.leg===leg&&b.dc!=null);if(!b)continue;const cx=(b.x+b.dc)*TS+8,cy=(b.y+b.h)*TS+8;
   if(this.stops().some(s=>Math.hypot(s.x-cx,s.y-cy)<14*TS))continue;let spot=null;
   for(let r=2;r<=18&&!spot;r++)for(let a=0;a<24&&!spot;a++){const tx=Math.round(cx/TS+Math.cos(a*.262)*r),ty=Math.round(cy/TS+Math.sin(a*.262)*r);if(World.tileAt(tx,ty)!==T.WALK)continue;if(!Traf.road(tx,ty+1)&&!Traf.road(tx,ty-1)&&!Traf.road(tx+1,ty)&&!Traf.road(tx-1,ty))continue;const x=tx*TS+8,y=ty*TS+14;if(Disc.free(x,y,14,14))spot={x,y}}
   if(spot){World.addProp('busstop',spot.x,spot.y,0);this.extra.push({x:spot.x,y:spot.y,n:name,t:0})}}},
 build(){this.routes=[];this.buses=[];this.ride=null;this.clk=0;this.addExtra();const all=this.stops().filter(s=>this.road(s.x,s.y)>=0);if(all.length<4)return;
  /* one short loop through every stop (nearest neighbour, then uncrossed), cut into six lines that each share their last
     stop with the next one, so you can change buses and reach anywhere without long detours */
  const d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),left=all.slice().sort((a,b)=>a.x+a.y-b.x-b.y),tour=[left.shift()];
  while(left.length){const l=tour[tour.length-1];let k=0;left.forEach((s,n)=>{if(d(s,l)<d(left[k],l))k=n});tour.push(left.splice(k,1)[0])}
  const T_=tour.length;for(let again=1,g=0;again&&g<60;g++){again=0;for(let a=0;a<T_-1;a++)for(let b=a+2;b<T_;b++){const p=tour[a],q=tour[a+1],u=tour[b],v=tour[(b+1)%T_];if(d(p,u)+d(q,v)+1<d(p,q)+d(u,v)){tour.splice(a+1,b-a,...tour.slice(a+1,b+1).reverse());again=1}}}
  const lines=[['Red Line','#d9534f'],['Blue Line','#2f8fd0'],['Green Line','#2f9a5a'],['Orange Line','#d9861e'],['Purple Line','#8a5ac0'],['Teal Line','#1f9a94']];
  lines.forEach(([name,col],i)=>{const from=Math.round(i*T_/6),to=Math.round((i+1)*T_/6),list=[];for(let k=from;k<=to;k++)list.push(tour[k%T_]);const r=this.route(i+1,name,col,list);if(r)this.routes.push(r)});
  for(const r of this.routes){const n=Math.max(2,Math.min(5,Math.round(r.C/55)));for(let k=0;k<n;k++)this.buses.push({r,off:k*r.C/n,lag:0,wait:0,o:{k:'rbus',r,dir:0,x:0,y:0,key:0,pax:3}})}},
 route(n,name,col,stops){const kept=[],path=[],at=[];let last=-1;
  for(const s of stops){const t=this.road(s.x,s.y);if(!kept.length){kept.push(s);at.push(0);path.push(t);last=t;continue}const leg=this.find(last,t);if(!leg)continue;for(let i=1;i<leg.length;i++)path.push(leg[i]);kept.push(s);at.push(path.length-1);last=t}
  if(kept.length<2)return null;
  /* out and back: the return trip runs the same road on the other side */
  const pts=path.concat(path.slice(0,-1).reverse()).map(i=>[(i%W)*TS+8,(i/W|0)*TS+8]),L=path.length-1,m=kept.length-1,visits=[];
  for(let k=0;k<=m;k++)visits.push({s:kept[k],i:at[k],k,dir:1});for(let k=m-1;k>0;k--)visits.push({s:kept[k],i:2*L-at[k],k,dir:-1});visits[m].dir=-1;
  let t=0;visits.forEach((v,j)=>{v.t=t;const next=j+1<visits.length?visits[j+1].i:2*L;v.go=t+this.DWELL;v.to=next;t=v.go+(next-v.i)*TS/this.SPEED});
  return{n,name,col,stops:kept,pts,visits,C:t}},
 /* ---- where a bus is ---- */
 phase(b){return(((this.clk+b.off)%b.r.C)+b.r.C)%b.r.C},
 state(b){const r=b.r,p=this.phase(b);let j=r.visits.length-1;while(j>0&&r.visits[j].t>p)j--;const v=r.visits[j],waiting=p<v.go,d=waiting?v.i:v.i+(p-v.go)*this.SPEED/TS;
  const i=Math.min(r.pts.length-2,Math.max(0,d|0)),f=d-i,a=r.pts[i],c=r.pts[i+1]||a,dx=Math.sign(c[0]-a[0]),dy=Math.sign(c[1]-a[1]);
  return{j,v,waiting,x:a[0]+(c[0]-a[0])*f-dy*4,y:a[1]+(c[1]-a[1])*f+dx*4+4,dir:dx>0?0:dy>0?1:dx<0?2:3,dx,dy}},
 /* seconds until a bus of this route reaches visit j (0 = standing there now) */
 eta(r,j){let best=null;for(const b of this.buses){if(b.r!==r)continue;const p=this.phase(b),v=r.visits[j];const w=p>=v.t&&p<v.go-1?0:((v.t-p)%r.C+r.C)%r.C;if(!best||w<best.w)best={w,b}}return best},
 ends(r,v){return v.dir>0?r.stops[r.stops.length-1]:r.stops[0]},
 routesAt(s){return this.routes.filter(r=>r.stops.includes(s))},
 /* ---- the stop ---- */
 menu(s){const rows=[],ch=[],back=['Close',()=>null];
  for(const r of this.routesAt(s))r.visits.forEach((v,j)=>{if(v.s!==s)return;const e=this.eta(r,j);if(!e){rows.push('Route '+r.n+': no service at the moment.');return}
    const to=this.ends(r,v).n,when=e.w===0?'at the stop now':'in '+this.mins(e.w)+' min'+(e.b.lag>4?' (delayed)':'');rows.push('Route '+r.n+' '+r.name+' → '+to+': '+when);
    ch.push([(e.w===0?'Board Route '+r.n:'Wait for Route '+r.n)+' → '+to,()=>this.dests(s,r,j)])});
  if(!rows.length)rows.push('No routes serve this stop at the moment.');
  if(Transport.stops.includes(s))ch.push(['Express service (any stop)',()=>Transport.menu(s)]);
  ch.push(back);return N('🚌 '+s.n+' bus stop\n'+rows.join('\n'),...ch)},
 /* stops ahead of you on this bus, in order */
 ahead(r,j){const out=[],seen=new Set([r.visits[j].s]),dir=r.visits[j].dir;for(let n=1;n<r.visits.length;n++){const jj=(j+n)%r.visits.length,v=r.visits[jj];if(v.dir!==dir&&out.length&&v.s===this.ends(r,r.visits[j]))break;if(!seen.has(v.s)){seen.add(v.s);out.push({v,j:jj,sec:((v.t-r.visits[j].t)%r.C+r.C)%r.C})}if(v.s===this.ends(r,r.visits[j]))break}return out},
 dests(s,r,j){const e=this.eta(r,j),wait=e?e.w:0,ch=this.ahead(r,j).map(a=>{const f=Transport.fare(s,a.v.s);return[a.v.s.n+' · $'+f+' · '+this.mins(wait+a.sec)+' min',()=>this.board(s,r,j,a.v.s,f)]});
  ch.push(['Back',()=>this.menu(s)]);return N('Route '+r.n+' '+r.name+'. Where to? '+(wait?'The bus is '+this.mins(wait)+' min away.':'The bus is here.')+'\nRoute: '+r.stops.map(x=>x.n).join(' – '),...ch)},
 board(s,r,j,dest,f){if(PD.money<f)return N('You do not have enough cash for the $'+f+' fare.',['OK',()=>null]);if(Pl.veh)return N('Leave your vehicle first.',['OK',()=>null]);
  const e=this.eta(r,j);if(!e)return N('That bus is not available.',['OK',()=>null]);if(e.w>0)this.skip(e.w+.2);
  const st=this.state(e.b);if(!st.waiting||st.j!==j)return N('The bus has not stopped here yet. Try again.',['OK',()=>null]);
  Eco.spend(f,'Bus fare');this.ride={b:e.b,from:j,dest,stopReq:false};Pl.sit=null;this.put(st);try{Cam.snap=true;if(typeof Aud!=='undefined')Aud.ding()}catch(x){}
  toast('Driver: "'+['Morning. Grab a seat.','Hold on tight.','Next stop coming up.','Welcome aboard.'][(r.n+j)%4]+'"');return null},
 put(st){Pl.x=st.x;Pl.y=st.y;Pl.vx=Pl.vy=0;Pl.moving=false},
 next(){const b=this.ride.b,st=this.state(b),jj=(st.j+1)%b.r.visits.length;return{j:jj,v:b.r.visits[jj]}},
 getOff(s){this.ride=null;Pl.x=s.x;Pl.y=s.y+14;Pl.vx=Pl.vy=0;try{Cam.snap=true;Cam.follow(1);if(typeof Aud!=='undefined')Aud.ding()}catch(x){}this.hud();toast('You get off at '+s.n+'.')},
 /* SPACE while riding: jump ahead to the next stop */
 forward(){const q=this.ride;if(!q)return;const b=q.b,v=this.next().v,w=((v.t-this.phase(b))%b.r.C+b.r.C)%b.r.C;this.skip(w+.1);this.arrive()},
 arrive(){const q=this.ride;if(!q)return;const st=this.state(q.b);if(st.waiting&&st.j!==q.from){if(q.stopReq||st.v.s===q.dest)this.getOff(st.v.s)}},
 hud(){let e=document.getElementById('bushud');if(!this.ride){if(e)e.style.display='none';return}
  if(!e){e=document.createElement('div');e.id='bushud';e.style.cssText='position:fixed;left:50%;bottom:96px;transform:translateX(-50%);z-index:6;background:rgba(10,14,20,.9);border:3px solid #55657d;color:#fff;font:bold 13px monospace;padding:7px 14px;text-align:center;white-space:nowrap';document.body.appendChild(e)}
  const q=this.ride,r=q.b.r,n=this.next(),t='🚌 Route '+r.n+' '+r.name+' · Next stop: '+n.v.s.n+' · Your stop: '+q.dest.n+'<br><span style="font-weight:normal;color:#9fb0c8">'+(q.stopReq?'Stop requested: you get off at the next one':'E: get off at the next stop')+' · SPACE: skip to next stop</span>';
  e.style.display=state==='play'?'block':'none';if(e._t!==t){e._t=t;e.innerHTML=t}},
 /* ---- every frame ---- */
 update(dt){if(state!=='play'){this.hud();return}this.clk+=dt;
  for(const b of this.buses){const st=this.state(b);b.lag=Math.max(0,b.lag-dt*.25);
   if(!st.waiting&&Math.abs(st.x-plx())<700&&Math.abs(st.y-ply())<500&&!(this.ride&&this.ride.b===b)){const ax=st.x+st.dx*30,ay=st.y+st.dy*30-4;
    let hold=!Pl.in&&Math.hypot(Pl.x-ax,Pl.y-4-ay)<(Pl.veh?26:15);/* traffic in front: wait a moment, but never get stuck behind it */
    if(!hold&&b.wait<3&&Traf.l.some(c=>Math.hypot(c.x-ax,c.y-ay)<14)){hold=true;b.wait+=dt}else if(!hold)b.wait=Math.max(0,b.wait-dt*.5);
    if(hold){b.off-=dt;b.lag+=dt}}
   if(st.waiting&&b.at!==st.j){b.at=st.j;b.o.pax=2+((st.j*7+b.r.n*3)%6)}}
  if(this.ride){this.put(this.state(this.ride.b));this.arrive();if(this.ride)this.put(this.state(this.ride.b))}this.hud()},
 visible(x,y,w,h){const out=[];for(const b of this.buses){const s=this.state(b);if(s.x<x-20||s.x>x+w+20||s.y<y-10||s.y>y+h+30)continue;Object.assign(b.o,{x:s.x,y:s.y,key:s.y,dir:s.dir});out.push(b.o)}return out}};
/* ---- drawing ---- */
DR.rbus=function(g,o,t){const x=Math.round(o.x),y=Math.round(o.y);Veh.spr(g,x,y,DX[o.dir],DY[o.dir],VT[12],o.r.col,1,t,o);
 /* a stripe in the line's colour along the side */
 g.fillStyle=o.r.col;if(o.dir%2===0)g.fillRect(x-20,y-9,40,3);else g.fillRect(x-2,y-24,4,18);
 g.fillStyle='rgba(10,14,20,.85)';g.fillRect(x-6,y-31,12,9);g.fillStyle=o.r.col;g.fillRect(x-6,y-23,12,2);g.fillStyle='#fff';g.font='7px monospace';g.textAlign='center';g.fillText(o.r.n,x,y-24);g.textAlign='left'};
{const od=DR.busstop;DR.busstop=function(g,o,t){const x=Math.round(o.x),y=Math.round(o.y),R=(c,a,b,w,h)=>{g.fillStyle=c;g.fillRect(a,b,w,h)};od.apply(this,arguments);
  const s=Bus.stops().find(s=>s.x===o.x&&s.y===o.y);if(!s)return;const rs=Bus.routesAt(s);
  R('#7a5a38',x-7,y-7,14,2);R('#5a4228',x-6,y-5,2,3);R('#5a4228',x+4,y-5,2,3);
  rs.forEach((r,i)=>{const cx=x-rs.length*4+i*8;R(r.col,cx,y-38,7,8);g.fillStyle='#fff';g.font='6px monospace';g.textAlign='center';g.fillText(r.n,cx+3.5,y-32);g.textAlign='left'});
  /* people waiting: busier in town and in the daytime; they step aboard while a bus is standing here */
  const h=Env.t,busy=(h>=7&&h<19?2:h>=5&&h<23?1:0)+((s.t===0||s.t===4)&&h>=7&&h<19?1:0);
  const bus=Bus.buses.find(b=>{const st=Bus.state(b);return st.waiting&&st.v.s===s});
  const seed=(o.x/TS|0)*7+(o.y/TS|0);for(let i=0;i<busy;i++){let px=x+12+i*7,py=y+1;if(bus){const k=Math.min(1,((Bus.phase(bus)-bus.r.visits[Bus.state(bus).j].t)/2.5)+i*.1);if(k>=.95)continue;px-=(px-x)*k;py+=3*k}
   const col=['#c8402f','#3a6a8a','#6b4a9a','#4a8a4a','#b07a30'][(seed+i)%5],bob=Math.sin(t*2+i+seed)>.7?1:0;R('#2a2a33',px-2,py-6,2,6);R('#2a2a33',px+1,py-6,2,6);R(col,px-3,py-13-bob,7,8);R(['#f0c08a','#c68642','#8d5524','#e0ac75'][(seed+i*3)%4],px-2,py-18-bob,5,5);R('#3a2616',px-2,py-19-bob,5,2)}
  if(busy>1&&!bus&&Math.hypot(Pl.x-x,Pl.y-y)<70&&(t/6|0)%3===seed%3){const line=['Is it late again?','Nice day for it.','This rain...','I missed the last one.','Route '+(rs[0]?rs[0].n:1)+' is usually good.','Running late for work.'][(seed+(t/18|0))%6];g.font='6px monospace';g.textAlign='center';const w=g.measureText(line).width;R('rgba(10,14,20,.82)',x+18-w/2-3,y-30,w+6,9);g.fillStyle='#ffe9a0';g.fillText(line,x+18,y-23);g.textAlign='left'}}}
AC.busstop=function(o){const s=Bus.stops().find(s=>s.x===o.x&&s.y===o.y);if(!s)return{n:'Bus Stop',a:[]};const rs=Bus.routesAt(s);
 return{n:'Bus Stop · '+s.n+(rs.length?' · Route '+rs.map(r=>r.n).join(', '):''),a:[E_('Timetable / Take the bus',()=>{Dlg.d=null;Dlg.title='Bus stop';Dlg.go(Bus.menu(s));show('dlg')})]}};
{const ov=Traf.visible;Traf.visible=function(x,y,w,h){return ov.apply(this,arguments).concat(Bus.visible(x,y,w,h))}}
/* the old randomly wandering city buses are replaced by the route buses */
{const op=Transport.pick;Transport.pick=function(){const v=op.apply(this,arguments);return v===12?6:v}}
/* cars queue behind a route bus, and your car bumps into one like any other vehicle */
const busProxies=(x,y,r)=>{const a=[];for(const b of Bus.buses){const s=Bus.state(b);if(Math.abs(s.x-x)<r&&Math.abs(s.y-y)<r)a.push({k:'tcar',x:s.x,y:s.y,dir:s.dir,spd:0,bl:0,len:22,vt:12,v:12})}return a};
{const ob=Traf.blocked;Traf.blocked=function(c){const r=ob.apply(this,arguments);if(r||c.cop||c.emg)return r;const ln=(c.len||12)+8,ax=c.x+DX[c.dir]*ln,ay=c.y+DY[c.dir]*ln;for(const q of busProxies(ax,ay,16))if(q.dir===c.dir&&Math.hypot(q.x-c.x,q.y-c.y)>4)return 2;return 0}}
{const od=Veh.drive;Veh.drive=function(dt){const add=Pl.veh?busProxies(Pl.veh.x,Pl.veh.y,70):[];for(const q of add)Traf.l.push(q);try{return od.apply(this,arguments)}finally{for(const q of add){const i=Traf.l.lastIndexOf(q);if(i>=0)Traf.l.splice(i,1)}}}}
/* ---- riding: you stay aboard, hidden, and cannot walk, fight, be hurt or be stopped until you get off ---- */
{const om=movePl;movePl=function(){if(Bus.ride)return false;return om.apply(this,arguments)}}
{const op=DR.pl;DR.pl=function(g){if(Bus.ride)return;return op.apply(this,arguments)}}
{const oi=interact;interact=function(alt){if(Bus.ride){if(!alt){Bus.ride.stopReq=true;Bus.hud()}return}return oi.apply(this,arguments)}}
{const oa=Cmb.attack;Cmb.attack=function(){if(Bus.ride)return;return oa.apply(this,arguments)}}
{const od=damage;damage=function(){if(Bus.ride)return;return od.apply(this,arguments)}}
{const oo=Dlg.open;Dlg.open=function(d){if(Bus.ride&&d)return;return oo.apply(this,arguments)}}
{const os=scanCand;scanCand=function(){const r=os.apply(this,arguments);if(Bus.ride){cand=null;$('pr').style.display='none'}return r}}
addEventListener('keydown',e=>{if(!Bus.ride||state!=='play')return;if(e.code==='Space'){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)Bus.forward()}},true);
/* ---- big map: stops and coloured route lines ---- */
UIP.LEG.push(['bus','Bus stops and routes','#4fa3ff']);
{const om=UIP.mapDyn;UIP.mapDyn=function(){const o=om.apply(this,arguments);for(const s of Bus.stops()){const rs=Bus.routesAt(s);o.push({k:'bus',x:s.x/TS,y:s.y/TS,n:'Bus stop: '+s.n+(rs.length?' (route '+rs.map(r=>r.n).join(', ')+')':'')})}return o}}
{const ob=bigMap;bigMap=function(t){const r=ob.apply(this,arguments),M=UIP.M;if(M.hid.bus)return r;const c=$('bm'),g=c.getContext('2d'),S=c.width,s=S/W*M.z,X=x=>S/2+(x/TS-M.cx)*s,Y=y=>S/2+(y/TS-M.cy)*s;g.setTransform(1,0,0,1,0,0);g.lineWidth=Math.max(1.5,M.z*.8);
 Bus.routes.forEach((q,i)=>{g.beginPath();const half=(q.pts.length+1)>>1;for(let k=0;k<half;k++){const p=q.pts[k],x=X(p[0])+(i-2.5),y=Y(p[1])+(i-2.5);k?g.lineTo(x,y):g.moveTo(x,y)}g.lineJoin='round';g.lineWidth=Math.max(5,M.z*2);g.strokeStyle='rgba(0,0,0,.8)';g.stroke();g.lineWidth=Math.max(3,M.z*1.3);g.strokeStyle=q.col;g.stroke();const a=q.stops[0];g.fillStyle=q.col;g.fillRect(X(a.x)-7,Y(a.y)-18,14,13);g.fillStyle='#fff';g.font='bold 10px sans-serif';g.textAlign='center';g.fillText(q.n,X(a.x),Y(a.y)-8)});return r}}
{const og=genWorld;genWorld=function(){const r=og.apply(this,arguments);try{Bus.build()}catch(e){console.warn('buses',e)}return r}}
{const ou=Transport.update;Transport.update=function(dt){const r=ou.apply(this,arguments);try{Bus.update(dt)}catch(e){console.warn('buses',e)}return r}}
