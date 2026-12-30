'use strict';
/* ===== PUBLIC PARKS: eight parks on open ground, with paths, furniture, playgrounds, visitors, birds, jogging and events =====
   Parks are laid out after the save baseline on land with no buildings or roads, using only hash() (never the world's random
   generator), so older saves load unchanged. Visitors are real NPCs; the children in playgrounds are scenery only and cannot be
   interacted with or harmed. Saved: PKS.S (jogging record, people spoken to, birds fed). Events are not saved: they follow the calendar. */
const PKS={S:null};
const PARK_PLANS=[
 /* name, size, preferred region types (World.sites[].t), features */
 ['Central Gardens','med',[0,1],{fountain:1,flowers:1}],
 ['Founders Park','big',[1,5,0],{fountain:1,play:1,pond:1,field:1}],
 ['Pigeon Yard','small',[0,1],{fountain:1,birds:2}],
 ['Willow Green','big',[5,1,4],{pond:1,play:1,field:1}],
 ['Market Square Park','med',[0,1,5],{field:1,fountain:1}],
 ['Maple Park','med',[1,5,0],{play:1,flowers:1}],
 ['Little Acorn Playground','small',[1,0,5],{play:1}],
 ['Ironworks Green','small',[4,0,1],{field:1}]];
const PARK_SIZE={big:[16,12],med:[12,10],small:[10,8]};
/* park NPC roles, and how many of each a park may hold */
const PARK_CAST={big:['sit','sit','walk','walk','jog','jog','chat','chat','dog','family','family','fount'],med:['sit','sit','walk','jog','chat','chat','dog','fount','family'],small:['sit','walk','dog','chat','chat','fount']};
const PARK_EVENTS={gather:'Community gathering',sport:'Kickabout',music:'Open-air music',fit:'Fitness group',market:'Weekend market',party:'Neighbourhood celebration'};
const PARK_TALK={
 sit:['I come here to do absolutely nothing. I am very good at it.','Best bench in the park. Do not tell anyone.','Watching the world go by. It goes by slowly here.'],
 walk:['A lap before lunch keeps me sane.','You can hear yourself think in here.','I always go the long way round, past the trees.'],
 jog:['Cannot stop long, my legs will notice.','Three more laps. I have been saying that for an hour.','The path is good here. Flat, mostly.'],
 chat:['We were just putting the city to rights.','Have you heard what rent costs now? Unreal.','We meet here most days. Same spot, same gossip.'],
 dog:['He thinks every bin is a personal friend.','She has walked me twice round already.','We come for the pigeons. She has never caught one.'],
 family:['The little ones will not leave the swings.','Fresh air tires them out. That is the plan.','It is nice having somewhere safe to bring everyone.'],
 fount:['The sound of the water helps me think.','I threw a coin in once. Still waiting.','Cool spot on a warm day.'],
 ev:['Good turnout today!','You should stay a while. Everyone is welcome.','We do this when we can. It keeps the neighbourhood friendly.']};
const DOG_NAMES=['Biscuit','Pepper','Waffles','Scout','Noodle','Maple','Turnip','Juno','Bramble','Pickle','Mochi','Rolo'];
const DOG_SAY=['%n rolls over for a belly rub.','%n sniffs your shoes with great care, then approves.','%n drops a very wet stick at your feet.','%n wags so hard the whole back end joins in.','%n stares at you as if you owe a biscuit.'];
const Parks={list:[],hudT:0,cust:0,jog:null,chirp:2,note:0,
 fresh(){return{met:{},jogs:0,laps:0,best:0,fed:0,pets:0}},
 S(){return PKS.S||(PKS.S=this.fresh())},
 hour(){return Env.t},
 wet(){return Env.rain>.5},
 night(){return Env.t>=21.5||Env.t<6},
 at(x,y,pad){return this.list.find(p=>x>p.x*TS-(pad||0)&&x<(p.x+p.w)*TS+(pad||0)&&y>p.y*TS-(pad||0)&&y<(p.y+p.h)*TS+(pad||0))},
 px(p,tx,ty){return[(p.x+tx)*TS+8,(p.y+ty)*TS+8]},
 /* ---------- finding room ---------- */
 ground(){const bad=new Uint8Array(W*H);for(let i=0;i<W*H;i++){const t=World.tiles[i];if(t===T.ROAD||t===T.DIRT||t===T.WATER||t===T.BRIDGE)bad[i]=1}
  for(const b of World.blds)for(let y=b.y-3;y<=b.y+b.h+1;y++)for(let x=b.x-1;x<=b.x+b.w;x++)if(x>=0&&y>=0&&x<W&&y<H)bad[y*W+x]=1;
  /* anything that is not plain nature or street furniture (carts, stops, machines, pick-ups, landmarks) keeps its spot */
  const ok=new Set(['tree','pine','oak','small','dead','palm','bush','flowers','grassp','rock','log','mailbox','fence','bench','bin','sign','hydrant','lamp','tlight','b']);
  for(const a of World.draw.values())for(const o of a)if(!ok.has(o.k)){const x=o.x/TS|0,y=o.y/TS|0;for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){const X=x+i,Y=y+j;if(X>=0&&Y>=0&&X<W&&Y<H)bad[Y*W+X]=1}}
  const S=new Int32Array((W+1)*(H+1));for(let y=0;y<H;y++)for(let x=0;x<W;x++)S[(y+1)*(W+1)+x+1]=bad[y*W+x]+S[y*(W+1)+x+1]+S[(y+1)*(W+1)+x]-S[y*(W+1)+x];
  return(x,y,w,h)=>S[(y+h)*(W+1)+x+w]-S[y*(W+1)+x+w]-S[(y+h)*(W+1)+x]+S[y*(W+1)+x]===0},
 find(free,size,types){const sp=World.spawn,cache=this.cand||(this.cand={});
  for(const sz of size==='big'?['big','med','small']:size==='med'?['med','small']:['small']){const[w,h]=PARK_SIZE[sz];
   let C=cache[sz];if(!C){C=cache[sz]=[];for(let y=3;y<H-h-3;y+=1)for(let x=3;x<W-w-3;x+=1)if(free(x,y,w,h)){const t=World.sites[World.region[(y+(h>>1))*W+x+(w>>1)]].t;C.push({x,y,w,h,t,sz,r:hash(x,y,981)})}}
   for(const gap of[60,35,18])for(const t of types){
    /* spread them out; among the candidates, lean towards ones nearer the middle of town so they are easy to come across */
    let best=null,bs=1e9;for(const c of C){if(c.t!==t)continue;if(this.list.some(p=>Math.hypot(p.x-c.x,p.y-c.y)<gap))continue;const s=c.r*220+Math.hypot(c.x-sp.x/TS,c.y-sp.y/TS)*.8;if(s<bs){bs=s;best=c}}
    if(best)return best}}
  return null},
 clearOut(p){const x0=p.x*TS-4,y0=p.y*TS-4,x1=(p.x+p.w)*TS+4,y1=(p.y+p.h)*TS+8,inside=o=>o.k!=='b'&&o.k!=='tlight'&&o.k!=='lamp'&&o.x>=x0&&o.x<=x1&&o.y>=y0&&o.y<=y1,gone=new Set();
  for(const[k,a]of World.draw){const keep=a.filter(o=>{if(!inside(o))return true;if(o.sol)gone.add(o.sol);return false});if(keep.length!==a.length)World.draw.set(k,keep)}
  if(gone.size)for(const[k,a]of World.sol){const keep=a.filter(r=>!gone.has(r));if(keep.length!==a.length)World.sol.set(k,keep)}},
 /* ---------- building one ---------- */
 build(p){const{x,y,w,h,feat}=p,set=(tx,ty,t)=>{const i=(y+ty)*W+x+tx;if(World.tiles[i]!==T.WALK)World.tiles[i]=t};
  this.clearOut(p);
  for(let j=0;j<h;j++)for(let i=0;i<w;i++)set(i,j,T.GRASS);
  const cx=w>>1,cy=h>>1,path=(i,j)=>set(i,j,T.CONC);
  for(let i=1;i<w-1;i++){path(i,1);path(i,h-2)}for(let j=1;j<h-1;j++){path(1,j);path(w-2,j)}
  path(cx,h-1);path(cx,0);
  if(feat.fountain){for(let i=1;i<w-1;i++)path(i,cy);for(let j=1;j<h-1;j++)path(cx,j);for(let j=-1;j<=1;j++)for(let i=-2;i<=1;i++)path(cx+i,cy+j)}
  else if(!feat.pond){for(let j=1;j<h-1;j++)path(cx,j)}
  const add=(k,tx,ty,v,dx,dy)=>World.addProp(k,(x+tx)*TS+8+(dx||0),(y+ty)*TS+13+(dy||0),v||0),h1=(a,b,c)=>hash(x*31+a,y*31+b,c);
  /* boundary planting, leaving the two entrances open */
  for(let i=0;i<w;i+=2)for(const j of[0,h-1]){if(Math.abs(i-cx)<=2)continue;const r=h1(i,j,982);add(r<.5?'oak':r<.75?'tree':r<.9?'small':'bush',i,j,r*3|0)}
  for(let j=2;j<h-1;j+=2)for(const i of[0,w-1]){const r=h1(i,j,983);add(r<.45?'oak':r<.7?'pine':r<.85?'bush':'small',i,j,r*3|0)}
  for(const[i,j]of[[2,2],[w-3,2],[2,h-3],[w-3,h-3]])add('lamp',i,j);
  /* benches along the inside of the top and bottom paths, a bin beside each pair */
  const bx=w>=16?[4,w-5]:w>=12?[3,w-4]:[3,w-4];p.benches=[];
  for(const i of bx)for(const j of[2,h-3]){const b=add('bench',i,j,0);b.park=p;p.benches.push(b)}
  add('bin',bx[0]+1,2,0,4);add('bin',bx[1]+1,h-3,0,-2);
  const sign=add('parksign',cx,h-1,0,-26,0);sign.park=p;p.sign=sign;
  /* features sit in the four quarters between the paths */
  if(feat.fountain){const f=add('fountain',cx,cy,0,-8,6);p.fount=f}
  const q=[[Math.max(3,cx-3),cy-1],[Math.min(w-4,cx+3),cy-1],[Math.max(3,cx-3),cy+1],[Math.min(w-4,cx+3),cy+1]];
  /* a pond or playground moves things into the quarters: play on the left, pond on the right */
  const apart=feat.fountain||(feat.pond&&feat.play);
  if(feat.pond){const i=apart?q[1]:[cx,cy],o=add('pond',i[0],i[1],0,apart?0:-8,8);p.pond=o}
  if(feat.play){const a=apart?q[0]:[cx-2,cy],b=apart?q[2]:[Math.min(w-4,cx+2),cy],s=add('swing',a[0],a[1],0,0,w>=16?-4:0);s.park=p;p.play=s;
   const sl=add('slide',b[0],b[1],0,4,w>=16?4:0);sl.park=p;
   if(w>=16){const ss=add('seesaw',cx-5,cy-2,0,0,6);ss.park=p}
   const k=add('playkids',a[0],a[1],0,26,14);k.park=p}
  if(feat.flowers)for(const[i,j]of q){add('flowers',i,j,(i+j)%5);add('flowers',i,j,(i*j)%5,14,4);add('flowers',i,j,(i+2)%5,-14,4)}
  for(let k=0;k<(w>=12?5:3);k++){const i=2+(h1(k,1,984)*(w-4)|0),j=2+(h1(k,2,985)*(h-4)|0),[X,Y]=this.px(p,i,j);if(World.tiles[(y+j)*W+x+i]===T.GRASS&&!World.hit(X-9,Y-4,18,12))add('grassp',i,j,h1(k,3,986)*99|0)}
  /* open ground for birds, events and picnics */
  p.field=this.px(p,feat.pond&&!feat.fountain?3:q[3][0],feat.pond&&!feat.fountain?cy:q[3][1]);
  const birds=feat.birds||1,spots=[[cx+2,h-4],[q[1][0],q[1][1]]];for(let n=0;n<birds;n++){const f=add('flock',spots[n][0],spots[n][1],n,0,n?6:-4);f.park=p;p.flocks.push(f)}
  const st=add('pstage',0,0,0);st.park=p;st.x=p.field[0];st.y=p.field[1]+14;st.key=st.y-30;World.addDraw(st,st.x-60,st.y-70,120,90);
  const sky=add('psky',0,0,0);sky.park=p;sky.x=(x+cx)*TS;sky.y=(y+h)*TS;sky.key=sky.y+200;World.addDraw(sky,x*TS,y*TS,w*TS,h*TS);
  /* the jogging loop: the middle of the four outer paths */
  p.loop=[this.px(p,1,1),this.px(p,w-2,1),this.px(p,w-2,h-2),this.px(p,1,h-2)];p.len=2*(w-3+h-3)},
 /* ---------- people ---------- */
 hire(p,role,n){const site=World.region[(p.y+(p.h>>1))*W+p.x+(p.w>>1)],d=NPC.mk('civ',site,null,null),h=c=>hash(p.id*97+n,n*13+p.id,c);
  Object.assign(d,{park:p.id+1,prole:role,pidx:n,name:FN[h(991)*FN.length|0]+' '+LNM[h(992)*LNM.length|0],pers:['friendly','friendly','helpful','shy','lazy','brave','nervous','suspicious'][h(993)*8|0],sk:SKN[h(994)*SKN.length|0],hc:HCL[h(995)*HCL.length|0],sc:SCL[h(996)*SCL.length|0],r:0,on:false,roam:false,spd:role==='jog'?92:36+h(997)*14,dn:DOG_NAMES[h(998)*DOG_NAMES.length|0],dc:['#c98a4b','#3a2c20','#e8e0d0','#8a8a90','#a8602a'][h(999)*5|0]});
  d.x=(p.x+1)*TS;d.y=(p.y+1)*TS;p.cast.push(d)},
 /* who is around depends on the hour and the weather */
 wanted(d,p){const h=this.hour(),r=d.prole,ev=this.event(p);if(r==='ev')return!!ev;
  if(this.wet())return(r==='walk'||r==='dog')&&d.pidx%2===0;
  if(h>=22||h<6)return r==='walk'&&d.pidx%2===0;
  if(h<9)return r==='jog'||r==='dog'||r==='walk';
  if(h<12)return r!=='family'||d.pidx%2===0;
  if(h<18)return r!=='jog'||d.pidx%2===0;
  return r==='jog'||r==='dog'||r==='chat'||r==='walk'||r==='sit'},
 spot(d,p){const n=d.pidx,w=p.w,h=p.h,r=d.prole;
  if(r==='sit'){const b=p.benches[n%p.benches.length];return[b.x,b.y-1]}
  if(r==='walk'||r==='jog'||r==='dog')return p.loop[n%4];
  if(r==='chat'){const pair=p.cast.filter(c=>c.prole==='chat'),i=pair.indexOf(d),[X,Y]=this.px(p,w-4,(h>>1)+(h>=10?1:0));return[X+(i%2?14:0)-((i>>1)*24),Y]}
  if(r==='fount'){const o=p.fount||p.pond||p.sign;return[o.x+(n%2?-24:24),o.y+10]}
  if(r==='family'){const o=p.play||p.sign,i=p.cast.filter(c=>c.prole==='family').indexOf(d);return[o.x-22+i*14,o.y+26]}
  /* event people */
  const i=p.cast.filter(c=>c.prole==='ev').indexOf(d),e=this.event(p),[fx,fy]=p.field;
  if(e&&e.k==='fit')return[fx-24+(i%3)*24,fy+4+(i/3|0)*18];
  if(e&&e.k==='sport')return[fx+(i%2?34:-34),fy+(i<2?-8:18)];
  if(e&&e.k==='music')return i===0?[fx,fy]:[fx-30+(i-1)*20,fy+30];
  if(e&&e.k==='market')return i<2?[fx-18+i*36,fy-6]:[fx-24+(i-2)*30,fy+30];
  return[fx+Math.round(Math.cos(i*1.26)*26),fy+10+Math.round(Math.sin(i*1.26)*16)]},
 face(d,x,y){d.face=NPC.fdir(x-d.x,y-d.y)},
 /* what a park visitor does while nothing else is going on */
 live(d,p,dt,lite){const r=d.prole;
  if(!lite){d.rt-=dt;if(d.rt<=0){d.rt=.5+Math.random()*.2;NPC.prox(d);if(d.mode!=='norm')return}}
  if(r==='walk'||r==='jog'||r==='dog'){const dir=d.pidx%2?1:3;if(d.wp==null){let best=0,bd=1e9;p.loop.forEach((q,i)=>{const s=Math.hypot(q[0]-d.x,q[1]-d.y);if(s<bd){bd=s;best=i}});d.wp=best}
   if(d.wt>0){d.wt-=dt;NPC.move(d,0,0,0,dt,lite);return}
   const q=p.loop[d.wp],dx=q[0]-d.x,dy=q[1]-d.y,l=Math.hypot(dx,dy);
   if(l<7){d.wp=(d.wp+dir)%4;if(r!=='jog'&&Math.random()<.2)d.wt=1.5+Math.random()*3;return}
   if(d.blk>25){d.blk=0;d.off=(d.off||0)+1;if(d.off>3){d.x=q[0];d.y=q[1];d.off=0}else{NPC.move(d,dy/l*d.sd,-dx/l*d.sd,d.spd,.12,lite)}return}
   NPC.move(d,dx/l,dy/l,d.spd,dt,lite);return}
  const[tx,ty]=this.spot(d,p),dx=tx-d.x,dy=ty-d.y,l=Math.hypot(dx,dy);
  if(l>6&&!(r==='sit'&&l<12)){if(d.blk>20||l>200){d.x=tx;d.y=ty;d.blk=0;return}NPC.move(d,dx/l,dy/l,d.spd,dt,lite);return}
  d.vx=d.vy=0;if(r==='sit'){d.x=tx;d.y=ty;d.face='d'}
  else if(r==='chat'){const o=p.cast.find(c=>c!==d&&c.on&&c.prole==='chat'&&Math.abs(c.x-d.x)<30&&Math.abs(c.y-d.y)<12);if(o){this.face(d,o.x,o.y);if(!d.em&&Math.random()<dt*.25){d.em='💬';d.emt=1.8}}}
  else if(r==='fount'){const o=p.fount||p.pond||p.sign;this.face(d,o.x,o.y-4)}
  else if(r==='family'){const o=p.play||p.sign;this.face(d,o.x,o.y);if(!d.em&&Math.random()<dt*.08){d.em=Math.random()<.5?'💬':'🙂';d.emt=1.8}}
  else{const e=this.event(p);if(!e)return;const[fx,fy]=p.field;
   if(e.k==='fit'){d.face='d';d.anim+=dt*2.2;d.vy=Math.sin(d.anim*11)>0?10:-10}
   else if(e.k==='sport'){this.face(d,...this.ball(p))}
   else if(e.k==='music'){if(d.x===tx&&d.y===ty||l<=6){if(Math.hypot(d.x-fx,d.y-fy)<10){d.face='d';if(!d.em&&Math.random()<dt){d.em=Math.random()<.5?'🎵':'🎶';d.emt=.9}}else{this.face(d,fx,fy);if(!d.em&&Math.random()<dt*.1){d.em='👏';d.emt=1.2}}}}
   else if(e.k==='market'){this.face(d,fx,fy+(d.y<fy?30:-10))}
   else{this.face(d,fx,fy+10);if(!d.em&&Math.random()<dt*.18){d.em=['💬','🙂','🎉'][Math.random()*(e.k==='party'?3:2)|0];d.emt=1.6}}}},
 ball(p){const t=Date.now()/1000,[fx,fy]=p.field;return[fx+Math.sin(t*1.7)*30,fy+6+Math.sin(t*3.4)*10-Math.abs(Math.sin(t*5.1))*8]},
 staff(){for(const p of this.list){const near=Math.hypot((p.x+p.w/2)*TS-plx(),(p.y+p.h/2)*TS-ply())<470&&!Pl.in;
  for(const d of p.cast){if(d.mode==='talk')continue;if(d.mode==='down'&&d.on)continue;const want=near&&this.wanted(d,p);
   if(want&&!d.on&&d.mode!=='down'){const[x,y]=this.spot(d,p);d.hp=d.max;if(NPC.on(d,x,y)){d.wp=null;d.wt=Math.random();if(d.prole==='sit'){d.x=x;d.y=y}}}
   else if(!want&&d.on&&d.mode==='norm')NPC.off(d)}
  for(const b of p.benches)b.taken=p.cast.some(d=>d.on&&d.prole==='sit'&&d.mode==='norm'&&Math.hypot(d.x-b.x,d.y-(b.y-1))<6)}},
 /* ---------- events: decided by the day and the park, so they are the same after a reload ---------- */
 event(p){if(this.wet())return null;const day=Ev.day,wk=day%7>=5,h=this.hour(),r=hash(p.id+3,day+11,1001);
  if(r>(wk?.6:.3))return null;
  const kinds=p.feat.field?(wk?['market','sport','fit','party','music','gather']:['sport','fit','music','gather']):['music','gather'];
  const k=kinds[hash(p.id+5,day+17,1002)*kinds.length|0],start=k==='fit'?7:k==='market'?9:k==='music'?17:k==='party'?15:[11,13,16][hash(p.id,day,1003)*3|0],end=start+(k==='market'?7:k==='fit'?2:4);
  return h>=start&&h<end?{k,n:PARK_EVENTS[k],start,end}:null},
 /* ---------- talking ---------- */
 talk(d){const p=this.list[d.park-1],m=this.S().met,key=d.park+':'+d.pidx,back=['Back',()=>topNode(d)],bye=['Goodbye',()=>null],say=a=>a[(d.pidx+(m[key]|0)+(Math.random()*a.length|0))%a.length];
  if(d.lik<-30||d.mem.hit)return N('"I have nothing to say to you."',['Leave',()=>null]);
  let hi=PD.rep<=-40?'"Oh. I know your face. I am just here for some quiet."':PD.rep>=40?'"Hey, it is you! People say good things."':m[key]?'"You again! Nice to see you."':{friendly:'"Hi there! Lovely spot, isn\'t it?"',helpful:'"Hello! Looking for somewhere?"',shy:'"Oh... hello."',lazy:'"Mm. Hello."',brave:'"Afternoon."',nervous:'"Oh! You made me jump."',suspicious:'"Can I help you?"'}[d.pers]||'"Hello."';
  const c=[['Chat',()=>{m[key]=(m[key]|0)+1;d.lik=Math.min(100,d.lik+2);return N('"'+say(PARK_TALK[d.prole])+'"',back,bye)}],['Ask for directions',()=>this.directions(d)]];
  if(d.prole==='dog')c.push(['Pet '+d.dn,()=>{this.S().pets++;d.lik=Math.min(100,d.lik+3);d.dogHappy=NPC.clock+4;return N(say(DOG_SAY).replace('%n',d.dn),['Good dog',()=>null],back)}],['Ask about the dog',()=>N('"This is '+d.dn+'. '+say(['Rescued, and very pleased about it.','Still a puppy in the head.','Knows three tricks and uses none of them.'])+'"',back,bye)]);
  if(d.prole==='jog')c.push(['Any jogging tips?',()=>N('"Use the outer path. Start a jog at the park sign and it counts your laps."',back,bye)]);
  const e=this.event(p);if(e&&d.prole==='ev'){c.push(['What is going on?',()=>N('"'+e.n+' in '+p.n+'. We are here until about '+e.end+':00."',back,bye)]);
   if(e.k==='market')c.push(['Buy from the stall',()=>this.stall()])}
  c.push(bye);return N(hi,...c)},
 directions(d){const near=(a,f)=>{let b=null,bd=1e9;for(const o of a){const q=f(o),s=Math.hypot(q[0]-Pl.x,q[1]-Pl.y);if(s<bd){bd=s;b=q}}return b&&{x:b[0],y:b[1],d:bd}},back=['Back',()=>this.directions(d)];
  const tell=(n,t)=>{if(!t)return N('"Sorry, I do not know of one."',back);const a=Math.atan2(t.y-Pl.y,t.x-Pl.x),dir=['east','south-east','south','south-west','west','north-west','north','north-east'][(Math.round(a/(Math.PI/4))+8)%8];return N('"The nearest '+n+'? Head '+dir+', about '+Math.round(t.d/TS)+' tiles."',back,['Thanks',()=>null])};
  return N('"Where are you after?"',
   ['A shop',()=>tell('shop',near(NPC.shops,b=>[b.dx,b.dy]))],
   ['The police',()=>tell('police station',near(World.blds.filter(b=>b.leg==='police'),b=>[b.dx,b.dy]))],
   ['A bank',()=>tell('bank',near(World.blds.filter(b=>b.biz==='bank'),b=>[b.dx,b.dy]))],
   ['Another park',()=>tell('park',near(this.list.filter(p=>p!==this.list[d.park-1]),p=>[p.sign.x,p.sign.y]))],
   ['Never mind',()=>null])},
 stall(){const L=[['apple',3],['water',3],['food',9]],buy=(id,c)=>()=>{const cost=Math.round(c*Eco.ci());if(PD.money<cost)return N('"Not quite enough there."',['Back',()=>this.stall()]);if(!addItem(id,1))return N('"Your pockets are full."',['Back',()=>this.stall()]);Eco.spend(cost,'Market: '+ITEMS[id].n);toast('Bought '+ITEMS[id].n+'  −$'+cost);return this.stall()};
  return N('"Fresh from the stall. What can I get you?"',...L.map(([id,c])=>[ITEMS[id].n+' ($'+Math.round(c*Eco.ci())+')',buy(id,c)]),['Nothing, thanks',()=>null])},
 /* ---------- activities ---------- */
 feed(o){const id=['chips','apple','food','meal'].find(i=>hasItem(i));if(!id){toast('You have nothing to feed them. Buy some crisps or an apple.');return}
  takeItem(id,1);o.fed=Date.now()+9000;o.scare=0;const S=this.S();S.fed++;PD.rep=Math.min(100,PD.rep+(S.fed%5===0?1:0));toast('You scatter some '+ITEMS[id].n.toLowerCase()+'. The birds flock round.');this.tone(1800,.08,.03,2400)},
 toggleJog(p){if(this.jog){this.endJog(true);return}if(Pl.veh){toast('Get out of the vehicle first.');return}
  this.jog={p,t:0,dist:0,last:PD.stats.dist,laps:0,away:0,first:-1,seen:new Set()};this.S().jogs++;toast('🏃 Jog started. Follow the outer path (hold Shift to run). Use the sign again to stop.')},
 endJog(show){const j=this.jog;if(!j)return;this.jog=null;const S=this.S();S.laps+=j.laps;if(j.dist>S.best)S.best=Math.round(j.dist);if(show)toast('🏃 Jog finished: '+Math.round(j.dist)+' tiles, '+j.laps+' lap'+(j.laps===1?'':'s')+', '+this.mmss(j.t)+'. Best: '+S.best+' tiles.');const e=document.getElementById('pkhud');if(e)e.remove()},
 mmss(t){return(t/60|0)+':'+String(t%60|0).padStart(2,'0')},
 runJog(dt){const j=this.jog;if(!j)return;j.t+=dt;const p=j.p,moved=PD.stats.dist-j.last;j.last=PD.stats.dist;
  if(Pl.veh){this.endJog(true);return}
  const inPark=!Pl.in&&this.at(Pl.x,Pl.y,24)===p;if(inPark)j.away=0;else if((j.away+=dt)>4){this.endJog(true);return}
  const tx=Pl.x/TS-p.x,ty=Pl.y/TS-p.y,onPath=inPark&&(tx<3||ty<3||tx>p.w-3||ty>p.h-3);
  if(onPath&&moved>0&&moved<3){j.dist+=moved}
  /* a lap is all four corners of the loop and back to the first one */
  const k=p.loop.findIndex(c=>Math.hypot(c[0]-Pl.x,c[1]-Pl.y)<28);if(k>=0&&onPath){if(j.first<0)j.first=k;if(k===j.first&&j.seen.size===4){j.laps++;j.seen.clear();toast('🏃 Lap '+j.laps+' done!');this.tone(880,.12,.04)}j.seen.add(k)}
  let e=document.getElementById('pkhud');if(!e){e=document.createElement('div');e.id='pkhud';e.style.cssText='position:fixed;left:50%;top:10px;transform:translateX(-50%);z-index:8;background:rgba(14,18,26,.92);border:3px solid #5fd18a;color:#fff;font:bold 12px monospace;padding:5px 12px;pointer-events:none';document.body.appendChild(e)}
  e.style.display=state==='play'?'block':'none';e.textContent='🏃 '+p.n+' · '+Math.round(j.dist)+' tiles · lap '+j.laps+' · '+this.mmss(j.t)+(onPath?'':' · off the path')},
 playOn(o){if(Pl.sit){standUp();return}const t0=Date.now();
  if(o.k==='swing'){sitAt(o.x-7,o.y-3,'d',o.x-7,o.y+10);Pl.sit.swing=o;Pl.sit.pose=1;PD.st=Math.min(PD.smax,PD.st+10)}
  else if(o.k==='seesaw'){sitAt(o.x-10,o.y-3,'r',o.x-10,o.y+10);Pl.sit.see=o;Pl.sit.pose=1;PD.st=Math.min(PD.smax,PD.st+10)}
  else{sitAt(o.x-9,o.y-20,'r',o.x+16,o.y+6);Pl.sit.slide={o,t0};Pl.sit.pose=1;toast('Wheee!')}},
 ride(){const s=Pl.sit;if(!s)return;const t=Date.now()/1000;
  if(s.swing){const o=s.swing;Pl.x=o.x-7;Pl.y=o.y-3+Math.sin(t*3.2)*3;o.used=t}
  else if(s.see){const o=s.see;Pl.x=o.x-10;Pl.y=o.y-4+Math.sin(t*3)*4;o.used=t}
  else if(s.slide){const k=(Date.now()-s.slide.t0)/1100,o=s.slide.o;if(k>=1){standUp();return}Pl.x=o.x-9+k*24;Pl.y=o.y-20+k*24}},
 /* ---------- sound ---------- */
 tone(f,d,v,sl){try{Aud.tone('park',f,d,'sine',v,sl)}catch(e){}},
 ambient(dt){this.chirp-=dt;this.note-=dt;if(state!=='play'||Pl.in)return;
  for(const p of this.list){const e=this.event(p);if(e&&e.k==='music'&&this.note<=0){const d=Math.hypot(p.field[0]-Pl.x,p.field[1]-Pl.y);if(d<260){const N2=[392,440,494,587,659];this.tone(N2[Math.random()*5|0],.3,.05*(1-d/300));this.note=.28}}}
  if(this.chirp>0)return;this.chirp=1.4+Math.random()*3;if(!this.at(Pl.x,Pl.y,60)||this.wet())return;
  if(this.night()){for(let i=0;i<3;i++)setTimeout(()=>this.tone(4100,.04,.012),i*90)}else{const f=2200+Math.random()*900;this.tone(f,.09,.022,f*1.3);setTimeout(()=>this.tone(f*1.15,.07,.018,f*.9),130)}},
 update(dt){this.hudT-=dt;if(this.hudT<=0){this.hudT=.5;this.staff();
   const p=!Pl.in&&this.at(Pl.x,Pl.y);if(p!==this.inside){this.inside=p;if(p){const e=this.event(p);toast('🌳 '+p.n+(e?' · '+e.n+' on now':''))}}}
  this.ride();this.runJog(dt);this.ambient(dt)},
 gen(){if(this.jog)this.endJog(false);this.list=[];this.cand=null;this.inside=null;PKS.S=this.fresh();const free=this.ground();
  for(const[n,size,types,feat]of PARK_PLANS){const c=this.find(free,size,types);if(!c)continue;const p={id:this.list.length,n,x:c.x,y:c.y,w:c.w,h:c.h,size:c.sz,feat,cast:[],benches:[],flocks:[]};this.list.push(p)}
  this.cand=null;
  const mm=World.mini.getContext('2d');
  for(const p of this.list){this.build(p);mm.fillStyle='#3f9a4a';mm.fillRect(p.x,p.y,p.w,p.h);mm.fillStyle='#b9bcc2';mm.fillRect(p.x+1,p.y+1,p.w-2,1);mm.fillRect(p.x+1,p.y+p.h-2,p.w-2,1);mm.fillRect(p.x+1,p.y+1,1,p.h-2);mm.fillRect(p.x+p.w-2,p.y+1,1,p.h-2)}
  Render.chunks.clear();NPC.pc.fill(0);
  for(const p of this.list){const cast=PARK_CAST[p.size].filter(r=>r!=='family'||p.feat.play);cast.concat(['ev','ev','ev','ev','ev']).forEach((r,i)=>this.hire(p,r,i))}}};
/* ---------- drawing ---------- */
Object.assign(HB,{parksign:[18,4],pond:[44,20],swing:[24,5],slide:[18,6],seesaw:[26,4]});
for(const k of['parksign','flock','swing','slide','seesaw'])INTER.add(k);
Object.assign(DR,{
 parksign(g,o){const x=Math.round(o.x),y=Math.round(o.y),n=o.park?o.park.n:'Park';Q(g,'#5a3d22',x-12,y-14,3,14);Q(g,'#5a3d22',x+9,y-14,3,14);g.font='bold 6px monospace';const w=Math.max(30,g.measureText(n).width+8);
  Q(g,'#14301c',x-w/2-1,y-25,w+2,13);Q(g,'#2f6b3a',x-w/2,y-24,w,11);g.fillStyle='#f2f0e0';g.textAlign='center';g.fillText(n,x,y-16);g.textAlign='left'},
 pond(g,o,t){const x=Math.round(o.x),y=Math.round(o.y),E=(c,rx,ry,dy)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y-10+(dy||0),rx,ry,0,0,7);g.fill()};
  E('#8d8f86',27,15);E('#2f6f9e',24,12);E('#3a86b8',20,9,1);
  for(let i=0;i<3;i++){const a=t*.5+i*2.1;Q(g,'rgba(220,245,255,.55)',x+Math.round(Math.cos(a)*13),y-10+Math.round(Math.sin(a*1.7)*6),4,1)}
  if(Env.rain>.3)for(let i=0;i<5;i++){const k=(t*2+i*.37)%1,px=x-18+((i*13)%34),py=y-16+((i*7)%12);g.strokeStyle='rgba(220,240,255,'+(1-k)+')';g.lineWidth=1;g.beginPath();g.ellipse(px,py,1+k*4,.6+k*2,0,0,7);g.stroke()}
  Q(g,'#4a9a4a',x+9,y-7,6,3);Q(g,'#4a9a4a',x-15,y-14,5,3);Q(g,'#f0a0c0',x+11,y-8,2,2);
  if(!Parks.night()){const dx=Math.round(Math.sin(t*.35+o.x)*12);Q(g,'#e8e2d0',x+dx-3,y-13,7,4);Q(g,'#2a6a3a',x+dx+(Math.cos(t*.35+o.x)>0?3:-5),y-16,3,3)}},
 swing(g,o,t){const x=Math.round(o.x),y=Math.round(o.y),used=o.used&&Date.now()/1000-o.used<.2;sh(g,x,y,26);Q(g,'#b5412e',x-13,y-28,2,28);Q(g,'#b5412e',x+11,y-28,2,28);Q(g,'#c9503a',x-13,y-29,26,2);
  for(const[ox,mine]of[[-7,1],[6,0]]){const s=mine&&used?Math.round(Math.sin(Date.now()/1000*3.2)*3):Math.round(Math.sin(t*1.4+ox)*1);Q(g,'#888',x+ox-3,y-27,1,19+s);Q(g,'#888',x+ox+3,y-27,1,19+s);Q(g,'#3a3d42',x+ox-4,y-8+s,9,2)}},
 slide(g,o){const x=Math.round(o.x),y=Math.round(o.y);sh(g,x,y,24);Q(g,'#777',x-13,y-22,2,22);Q(g,'#777',x-7,y-22,2,22);for(let i=4;i<22;i+=4)Q(g,'#999',x-12,y-i,6,1);Q(g,'#2c6fb5',x-13,y-23,10,3);
  for(let i=0;i<20;i++){Q(g,'#f0c030',x-4+i,y-22+i,3,4);Q(g,'#c89a20',x-4+i,y-18+i,3,1)}},
 seesaw(g,o,t){const x=Math.round(o.x),y=Math.round(o.y),used=o.used&&Date.now()/1000-o.used<.2,a=used?Math.sin(Date.now()/1000*3)*4:2;sh(g,x,y,30);Q(g,'#555',x-2,y-6,4,6);
  for(let i=-14;i<=14;i++)Q(g,'#3a9a6a',x+i,Math.round(y-7+i/14*a),1,2);Q(g,'#222',x-12,Math.round(y-10-a*.85),1,4);Q(g,'#222',x+11,Math.round(y-10+a*.8),1,4)},
 /* children at play are part of the scenery: they are not characters, so nothing can happen to them */
 playkids(g,o,t){if(Parks.wet()||Env.t<9||Env.t>=19)return;const x=Math.round(o.x),y=Math.round(o.y);
  for(let i=0;i<2;i++){const a=t*1.6+i*3.14,kx=x+Math.round(Math.cos(a)*14),ky=y+Math.round(Math.sin(a)*6),b=Math.round(Math.abs(Math.sin(t*9+i))*2),c=['#e05a4a','#4aa0d0'][i];
   Q(g,'rgba(0,0,0,.25)',kx-3,ky-1,6,2);Q(g,'#3a4a6a',kx-2,ky-4,2,4-b/2);Q(g,'#3a4a6a',kx+1,ky-4,2,3);Q(g,c,kx-3,ky-8-b,6,4);Q(g,'#e8b88a',kx-2,ky-12-b,5,4);Q(g,['#3a2616','#d9b46a'][i],kx-2,ky-13-b,5,2)}},
 flock(g,o,t){const x=Math.round(o.x),y=Math.round(o.y);if(Parks.wet()||Parks.night()){o.gone=true;return}o.gone=false;const now=Date.now(),fed=o.fed>now,away=o.scare>now;
  for(let i=0;i<(fed?9:5);i++){const h=hash(i,o.v,1010),h2=hash(i,o.v,1011);let bx=x+Math.round((h-.5)*(fed?22:38)),by=y+Math.round((h2-.5)*(fed?10:18)),up=0;
   if(away){const k=Math.min(1,(now-(o.scare-6000))/900),back=Math.max(0,1-(o.scare-now)/900);up=Math.round((k-back)*(40+h*30));bx+=Math.round((k-back)*(h-.5)*90)}
   const peck=!up&&Math.sin(t*5+i*2.3)>.5?1:0,c=i%3===0?'#9aa4b4':i%3===1?'#6e7686':'#c8ccd4';
   if(fed&&!up){Q(g,'#e8d890',x+Math.round((h2-.5)*20),y+Math.round((h-.5)*8),1,1)}
   Q(g,'rgba(0,0,0,.2)',bx-2,by,5,1);
   if(up>3){const f=Math.sin(t*22+i)>0?-2:1;Q(g,c,bx-1,by-4-up,3,2);Q(g,c,bx-4,by-4-up+f,3,1);Q(g,c,bx+2,by-4-up+f,3,1)}
   else{Q(g,c,bx-2,by-3-up,4,3);Q(g,c,bx+(h>.5?2:-3),by-5+peck*2-up,2,2);Q(g,'#d8803a',bx+(h>.5?4:-4),by-4+peck*2-up,1,1)}}},
 /* drifting leaves and the odd bird passing overhead */
 psky(g,o,t){const p=o.park;if(!p||Parks.wet())return;const X=p.x*TS,Y=p.y*TS,w=p.w*TS,h=p.h*TS,wind=1+(Env.cloud||0)*2;
  for(let i=0;i<Math.round(w/28);i++){const a=hash(i,p.id,1020),b=hash(i,p.id,1021),x=X+((a*w+t*9*wind*(1+b))%w),y=Y+((b*h+t*(5+a*7))%h)+Math.sin(t*2+i)*3;g.fillStyle=['#8ab04a','#c8a040','#5a9a3a'][i%3];g.fillRect(x|0,y|0,Math.sin(t*5+i)>0?3:2,1)}
  if(!Parks.night()){const k=(t*.07+p.id*.37)%1;if(k<.6){const x=X+k/.6*w,y=Y+10+p.id*3+Math.sin(t*3)*4,f=Math.sin(t*14)>0?-2:1;g.fillStyle='#2a2e36';g.fillRect(x|0,y|0,3,1);g.fillRect((x-3)|0,(y+f)|0,3,1);g.fillRect((x+3)|0,(y+f)|0,3,1)}}},
 /* whatever an event needs standing on the grass */
 pstage(g,o,t){const p=o.park,e=p&&Parks.event(p);if(!e)return;const[x,y]=p.field.map(Math.round),R=(c,a,b,w,h)=>Q(g,c,a,b,w,h);
  if(e.k==='market')for(const s of[-18,18]){const X=x+s;R('#555',X-11,y-30,1,22);R('#555',X+10,y-30,1,22);for(let i=0;i<6;i++)R(i%2?'#f2f0e6':s<0?'#c0392b':'#2c6fb5',X-12+i*4,y-33,4,5);R('#7a5a38',X-12,y-6,24,7);for(let i=0;i<5;i++)R(['#c94030','#e0a040','#6fb04a','#e8d890','#8a5ac0'][i],X-10+i*4,y-9,3,3)}
  else if(e.k==='music'){R('#6a4426',x-22,y-2,44,6);R('#8a6038',x-22,y-2,44,2);R('#20242c',x+12,y-12,8,12);R('#555',x+14,y-10,4,4);R('#888',x-12,y-14,1,14);R('#333',x-14,y-16,5,3)}
  else if(e.k==='sport'){const[bx,by]=Parks.ball(p);R('rgba(0,0,0,.25)',Math.round(bx)-3,y+12,6,2);R('#fff',Math.round(bx)-2,Math.round(by)-2,5,5);R('#222',Math.round(bx)-1,Math.round(by)-1,2,2);for(const s of[-52,48]){R('#eee',x+s,y-10,1,22);R('#eee',x+s,y-10,5,1)}}
  else if(e.k==='party'){for(const s of[-40,40])R('#555',x+s,y-40,1,40);for(let i=0;i<=16;i++){const X=x-40+i*5,Y=y-38+Math.sin(i/16*3.14)*7;R(['#e04a4a','#f2c040','#4ab56a','#4a7fb5'][i%4],X,Math.round(Y),3,4)}R('#f2f0e6',x-10,y+2,20,5);R('#e07a9a',x-4,y-3,8,5)}
  else if(e.k==='gather'){R('#c84a4a',x-14,y+4,28,12);R('#f2f0e6',x-14,y+9,28,2);R('#a07c50',x-4,y+5,8,5)}
  else R('#3a6a8a',x-34,y+28,68,3)}});
AC.parksign=o=>({n:o.park.n,a:[E_(Parks.jog?'Stop jogging':'Start a jog',()=>Parks.toggleJog(o.park)),R_('Park notice',()=>{const p=o.park,e=Parks.event(p),S=Parks.S();toast('🌳 '+p.n+(e?' · '+e.n+' until '+e.end+':00':' · No event right now')+' · Your best jog: '+S.best+' tiles')})]});
AC.flock=o=>o.gone||o.scare>Date.now()?null:{n:'Birds',a:[E_('Feed the birds',()=>Parks.feed(o))]};
AC.swing=o=>({n:'Swing',a:[E_(Pl.sit?'Get off':'Swing',()=>Parks.playOn(o))]});
AC.seesaw=o=>({n:'Seesaw',a:[E_(Pl.sit?'Get off':'Sit on it',()=>Parks.playOn(o))]});
AC.slide=o=>({n:'Slide',a:[E_('Go down',()=>Parks.playOn(o))]});
/* ---------- wiring ---------- */
/* a sitting pose, used for benches and the playground; a bench someone is on cannot be taken */
{const ob=AC.bench;AC.bench=o=>{const b=ob(o);b.a[0]=['E','Sit',()=>{if(Pl.sit){standUp();return}if(o.taken){toast('Someone is sitting there.');return}sitAt(o.x,o.y-2,'d',o.x,o.y+9);Pl.sit.pose=1}];return b}}
const sitting=(g,x,y,legs,draw)=>{g.save();g.beginPath();g.rect(x-14,y-34,28,30);g.clip();g.translate(0,2);draw();g.restore();Q(g,legs,x-4,y-4,3,3);Q(g,legs,x+1,y-4,3,3);Q(g,'#1a1a1a',x-4,y-1,3,2);Q(g,'#1a1a1a',x+1,y-1,3,2)};
{const op=DR.pl;DR.pl=function(g,o,t){if(!Pl.sit||!Pl.sit.pose||Pl.veh||Pl.in)return op.apply(this,arguments);sitting(g,Math.round(Pl.x),Math.round(Pl.y),Wardrobe.colour('legs'),()=>op.call(this,g,o,t))}}
{const on=DR.npc;DR.npc=function(g,d,t){if(!d.park||d.mode==='down')return on.apply(this,arguments);
  if(d.prole==='sit'&&d.mode==='norm'&&Math.hypot(d.vx,d.vy)<1)return sitting(g,Math.round(d.x),Math.round(d.y),d.pc,()=>on.call(this,g,d,t));
  if(d.prole==='dog'){/* the dog trots a little way behind, on a lead */
   const mv=Math.hypot(d.vx,d.vy)>6;if(d.dx==null||Math.hypot(d.dx-d.x,d.dy-d.y)>60){d.dx=d.x-12;d.dy=d.y+2}
   const gap=Math.hypot(d.x-d.dx,d.y-d.dy);if(gap>14){d.dx+=(d.x-d.dx)*.06;d.dy+=(d.y-d.dy)*.06}
   const x=Math.round(d.dx),y=Math.round(d.dy),r=d.x>=d.dx,s=mv&&Math.sin(t*14)>0?1:0,wag=Math.sin(t*(d.dogHappy>NPC.clock?26:8))>0?-1:0;
   g.strokeStyle='#8a3030';g.lineWidth=.7;g.beginPath();g.moveTo(Math.round(d.x),Math.round(d.y)-7);g.lineTo(x+(r?4:-4),y-6);g.stroke();
   Q(g,'rgba(0,0,0,.25)',x-5,y-1,10,2);Q(g,d.dc,x-4,y-6,8,4);Q(g,d.dc,x+(r?3:-6),y-9,4,4);Q(g,'#111',x+(r?6:-6),y-8,1,1);Q(g,d.dc,x-3+s,y-2,2,2);Q(g,d.dc,x+2-s,y-2,2,2);Q(g,d.dc,x+(r?-5:4),y-8+wag,1,3);
   if(d.dogHappy>NPC.clock){g.font='6px sans-serif';g.textAlign='center';g.fillText('❤',x,y-12);g.textAlign='left'}}
  return on.apply(this,arguments)}}
{const oa=NPC.ai;NPC.ai=function(d,dt,lite){if(!d.park||d.mode!=='norm')return oa.apply(this,arguments);if(d.em&&(d.emt-=dt)<=0)d.em=null;if(d.call&&this.clock>d.call){d.call=0;d.em='📞';d.emt=2;this.report(d.cx,d.cy)}const p=Parks.list[d.park-1];if(p)Parks.live(d,p,dt,lite)}}
{const os=NPC.sched;NPC.sched=function(d,h){if(d.park)return'park';return os.apply(this,arguments)}}
{const ot=topNode;topNode=function(d){return d&&d.park?Parks.talk(d):ot(d)}}
{const ou=update;update=function(dt){ou.apply(this,arguments);if(!Parks.list.length)return;Parks.update(dt);const now=Date.now();
  /* birds take off when you get too close, unless you are feeding them */
  if(!Pl.in)for(const p of Parks.list)for(const o of p.flocks)if(!o.gone&&!(o.fed>now)&&!(o.scare>now)&&Math.hypot(Pl.x-o.x,Pl.y-o.y)<(Pl.run?34:7))o.scare=now+6000}}
/* sound slider for the park ambience */
Sfx.groups['Rain & world'].park='Parks (birds & music)';if(!Number.isFinite(Cfg.effectVol.park))Cfg.effectVol.park=1;
{const op=Sfx.preview;Sfx.preview=function(k){if(k!=='park')return op.apply(this,arguments);Parks.tone(2400,.12,.05,3100)}}
UIP.LEG.push(['park','Public parks','#3fbf5a']);
{const om=UIP.mapDyn;UIP.mapDyn=function(){const o=om.apply(this,arguments);for(const p of Parks.list)o.push({k:'park',x:p.x+p.w/2,y:p.y+p.h/2,n:p.n});return o}}
{const og=genWorld;genWorld=function(){const r=og.apply(this,arguments);try{Parks.gen()}catch(e){console.warn('parks',e)}return r}}
Save.ROOTS.push(['PKS',()=>PKS]);
