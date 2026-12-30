'use strict';
/* ===== STREET VENDORS: permanent carts with a person behind them, selling through the normal shop screen =====
   Four kinds: food, clothing, general and special (special adds an uncommon item now and then). Carts are placed after the world
   is generated, using only hash() (never the world's random generator), so older saves load unchanged.
   Each vendor is a real person (an NPC): you can talk to them, hit them, knock them out or rob them, and they flee or fight back.
   The people are added after the save baseline, so older saves still match; what you did to them is kept in VS.S.
   Saved: VS.S (stock, last restock, visits, upset-until and robbed time per vendor). Money goes through Eco, items through addItem. */
const VS={S:{}};
const Vend={list:[],open:null,lockUntil:0,cust:0,sold:{},RESTOCK:12,HOURS:[7,23],
 TYPE:{food:{n:'Food',c:'#c0392b',items:['food','soda','water','chips','coffee','meal','apple'],pick:5,qty:[3,6]},
  clothing:{n:'Clothing',c:'#8a4ab0',items:['cap','jacket','vest'],pick:3,qty:[1,2]},
  general:{n:'General goods',c:'#2c6fb5',items:['water','chips','flash','pills','scrap','fuelcan','repair','apple'],pick:5,qty:[2,4]},
  special:{n:'Curiosities',c:'#c9992a',items:['coffee','apple','flash','pills'],pick:3,qty:[1,3],rare:['key','medkit','knife','crowbar','vest','repair']}},
 NAMES:{food:['Benny\'s Hot Bites','Auntie Ro\'s Kitchen Cart','Kofi\'s Coffee Stop','Luca\'s Lunch Box','Mina\'s Street Eats','Old Pete\'s Snacks','Sunny Bowls','Dumpling Dan'],clothing:['Tilly\'s Threads','Marco\'s Caps & Coats','The Jacket Rack'],general:['Ivy\'s Odds & Ends','Sam\'s Sundries','Corner Kit','Dora\'s Handy Cart'],special:['The Curious Cart','Mister Vale\'s Finds','Nightjar Rarities']},
 /* a personality decides how a vendor talks */
 TALK:{cheery:{hi:['Hello, hello! Lovely to see you!','Come on over, friend!'],again:['You came back! I knew you would.','My favourite customer again!'],ad:'Fresh today! Come and see!'},
  gruff:{hi:['You buying, or just looking?','What do you want.'],again:['You again. Fine.','Same as last time, I suppose.'],ad:'Good stuff. No haggling.'},
  chatty:{hi:['Oh, hi! You will not believe the morning I have had.','Hey there! Seen the news?'],again:['Back so soon? Let me tell you what happened after you left.','I was just telling someone about you!'],ad:'Stop and chat! Buy something too!'},
  sales:{hi:['Best prices on this street, guaranteed!','You look like someone with taste.'],again:['A returning customer! I saved you the good ones.','Once you try my cart, you never leave.'],ad:'Deals! Deals! Deals!'},
  quiet:{hi:['Hello.','Take your time.'],again:['Good to see you again.','Hello again.'],ad:'...open...'}},
 data(v){let s=VS.S[v.vid];if(!s){s=VS.S[v.vid]={t:-999,q:{},v:0,n:0}}if(absT()-s.t>=this.RESTOCK||!Object.keys(s.q).length)this.restock(v,s);return s},
 /* what is on the cart: a few of this vendor's own goods; special carts sometimes add something uncommon */
 restock(v,s){const T=this.TYPE[v.type],h=k=>hash(v.x|0,v.y|0,k);s.t=absT();s.n=(s.n||0)+1;s.q={};
  const items=T.items.map((id,i)=>[h(700+i),id]).sort((a,b)=>a[0]-b[0]).slice(0,T.pick).map(a=>a[1]);
  items.forEach((id,i)=>{s.q[id]=T.qty[0]+Math.floor(hash(v.vid,s.n,710+i)*(T.qty[1]-T.qty[0]+1))});
  if(T.rare&&(s.n===1||hash(v.vid,s.n,731)<.6)){const id=T.rare[Math.floor(hash(v.vid,s.n,732)*T.rare.length)];s.q[id]=1;s.rare=id}else s.rare=null},
 price(v,id){const it=ITEMS[id],infl=it.type==='food'?Eco.ci():1,rep=PD.rep>=30?.95:PD.rep<=-30?1.1:1;return Math.max(1,Math.round(it.p*infl*v.mul*rep))},
 isOpen(){const h=Env.t;return h>=this.HOURS[0]&&h<this.HOURS[1]},
 /* ---- what the vendor says ---- */
 line(v){const s=this.data(v),T=this.TALK[v.mood],pick=a=>a[(s.v+v.vid)%a.length],out=[pick(s.v?T.again:T.hi)];
  if(PD.rep>=30)out.push('People speak well of you, so a little off the price.');else if(PD.rep<=-30)out.push('I have heard about you. You pay extra.');
  else if(Env.rain>.5)out.push(v.mood==='gruff'?'Rain. Great.':'Get under the awning, it is pouring!');else if(Env.t>=19)out.push('Long day. Nearly closing time.');else if(Env.fog>.4)out.push('Can hardly see the street in this fog.');else if(Env.t<10)out.push('Early start today, is it?');else if(Env.rain<.1)out.push('Nice day for it.');
  if(s.rare)out.push('I have something unusual in today: '+ITEMS[s.rare].n+'.');return out.join(' ')},
 /* ---- the shop screen ---- */
 person(v){return NPC.all[v.npc]},
 upset(v){return absT()<(this.data(v).angry||0)},
 /* at the cart and able to serve */
 present(v){const d=this.person(v);return!!d&&d.mode!=='down'&&d.hp>0&&!!d.fixed},
 use(v){if(!this.isOpen()){toast(v.name+' is closed. Carts trade '+this.HOURS[0]+':00 to '+this.HOURS[1]+':00.');return}
  if(this.upset(v)){toast(v.who+' will not serve you after what you did. Try again tomorrow.');return}
  const d=this.person(v);if(d&&d.on&&!this.present(v)){toast('Nobody is serving at the cart right now.');return}const s=this.data(v);this.say=this.line(v);s.v=(s.v||0)+1;this.open=v;shopO=v;show('shop')},
 buy(v,id){const now=Date.now();if(now<this.lockUntil)return false;const s=this.data(v),it=ITEMS[id];
  if(!(s.q[id]>0)){toast('Sold out');return false}const c=this.price(v,id);if(PD.money<c){toast('Not enough money (need $'+c+')');return false}
  if(!addItem(id,1)){toast('Inventory full');return false}Eco.spend(c,'Shop: '+it.n);s.q[id]--;this.lockUntil=now+350;this.sold[v.vid]=now;const d=this.person(v);if(d){d.em='💰';d.emt=1.2}invChanged();toast('Bought '+it.n+'  −$'+c+' from '+v.name);return true},
 draw(){const v=shopO,s=this.data(v),l=$('shopl');$('shopT').textContent=v.name;$('shopM').textContent=this.TYPE[v.type].n+' · Cash: $'+PD.money;l.innerHTML='';
  const q=document.createElement('p');q.className='sm';q.style.maxWidth='520px';q.textContent='"'+(this.say||'')+'"';l.appendChild(q);
  for(const id of Object.keys(s.q)){const it=ITEMS[id],n=s.q[id],c=this.price(v,id),r=document.createElement('div');r.className='row';
   r.innerHTML='<span style="display:flex;gap:12px;align-items:center;min-width:0"><span class="ico">'+it.i+'</span><span><b>'+it.n+(s.rare===id?' ★':'')+'</b><br><small>'+it.d+' · '+(n>0?n+' left':'sold out')+'</small></span></span>';
   const b=document.createElement('button');b.className='bsm pri';b.textContent='Buy $'+c;b.disabled=n<=0||PD.money<c;b.onclick=()=>{if(this.buy(v,id))this.draw()};r.appendChild(b);l.appendChild(r)}
  /* the shop screen already has its own Leave (Esc) button */},
 /* ---- the person behind each cart ---- */
 hire(o,h){const site=World.region[(o.y/TS|0)*W+(o.x/TS|0)],d=NPC.mk('shop',site,null,null),first=(/^(?:Auntie |Old |Mister )?([A-Z][a-z]+)'s/.exec(o.name)||[])[1]||FN[h(o.x,o.y,806)*FN.length|0];
  Object.assign(d,{vendor:o.vid,name:first+' '+LNM[h(o.x,o.y,807)*LNM.length|0],pers:['friendly','helpful','suspicious','brave','aggressive'][h(o.x,o.y,808)*5|0],cash:30+(h(o.x,o.y,809)*60|0),sc:['#d9534f','#4a9a6a','#e0a030','#4a6ab0','#a05a8a','#607078'][(o.vid-1)%6],fixed:1,r:0,on:false,x:o.x,y:o.y-7,face:'d'});
  o.npc=d.id;o.who=d.name},
 /* keep them at their cart: there while it is open and you are nearby, gone at night, back after a fright */
 staff(dt){const open=this.isOpen();for(const o of this.list){const d=this.person(o);if(!d)continue;
   if(!d.fixed){if(d.mode==='down'){d.calm=0;continue}d.calm=(d.calm||0)+dt;if(d.calm>20&&d.mode!=='chase'&&d.mode!=='talk'){d.fixed=1;d.calm=0;d.mode='norm';d.goal=null;d.path=null;d.em=null}else continue}
   if(d.mode==='down'||d.hp<=0){continue}
   const near=Math.hypot(o.x-plx(),o.y-ply())<460;
   if(!open){if(d.on&&d.mode!=='talk')NPC.off(d);continue}
   if(!d.on&&near){d.hp=d.max||d.hp;NPC.on(d,o.x,o.y-7)}
   if(d.on&&d.mode!=='talk'){d.x=o.x;d.y=o.y-7;d.face='d';d.mode='norm'}}},
 rob(v,d){const s=this.data(v),back=['Back',()=>topNode(d)];if(s.robbed&&absT()-s.robbed<24)return N('"You already cleaned me out!"',back);
  s.angry=absT()+24;d.fixed=0;d.calm=0;PD.rep=Math.max(-100,PD.rep-8);PD.heat=Math.max(PD.heat,2);try{Jail.add('burglary',d.id)}catch(e){}try{NPC.emit('threat',d.x,d.y,200,true,d)}catch(e){}
  if(d.pers==='aggressive'||d.pers==='brave'){NPC.hostile(d);return N('"Over my dead body!"',['Back off',()=>null])}
  s.robbed=absT();const n=d.cash||30;Eco.earn(n,'Robbery: '+v.name);try{NPC.scare(d,Pl.x,Pl.y,'😱')}catch(e){}return N('"Take it! Just take it and go!"\nYou got $'+n+'.',['Leave',()=>null])},
 talk(d){const v=this.list.find(o=>o.vid===d.vendor),leave=['Leave',()=>null];if(!v)return N('"..."',leave);
  if(this.upset(v))return N('"Get away from my cart! I have nothing to say to you."',leave);
  const s=this.data(v),back=['Back',()=>topNode(d)];
  return N(this.line(v),['Browse your goods',()=>{Dlg.close(true);this.use(v);return 0}],['How is business?',()=>N((s.v?'"Better now you are here. ':'"Slow, fast, you know how it is. ')+'We are open '+this.HOURS[0]+':00 to '+this.HOURS[1]+':00."',back)],['Demand their money',()=>this.rob(v,d)],leave)},
 /* ---- placing the carts ---- */
 spotOk(x,y){const tx=x/TS|0,ty=y/TS|0;if(tx<3||ty<3||tx>=W-3||ty>=H-3)return false;const good=t=>t===T.WALK||t===T.CONC;
  if(!good(World.tiles[ty*W+tx]))return false;if(!Disc.free(x,y,26,18))return false;/* room to stand in front, and not in a doorway */
  if(World.hit(x-6,y+4,12,8))return false;for(const b of World.blds){if(x+44>b.x*TS&&x-44<(b.x+b.w)*TS&&y+12>b.y*TS&&y-52<(b.y+b.h)*TS)return false;if(b.dc==null)continue;const dx=(b.x+b.dc)*TS+8,dy=(b.y+b.h)*TS;if(Math.abs(x-dx)<30&&y-dy>-20&&y-dy<34)return false}return true},
 near(x,y){for(let r=1;r<=12;r++)for(let k=0;k<16;k++){const px=(Math.floor((x+Math.cos(k*.3927)*r*TS)/TS))*TS+8,py=(Math.floor((y+Math.sin(k*.3927)*r*TS)/TS))*TS+13;if(this.spotOk(px,py))return[px,py]}return null},
 gen(){this.list=[];VS.S={};this.sold={};const sd=World.seed,h=(a,b,c)=>hash(a|0,b|0,c),C=[];
  /* bus stops (transport), fountains (public areas), shop doors (shopping streets) and other buildings */
  try{for(const s of Transport.stops)C.push({x:s.x+40,y:s.y,w:0})}catch(e){}
  for(const a of World.draw.values())for(const o of a)if(o.k==='fountain'&&!C.some(c=>c.f===o))C.push({x:o.x-46,y:o.y+4,w:1,f:o});
  for(const b of World.blds){if(b.ab||b.dc==null||b.hq||b.leg)continue;const t=World.sites[b.site].t;if(t!==0&&t!==1&&t!==4&&t!==5)continue;C.push({x:(b.x+b.dc+3)*TS+8,y:(b.y+b.h+1)*TS+13,w:b.biz?2:3})}
  C.sort((a,c)=>h(a.x,a.y,801)-h(c.x,c.y,801));
  const want=['food','general','food','clothing','food','special','general','food','clothing','food','general','special','food','clothing','food','general','special','food'],used={},moods=Object.keys(this.TALK),gap=30*TS;
  const add=c=>{if(this.list.length>=want.length||this.list.some(v=>Math.hypot(v.x-c.x,v.y-c.y)<gap))return false;const p=this.near(c.x,c.y);if(!p||this.list.some(v=>Math.hypot(v.x-p[0],v.y-p[1])<gap))return false;
   const i=this.list.length,type=want[i],n=used[type]=(used[type]||0)+1,o=World.addProp('vendor',p[0],p[1],i);
   Object.assign(o,{vid:i+1,type,name:this.NAMES[type][(n-1)%this.NAMES[type].length],mood:moods[(i+(h(p[0],p[1],802)*5|0))%moods.length],mul:.95+h(p[0],p[1],803)*.3,biz:'market'});this.list.push(o);this.hire(o,h);return true};
  /* first spread them over the different kinds of place, then fill up */
  for(const w of[0,1,2,3]){let k=0;for(const c of C)if(c.w===w&&k<5&&add(c))k++}for(const c of C)add(c)},
 /* ---- customers now and then ---- */
 update(dt){this.staff(dt);this.cust-=dt;if(this.cust>0)return;this.cust=(9+Math.random()*10)*(typeof Weather!=='undefined'?Weather.foot():1);if(!this.isOpen()||Env.rain>.65)return;
  const v=this.list.find(o=>Math.hypot(o.x-plx(),o.y-ply())<420);if(!v)return;const d=NPC.act.find(d=>d.mode==='norm'&&d.type==='civ'&&!d.fixed&&Math.hypot(d.x-v.x,d.y-v.y)<170);if(!d)return;
  try{NPC.toward(d,v.x+(Math.random()<.5?-6:6),v.y+14,v.type==='food'?'🍔':'🛍',20,30)}catch(e){}this.sold[v.vid]=Date.now()+2500}};
INTER.add('vendor');HB.vendor=[20,6];
AC.vendor=o=>({n:o.name+' · '+Vend.TYPE[o.type].n,a:[E_(Vend.isOpen()?'Shop':'Closed',()=>Vend.use(o))]});
DR.vendor=function(g,o,t){const x=Math.round(o.x),y=Math.round(o.y),T=Vend.TYPE[o.type],open=Vend.isOpen(),R=(c,a,b,w,h)=>{g.fillStyle=c;g.fillRect(a,b,w,h)};
 R('rgba(0,0,0,.28)',x-13,y-2,26,4);
 /* awning on two poles; the vendor is a separate person standing behind the cart */
 if(open){R('#555',x-11,y-34,1,24);R('#555',x+10,y-34,1,24);for(let i=0;i<6;i++)R(i%2?'#f2f0e6':T.c,x-12+i*4,y-36,4,5);for(let i=0;i<6;i++)R(i%2?'#f2f0e6':T.c,x-11+i*4,y-31,2,2)}
 /* the cart */
 R('#7a5a38',x-11,y-12,22,9);R('#a07c50',x-12,y-14,24,3);R(T.c,x-9,y-10,18,4);R('#111',x-9,y-3,4,3);R('#111',x+5,y-3,4,3);R('#999',x-8,y-2,2,1);R('#999',x+6,y-2,2,1);
 if(open){const goods=o.type==='food'?['#e0a040','#c94030','#6fb04a','#e8d890']:o.type==='clothing'?['#3a6aa8','#6b4a2a','#3a4a5a','#a04060']:o.type==='general'?['#9fd3f0','#d49a20','#c8c8c8','#5a8a5a']:['#d4af37','#8a5ac0','#50b0a0','#c06030'];
  for(let i=0;i<4;i++)R(goods[i],x-9+i*5,y-17,3,3);
  if(o.type==='food'&&(t*3|0)%3){R('rgba(255,255,255,.45)',x-8,y-20-((t*6|0)%3),1,2);R('rgba(255,255,255,.3)',x-6,y-23-((t*4|0)%3),1,2)}}
 else R('#4a5560',x-11,y-17,22,5);
};
{const oa=AC.npc;AC.npc=function(d){const r=oa.apply(this,arguments);if(d&&d.vendor&&r){const v=Vend.list.find(o=>o.vid===d.vendor);if(v)r.n=d.name+' · '+v.name}return r}}
{const ot=topNode;topNode=function(d){return d&&d.vendor?Vend.talk(d):ot(d)}}
/* hurting a vendor frees them to run or fight, and they remember it for a day */
{const oh=NPC.hurt;NPC.hurt=function(d,dmg){if(d&&d.vendor){const v=Vend.list.find(o=>o.vid===d.vendor);if(v){Vend.data(v).angry=absT()+24}d.fixed=0;d.calm=0}return oh.apply(this,arguments)}}
{const os=NPC.sched;NPC.sched=function(d,h){if(d.vendor)return h>=Vend.HOURS[0]&&h<Vend.HOURS[1]?'stand':'off';return os.apply(this,arguments)}}
{const od=drawShop;drawShop=function(){if(shopO&&shopO.k==='vendor')return Vend.draw();return od.apply(this,arguments)}}
{const og=genWorld;genWorld=function(){const r=og.apply(this,arguments);try{Vend.gen()}catch(e){console.warn('vendors',e)}return r}}
{const ou=Legal.update;Legal.update=function(dt){try{Vend.update(dt)}catch(e){console.warn('vendors',e)}return ou.apply(this,arguments)}}
Save.ROOTS.push(['VS',()=>VS]);
