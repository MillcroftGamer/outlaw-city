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
Story.A2=[
{id:14,n:'Moving Up',d:'A bed in a tent will not do. Get yourself a proper home: rent one or buy one.',
 steps:[{t:'Rent or buy a home (find a "For rent / For sale" sign and press E at the building)',tgt:_hlist,ok:M=>!!Story.homeB()}],
 reward:{$:60},end:'A door that locks and a bed that is yours. You can sleep, store things, and think.'},
{id:15,n:'Eat Well',d:'A city eats the weak. Keep yourself fed and watered while you work.',
 start(M){M.s0=Story.absT();M.sh=0},
 steps:[{t:'Keep hunger and thirst above 50% for 16 hours of game time, and finish a shift in that time',
  pg:M=>{const h=Math.min(16,Story.absT()-(M.s0||0));return Math.round(h)+'/16 h'+(M.sh?', shift done':', shift needed')},
  ok:M=>{if(PD.hun<=50||PD.thi<=50){if(M.s0!=null&&Story.absT()-M.s0>.4)toast('Streak reset: eat or drink!');M.s0=Story.absT();M.sh=0;return false}return Story.absT()-M.s0>=16&&!!M.sh}}],
 reward:{$:50},end:'You feel sharper. Hunger makes people stupid, and stupid people get used.'},
{id:16,n:'A Better Job',d:'Handouts are not forever. Move up in a job.',
 steps:[{t:'Reach level 3 in any job (do shifts to earn experience)',pg:M=>'best: level '+Math.max(...Object.keys(JB).map(id=>Jobs.lvl(id))),ok:M=>Object.keys(JB).some(id=>Jobs.lvl(id)>=3)}],
 reward:{$:80,rep:1},end:'A real title and a bigger paycheck. People start to remember your name.'},
{id:17,n:'Delivery Run',d:'A fixer called Marek needs three sealed packages moved across the city. Do not open them.',
 start(M){M.d=Story.destPick(3);const w=Story.nearest(b=>b.n==='Warehouse'||b.n==='Office');Story.npcAt('marek','Marek',w)},
 steps:[{t:'Find Marek (look for the ❗) and take the packages',tgt:Story.pos2('marek','Marek'),ok:M=>!!M.got},
  {t:'Deliver all three packages to the marked doors before time runs out',
   pg:M=>{const n=Object.keys(M.dn||{}).length;return n+'/3 · '+Math.max(0,Math.round((M.tl||0)-(M.t||0)))+'s left'},
   tgt:()=>{const M=Story.S.m,a=[];(M.d||[]).forEach(i=>{if(!(M.dn||{})[i]){const b=World.blds[i];if(b){const[x,y]=bdoor(b);a.push([x,y,'Drop-off'])}}});return a},
   ok:M=>{if(!M.got)return false;for(const i of(M.d||[])){if(M.dn[i])continue;const b=World.blds[i];if(b&&Story.atDoor(b,44)&&hasItem('sealed_pkg')){takeItem('sealed_pkg',1);M.dn[i]=1;toast('Package delivered ('+Object.keys(M.dn).length+'/3)')}}
    const n=Object.keys(M.dn).length;if(n>=3)return true;
    if(M.t>M.tl){while(takeItem('sealed_pkg',1)){}toast('Too slow. Marek took the packages back. Try again.');M.got=0;M.dn={};Story.back(0)}return false}}],
 fin(M){Story.release('marek')},
 reward:{$:120},end:'All three delivered, sealed and on time. Marek pays in cash and does not say thanks.'},
{id:18,n:'What Was in the Box',d:'The last package split open on the way. What you saw inside was not what Marek said it was.',
 start(M){Story.give('ledger_pages');Story.S.f.leak=1;panel('A Split Seam','On the last drop, a corner of the package split open. Inside: loose pages in a careful hand, stamped with Vane\'s gold crest.\n\nLedger pages.\n\nAcross the street, a man in a dark jacket lowers a camera. He saw you carry them.\n\nGet somewhere safe.')},
 steps:[{t:'Take the pages somewhere safe: go home',tgt:()=>Story.tgtOf(Story.homeB(),'Home'),ok:M=>!Story.homeB()||Story.atDoor(Story.homeB(),44)}],
 reward:{$:60},end:'Behind a locked door the pages make no sense by themselves. But somebody has seen you with them, and they will come.'},
{id:19,n:'Tailed',d:'A dark sedan has been following you since the delivery. Shake it.',
 start(M){M.far=0;Story.killTail()},
 steps:[{t:'Get into a vehicle and drive (the sedan will pick you up)',ok:M=>{if(!Pl.veh)return false;if(!Story.spawnTail()){M.nospawn=1}toast('A dark sedan pulls out behind you.');return true}},
  {t:'Lose the dark sedan: get far away from it (it shows on your map)',
   pg:M=>Math.min(6,Math.round(M.far||0))+'/6',tgt:()=>{const c=Story.tail();return c?[[c.x,c.y,'Tail']]:[]},
   ok:M=>{if(M.nospawn){M.far=(M.far||0)+.25;return M.far>=6}
    let c=Story.tail();if(!c){if(M.far>=6)return true;c=Story.spawnTail();if(!c){M.far+=.25;return M.far>=6}}
    const d=Math.hypot(c.x-plx(),c.y-ply());if(d>380)M.far+=.25;else M.far=Math.max(0,M.far-.15);
    if(M.far>=6){Story.killTail();return true}return false}}],
 fin(M){Story.killTail()},
 reward:{$:80},end:'You turn a corner, kill the lights and wait. The sedan rolls past, slows, then keeps going. You are shaking.'},
{id:20,n:"The Mechanic's Price",d:'A mechanic saw the tail car. He knows who owns it, but he wants parts first.',
 start(M){const b=Story.nearest(b=>b.biz==='repair'||b.biz==='petrol');Story.npcAt('rizzo','Rizzo',b)},
 steps:[{t:'Find Rizzo the mechanic (look for the ❗)',tgt:Story.pos2('rizzo','Rizzo'),ok:M=>!!M.met},
  {t:'Bring Rizzo a Repair Kit and a Fuel Can (hardware stores and petrol stations sell both)',pg:M=>(hasItem('repair')?'kit ✔':'kit ✘')+' · '+(hasItem('fuelcan')?'can ✔':'can ✘'),tgt:Story.pos2('rizzo','Rizzo'),ok:M=>!!M.paid}],
 fin(M){Story.release('rizzo')},
 reward:{$:50},end:'Ironclad Security. They want what you are carrying, and they are not subtle about it.'},
{id:21,n:'Meet the Tail',d:'The dark sedan belongs to Ironclad Security. Find the man who was driving it.',
 start(M){const f=Fac.F&&Fac.F.ironclad;Story.npcAt('voss','Voss',f&&f.hq)},
 steps:[{t:()=>(Fac.F&&Fac.F.ironclad?'Go to the Ironclad Security headquarters and find Voss':'Find Voss (look for the ❗)'),tgt:Story.pos2('voss','Voss'),ok:M=>{const p=Story.S.pos.voss;return !p||Math.hypot(p.x-plx(),p.y-ply())<90}},
  {t:'Talk to Voss (press E)',tgt:Story.pos2('voss','Voss'),ok:M=>!!M.done}],
 fin(M){Story.release('voss')},
 reward:{$:100,rep:1},end:'You know the face behind the tail now. Ironclad wants the Ledger, and Voss will not be the last to ask.'},
{id:22,n:'Business Plans',d:'Wages will not make you powerful. Buy a business of your own.',

 steps:[{t:'Buy a shop or business (walk up to a building for sale and press E; you need the full price in cash)',
  on:M=>{let best=1e9;try{for(const b of World.blds)if(Biz.can(b)&&b.ec==='retail'){const v=Eco.value(b);if(v<best)best=v}}catch(e){}M.cheap=best<1e9?best:0},
  tgt:()=>Story.tgtOf(Story.nearest(b=>{try{return Biz.can(b)&&b.ec==='retail'}catch(e){return false}}),'Business for sale'),
  pg:M=>'$'+PD.money+(M.cheap?' · cheapest about $'+M.cheap:''),ok:M=>Biz.owned().length>=1}],
 reward:{$:200},end:'Your name is on a deed. Now keep it alive: customers will not come to an empty shelf.'},
{id:23,n:'Stock the Shelves',d:'A business with no stock is just a room. Fill the shelves and make it earn.',
 steps:[{t:'Fill the shelves: five different products stocked to their full target (open your business and restock)',
  pg:M=>Story.bestStock()+'/'+Story.stockNeed()+' products full',tgt:()=>{const b=Biz.owned()[0];return b?Story.tgtOf(b,'Your business'):[]},ok:M=>Story.bestStock()>=Story.stockNeed()},
  {t:'Sell $300 of goods in a single day (customers buy while you wait, work or sleep)',
  pg:M=>'$'+Math.round(Story.bestRev())+' / $300',tgt:()=>{const b=Biz.owned()[0];return b?Story.tgtOf(b,'Your business'):[]},ok:M=>Story.bestRev()>=300}],
 reward:{$:150},end:'The till rings. Stock, price, and people to buy: that is the whole trick.'},
{id:24,n:'Protection Offer',d:'A gang noticed your new business. They want a cut.',
 start(M){const f=Fac.F&&Fac.F.kings;Story.npcAt('dex','Dex',f&&f.hq,Story.spot(200,420))},
 steps:[{t:'Meet the man who wants a word (look for the ❗)',tgt:Story.pos2('dex','Dex'),ok:M=>{const p=Story.S.pos.dex;return !p||Math.hypot(p.x-plx(),p.y-ply())<90}},
  {t:'Decide: pay, refuse, or buy a rival\'s help (talk to him, press E)',tgt:Story.pos2('dex','Dex'),ok:M=>!!M.done}],
 fin(M){Story.release('dex')},
 reward:{$:100},end:'Whatever you chose, the street has noticed. In this city, nothing is free and nothing is forgotten.'},
{id:25,n:'Night Shift',d:'The best money is made when the city sleeps. Work the night, and stay on your feet.',
 steps:[{t:'Start a shift between 8pm and 5am (any job open at night: security, cleaner, taxi)',ok:M=>{const sh=Jobs.shift;if(sh&&(sh.t0>=20||sh.t0<5))M.ns=1;return !!M.ns}},
  {t:'Finish that shift (3+ tasks) without collapsing from exhaustion',ok:M=>!!M.nsdone}],
 ev(t,d,M){if(t==='shift'&&M.ns){if(PD.en>3)M.nsdone=1;else{toast('You were too exhausted. Rest, then try another night shift.');M.ns=0;Story.back(0)}}},
 reward:{$:120},end:'The city looks different at 3am. Quieter. Meaner. You made it through.'},
{id:26,n:'A Page From Vane',d:'Pages in hand. One last piece is hidden where a courier left it. Put them together.',
 start(M){const b=Story.vaultPick(M);if(b){M.bi=World.blds.indexOf(b);M.bitem='vane_page3';M.bmsg='You find a folded map fragment inside, marked with the crest.'}else M.nob=1},
 steps:[{t:'Go to the marked building (a courier hid the third page there)',tgt:()=>Story.tgtOf(Story.bld(Story.S.m.bi),'Hidden page'),ok:M=>M.nob?true:Pl.in===World.blds[M.bi]},
  {t:'Open the strongbox inside (press E)',ok:M=>!!M.box||M.nob},
  {t:'Get out and read the three pages together',ok:M=>!Pl.in}],
 fin(M){Story.S.f.clue1=1},
 reward:{$:300,rep:3},end:'Torn page, leaked pages, and a map fragment. Together they point to an old safehouse. That is the first real clue to where Vane hid the Ledger. Someone else is already moving toward it.'}];
Story.bestStock=function(){let best=0;for(const b of Biz.owned()){if(!b.stk||!b.tg)continue;const n=Object.keys(b.stk).filter(id=>b.tg[id]>0&&b.stk[id]>=b.tg[id]).length;if(n>best)best=n}return best};
Story.stockNeed=function(){let m=5;for(const b of Biz.owned())if(b.stk&&b.tg)m=Math.min(m,Object.keys(b.stk).filter(id=>b.tg[id]>0).length);return Math.max(1,m)};
Story.bestRev=function(){let best=0;for(const b of Biz.owned())best=Math.max(best,b.dr|0,b.lastRev|0);return best};
Story.ML=Story.A1.concat(Story.A2);
/* settings > Story > Mission select: jump to any mission (earlier ones count as done, later ones as not done) */
Story.jump=function(i){const m=this.ML[i];if(!m)return;if(!this.S||!this.S.on){this.reset();this.S.on=1}const S=this.S;
 S.done=this.ML.slice(0,i).map(q=>q.id);S.act1=i>=13?1:0;S.act2=i>=26?1:0;S.pend=0;this.killTail();
 if(i>=13&&!S.f.first)S.f.first='none';this.start(i);this.hud(true)};
