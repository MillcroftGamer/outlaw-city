'use strict';
/* ===== MALL LIFE: people, security, events, activities, directory, phone app, map, parking, jobs and achievements =====
   Builds on mall.js. Every adult inside is a proper person record like the townsfolk (name, personality, health, memory of
   you), saved in the Mall root. Children are saved and can be talked to, but are never targets of anything.
   Events follow the calendar, so they are the same after a reload. */
const ML_SAY={
 shopper:['Just looking, thanks.','I only came in for one thing.','Have you seen the prices upstairs?','My feet are killing me.','This place gets busier every week.','I always lose the car park ticket. Good job there are none.','There is a good offer on if you look.','I could spend all day here.'],
 friend:['We are meeting the others at the food court.','Does this colour suit me?','One more shop. Then home. Maybe two.'],
 family:['Stay close, you two.','We promised ice cream if they behaved.','Family day out. Pray for me.'],
 guard:['All quiet so far.','Enjoy your visit.','Walk, please, not run.','Lost property goes to the information desk.','Cameras see a lot. I see the rest.'],
 cleaner:['Careful, the floor is wet.','Third spilled drink today.','If everyone used the bins I would be out of a job.'],
 maint:['That escalator again.','One bulb goes, six follow.','If you hear banging, that is me fixing it.'],
 staff:['On my break. Fifteen glorious minutes.','My shop is upstairs. Come by later.','Do not tell my manager I am here.'],
 child:['Are you lost too?','I am going to get an ice cream.','Look what I found!','I like your shoes.','Can we go to the toy shop?'],
 manager:['Footfall is up this week.','We like our visitors to feel welcome.','Running a mall is mostly plumbing and diplomacy.']};
const ML_ROLE={shopper:'Shopper',friend:'Shopper',family:'Parent',guard:'Security Guard',cleaner:'Cleaner',maint:'Maintenance',staff:'Shop worker on break',manager:'Mall Manager',child:'Child',clerk:'Shop Assistant',info:'Information Desk',perf:'Performer',helper:'Shop Assistant'};
const ML_EVENT={weekend:['Weekend shopping event',15],special:['Special sales day',20],anniv:['Mall anniversary sale',25],holiday:['Holiday season',10],promo:['New store promotion',25],launch:['Product launch',15],community:['Community day',0]};
const ML_FILMS=[['Harbour Lights','A night-shift ferry pilot and a radio that only plays tomorrow’s news.'],['The Last Allotment','A gardener defends one square of soil against the entire city.'],['Midnight Courier','Forty parcels, one bicycle, no brakes.'],['Comet Dog','A very small dog saves a very large planet.'],['Paper Kingdoms','Two rival bookshops. One shared wall.'],['Static','A lighthouse keeper hears someone knocking from inside the lamp.']];
const mPick=a=>a[Math.random()*a.length|0];
Object.assign(Mall,{actors:[],t:0,next:0,annT:30,ann:null,alert:0,closing:0,nav:null,fx:null,runT:0,stepT:0,musT:0,parkT:0,cars:[],
 /* ================= events ================= */
 event(b,day){const d=day==null?Ev.day:day,i=b.mall,wk=d%7>=5,r=hash(i,d,2201);let k=null;
  if((d+i*9)%28>=24&&(d+i*9)%28<=26)k='holiday';else if(d%30===(i*7+3)%30)k='anniv';else if(wk&&r<.35)k='weekend';else if(r<.08)k='special';else if(r<.14)k='promo';else if(r<.2)k='launch';else if(r<.27)k='community';
  if(!k)return null;const[n,pct]=ML_EVENT[k],e={k,n,pct,all:['weekend','special','anniv','holiday'].includes(k),store:null};
  if(k==='promo'||k==='launch'){const L=this.of(b).filter(s=>s.t.kind!=='fun'&&s.t.kind!=='food'&&s.t.kind!=='furn'&&(k!=='launch'||s.t.cat==='Electronics'));if(L.length){e.store=L[hash(i,d,2202)*L.length|0];e.n+=': '+e.store.hn}}
  return e},
 decor(b){return!!this.event(b)},
 evText(b,e){return e?e.n+(e.all&&e.pct?' – '+e.pct+'% off across the mall':e.store&&e.pct?' – '+e.pct+'% off there':''):''},
 /* ================= where people walk ================= */
 /* a spot inside a store: kind browse (0/1) or pay */
 inStore(s,k){const cx=this.center(s),food=s.t.kind==='food';
  if(food)return[cx+(k===1?14:-14),s.front?222:112];
  if(s.t.kind==='fun')return[cx+(k===1?10:-8),s.front?(s.type==='cinema'?226:268):(k===1?66:96)];
  if(k===2)return[s.x1-26,s.front?246:86];
  return s.front?(k===1?[cx,282]:[s.x0+27,250]):(k===1?[cx,52]:[s.x0+27,102])},
 enterPath(a,s,k){const cx=this.center(s),lane=s.front?LANES:LANEN,door=s.front?228:110,[x,y]=this.inStore(s,k);
  return[{x:a.x,y:lane},{x:cx,y:lane},{x:cx,y:door},{x:cx,y},{x,y}]},
 leavePath(a){const s=a.store;if(!s)return[];const cx=this.center(s),lane=s.front?LANES:LANEN,door=s.front?228:110;return[{x:cx,y:a.y},{x:cx,y:door},{x:cx,y:lane}]},
 lanePath(a,x,y){const lane=a.y<170?LANEN:LANES;return[{x:a.x,y:lane},{x,y:lane},{x,y}]},
 exitSpot(){return this.floor?[30,200]:[Int.W/2,Int.H-6]},
 /* ================= the crowd ================= */
 look(i,over){return Food.look(i,over)},
 /* one saved person. The same key is the same face, name and memories every visit */
 person(b,key,role,look){const S=this.S(),P=S.ppl||(S.ppl={});let d=P[key];
  if(!d){const R=a=>a[Math.random()*a.length|0],n=S.nid=(S.nid|0)+1,hp=60+Math.random()*40|0,guard=role==='guard';
   d=P[key]=Object.assign({k:'npc',id:600000+n,site:b.site,home:null,work:null,pers:guard?'brave':R(PERS),name:R(FN)+' '+R(LNM),
    sk:R(SKN),hc:R(HCL),hs:Math.random()*5|0,sc:R(SCL),pc:R(PCL),tall:Math.random()*3|0,pat:Math.random()*3|0,sd:Math.random()<.5?-1:1,spd:46,hp,max:hp,cash:20+Math.random()*120|0,fam:[],col:[],fr:[],
    mem:{met:0,gift:0,hit:0,insult:0,help:-999,job:0},lik:0,seen:{},x:0,y:0,vx:0,vy:0,face:'d',anim:Math.random()*6,mode:'norm',on:false,r:Math.random(),roam:false,inU:0,wt:0,goal:null,path:null,pq:false,pr:0,blk:0,stk:0,sk2:.5,side:0,rt:Math.random(),lk:1,cc:0,cool:0,cd:0,rp:0,ft:0,ft2:0,eb:-1,pact:null,call:0,em:null,emt:0,key:0,lt:0,near:true,tx:0,ty:0,stop:12,arr:0,host:0,warn:0,mug:0,dt:0,sx:0,sy:0},look||{})}
  /* only maintenance wears hi-vis and a hard hat; shop and desk staff wear their own uniform colours */
  d.type=role==='guard'?'guard':role==='maint'?'work':'civ';
  if(d.mode==='down'&&absT()>=(d.up||0)){d.mode='norm';d.hp=d.max;d.ko=0;d.stn=0}
  if(d.mode!=='down'){d.mode='norm';d.host=0;d.call=0;d.em=null;d.path=null;d.goal=null}return d},
 /* a visitor from this mall's regulars who is not already on the floor */
 regular(b){const n={galleria:45,harbour:30,green:20}[MALLS[b.mall-1].id],P=this.S().ppl||{},used=new Set(this.actors.map(a=>a.key)),ok=k=>!used.has(k)&&!(P[k]&&P[k].mode==='down'&&absT()<P[k].up),s=Math.random()*n|0;
  for(let i=0;i<n;i++){const k=b.mall+':s'+(s+i)%n;if(ok(k))return k}let i=n;while(!ok(b.mall+':s'+i))i++;return b.mall+':s'+i},
 add(role,x,y,o){o=o||{};const b=Int.b,key=o.key||(role==='child'?o.lead.key.replace(':s',':c'):this.regular(b)),a=Object.assign({role,x,y,path:[],task:'idle',t:1+Math.random()*3,say:null,store:null,bag:0,hush:0,spd:26+Math.random()*12,seat:null},o,{key,d:this.person(b,key,role,o.look)});this.actors.push(a);return a},
 /* people who stand at a post: counter staff, the information desk, the manager and any performer */
 post(b){const take=Int.o.filter(o=>o.k==='mstaff'||o.k==='mboss');Int.o=Int.o.filter(o=>!take.includes(o));const put=(role,key,x,y,o,look)=>{const k=b.mall+':'+key,p=this.person(b,k,role,look);if(p.mode==='down'&&absT()<p.up)return;this.add(role,x,y,Object.assign({key:k,task:'station',home:{x,y},look},o))};
  for(const o of take){const s=o.st,x=o.x+(o.k==='mboss'?6:o.w/2),y=o.y+(o.k==='mboss'?14:o.h);
   if(o.k==='mboss')put('manager','boss',x,y,{},{sc:'#2a2a3a',pc:'#1a1a22'});else if(s){if(this.open(s))put('clerk','c:'+s.key,x,y,{store:s},{sc:s.t.col,pc:'#2a2a34'})}else if(NPC.open(b))put('info','info',x,y,{},{sc:'#14306a',pc:'#2a2a34'})}
  const st=Int.o.find(o=>o.k==='mstage');if(st&&NPC.open(b))put('perf','perf',st.x+st.w/2,st.y+8,{},{sc:'#d8408a',pc:'#222222'})},
 clerkGone(s){const a=this.actors.find(a=>s?a.role==='clerk'&&a.store===s:a.role==='info');const P=this.S().ppl||{},p=P[Int.b.mall+':'+(s?'c:'+s.key:'info')];return a?a.d.mode!=='norm'&&a.d.mode!=='talk':!!(p&&p.mode==='down'&&absT()<p.up)},
 crowd(b){const m=MALLS[b.mall-1],h=Env.t,base={galleria:13,harbour:9,green:6}[m.id],
  curve=h<9?.25:h<11?.6:h<14?1:h<16?.7:h<19?.95:h<21?.6:.3;
  return Math.max(1,Math.round(base*curve*(Ev.day%7>=5?1.3:1)*(this.event(b)?1.25:1)*(typeof Weather!=='undefined'&&Weather.bad()?1.15:1)*Math.max(.3,Math.min(1.2,Cfg.npc))))},
 stores2visit(b){return this.of(b).filter(s=>s.fl===this.floor&&this.open(s)&&s.type!=='mgmt'&&s.type!=='rest')},
 populate(b){this.actors=[];this.post(b);if(!NPC.open(b))return;const m=MALLS[b.mall-1],W_=Int.W,L=this.stores2visit(b),n=this.crowd(b),food=!!m.floors[this.floor].food;
  /* shoppers already inside the stores or on the walkway, some of them together */
  for(let i=0;i<n;i++){const s=L.length&&Math.random()<.6?mPick(L):null,k=Math.random()*2|0,p=s?this.inStore(s,k):[m.west+40+Math.random()*(W_-m.west*2-80),Math.random()<.5?LANEN:LANES];
   const a=this.add('shopper',p[0],p[1],{store:s,task:s?'browse':'idle',t:1+Math.random()*8,bag:Math.random()<.35?1+(Math.random()*2|0):0});if(s)a.d.face=s.front?'d':'u';
   const r=Math.random();if(r<.16){a.role='friend';this.add('friend',a.x+11,a.y+2,{lead:a,task:'follow'})}else if(r<.28){a.role='family';this.add('child',a.x+10,a.y+4,{lead:a,task:'follow'})}}
  /* people eating */
  if(food||this.floor===0&&m.id==='green'){const ch=Int.o.filter(o=>o.k==='chair'&&o.fc),busy=(Env.t>=12&&Env.t<14)||(Env.t>=18&&Env.t<20)?6:2;
   for(let i=0;i<busy&&ch.length;i++){const c=ch[Math.random()*ch.length|0];if(this.taken(c))continue;const a=this.add('shopper',c.x+4,c.sy,{seat:c,task:'eat',t:10+Math.random()*30});a.d.face=c.face}}
  /* the people who work here */
  const guards=m.id==='green'?1:2,pre=b.mall+':'+this.floor+':';for(let i=0;i<guards;i++)this.add('guard',i?W_-m.west-30:m.west+30,i?LANES:LANEN,{key:pre+'guard'+i,look:{sc:'#1a2440',pc:'#11141c'},task:'patrol',spd:30,dir:i?-1:1});
  if(!this.floor)this.add('guard',W_/2-30,282,{key:pre+'door',look:{sc:'#1a2440',pc:'#11141c'},task:'post'});
  this.add('cleaner',m.west+50+Math.random()*(W_-m.west*2-100),LANEN+4,{key:pre+'clean',look:{sc:'#3a8a7a',pc:'#2a3a44'},task:'clean',spd:18});
  if(m.floors.length>1&&(Env.t|0)%3===this.floor%3)this.add('maint',56,112,{key:pre+'maint',look:{sc:'#e0a020',pc:'#3a3a44'},task:'fix'});
  if(this.floor===0)this.add('staff',m.sx[0][0]+44,LANEN,{key:pre+'staff',look:{sc:m.col},task:'rest',t:30})},
 taken(c){return Pl.sit&&Pl.sit.ch===c||this.actors.some(a=>a.seat===c)},
 /* what to do next */
 plan(a,b){const m=MALLS[b.mall-1],r=Math.random(),L=this.stores2visit(b),out=a.store?this.leavePath(a):[],from=out.length?out[out.length-1]:a;a.store=null;a.seat=null;
  const ch=Int.o.filter(o=>o.k==='chair'&&o.fc&&!this.taken(o));
  if(r<.6&&L.length){const s=mPick(L),k=Math.random()*2|0;a.store=s;a.path=out.concat(this.enterPath(from,s,k));a.task='goto'}
  else if(r<.75&&ch.length&&a.role!=='family'){const c=mPick(ch);a.seat=c;a.path=out.concat(this.lanePath(from,c.x+4,c.sy));a.task='tosit'}
  else if(r<.86){const e=this.exitSpot();a.path=out.concat(this.lanePath(from,e[0],e[1]));a.task='leave'}
  else{a.path=out.concat(this.lanePath(from,m.west+30+Math.random()*(Int.W-m.west*2-60),Math.random()<.5?LANEN:LANES));a.task='idle'}},
 arrive1(a,b){const s=a.store;
  if(a.task==='goto'){a.task='browse';a.t=3+Math.random()*7;a.d.face=s.front?'d':'u';
   const h=this.actors.find(x=>x.role==='helper'&&x.store===s);if(!h&&s.t.kind!=='food'&&s.t.kind!=='fun'&&Math.random()<.3){const q=this.inStore(s,1);this.add('helper',q[0]+14,q[1],{key:b.mall+':h:'+s.key,store:s,task:'help',t:4,look:{sc:s.t.col,pc:'#2a2a34'},say:[mPick(['Can I help you find anything?','That one is very popular.','We have it in your size.','Let me know if you need me.']),3]})}}
  else if(a.task==='topay'){a.task='pay';a.t=2.5;a.d.face=s.front?'d':'u';a.say=[mPick(['I will take this one.','Just these, please.','Can I get a bag?']),2.2]}
  else if(a.task==='tosit'){a.task='eat';a.t=12+Math.random()*30;a.d.face=a.seat.face}
  else if(a.task==='leave'){a.gone=true}
  else{a.task='idle';a.t=1+Math.random()*4}},
 tickActors(dt,b){const L=this.actors,m=MALLS[b.mall-1];
  for(const a of L){const d=a.d;d.x=a.x;d.y=a.y;if(a.say&&(a.say[1]-=dt)<=0)a.say=null;a.hush-=dt;
   if(a.role!=='child'&&this.react(a,dt,b))continue;
   if(a.task==='follow'){const p=a.lead;if(p.gone){a.gone=true;continue}
    /* a parent or friend is hurt or in a fight: head for the way out */
    if(p.d.mode==='down'||p.d.mode==='chase'){this.run1(a);continue}const dx=p.x+(a.role==='child'?-11:11)-a.x,dy=p.y+3-a.y,l=Math.hypot(dx,dy);
    if(l>50){a.x=p.x+(a.role==='child'?-9:9);a.y=p.y+2}else if(l>4){const st=Math.min(l,(p.spd+6)*dt);a.x+=dx/l*st;a.y+=dy/l*st;d.face=NPC.fdir(dx,dy);d.vx=26;d.anim+=dt}else{d.vx=0;d.face=p.d.face}a.bag=p.bag&&a.role==='friend'?1:0;continue}
   if(a.path.length){const p=a.path[0],dx=p.x-a.x,dy=p.y-a.y,l=Math.hypot(dx,dy),st=a.spd*dt;if(l<=st){a.x=p.x;a.y=p.y;a.path.shift();if(!a.path.length){d.vx=0;this.arrive1(a,b)}}else{a.x+=dx/l*st;a.y+=dy/l*st;d.face=NPC.fdir(dx,dy)}d.vx=a.path.length?a.spd:0;d.anim+=dt;continue}
   d.vx=0;a.t-=dt;
   if(!a.say&&a.hush<=0&&a.role!=='child'&&Math.hypot(Pl.x-a.x,Pl.y-a.y)<24&&Math.random()<dt*.35){a.say=[mPick(ML_SAY[a.role]||ML_SAY.shopper),2.2];a.hush=20}
   if(a.role==='shopper'||a.role==='friend'||a.role==='family'){
    if(a.task==='browse'){if(a.t<=0){const s=a.store;if(s&&s.t.kind!=='fun'&&Math.random()<.4){const[x,y]=this.inStore(s,2),cx=this.center(s);a.path=s.t.kind==='food'?[]:[{x:cx,y:a.y},{x:cx,y},{x,y}];if(!a.path.length){a.bag=Math.min(3,a.bag+1);this.plan(a,b)}else a.task='topay'}else this.plan(a,b)}}
    else if(a.task==='pay'){if(a.t<=0){a.bag=Math.min(3,a.bag+1);const cx=this.center(a.store);a.path=[{x:cx,y:a.y}];a.task='paid'}}
    else if(a.task==='eat'){if(!a.say&&Math.random()<dt*.06)a.say=[mPick(['This queue was worth it.','Pass the sauce.','So what happened next?','I am stuffed.','You have to try this.']),2.6];if(a.t<=0)this.plan(a,b)}
    else if(a.t<=0)this.plan(a,b)}
   else if(a.role==='guard'){if(a.task==='patrol'&&a.t<=0){a.t=2+Math.random()*3;if(Math.random()<.25){d.face=mPick(['u','d','l','r'])}else{a.dir=-a.dir;const x=a.dir>0?Int.W-m.west-30:m.west+30;a.path=[{x:a.x,y:a.y<170?LANEN:LANES},{x,y:a.y<170?LANEN:LANES}]}}
    else if(a.task==='post'&&a.t<=0){a.t=3+Math.random()*4;d.face=mPick(['u','d','l','r'])}
    else if(a.task==='warn'&&a.t<=0){a.task=a.was||'patrol';a.t=1}}
   else if(a.role==='cleaner'){if(a.t<=0){if(a.mop){a.mop=0;a.t=.2;const x=m.west+40+Math.random()*(Int.W-m.west*2-80),y=(Math.random()<.5?LANEN:LANES)+4;a.path=this.lanePath(a,x,y)}else{a.mop=1;a.t=4+Math.random()*4}}}
   else if(a.role==='maint'){d.face='u';if(a.t<=0){a.t=3+Math.random()*4;a.fix=!a.fix}}
   else if(a.role==='helper'){if(a.t<=0){a.gone=true}}
   else if(a.role==='staff'){if(a.t<=0){a.t=20+Math.random()*20;a.sip=!a.sip}d.face='d'}
   if(a.task==='paid'&&!a.path.length)this.plan(a,b)}
  for(let i=L.length-1;i>=0;i--)if(L[i].gone)L.splice(i,1);
  /* new arrivals keep the numbers up through the day */
  if((this.next-=dt)<=0){this.next=2+Math.random()*3;const have=L.filter(a=>['shopper','friend','family'].includes(a.role)&&a.task!=='eat').length;
   if(NPC.open(b)&&have<this.crowd(b)){const e=this.exitSpot(),a=this.add('shopper',e[0],e[1],{});this.plan(a,b)}}},
 run1(a){const e=this.exitSpot();a.seat=null;a.store=null;a.task='leave';a.spd=70;a.path=this.lanePath(a,e[0],e[1])},
 /* the townsfolk moods (knocked out, angry, scared) played out on the mall floor. True when there is nothing else to do */
 react(a,dt,b){const d=a.d;
  if(d.mode==='down'){if(!a.out){a.out=1;a.path=[];a.seat=null;a.say=null;d.up=absT()+1}d.vx=0;if((d.dt-=dt)<=0){d.mode='flee';d.ft=6;d.ko=0;d.stn=0;d.hp=Math.max(d.hp,d.max*.5);a.out=0;a.fled=0}return true}
  if(d.mode==='talk'){d.vx=0;return true}
  if(d.mode==='chase'){a.seat=null;a.path=[];if(a.role!=='guard'&&a.task!=='station')a.task='idle';const dx=Pl.x-a.x,dy=Pl.y-a.y,l=Math.hypot(dx,dy)||1,st=Math.min(l,62*dt),free=(x,y)=>!Int.hit(x-4,y-3,8,3);a.cd=(a.cd||0)-dt;
   if(l>15){const nx=a.x+dx/l*st,ny=a.y+dy/l*st;if(free(nx,ny)){a.x=nx;a.y=ny}else if(free(nx,a.y)&&Math.abs(dx)>2)a.x=nx;else if(free(a.x,ny))a.y=ny;else a.y+=Math.sign((a.y<170?LANEN:LANES)-a.y)*st;d.face=NPC.fdir(dx,dy);d.vx=62;d.anim+=dt}
   else{d.vx=0;d.face=NPC.fdir(dx,dy);if(a.cd<=0){a.cd=a.role==='guard'?2.4:1.5;damage(Cmb.npcDmg(d),{x:a.x,y:a.y,mode:'chase'})}}
   if((d.ft-=dt)<=0){d.mode='norm';d.host=0;d.em=null;a.t=.5}return true}
  if(d.mode==='flee'){if(a.task==='station'){d.vx=0;if((d.ft-=dt)<=0)d.mode='norm';return true}if(!a.fled){a.fled=1;a.say=[mPick(['Help!','Leave me alone!','Security!']),2];this.run1(a)}return false}
  if(d.mode!=='norm')d.mode='norm';
  if(a.task==='station'){const h=a.home,dx=h.x-a.x,dy=h.y-a.y,l=Math.hypot(dx,dy);if(l>1){const st=Math.min(l,40*dt);a.x+=dx/l*st;a.y+=dy/l*st;d.face=NPC.fdir(dx,dy);d.vx=40;d.anim+=dt}else{d.vx=0;d.face=a.store&&a.store.front&&a.store.t.kind==='food'?'u':'d';if(a.role==='perf')d.face=['l','d','r','d'][(NPC.clock*2|0)%4]}return true}
  return false},
 /* you hit somebody: security come for you, the crowd runs, the police are called */
 assault(b,victims){this.swung=true;this.eject=0;if(!(this.fight>NPC.clock)){this.say('📣 Security! Trouble on '+(this.floor?'floor '+this.floor:'the ground floor')+'.',6);this.S().warn++}
  this.fight=NPC.clock+12;PD.heat=Math.max(PD.heat,2);if(!(this.alert>0))this.alert=6;
  for(const a of this.actors){if(a.role==='child'||a.d.mode==='down')continue;if(a.role==='guard')NPC.hostile(a.d);else if(!victims.includes(a)&&a.d.mode==='norm'&&Math.hypot(a.x-Pl.x,a.y-Pl.y)<130)NPC.scare(a.d,Pl.x,Pl.y,'😨')}},
 talk(a){if(a.role==='child')return panel('Child','"'+mPick(ML_SAY.child)+'"',[['Wave',()=>{a.say=['*waves back*',2.5];return null}],['Goodbye',()=>null]]);
  const d=a.d,chat=()=>{Dlg.close(true);Dlg.open(d);return 0};if(d.mem.hit||d.lik<-50)return Dlg.open(d);
  if(a.role==='manager')return this.manager(Int.b);
  const back=['Goodbye',()=>null],ch=[back];let line=mPick(ML_SAY[a.role]||ML_SAY.shopper);
  if(a.role==='guard')ch.unshift(['Any trouble?',()=>N(PD.heat>0?'"Word is the police are looking for someone. I would not hang about."':'"Nothing worse than a lost balloon today."',back)],['I want to report a problem',()=>N('"I will note it down. For anything serious, the police have a desk in town."',back)]);
  if(a.role==='helper'){line='Shout if you need anything.';ch.unshift(['Show me what you sell',()=>{show('play');this.shop(a.store);return 0}])}
  if(a.role==='shopper'||a.role==='friend'||a.role==='family')ch.unshift(['Seen anything good?',()=>{const e=this.event(Int.b),s=mPick(this.of(Int.b).filter(s=>s.t.kind!=='fun'));return N('"'+(e?'There is the '+e.n.toLowerCase()+' on.':(s&&Deals.offer(s)?s.hn+' has '+Deals.label(Deals.offer(s)).toLowerCase()+'.':'I like '+(s?s.hn:'it here')+'.'))+'"',back)}]);
  ch.splice(ch.length-1,0,['Have a proper chat with '+d.name.split(' ')[0],chat]);
  panel(ML_ROLE[a.role]||'Visitor','"'+line+'"',ch)},
 /* ================= management and the information desk ================= */
 manager(b){const back=['Back',()=>this.manager(b)||0];
  panel('Mall Manager · '+b.hn,'"Welcome to '+b.hn+'. How can I help?"',[['Ask about work',()=>Jobs.workNode(b,null,back)],['What is on this week?',()=>{const L=[];for(let i=0;i<7;i++){const e=this.event(b,Ev.day+i);if(e)L.push((i===0?'Today':i===1?'Tomorrow':'Day '+(Ev.day+i+1))+': '+this.evText(b,e))}return N(L.length?L.join('\n'):'"A quiet week. Good time to shop without queues."',back)}],['How is business?',()=>N('"'+this.crowd(b)+' people on the floor, by my count. '+(this.event(b)?'The event is bringing them in.':'Steady.')+'"',back)],['Goodbye',()=>null]])},
 info(b){panel('Information desk','"Hello! Can I help you find something?"',[['Show me the directory',()=>{this.directory(b);return 0}],['Where are the toilets?',()=>{this.guide(b,0,Int.W-MALLS[b.mall-1].west/2-8,130,'Toilets');show('play');return null}],
  ['What is on today?',()=>N('"'+(this.evText(b,this.event(b))||'Nothing special today, just the usual shops.')+'"',['Thanks',()=>null])],['Hold my shopping bags',()=>{if(!this.carrying())return N('"You do not seem to have any bags."',['Ah',()=>null]);this.stow();return null}],['Goodbye',()=>null]])},
 /* ================= arriving, leaving, closing ================= */
 arrive(b){this.fight=0;this.alert=0;this.closing=0;this.annT=8;const e=this.event(b);if(e)this.say('📣 Welcome to '+b.hn+'! '+this.evText(b,e)+'.',7);else this.say('Welcome to '+b.hn+'.',4);
  if(PD.heat>=2){this.alert=6;this.say('📣 Would security please come to the main entrance.',6)}},
 leave(b){this.actors=[];this.fx=null;this.bar(null);if(this.nav&&this.nav.b===b){this.nav=null}this.visitBuys=0},
 say(t,s){this.ann={t,s:s||6};this.chime()},
 /* ================= security ================= */
 disturb(b,why){const g=this.actors.filter(a=>a.role==='guard').sort((a,c)=>Math.hypot(a.x-Pl.x,a.y-Pl.y)-Math.hypot(c.x-Pl.x,c.y-Pl.y))[0];if(!g)return;const S=this.S();
  g.was=g.task==='warn'?g.was:g.task;g.task='warn';g.t=6;g.path=[{x:g.x,y:Pl.y},{x:Pl.x+14,y:Pl.y}];
  if(this.warnT>NPC.clock){this.warnT=0;g.say=['That is it. You are leaving.',3];this.say('📣 Security to '+(this.floor?'floor '+this.floor:'the ground floor')+', please.',5);PD.heat=Math.max(PD.heat,2);PD.rep=Math.max(-100,PD.rep-3);this.eject=2.2;S.warn++}
  else{this.warnT=NPC.clock+60;g.say=['Hey! '+why+' Last warning.',3.5];toast('🛡 A security guard warns you.')}},
 security(dt,b){if(this.eject>0){if((this.eject-=dt)<=0){const x=Pl.ox,y=Pl.oy;Int.exit();toast('Security walk you out of '+b.hn+'.');try{NPC.report(x,y)}catch(e){}}return}
  if(this.alert>0&&(this.alert-=dt)<=0&&PD.heat>=2){this.say('📣 The police have been called.',5);try{NPC.report(Pl.ox,Pl.oy)}catch(e){}}
  const swing=Pl.atk>0;if(swing&&!this.swung&&!(this.fight>NPC.clock))this.disturb(b,'Put that away!');this.swung=swing;
  if(Pl.run&&Math.hypot(Pl.vx,Pl.vy)>100&&(this.runT-=dt)<=0){const g=this.actors.find(a=>a.role==='guard'&&Math.hypot(a.x-Pl.x,a.y-Pl.y)<50);if(g){g.say=['Walk, please.',2.2];this.runT=12}}},
 /* ================= sounds: soft store music, murmur, footsteps, escalator hum and chimes ================= */
 level(){return Cfg.vol&&Sfx.level('mall')&&Mus.init()&&Mus.ac.state==='running'?Sfx.level('mall'):0},
 tone(hz,vol,len,type,at){if(!this.level())return;const a=Mus.ac,o=a.createOscillator(),g=a.createGain(),t=a.currentTime+(at||0);o.type=type||'sine';o.frequency.value=hz;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol*Cfg.vol,t+Math.min(.05,len/3));g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g);g.connect(Sfx.output(a,'mall'));o.start(t);o.stop(t+len+.05)},
 chime(){if(!this.here())return;[784,1047].forEach((f,i)=>this.tone(f,.08,.5,'sine',i*.18))},
 sounds(dt,b){if(!this.level())return;
  if((this.musT-=dt)<=0){this.musT=.48;const tune={galleria:[523,659,784,659,587,698,880,698],harbour:[392,494,587,494,440,523,659,523],green:[440,554,659,554,494,587,740,587]}[MALLS[b.mall-1].id];this.beat=(this.beat|0)+1;this.tone(tune[this.beat%8],.025,.42,'triangle');if(this.beat%4===0)this.tone(tune[this.beat%8]/4,.03,1.5)}
  if(Math.random()<dt*Math.min(6,this.actors.length/3))this.tone(140+Math.random()*220,.012,.09+Math.random()*.1,'sawtooth');
  if(Math.hypot(Pl.vx,Pl.vy)>20&&(this.stepT-=dt)<=0){this.stepT=Pl.run?.22:.34;this.tone(90+Math.random()*30,.05,.06,'square')}
  if(this.ride||Pl.x<54&&Pl.y>130&&Pl.y<200&&MALLS[b.mall-1].floors.length>1)if(Math.random()<dt*9)this.tone(62+Math.random()*6,.04,.18,'sawtooth')},
 /* ================= the little bar at the top ================= */
 bar(html){let e=document.getElementById('mallhud');if(!html){if(e)e.style.display='none';return}
  if(!e){e=document.createElement('div');e.id='mallhud';e.style.cssText='position:fixed;left:14px;top:44px;z-index:5;background:rgba(10,14,20,.9);border:3px solid #55657d;color:#fff;font:bold 12px monospace;padding:5px 12px;max-width:320px;line-height:1.6';document.body.appendChild(e)}
  e.style.display='block';if(e._h!==html){e._h=html;e.innerHTML=html;const x=e.querySelector('[data-stow]');if(x)x.onclick=()=>this.stow();const n=e.querySelector('[data-stop]');if(n)n.onclick=()=>{this.nav=null}}},
 hud(b){const f=MALLS[b.mall-1].floors[this.floor],n=this.carrying(),btn=(k,t)=>' <button class="bsm" '+k+' style="font-size:11px;padding:1px 8px;margin-left:8px">'+t+'</button>';
  let h='🛍 '+b.hn+(MALLS[b.mall-1].floors.length>1?' · '+f.n:'');if(this.nav&&this.nav.b===b)h+='<br><span style="color:#5cff8a">➜ '+this.nav.name+(this.nav.fl!==this.floor?' ('+(this.nav.fl>this.floor?'go up':'go down')+')':'')+'</span>'+btn('data-stop','Stop');
  if(n)h+='<br>Carrying your shopping'+btn('data-stow','Put bags away');if(this.ann)h+='<br><span style="color:#ffd23f">'+this.ann.t+'</span>';this.bar(h)},
 /* ================= finding your way ================= */
 guide(b,fl,x,y,name){this.nav={b,fl,x,y,name};if(Pl.in!==b){Housing.wp=[b.dx,b.dy];toast('📍 Waypoint to '+b.hn+'. The way to '+name+' shows once you are inside.')}else toast('➜ Follow the dots to '+name+'.')},
 guideStore(s){const[x,y]=[this.center(s),s.front?228:112];this.guide(s.mall,s.fl,x,y,s.hn)},
 facilities(b){const m=MALLS[b.mall-1],E=m.W-m.west/2-8,L=[['Toilets',0,E,130],['Information desk',0,m.W/2+43,206],['Security office',0,E,212],['Way out',0,m.W/2,306]];
  if(m.floors.length>1){L.push(['Lift',0,29,58],['Escalators',0,30,198])}
  m.floors.forEach((f,i)=>{if(f.food)L.push(['Food court seating',i,m.W/2,LANEN+6])});return L},
 navPath(){const n=this.nav;let fl=n.fl,x=n.x,y=n.y;if(fl!==this.floor){x=30;y=198}
  const lane=y<170?LANEN:LANES,P=[[Pl.x,Pl.y],[Pl.x,lane],[x,lane],[x,y]];
  /* start by stepping out of the store you are in */
  if(Pl.y<MN||Pl.y>MS){const s=this.of(n.b).find(s=>s.fl===this.floor&&Pl.x>s.x0&&Pl.x<s.x1&&(s.front?Pl.y>MS:Pl.y<MN));if(s){const cx=this.center(s),dl=s.front?LANES:LANEN;P.splice(1,1,[cx,s.front?236:104],[cx,dl],[cx,lane])}}
  return P},
 checkNav(){const n=this.nav;if(n&&Pl.in===n.b&&n.fl===this.floor&&Math.hypot(Pl.x-n.x,Pl.y-n.y)<22){toast('You have arrived: '+n.name+'.');this.nav=null}},
 /* ================= the directory screen ================= */
 q:'',cat:'All',dirB:null,
 directory(b){this.dirB=b||this.here()||this.list[0];if(!this.dirB){toast('No mall found.');return}this.q='';this.cat='All';if(state==='phone')Ph.close();Dlg.d=null;show('malld');this.drawDir()},
 drawDir(){const b=this.dirB,B=$('malldb'),el=(t,c,h,p)=>{const x=document.createElement(t);if(c)x.className=c;if(h!=null)x.innerHTML=h;(p||B).appendChild(x);return x},btn=(t,f,p,pri)=>{const x=el('button','bsm'+(pri?' pri':''),null,p);x.textContent=t;x.onclick=f;return x};
  $('malldT').textContent=b.hn+' · Directory';$('malldM').textContent=MALLS[b.mall-1].tier+' · '+World.sites[b.site].n+' · '+(NPC.open(b)?'Open':'Closed')+' · '+hrsTxt(b)+(this.event(b)?' · '+this.evText(b,this.event(b)):'');
  const tabs=$('malldtabs');tabs.innerHTML='';for(const m of this.list)btn(m.hn,()=>{this.dirB=m;this.drawDir()},tabs,m===b);
  const cats=$('malldcats');cats.innerHTML='';for(const c of['All','Clothing','Electronics','Food & drink','Fun','Facilities','Other','Offers'])btn(c,()=>{this.cat=c;this.drawDir()},cats,c===this.cat);
  this.dirList()},
 dirList(){const b=this.dirB,B=$('malldb'),q=this.q.trim().toLowerCase(),main=['Clothing','Electronics','Food & drink','Fun','Facilities'];B.innerHTML='';
  const row=(name,sub,go,mark)=>{const r=document.createElement('div');r.className='row';r.style.cssText='display:flex;align-items:center;justify-content:space-between;gap:12px;width:min(560px,96%);margin:3px auto;padding:4px 8px;text-align:left;border-left:5px solid transparent';r.innerHTML='<span><b>'+name+'</b><br><small>'+sub+'</small></span>';const x=document.createElement('button');x.className='bsm pri';x.style.cssText='flex:none;white-space:nowrap';x.textContent=Pl.in===b?'Guide me':'Navigate';x.onclick=()=>{go();show('play')};r.appendChild(x);if(mark)r.style.borderLeft='5px solid #ffd23f';B.appendChild(r)};
  const head=t=>{const h=document.createElement('p');h.className='sm';h.style.textAlign='center';h.innerHTML='<b>'+t+'</b>';B.appendChild(h)};let n=0;
  MALLS[b.mall-1].floors.forEach((f,i)=>{const L=this.of(b).filter(s=>s.fl===i).filter(s=>{const t=s.t,d=t.kind==='fun'?null:Deals.offer(s),has=d&&Deals.left(d);
     if(this.cat==='Offers'&&!has)return false;if(this.cat!=='All'&&this.cat!=='Offers'&&(this.cat==='Other'?main.includes(t.cat):t.cat!==this.cat))return false;
     return!q||(s.hn+' '+t.cat+' '+(t.sub||'')+' '+(BIZ[s.biz]&&BIZ[s.biz].s||[]).map(x=>ITEMS[x].n).join(' ')+' '+(t.w||[]).map(x=>CLO[x]?CLO[x].n:'').join(' ')+(t.kind==='elec'?' phone headphones laptop computer tablet smartwatch speaker':'')).toLowerCase().includes(q)});
   if(!L.length)return;head(f.n);for(const s of L){const d=s.t.kind==='fun'?null:Deals.offer(s),has=d&&Deals.left(d);n++;row(s.hn,(s.t.sub||s.t.cat)+' · floor '+i+' · '+(this.open(s)?'open':'closed')+' '+hrsTxt(s)+(has?' · ★ '+Deals.summary(s):''),()=>this.guideStore(s),has)}});
  if(this.cat==='All'||this.cat==='Facilities'){const L=this.facilities(b).filter(f=>!q||f[0].toLowerCase().includes(q));if(L.length){head('Facilities');for(const[name,fl,x,y]of L){n++;row(name,'Floor '+fl,()=>this.guide(b,fl,x,y,name))}}}
  if(!n)head('Nothing matches that.')},
 /* ================= activities ================= */
 overlay(title){let e=document.getElementById('mallfxv');if(!e){e=$('mallfx');e.innerHTML='<div class="panel"><h2 id="mfxT"></h2><canvas id="mallfxv" width="320" height="180" style="width:min(640px,80vw);image-rendering:pixelated;display:block;margin:0 auto;border:3px solid #55657d"></canvas><p class="sm" id="mfxM"></p><div class="foot"><button id="mfxB"></button></div></div>';e=$('mallfxv')}
  $('mfxT').textContent=title;show('mallfx');return e.getContext('2d')},
 stopFx(){const f=this.fx;this.fx=null;if(state==='mallfx')show('play');if(f&&f.end)f.end()},
 run(f){this.fx=f;const t0=performance.now();let last=t0;const step=now=>{if(this.fx!==f)return;if(state!=='mallfx'){this.fx=null;if(f.end)f.end();return}const t=(now-t0)/1000,dt=Math.min(.05,(now-last)/1000);last=now;if(f.draw(t,dt)===false){this.stopFx();return}requestAnimationFrame(step)};requestAnimationFrame(step)},
 price(p){return Math.round(p*Eco.ci())},
 cinema(s){if(!this.open(s)){toast(s.hn+' is closed (open '+hrsTxt(s)+').');return}const c=this.price(10),i=hash(s.mall.mall,Ev.day,2210)*ML_FILMS.length|0;
  panel(s.hn,'Tickets $'+c+'. Which film?',[0,1].map(k=>{const f=ML_FILMS[(i+k*3)%ML_FILMS.length];return[f[0],()=>{if(!Eco.spend(c,'Fun: cinema ticket'))return N('"That is $'+c+', I am afraid."',['OK',()=>null]);this.play(s,f);return 0}]}).concat([['No thanks',()=>null]]))},
 play(s,f){const g=this.overlay(f[0]),hue=(f[0].length*47)%360,btn=$('mfxB');$('mfxM').textContent=f[1];btn.textContent='Skip to the end';btn.onclick=()=>this.stopFx();Dlg.d=null;
  this.run({draw:t=>{g.fillStyle='hsl('+hue+',45%,'+(14+Math.sin(t*.7)*6)+'%)';g.fillRect(0,0,320,135);g.fillStyle='hsl('+(hue+40)%360+',60%,60%)';g.beginPath();g.arc(60+t*30,40+Math.sin(t)*8,14,0,7);g.fill();
    g.fillStyle='#0a0a10';for(let i=0;i<9;i++){const x=(i*53-t*22)%430;g.fillRect(x<0?x+430-55:x-55,80+((i*37)%30),34,60)}
    const hx=(t*46)%380-30;g.fillStyle='#e8b88a';g.fillRect(hx,98,8,8);g.fillStyle='#d8402a';g.fillRect(hx-2,106,12,14);g.fillStyle='#222';g.fillRect(hx-1+Math.sin(t*10)*3,120,4,10);g.fillRect(hx+5-Math.sin(t*10)*3,120,4,10);
    mText(g,t<2?f[0].toUpperCase():t>7?'THE END':'',160,60,'#fff',18);g.fillStyle='#000';g.fillRect(0,135,320,45);for(let i=0;i<10;i++){g.fillStyle='#23242c';g.beginPath();g.arc(20+i*31,168,10,0,7);g.fill();g.fillRect(8+i*31,172,24,8)}return t<9},
   end:()=>{this.S().films++;const h=Env.t+2;Env.t=h%24;PD.en=Math.min(100,PD.en+18);toast('🎬 '+f[0]+' finished. You feel rested.')}})},
 arcadePlay(){const c=this.price(3);if(!Eco.spend(c,'Fun: arcade game'))return;const g=this.overlay('Star Stopper'),btn=$('mfxB'),S=this.S();let x=0,dir=1,round=1,score=0,flash=0,msg='';$('mfxM').textContent='Press E, Space or the button when the light is on the gold zone. Five rounds. Your best: '+S.arcade;btn.textContent='STOP';
  const hit=()=>{if(round>5||flash>0)return;const d=Math.abs(x-160),p=d<7?100:d<20?60:d<40?25:0;score+=p;msg=p===100?'PERFECT!':p?'+'+p:'MISS';flash=.7};btn.onclick=hit;
  this.run({hit,draw:(t,dt)=>{if(flash>0){if((flash-=dt)<=0){round++;msg=''}}else if(round<=5){x+=dir*(110+round*45)*dt;if(x>300){x=300;dir=-1}if(x<20){x=20;dir=1}}
    g.fillStyle='#14102a';g.fillRect(0,0,320,180);for(let i=0;i<40;i++){g.fillStyle='#ffffff55';g.fillRect((i*83)%320,(i*47+t*20)%180,2,2)}g.fillStyle='#333a55';g.fillRect(20,90,280,14);g.fillStyle='#7a5ac0';g.fillRect(120,90,80,14);g.fillStyle='#4ac06a';g.fillRect(140,90,40,14);g.fillStyle='#ffd23f';g.fillRect(153,90,14,14);
    g.fillStyle='#fff';g.fillRect(x-3,82,6,30);mText(g,'ROUND '+Math.min(5,round)+' / 5',160,30,'#5ad0ff',14);mText(g,'SCORE '+score,160,52,'#fff',14);mText(g,msg,160,140,'#ffd23f',18);return round<=5},
   end:()=>{const best=score>S.arcade;if(best)S.arcade=score;PD.en=Math.min(100,PD.en+5);toast('🕹 Score '+score+(best?' – a new best!':'. Best: '+S.arcade))}})},
 photo(){const c=this.price(4);if(!Eco.spend(c,'Fun: photo booth'))return;const g=this.overlay('Photo booth'),btn=$('mfxB'),shot=[];$('mfxM').textContent='Three, two, one… smile!';btn.textContent='Done';btn.onclick=()=>this.stopFx();
  this.run({draw:t=>{g.fillStyle='#14181f';g.fillRect(0,0,320,180);const n=Math.min(3,t/1.1|0);
    for(let i=0;i<3;i++){const x=14+i*100;g.fillStyle='#f4f0e4';g.fillRect(x,30,92,118);g.fillStyle=['#5ad0ff','#ff9ad0','#ffd23f'][i];g.fillRect(x+6,36,80,92);
     if(i<n){const face=Pl.face;g.save();g.beginPath();g.rect(x+6,36,80,92);g.clip();g.translate(x+46+(i-1)*6-Pl.x*5,124-Pl.y*5-(i===1?8:0));g.scale(5,5);Pl.face=['d','l','d'][i];DR.pl(g,null,i);g.restore();Pl.face=face}}
    if(t<3.3)mText(g,String(3-((t%1.1)/.37|0)),14+n*100+46,90,'#14181f',24);return true},
   end:()=>{this.S().photos++;PD.en=Math.min(100,PD.en+3);toast('📸 You keep the photo strip.')}})},
 /* ---- a stall and a stage appear on the ground floor during events ---- */
 stallItem(b){const L=['m_card','m_flowers','m_gum','m_ball','m_comic','m_teddy','m_kite','m_protein'];return L[hash(b.mall,Ev.day,2230)*L.length|0]},
 stall(b){const id=this.stallItem(b),full=Math.round(ITEMS[id].p*(ITEMS[id].type==='food'?Eco.ci():1)),now=Deals.off(full,30);
  panel('Promotional stall','"'+ITEMS[id].n+', today only!"\nUsually $'+full+', now $'+now+'.',[['Buy one for $'+now,()=>{const S=this.S(),k='stall'+b.mall;if(S.day[k]===Ev.day)return N('"One each, sorry!"',['OK',()=>null]);if(PD.money<now)return N('"Bit short, are we?"',['OK',()=>null]);if(!addItem(id,1))return N('"Your pockets are full."',['OK',()=>null]);Eco.spend(now,'Shop: '+ITEMS[id].n);S.day[k]=Ev.day;invChanged();toast('Bought '+ITEMS[id].n+'  −$'+now+' (30% off)');return null}],['No thanks',()=>null]])},
 extras(L,m,fl){const{P,b}=L,e=Mall.event(b);if(m.floors[fl].s.length&&e)P('mbunt',m.west,116,Int.W-m.west*2,8,{ns:1});
  const mg=Int.o.find(o=>o.k==='mboss');if(mg)mg.mgr=1;
  if(e&&fl===0){P('mstall',m.sx[0][0]+90,158,40,14);if(['community','holiday','anniv'].includes(e.k))P('mstage',Int.W-m.west-110,156,40,16,{ns:1})}},
 /* ================= the car park ================= */
 parkTarget(b){if(!NPC.open(b))return 0;const h=Env.t,f=h<9?.2:h<11?.45:h<14?.75:h<19?.65:h<21?.4:.2;return Math.round(b.lot.slots.length*Math.min(.85,f*(this.event(b)?1.2:1)))},
 mine(s){if(Pl.veh&&Math.hypot(Pl.veh.x-s.x,Pl.veh.y-s.y)<22)return true;return Own.list().some(c=>c.loc==='world'&&Math.hypot(c.x-s.x,c.y-s.y)<22)||Traf.l.some(c=>Math.hypot(c.x-s.x,c.y-s.y)<24)},
 car(b,s){const h=hash(s.x|0,s.y|0,2240+(this.carN=(this.carN|0)+1)),o={k:'mallcar',x:s.x,y:s.y,vt:[0,1,1,2,3][h*5|0],col:['#c0392b','#2c6fb5','#e8e4dc','#3a3d44','#4a9a4a','#d8a030','#8a5aa8'][h*97%7|0],path:[],dir:1,slot:s,lot:b,box:{x:s.x-12,y:s.y-9,w:24,h:9,off:1}};
  Dyn.add(o,o.box);s.car=o;this.cars.push(o);return o},
 way(b,s){const L=b.lot,aisle=L.y+28;return[{x:L.drive[0],y:L.drive[1]},{x:L.drive[0],y:aisle},{x:s.x,y:aisle},{x:s.x,y:s.y}]},
 fill(b){const want=this.parkTarget(b);for(const s of b.lot.slots){if(b.lot.slots.filter(s=>s.car).length>=want)break;if(!s.car&&hash(s.i+b.mall*31,Ev.day,2241)<.75&&!this.mine(s)){const c=this.car(b,s);c.box.off=0}}b.lot.ready=1},
 dropCar(c){c.slot.car=null;Dyn.remove(c);this.cars.splice(this.cars.indexOf(c),1)},
 parking(dt){for(const b of this.list){const L=b.lot,d=Math.hypot(b.dx-plx(),b.dy-ply());
   if(d>650){if(L.ready){for(const c of this.cars.filter(c=>c.lot===b))this.dropCar(c);L.ready=0}continue}
   if(!L.ready&&!Pl.in)this.fill(b)}
  for(const c of this.cars.slice()){if(c.path.length){const p=c.path[0],dx=p.x-c.x,dy=p.y-c.y,l=Math.hypot(dx,dy),st=48*dt;
     /* wait for you rather than drive into you */
     if(!Pl.in&&Math.hypot(Pl.x-(c.x+(l?dx/l*18:0)),Pl.y-(c.y+(l?dy/l*18:0)))<16){c.key=c.y;continue}
     if(l<=st){c.x=p.x;c.y=p.y;c.path.shift();if(!c.path.length){if(c.out){this.dropCar(c);continue}c.box.off=0}}else{c.x+=dx/l*st;c.y+=dy/l*st;if(Math.abs(dx)>1)c.dir=dx>0?1:-1}}c.key=c.y}
  if((this.parkT-=dt)>0||Pl.in)return;this.parkT=5+Math.random()*7;
  for(const b of this.list){if(!b.lot.ready)continue;const S=b.lot.slots,used=S.filter(s=>s.car&&!s.car.path.length),want=this.parkTarget(b),free=S.filter(s=>!s.car&&!this.mine(s));
   if(free.length&&S.filter(s=>s.car).length<want){const s=mPick(free),c=this.car(b,s),w=this.way(b,s);c.x=w[0].x;c.y=w[0].y;c.path=w.slice(1)}
   else if(used.length&&(used.length>want||Math.random()<.35)){const c=mPick(used).car;c.out=1;c.box.off=1;c.path=this.way(b,c.slot).reverse().slice(1)}}},
 /* ================= every frame ================= */
 update(dt){if(!this.list.length)return;this.restock();this.parking(dt);const b=this.here();
  if(!b){if(this.actors.length)this.actors=[];this.bar(null);return}
  if(this.ride){const r=this.ride;r.t+=dt;const k=Math.min(1,r.t/1.1);Pl.x=r.x;Pl.y=r.up?188-k*48:140+k*48;Pl.vx=Pl.vy=0;Pl.face=r.up?'u':'d';if(k>=1){this.ride=null;this.goFloor(r.to,30,200)}}
  if(this.ann&&(this.ann.s-=dt)<=0)this.ann=null;
  this.tickActors(dt,b);this.security(dt,b);if(Pl.in!==b)return;this.checkNav();this.sounds(dt,b);
  const e=this.event(b);if((this.annT-=dt)<=0){this.annT=45+Math.random()*30;const s=mPick(this.of(b).filter(s=>s.t.kind!=='fun'&&s.fl!==undefined)),d=s&&Deals.offer(s);
   this.say('📣 '+(d&&Deals.left(d)?s.hn+': '+Deals.label(d)+' today.':e?this.evText(b,e)+'.':mPick(['Please keep your belongings with you.','The information desk is on the ground floor.','Thank you for shopping with us.'])),6)}
  /* closing time */
  const h=Env.t,end=b.hrs[1]%24||24;
  if(!NPC.open(b)&&!this.staffed(b)){if(!this.closing){this.closing=6;this.say('📣 '+b.hn+' is now closed. Please make your way out.',6)}else if((this.closing-=dt)<=0){Int.exit();toast('The mall has closed for the night.');return}}
  else{this.closing=0;if(end-h>0&&end-h<.5&&this.warned!==Ev.day+':'+b.mall){this.warned=Ev.day+':'+b.mall;this.say('📣 '+b.hn+' closes in thirty minutes.',7)}}
  this.hud(b)},
 afterLoad(){this.actors=[];this.nav=null;this.fx=null;this.visitBuys=0}});
/* ================= mall-wide sales: at most one offer per store, whichever is the better for you ================= */
{const o=Deals.offer;Deals.offer=function(t){const own=o.apply(this,arguments);if(!t||t.k!=='mstore'||t.t.kind==='fun')return own;const e=Mall.event(t.mall);
 if(!e||!e.pct||!(e.all||e.store&&e.store.key===t.key))return own;if(own&&own.kind==='pct'&&own.all&&own.p>=e.pct)return own;
 const day=Math.floor(absT()/24);return this.live(t,{kind:'pct',all:1,p:e.pct,title:e.n.split(':')[0],start:day*24,end:day*24+24,sid:t.sid})}}
/* ================= drawing the people ================= */
const mallActor=(g,a,t)=>{const d=a.d,x=Math.round(a.x),y=Math.round(a.y),rain=Env.rain;d.x=a.x;d.y=a.y;Env.rain=0;try{mallPerson(g,a,t,d,x,y)}finally{Env.rain=rain}};
const mallPerson=(g,a,t,d,x,y)=>{if(d.mode==='down'){DR.npc(g,d,t);return}
 if(a.role==='child'){g.save();g.translate(x,y);g.scale(.7,.7);g.translate(-x,-y);DR.npc(g,d,t);g.restore();return}
 if(a.seat&&!a.path.length){fSeated(g,x,y,()=>DR.npc(g,d,t));if(Math.sin(t*2.4+d.id)>.55)fEmoji(g,'🍴',x+5,y-7,6)}else DR.npc(g,d,t);
 if(a.bag){for(let i=0;i<Math.min(2,a.bag);i++){const bx=i?x-9:x+5;Q(g,['#e05a8a','#4ac0a0','#ffd23f'][(d.id+i)%3],bx,y-8,5,6);Q(g,'#333',bx+1,y-10,3,2)}}
 if(a.role==='guard'){Q(g,'#1a2440',x-4,y-19,8,3);Q(g,'#ffd23f',x-1,y-18,2,1);Q(g,'#ffd23f',x-2,y-9,2,2)}
 else if(a.role==='cleaner'){const s=a.mop&&!a.path.length?Math.round(Math.sin(t*7)*4):0;Q(g,'#8a6a3a',x+6+s/2,y-14,1,14);Q(g,'#dfe8f0',x+3+s,y-1,7,2);if(a.mop&&!a.path.length){Q(g,'#e8c84a',x-13,y-9,5,9);mText(g,'!',x-10,y-2,'#222',6)}}
 else if(a.role==='maint'){Q(g,'#e0a020',x-4,y-20,8,3);Q(g,'#c0392b',x+6,y-6,8,5);if(a.fix&&Math.sin(t*12)>0)Q(g,'#fff',x+2,y-22,2,2)}
 else if(a.role==='staff'){Q(g,'#fff',x+5,y-10,3,4);if(a.sip)Q(g,'#fff',x+6,y-13,1,2)}
 if(a.say)fBubble(g,x,y-24,a.say[0])};
IO.mact=(g,o,t)=>mallActor(g,o.a,t);
{const extra=()=>Mall.here()?Mall.actors.map(a=>({k:'mact',x:a.x-6,y:a.y-14,w:12,h:14,ns:1,a})):[];
 const od=Int.draw;Int.draw=function(t){const n=this.o.length;this.o.push(...extra());try{return od.apply(this,arguments)}finally{this.o.length=n}};
 const os=Int.scan;Int.scan=function(){const n=this.o.length;this.o.push(...extra().filter(o=>!o.a.path.length&&o.a.d.mode!=='down'&&o.a.role!=='clerk'&&o.a.role!=='info'));try{return os.apply(this,arguments)}finally{this.o.length=n}}}
IA.mact=o=>({n:o.a.role==='child'?'Child':o.a.d.name+' · '+(ML_ROLE[o.a.role]||'Visitor'),a:[E_('Talk',()=>Mall.talk(o.a))]});
/* fists, weapons and stun gear reach mall adults exactly as they reach anyone indoors. Children are never on the list */
{const oi=Cmb.indoorTargets;Cmb.indoorTargets=function(){const r=oi.apply(this,arguments);if(Mall.here())for(const a of Mall.actors){if(a.role==='child'||a.d.mode==='down'||a.d.hp<=0)continue;r.push(new Proxy(a.d,{get(t,k){return k==='x'?a.x:k==='y'?a.y:k==='on'?true:k==='__r'?t:t[k]}}))}return r};
 const oa=Cmb.attack;Cmb.attack=function(){const b=Mall.here(),before=b?Mall.actors.map(a=>[a,a.d.hp]):null,r=oa.apply(this,arguments);if(before){const v=before.filter(([a,h])=>a.d.hp<h).map(p=>p[0]);if(v.length)Mall.assault(b,v)}return r}}
/* nobody behind the counter means nobody to serve you */
{const no=n=>({n,a:[E_('Nobody is serving',()=>toast('Nobody is serving right now.'))]});for(const k of['mcnt','minfo']){const o0=IA[k];IA[k]=o=>Mall.clerkGone(k==='mcnt'?o.st:null)?no(k==='mcnt'?o.st.hn:'Information desk'):o0(o)}}
/* your own shopping bags, and the dotted line to where you asked to go */
{const op=DR.pl;DR.pl=function(g,o,t){op.apply(this,arguments);const b=Mall.here(),n=b&&!Pl.veh&&state==='play'?Mall.carrying():0;const x=Math.round(Pl.x),y=Math.round(Pl.y);for(let i=0;i<n;i++){const bx=i===0?x+5:i===1?x-10:x+10;Q(g,['#e05a8a','#4ac0a0','#ffd23f'][i],bx,y-8,5,6);Q(g,'#333',bx+1,y-10,3,2)}}}
IO.mpath=(g,o,t)=>{const P=Mall.navPath();let carry=(t*22)%9;for(let i=1;i<P.length;i++){const[ax,ay]=P[i-1],[bx,by]=P[i],l=Math.hypot(bx-ax,by-ay);if(!l)continue;for(let d=carry;d<l;d+=9)Q(g,'#5cff8a',ax+(bx-ax)*d/l-1,ay+(by-ay)*d/l-1,2,2);carry=(carry-l%9+9)%9}const e=P[P.length-1];Q(g,'#5cff8a',e[0]-4,e[1]-14+Math.sin(t*6)*2,8,3);Q(g,'#5cff8a',e[0]-2,e[1]-11+Math.sin(t*6)*2,4,3)};
{const od=Int.draw;Int.draw=function(t){const n=this.o.length;if(Mall.nav&&Mall.nav.b===Pl.in)this.o.push({k:'mpath',x:0,y:400,w:0,h:0,ns:0});try{return od.apply(this,arguments)}finally{this.o.length=n}}}
Object.assign(IO,{
 mbunt:(g,o,t)=>{for(let x=0;x<o.w;x+=12){Q(g,'#555',o.x+x,o.y,12,1);g.fillStyle=['#ff5a5a','#ffd23f','#5cff8a','#5ad0ff'][(x/12)%4|0];g.beginPath();g.moveTo(o.x+x+2,o.y+1);g.lineTo(o.x+x+10,o.y+1);g.lineTo(o.x+x+6,o.y+8);g.fill()}},
 mstall:(g,o,t)=>{BX(g,o,'#c83a2a','#7a1a14');for(let i=0;i<o.w;i+=8)Q(g,(i/8)&1?'#fff':'#c83a2a',o.x+i,o.y-14,8,5);Q(g,'#555',o.x+1,o.y-9,1,9);Q(g,'#555',o.x+o.w-2,o.y-9,1,9);fEmoji(g,ITEMS[Mall.stallItem(Int.b)].i,o.x+o.w/2,o.y+6,8);mText(g,'SALE',o.x+o.w/2,o.y-17,'#ffd23f',6)},
 mstage:(g,o,t)=>{Q(g,'#5a3a6a',o.x,o.y+6,o.w,10);Q(g,'#7a5a8a',o.x,o.y+4,o.w,3);for(let i=0;i<3;i++)fEmoji(g,'♪',o.x+6+i*14,o.y-14-((t*9+i*7)%10),7)}});
Object.assign(IA,{
 minfo:()=>({n:'Information desk',a:[E_('Ask for help',()=>Mall.info(Int.b))]}),
 marcade:()=>({n:'Arcade machine',a:[E_('Play Star Stopper ($'+Mall.price(3)+')',()=>Mall.arcadePlay())]}),
 mphoto:()=>({n:'Photo booth',a:[E_('Take photos ($'+Mall.price(4)+')',()=>Mall.photo())]}),
 mplayset:()=>({n:'Play area',a:[E_('Look',()=>toast('The little ones are having a wonderful time. Grown-ups wait on the sofa.'))]}),
 mstall:()=>({n:'Promotional stall',a:[E_('See today’s deal',()=>Mall.stall(Int.b))]}),
 mstage:()=>({n:'Performance',a:[E_('Watch',()=>{const S=Mall.S();if(S.day.stage===Ev.day){toast('You enjoy another song.');return}S.day.stage=Ev.day;PD.en=Math.min(100,PD.en+10);toast('🎵 You stop and watch. That was lovely.')})]})});
addEventListener('keydown',e=>{if(!World.tiles)return;if(state==='mallfx'){e.preventDefault();e.stopImmediatePropagation();if(e.code==='Escape')Mall.stopFx();else if((e.code==='KeyE'||e.code==='Space')&&!e.repeat&&Mall.fx&&Mall.fx.hit)Mall.fx.hit()}
 else if(state==='malld'&&e.code==='Escape'){e.preventDefault();e.stopImmediatePropagation();show('play')}},true);
/* ================= screens ================= */
{const add=(id,html)=>{if(!document.getElementById(id)){const d=document.createElement('div');d.className='scr';d.id=id;d.innerHTML=html;$('pause').parentNode.appendChild(d)}SCR.push(id)};
 add('mallfx','');
 add('malld','<div class="panel wide"><h2 id="malldT">Directory</h2><p class="sm" id="malldM"></p><div id="malldtabs" class="tabs"></div><input id="mallq" type="text" placeholder="Search for a store or product…" autocomplete="off" style="width:min(420px,80%);font:bold 13px monospace;padding:6px;margin:6px 0"><div id="malldcats" class="tabs"></div><div id="malldb" style="max-height:46vh;overflow:auto"></div><div class="foot"><button id="malldC">Close</button></div></div>');
 $('malldC').onclick=()=>show('play');$('mallq').oninput=e=>{Mall.q=e.target.value;Mall.dirList()};
 const od=Mall.drawDir;Mall.drawDir=function(){$('mallq').value=this.q;return od.apply(this,arguments)}}
/* ================= phone, map ================= */
{const od=Ph.draw;Ph.draw=function(){const r=od.apply(this,arguments);if(state!=='phone')return r;const body=document.querySelector('#phone > div > div:nth-child(2)');if(!body||!Mall.list.length)return r;
  const css='font:bold 12px monospace;cursor:pointer;color:#fff;background:rgba(255,255,255,.1);border:2px solid rgba(255,255,255,.18);border-radius:10px;padding:6px 8px;margin:2px 0;',btn=(t,f,x,p)=>{const b=document.createElement('button');b.style.cssText=css+(x||'');b.textContent=t;b.onclick=ev=>{ev.stopPropagation();f();if(state==='phone')this.draw()};(p||body).appendChild(b);return b},line=(t,x,p)=>{const d=document.createElement('div');d.style.cssText=x||'font-size:10px;opacity:.75';d.textContent=t;(p||body).appendChild(d);return d};
  if(this.app==='home'){const grid=body.lastChild,b=btn('',()=>{this.app='malls'},'display:flex;flex-direction:column;align-items:center;gap:2px;padding:8px 2px;margin:0',grid);line('🛍','font-size:20px',b);line('Malls','font-size:10px',b)}
  else if(this.app==='malls'){line('Shopping malls','font-weight:bold;font-size:14px;margin:2px 0 8px');
   for(const m of Mall.list){const c=document.createElement('div');c.style.cssText='padding:6px;margin:4px 0;background:rgba(255,255,255,.07);border-radius:8px';body.appendChild(c);const e=Mall.event(m);
    line(m.hn,'font-size:12px;font-weight:bold',c);line(MALLS[m.mall-1].tier+' · '+World.sites[m.site].n+' · '+(NPC.open(m)?'Open':'Closed')+' · '+hrsTxt(m),null,c);if(e)line('📣 '+Mall.evText(m,e),'font-size:10px;color:#ffd23f',c);
    for(const s of Mall.of(m).filter(s=>s.t.kind!=='fun').map(s=>[s,Deals.offer(s)]).filter(([s,d])=>d&&Deals.left(d)&&!(e&&e.all)).slice(0,3))line('★ '+s[0].hn+': '+Deals.label(s[1]),'font-size:10px',c);
    btn('Directions',()=>{Mall.nav=null;Housing.wp=[m.dx,m.dy];toast('📍 Waypoint to '+m.hn+'.')},'',c);btn('Store directory',()=>Mall.directory(m),'margin-left:4px',c)}
   const S=Mall.S();if(S.receipts.length){line('RECENT PURCHASES','font-size:10px;opacity:.6;margin-top:8px');for(const x of S.receipts.slice(0,5))line('Day '+(x.d+1)+' · '+x.s+': '+x.w)}
   btn('‹ Back',()=>{this.app='home'},'width:100%')}
  return r}}
UIP.LEG.push(['mall','Shopping malls','#00e0c0']);
{const om=UIP.mapOpen;UIP.mapOpen=function(){om.apply(this,arguments);for(const b of Mall.list)UIP.M.st.push({k:'mall',b,x:(b.x+b.w/2),y:b.y+b.h/2,n:b.hn+(NPC.open(b)?' (open)':' (closed)')+' · car park · click to mark'})}}
{const c=$('bm');let at=null;c.addEventListener('mousedown',e=>{at=[e.clientX,e.clientY]});c.addEventListener('mouseup',e=>{const h=UIP.M.mx!==undefined&&at&&Math.hypot(e.clientX-at[0],e.clientY-at[1])<4;at=null;if(!h)return;
  const s=640/W*UIP.M.z,m=UIP.M.st.find(m=>m.k==='mall'&&!UIP.M.hid.mall&&Math.hypot(320+(m.x-UIP.M.cx)*s-UIP.M.mx,320+(m.y-UIP.M.cy)*s-UIP.M.my)<10);if(!m)return;Housing.wp=[m.b.dx,m.b.dy];toast('📍 Waypoint to '+m.b.hn+'.')})}
{const ob=bigMap;bigMap=function(t){ob.apply(this,arguments);const M=UIP.M;if(M.hid.mall)return;const s=640/W*M.z;bm.font='bold '+Math.round(9+M.z)+'px sans-serif';bm.textAlign='center';for(const b of Mall.list){const x=320+(b.x+b.w/2-M.cx)*s,y=320+(b.y+b.h/2-M.cy)*s-8;if(x<0||y<0||x>640||y>640)continue;const w=bm.measureText(b.hn).width+8;bm.fillStyle='#000c';bm.fillRect(x-w/2,y-11,w,14);bm.fillStyle='#00e0c0';bm.fillText(b.hn,x,y)}}}
/* ---- parked cars ---- */
DR.mallcar=(g,o,t)=>{const ty=VT[o.vt]||VT[1];Veh.spr(g,Math.round(o.x),Math.round(o.y),o.path.length?o.dir:1,0,ty,o.col,false,t)};
AC.mallcar=o=>({n:(o.lot&&o.lot.air?'A traveller’s ':'A shopper’s ')+(VT[o.vt]||VT[1]).n,a:[E_('Look',()=>toast('Somebody’s car. They will be back for it.'))]});
/* ================= jobs: positions at the malls, run by the career system ================= */
{const rk2=(a,b,c,d,e)=>[a,b,c,d,e],Q3=(q,a,b,c)=>[q,a,b,c];
 AJ('mallasst','retail','🛍️','Mall Shop Assistant','Mall store',8,7,[9,20],rk2('Shop Assistant','Senior Assistant','Key Holder','Floor Supervisor','Store Lead'),'Help shoppers on the floor of a mall store.',[Qd('c','Help a shopper','shelf',[Q3('Do you have this in a medium?','Check the stock room for them','Say it is what is on the rail','Carry on folding'),Q3('Which would you pick?','Ask what they need it for','The dearest one','No idea')]),W_('Restock the displays','shelf'),T_('Ring up a busy queue','cnt')]);
 AJ('mallcs','retail','💁','Mall Customer Service','Mall information desk',9,7,[8,20],rk2('Customer Service Assistant','Senior Assistant','Service Adviser','Team Leader','Guest Services Manager'),'Answer questions, handle lost property and calm complaints.',[Qd('c','Answer a visitor','cnt',[Q3('Where are the toilets?','Give clear directions, east side','Somewhere upstairs','I only work here'),Q3('I have lost my bag!','Take details and radio security','Tell them to look harder','Shrug')]),T_('Make an announcement','desk'),W_('Sort lost property','cab')]);
 AJ('mallclean','build','🧹','Mall Cleaner','Shopping mall',7,6,[6,23],rk2('Cleaner','Senior Cleaner','Hygiene Lead','Shift Supervisor','Facilities Supervisor'),'Keep the walkways, tables and toilets spotless.',[W_('Mop a spill','table',3),W_('Empty the bins','cab'),F_('Restock the washroom','cab','table','Paper towels')]);
 AJ('mallmaint','build','🔧','Mall Maintenance Worker','Shopping mall',11,9,[7,21],rk2('Maintenance Worker','Technician','Senior Technician','Maintenance Lead','Facilities Manager'),'Fix what breaks: lights, shutters, escalators.',[T_('Repair a shutter','cab',3),T_('Check the escalator','desk',3),F_('Change a light fitting','cab','table','A new bulb')]);
 AJ('mallsec','pub','🛡️','Mall Security Guard','Mall security office',11,9,[7,24],rk2('Security Guard','Senior Guard','Team Leader','Shift Commander','Head of Security'),'Patrol the floors, watch the cameras and keep shopping peaceful.',[W_('Check the camera feeds','desk',3),W_('Patrol a walkway','table'),Qd('q','Deal with an incident','table',[Q3('Two shoppers argue over the last item. You','Calm them down and hear both out','Take it for yourself','Shout at both'),Q3('A child has lost their parent. You','Stay with them and make an announcement','Send them to look alone','Ignore it')])]);
 AJ('mallmgr','off','🏬','Mall Manager','Mall management office',24,15,[9,18],rk2('Assistant Mall Manager','Deputy Manager','Mall Manager','Senior Mall Manager','Retail Director'),'Run the whole centre: tenants, staff, events and security.',[Qd('q','Settle a tenant complaint','desk',[Q3('A store says the promotion next door blocks their window. You','Meet both and agree a layout','Side with the bigger tenant','File it and forget it')]),T_('Plan a mall event','desk'),T_('Approve the staff rota','desk')],{req:{rep:15,clean:1,any:{mallsec:3,mallcs:3,storemgr:2}}});}
for(const id of['mallasst','mallcs','mallclean','mallmaint','mallsec','mallmgr'])JT[id]=JT.officeasst;
/* ================= achievements ================= */
{if(!ACH_CATS.some(c=>c[0]==='mall'))ACH_CATS.splice(ACH_CATS.length-1,0,['mall','🛍','Shopping']);
 const add=()=>{const S=()=>Mall.S(),n=o=>Object.keys(o).length,A=(id,tier,name,d,prog,rw)=>{if(!Ach.list.some(a=>a.id===id))Ach.list.push({id,cat:'mall',tier,n:name,d,prog,rw,secret:false})};
  A('ml_first',0,'Mall Visitor','Visit your first shopping mall',()=>[Math.min(1,n(S().seen)),1],{cash:25});
  A('ml_food',1,'Food Court Regular','Buy food in a mall five times',()=>[S().food,5],{cash:100});
  A('ml_spend',2,'Big Spender','Buy from five different mall stores',()=>[n(S().bought),5],{cash:250});
  A('ml_day',2,'Shopping Day','Visit three different malls',()=>[n(S().seen),3],{cash:200});
  A('ml_all',3,'Mall Explorer','Visit every shopping mall in the city',()=>[n(S().seen),Math.max(1,Mall.list.length)],{cash:400,title:'Mall Explorer'})};
 const ob=Ach.build;Ach.build=function(){const r=ob.apply(this,arguments);add();return r};if(Ach.list)add()}
/* ================= wiring ================= */
Sfx.groups['Rain & world'].mall='Shopping malls (music & crowd)';if(!Number.isFinite(Cfg.effectVol.mall))Cfg.effectVol.mall=1;
{const op=Sfx.preview;Sfx.preview=function(k){if(k!=='mall')return op.apply(this,arguments);if(!Cfg.vol||!this.level(k)){toast('Turn up the volume to test.');return}Mus.init();Mus.ac.resume();setTimeout(()=>[523,659,784].forEach((f,i)=>Mall.tone(f,.08,.4,'triangle',i*.15)),60)}}
{const ou=Legal.update;Legal.update=function(dt){try{Mall.update(dt)}catch(e){console.warn('mall',e)}return ou.apply(this,arguments)}}
{const oa=Save.apply;Save.apply=function(){const r=oa.apply(this,arguments);try{Mall.afterLoad()}catch(e){console.warn('mall load',e)}return r}}
{const og=genWorld;genWorld=function(){Mall.actors=[];Mall.cars=[];Mall.nav=null;Mall.fx=null;Mall.ann=null;Mall.eject=0;Mall.warnT=0;Mall.bar(null);return og.apply(this,arguments)}}
