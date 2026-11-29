'use strict';
/* ===== STORY ACT 2: "MAKING RENT" (missions 14-26). Uses the engine in story.js; Act 1 stays untouched. ===== */
ITEMS.sealed_pkg={n:'Sealed Package',i:'📦',c:'#b08a5a',type:'misc',max:5,d:'A taped-shut package. Do not open it.'};
ITEMS.ledger_pages={n:'Ledger Pages',i:'📜',c:'#cdbf93',type:'misc',max:1,d:'Loose pages from Vane\'s Ledger, spilled out of a split package.'};
ITEMS.vane_page3={n:'Third Page',i:'🗺️',c:'#e0d2a8',type:'misc',max:1,d:'A map fragment marked with Vane\'s crest.'};

/* ---- helpers ---- */
Story.homeB=function(){const h=typeof Housing!=='undefined'&&Housing.S&&Housing.S.home;return h&&!h.cut?h.b:null};
Story.atDoor=function(b,r){if(!b)return false;if(Pl.in===b)return true;const[x,y]=bdoor(b);return Math.hypot(x-plx(),y-ply())<(r||40)};
Story.pos2=function(key,label){return()=>{const p=Story.S.pos[key];return p?[[p.x,p.y,label]]:[]}};
Story.spotNear=function(x,y){for(let r=18;r<=90;r+=12)for(let k=0;k<8;k++){const a=k*.785+r*.1,px=x+Math.cos(a)*r,py=y+Math.sin(a)*r,tx=px/TS|0,ty=py/TS|0;if(tx<2||ty<2||tx>=W-2||ty>=H-2)continue;try{if(NPC.ps(tx,ty)===1){const t=World.tiles[ty*W+tx];if(t===T.WALK||t===T.DIRT||t===T.CONC||t===T.GRASS)return{x:tx*TS+8,y:ty*TS+8}}}catch(e){}}return{x:x,y:y}};
Story.npcAt=function(key,name,b,fallback){let p;if(b){const[x,y]=bdoor(b);p=this.spotNear(x,y+4)}else p=fallback||this.spot(260,520);this.S.pos[key]=p;return this.pickNpc(key,p.x,p.y,name)};
/* pick n destination buildings 20-70 tiles away, spread out */
Story.destPick=function(n,avoid){const px=plx(),py=ply(),sd=this.seedN(),c=[];
 for(const b of World.blds){if(b.ab||b.leg||b.dc==null||b.hq||b.fac)continue;const[x,y]=bdoor(b),d=Math.hypot(x-px,y-py)/TS;if(d<20||d>70)continue;c.push({b,x,y,q:hash(b.x,b.y,sd)})}
 c.sort((a,b)=>a.q-b.q);const out=[];for(const o of c){if(out.length>=n)break;if(avoid&&avoid.includes(World.blds.indexOf(o.b)))continue;if(out.every(q=>Math.hypot(q.x-o.x,q.y-o.y)>15*TS))out.push(o)}
 for(const o of c){if(out.length>=n)break;if(!out.includes(o))out.push(o)}return out.map(o=>World.blds.indexOf(o.b))};
Story.absT=()=>Ev.day*24+Env.t;
/* ---- the tail car (mission 19): a normal road car that steers toward the player ---- */
Story.tail=function(){return Traf.l.find(c=>c.tail)};
Story.killTail=function(){for(let i=Traf.l.length-1;i>=0;i--)if(Traf.l[i].tail)Traf.l.splice(i,1)};
Story.spawnTail=function(){const px=Pl.x,py=Pl.y;for(let k=0;k<60;k++){const a=NPC.rn()*6.283,r=140+NPC.rn()*160,tx=(px+Math.cos(a)*r)/TS|0,ty=(py+Math.sin(a)*r)/TS|0;if(!Traf.road(tx,ty))continue;
  const X=tx*TS+8,Y=ty*TS+8;if(World.hit(X-8,Y-8,16,8))continue;const ds=[];for(let d=0;d<4;d++)if(Traf.road(tx+DX[d],ty+DY[d]))ds.push(d);if(!ds.length)continue;
  const pool=NPC.all.filter(d=>d.type==='driver'),car={k:'tcar',x:X,y:Y,v:5,dir:ds[0],spd:0,tg:96,key:Y,lt:-1,bl:0,tail:1,d:pool.length?pool[0]:null};try{if(typeof Transport!=='undefined')Transport.dress(car)}catch(e){}Traf.l.push(car);return car}return null};
{const P={get x(){return Pl.x},get y(){return Pl.y}},ou=Traf.update;Traf.update=function(dt){const t=this.l.filter(c=>c.tail);for(const c of t)c.emg=P;try{return ou.apply(this,arguments)}finally{for(const c of t)c.emg=null}}}
/* mission 15 needs to know a shift was finished during its streak */
{const oe=Story.ev;Story.ev=function(type,d){const m=this.cur();if(m&&m.id===15&&type==='shift'&&this.S.m.s0!=null)this.S.m.sh=1;return oe.apply(this,arguments)}}

/* ---- people in Act 2 ---- */
{const ot=Story.talk;Story.talk=function(d){const S=this.S;if(!S||!S.on||!d.story)return ot.apply(this,arguments);const m=this.cur(),M=S.m,k=d.story,b=['Leave',()=>null],ok=['OK',()=>null];
 if(k==='marek'){if(!(m&&m.id===17))return N('"Busy. Come back when I have more work."',b);
  if(!M.got){return N('A man in a long coat looks you up and down.\n"You look like you can run. I need three sealed packages moved across the city. Do not open them. Do not ask. Fast is paid well, slow is not paid."',
    ['Take the packages',()=>{if(!this.give('sealed_pkg',3))return N('"Your pockets are full. Come back with room."',b);const px=d.x,py=d.y;let path=0,lx=px,ly=py;for(const i of M.d){const[x,y]=bdoor(World.blds[i]);path+=Math.hypot(x-lx,y-ly);lx=x;ly=y}
      M.got=1;M.dn={};M.tl=M.t+Math.round(100+path/85*1.8);return N('"Three drop points. Marked on your map. You have '+Math.round(M.tl-M.t)+' seconds. If you are late, the deal is off."',ok)}],['Not now',()=>null])}
  return N('"The packages are in your hands. Go. Every second counts."',b)}
 if(k==='rizzo'){if(!(m&&m.id===20))return N('"Engine trouble? Not today."',b);
  if(!M.met)return N('A mechanic wipes oil from his hands and watches you.\n"You are the one with the Ledger trouble. I saw the car tailing you. I know whose it is. But I am not talking for free."',
    ['What do you want?',()=>{M.met=1;return N('"I need a Repair Kit and a Fuel Can for the shop truck. Hardware stores and petrol stations sell them. Bring both and I will tell you who is behind you."',ok)}],b);
  if(!M.paid){const r=hasItem('repair'),f=hasItem('fuelcan');
   if(!(r&&f))return N('"I need both a Repair Kit and a Fuel Can. You have '+(r?'the kit':'no kit')+' and '+(f?'the can':'no can')+'."',b);
   return N('"That is the kit and the can."',['Hand them over',()=>{takeItem('repair',1);takeItem('fuelcan',1);M.paid=1;return N('Rizzo nods slowly.\n"The sedan belongs to Ironclad Security. Their man is called Voss. He works out of their headquarters. Ask him yourself. Just do not turn your back on him."',ok)}],b)}
  return N('"Ironclad. Voss. Go on."',b)}
 if(k==='voss'){if(!(m&&m.id===21))return N('"We have nothing to discuss."',b);
  if(M.done)return N('"We are done here. For now."',b);
  const fin=(txt,fn)=>()=>{fn();M.done=1;S.f.voss=txt;return N(this.vossReply(txt),['...',()=>null])};
  return N('A man in a pressed grey jacket leans against the wall. He does not seem surprised.\n"You were not hard to find. You drive like you are being chased."',
   ['Why were you following me?',()=>N('"Ironclad keeps records. A courier carrying Ledger pages is a record we would like to read. We were going to ask nicely."',
     ['Tell him to back off',fin('hard',()=>{try{Fac.add('ironclad',-2,'You told Voss to back off')}catch(e){}})],
     ['Offer to cooperate',fin('soft',()=>{try{Fac.add('ironclad',3,'You cooperated with Voss')}catch(e){}})],
     ['Play dumb',fin('dumb',()=>{})])],b)}
 if(k==='dex'){if(!(m&&m.id===24))return N('"Nothing for you here."',b);
  if(M.done)return N('"We are square. Remember that."',b);
  const kn=Fac.F&&Fac.F.kings?'Ashfall Kings':'a local crew',rv=this.rival(),rn=rv?Fac.F[rv].d.n:'another crew';
  const res=(t,txt,fn)=>()=>{if(fn&&fn()===false)return N('"You do not have it. Come back when you do."',b);M.done=1;S.f.prot=t;return N(txt,['...',()=>null])};
  return N('A heavyset man in a red jacket blocks your path. The sign on his sleeve says '+kn+'.\n"Nice little operation you are building. Be a shame if something happened to it. $150 a week, and nothing happens."',
   ['Pay $150',res('pay','"Smart. We will watch your back. For now."',()=>{if(!Eco.spend(150,'Protection money'))return false;try{Fac.add('kings',3,'You paid protection')}catch(e){}})],
   ['Refuse',res('refuse','"Your funeral." He cracks his knuckles. "We will remember this."',()=>{try{Fac.add('kings',-4,'You refused protection')}catch(e){}})],
   ['Pay '+rn+' $200 to lean on them instead',res('rival','"The '+rn+' are not going to like it." He spits. "Neither do we."',()=>{if(!Eco.spend(200,'Protection from a rival'))return false;try{if(rv)Fac.add(rv,3,'You bought their protection');Fac.add('kings',-5,'You went to their rivals')}catch(e){}})],b)}
 return ot.apply(this,arguments)}}
Story.vossReply=function(t){return t==='hard'?'Voss straightens. His smile goes cold.\n"Noted. Ironclad does not forget who makes threats. Stay out of the city\'s dark corners, friend."':t==='soft'?'Voss relaxes.\n"A sensible person. I will remember that. When you want a friend with a badge, you know where to find us."':'"Play dumb if it helps." He pushes off the wall. "We both know you are lying. We will be seeing each other."'};
Story.rival=function(){for(const id of['undertow','velvet','riders'])if(Fac.F&&Fac.F[id])return id;return null};

/* ===================== ACT 2 MISSIONS ===================== */
const _hlist=()=>Story.tgtOf(Story.nearest(b=>b.list&&!b.ab),'Home for rent/sale');
/* The Act 2 mission list was removed on request. Restore it from git history (commit 5a9fd7c) if needed. */
Story.A2=[];
Story.bestStock=function(){let best=0;for(const b of Biz.owned()){if(!b.stk||!b.tg)continue;const n=Object.keys(b.stk).filter(id=>b.tg[id]>0&&b.stk[id]>=b.tg[id]).length;if(n>best)best=n}return best};
Story.stockNeed=function(){let m=5;for(const b of Biz.owned())if(b.stk&&b.tg)m=Math.min(m,Object.keys(b.stk).filter(id=>b.tg[id]>0).length);return Math.max(1,m)};
Story.bestRev=function(){let best=0;for(const b of Biz.owned())best=Math.max(best,b.dr|0,b.lastRev|0);return best};
Story.ML=Story.A1.concat(Story.A2);
