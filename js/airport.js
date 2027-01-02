'use strict';
/* ===== AIRPORT: Aurelia Field International =====
   This file: airlines, destinations, the flight timetable, placing the airport, the grounds and aircraft, and every
   inside (three terminal areas and the six destinations). air-life.js adds people, tickets, check-in, security,
   boarding, flying, screens, jobs, phone, map, transport and saving.
   The airport is built after the save baseline on empty land using only hash(), so older saves load unchanged.
   The timetable is a pure function of the day, so screens, phone and gates always agree and survive a reload. */
const AIR={S:null};
const AP_NAME='Aurelia Field International',AP_SHORT='Aurelia Field';
/* ---------- new goods ---------- */
{const G={a_pillow:['Neck Pillow','🛏️',14,'Makes a long flight bearable. Use once a day.','play'],
 a_perfume:['Duty Free Perfume','🧴',46,'A generous present.','gift'],
 a_choc:['Giant Chocolate Bar','🍫',12,'Airport sized. Restores stamina.',{type:'food',st:40}],
 a_shell:['Solana Seashell','🐚',9,'A keepsake from Port Solana.','gift'],
 a_tower:['Miniature Spire','🗼',18,'A tiny copy of the Vellmar Spire.','gift'],
 a_scarf:['Frosthollow Wool','🧣',24,'Thick mountain wool. Makes a warm present.','gift'],
 a_jam:['Eddington Jam','🍯',7,'Made in somebody’s kitchen.',{type:'food',st:25,heal:8}],
 a_pen:['Kingsgate Fountain Pen','🖋️',55,'Very businesslike.','gift'],
 a_mask:['Maravel Carving','🗿',65,'Carved island wood.','gift']};
 for(const id in G){const[n,i,p,d,x]=G[id];ITEMS[id]=Object.assign({id,n,i,p,d,c:'#a8d8e8',type:'misc',max:5},typeof x==='string'?{mall:x}:x)}}
Object.assign(MST,{
 dutyfree:{cat:'Gifts & jewellery',sub:'Duty free',biz:'a_duty',col:'#8a2a6a',art:'case',s:['a_perfume','a_choc','m_goldwatch','m_necklace','m_flowers']},
 travel:{cat:'Travel',sub:'Travel accessories',biz:'a_travel',col:'#2a6a8a',art:'shelf',s:['a_pillow','m_novel','m_guide','water','pills','a_choc']},
 sv_solana:{cat:'Local',sub:'Harbour stall',biz:'a_sv1',col:'#1f9ac0',art:'shelf',s:['a_shell','water','apple']},
 sv_vellmar:{cat:'Local',sub:'City souvenirs',biz:'a_sv2',col:'#6a3ab0',art:'shelf',s:['a_tower','coffee','m_guide']},
 sv_frost:{cat:'Local',sub:'Mountain outfitter',biz:'a_sv3',col:'#3a6a8a',art:'shelf',s:['a_scarf','coffee','m_protein']},
 sv_edd:{cat:'Local',sub:'Village stores',biz:'a_sv4',col:'#6a8a3a',art:'shelf',s:['a_jam','apple','m_card']},
 sv_kings:{cat:'Local',sub:'Executive shop',biz:'a_sv5',col:'#2a3a5a',art:'case',s:['a_pen','m_goldwatch','coffee']},
 sv_mar:{cat:'Local',sub:'Beach market',biz:'a_sv6',col:'#d87a2a',art:'shelf',s:['a_mask','a_shell','juice','apple']}});
Object.assign(BIZ,Object.fromEntries(Object.entries(MST).filter(([,t])=>t.biz&&/^a_/.test(t.biz)).map(([k,t])=>[t.biz,{n:t.sub,sg:t.sub.toUpperCase(),h:[0,24],s:t.s}])));
/* ---------- destinations ---------- */
const AP_DEST={
 sol:{n:'Port Solana',kind:'Nearby coastal city',h:1.5,fare:70,intl:false,floor:'sand',shop:['sv_solana','Solana Harbour Stall'],eat:['juice','Pier Juice'],sight:['Lighthouse point','The white lighthouse has watched the harbour for a century.'],act:['Swim in the sea','The water is cold and perfect.'],about:'Sea air, fishing boats and a lighthouse.',hi:['Lovely morning on the water.','The ferry is late again.','Try the juice by the pier.']},
 vel:{n:'Vellmar',kind:'Large international city',h:5,fare:240,intl:true,floor:'conc',shop:['sv_vellmar','Spire Souvenirs'],eat:['burger','Vellmar Street Grill'],sight:['The Vellmar Spire','The tallest thing you have ever seen. The top is in a cloud.'],act:['Ride the sky deck','The whole city spreads out like a circuit board.'],about:'Towers, neon and a crowd that never stops.',hi:['Keep moving, friend.','You are not from Vellmar, are you?','The Spire is better at night.']},
 fro:{n:'Frosthollow',kind:'Mountain destination',h:2,fare:95,intl:false,floor:'snow',shop:['sv_frost','Summit Outfitters'],eat:['cafe','The Warm Kettle'],sight:['Eagle Ridge lookout','Peaks all the way to the horizon, and absolute quiet.'],act:['Hike the ridge trail','Your legs complain and your head clears.'],about:'Snow, pine smoke and wooden chalets.',hi:['Wrap up warm.','Fresh snow last night.','Best soup on the mountain is here.']},
 edd:{n:'Little Eddington',kind:'Smaller regional city',h:1,fare:45,intl:false,floor:'grass',shop:['sv_edd','Eddington Village Stores'],eat:['bakery','Mill Lane Bakery'],sight:['Old market cross','People have been arguing about vegetables here for five hundred years.'],act:['Stroll the green','Ducks, benches and no hurry at all.'],about:'A market town where everybody knows the dog’s name.',hi:['Nice day for it.','You will be wanting the bakery.','Not much happens here. Lovely, is it not?']},
 kin:{n:'Kingsgate',kind:'Major business centre',h:2.5,fare:130,intl:false,floor:'stone',shop:['sv_kings','The Executive Desk'],eat:['pizza','Exchange Trattoria'],sight:['The Exchange floor','Screens, shouting and fortunes moving by the second.'],act:['Attend a trade talk','You learn something and collect a free pen in spirit.'],about:'Glass offices and people walking very fast.',hi:['I have a meeting in four minutes.','Markets are up.','Time is money. Mostly money.']},
 mar:{n:'Isla Maravel',kind:'Distant overseas island',h:9,fare:420,intl:true,floor:'sand',shop:['sv_mar','Maravel Beach Market'],eat:['dessert','Coconut Shade'],sight:['The sleeping volcano','It smokes a little. The locals say that is just snoring.'],act:['Snorkel the reef','Fish in colours you have no names for.'],about:'Palms, turquoise water and a volcano.',hi:['No rush here.','Welcome to the island!','The reef is shy in the mornings.']}};
/* ---------- airlines ---------- */
const AP_LINES=[
 {id:'gw',code:'GW',n:'Gullwing Air',col:'#16948e',col2:'#f4f0e4',mark:'wing',plane:'medium',mul:.9,to:['sol','edd','mar'],tag:'Friendly fares to the coast and beyond.'},
 {id:'cl',code:'CL',n:'Crownline',col:'#1e2f6a',col2:'#e8c24a',mark:'crown',plane:'large',mul:1.25,to:['vel','mar','kin'],tag:'Long haul, done properly.'},
 {id:'su',code:'SX',n:'Summit Express',col:'#2f7a3a',col2:'#ffffff',mark:'peak',plane:'small',mul:1,to:['fro','edd','sol'],tag:'Small planes, short hops, big views.'},
 {id:'va',code:'VM',n:'Vermilion Airways',col:'#c0342a',col2:'#f4e4c8',mark:'arrow',plane:'medium',mul:1.1,to:['kin','vel','sol'],tag:'The business traveller’s red line.'}];
/* a logo drawn with shapes, used on signs, aircraft tails and screens */
const apLogo=(g,al,x,y,s)=>{Q(g,al.col,x-s,y-s,s*2,s*2);g.fillStyle=al.col2;g.strokeStyle=al.col2;g.lineWidth=Math.max(1,s/4);g.beginPath();
 if(al.mark==='wing'){g.moveTo(x-s*.7,y+s*.2);g.quadraticCurveTo(x-s*.2,y-s*.8,x+s*.8,y-s*.4);g.quadraticCurveTo(x,y-s*.2,x-s*.7,y+s*.2)}
 else if(al.mark==='crown'){g.moveTo(x-s*.7,y+s*.5);g.lineTo(x-s*.7,y-s*.5);g.lineTo(x-s*.3,y);g.lineTo(x,y-s*.7);g.lineTo(x+s*.3,y);g.lineTo(x+s*.7,y-s*.5);g.lineTo(x+s*.7,y+s*.5)}
 else if(al.mark==='peak'){g.moveTo(x-s*.8,y+s*.5);g.lineTo(x-s*.2,y-s*.6);g.lineTo(x+s*.1,y-s*.1);g.lineTo(x+s*.35,y-s*.4);g.lineTo(x+s*.8,y+s*.5)}
 else{g.moveTo(x-s*.7,y-s*.5);g.lineTo(x+s*.8,y);g.lineTo(x-s*.7,y+s*.5);g.lineTo(x-s*.3,y)}
 g.fill()};
/* ================= the timetable ================= */
const absNow=()=>Ev.day*24+Env.t;
const apClock=a=>{const h=((a%24)+24)%24;let H_=h|0,m=Math.round((h-H_)*60);if(m===60){m=0;H_=(H_+1)%24}return(H_<10?'0':'')+H_+':'+(m<10?'0':'')+m};
/* every route is flown twice a day each way: 4 airlines × 3 destinations × 2 = 24 departures */
const AP_ROUTES=[];for(let k=0;k<2;k++)for(let j=0;j<3;j++)for(let a=0;a<4;a++){const n=AP_ROUTES.length;AP_ROUTES.push({n,al:a,dest:AP_LINES[a].to[j],dep:Math.round((6+n*.67)*4)/4,ret:Math.round((6+(n*.67+5)%16)*4)/4,gate:1+n%6})}
const Flights={
 memo:{},
 /* ret false: home to destination. ret true: destination to home */
 get(day,n,ret){const k=day+':'+n+':'+(ret?1:0)+':'+World.seed;let f=this.memo[k];if(f)return f;const r=AP_ROUTES[n],al=AP_LINES[r.al],D=AP_DEST[r.dest],h=hash(n+(ret?40:0),day,3301),
  cancel=h<.03,delay=!cancel&&h<.13?.5+Math.round(hash(n,day,3303)*4)/4:0,early=!cancel&&!delay&&h<.19?.25:0,sch=day*24+(ret?r.ret:r.dep),dep=sch+delay,gate0=r.gate,gate=!ret&&hash(n,day,3302)<.1?1+(r.gate+1+((hash(n,day,3304)*4)|0))%6:gate0;
  f={day,n,ret:!!ret,al,dest:r.dest,no:al.code+' '+(100+n*2+(ret?1:0)),sch,dep,arr:dep+D.h-early,dur:D.h-early,cancel,delay,early,gate,gate0};
  if(Object.keys(this.memo).length>600)this.memo={};return this.memo[k]=f},
 /* one of Scheduled, Check-in Open, Boarding, Gate closed, Departed, Arrived, Delayed, Cancelled */
 status(f,now){if(now==null)now=absNow();if(f.cancel)return'Cancelled';if(now>=f.arr)return'Arrived';if(now>=f.dep)return'Departed';if(now>=f.dep-.08)return'Gate closed';if(now>=f.dep-.75)return'Boarding';if(f.delay&&now>=f.sch-6)return'Delayed';if(now>=f.dep-4)return'Check-in Open';return'Scheduled'},
 /* the next departures (or arrivals) from the home airport's point of view */
 board(arrivals,count,now){if(now==null)now=absNow();const d=Math.floor(now/24),L=[];for(let day=d-1;day<=d+1;day++){if(day<0)continue;for(let n=0;n<AP_ROUTES.length;n++){const f=this.get(day,n,arrivals),t=arrivals?f.arr:f.dep;if(t>now-1.2&&t<now+20)L.push(f)}}
  return L.sort((a,b)=>arrivals?a.arr-b.arr:a.dep-b.dep).slice(0,count||12)},
 /* what can still be bought: to `dest` (ret false) or home from it (ret true) */
 bookable(dest,ret,now){if(now==null)now=absNow();const d=Math.floor(now/24),L=[];for(let day=d;day<=d+1;day++)for(const r of AP_ROUTES){if(dest&&r.dest!==dest)continue;const f=this.get(day,r.n,ret);if(!f.cancel&&now<f.dep-.3&&f.dep<now+30)L.push(f)}return L.sort((a,b)=>a.dep-b.dep)},
 fare(f,biz){const D=AP_DEST[f.dest],route=typeof Air!=='undefined'?Air.promo(f.dest):0;let p=D.fare*f.al.mul*(1+(hash(f.n,f.day,3305)-.5)*.16)*(biz?2.4:1)*Eco.ci();if(route)p*=1-route/100;return Math.max(10,Math.round(p))}};
/* ================= placing it ================= */
const AP_W=56,AP_H=30;
const Airport={b:null,zone:0,stores:[],blocked:[],
 /* the city is built wall to wall, so the airport takes open country: no buildings, paved roads or water inside it.
    Dirt tracks and farm clutter give way to the runway. */
 ground(){const bad=new Uint8Array(W*H),mark=(x0,y0,ww,hh)=>{for(let y=Math.max(0,y0);y<Math.min(H,y0+hh);y++)for(let x=Math.max(0,x0);x<Math.min(W,x0+ww);x++)bad[y*W+x]=1};
  for(let i=0;i<W*H;i++){const t=World.tiles[i];if(t===T.ROAD||t===T.WATER||t===T.BRIDGE)bad[i]=1}
  for(const b of World.blds)mark(b.x-1,b.y-3,b.w+2,b.h+5);
  const ok=new Set(['tree','pine','oak','small','dead','palm','bush','flowers','grassp','rock','log','mailbox','fence','bench','bin','sign','hydrant','lamp','tlight','b','hay','mach','cont','cone','crate','barrel']);
  for(const a of World.draw.values())for(const o of a)if(!ok.has(o.k))mark((o.x/TS|0)-2,(o.y/TS|0)-2,5,5);
  /* the driveway may cross roads (that is the point) but not water or anything built */
  this.block=bad.map((v,i)=>v&&World.tiles[i]!==T.ROAD?1:0);
  const S=new Int32Array((W+1)*(H+1));for(let y=0;y<H;y++)for(let x=0;x<W;x++)S[(y+1)*(W+1)+x+1]=bad[y*W+x]+S[y*(W+1)+x+1]+S[(y+1)*(W+1)+x]-S[y*(W+1)+x];
  return(x,y,w,h)=>S[(y+h)*(W+1)+x+w]-S[y*(W+1)+x+w]-S[(y+h)*(W+1)+x]+S[y*(W+1)+x]===0},
 /* shortest way from the bottom of the plot to a city road, three tiles wide */
 way(cx,top){const B=this.block,open=(x,y)=>{if(x<2||y<top||x>=W-2||y>=H-2)return false;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)if((y+j>=top)&&B[(y+j)*W+x+i])return false;return true};
  if(!open(cx,top))return null;const from=new Int32Array(W*H).fill(-1),q=[top*W+cx];from[q[0]]=q[0];
  for(let h=0;h<q.length&&h<9000;h++){const i=q[h],x=i%W,y=i/W|0;if(World.tiles[i]===T.ROAD){const path=[];for(let k=i;;k=from[k]){path.push([k%W,k/W|0]);if(from[k]===k)break}return path.reverse()}
   for(const[nx,ny]of[[x,y+1],[x-1,y],[x+1,y],[x,y-1]]){const n=ny*W+nx;if(from[n]<0&&open(nx,ny)){from[n]=i;q.push(n)}}}
  return null},
 spot(free){const sp=World.spawn,clear=(x,y,w,h)=>!Mall.blocked.some(r=>x<r[0]+r[2]&&x+w>r[0]&&y<r[1]+r[3]&&y+h>r[1]);
  /* one sweep outwards from every road tells which spots a driveway can reach at all, and roughly how long it would be */
  const B=this.block,far=new Int32Array(W*H).fill(-1),q=[],open=(x,y)=>{for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)if(B[(y+j)*W+x+i])return false;return true};
  for(let y=2;y<H-2;y++)for(let x=2;x<W-2;x++)if(World.tiles[y*W+x]===T.ROAD){far[y*W+x]=0;q.push(y*W+x)}
  for(let h=0;h<q.length;h++){const i=q[h],x=i%W,y=i/W|0;for(const[nx,ny]of[[x,y-1],[x-1,y],[x+1,y],[x,y+1]]){const n=ny*W+nx;if(nx<2||ny<2||nx>=W-2||ny>=H-2||far[n]>=0||!open(nx,ny))continue;far[n]=far[i]+1;q.push(n)}}
  const C=[];for(const[w,small]of[[AP_W,0],[48,12],[42,24]])for(let y=4;y<H-AP_H-8;y+=2)for(let x=4;x<W-w-4;x+=2){const cx=x+(w>>1),d=far[(y+AP_H)*W+cx];if(d<0||!free(x,y,w,AP_H)||!clear(x,y,w,AP_H))continue;
   C.push({x,y,w,s:Math.abs(Math.hypot(cx-sp.x/TS,y+20-sp.y/TS)-150)+small+d*2+hash(x,y,3100)*20})}
  C.sort((a,b)=>a.s-b.s);let best=null,bs=1e9;const done=new Set();
  /* the real driveway has to leave from the bottom of the plot, so check the most promising ones properly */
  for(let k=0,tried=0;k<C.length&&tried<600;k++){const c=C[k];if(c.s>bs)break;const cx=c.x+(c.w>>1),id=(c.y+AP_H)*W+cx;if(done.has(id))continue;done.add(id);tried++;const path=this.way(cx,c.y+AP_H);if(!path)continue;
   const s=c.s+Math.max(0,path.length-1-far[id])*2;if(s<bs){bs=s;best=c;best.path=path;best.road=path.length-1+AP_H}}
  return best},
 place(p){const{x,y,w,path}=p,cx=x+(w>>1),set=(tx,ty,t)=>{World.tiles[ty*W+tx]=t},fill=(x0,y0,ww,hh,t)=>{for(let j=0;j<hh;j++)for(let i=0;i<ww;i++)set(x0+i,y0+j,t)};
  Mall.clear(x-1,y-1,w+2,AP_H+2);for(const[px,py]of path)Mall.clear(px-2,py-1,5,3);
  fill(x,y,w,21,T.CONC);fill(x,y+21,w,1,T.WALK);fill(x,y+22,w,2,T.ROAD);fill(x,y+24,w,1,T.WALK);fill(x,y+25,w,4,T.CONC);fill(x,y+29,w,1,T.WALK);
  /* the access road runs from the drop-off lane down to the city road */
  fill(cx-1,y+24,3,AP_H-24,T.ROAD);const end=path[path.length-1];
  for(const[px,py]of path)for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)if(py+j>=y+AP_H&&World.tiles[(py+j)*W+px+i]!==T.ROAD)set(px+i,py+j,T.ROAD);
  for(const[px,py]of path)for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){const X=px+i,Y=py+j,t=World.tileAt(X,Y);if(Y>=y+AP_H&&t!==T.ROAD&&t!==T.WATER&&t!==T.BRIDGE&&Math.max(Math.abs(i),Math.abs(j))===2&&!this.block[Y*W+X])set(X,Y,T.WALK)}
  /* where the straight part of the drive ends: parked cars come and go from there */
  let bend=0;while(bend+1<path.length&&path[bend+1][0]===cx)bend++;
  const tx=x+8,tw=w-16,ty=y+14,th=7,dc=tw>>1;
  const b={k:'b',n:'Airport',x:tx,y:ty,w:tw,h:th,dc,roof:'#3a4a5a',wall:'#dfe6ec',awn:0,s:0,chim:0,r:World.sites[World.region[ty*W+tx]].t,sd:hash(tx,ty,3102),open:false,inter:true,key:(ty+th)*TS,lit:true,
   air:1,leg:'air',hn:AP_NAME,hrs:[0,24],lock:0,closed:0,ab:false,own:null,kp:null,till:0,res:[],ws:[],fam:'',dx:(tx+dc)*TS+8,dy:(ty+th)*TS,site:World.region[(ty+3)*W+cx],jobs:['aircheck','airsec','airbag','airfa','airclean','airrecep','airground','airmgr']};
  World.blds.push(b);World.addDraw(b,tx*TS-40,ty*TS-110,tw*TS+80,th*TS+120);this.b=b;
  b.ap={x:x*TS,y:y*TS,w:w*TS,h:AP_H*TS,cx:cx*TS+8,road:end[1]*TS+8,path,drop:(y+23)*TS+8,door:b.dx};
  /* the whole airfield is fenced off; the only way in is the terminal door */
  const X=x*TS,TY=(ty+th-1)*TS;World.addSol({x:X,y:y*TS,w:w*TS,h:TY-y*TS});World.addSol({x:tx*TS,y:TY,w:dc*TS,h:TS});World.addSol({x:(tx+dc+1)*TS,y:TY,w:(tw-dc-1)*TS,h:TS});World.addSol({x:(tx+dc)*TS,y:TY,w:TS,h:TS,door:b});
  World.addSol({x:X,y:TY,w:(tx-x)*TS,h:TS});World.addSol({x:(tx+tw)*TS,y:TY,w:(x+w-tx-tw)*TS,h:TS});
  const prop=(k,px,py,key,box)=>{const o=World.addProp(k,px,py,0);o.b=b;if(key!=null)o.key=key;if(box)World.addDraw(o,box[0],box[1],box[2],box[3]);return o};
  prop('airfield',X+w*TS/2,y*TS,y*TS,[X,y*TS-120,w*TS,20*TS+120]);
  prop('airfront',X+w*TS/2,(y+21)*TS,(y+21)*TS,[X,(y+21)*TS-20,w*TS,9*TS+40]);
  prop('apsign',(x+3)*TS,(y+24)*TS+12);prop('aparrive',b.dx+88,(y+21)*TS+4);prop('aptaxi',b.dx-96,(y+21)*TS+14);prop('apshuttle',b.dx+150,(y+21)*TS+14);
  for(let i=6;i<w;i+=10)World.addProp('lamp',(x+i)*TS+8,(y+24)*TS+14,0);
  for(const i of[3,6,w-7,w-4])World.addProp('bush',(x+i)*TS+8,(y+21)*TS+8,0);
  World.addProp('bench',b.dx-52,(y+21)*TS+10,0);World.addProp('bin',b.dx+52,(y+21)*TS+12,0);
  /* car park: two rows either side of the access road */
  b.lot={x:X,y:(y+25)*TS,w:w*TS,h:4*TS,slots:[],drive:[cx*TS+8,(bend>1?path[bend][1]:y+AP_H)*TS+8],air:1};
  for(const row of[18,58])for(const side of[-1,1])for(let sx=cx*TS+8+side*44;sx-14>=X&&sx+14<=X+w*TS;sx+=side*28)b.lot.slots.push({x:sx,y:b.lot.y+row,car:null,i:b.lot.slots.length});
  /* a bus stop beside the drop-off lane */
  const stop={x:b.dx-160,y:(y+21)*TS+14,n:AP_SHORT+' Airport',t:0,air:1};World.addProp('busstop',stop.x,stop.y,0);this.stop=stop;
  return b},
 gen(){this.b=null;this.stores=[];this.zone=0;AIR.S=Air.fresh();const p=this.spot(this.ground());if(!p){console.warn('no room for the airport');return}
  const b=this.place(p);
  this.mkStores(b);
  const mm=World.mini.getContext('2d');mm.fillStyle='#9aa0a8';mm.fillRect(p.x,p.y,p.w,AP_H);mm.fillStyle='#3a3e46';mm.fillRect(p.x+1,p.y+1,p.w-2,4);mm.fillStyle='#e8eef4';mm.fillRect(b.x,b.y,b.w,b.h);mm.fillStyle='#555a62';mm.fillRect(p.x,p.y+22,p.w,2);mm.fillRect(p.x+(p.w>>1)-1,p.y+24,3,AP_H-24);for(const[px,py]of p.path)mm.fillRect(px-1,py-1,3,3);
  Render.chunks.clear();NPC.pc.fill(0);
  if(Save.anch)Save.anch.set(b,['b',World.blds.indexOf(b)]);
  /* its own bus line into town */
  try{Bus.extra.push(this.stop);const all=Bus.stops().filter(s=>s!==this.stop&&Bus.road(s.x,s.y)>=0),near=(x,y,not)=>all.filter(s=>s!==not).sort((a,c)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(c.x-x,c.y-y))[0],
    town=near(World.spawn.x,World.spawn.y),mid=near((this.stop.x+World.spawn.x)/2,(this.stop.y+World.spawn.y)/2,town),r=Bus.route(Bus.routes.length+1,'Airport Link','#c89a10',[this.stop,mid,town].filter(Boolean));
   if(r){Bus.routes.push(r);const n=Math.max(2,Math.min(5,Math.round(r.C/55)));for(let k=0;k<n;k++)Bus.buses.push({r,off:k*r.C/n,lag:0,wait:0,o:{k:'rbus',r,dir:0,x:0,y:0,key:0,pax:3}})}}catch(e){console.warn('airport bus',e)}},
 /* airport shops are the same kind of store the malls use, so buying, food, clothes, electronics and offers all work */
 mkStores(b){const S=(zone,type,name,x0,x1)=>{const m={id:'air-'+zone,sx:[[x0,x1]]},s=Mall.mkStore(b,m,zone,1,0,type,name,[0,24]);s.zone=zone;this.stores.push(s)};
  S(0,'conv','Aurelia Express',48,192);S(0,'travel','Carry On Travel',200,344);S(0,'cafe','Jetway Coffee',560,704);S(0,'fast','Runway Burgers',712,856);
  S(1,'dutyfree','Aurelia Duty Free',40,216);S(1,'electro','Terminal Tech',224,376);S(1,'casual','Layover Apparel',384,536);S(1,'pizza','Gate Six Trattoria',590,742);S(1,'cafe','Skyline Lounge Café',750,902);
  S(2,'conv','Arrivals Kiosk',40,184);S(2,'cafe','Welcome Home Café',520,664);
  for(const d in AP_DEST){const D=AP_DEST[d],X=AP_TOWN[d],at=(t,x)=>{S('d:'+d,t[0],t[1],x,x+160);const q=this.stores[this.stores.length-1];q.top=410;q.bot=508};at(D.shop,48);at(D.eat,272);at(X.shop,592);at(X.eat,816)}}};
/* ================= the grounds ================= */
/* a side-on airliner. x,y is the ground point under it; alt lifts it off the ground */
const AP_PLANE={small:{L:58,h:11,tail:16,prop:1},medium:{L:84,h:14,tail:22},large:{L:118,h:18,tail:30}};
const apPlane=(g,x,y,al,dir,alt,t,cruise)=>{const P=AP_PLANE[al.plane],L=P.L,h=P.h,yy=y-alt-9,night=Env.night>.35;
 g.fillStyle='rgba(0,0,0,'+(cruise?0:Math.max(.08,.3-alt/500))+')';g.beginPath();g.ellipse(x,y+1,L*.46*Math.max(.5,1-alt/300),5,0,0,7);g.fill();
 g.save();g.translate(Math.round(x),Math.round(yy));g.scale(dir,1);if(alt>2&&!cruise)g.rotate(-Math.min(.22,alt/160));
 /* far wing, fuselage, nose, tail fin */
 g.fillStyle='#9aa6b4';g.beginPath();g.moveTo(-6,-h*.6);g.lineTo(-L*.22,-h*1.5);g.lineTo(-L*.1,-h*1.5);g.lineTo(12,-h*.6);g.fill();
 Q(g,'#e9eef4',-L/2+6,-h,L-16,h);g.fillStyle='#e9eef4';g.beginPath();g.ellipse(L/2-11,-h/2,11,h/2,0,-1.57,1.57);g.fill();g.beginPath();g.moveTo(-L/2+7,-h);g.lineTo(-L/2-6,-h*.75);g.lineTo(-L/2+7,0);g.fill();
 Q(g,'#b8c2ce',-L/2+6,-3,L-18,3);Q(g,al.col,-L/2+4,-h*.42,L-14,3);Q(g,al.col2,-L/2+4,-h*.42+3,L-14,1);
 for(let i=-L/2+14;i<L/2-18;i+=6)Q(g,night?'#ffe9a0':'#5a7a9a',i,-h+3,3,3);Q(g,'#203050',L/2-12,-h+2,6,4);Q(g,'#6a7684',L/2-22,-h+2,3,h-4);
 g.fillStyle=al.col;g.beginPath();g.moveTo(-L/2+3,-h+1);g.lineTo(-L/2-4,-h-P.tail);g.lineTo(-L/2+8,-h-P.tail);g.lineTo(-L/2+24,-h+1);g.fill();apLogo(g,al,-L/2+7,-h-P.tail*.5,Math.max(3,P.tail*.2));
 Q(g,al.col,-L/2-4,-h*.7,14,3);
 /* near wing and engine */
 g.fillStyle='#c8d2dc';g.beginPath();g.moveTo(8,-h*.4);g.lineTo(-L*.24,h*.55);g.lineTo(-L*.12,h*.55);g.lineTo(20,-h*.4);g.fill();
 const ex=-L*.06,ey=h*.05;Q(g,al.col,ex,ey,P.prop?10:16,6);Q(g,'#39424e',ex+(P.prop?10:16),ey+1,2,4);if(al.plane==='large')Q(g,al.col,ex-18,ey+3,12,5);
 if(P.prop){g.fillStyle='rgba(60,70,80,'+(alt>0||Math.sin(t*3)>0?.35:.8)+')';g.fillRect(ex+13,ey-6+(Math.sin(t*40)*3|0),1,14)}
 /* landing gear comes up once airborne */
 if(alt<22){Q(g,'#333',L/2-20,0,2,7);Q(g,'#333',-8,0,2,7);Q(g,'#111',L/2-22,6,6,4);Q(g,'#111',-11,6,8,4)}
 /* lights */
 if(Math.sin(t*5+x*.1)>.6)Q(g,'#ff3a3a',-L/2+1,-h-P.tail-2,2,2);if(night){Q(g,'#3aff6a',-L*.12-2,h*.55,2,2);if((t*1.4|0)%2)Q(g,'#fff',-L/2-5,-h*.75,2,2);if(alt<30)Q(g,'rgba(255,250,210,.35)',L/2,-h*.4,14,3)}
 g.restore()};
/* service vehicles: tug with bag carts, fuel truck, catering lorry, stairs */
const apService=(g,k,x,y,dir,t)=>{g.save();g.translate(Math.round(x),Math.round(y));g.scale(dir,1);const wheel=px=>{Q(g,'#111',px,-2,5,4)};
 if(k===0){Q(g,'#e8b020',6,-10,14,9);Q(g,'#335',9,-14,7,5);wheel(7);wheel(15);for(let i=0;i<2;i++){Q(g,'#556',-16-i*18,-6,15,4);Q(g,'#a83a2a',-15-i*18,-11,6,5);Q(g,'#2a5a8a',-8-i*18,-10,5,4);wheel(-14-i*18)}}
 else if(k===1){Q(g,'#d8d8d8',-18,-13,28,10);Q(g,'#c0342a',-18,-8,28,2);Q(g,'#d0651a',10,-14,10,11);Q(g,'#9fd3f0',14,-12,5,4);wheel(-14);wheel(-6);wheel(13)}
 else{Q(g,'#e8e4dc',-16,-20,24,12);Q(g,'#3a6a9a',-16,-13,24,2);Q(g,'#667',-14,-8,2,6);Q(g,'#667',4,-8,2,6);Q(g,'#3a8a4a',9,-13,10,10);Q(g,'#9fd3f0',13,-11,5,4);wheel(-13);wheel(12)}
 if(Env.night>.35||Math.sin(t*6)>.5)Q(g,'#ffb020',14,-17,2,2);g.restore()};
/* where each gate's aircraft stands */
/* the first and last stands sit either side of the terminal, in full view of the drop-off lane */
const apStand=(ap,i)=>i===0||i===5?{x:i?ap.x+ap.w-4*TS:ap.x+4*TS,y:ap.y+19*TS,front:1}:{x:ap.x+i*ap.w/5,y:ap.y+11.6*TS};
/* every aircraft that should be visible right now, worked out from the timetable */
const apAircraft=(ap,now)=>{const L=[],taken={},rw=ap.y+3.6*TS,d=Math.floor(now/24);
 for(let day=Math.max(0,d-1);day<=d+1;day++)for(let n=0;n<AP_ROUTES.length;n++){
  const f=Flights.get(day,n,false);if(!f.cancel){const s=apStand(ap,f.gate-1),u=now-f.dep;
   if(u>=-1&&u<-.1&&!taken[f.gate]){taken[f.gate]=1;L.push({al:f.al,x:s.x,y:s.y,dir:n%2?1:-1,alt:0,f,at:'stand'})}
   else if(u>=-.1&&u<0){const k=(u+.1)/.1;L.push({al:f.al,x:s.x+(ap.x+60-s.x)*Math.max(0,k*2-1),y:s.y+(rw-s.y)*Math.min(1,k*2),dir:k<.5?1:-1,alt:0,f,at:'taxi'})}
   else if(u>=0&&u<.14){const k=u/.14;L.push({al:f.al,x:ap.x+60+k*k*(ap.w+260),y:rw,dir:1,alt:k<.5?0:(k-.5)*(k-.5)*520,f,at:'takeoff'})}}
  const r=Flights.get(day,n,true);if(!r.cancel){const u=now-r.arr,s=apStand(ap,r.gate0-1);
   if(u>=-.14&&u<0){const k=(u+.14)/.14;L.push({al:r.al,x:ap.x-240+k*(ap.w+120),y:rw,dir:1,alt:k<.6?(.6-k)*(.6-k)*360:0,f:r,at:'landing'})}
   else if(u>=0&&u<.1){const k=u/.1;L.push({al:r.al,x:ap.x+ap.w-120+(s.x-(ap.x+ap.w-120))*k,y:rw+(s.y-rw)*Math.max(0,k*2-1),dir:-1,alt:0,f:r,at:'taxi'})}
   else if(u>=.1&&u<.6&&!taken[r.gate0]){taken[r.gate0]=1;L.push({al:r.al,x:s.x,y:s.y,dir:-1,alt:0,f:r,at:'stand'})}}}
 /* quiet stands still hold a parked aircraft */
 for(let i=0;i<6;i++)if(!taken[i+1]&&hash(i,d,3400)<.55){const s=apStand(ap,i),al=AP_LINES[(i+d)%4];L.push({al,x:s.x,y:s.y,dir:i%2?1:-1,alt:0,at:'parked'})}
 return L};
DR.airfield=(g,o,t)=>{const ap=o.b.ap,X=ap.x,Y=ap.y,w=ap.w,night=Env.night>.35;
 Q(g,'#6d727a',X,Y+5*TS,w,16*TS);for(let i=0;i<w;i+=64)Q(g,'rgba(0,0,0,.08)',X+i,Y+5*TS,1,16*TS);
 Q(g,'#4a8a3e',X,Y,w,TS);Q(g,'#2f333a',X,Y+TS,w,4*TS);Q(g,'#4a8a3e',X,Y+5*TS,w,6);
 for(let i=40;i<w-40;i+=40)Q(g,'#f4f4f4',X+i,Y+3*TS-1,20,3);for(let j=0;j<5;j++){Q(g,'#f4f4f4',X+8,Y+TS+6+j*11,26,5);Q(g,'#f4f4f4',X+w-34,Y+TS+6+j*11,26,5)}
 for(let i=8;i<w;i+=28){Q(g,night?'#ffe27a':'#c8c090',X+i,Y+TS+1,2,2);Q(g,night?'#ffe27a':'#c8c090',X+i,Y+5*TS-3,2,2)}
 /* taxi line and stands */
 Q(g,'#e8c84a',X+20,Y+7*TS,w-40,2);for(let i=0;i<6;i++){const s=apStand(ap,i);Q(g,'#e8c84a',s.x-1,Y+7*TS,2,s.y-Y-7*TS+8);Q(g,'#e8c84a',s.x-12,s.y+8,24,2);g.font='bold 9px monospace';g.textAlign='center';g.fillStyle='#e8c84a';g.fillText('G'+(i+1),s.x+22,s.y+12);g.textAlign='left'}
 /* perimeter fence */
 for(let i=0;i<=w;i+=12){Q(g,'#3a3e46',X+i,Y-6,2,8);Q(g,'#3a3e46',X+i-(i===w?2:0),Y+20*TS-6,2,8)}Q(g,'#8a909a',X,Y-4,w,1);
 for(let j=0;j<20*TS;j+=16){Q(g,'#3a3e46',X,Y+j,2,8);Q(g,'#3a3e46',X+w-2,Y+j,2,8)}
 /* control tower and hangar beside the terminal */
 const hx=X+w-7.4*TS,hy=Y+9*TS;Q(g,'rgba(0,0,0,.25)',hx+4,hy+96,96,6);Q(g,'#8a96a4',hx,hy+24,100,76);g.fillStyle='#a8b4c0';g.beginPath();g.ellipse(hx+50,hy+26,52,24,0,Math.PI,0);g.fill();Q(g,'#3a424e',hx+14,hy+48,72,52);for(let i=0;i<72;i+=12)Q(g,'#505a68',hx+14+i,hy+48,2,52);g.font='bold 7px monospace';g.textAlign='center';g.fillStyle='#fff';g.fillText('HANGAR 1',hx+50,hy+42);
 const tx=X+1.6*TS,ty=Y+15*TS;Q(g,'rgba(0,0,0,.25)',tx-8,ty,34,5);Q(g,'#c8d0d8',tx-6,ty-110,22,110);Q(g,'#a8b0ba',tx+10,ty-110,6,110);Q(g,'#3a424e',tx-18,ty-134,46,26);Q(g,night?'#a8f0d0':'#9fd3f0',tx-15,ty-130,40,14);for(let i=0;i<40;i+=8)Q(g,'#3a424e',tx-15+i,ty-130,1,14);Q(g,'#e8eef4',tx-21,ty-138,52,5);Q(g,'#555',tx+4,ty-152,2,14);if(Math.sin(t*3)>0)Q(g,'#ff3a3a',tx+3,ty-155,4,4);g.textAlign='left';
 const now=absNow();for(const a of apAircraft(ap,now).sort((a,b)=>a.y-b.y)){apPlane(g,a.x,a.y,a.al,a.dir,a.alt,t);
  if(a.at==='stand'){const k=(a.f?a.f.n:0)%3;apService(g,k,a.x-a.dir*30+Math.sin(t*.5+a.x)*6,a.y+(apStand(ap,0).y===a.y?11:26),a.dir,t);if(a.f&&now>a.f.dep-.75){Q(g,'#b8c0ca',a.x+a.dir*18-3,a.y-6,6,26);Q(g,'#8a929c',a.x+a.dir*18-5,a.y+20,10,4)}}}
 /* a tug doing its rounds */
 const u=(t*22)%(w-160);apService(g,0,X+80+u,Y+14*TS-18,1,t)};
DR.airfront=(g,o,t)=>{const b=o.b,ap=b.ap,X=ap.x,w=ap.w,y=b.y*TS+b.h*TS;
 /* drop-off lane, zebra crossing to the car park, bays */
 for(let i=8;i<w;i+=28)Q(g,'#e8e4c8',X+i,y+2*TS-1,14,2);for(let i=2;i<62;i+=9)Q(g,'rgba(255,255,255,.75)',b.dx-14,y+TS+i/2,28,3);
 const L=b.lot;for(const s of L.slots){Q(g,'rgba(255,255,255,.55)',s.x-14,s.y-13,1,16);Q(g,'rgba(255,255,255,.55)',s.x+14,s.y-13,1,16)}
 g.font='bold 7px monospace';g.textAlign='center';g.fillStyle='#fff';g.fillText('DROP-OFF · SET DOWN ONLY',b.dx-210,y+10);g.fillText('TAXI RANK',b.dx-96,y+3*TS-2);g.fillText('SHUTTLE',b.dx+150,y+3*TS-2);g.textAlign='left'};
DR.apsign=(g,o)=>{const x=Math.round(o.x),y=Math.round(o.y);Q(g,'#555',x-22,y-14,3,14);Q(g,'#555',x+19,y-14,3,14);Q(g,'#14306a',x-34,y-42,68,30);g.font='bold 8px monospace';g.textAlign='center';g.fillStyle='#fff';g.fillText('AURELIA FIELD',x,y-30);g.fillStyle='#ffd23f';g.fillText('P · TAXI · BUS',x,y-18);g.textAlign='left'};
DR.aparrive=(g,o)=>{const x=Math.round(o.x),y=Math.round(o.y);Q(g,'#26323f',x-16,y-30,32,30);Q(g,Env.night>.35?'#ffe9a8':'#9fd3f0',x-13,y-27,26,27);Q(g,'#26323f',x-1,y-27,2,27);Q(g,'#14306a',x-26,y-42,52,11);g.font='bold 7px monospace';g.textAlign='center';g.fillStyle='#fff';g.fillText('ARRIVALS',x,y-34);g.textAlign='left'};
const apCab=(g,x,y)=>{Veh.spr(g,x,y,1,0,VT[2],'#e8c020',false,0)};
DR.aptaxi=(g,o,t)=>{const x=Math.round(o.x),y=Math.round(o.y);Q(g,'#555',x-1,y-22,2,22);Q(g,'#e8c020',x-12,y-34,24,13);g.font='bold 7px monospace';g.textAlign='center';g.fillStyle='#111';g.fillText('TAXI',x,y-25);g.textAlign='left';
 for(let i=1;i<=3;i++)apCab(g,x-i*36-6,y+17);const d=o.d||(o.d=Food.look(311,{sc:'#5a4a2a',pc:'#222'}));d.x=x+12;d.y=y+2;d.face='d';DR.npc(g,d,t)};
DR.apshuttle=(g,o,t)=>{const x=Math.round(o.x),y=Math.round(o.y);Q(g,'#555',x-1,y-22,2,22);Q(g,'#1f9a94',x-16,y-34,32,13);g.font='bold 7px monospace';g.textAlign='center';g.fillStyle='#fff';g.fillText('SHUTTLE',x,y-25);g.textAlign='left';
 const bx=x+46+Math.max(0,Math.sin(t*.35))*0;Q(g,'rgba(0,0,0,.25)',bx-24,y+15,48,5);Q(g,'#e8eef4',bx-24,y-2,48,18);Q(g,'#1f9a94',bx-24,y+9,48,3);for(let i=0;i<4;i++)Q(g,'#5a8ab0',bx-21+i*11,y+1,8,6);Q(g,'#111',bx-19,y+15,8,4);Q(g,'#111',bx+11,y+15,8,4)};
HB.apsign=[60,4];HB.aptaxi=[6,4];HB.apshuttle=[6,4];
/* the terminal itself */
function airExterior(g,o,t){const X=o.x*TS,Y=o.y*TS,w=o.w*TS,hh=o.h*TS,base=Y+hh,dx=o.dx,night=Env.night>.35,glass=night?'#ffe9a8':'#bfe4fa';
 Q(g,'rgba(0,0,0,.25)',X+5,base,w,6);
 /* a long wave roof over a glass hall */
 Q(g,'#b8c4d0',X,Y+8,w,hh-60);g.fillStyle='#e8eef4';g.beginPath();g.moveTo(X-10,Y+14);for(let i=0;i<=w+20;i+=10)g.lineTo(X-10+i,Y+2+Math.sin(i/w*Math.PI*4)*9);g.lineTo(X+w+10,Y+24);g.lineTo(X-10,Y+24);g.fill();Q(g,'#3a7ac8',X-10,Y+22,w+20,3);
 for(let i=30;i<w-30;i+=46)Q(g,'#8a9aac',X+i,Y+30,26,12);
 Q(g,'#e4eaf0',X,base-54,w,54);for(let i=4;i<w-14;i+=17){Q(g,'#3a5a7a',X+i,base-50,15,50);Q(g,glass,X+i+1,base-49,13,48);Q(g,'rgba(255,255,255,.4)',X+i+3,base-47,3,44);Q(g,'#3a5a7a',X+i+1,base-27,13,1)}
 /* departures doorway under a deep canopy */
 Q(g,'#26323f',dx-26,base-34,52,34);Q(g,o.open?'#10131a':glass,dx-23,base-31,46,31);for(const k of[-12,0,11])Q(g,'#26323f',dx+k,base-31,2,31);
 Q(g,'#14306a',dx-70,base-48,140,11);Q(g,'#3a7ac8',dx-70,base-38,140,3);g.font='bold 8px monospace';g.textAlign='center';g.fillStyle='#fff';g.fillText('DEPARTURES',dx,base-40);
 g.font='bold 12px monospace';const s='AURELIA FIELD INTERNATIONAL AIRPORT',tw=Math.min(w-8,g.measureText(s).width+20);Q(g,'#14181f',dx-tw/2,base-76,tw,18);Q(g,'#3a7ac8',dx-tw/2,base-59,tw,2);g.fillStyle='#fff';g.fillText(s,dx,base-63,tw-12);g.textAlign='left';
 for(const k of[-w/2+20,w/2-20]){Q(g,'#555',dx+k,base-80,1,22);const f=Math.sin(t*3+k)*2;Q(g,'#3a7ac8',dx+k+1,base-80+f*.5,12,8)}}
{const ob=DR.b;DR.b=function(g,o,t){if(o.air)return airExterior(g,o,t);return ob.apply(this,arguments)}}
AC.apsign=()=>({n:'Airport sign',a:[['E','Read',()=>toast('Departures: main doors. Arrivals: right of them. Taxi rank, shuttle, bus stop and car park are out front.')]]});
AC.aparrive=o=>({n:'Arrivals entrance',a:[['E','Enter arrivals',()=>{Int.enter(o.b);Airport.go(2,Int.W/2,Int.H-16)}]]});
/* ================= inside ================= */
Object.assign(FLR,{sand:['#e4cc94','#dcc288'],snow:['#eef4fa','#e0e8f2'],grass:['#6aa64a','#609c42']});
/* a store unit on the front row, built from the same pieces as a mall store */
const apStore=(L,s)=>{const{P,wall,H:ht}=L,x0=s.x0,x1=s.x1,w=x1-x0,cx=(x0+x1)/2,top=s.top||222,bot=s.bot||ht,food=s.t.kind==='food',plain=!String(s.zone).startsWith('d:');
 P('mfloor',x0+4,top+4,w-8,bot-12-top,{ns:1,s:s.sid,col:s.t.col});P('mhead',x0+4,top,w-8,10,{ns:1,st:s});
 if(plain){wall(x0,top,4,bot-8-top);wall(x1-4,top,4,bot-8-top)}
 if(food){P('mcnt',x0+10,top+30,w-20,10,{st:s,food:1});P('mstaff',cx-6,top+42,12,10,{ns:1,st:s});P('mkitchen',x0+10,bot-24,w-20,14,{st:s})}
 else{P('mcnt',x1-44,top+24,36,10,{st:s});P('mstaff',x1-32,top+12,12,10,{ns:1,st:s});P('mdisp',x0+10,top+40,36,12,{st:s,art:s.t.art});P('mdisp',x0+8,bot-30,36,12,{st:s,art:s.t.art});if(w>=140)P('mdisp',cx-18,bot-30,36,12,{st:s,art:s.t.art})}};
const apSeats=(P,x,y,n)=>{for(let i=0;i<n;i++)P('aseat',x+i*14,y,12,10)};
const AP_ZONE={0:{n:'Departures hall',W:960,floor:'stone'},1:{n:'Airside departures',W:960,floor:'carpet'},2:{n:'Arrivals hall',W:704,floor:'tile'}};
const apZoneName=z=>typeof z==='string'?AP_DEST[z.slice(2)].n:AP_ZONE[z].n;
function lAir(L){const{P,wall,W:wid,H:ht,b}=L,z=Airport.zone;
 for(const s of Airport.stores)if(s.zone===z)apStore(L,s);
 if(z===0){
  AP_LINES.forEach((al,i)=>{const x=80+i*148;P('asign',x,4,112,22,{ns:1,al});P('mstaff',x+50,58,12,10,{ns:1,info:1});P('acheck',x+16,72,80,14,{al});P('abelt2',x+98,60,14,34,{ns:1});P('arope',x+24,112,64,6,{ns:1})});
  P('amap',66,100,20,16);
  P('aboard',300,158,88,18,{arr:0});P('aboard',560,158,88,18,{arr:1});P('ainfo',452,170,56,12);P('mstaff',474,158,12,10,{ns:1,info:1});
  apSeats(P,130,168,6);P('plant',112,168,8,14);P('plant',680,168,8,14);apSeats(P,696,168,5);
  /* toilets */
  wall(8,116,18,4);wall(46,116,12,4);wall(54,32,4,88);P('mwc',14,34,20,16);P('msink',38,48,10,14);P('mlsign',10,104,44,9,{ns:1,txt:'TOILETS'});
  /* the airport office */
  wall(840,32,4,88);wall(840,116,40,4);wall(912,116,40,4);P('adoor2',880,116,32,4,{open:Air.staff(b)});P('mlsign',858,104,76,9,{ns:1,txt:'AIRPORT OFFICE'});P('desk',852,44,32,12,{pc:1});P('desk',910,44,32,12,{pc:1});P('cab',846,90,14,18);P('aboss',892,78,12,14,{ns:1});
  P('asec',896,150,40,44,{ns:1});P('mlsign',872,132,80,9,{ns:1,txt:'SECURITY ▸'});P('mstaff',884,156,12,10,{ns:1,sec:1});P('arope',820,150,60,6,{ns:1});P('arope',820,196,60,6,{ns:1});
  P('adoor',10,150,14,44,{to:2,txt:'ARRIVALS'});P('plant',12,196,8,14)}
 else if(z===1){
  P('awin',60,0,840,30,{ns:1});
  for(let i=0;i<6;i++){const x=76+i*142;P('agdesk',x,52,44,14,{g:i+1});P('mstaff',x+16,40,12,10,{ns:1,info:1});apSeats(P,x-12,92,5);apSeats(P,x-12,108,5)}
  P('aboard',250,158,88,18,{arr:0});P('aboard',620,158,88,18,{arr:1});P('amap',440,160,20,16);P('aboard',480,158,88,18,{arr:0});
  apSeats(P,90,170,8);apSeats(P,360,170,4);apSeats(P,730,170,8);for(const x of[230,590,860])P('plant',x,168,8,14);
  P('mwc',920,60,20,16);P('msink',926,90,10,14);P('mlsign',908,44,42,9,{ns:1,txt:'WC'});
  P('adoor',10,150,14,44,{to:0,txt:'EXIT AIRSIDE'})}
 else if(z===2){
  P('awin',200,0,300,30,{ns:1});
  P('abelt',90,66,190,40,{g:1});P('abelt',420,66,190,40,{g:2});P('mstaff',286,90,12,10,{ns:1,bag:1});
  P('aboard',60,158,88,18,{arr:1});P('ainfo',190,170,56,12,{bags:1});P('mstaff',212,158,12,10,{ns:1,info:1});P('ataxid',540,170,56,12);P('mstaff',562,158,12,10,{ns:1,info:1});
  apSeats(P,300,170,6);P('plant',12,168,8,14);P('plant',684,168,8,14);
  P('mwc',668,34,20,16);P('msink',650,48,10,14);P('mlsign',650,104,44,9,{ns:1,txt:'TOILETS'});
  P('adoor',680,120,14,34,{to:0,txt:'DEPARTURES'})}
 else lTown(L,z.slice(2))}
LAY.air=lAir;
{const og=Int.gen;Int.gen=function(b){if(b.air){const z=Airport.zone,Zn=typeof z==='string'?{W:AP_SIZE*TS,floor:AP_DEST[z.slice(2)].floor}:AP_ZONE[z];LSZ.air=[Zn.W/16,typeof z==='string'?AP_SIZE:20];LFL.air=Zn.floor}
 const r=og.apply(this,arguments);if(b.air){this.lit=true;
  /* only the front doors lead outside */
  if(Airport.zone===1||typeof Airport.zone==='string')this.o=this.o.filter(o=>o.k!=='mat');
  if(Air.populate)Air.populate(b)}return r}}
{const oe=Int.enter;Int.enter=function(b){if(b.air)Airport.zone=0;const r=oe.apply(this,arguments);if(b.air&&Air.arrive)Air.arrive(b);return r}}
/* ---------- the destinations: a 64×64 town each, with streets, buildings and one or two features of its own ---------- */
const AP_SIZE=64,AP_ARRIVE=[512,940],AP_STREETS=[320,560,780],AP_AVE=512;
const AP_TOWN={
 sol:{road:'#b8a888',edge:'#1f7ab0',tree:'palm',style:'harbour',a:'water',b:'market',shop:['casual','Quayside Clothing'],eat:['fast','The Chip Boat'],
  sights:[['Fishing harbour','Nets, gulls and boats with names painted by hand.'],['The old sea wall','Somebody carved a date into it. It is older than your city.']],act:['Boat trip round the bay','You see the lighthouse from the water. Worth every minute.']},
 vel:{road:'#3a3e48',edge:'#222a42',tree:'planter',style:'tower',a:'plaza',b:'towers',shop:['electro','Neon Electronics'],eat:['pizza','Midnight Slice'],
  sights:[['Founders Fountain','Coins from a hundred countries glitter at the bottom.'],['The neon quarter','Signs in every colour. You forget what time it is.']],act:['Catch a street show','A juggler, a drummer and a crowd that actually stops.']},
 fro:{road:'#b8c4d0',edge:'#5a6a88',tree:'pine',style:'chalet',a:'ice',b:'slope',shop:['sports','Ridge Sports'],eat:['burger','Chalet Grill'],
  sights:[['The frozen lake','You can hear it creak. Nobody else seems worried.'],['Old cable station','The first lift up the mountain. It looks terrifying.']],act:['Sledge down the slope','Too fast, not enough steering, completely brilliant.']},
 edd:{road:'#b89a6a',edge:'#3a6a2a',tree:'oak',style:'cottage',a:'pond',b:'market',shop:['books','The Crooked Bookshop'],eat:['cafe','Churchside Tea Room'],
  sights:[['The duck pond','The ducks have clearly been fed today. Several times.'],['St Alder’s tower','The clock is five minutes slow, on principle.']],act:['Browse the village fair','You nearly win a marrow.']},
 kin:{road:'#5a6270',edge:'#3a566e',tree:'planter',style:'glass',a:'plaza',b:'towers',shop:['formal','Kingsgate Tailors'],eat:['cafe','Bull Market Coffee'],
  sights:[['The Founder’s statue','He is pointing at something. Probably profit.'],['Exchange fountain','Suited people eat lunch here very quickly.']],act:['Take the skyline tour','Thirty floors up, every office light tells a story.']},
 mar:{road:'#c8a870',edge:'#14a8b0',tree:'palm',style:'hut',a:'water',b:'beach',shop:['access','Reef Trinkets'],eat:['juice','Lagoon Juice Bar'],
  sights:[['The lagoon','So clear you can count the fish.'],['Volcano trail marker','The sign says turn back if it rumbles. Helpful.']],act:['Nap in a hammock','An hour vanishes. You regret nothing.']}};
function lTown(L,d){const{P,W:wid,H:ht}=L,X=AP_TOWN[d];
 P('aground',0,0,wid,ht,{ns:1,d});
 P('abackdrop',8,0,wid-16,176,{d,ns:1});Int.sol.push({x:0,y:0,w:wid,h:180});
 const block=(x,y,w,h)=>Int.sol.push({x,y,w,h}),bld=(x,y,w,h,i)=>P('abld',x,y,w,h,{style:X.style,i}),tree=(x,y)=>P('atree',x,y,10,8,{kind:X.tree});
 /* top street: the famous view on the left, the hotel on the right */
 P('asight',56,246,48,16,{d,i:0});P('ahotel',584,240,64,26,{d});
 [[144,204,88,72],[248,216,72,60],[338,200,104,76],[668,212,80,64],[764,200,100,76],[880,216,104,60]].forEach((r,i)=>bld(...r,i));
 /* shops and places to eat sit on the second street; trees between them */
 for(const x of[24,240,456,560,776,984])tree(x,360),tree(x,520);
 for(const[x,i]of[[64,6],[192,7],[320,8],[600,9],[728,10],[856,11]])bld(x,350,104,40,i);
 /* the two features further down */
 const feature=(kind,x,i)=>{
  if(kind==='water'||kind==='pond'||kind==='ice'){P('awater',x+44,650,340,88,{ns:1,ice:kind==='ice',pond:kind==='pond',d});block(x+44,650,340,88);for(const[a,b]of[[8,640],[410,640],[8,732],[410,732]])tree(x+a,b)}
  else if(kind==='plaza'){P('afount',x+172,660,80,44,{d});for(const a of[60,130,270,340])P('abench',x+a,716,28,8);for(const a of[20,390])tree(x+a,612),tree(x+a,732)}
  else if(kind==='market'){for(let k=0;k<4;k++)P('astall',x+36+k*100,640+(k%2)*54,56,22,{i:k});tree(x+12,740);tree(x+420,740)}
  else if(kind==='towers'){[[24,600,120,130],[164,628,90,102],[274,596,140,134]].forEach((r,k)=>bld(x+r[0],r[1],r[2],r[3],12+i*3+k))}
  else if(kind==='slope'){for(const[a,b]of[[30,600],[90,640],[60,710],[170,600],[250,700],[330,620],[390,690],[400,600]])tree(x+a,b);P('alift',x+150,650,110,50);bld(x+30,724,80,26,14)}
  else{for(const[a,b]of[[30,610],[120,700],[300,616],[400,700],[220,736]])tree(x+a,b);bld(x+60,628,76,50,15);bld(x+300,660,76,50,16);for(let k=0;k<3;k++)P('abench',x+150+k*56,690+(k%2)*22,30,8)}};
 feature(X.a,24,0);feature(X.b,544,1);
 /* things to see and do along the third street */
 P('aact',80,598,52,18,{d,i:0});P('asight',300,598,48,16,{d,i:1});P('asight',660,752,48,14,{d,i:2});P('aact',880,752,52,14,{d,i:1});
 /* the little airport at the bottom of town */
 P('aret',600,852,64,14,{d});P('mstaff',626,838,12,10,{ns:1,info:1});apSeats(P,700,860,8);apSeats(P,700,884,8);
 P('abelt',300,880,140,40,{g:0,small:1});P('aplane',60,900,200,40,{d});P('aprop',440,852,40,16,{d});
 for(const x of[360,660])for(const y of[290,350,530,590,750,810])P('alamp',x,y,6,4,{ns:1});
 for(const[y,a,b]of[[300,'HOTEL ►','◄ VIEWPOINT'],[540,'SHOPS ►','◄ SHOPS'],[760,'AIRPORT ▼','SIGHTS ▲']])P('apost',556,y-2,8,4,{ns:1,a,b})}
/* walk by the streets: along to the avenue, up or down it, then along to where you are going */
const apStreetPath=(a,x,y)=>{const near=v=>AP_STREETS.reduce((b,s)=>Math.abs(s-v)<Math.abs(b-v)?s:b),from=near(a.y),to=near(y),p=[];
 if(Math.abs(a.x-AP_AVE)<30){p.push({x:AP_AVE,y:to})}else{p.push({x:a.x,y:from});if(from!==to){p.push({x:AP_AVE,y:from});p.push({x:AP_AVE,y:to})}}
 p.push({x,y:to});if(Math.abs(x-AP_AVE)<30&&y>800)p.push({x:AP_AVE,y});return p};
const apStreetPoint=()=>({x:40+Math.random()*(AP_SIZE*TS-80),y:AP_STREETS[Math.random()*3|0]+(Math.random()*16-8)});
const AP_BLD={harbour:{wall:['#f4f0e4','#e8dcc8','#d8e4ec'],roof:['#2a6aa8','#c0503a']},tower:{wall:['#2a3450','#3a4464','#222a42'],roof:['#14182a']},chalet:{wall:['#7a5232','#8a603a'],roof:['#f4f8fc']},
 cottage:{wall:['#e8d8b8','#d8b090','#c8d0b8'],roof:['#8a4a3a','#6a5a4a']},glass:{wall:['#4a6a8a','#5a7a9a','#3a5a7a'],roof:['#2a3a4a']},hut:{wall:['#a87a4a','#b88a54'],roof:['#c8a040','#b08a30']}};
Object.assign(IO,{
 aground:(g,o)=>{const X=AP_TOWN[o.d],w=o.w,h=o.h;
  for(const y of AP_STREETS){Q(g,X.road,8,y-24,w-16,48);Q(g,'rgba(0,0,0,.25)',8,y-25,w-16,2);Q(g,'rgba(0,0,0,.25)',8,y+23,w-16,2);for(let x=20;x<w-20;x+=32)Q(g,'rgba(255,255,255,.35)',x,y-1,14,2)}
  Q(g,X.road,AP_AVE-30,180,60,h-188);for(let y=200;y<h-20;y+=32)Q(g,'rgba(255,255,255,.35)',AP_AVE-1,y,2,14);
  /* apron by the airport, and the edges of town in place of room walls */
  Q(g,'#767c84',16,852,268,148);for(let x=24;x<270;x+=28)Q(g,'#e8c84a',x,972,16,2);
  Q(g,X.edge,0,176,8,h-176);Q(g,X.edge,w-8,176,8,h-176);Q(g,X.edge,0,h-8,w,8)},
 abld:(g,o)=>{const S=AP_BLD[o.style],night=Env.night>.35,wallC=S.wall[o.i%S.wall.length],roof=S.roof[o.i%S.roof.length],x=o.x,y=o.y,w=o.w,h=o.h,tall=o.style==='tower'||o.style==='glass',up=tall?Math.min(70,26+(o.i*17)%50):14,top=y-up;
  Q(g,'rgba(0,0,0,.22)',x+4,y+h-2,w,5);Q(g,wallC,x,top+12,w,h+up-12);
  if(o.style==='chalet'||o.style==='cottage'||o.style==='hut'){g.fillStyle=roof;g.beginPath();g.moveTo(x-5,top+18);g.lineTo(x+w/2,top-6);g.lineTo(x+w+5,top+18);g.fill()}else{Q(g,roof,x-2,top+6,w+4,8)}
  for(let j=top+22;j<y+h-20;j+=tall?11:18)for(let i=x+6;i<x+w-10;i+=tall?11:20){const lit=night&&hash(i|0,j|0,3600)<.55;Q(g,lit?'#ffe27a':o.style==='glass'?'#a8d0e8':'#6a8aa0',i,j,tall?7:10,tall?6:9)}
  Q(g,'#3a2418',x+w/2-6,y+h-18,12,18);if(o.style==='tower'&&o.i%2)Q(g,['#ff4aa0','#4af0ff','#ffd23f'][o.i%3],x+8,y+h-30,w-16,6);if(o.style==='harbour')for(let i=0;i<w;i+=10)Q(g,i%20?'#fff':roof,x+i,y+h-26,10,5)},
 atree:(g,o,t)=>{const x=o.x+5,y=o.y+6;Q(g,'rgba(0,0,0,.2)',x-9,y,18,4);
  if(o.kind==='palm'){Q(g,'#8a6a3a',x-2,y-30,4,32);g.fillStyle='#2a9a4a';for(const[a,b]of[[-15,2],[-10,-10],[2,-12],[14,-4],[15,6]]){g.beginPath();g.ellipse(x+a*.6,y-30+b*.6,10,3,Math.atan2(b,a),0,7);g.fill()}}
  else if(o.kind==='pine'){Q(g,'#5a3a22',x-2,y-8,4,10);for(let i=0;i<3;i++){g.fillStyle='#2a5a46';g.beginPath();g.moveTo(x-13+i*3,y-6-i*10);g.lineTo(x,y-22-i*10);g.lineTo(x+13-i*3,y-6-i*10);g.fill()}Q(g,'#f4f8fc',x-3,y-40,6,3)}
  else if(o.kind==='oak'){Q(g,'#5a3a22',x-3,y-14,6,16);g.fillStyle='#3a7a34';g.beginPath();g.arc(x,y-22,14,0,7);g.fill();g.fillStyle='#4a9a44';g.beginPath();g.arc(x-4,y-26,8,0,7);g.fill()}
  else{Q(g,'#8a8f98',x-7,y-6,14,9);g.fillStyle='#3a8a44';g.beginPath();g.arc(x,y-10,8,0,7);g.fill()}},
 awater:(g,o,t)=>{const E=(c,pad)=>{g.fillStyle=c;if(o.pond){g.beginPath();g.ellipse(o.x+o.w/2,o.y+o.h/2,o.w/2+pad,o.h/2+pad,0,0,7);g.fill()}else Q(g,c,o.x-pad,o.y-pad,o.w+pad*2,o.h+pad*2)};
  E(o.ice?'#e8f0f8':o.pond?'#8a7a5a':'#d8c89a',6);E(o.ice?'#a8d0e8':o.pond?'#3a8aa0':o.d==='mar'?'#14a8b0':'#1f7ab0',0);
  for(let i=0;i<22;i++){const x=o.x+40+(i*71+(o.ice?0:t*8))%(o.w-80),y=o.y+12+(i*23)%(o.h-24);Q(g,'rgba(255,255,255,'+(o.ice?.8:.45)+')',x,y,o.ice?2:9,1)}
  if(o.pond)for(let i=0;i<4;i++){const x=o.x+70+i*64+Math.sin(t*.6+i*2)*18,y=o.y+24+(i*19)%40;Q(g,'#fff',x,y,8,5);Q(g,'#fff',x+6,y-3,4,4);Q(g,'#e0a020',x+10,y-2,2,2)}
  else if(!o.ice)for(let i=0;i<3;i++){const x=o.x+30+i*110+Math.sin(t+i)*4,y=o.y+24+i*18;Q(g,'#7a4a2a',x,y,34,9);Q(g,'#fff',x+15,y-22,2,22);g.fillStyle=['#fff','#ffd23f','#e0482a'][i];g.beginPath();g.moveTo(x+17,y-20);g.lineTo(x+30,y-3);g.lineTo(x+17,y-3);g.fill()}},
 afount:(g,o,t)=>{const x=o.x+o.w/2,y=o.y+o.h/2;g.fillStyle='#9aa0a8';g.beginPath();g.ellipse(x,y+6,46,22,0,0,7);g.fill();g.fillStyle='#3a9ac8';g.beginPath();g.ellipse(x,y+4,38,16,0,0,7);g.fill();Q(g,'#b8bec8',x-4,y-24,8,28);Q(g,'#b8bec8',x-12,y-26,24,5);for(let i=0;i<10;i++){const u=(t*1.6+i/10)%1,s=i%2?1:-1;Q(g,'#dff4ff',x+s*u*(14+i),y-28+u*u*34-u*12,2,2)}},
 abench:(g,o)=>{Q(g,'#8a5a32',o.x,o.y-4,o.w,4);Q(g,'#6a4222',o.x,o.y+1,o.w,4);Q(g,'#333',o.x+2,o.y+5,3,4);Q(g,'#333',o.x+o.w-5,o.y+5,3,4)},
 astall:(g,o)=>{const c=['#e0482a','#2a7ac8','#3a9a4a','#d89a20'][o.i];Q(g,'#6a4a2a',o.x+3,o.y-16,3,32);Q(g,'#6a4a2a',o.x+o.w-6,o.y-16,3,32);Q(g,'#8a6a3a',o.x,o.y+6,o.w,14);for(let i=0;i<o.w;i+=8)Q(g,i%16?'#fff':c,o.x+i,o.y-22,8,10);for(let i=6;i<o.w-8;i+=10)Q(g,['#e8482a','#f0c020','#5aa83a','#a84ac0'][(i+o.i)%4],o.x+i,o.y+2,6,5)},
 alift:(g,o,t)=>{Q(g,'#555a66',o.x+6,o.y-40,5,90);Q(g,'#555a66',o.x+o.w-11,o.y-10,5,60);g.strokeStyle='#222';g.lineWidth=1;g.beginPath();g.moveTo(o.x+8,o.y-38);g.lineTo(o.x+o.w-9,o.y-8);g.stroke();for(let i=0;i<3;i++){const u=(t*.07+i/3)%1,x=o.x+8+(o.w-17)*u,y=o.y-38+30*u;Q(g,'#222',x,y,1,8);Q(g,'#c0392b',x-6,y+8,13,9)}},
 alamp:(g,o)=>{const x=o.x+3,y=o.y+2;Q(g,'#333a44',x-1,y-24,2,26);Q(g,Env.night>.35?'#ffe27a':'#c8d0d8',x-4,y-28,8,5);if(Env.night>.35){g.fillStyle='rgba(255,220,130,.14)';g.beginPath();g.ellipse(x,y+2,22,9,0,0,7);g.fill()}},
 apost:(g,o)=>{const x=o.x+4,y=o.y;Q(g,'#555',x-1,y-30,2,34);for(const[s,j]of[[o.a,0],[o.b,11]]){g.font='bold 6px monospace';const w=g.measureText(s).width+8;Q(g,'#14306a',x-w/2,y-34+j,w,9);apT(g,s,x,y-27+j,'#fff',6)}},
 aplane:(g,o,t)=>apPlane(g,o.x+o.w/2,o.y+o.h,AP_LINES.find(a=>a.to.includes(o.d)),1,0,t)});
/* move between parts of the airport (or a destination) without going outside */
Airport.go=function(z,x,y){const b=Int.b;if(!b||!b.air)return;if(Food.S().meal)Food.packUp('You take the rest of your food with you.');
 this.zone=z;Int.gen(b);Pl.x=x;Pl.y=y;Pl.vx=Pl.vy=0;Pl.sit=null;cand=null;Cam.snap=true;Air.section(z);try{Jobs.onEnter(b)}catch(e){}toast(apZoneName(z))};
/* ================= art ================= */
const apT=(g,s,x,y,c,sz,max)=>{g.font='bold '+(sz||7)+'px monospace';g.textAlign='center';g.fillStyle=c||'#fff';g.fillText(s,x,y,max);g.textAlign='left'};
/* the view from the big windows: sky, apron and whatever is parked or moving */
const apView=(g,o,t)=>{const night=Env.night>.4;Q(g,'#3a4450',o.x-2,o.y,o.w+4,o.h+2);g.save();g.beginPath();g.rect(o.x,o.y+2,o.w,o.h-3);g.clip();
 Q(g,night?'#101a34':Env.rain>.4?'#8a98a8':'#9fd3f0',o.x,o.y,o.w,18);Q(g,night?'#2a2e36':'#767c84',o.x,o.y+18,o.w,o.h-18);
 for(let i=0;i<4;i++){const al=AP_LINES[(i+Ev.day)%4];g.save();g.translate(o.x+80+i*(o.w-100)/4,o.y+27);g.scale(.62,.62);apPlane(g,0,0,al,i%2?1:-1,0,t);g.restore()}
 const al=AP_LINES[(Math.floor(t/9))%4],u=(t%9)/9;g.save();g.translate(o.x+u*(o.w+160)-80,o.y+18);g.scale(.45,.45);apPlane(g,0,0,al,1,u*u*46,t);g.restore();
 g.restore();for(let i=0;i<=o.w;i+=60)Q(g,'#3a4450',o.x+i,o.y,3,o.h)};
const apSky={sol:(g,o,t,night)=>{Q(g,night?'#14304a':'#8fd0f0',o.x,o.y,o.w,56);Q(g,'#1f7ab0',o.x,o.y+56,o.w,56);for(let i=0;i<o.w;i+=26)Q(g,'rgba(255,255,255,.5)',o.x+((i+t*9)%o.w),o.y+66+(i*7)%40,10,1);Q(g,'#f4f4f0',o.x+470,o.y+20,16,56);for(let j=0;j<56;j+=16)Q(g,'#c0342a',o.x+470,o.y+28+j,16,7);Q(g,night?'#ffe27a':'#333',o.x+468,o.y+10,20,10);Q(g,'#5a6a4a',o.x+440,o.y+76,80,14);for(let i=0;i<3;i++){const x=o.x+120+i*110+Math.sin(t+i)*6;Q(g,'#7a4a2a',x,o.y+84,34,8);Q(g,'#fff',x+16,o.y+54,2,30);g.fillStyle='#fff';g.beginPath();g.moveTo(x+18,o.y+56);g.lineTo(x+32,o.y+80);g.lineTo(x+18,o.y+80);g.fill()}},
 vel:(g,o,t,night)=>{Q(g,night?'#0c1030':'#b8c8e0',o.x,o.y,o.w,112);for(let i=0;i<22;i++){const h=34+hash(i,2,3500)*70,x=o.x+i*29;Q(g,['#2a3450','#3a4464','#222a42'][i%3],x,o.y+112-h,25,h);for(let y=o.y+116-h;y<o.y+108;y+=9)for(let k=3;k<22;k+=7)Q(g,hash(i,y|0,k)<(night?.55:.2)?['#ffe27a','#7ae0ff','#ff7ac8'][(i+k)%3]:'#5a6a8a',x+k,y,3,4)}Q(g,'#d8dce8',o.x+316,o.y+4,8,108);Q(g,'#ff4aa0',o.x+306,o.y+24,28,7);if(Math.sin(t*3)>0)Q(g,'#ff3a3a',o.x+319,o.y,3,4)},
 fro:(g,o,t,night)=>{Q(g,night?'#1a2448':'#b8e0f8',o.x,o.y,o.w,112);for(let i=0;i<5;i++){const x=o.x+i*140-30,h=70+hash(i,3,3501)*36;g.fillStyle=i%2?'#6a7a96':'#5a6a88';g.beginPath();g.moveTo(x,o.y+112);g.lineTo(x+90,o.y+112-h);g.lineTo(x+190,o.y+112);g.fill();g.fillStyle='#fff';g.beginPath();g.moveTo(x+62,o.y+112-h*.69);g.lineTo(x+90,o.y+112-h);g.lineTo(x+120,o.y+112-h*.7);g.lineTo(x+98,o.y+112-h*.78);g.lineTo(x+82,o.y+112-h*.66);g.fill()}for(const cx of[70,190,450]){Q(g,'#6a4a2a',o.x+cx,o.y+82,44,30);g.fillStyle='#f4f8fc';g.beginPath();g.moveTo(o.x+cx-6,o.y+84);g.lineTo(o.x+cx+22,o.y+64);g.lineTo(o.x+cx+50,o.y+84);g.fill();Q(g,'#ffd878',o.x+cx+8,o.y+92,9,9)}for(let i=0;i<60;i++)Q(g,'#fff',o.x+(i*53+Math.sin(t+i)*6)%o.w,o.y+(i*29+t*14)%112,2,2)},
 edd:(g,o,t,night)=>{Q(g,night?'#14243c':'#bfe6ff',o.x,o.y,o.w,112);g.fillStyle='#5a9a4a';g.beginPath();g.ellipse(o.x+150,o.y+130,240,60,0,Math.PI,0);g.fill();g.fillStyle='#6aac56';g.beginPath();g.ellipse(o.x+500,o.y+138,230,58,0,Math.PI,0);g.fill();for(let i=0;i<7;i++){const x=o.x+30+i*84;if(i===3){Q(g,'#b8b0a0',x,o.y+52,40,60);Q(g,'#b8b0a0',x+12,o.y+24,16,30);g.fillStyle='#5a4a4a';g.beginPath();g.moveTo(x+9,o.y+26);g.lineTo(x+20,o.y+4);g.lineTo(x+31,o.y+26);g.fill()}else{Q(g,['#e8d8b8','#d8b090','#c8d0b8'][i%3],x,o.y+80,48,32);g.fillStyle='#8a4a3a';g.beginPath();g.moveTo(x-4,o.y+82);g.lineTo(x+24,o.y+62);g.lineTo(x+52,o.y+82);g.fill();Q(g,night?'#ffd878':'#6a8aa0',x+8,o.y+90,10,10);Q(g,'#6a4a2a',x+28,o.y+94,10,18)}}},
 kin:(g,o,t,night)=>{Q(g,night?'#101828':'#d0dcea',o.x,o.y,o.w,112);for(let i=0;i<9;i++){const x=o.x+i*70+6,h=60+hash(i,5,3502)*46;Q(g,'#4a6a8a',x,o.y+112-h,58,h);for(let y=o.y+116-h;y<o.y+110;y+=10)Q(g,night?'#a8c8e8':'#8ab0d0',x+3,y,52,6);for(let k=0;k<58;k+=13)Q(g,'#3a566e',x+k,o.y+112-h,1,h)}Q(g,'#14181f',o.x+200,o.y+88,230,14);const s='KGX ▲ 2.4   MERID ▼ 0.8   ASTRA ▲ 5.1   ';g.save();g.beginPath();g.rect(o.x+202,o.y+88,226,14);g.clip();apT(g,s+s,o.x+430-(t*30)%220,o.y+98,'#5cff8a',8);g.restore()},
 mar:(g,o,t,night)=>{Q(g,night?'#1a2040':'#7fd0f0',o.x,o.y,o.w,66);Q(g,'#14a8b0',o.x,o.y+66,o.w,46);g.fillStyle='#5a4a42';g.beginPath();g.moveTo(o.x+330,o.y+70);g.lineTo(o.x+420,o.y+16);g.lineTo(o.x+448,o.y+16);g.lineTo(o.x+540,o.y+70);g.fill();for(let i=0;i<5;i++)Q(g,'rgba(220,220,220,'+(.6-i*.1)+')',o.x+428+Math.sin(t+i)*5+i*6,o.y+10-i*5,12,7);for(const px of[60,150,590]){Q(g,'#8a6a3a',o.x+px,o.y+38,7,74);g.fillStyle='#2a9a4a';for(const[a,c]of[[-26,6],[-18,-14],[4,-18],[24,-8],[26,10]]){g.beginPath();g.ellipse(o.x+px+3+a*.6,o.y+38+c*.6,17,5,Math.atan2(c,a),0,7);g.fill()}}for(let i=0;i<o.w;i+=22)Q(g,'rgba(255,255,255,.55)',o.x+((i+t*7)%o.w),o.y+72+(i*5)%34,9,1)}};
Object.assign(IO,{
 acheck:(g,o)=>{BX(g,o,'#e8eef4','#8a96a8');Q(g,o.al.col,o.x,o.y+o.h-6,o.w,3);Q(g,'#222',o.x+10,o.y-5,10,7);Q(g,'#7be07b',o.x+11,o.y-4,8,4);Q(g,'#222',o.x+o.w-24,o.y-3,14,4);apT(g,'CHECK-IN',o.x+o.w/2,o.y+7,'#14181f',6)},
 asign:(g,o)=>{Q(g,'#14181f',o.x,o.y,o.w,o.h);Q(g,o.al.col,o.x,o.y+o.h-3,o.w,3);apLogo(g,o.al,o.x+12,o.y+10,7);apT(g,o.al.n.toUpperCase(),o.x+o.w/2+10,o.y+13,'#fff',8,o.w-30)},
 abelt2:(g,o,t)=>{Q(g,'#333a44',o.x,o.y,o.w,o.h);for(let j=(t*9)%7;j<o.h;j+=7)Q(g,'#4a525e',o.x+1,o.y+j,o.w-2,2);Q(g,'#a83a2a',o.x+3,o.y+((t*6)%(o.h-8)),8,7)},
 arope:(g,o)=>{for(let x=0;x<=o.w;x+=16){Q(g,'#b8a050',o.x+x,o.y-6,2,11);Q(g,'#e8d070',o.x+x-1,o.y-7,4,2)}Q(g,'#a8282a',o.x,o.y-4,o.w,2)},
 aboard:(g,o,t)=>{Q(g,'#555',o.x+8,o.y+8,3,12);Q(g,'#555',o.x+o.w-11,o.y+8,3,12);Q(g,'#0c1018',o.x,o.y-24,o.w,38);Q(g,'#3a4450',o.x,o.y-24,o.w,1);apT(g,o.arr?'ARRIVALS':'DEPARTURES',o.x+o.w/2,o.y-16,'#ffd23f',7);
  Flights.board(o.arr,4).forEach((f,i)=>{const s=Flights.status(f),c={Cancelled:'#ff6a6a',Delayed:'#ffb040',Boarding:'#7be07b',Departed:'#8a96a8',Arrived:'#7be07b'}[s]||'#cfe0f4';g.font='bold 5px monospace';g.fillStyle=c;g.fillText(apClock(o.arr?f.arr:f.dep)+' '+AP_DEST[f.dest].n.slice(0,11),o.x+3,o.y-9+i*6);g.textAlign='right';g.fillText(s==='Check-in Open'?'Check-in':s,o.x+o.w-3,o.y-9+i*6);g.textAlign='left'})},
 ainfo:(g,o)=>{BX(g,o,'#e8eef4','#8a96a8');Q(g,'#3a7ac8',o.x+4,o.y+4,8,8);apT(g,'i',o.x+8,o.y+11,'#fff',8);apT(g,o.bags?'BAG SERVICES':'TICKETS · INFO',o.x+o.w/2+6,o.y+9,'#14181f',5)},
 ataxid:(g,o)=>{BX(g,o,'#f0d050','#a88a20');apT(g,'TAXI · SHUTTLE',o.x+o.w/2,o.y+8,'#14181f',5)},
 amap:(g,o)=>{BX(g,o,'#1a4a8a','#0c2a5a');Q(g,'#fff',o.x+3,o.y+3,14,1);Q(g,'#fff',o.x+3,o.y+7,10,1);Q(g,'#ff5a5a',o.x+12,o.y+9,4,4)},
 aseat:(g,o)=>{Q(g,'rgba(0,0,0,.2)',o.x+1,o.y+o.h-1,o.w-1,2);Q(g,'#2a4a7a',o.x,o.y,o.w-1,4);Q(g,'#3a64a0',o.x,o.y+4,o.w-1,o.h-5);Q(g,'#8a96a8',o.x+2,o.y+o.h-1,2,2)},
 asec:(g,o,t)=>{Q(g,'#5a6a7a',o.x,o.y,5,o.h);Q(g,'#5a6a7a',o.x+o.w-5,o.y,5,o.h);Q(g,'#5a6a7a',o.x,o.y,o.w,6);Q(g,(t*2|0)%2?'#5cff8a':'#2a8a4a',o.x+o.w/2-3,o.y+1,6,4);Q(g,'#333a44',o.x-24,o.y+o.h-10,22,12);for(let j=(t*8)%6;j<20;j+=6)Q(g,'#4a525e',o.x-23+j,o.y+o.h-9,2,10)},
 aboss:(g,o,t)=>{},
 adoor:(g,o)=>{Q(g,'#26323f',o.x,o.y,o.w,o.h);Q(g,'#9fd3f0',o.x+2,o.y+2,o.w-4,o.h-4);Q(g,'#26323f',o.x+2,o.y+o.h/2,o.w-4,2);const w=o.txt.length*4.4+6,x=Math.max(10,Math.min(Int.W-10-w,o.x+o.w/2-w/2));Q(g,'#14306a',x,o.y-12,w,10);apT(g,o.txt,x+w/2,o.y-4,'#fff',6)},
 adoor2:(g,o)=>{if(!o.open){Q(g,'#5a6a7a',o.x,o.y-14,o.w,18);Q(g,'#3a4450',o.x+o.w/2-1,o.y-14,2,18);Q(g,'#ffd23f',o.x+o.w-7,o.y-6,3,3)}},
 awin:apView,
 agdesk:(g,o,t)=>{const now=absNow(),f=Flights.board(false,24,now).find(f=>f.gate===o.g&&now<f.dep&&!f.cancel);BX(g,o,'#d8dee6','#8a96a8');Q(g,'#14181f',o.x-6,o.y-40,56,20);apT(g,'GATE '+o.g,o.x+22,o.y-32,'#ffd23f',7);if(f){const s=Flights.status(f);apT(g,AP_DEST[f.dest].n.slice(0,12),o.x+22,o.y-26,'#fff',5);apT(g,s==='Boarding'?'BOARDING':apClock(f.dep),o.x+22,o.y-21,s==='Boarding'&&(t*2|0)%2?'#7be07b':'#8fd0ff',5)}Q(g,'#26323f',o.x+46,o.y-30,18,44);Q(g,'#5a8ab0',o.x+49,o.y-27,12,38)},
 abelt:(g,o,t)=>{const h=o.h;Q(g,'rgba(0,0,0,.2)',o.x+3,o.y+h-2,o.w,4);Q(g,'#8a96a4',o.x,o.y,o.w,h);Q(g,'#333a44',o.x+4,o.y+4,o.w-8,h-8);Q(g,'#b8c2ce',o.x+14,o.y+13,o.w-28,h-26);const C=['#a83a2a','#2a5a8a','#3a7a3a','#8a4a8a','#d8a030'],per=(o.w-18)*2+(h-14)*2;
  for(let i=0;i<(o.small?3:7);i++){let d=(t*16+i*per/(o.small?3:7))%per,x,y;const a=o.w-18,c=h-14;if(d<a){x=o.x+5+d;y=o.y+3}else if(d<a+c){x=o.x+5+a;y=o.y+3+d-a}else if(d<2*a+c){x=o.x+5+a-(d-a-c);y=o.y+3+c}else{x=o.x+5;y=o.y+3+c-(d-2*a-c)}Q(g,C[i%5],x,y,9,7);Q(g,'#222',x+3,y-2,3,2)}
  if(o.g)apT(g,'BELT '+o.g,o.x+o.w/2,o.y+h/2+3,'#14181f',7)},
 abackdrop:(g,o,t)=>{g.save();g.beginPath();g.rect(o.x,o.y,o.w,o.h);g.clip();const k=o.w/624;g.translate(o.x,o.y);g.scale(k,o.h/112);apSky[o.d](g,{x:0,y:0,w:624,h:112},t,Env.night>.4);g.restore();Q(g,'rgba(0,0,0,.3)',o.x,o.y+o.h-4,o.w,4)},
 asight:(g,o)=>{BX(g,o,'#d8ccb0','#8a7a5a');Q(g,'#555',o.x+o.w/2-1,o.y-14,2,14);Q(g,'#888',o.x+o.w/2-6,o.y-20,12,7);apT(g,'VIEWPOINT',o.x+o.w/2,o.y+10,'#14181f',6)},
 ahotel:(g,o)=>{BX(g,o,'#c8885a','#7a4a2a');Q(g,'#3a2418',o.x+22,o.y+3,16,o.h-3);Q(g,'#ffd878',o.x+6,o.y+4,10,8);Q(g,'#ffd878',o.x+44,o.y+4,10,8);Q(g,'#14306a',o.x+12,o.y-12,36,11);apT(g,'HOTEL',o.x+30,o.y-4,'#fff',7)},
 aact:(g,o)=>{BX(g,o,'#3aa7a0','#1f6a64');apT(g,'ACTIVITY',o.x+o.w/2,o.y+9,'#fff',6)},
 aret:(g,o,t)=>{BX(g,o,'#e8eef4','#8a96a8');Q(g,'#3a7ac8',o.x,o.y+o.h-5,o.w,3);apT(g,'FLIGHTS HOME',o.x+o.w/2,o.y+8,'#14181f',6);Q(g,'#14181f',o.x+4,o.y-36,56,13);apT(g,'AURELIA',o.x+32,o.y-27,'#ffd23f',6)},
 aprop:(g,o,t)=>{const d=o.d,x=o.x,y=o.y;if(d==='sol'){Q(g,'#7a4a2a',x,y+6,40,8);for(let i=4;i<36;i+=8)Q(g,'#9ab0c0',x+i,y+2,6,5)}else if(d==='vel'){Q(g,'#222',x+14,y-22,3,36);Q(g,'#14181f',x+2,y-34,28,14);apT(g,'WALK',x+16,y-24,(t|0)%2?'#7be07b':'#fff',6)}else if(d==='fro'){Q(g,'#eef4fa',x+10,y+2,18,12);Q(g,'#eef4fa',x+13,y-7,12,10);Q(g,'#222',x+16,y-4,2,2);Q(g,'#222',x+21,y-4,2,2);Q(g,'#e07a20',x+19,y-1,6,2)}else if(d==='edd'){Q(g,'#b8b0a0',x+16,y-16,6,30);Q(g,'#b8b0a0',x+9,y-10,20,5);Q(g,'#8a8478',x+6,y+12,26,5)}else if(d==='kin'){g.fillStyle='#d8a830';g.beginPath();g.arc(x+20,y,11,0,7);g.fill();apT(g,'$',x+20,y+4,'#5a4a10',11);Q(g,'#777',x+10,y+11,20,5)}else{Q(g,'#6a4a2a',x+4,y+6,32,8);Q(g,'#e0482a',x+2,y-8,36,8);Q(g,'#fff',x+12,y-8,6,8);Q(g,'#6a4a2a',x+6,y,2,8);Q(g,'#6a4a2a',x+32,y,2,8)}}});
