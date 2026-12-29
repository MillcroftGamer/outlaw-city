'use strict';
/* ===== SIGNALS (1.1.9): junctions, signal plans, lanes and turning, crosswalks and walk signals.
   Builds on transport.js (the lights' clock), vehicles.js (Traf) and npc.js (walking).
   Everything here is worked out again from the world seed, so nothing extra is saved. ===== */

/* each plan: green, amber, all-red and (where there is one) protected left-turn seconds */
const SIG_PLAN={
 small:{n:'Small junction',g:7,y:1.5,ar:.5},
 standard:{n:'Standard junction',g:8,y:1.5,ar:.6},
 industrial:{n:'Industrial junction',g:9,y:2,ar:.8},
 shopping:{n:'Shopping district',g:11,y:2,ar:.8},
 public:{n:'Park and public area',g:11,y:1.5,ar:1},
 major:{n:'Major junction with turn arrows',g:10,y:1.5,ar:.6,l:3,ly:1}};

const Signals={list:[],at:new Map(),cw:new Map(),
 /* ---------- finding the junctions ---------- */
 build(){this.list=[];this.at=new Map();this.cw=new Map();const seen=new Set();
  for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const i=y*W+x;if(seen.has(i)||!Transport.isInt(x,y))continue;const tiles=[i];seen.add(i);
   for(let k=0;k<tiles.length;k++){const tx=tiles[k]%W,ty=tiles[k]/W|0;for(let d=0;d<4;d++){const nx=tx+DX[d],ny=ty+DY[d],j=ny*W+nx;if(nx<1||ny<1||nx>=W-1||ny>=H-1||seen.has(j)||!Transport.isInt(nx,ny))continue;seen.add(j);tiles.push(j)}}
   this.add(tiles)}
  this.poles()},
 add(tiles){let x0=W,y0=H,x1=0,y1=0;for(const i of tiles){const x=i%W,y=i/W|0;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
  /* odd-shaped or merged: use the largest clean rectangle of road inside it (up to 7 tiles a side) */
  {const set=new Set(tiles);let best=null,ba=0;for(const i of tiles){const ax=i%W,ay=i/W|0;let wmax=7;for(let h=1;h<=7;h++){let w=0;while(w<wmax&&set.has((ay+h-1)*W+ax+w))w++;if(!w)break;wmax=w;if(w>=3&&h>=3){const sc=w*h*10-Math.abs(w-h);if(sc>ba){ba=sc;best=[ax,ay,ax+w-1,ay+h-1]}}}}
   if(!best)return;[x0,y0,x1,y1]=best;tiles=[];for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)tiles.push(y*W+x)}
  const arm=[[],[],[],[]];for(let y=y0;y<=y1;y++){if(Traf.road(x1+1,y)&&Traf.road(x1+2,y))arm[0].push(y);if(Traf.road(x0-1,y)&&Traf.road(x0-2,y))arm[2].push(y)}
  for(let x=x0;x<=x1;x++){if(Traf.road(x,y1+1)&&Traf.road(x,y1+2))arm[1].push(x);if(Traf.road(x,y0-1)&&Traf.road(x,y0-2))arm[3].push(x)}
  for(let a=0;a<4;a++)if(arm[a].length<2)arm[a]=[];const arms=arm.filter(a=>a.length).length;if(arms<3)return;
  const J={x0,y0,x1,y1,arm,arms,cx:(x0+x1+1)*TS/2,cy:(y0+y1+1)*TS/2};J.type=this.kind(J);J.plan=SIG_PLAN[J.type];
  /* a direction with road on both sides gets longer green than a dead-end stem */
  const both=[arm[0].length&&arm[2].length,arm[1].length&&arm[3].length],seq=[],P=J.plan;
  for(const ax of[0,1]){const g=P.g+(both[ax]?(both[1-ax]?0:3):(both[1-ax]?-2:0));if(P.l){seq.push({ax,k:'L',t:P.l},{ax,k:'LY',t:P.ly})}seq.push({ax,k:'G',t:g},{ax,k:'Y',t:P.y},{ax,k:'AR',t:P.ar})}
  J.seq=seq;J.C=seq.reduce((a,s)=>a+s.t,0);/* where in its cycle this junction starts */
  let t=hash(x0,y0,977)*J.C,i=0;while(t>=seq[i].t){t-=seq[i].t;i++}J.i=i;J.t=seq[i].k==='G'?Math.min(t,4):t;J.end=0;J.want=[0,0];J.left=[0,0];this.list.push(J);
  for(const i of tiles)this.at.set(i,J);
  /* zebra crossings: the first tile of every arm */
  for(let a=0;a<4;a++)for(const v of arm[a]){const x=a===0?x1+1:a===2?x0-1:v,y=a===1?y1+1:a===3?y0-1:v;this.cw.set(y*W+x,{J,arm:a,ax:a%2?0:1})}},
 kind(J){const x=(J.x0+J.x1)>>1,y=(J.y0+J.y1)>>1,r=World.sites[World.region[y*W+x]].t,near=(px,py,t)=>Math.abs(px-J.cx)<t*TS&&Math.abs(py-J.cy)<t*TS;
  if(typeof Parks!=='undefined'&&(Parks.list||[]).some(p=>near((p.x+p.w/2)*TS,(p.y+p.h/2)*TS,18)))return'public';
  if(World.blds.some(b=>(b.n==='Church'||b.leg==='court')&&near(b.x*TS,b.y*TS,12)))return'public';
  if(r===4)return'industrial';if(r===1)return'small';
  if(World.blds.filter(b=>b.biz&&near(b.x*TS,b.y*TS,11)).length>=4)return'shopping';
  return J.arms===4?'major':'standard'},
 /* a signal head on each corner; corners that already have one keep it */
 poles(){const have=new Map(),seen=new Set();for(const a of World.draw.values())for(const o of a)if(o.k==='tlight'&&!seen.has(o)){seen.add(o);o.J=null;have.set((o.y/TS|0)*W+(o.x/TS|0),o)}
  for(const J of this.list){for(const[x,y,ax,off]of[[J.x0-1,J.y0-1,1,13],[J.x1+1,J.y0-1,0,3],[J.x0-1,J.y1+1,0,13],[J.x1+1,J.y1+1,1,3]]){if(Traf.road(x,y)||World.tileAt(x,y)===T.WATER)continue;const i=y*W+x;let o=have.get(i);
     if(!o){/* drawn but not solid, so it can never block a pavement */o={k:'tlight',x:x*TS+off,y:y*TS+14,v:0,key:y*TS+14,inter:false,done:false};World.addDraw(o,o.x-12,o.y-44,24,46);have.set(i,o)}
     o.J=J;o.ax=ax;if(NPC.pc)NPC.pc[i]=1}}},
 /* ---------- what a junction is showing ---------- */
 dark(J){return typeof Sim!=='undefined'&&Sim.dark(J.cx,J.cy)},
 /* for traffic travelling along axis ax: main (straight and right), left, and the walk signal alongside it */
 state(J,ax){const s=J.seq[J.i],out={main:'r',left:'r',walk:'stop'},arrow=!!J.plan.l;
  if(s.ax!==ax)return out;if(s.k==='L')out.left='g';else if(s.k==='LY')out.left='y';else if(s.k==='G'){out.main='g';if(!arrow)out.left='g';out.walk=J.end?'flash':'walk'}else if(s.k==='Y'){out.main='y';if(!arrow)out.left='y'}return out},
 /* ---------- the lights respond to who is waiting ----------
    a green lasts at least 5 s, stays while nobody wants the other road, and never longer than the plan's limit once somebody does;
    turn arrows are only shown when a car is waiting to turn; with no one about they still cycle. */
 advance(J){const S=J.seq;J.i=(J.i+1)%S.length;J.t=0;J.end=0;const s=S[J.i];if(s.k==='L'&&!J.left[s.ax]){J.i=(J.i+2)%S.length}},
 step(J,dt){J.t+=dt;const s=J.seq[J.i],pri=J.pri;
  if(s.k!=='G'){if(J.t>=s.t||s.k==='L'&&J.t>=1&&(!J.left[s.ax]||pri!=null&&pri!==s.ax))this.advance(J);return}
  if(J.end){if(J.t>=J.end)this.advance(J);return}
  /* a bus on the way: keep its green, or bring it round quickly */
  if(pri!=null){if(pri!==s.ax&&J.t>=2)J.end=J.t+1;if(J.t<s.t+12)return}
  const other=J.want[1-s.ax],own=J.want[s.ax];if(J.t>=3&&(other&&(!own||J.t>=s.t)||J.t>=s.t+8))J.end=J.t+2},
 tick(dt){const px=plx(),py=ply(),near=this.list.filter(J=>Math.abs(J.cx-px)<900&&Math.abs(J.cy-py)<700),clock=Transport.clk;
  for(const J of near){J.pri=null;J.want=[0,0];J.left=[0,0];if(J.ped)for(const ax of[0,1])if(clock-(J.ped[ax]??-9)<1)J.want[ax]++}
  for(const c of Traf.l){const n=c.nav;if(!n||n.go||this.dist(c,n)>130)continue;const ax=n.d0%2;n.J.want[ax]++;if(n.turn<0)n.J.left[ax]++}
  for(const b of Bus.buses){const q=Bus.state(b);if(q.waiting)continue;const x=q.x+q.dy*4,y=q.y-q.dx*4-4,J=this.ahead({x,y,dir:q.dir});if(J&&J.pri==null){J.pri=q.dir%2;J.want[q.dir%2]++}}
  for(const J of near)this.step(J,dt)},

 /* ---------- cars ---------- */
 front(c){const L=c.len||11;return c.dir===1?4:c.dir===3?Math.round(L*1.4):L},
 rear(c){const L=c.len||11;return c.dir===1?Math.round(L*1.4):c.dir===3?4:L},
 /* the lane to use in an arm when travelling in direction d: the one furthest to the driver's right */
 lane(arm,d){const r=(d+1)%4;return r<2?arm[arm.length-1]:arm[0]},
 edge(J,d,out){const lo=d%2?J.y0:J.x0,hi=(d%2?J.y1:J.x1)+1;return((d<2)===!!out?hi:lo)*TS},
 plan(c,J){const d=c.dir,has=m=>J.arm[m].length>0&&(m!==d||Math.abs(this.lane(J.arm[d],d)-this.lane(J.arm[(d+2)%4],d))<=1),opts=[[d,.55],[(d+1)%4,.25],[(d+3)%4,.2]].filter(o=>has(o[0]));if(!J.arm[(d+2)%4].length||!opts.length)return null;
  let r=NPC.rn()*opts.reduce((a,o)=>a+o[1],0),nd=opts[0][0];for(const[m,w]of opts){r-=w;if(r<=0){nd=m;break}}
  return this.route(J,d,nd)},
 route(J,d,nd){const li=this.lane(J.arm[(d+2)%4],d),lo=this.lane(J.arm[nd],nd),tiles=new Set(),vert=d%2;
  const lim=vert?[J.y0,J.y1]:[J.x0,J.x1],span=(a,b,f)=>{for(let v=Math.min(a,b);v<=Math.max(a,b);v++)f(v)};
  if(nd===d)span(lim[0],lim[1],v=>tiles.add(vert?v*W+lo:lo*W+v));
  else{span(d<2?lim[0]:lim[1],lo,v=>tiles.add(vert?v*W+li:li*W+v));const l2=vert?[J.x0,J.x1]:[J.y0,J.y1];span(li,nd<2?l2[1]:l2[0],v=>tiles.add(vert?lo*W+v:v*W+lo))}
  return{J,d0:d,nd,li,lo,tiles,turn:nd===d?0:nd===(d+1)%4?1:-1,go:false,stopped:0}},
 /* people on a zebra, or about to be */
 peds(J,arm,cross){const vert=arm%2===0,hit=(x,y)=>{const e=this.cw.get((y/TS|0)*W+(x/TS|0));return!!e&&e.J===J&&e.arm===arm&&Math.abs((vert?y:x)-cross)<22};
  if(!Pl.in&&!Pl.veh&&hit(Pl.x,Pl.y-4))return true;return NPC.act.some(d=>d.mode!=='down'&&hit(d.x,d.y-4))},
 canEnter(c,n){const J=n.J;if(!this.dark(J)){const s=this.state(J,n.d0%2),v=n.turn<0?s.left:s.main;if(v==='r'){/* turn right on red after stopping, or left on a plain green, but only into a clear gap */
    const right=n.turn===1&&n.stopped>.7&&!this.coming(c,J,n.nd,90),left=n.turn<0&&s.main==='g'&&!this.coming(c,J,(n.d0+2)%4,90);if(!right&&!left)return this.no('red')}if(v==='y'&&this.dist(c,n)>c.spd*c.spd/400+2)return this.no('amber')}else if(n.stopped<.6)return this.no('dark');
  for(const o of Traf.l){if(o===c)continue;
   if(o.sir&&(o.cop||o.emg)&&!o.park&&Math.hypot(o.x-J.cx,o.y-J.cy)<110)return this.no('siren');
   const m=o.nav;if(m&&m.J===J&&m.go&&m.d0!==n.d0)for(const t of m.tiles)if(n.tiles.has(t))return this.no('box');
   /* leave the junction clear: do not go in unless there is room on the far side */
   if(o.dir===n.nd&&o.spd<15){const f=(o.x-(n.nd%2?n.lo*TS+8:this.edge(J,n.nd,1)))*DX[n.nd]+(o.y-(n.nd%2?this.edge(J,n.nd,1):n.lo*TS+8))*DY[n.nd],lat=Math.abs(n.nd%2?o.x-(n.lo*TS+8):o.y-(n.lo*TS+8));if(lat<10&&f>-6&&f<(c.len||11)*2+22)return this.no('exit')}}
  for(const b of Bus.buses){const s=Bus.state(b);if(s.x>J.x0*TS&&s.x<(J.x1+1)*TS&&s.y>J.y0*TS&&s.y<(J.y1+1)*TS&&s.dir%2!==n.d0%2)return this.no('bus')}
  if(this.peds(J,(n.d0+2)%4,n.li*TS+8)||this.peds(J,n.nd,n.lo*TS+8))return this.no('peds');return true},
 no(r){this.reason=r;return false},
 /* is anyone driving towards the junction in this direction, close enough to matter? */
 coming(c,J,d,r){return Traf.l.some(o=>{if(o===c||o.dir!==d||o.spd<12)return false;const f=(J.cx-o.x)*DX[d]+(J.cy-o.y)*DY[d],lat=Math.abs((o.x-J.cx)*DY[d]-(o.y-J.cy)*DX[d]);return f>0&&f<r+40&&lat<56})},
 /* why a car at the line may not go yet (for testing and for tuning) */
 why(c,n){return this.canEnter(c,n)?'':this.reason},
 /* from the car's front to the stop line, which is on the near side of the zebra */
 dist(c,n){const d=n.d0,line=this.edge(n.J,d,0)-(d<2?TS:-TS),pos=d%2?c.y:c.x;return(line-pos)*(d<2?1:-1)-this.front(c)},
 ahead(c){for(let k=1;k<=9;k++){const tx=(c.x+DX[c.dir]*k*TS)/TS|0,ty=(c.y+DY[c.dir]*k*TS)/TS|0,J=this.at.get(ty*W+tx);if(J)return J;if(!Traf.road(tx,ty))break}return null},
 carAt(c,x,y,r){return Traf.l.some(o=>o!==c&&Math.hypot(o.x-x,o.y-y)<r)},
 /* is there room alongside to move sideways to this lane? */
 beside(c,x,y){const d=c.dir;return Traf.l.some(o=>{if(o===c)return false;const f=(o.x-x)*DX[d]+(o.y-y)*DY[d],lat=Math.abs((o.x-x)*DY[d]-(o.y-y)*DX[d]);return lat<9&&f<this.front(c)+this.rear(o)+2&&f>-(this.rear(c)+this.front(o)+2)})},
 /* keep to the right-hand lane, pulling into the middle to get round something parked */
 keepLane(c,dt){const d=c.dir,r=(d+1)%4,vert=d%2,tx=c.x/TS|0,ty=c.y/TS|0;let n=0,m=0;while(n<4&&Traf.road(tx+DX[r]*(n+1),ty+DY[r]*(n+1)))n++;while(m<4&&Traf.road(tx-DX[r]*(m+1),ty-DY[r]*(m+1)))m++;const wide=n+m>3;
  /* on a very wide stretch there is no kerb lane to aim for: stay put unless something is in the way */
  const right=((vert?tx:ty)+(vert?DX[r]:DY[r])*(wide?(n>m+1?1:0):n))*TS+8,mid=right-(vert?DX[r]:DY[r])*TS;let want=right;
  if(n+m>=2&&Traf.road((vert?mid:c.x)/TS|0,(vert?c.y:mid)/TS|0)){let block=false;for(let k=-3;k<=7&&!block;k++){const x=vert?right:c.x+DX[d]*k*8,y=vert?c.y+DY[d]*k*8:right;if(World.hitS(x-5,y-6,10,6))block=true}
   if(block){const inMid=Math.abs((vert?c.x:c.y)-mid)<9;let clear=true;if(!inMid)for(let k=-1;k<=5;k++)if(this.carAt(c,vert?mid:c.x+DX[d]*k*16,vert?c.y+DY[d]*k*16:mid,13)){clear=false;break}if(clear)want=mid}}
  const cur=vert?c.x:c.y,q=Math.max(-40*dt,Math.min(40*dt,want-cur));if(!q)return;const x=vert?cur+q:c.x,y=vert?c.y:cur+q;
  if(this.beside(c,vert?want:c.x,vert?c.y:want))return;c.x=x;c.y=y},
 bend(c){const d=c.dir,tx=c.x/TS|0,ty=c.y/TS|0,run=m=>{let n=0;while(n<12&&Traf.road(tx+DX[m]*(n+1),ty+DY[m]*(n+1)))n++;return n},a=(d+1)%4,b=(d+3)%4,na=run(a),nb=run(b);
  c.dir=na<3&&nb<3?(d+2)%4:na>=nb?a:b;if(d%2)c.y=ty*TS+8;else c.x=tx*TS+8},
 drive(c,dt){const tx=c.x/TS|0,ty=c.y/TS|0,here=this.at.get(ty*W+tx);let n=c.nav;
  if(n&&Math.hypot(c.x-n.J.cx,c.y-n.J.cy)>200)n=c.nav=null;
  if(!n&&!here){const J=this.ahead(c);if(J&&(n=this.plan(c,J))){c.nav=n}}
  const sim=typeof Sim!=='undefined'?Sim.trafMul(c):1;let v=c.tg*(1-Env.rain*.2)*sim,waiting=false;
  if(n){const dist=this.dist(c,n);
   if(!n.go){if(dist<60){const ok=this.canEnter(c,n);if(ok&&dist<=3)n.go=true;else if(!ok){v=Math.min(v,Math.sqrt(Math.max(0,2*150*(dist-1))));if(dist<3){v=0;waiting=true;n.stopped+=dt}}}}
   if(n.turn&&dist<30)v=Math.min(v,55)}
  /* a steady gap behind whatever is in front, in this lane */
  const f0=this.front(c);let queued=false,gapMin=1e9;const me=Traf.l.indexOf(c),look=o=>{if(o===c||o.dir===(c.dir+2)%4||c.ghost>0&&o.dir!==c.dir)return;/* squeezing free only ever means edging past crossing traffic */const dx=o.x-c.x,dy=o.y-c.y,f=dx*DX[c.dir]+dy*DY[c.dir];const lat=Math.abs(dx*DY[c.dir]-dy*DX[c.dir]);/* also let in a car that is trying to get round something parked */
    if(f<=0||f>90||lat>9&&!(o.dodge>0&&o.spd<3&&o.dir===c.dir&&lat<18&&f>this.front(c)+this.rear(o)+6))return;
    /* two crossing cars that each see the other: the longer-standing one on the road goes */
    if(o.dir!==c.dir&&Traf.l.indexOf(o)>me&&-dx*DX[o.dir]-dy*DY[o.dir]>0)return;
    const gap=f-f0-this.rear(o)-5;if(gap<gapMin){gapMin=gap;queued=!!o.q}};
  for(const o of Traf.l)look(o);for(const o of busProxies(c.x,c.y,110))look(o);
  v=Math.min(v,Math.max(0,gapMin*3.5));queued=queued&&gapMin<14;
  let b=this.blocked(c);
  if(b===4){const L=(c.len||12)+3;if(n&&n.go&&c.dir!==n.nd||!Traf.road(Math.floor((c.x+DX[c.dir]*L)/TS),Math.floor((c.y+DY[c.dir]*L)/TS)))b=0;else c.dodge=1.5}
  if(b&&!(c.ghost>0&&b===4))c.spd=Math.max(0,c.spd-(b===1?160:260)*dt);else c.spd=v<c.spd?Math.max(v,c.spd-260*dt):Math.min(v,c.spd+140*dt);
  if(gapMin<=0)c.spd=0;
  c.dodge=(c.dodge||0)-dt;
  c.ghost=(c.ghost||0)-dt;
  /* never stay stuck: turn round, or quietly leave if nobody is looking */
  c.q=c.spd<12&&(waiting||queued||b===3);/* waiting for someone on foot counts as waiting */c.still=c.spd<3&&!c.q?(c.still||0)+dt:0;c.held=c.spd<3&&c.q?(c.held||0)+dt:0;
  if(c.still>9||c.held>70){c.still=c.held=0;if(Math.hypot(c.x-plx(),c.y-ply())>430){const i=Traf.l.indexOf(c);if(i>=0)Traf.l.splice(i,1);return}if(b===3)return;if(here||n&&n.go||Traf.l.some(o=>o!==c&&Math.hypot(o.x-c.x,o.y-c.y)<40))c.ghost=2;else{c.dir=(c.dir+2)%4;c.nav=null;return}}
  const step=c.spd*dt;c.x+=DX[c.dir]*step;c.y+=DY[c.dir]*step;c.key=c.y;
  if(n&&n.go){const d=c.dir,vert=d%2,pos=vert?c.y:c.x,sg=d<2?1:-1;
   const inBox=this.at.get((c.y/TS|0)*W+(c.x/TS|0))===n.J;
   if(c.dir!==n.nd){if(!inBox)this.keepLane(c,dt);const at=n.lo*TS+8;if((pos-at)*sg>=0){if(vert)c.y=at;else c.x=at;c.dir=n.nd}}
   else{if(inBox&&!(c.dodge>0)){const want=n.lo*TS+8,cur=vert?c.x:c.y,q=Math.max(-40*dt,Math.min(40*dt,want-cur));if(vert)c.x+=q;else c.y+=q}else this.keepLane(c,dt);
    if((pos-this.edge(n.J,d,1))*sg>=8)c.nav=null}
   return}
  if(here)return;
  const vert=c.dir%2,pos=vert?c.y:c.x,mid=Math.floor(pos/TS)*TS+8;
  if((c.dir<2?pos>=mid:pos<=mid)&&!Traf.road((c.x/TS|0)+DX[c.dir],(c.y/TS|0)+DY[c.dir])){this.bend(c);c.nav=null;return}
  this.keepLane(c,dt)},
 blocked(c){const ln=(c.len||12)+3,ax=c.x+DX[c.dir]*ln,ay=c.y+DY[c.dir]*ln;if(Traf.seePlayer(c,ln,ax,ay))return 1;
  for(const d of NPC.act)if(d.mode!=='down'&&Math.hypot(d.x-ax,d.y-4-ay)<10&&Traf.road(d.x/TS|0,(d.y-4)/TS|0))return 3;/* someone waiting on the pavement is not in the way */if(World.hitS(ax-5,ay-6,10,6))return 4;for(const r of Sim.blocks)if(ax>r.x&&ax<r.x+r.w&&ay>r.y&&ay<r.y+r.h)return 6;return 0},
 /* put a new car in a lane, facing along the road */
 settle(c){const tx=c.x/TS|0,ty=c.y/TS|0;if(this.at.has(ty*W+tx))return false;const run=(a,b)=>{let n=0;for(const m of[a,b])for(let i=1;i<=8&&Traf.road(tx+DX[m]*i,ty+DY[m]*i);i++)n++;return n};
  c.dir=run(0,2)>=run(1,3)?(NPC.rn()<.5?0:2):(NPC.rn()<.5?1:3);const r=(c.dir+1)%4;let n=0;while(n<3&&Traf.road(tx+DX[r]*(n+1),ty+DY[r]*(n+1)))n++;c.x+=DX[r]*n*TS;c.y+=DY[r]*n*TS;c.key=c.y;
  return!this.carAt(c,c.x,c.y,34)&&!World.hitS(c.x-8,c.y-8,16,8)},
 /* an emergency vehicle held up by a queue pulls out around it */
 overtake(c,dt){const d=c.dir,x=c.x+DX[d]*24,y=c.y+DY[d]*24;if(!this.carAt(c,x,y,16))return;for(const m of[(d+3)%4,(d+1)%4]){const sx=c.x+DX[m]*TS,sy=c.y+DY[m]*TS;if(Traf.road(sx/TS|0,sy/TS|0)&&!this.carAt(c,sx,sy,14)&&!this.carAt(c,sx+DX[d]*24,sy+DY[d]*24,16)){c.x+=DX[m]*50*dt;c.y+=DY[m]*50*dt;return}}},

 /* ---------- buses obey the lights too (a held bus just runs late) ---------- */
 busHold(b){const s=Bus.state(b);if(s.waiting)return false;const x=s.x+s.dy*4,y=s.y-s.dx*4-4,d=s.dir,f=d===1?4:d===3?30:22,J=this.ahead({x,y,dir:d});if(!J||this.at.has((y/TS|0)*W+(x/TS|0))||this.dark(J))return false;
  const line=this.edge(J,d,0)-(d<2?TS:-TS),q=(line-(d%2?y:x))*(d<2?1:-1)-f;if(q<-3||q>5)return false;const st=this.state(J,d%2);return st.main!=='g'&&st.left!=='g'},

 /* ---------- people on foot ---------- */
 /* would stepping from the kerb to (x,y) be wrong just now? asks for the green while waiting */
 kerb(d,x,y){const tx=x/TS|0,ty=y/TS|0;if(!Traf.road(tx,ty)||Traf.road(d.x/TS|0,d.y/TS|0))return false;const z=this.cw.get(ty*W+tx);
  if(z&&!this.dark(z.J)&&this.state(z.J,z.ax).walk!=='walk'){(z.J.ped||(z.J.ped=[-9,-9]))[z.ax]=Transport.clk;return true}
  return Traf.l.some(c=>{if(c.spd<15)return false;const rx=x-c.x,ry=y-c.y,f=rx*DX[c.dir]+ry*DY[c.dir];return f>0&&f<75&&Math.abs(rx*DY[c.dir]-ry*DX[c.dir])<14})},
 cost(i,TC){const t=World.tiles[i];if(t!==T.ROAD||TC[t]!==3)return TC[t];return this.cw.has(i)?1.3:6},

 /* ---------- drawing ---------- */
 zebra(g,cx,cy){for(let ty=0;ty<CH;ty++)for(let tx=0;tx<CH;tx++){const x=cx*CH+tx,y=cy*CH+ty,z=this.cw.get(y*W+x);if(!z)continue;const X=tx*TS,Y=ty*TS,a=z.arm,d=(a+2)%4;g.fillStyle='rgba(235,238,242,.75)';
   for(let k=1;k<16;k+=4){if(z.ax===1)g.fillRect(X+2,Y+k,12,2);else g.fillRect(X+k,Y+2,2,12)}
   if((a%2?x:y)===this.lane(z.J.arm[a],d)){g.fillStyle='#f2f4f6';if(a===0)g.fillRect(X+14,Y,2,16);if(a===2)g.fillRect(X,Y,2,16);if(a===1)g.fillRect(X,Y+14,16,2);if(a===3)g.fillRect(X,Y,16,2)}}},
 lamps(o){if(!o.J){const on=(Transport.clk%1.2)<.6;return{v:on?'y':'',blink:true}}if(this.dark(o.J))return{v:''};const s=this.state(o.J,o.ax);return{v:s.main,left:o.J.plan.l?s.left:null,walk:s.walk}},
 glow(g){if(Env.t>=6.5&&Env.t<18.5)return;const z=ZM();g.save();g.setTransform(z,0,0,z,-Math.round(Cam.x*z),-Math.round(Cam.y*z));g.globalCompositeOperation='lighter';
  for(const o of Render.list){if(o.k!=='tlight')continue;const L=this.lamps(o),h=this.height(o),dot=(c,x,y)=>{g.fillStyle=c;g.globalAlpha=.18;g.fillRect(x-4,y-4,10,10);g.globalAlpha=.4;g.fillRect(x-1,y-1,4,4)};
   if(L.v)dot(L.v==='g'?'#3f4':L.v==='y'?'#fc3':'#f33',o.x-1,o.y-h+(L.v==='r'?8:L.v==='y'?5:2));if(L.left==='g')dot('#3f4',o.x+4,o.y-h+5)}
  g.restore()},
 height(o){const t=o.J?o.J.type:'small';return t==='major'?36:t==='small'?28:32}};

/* ---------- drawing: same pole and three lamps as before, with differences by kind of junction ---------- */
DR.tlight=function(g,o,t){const x=Math.round(o.x),y=Math.round(o.y),J=o.J,type=J?J.type:'',h=Signals.height(o),L=Signals.lamps(o),R=(c,a,b,w,hh)=>Q(g,c,a,b,w,hh);
 sh(g,x,y,6);R(type==='major'?'#3a3f48':'#2d3138',x-1,y-h+6,2,h-6);
 if(type==='industrial')for(let i=0;i<3;i++)R(i%2?'#1c1f24':'#e0b341',x-2,y-3-i*2,4,2);else if(type==='major'){R('#1c1f24',x-2,y-3,4,3);R('#9aa4b0',x-1,y-h-2,2,2)}
 if(type==='public')R('#e0b341',x-4,y-h-1,8,11);else if(type==='shopping')R('#2aa6a0',x-4,y-h-1,8,11);
 R('#1c1f24',x-3,y-h,6,9);R(L.v==='r'?'#e33':'#411',x-1,y-h+1,2,2);R(L.v==='y'?'#fc3':'#431',x-1,y-h+4,2,2);R(L.v==='g'?'#3c3':'#143',x-1,y-h+7,2,2);
 if(L.left!=null){/* left-turn arrow */R('#1c1f24',x+3,y-h+3,6,6);const c=L.left==='g'?'#3f4':L.left==='y'?'#fc3':'#333a42';R(c,x+4,y-h+5,4,1);R(c,x+5,y-h+4,1,3)}
 if(L.walk){/* walk signal: green walker, or a red hand that flashes before it changes */R('#1c1f24',x-4,y-18,8,8);
  if(L.walk==='walk'){R('#7f8',x-1,y-17,2,2);R('#7f8',x-1,y-15,2,2);R('#7f8',x-2,y-13,1,2);R('#7f8',x+1,y-13,1,2)}else if(L.walk==='stop'||(t*4|0)%2){R('#f55',x-2,y-15,4,3);R('#f55',x-2,y-17,1,2);R('#f55',x,y-17,1,2);R('#f55',x+2,y-16,1,2)}}};

/* ---------- wiring ---------- */
Transport.red=function(){return false};/* cars are held at the stop line by Signals.drive; emergency vehicles go through */
/* used by the red-light offence and anything else asking about the junction you are on */
Transport.phase=function(ax){const tx=Pl.x/TS|0,ty=Pl.y/TS|0,J=Signals.at.get(ty*W+tx);if(!J||Signals.dark(J))return 0;const s=Signals.state(J,ax);return s.main==='g'||s.left==='g'?0:s.main==='y'||s.left==='y'?1:2};
{const os=Traf.step;Traf.step=function(c,dt){if(c.cop||c.emg||c.park){c.nav=null;if(!c.park){const b=Traf.blocked(c);if(b===2)Signals.overtake(c,dt);else if(b===4)Signals.keepLane(c,dt)}return os.apply(this,arguments)}const x=c.x,y=c.y;Signals.drive(c,dt);if(c.dirt!=null)CW.accrue(c,Math.hypot(c.x-x,c.y-y))}}
{const os=Traf.spawn;Traf.spawn=function(){const n=this.l.length,r=os.apply(this,arguments);if(this.l.length>n&&!Signals.settle(this.l[this.l.length-1]))this.l.pop();return r}}
{const ou=Transport.update;Transport.update=function(dt){const r=ou.apply(this,arguments);if(state==='play')try{Signals.tick(dt)}catch(e){console.warn('signals',e)}return r}}
{const ou=Bus.update;Bus.update=function(dt){if(state==='play')for(const b of this.buses){const q=this.state(b);if(!(this.ride&&this.ride.b===b)&&(Math.abs(q.x-plx())>700||Math.abs(q.y-ply())>500))continue;
  if((b.red||0)<40&&Signals.busHold(b)){b.off-=dt;b.lag+=dt;b.red=(b.red||0)+dt}else{if(!Signals.busHold(b))b.red=0;if(b.lag>0&&!q.waiting)b.off+=dt*.25}}return ou.apply(this,arguments)}}
{const om=NPC.move;NPC.move=function(d,ux,uy,sp,dt,lite){const x=d.x,y=d.y,r=om.apply(this,arguments);
  if(!lite&&d.mode==='norm'&&this.clock>=(d.pwx||0)){/* look a little ahead of the feet, so they stop on the pavement */const ax=d.x+d.vx*.12,ay=d.y+d.vy*.12,here={x,y};
   if(Signals.kerb({x,y,pw:0,__proto__:d},ax,ay)){d.x=x;d.y=y;d.vx=d.vy=0;d.stk=0;d.sk2=.5;d.pw=(d.pw||0)+dt;/* nobody waits for ever */if(d.pw>60){d.pw=0;d.pwx=this.clock+6}}else if(!Traf.road(d.x/TS|0,d.y/TS|0)&&ux+uy)d.pw=0}
  return r}}
NPC.tcost=(i,TC)=>Signals.cost(i,TC);
/* nobody stops for a rest, or a chat, in the middle of the road */
{const oa=NPC.ai;NPC.ai=function(d){if(d.wt>0&&!d.fixed&&d.mode==='norm'&&Traf.road(d.x/TS|0,d.y/TS|0))d.wt=0;return oa.apply(this,arguments)}}
{const oc=Render.chunk;Render.chunk=function(cx,cy){const c=oc.apply(this,arguments);if(!c.zebra){c.zebra=1;Signals.zebra(c.getContext('2d'),cx,cy)}return c}}
{const of=Render.frame;Render.frame=function(t){const r=of.apply(this,arguments);if(!Pl.in)try{Signals.glow(ctx)}catch(e){console.warn('signals',e)}return r}}
{const og=genWorld;genWorld=function(){Signals.list=[];Signals.at=new Map();Signals.cw=new Map();const r=og.apply(this,arguments);try{Signals.build()}catch(e){console.warn('signals',e)}return r}}
