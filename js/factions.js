'use strict';
/* ===== FACTIONS & REPUTATION: data, territory, per-faction reputation, relationships, membership, NPC hooks, economy, events ===== */
const FLV=['Hostile','Unfriendly','Neutral','Friendly','Allied'];
const FD=[
{id:'kings',n:'Ashfall Kings',sym:'👑',col:'#d6402f',kind:'Street gang',grp:'crime',rt:[4,1],kinds:['Warehouse','Factory'],own:['hardware','petrol'],nt:4,pers:'aggressive',
 ln:['Dre "Crown" Maddox','Tavian "Rook" Bell','Marcus "Ace" Holloway'],hrs:[14,28],deco:'graffiti',pay:[0,20,50,100],join:{rep:25,ms:2},
 bk:'Born in the shuttered Ashfall foundry, the Kings turned a handful of laid-off workers into the loudest crew in the industrial blocks. They run the corners, tax the stalls and settle every dispute with fists.',
 goal:'Hold every corner of the industrial blocks and break the Velvet Syndicate.',act:'Corner patrols, protection "tolls", street races',
 ranks:['Corner Kid','Enforcer','Lieutenant','Crown Captain'],ll:['Wrong turf, wrong face. Walk. Now.','You want something? Talk fast.','You are good people. The Crown remembers its friends.'],tr:'scrap metal and parts'},
{id:'velvet',n:'Velvet Syndicate',sym:'🎭',col:'#a05ad8',kind:'Criminal organisation',grp:'crime',rt:[0],kinds:['restaurant','Office'],own:['restaurant','clothing'],nt:3,pers:'suspicious',
 ln:['Vivienne "The Duchess" Rossi','Lucien "Silk" Marchetti','Giulia "Black Pearl" Conti'],hrs:[19,28],deco:'neon',pay:[0,30,70,140],join:{rep:40,ms:3},
 bk:'An old-money crime family that moved from smuggling to nightclubs, casinos and quiet favours. Nothing is ever written down at the Velvet Syndicate, and nothing is ever forgotten.',
 goal:'Own the downtown nightlife and keep the police permanently confused.',act:'Smuggling, racketeering, private parties',
 ranks:['Associate','Soldier','Capo','Underboss'],ll:['We do not discuss business with strangers. Goodbye.','Everyone has a price. Have you thought about yours?','You have been useful, my dear. The family looks after its own.'],tr:'wine and luxury goods'},
{id:'watch',n:'Pinecrest Neighbourhood Watch',sym:'🏘',col:'#4caf6a',kind:'Local neighbourhood group',grp:'civic',rt:[1],kinds:['Church','House'],own:[],nt:3,pers:'helpful',
 ln:['Margaret Okafor','Walter Brennan','Doreen Castillo'],hrs:[7,20],deco:'sign',pay:[0,10,25,50],join:{rep:20,ms:2},
 bk:'A few worried neighbours with torches and a group chat grew into the best-organised block association in the suburbs. They know every house, every dog and every stranger.',
 goal:'Keep the suburbs safe, quiet and free of gangs.',act:'Block patrols, noticeboards, safety meetings',
 ranks:['Volunteer','Block Captain','Patrol Lead','Chairperson'],ll:['I have nothing to say to someone who troubles my neighbours.','Welcome to the neighbourhood. Behave yourself.','Bless you. Our streets are safer with you around.'],tr:'safety gear'},
{id:'halcyon',n:'Halcyon Trading Co.',sym:'💼',col:'#e0b341',kind:'Business organisation',grp:'biz',rt:[0,5],kinds:['Office','clothing','grocery'],own:['grocery','clothing','medical'],nt:4,pers:'greedy',
 ln:['Theodore Halloran','Priscilla Vance','Gordon Ashworth'],hrs:[9,18],deco:'stand',pay:[0,25,60,120],join:{rep:30,ms:2},
 bk:'Halcyon started as one grocery stall and now sells almost everything in town. Its shareholders believe every problem has a profitable solution, preferably theirs.',
 goal:'Buy up every shop worth owning and keep the streets calm enough for customers.',act:'Wholesale deals, shop openings, partnerships',
 ranks:['Associate','Account Manager','Director','Partner'],ll:['Our accountants have flagged you as a liability. Good day.','Time is money. What is the proposal?','A valued partner! Let us talk numbers.'],tr:'retail stock'},
{id:'ironclad',n:'Ironclad Security',sym:'🛡',col:'#5b86b5',kind:'Private security company',grp:'law',rt:[4,0],kinds:['Bank','Factory','Office'],own:[],nt:4,pers:'brave',
 ln:['Colonel Hana Brandt','Captain Mateo Ruiz','Sergeant Ingrid Voss'],hrs:[6,22],deco:'post',pay:[0,25,55,110],join:{rep:30,ms:2},
 bk:'Hired by banks and factories when the police stopped answering fast enough, Ironclad grew into a private army in grey jackets. They guard what clients pay them to guard, and nothing else.',
 goal:'Win every contract in the industrial zone and outshine the police.',act:'Gate guarding, patrol contracts, alarm response',
 ranks:['Trainee','Guard','Sergeant','Captain'],ll:['Stay out of our contracts or we will remove you.','State your business. Make it quick.','You are on the roster in spirit. Welcome, friend.'],tr:'security equipment'},
{id:'police',n:'Metro Police Department',sym:'⭐',col:'#3f7fd8',kind:'Police department',grp:'law',rt:[0,1,5],kinds:['Office','Bank'],own:[],nt:6,pers:'brave',
 ln:['Chief Lucas Reyes','Commissioner Dana Whitlock','Chief Amara Osei'],hrs:[0,24],deco:'barrier',pay:[0,30,70,130],join:{rep:40,ms:3},
 bk:'Underfunded, overworked and still on the beat, the Metro Police hold the city together with paperwork and patience. Their record is mixed, but they answer the phone.',
 goal:'Cut crime in the city centre and keep the peace in the suburbs.',act:'Patrols, investigations, informant networks',
 ranks:['Informant','Auxiliary','Officer','Detective'],ll:['You are wanted for questioning. I would not make this harder.','Citizens like you keep this city running. Behave.','Detective-grade help. The department owes you.'],tr:''},
{id:'hearth',n:'Hearth & Hand Collective',sym:'🌻',col:'#f08a3c',kind:'Community organisation',grp:'civic',rt:[3,5,1],kinds:['Church','Barn','Farmhouse'],own:['medical','grocery'],nt:4,pers:'friendly',
 ln:['Sister Joan Mbeki','Brother Tomas Reyes','Abuela Rosa Delgado'],hrs:[8,19],deco:'bunting',pay:[0,10,30,60],join:{rep:15,ms:2},
 bk:'Started with a soup pot in a church hall, Hearth & Hand now runs food banks, clinics and harvest fairs across the farmland. They ask for nothing and remember everything.',
 goal:'Feed and heal everyone, whoever they are.',act:'Food drives, free clinics, harvest fairs',
 ranks:['Helper','Volunteer','Coordinator','Elder'],ll:['We turn nobody away, but you have given us reasons to stop.','Kindness costs nothing. Come in, friend.','You have the biggest heart in town. We are lucky to know you.'],tr:'food and medicine'},
{id:'riders',n:'Rust Riders MC',sym:'🏍',col:'#c47a2a',kind:'Vehicle club',grp:'club',rt:[2,3,5],kinds:['repair','Barn','Warehouse'],own:['repair','petrol'],nt:5,pers:'aggressive',
 ln:['Jax "Ratchet" Doyle','Sloane "Spark" Mercer','Dutch Kowalski'],hrs:[16,28],deco:'tyres',pay:[0,15,40,80],join:{rep:25,ms:2},
 bk:'A rolling brotherhood of mechanics and drifters who live on the outskirts and ride the highways at night. They have a code, a clubhouse and an allergy to uniforms.',
 goal:'Keep the roads free, the engines loud and the cops off their backs.',act:'Night rides, parts swaps, drag races',
 ranks:['Prospect','Patch','Road Captain','Sergeant-at-Arms'],ll:['Keep walking, or we will help you keep walking.','You ride? No? Then talk quickly.','You are family now. Wherever you ride, there is a place at our fire.'],tr:'bike parts and fuel'},
{id:'undertow',n:'Undertow Exchange',sym:'🗝',col:'#2aa6a0',kind:'Underground trading group',grp:'crime',rt:[4,0],kinds:['Warehouse','Barn'],own:['weapons','hardware'],nt:3,pers:'suspicious',
 ln:['Mr. Okonkwo "The Broker"','Selene "Ledger" Park','Anton "Quiet" Vasko'],hrs:[18,28],deco:'crates',pay:[0,30,65,130],join:{rep:35,ms:3},
 bk:'A black-market clearing house that began in warehouse basements, where anyone with goods and no questions could trade. The Exchange takes a cut, stays neutral and never writes anything down.',
 goal:'Make every deal in the city pass through their ledger.',act:'Off-book trades, brokered truces, fenced goods',
 ranks:['Runner','Dealer','Broker','Ledger Keeper'],ll:['The Exchange does not deal with people who cost us money.','Buying or selling? Everything has a price here.','A friend of the Exchange. The best kind of customer.'],tr:'off-book goods'}];
const REL=[['kings','velvet',-55],['kings','undertow',10],['kings','riders',35],['kings','police',-75],['kings','ironclad',-60],['kings','watch',-50],['kings','halcyon',-20],
 ['velvet','undertow',45],['velvet','halcyon',30],['velvet','police',-65],['velvet','ironclad',-35],['velvet','watch',-30],['velvet','riders',-20],
 ['watch','police',55],['watch','ironclad',20],['watch','hearth',50],['watch','halcyon',15],['watch','riders',-25],['watch','undertow',-35],
 ['halcyon','ironclad',60],['halcyon','police',25],['halcyon','hearth',10],['halcyon','riders',-10],['halcyon','undertow',-10],
 ['ironclad','police',35],['ironclad','riders',-30],['ironclad','undertow',-40],['ironclad','hearth',5],
 ['police','hearth',30],['police','riders',-40],['police','undertow',-60],['hearth','riders',10],['hearth','undertow',-10],['riders','undertow',25]];
/* greeting tone sets by group: [hostile, unfriendly, neutral, friendly, allied] */
const GT={crime:['Wrong place to be. Walk away.','Who sent you? Make it quick.','','You are alright. Stay out of trouble.','Respect, {r}. The {n} look after their own.'],
 law:['Hands where I can see them.','I have my eye on you. Move along.','','Good to see you. Keep the peace.','Welcome back, {r}. The {n} appreciate you.'],
 civic:['You are not welcome here.','We have heard things about you.','','Hello, neighbour! Nice to see you.','Welcome, {r}! The {n} are glad you are here.'],
 biz:['We do not serve your kind here.','Hmm. Do you have an appointment?','','Welcome! Always a pleasure.','Our valued {r}! The {n} are at your service.'],club:['Eyes off the bikes, stranger.','You lost? The road is that way.','','You ride right. Welcome.','Brother, {r}! The {n} ride with you.']};
const Fac={on:false,F:{},S:null,inf:[],q:[],dirty:true,tm:0,
 def(id){return this.F[id]&&this.F[id].d},
 sd(){return this.S},
 rep(id){return this.S?this.S.rep[id]||0:0},
 lv(r){return r<=-60?0:r<=-20?1:r<20?2:r<60?3:4},
 lvN(id){return FLV[this.lv(this.rep(id))]},
 /* effective standing NPCs use: own score + membership bonus + the company you keep */
 eff(id){const S=this.S;if(!S)return 0;let r=S.rep[id]||0;for(const m in S.mem){if(m===id)r+=12;else r+=this.rel(m,id)*.18}return Math.max(-100,Math.min(100,r))},
 key(a,b){return a<b?a+'|'+b:b+'|'+a},
 rel(a,b){if(a===b)return 100;const v=this.S&&this.S.rel[this.key(a,b)];return v==null?0:v},
 relLabel(v){return v>=40?'Allies':v>=15?'Friendly':v>-15?'Neutral':v>-40?'Strained':'Rivals'},
 relAdd(a,b,dl){if(!this.S||a===b)return;const k=this.key(a,b);this.S.rel[k]=Math.max(-100,Math.min(100,(this.S.rel[k]||0)+dl))},
 say(m){this.q.push(m)},
 flush(){if(this.q.length){toast(this.q.slice(0,3).join('  ·  '));this.q.length=0}},
 note(id,t,v){const S=this.S;S.log.unshift({d:Ev.day,f:id,t,v:v||0});if(S.log.length>70)S.log.pop()},
 /* ---------- reputation ---------- */
 add(id,dl,why,quiet){const S=this.S,f=this.F[id];if(!S||!f||!dl)return;const o=S.rep[id]||0,n=Math.max(-100,Math.min(100,Math.round((o+dl)*10)/10));if(n===o)return;S.rep[id]=n;
  const l0=this.lv(o),l1=this.lv(n);this.say(f.d.sym+' '+f.d.n+' '+(dl>0?'+':'')+(Math.round(dl*10)/10)+(l1!==l0?' → '+FLV[l1]:''));
  if(why&&Math.abs(dl)>=3)this.note(id,why,dl);
  if(!quiet)for(const g in this.F){if(g===id)continue;const r=this.rel(id,g);if(Math.abs(r)>=20){const x=Math.round(dl*r/100*.45*2)/2;if(Math.abs(x)>=.5)this.add(g,x,null,true)}}},
 /* ---------- territory ---------- */
 addInf(i,v,id){const o=this.inf[i];o[id]=Math.min(100,(o[id]||0)+v);this.dirty=true},
 dom(i){const o=this.inf[i];if(!o)return null;let a=null,av=0,b=null,bv=0;for(const k in o){const v=o[k];if(v>av){b=a;bv=av;a=k;av=v}else if(v>bv){b=k;bv=v}}return av>=25?{id:a,v:av,id2:bv>=25&&bv>=av*.7?b:null,v2:bv}:null},
 siteAt(x,y){return World.region[Math.min(H-1,Math.max(0,y/TS|0))*W+Math.min(W-1,Math.max(0,x/TS|0))]},
 domAt(x,y){return this.dom(this.siteAt(x,y))},
 where(){if(!this.on)return'';const s=Pl.in?Pl.in.site:this.siteAt(Pl.x,Pl.y),d=this.dom(s);if(!d)return' · Neutral ground';const f=this.F[d.id].d;return ' · '+f.sym+' '+f.n+(d.id2?' / '+this.F[d.id2].d.sym+' (contested)':'')},
 /* ---------- generation ---------- */
 gen(){const rn=NPC.rn,pk=a=>a[rn()*a.length|0],S=World.sites,HN=['House','Cabin','Farmhouse','Apartments'];this.on=false;this.F={};this.inf=S.map(()=>({}));this.q.length=0;this.dirty=true;this.tm=0;
  this.S={rep:{},mem:{},rel:{},log:[],done:{},ms:{},cd:{},flags:{},act:[],offers:[],gives:{},fx:{},disc:{},seq:0,evN:0,sides:0};
  for(const[a,b,v]of REL)this.S.rel[this.key(a,b)]=v;
  const used=new Set();
  for(const id of['police','halcyon','ironclad','velvet','watch','hearth','riders','undertow','kings']){const d=FD.find(f=>f.id===id);let best=null,bs=-1;
   for(const b of World.blds){if(b.ab||b.hq||b.leg||used.has(b)||b.own)continue;const k=d.kinds.findIndex(x=>b.n===x||b.biz===x);if(k<0)continue;const sc=(d.rt.includes(S[b.site].t)?3:0)+(d.kinds.length-k)*.4+rn()*2;if(sc>bs){bs=sc;best=b}}
   if(!best)for(const b of World.blds){if(b.ab||b.hq||used.has(b)||HN.includes(b.n)||b.biz==='bank')continue;const sc=(d.rt.includes(S[b.site].t)?3:0)+rn()*2;if(sc>bs){bs=sc;best=b}}
   if(!best)continue;used.add(best);best.hq=id;best.fac=id;best.hn=d.n+' HQ';this.F[id]={d,id,hq:best,home:best.site,ld:null,mem:[],cash:500+(rn()*700|0),biz:[],trade:0,mood:null,meet:-9,dn:0}}
  /* territory */
  let claimed=0;const dist=(i,j)=>Math.hypot(S[i].x-S[j].x,S[i].y-S[j].y);
  for(const id in this.F){const f=this.F[id],d=f.d,h=f.home;if(!Object.keys(this.inf[h]).length)claimed++;this.addInf(h,76+rn()*16,id);
   const cand=S.map((s,i)=>i).filter(i=>i!==h).sort((a,b)=>dist(a,h)-dist(b,h)).slice(0,22);let k=0;
   for(const i of cand){if(k>=d.nt)break;const c=Object.keys(this.inf[i]).length;if(c>=2)continue;if(!d.rt.includes(S[i].t)&&rn()<.65)continue;if(!c&&claimed>=44)continue;if(!c)claimed++;this.addInf(i,Math.max(28,66-k*8-dist(i,h)*.12+rn()*12),id);k++}}
  /* leaders and members */
  const mk=NPC.mk,ps=['aggressive','brave','suspicious','helpful','friendly'];
  for(const id in this.F){const f=this.F[id],d=f.d,L=mk('owner',f.home,null,f.hq);L.leader=id;L.fac=id;L.mb=1;L.name=pk(d.ln);L.pers=d.pers;L.cash=300+(rn()*400|0);f.ld=L;f.hq.ws.push(L);f.hq.kp=f.hq.kp||null;
   for(let i=0;i<2;i++){const m=mk('work',f.home,null,f.hq);m.fac=id;m.mb=1;m.hqm=1;m.pers=pk(d.grp==='crime'||d.grp==='club'?['aggressive','brave','suspicious']:['friendly','helpful','brave']);f.hq.ws.push(m)}}
  for(const d of NPC.all){if(d.fac)continue;
   if(d.type==='police'){d.fac='police'}else if(d.type==='guard'){d.fac='ironclad'}
   else if(d.type==='medic'&&rn()<.5&&this.F.hearth){d.fac='hearth';d.mb=1}
   else{const dm=this.dom(d.site);if(!dm)continue;const f=this.F[dm.id],g=f.d.grp;let p=d.type==='crim'?(g==='crime'||g==='club'?.95:0):g==='crime'?.2:g==='club'?.18:.24;if(d.type==='crim'&&p===0){const c=['kings','velvet','undertow','riders'].filter(x=>this.F[x]);if(c.length){d.fac=pk(c);d.mb=1}continue}
    if(d.type==='deliv'||d.type==='driver'){if(g!=='biz'&&g!=='club')p*=.5}if(rn()<p){d.fac=dm.id;d.mb=1}}}
  for(const id of['kings','velvet','undertow','riders']){const f=this.F[id];if(!f)continue;let n=NPC.all.filter(d=>d.fac===id&&d.type==='crim').length;
   for(const d of NPC.all){if(n>=3)break;if(d.roam&&d.type==='civ'&&!d.fac&&this.dom(d.site)&&this.dom(d.site).id===id){d.type='crim';d.pers='brave';d.fac=id;d.mb=1;n++}}
   for(const d of NPC.all){if(n>=3)break;if(d.roam&&d.type==='civ'&&!d.fac){d.type='crim';d.pers='brave';d.fac=id;d.mb=1;n++}}}
  /* faction-controlled businesses and their staff */
  for(const b of World.blds){if(b.hq||b.ab||!b.biz||b.biz==='bank')continue;const dm=this.dom(b.site);if(!dm)continue;const f=this.F[dm.id];if(f.d.own.includes(b.biz)&&rn()<.8){b.fac=dm.id;f.biz.push(b);for(const w of b.ws){w.fac=dm.id;w.mb=0}}}
  for(const id in this.F)this.F[id].mem=NPC.all.filter(d=>d.fac===id);
  this.decor();this.on=true},
 decor(){const rn=NPC.rn,S=World.sites;let i=0;const idx=id=>FD.findIndex(f=>f.id===id);
  const near=(b,k)=>{const x=b.dx+(k?-22:22),y=b.dy+6;if(Disc.free(x,y,10,8))World.addProp('fbanner',x,y,idx(b.fac))};
  for(const id in this.F){const f=this.F[id];near(f.hq,0);near(f.hq,1);for(const b of f.biz)near(b,0)}
  for(const id in this.F){const f=this.F[id],ss=[];for(let s=0;s<S.length;s++){const d=this.dom(s);if(d&&d.id===id)ss.push(s)}if(!ss.length)continue;let got=0;
   for(let t=0;t<500&&got<9;t++){const s=ss[rn()*ss.length|0],x=(S[s].x+(rn()*44-22))*TS,y=(S[s].y+(rn()*44-22))*TS;if(this.siteAt(x,y)!==s)continue;const tl=World.tileAt(x/TS|0,y/TS|0);if(tl!==T.WALK&&tl!==T.CONC&&tl!==T.DIRT&&tl!==T.GRASS)continue;if(!Disc.free(x,y,14,10))continue;World.addProp('fdeco',x,y,idx(id)+10*(got%3));got++}}},
 /* ---------- NPC reactions ---------- */
 tag(d){if(!this.on||!d.fac)return'';const f=this.F[d.fac].d;return' · '+f.sym+' '+f.n+(d.leader?' Leader':d.mb?' Member':'')},
 rank(id){const m=this.S&&this.S.mem[id];return m?FD.find(f=>f.id===id).ranks[m.rank]:''},
 greet(d){const f=this.F[d.fac];if(!f)return'';const e=this.eff(d.fac),l=this.lv(e),dd=f.d;let s;
  if(d.leader){s=dd.ll[l<=1?0:l===2?1:2];if(this.S.flags[d.fac+'Burned'])s="You have some nerve showing your face here after what you did.";else if(this.S.flags.skimmed&&d.fac==='kings')s='You skimmed our cargo. Pay it back or get out of my sight.'}
  else{s=GT[dd.grp][l];if(!s)return'';s=s.replace('{r}',this.rank(d.fac)||'friend').replace('{n}',dd.n)}
  if(f.mood&&f.mood.until>=Ev.day&&l>=2)s+=' '+f.mood.t;return s},
 refuse(d){if(!this.on||!d.fac||d.type==='police'&&PD.heat>0)return'';const e=this.eff(d.fac);if(e>-60)return'';const f=this.F[d.fac].d;
  return f.grp==='law'?'"You are under suspicion. I have nothing to say to you."':f.grp==='civic'?'"We have nothing to say to you. Please leave."':'"Get out of my face. We are done talking."'},
 about(d){const f=this.F[d.fac],dd=f.d,l=this.lv(this.eff(d.fac));if(l<=1)return dd.kind+'. "That is all you need to know."';
  let s=dd.bk+'\n\nGoal: '+dd.goal;if(l>=3)s+='\nActivities: '+dd.act+'\nLeader: '+(f.ld?f.ld.name:'?');return s},
 hit(d,dead){if(!this.on||!d.fac)return;const f=this.F[d.fac],mul=d.leader?2.4:1;this.add(d.fac,-(dead?7:2)*mul,dead?'You knocked out '+d.name:'You attacked '+d.name,false);
  if(dead&&d.leader)this.note(d.fac,'You beat their leader '+d.name,-12);
  for(const o of NPC.act){if(o===d||o.fac!==d.fac||o.mode==='down'||o.mode==='talk')continue;if(Math.hypot(o.x-d.x,o.y-d.y)>210)continue;if(f.d.grp==='crime'||f.d.grp==='club'||f.d.grp==='law'||o.pers==='brave'||o.pers==='aggressive')NPC.hostile(o);else NPC.scare(o,Pl.x,Pl.y,'😠')}},
 prox(d){const dx=Pl.x-d.x,dy=Pl.y-d.y,dist=Math.hypot(dx,dy);if(dist>140||d.hunt&&d.mode!=='norm')return false;if(d.mode!=='norm'&&d.mode!=='watch')return false;
  const e=this.eff(d.fac),l=this.lv(e),cl=NPC.clock,f=this.F[d.fac],g=f.d.grp,dm=this.domAt(Pl.x,Pl.y),inT=dm&&dm.id===d.fac;
  if(l===0&&(inT||dist<70)&&dist<110&&cl>(d.fcd||0)){
   if(g==='law'&&!NPC.armed())return false;
   d.fcd=cl+60;
   if(g==='crime'||g==='club'){if(PD.money>=20&&d.type!=='police'){d.mode='chase';d.mug=1;d.host=0;d.ft=12;d.goal=null;d.em='💢';d.emt=1.5}else NPC.hostile(d);return true}
   if(g==='law'){d.mode='chase';d.warn=1;d.host=0;d.ft=12;d.goal=null;d.em='❗';d.emt=1.5;return true}
   NPC.scare(d,Pl.x,Pl.y,'😠');return true}
  if(l===1&&inT&&d.mb&&dist<90&&cl>(d.fcd||0)){d.fcd=cl+30;NPC.look(d,Pl.x,Pl.y);d.em=NPC.armed()&&(g==='crime'||g==='club')?'💢':'❓';d.emt=1.5;return false}
  if(l>=3&&dist<80&&cl>(d.fcd||0)){d.fcd=cl+60;d.face=NPC.fdir(dx,dy);d.em='👋';d.emt=1.5;if(d.mode==='norm')NPC.look(d,Pl.x,Pl.y);return l===4}
  return false},
 sched(d,h){if(!d.mb||!d.fac||d.hunt)return null;const f=this.F[d.fac];if(!f||d.work!==f.hq)return null;
  if(f.meet===Ev.day&&h>=19&&h<23)return'stand';const[a,b]=f.d.hrs;const inn=b>24?(h>=a||h<b-24):(h>=a&&h<b);return inn?'stand':null},
 /* ---------- membership and ranks ---------- */
 canJoin(id){const S=this.S,f=this.F[id],d=f.d;if(S.mem[id])return'You already belong.';if(Object.keys(S.mem).length>=2)return'You can only belong to two groups at once.';
  for(const m in S.mem){if(FD.find(x=>x.id===m).grp===d.grp)return'You already serve another group of this kind ('+this.F[m].d.n+').';if(this.rel(id,m)<=-60)return'They will not take anyone wearing '+this.F[m].d.n+' colours.'}
  if(S.flags[id+'Burned'])return'They no longer trust you.';if(S.flags.skimmed&&id==='kings')return'You still owe them for the cargo you skimmed.';
  if(this.rep(id)<d.join.rep)return'You need reputation '+d.join.rep+' with them (you have '+Math.round(this.rep(id))+').';
  const ms=S.ms[id]||0;if(ms<d.join.ms)return'Complete '+d.join.ms+' of their jobs first ('+ms+'/'+d.join.ms+').';return''},
 join(id){const S=this.S,f=this.F[id];S.mem[id]={rank:0,pts:0,day:Ev.day};this.note(id,'You joined as '+f.d.ranks[0],5);this.add(id,5,null,true);
  for(const g in this.F){if(g===id)continue;const r=this.rel(id,g);if(r>=40)this.add(g,3,null,true);else if(r<=-40)this.add(g,-6,'You joined their rivals, '+f.d.n,true)}toast(f.d.sym+' You joined the '+f.d.n+' as '+f.d.ranks[0]+'!')},
 leave(id){const S=this.S,f=this.F[id];if(!S.mem[id])return;const pen=-(10+6*S.mem[id].rank);delete S.mem[id];this.add(id,pen,'You left the '+f.d.n,true);this.note(id,'You left the group',pen);
  for(const g in this.F){if(g===id)continue;const r=this.rel(id,g);if(r>=40)this.add(g,-5,null,true);else if(r<=-40)this.add(g,4,null,true)}toast('You left the '+f.d.n+'.')},
 pts(id,n){const S=this.S,m=S.mem[id];if(!m)return;m.pts+=n;const PT=[0,3,8,15],RP=[0,25,45,65],d=this.F[id].d;
  while(m.rank<3&&m.pts>=PT[m.rank+1]&&this.rep(id)>=RP[m.rank+1]){m.rank++;this.note(id,'Promoted to '+d.ranks[m.rank],4);this.say('🎖 Promoted to '+d.ranks[m.rank]+' in the '+d.n+'!')}},
 /* ---------- economy ---------- */
 priceMul(b){if(!this.on||!b.fac)return 1;const e=this.eff(b.fac),l=this.lv(e);let m=l===4?.88:l===3?.94:l===1?1.1:l===0?1.25:1;const mb=this.S.mem[b.fac];if(mb)m-=.04*mb.rank;if((this.S.disc[b.fac]||-1)>=Ev.day)m*=.93;return m},
 refuses(b){return this.on&&b&&b.fac&&this.eff(b.fac)<=-60},
 fx(site){const o=this.S&&this.S.fx[site];return o&&o.until>=Ev.day?o.m:1},
 dayTick(){if(!this.on)return;const S=this.S,rn=NPC.rn,day=Ev.day;
  for(const id in this.F){const f=this.F[id];let inc=0;for(const b of f.biz)inc+=(70+rn()*70)*Eco.siteCond(b.site).w;inc+=f.mem.length*6+60;f.cash=Math.max(0,Math.round(f.cash+inc-120-f.biz.length*20));f.dn=Math.round(inc)}
  for(const id in this.F)for(const g in this.F){if(id<g&&this.rel(id,g)>=35&&rn()<.3&&this.F[id].d.tr&&this.F[g].d.tr){const t=60+(rn()*100|0);this.F[id].cash+=t*.12|0;this.F[g].cash+=t*.12|0;this.F[id].trade++;this.F[g].trade++;
   this.note(id,'Traded '+this.F[id].d.tr+' with '+this.F[g].d.n,0);if(rn()<.5)this.say('📦 '+this.F[id].d.n+' and '+this.F[g].d.n+' traded '+(rn()<.5?this.F[id].d.tr:this.F[g].d.tr))}}
  for(const id in S.mem){const m=S.mem[id],p=this.F[id].d.pay[m.rank];if(p>0){Eco.q(p,'Faction stipend: '+this.F[id].d.n);this.say(this.F[id].d.sym+' Stipend +$'+p)}}
  S.offers=S.offers.filter(o=>o.exp>=day);for(const m of S.act.slice())if(m.exp<day)this.fail(m,'Time ran out.');
  for(const k in this.F){const f=this.F[k];if(f.mood&&f.mood.until<day)f.mood=null}
  if(rn()<.8)this.event()},
 pickPair(min,max){const ids=Object.keys(this.F),L=[];for(const a of ids)for(const b of ids)if(a<b){const r=this.rel(a,b);if(r>=min&&r<=max)L.push([a,b])}return L.length?L[NPC.rn()*L.length|0]:null},
 evNews(id,t){this.say('📰 '+t);Eco.news.unshift({d:Ev.day,t});if(Eco.news.length>25)Eco.news.pop();this.note(id,t,0)},
 sn(i){return World.sites[i].n},
 shift(site,loser,win,amt){const o=this.inf[site];o[loser]=Math.max(0,(o[loser]||0)-amt);o[win]=Math.min(100,(o[win]||0)+amt);if(o[loser]<=0)delete o[loser];this.dirty=true},
 event(){const S=this.S,rn=NPC.rn,F=this.F,ks=['dispute','dispute','meeting','community','partner','feud','recruit','influence','influence','leader'];S.evN++;
  for(let t=0;t<5;t++){const k=ks[rn()*ks.length|0];if(this['ev_'+k]()){return true}}return false},
 ev_dispute(){const p=this.pickPair(-100,-20);if(!p)return false;const[a,b]=p,F=this.F,rn=NPC.rn;let site=-1;for(let i=0;i<this.inf.length;i++){const o=this.inf[i];if(o[a]&&o[b]){site=i;break}}
  if(site<0){for(let i=0;i<this.inf.length;i++){if(this.inf[i][b]&&!this.inf[i][a]&&Object.keys(this.inf[i]).length<2){site=i;this.addInf(i,18,a);break}}}if(site<0)return false;
  const sa=F[a].mem.length+F[a].cash/200,sb=F[b].mem.length+F[b].cash/200,w=rn()*(sa+sb)<sa?a:b,l=w===a?b:a,amt=9+(rn()*8|0);this.shift(site,l,w,amt);this.relAdd(a,b,-4);
  const m=Date.now&&Ev.day+2;F[a].mood={t:'Things are tense with the '+F[b].d.n+'.',until:Ev.day+2};F[b].mood={t:'Things are tense with the '+F[a].d.n+'.',until:Ev.day+2};
  this.evNews(w,F[w].d.sym+' '+F[w].d.n+' pushed '+F[l].d.n+' back in '+this.sn(site));if(typeof FM!=='undefined'&&rn()<.7)FM.sideOffer(w,l,site);if(typeof FM!=='undefined'&&rn()<.4)FM.sideOffer(l,w,site);return true},
 ev_meeting(){const ids=Object.keys(this.F).filter(x=>x!=='police');const id=ids[NPC.rn()*ids.length|0],f=this.F[id];f.meet=Ev.day;let ally=null;for(const g in this.F)if(g!==id&&this.rel(id,g)>=35&&NPC.rn()<.5)ally=g;
  if(ally)this.relAdd(id,ally,3);this.evNews(id,f.d.sym+' '+f.d.n+(ally?' and '+this.F[ally].d.n+' hold a meeting':' leaders hold a meeting')+' at their HQ tonight');return true},
 ev_community(){const c=['hearth','watch','halcyon'].filter(x=>this.F[x]);if(!c.length)return false;const id=c[NPC.rn()*c.length|0],f=this.F[id],ss=[];for(let i=0;i<this.inf.length;i++)if(this.inf[i][id])ss.push(i);const site=ss[NPC.rn()*ss.length|0]??f.home;
  this.S.fx[site]={m:1.35,until:Ev.day+1};this.evNews(id,f.d.sym+' '+f.d.n+' hold a '+(id==='hearth'?'harvest fair':id==='watch'?'street party':'trade fair')+' in '+this.sn(site)+' – shops are busy');if(typeof FM!=='undefined')FM.fairOffer(id,site);return true},
 ev_partner(){const f=this.F.halcyon;if(!f)return false;const o=Object.keys(this.F).filter(x=>x!=='halcyon'&&this.rel('halcyon',x)>-30);const id=o[NPC.rn()*o.length|0];if(!id)return false;this.relAdd('halcyon',id,8);this.F.halcyon.cash+=150;this.F[id].cash+=150;this.S.disc.halcyon=Ev.day+3;
  this.evNews('halcyon',this.F[id].d.sym+' Halcyon Trading Co. signed a partnership with '+this.F[id].d.n+' – Halcyon shops offer discounts');return true},
 ev_feud(){const p=this.pickPair(-60,10);if(!p)return false;this.relAdd(p[0],p[1],-7);this.F[p[0]].mood={t:'There is bad blood with the '+this.F[p[1]].d.n+'.',until:Ev.day+2};this.evNews(p[0],this.F[p[0]].d.sym+' '+this.F[p[0]].d.n+' and '+this.F[p[1]].d.sym+' '+this.F[p[1]].d.n+' traded insults – relations worsen');return true},
 ev_recruit(){const ids=Object.keys(this.F).filter(x=>x!=='police'&&x!=='ironclad'),id=ids[NPC.rn()*ids.length|0],f=this.F[id];if(f.mem.length>=14)return false;const d=NPC.mk('work',f.home,null,f.hq);d.fac=id;d.mb=1;d.hqm=1;f.hq.ws.push(d);f.mem.push(d);
  this.evNews(id,'🧑 '+d.name+' joined the '+f.d.n);return true},
 ev_influence(){const ids=Object.keys(this.F),id=ids[NPC.rn()*ids.length|0],f=this.F[id];let best=-1;for(let i=0;i<this.inf.length;i++)if(this.inf[i][id]&&this.inf[i][id]<60&&best<0)best=i;
  if(NPC.rn()<.55){let c=-1;const h=f.home;for(let i=0;i<this.inf.length;i++){if(!this.inf[i][id]&&Object.keys(this.inf[i]).length<2&&Math.hypot(World.sites[i].x-World.sites[h].x,World.sites[i].y-World.sites[h].y)<130){c=i;break}}if(c<0)return false;this.addInf(c,26,id);this.evNews(id,f.d.sym+' '+f.d.n+' is gaining ground in '+this.sn(c))}
  else{if(best<0)return false;this.inf[best][id]=Math.max(0,this.inf[best][id]-14);if(this.inf[best][id]<=0)delete this.inf[best][id];this.dirty=true;this.evNews(id,f.d.sym+' '+f.d.n+' is losing influence in '+this.sn(best))}return true},
 ev_leader(){if(this.S.evN<4||NPC.rn()>.35)return false;const ids=Object.keys(this.F),id=ids[NPC.rn()*ids.length|0],f=this.F[id],d=f.d;const nm=d.ln.filter(x=>x!==f.ld.name);const old=f.ld.name;f.ld.name=nm[NPC.rn()*nm.length|0];f.ld.pers=['aggressive','brave','suspicious','helpful','friendly','greedy'][NPC.rn()*6|0];
  this.S.rep[id]=(this.S.rep[id]||0)*.6;const o=Object.keys(this.F).filter(x=>x!==id),g=o[NPC.rn()*o.length|0];this.relAdd(id,g,NPC.rn()<.5?8:-8);
  this.evNews(id,d.sym+' New leader of the '+d.n+': '+f.ld.name+' replaces '+old);if(typeof FM!=='undefined')FM.pledgeOffer(id);return true},
 update(dt){if(!this.on)return;this.flush();this.tm+=dt;if(typeof FM!=='undefined')FM.tick(dt)},
 /* ---------- hooks used by UI and map ---------- */
 targets(){return this.on&&typeof FM!=='undefined'?FM.targets():[]}};
