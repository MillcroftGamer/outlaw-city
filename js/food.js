'use strict';
/* ===== RESTAURANTS & FOOD: turns every Diner building into one of eight kinds of eatery, each with its own name,
   look, interior, hours, menu and staff; adds counter and table ordering, eating, and phone delivery.
   The buildings stay biz 'restaurant', so the diner job, story steps, ownership and the old shop counter still work. */
const FDS={S:null};
/* ---------- food and drink. p:0 means it can never be sold back; the menu price lives in FCOST ---------- */
const FCOST={food:8,water:2,soda:4,coffee:4,meal:14,sandwich:9,soup:9,juice:4,bread:4};
{const A=(id,n,i,cost,d,fx,drink)=>{ITEMS[id]=Object.assign({id,n,i,c:drink?'#3a8ad8':'#d8a050',type:'food',cat:drink?'drink':'food',max:8,p:0,d},fx);FCOST[id]=cost};
 A('f_cheese','Cheeseburger','🍔',10,'A burger with a slab of melted cheese.',{hu:38,st:10});
 A('f_chickb','Chicken Burger','🍔',10,'Crispy chicken, mayo and lettuce.',{hu:36,st:14});
 A('f_double','Double Stack','🍔',14,'Two patties. Heavy going.',{hu:52,st:16});
 A('f_nuggets','Chicken Nuggets','🍗',6,'Six of them, with a dip.',{hu:20,st:6});
 A('f_fries','Fries','🍟',4,'Hot, salted chips.',{hu:15,st:6});
 A('f_hotdog','Hot Dog','🌭',5,'Onions and mustard.',{hu:22,st:4});
 A('f_fried','Fried Chicken','🍗',11,'A box of crunchy pieces.',{hu:42,heal:6});
 A('f_taco','Taco','🌮',6,'Spiced beef in a shell.',{hu:20,st:8});
 A('f_burrito','Burrito','🌯',10,'Wrapped tight and stuffed full.',{hu:44,st:10});
 A('f_salad','Garden Salad','🥗',9,'Crisp greens. Good for you.',{hu:22,th:12,heal:14});
 A('f_pasta','Tomato Pasta','🍝',13,'A big bowl of pasta.',{hu:48,heal:8});
 A('f_rice','Chicken Rice Bowl','🍚',12,'Rice, chicken and vegetables.',{hu:50,th:4,heal:6});
 A('f_fish','Fish and Chips','🐟',13,'Battered fish and a pile of chips.',{hu:54,st:8});
 A('f_pancake','Pancakes','🥞',9,'A short stack with syrup.',{hu:32,st:16});
 A('f_fryup','Full Breakfast','🍳',14,'Eggs, sausages, beans and toast.',{hu:58,heal:10,st:20});
 A('f_eggs','Eggs on Toast','🍳',8,'Simple and filling.',{hu:30,st:12});
 A('f_steak','Fillet Steak','🥩',36,'Cooked exactly how you like it.',{hu:66,heal:30,st:35,en:8});
 A('f_seabass','Sea Bass','🐠',32,'With butter and greens.',{hu:55,th:6,heal:28,st:22});
 A('f_risotto','Truffle Risotto','🍲',26,'Rich and slow-cooked.',{hu:56,heal:18,st:14});
 A('f_oysters','Oyster Platter','🦪',28,'Half a dozen on ice.',{hu:26,th:8,heal:20,st:30,en:10});
 A('f_tiramisu','Tiramisu','🍰',11,'Coffee-soaked dessert.',{hu:20,st:14,en:8});
 A('f_croissant','Croissant','🥐',4,'Butter and flakes.',{hu:16,st:6});
 A('f_bagel','Filled Bagel','🥯',6,'Cream cheese and more.',{hu:24,st:8});
 A('f_donut','Donut','🍩',3,'Glazed, with sprinkles.',{hu:12,st:10});
 A('f_cookie','Cookie','🍪',2,'Still warm.',{hu:8,st:6});
 A('f_cake','Cake Slice','🍰',5,'A generous slice.',{hu:18,st:12});
 A('f_muffin','Muffin','🧁',4,'Blueberry.',{hu:15,st:9});
 A('f_loaf','Fresh Sourdough','🥖',7,'Baked this morning.',{hu:34,st:8});
 A('f_ice','Ice Cream','🍨',4,'Two scoops.',{hu:10,th:8,st:8});
 A('f_oj','Orange Juice','🍊',5,'Freshly squeezed.',{th:32,st:8},1);
 A('f_aj','Apple Juice','🍏',5,'Cold and clear.',{th:32,st:6},1);
 A('f_tea','Tea','🍵',3,'A proper pot.',{th:22,en:8},1);
 A('f_latte','Latte','☕',5,'Milky coffee with art on top.',{hu:4,th:16,en:15},1);
 A('f_shake','Milkshake','🥤',6,'Thick enough to stand a straw in.',{hu:14,th:20,st:10},1);
 A('f_energy','Energy Drink','⚡',6,'Jolts you awake.',{th:16,st:25,en:28},1);
 A('f_mint','Sparkling Mint Cooler','🍸',9,'House mocktail.',{th:40,st:12,en:6},1);
 for(const[id,n,c,hu]of[['marg','Margherita',4,18],['pepp','Pepperoni',5,22],['vegi','Veggie',5,19],['meat','Meat Feast',6,26],['bbq','BBQ Chicken',6,25]])A('f_pz_'+id,n+' Slice','🍕',c,'A slice of '+n+' pizza.',{hu,st:5});}
const FPIZZAS=['f_pz_marg','f_pz_pepp','f_pz_vegi','f_pz_meat','f_pz_bbq'];
const FSIZE=[['Small',4],['Medium',6],['Large',8]];
const FTOP=[['cheese','Extra cheese',2],['mush','Mushrooms',1],['pepper','Peppers',1],['jala','Jalapeños',1]];
/* ---------- venue kinds. cats: [category, item ids]. lim = limited-time special. service = a waiter comes to your table ---------- */
const FV={
 fast:{n:'Fast Food',ic:'🍟',col:'#e0482a',h:[7,26],roof:'#c8281e',wall:'#f0dca0',floor:'tile',size:[14,10],deliver:1,
  names:['Zip Snacks','QuickBite Express','Grab & Go','Turbo Tucker','Snack Rocket','Hurry Curry Fries'],
  cats:[['Mains',['food','f_chickb','f_nuggets','f_hotdog','f_taco','f_burrito']],['Sides & sweets',['f_fries','f_ice','f_donut']],['Drinks',['soda','f_shake','water','f_energy']]],lim:'f_double'},
 burger:{n:'Burger Joint',ic:'🍔',col:'#d8801c',h:[11,24],roof:'#8a3a1a',wall:'#c88a50',floor:'wood',size:[14,11],deliver:1,
  names:['Big Sizzle Burgers','Patty Wagon','The Greasy Crown','Stacked','Char & Bun','Moo Lane'],
  cats:[['Burgers',['food','f_cheese','f_chickb','f_double']],['Sides',['f_fries','f_nuggets','f_salad']],['Drinks & desserts',['soda','f_shake','f_aj','water','f_ice']]],lim:'f_fried'},
 pizza:{n:'Pizzeria',ic:'🍕',col:'#2f9a4a',h:[12,26],roof:'#2a7a3a',wall:'#e8d8b0',floor:'tile',size:[14,11],deliver:1,service:1,
  names:['Slice of Life','Il Forno Rosso','Crust Fund','Dough Re Mi','Vesuvio Pies','The Leaning Slice'],
  cats:[['Slices',FPIZZAS],['Whole pizzas',FPIZZAS],['Sides & drinks',['f_salad','f_pasta','soda','f_oj','water','f_tiramisu']]],lim:'f_fried'},
 cafe:{n:'Café',ic:'☕',col:'#8a5a3a',h:[7,20],roof:'#6a4a32',wall:'#d8c4a0',floor:'wood',size:[13,10],
  names:['Bean There','The Daily Grind','Moonlight Café','Corner Cup','Steam & Stories','Little Robin'],
  cats:[['Coffee & tea',['coffee','f_latte','f_tea']],['Pastries',['f_croissant','f_muffin','f_cookie','f_cake','f_bagel']],['Light bites',['sandwich','soup','f_oj','water']]],lim:'f_tiramisu'},
 diner:{n:'Diner',ic:'🥞',col:'#2a8ab8',h:[6,23],roof:'#1f6a92',wall:'#cfe0e4',floor:'tile',size:[14,11],deliver:1,service:1,
  names:['Rosie’s Griddle','The Blue Plate','Lucky Seven Diner','Route Stop Diner','Sunny Side','Maple Booth'],
  cats:[['Breakfast',['f_fryup','f_pancake','f_eggs','f_bagel']],['All day',['meal','food','sandwich','soup','f_fish']],['Drinks & pie',['coffee','f_tea','f_oj','f_shake','water','f_cake']]],lim:'f_hotdog'},
 family:{n:'Family Restaurant',ic:'🍝',col:'#b85a9a',h:[11,22],roof:'#8a3a6a',wall:'#e8cfc0',floor:'carpet',size:[16,12],deliver:1,service:1,
  names:['The Olive Table','Gather Round','Homestead Kitchen','Harvest Family Grill','Mama Jo’s','Six Chairs'],
  cats:[['Mains',['meal','f_pasta','f_rice','f_fish','f_fried','f_salad']],['Children & sides',['f_nuggets','f_fries','bread','soup']],['Desserts & drinks',['f_ice','f_cake','soda','f_aj','f_oj','water']]],lim:'f_risotto'},
 bakery:{n:'Bakery',ic:'🥐',col:'#d8a838',h:[6,19],roof:'#b8862a',wall:'#f0dcb8',floor:'wood',size:[12,10],
  names:['Golden Crust','The Rolling Pin','Flour Power','Butter Lane Bakery','Rise & Shine','Sugar Loaf'],
  cats:[['Fresh baked',['f_loaf','bread','f_croissant','f_bagel']],['Sweet',['f_donut','f_cookie','f_muffin','f_cake']],['Drinks',['coffee','f_tea','juice','water']]],lim:'sandwich'},
 fine:{n:'Fine Dining',ic:'🍷',col:'#8a6ad8',h:[12,24],roof:'#3a2a5a',wall:'#4a3a5a',floor:'carpet',size:[15,11],service:1,
  names:['Maison Verdant','The Gilded Fork','Aurelio’s','Lumière','The Velvet Table','Sterling Room'],
  cats:[['Starters',['f_oysters','soup','f_salad']],['Mains',['f_steak','f_seabass','f_risotto']],['Dessert & drinks',['f_tiramisu','f_mint','coffee','water']]],lim:'f_pasta'}};
const FORDER=['fast','burger','pizza','cafe','diner','family','bakery','fine'];
/* ---------- what people say ---------- */
const FSAY={
 greet:['Welcome in!','Hello there. Sit anywhere.','Hi! Be right with you.','Good to see you.','Come in, come in!','Afternoon. Hungry?','Hey! Fresh batch just up.','Evening. Table for one?'],
 cashier:['What can I get you?','The special is worth it today.','Eat here or take away?','We are nearly out of the good sauce.','Cash is fine. Smiles are free.','Take your time with the menu.'],
 chef:['Order up!','Careful, hot pan.','Who took my ladle?','Two minutes on that.','Needs more salt.','Behind you!'],
 waiter:['Ready to order?','Enjoy your meal.','Can I top that up?','Mind the plate, it is warm.','Right away.','Everything alright here?'],
 guest:['This is really good.','I come here every week.','Did you hear the sirens last night?','Save room for dessert.','Rent went up again.','My cousin swears by the soup.','Too much pepper.','We should do this more often.','Have you tried the new place?','I skipped breakfast for this.','The weather has been strange.','Do not look now, but that one is staring.'],
 near:['Excuse me.','Hm? Oh, hi.','That seat is free, if you want.','You look hungry.','Nice jacket.','Try the special.']};
const pickA=a=>a[Math.random()*a.length|0];
/* ---------- the module ---------- */
const Food={list:[],actors:[],cart:[],V:null,tab:0,size:1,tops:{},mode:'counter',courier:{},anim:null,
 fresh(){return{meal:null,orders:[],n:0}},
 S(){return FDS.S||(FDS.S=this.fresh())},
 kind(b){return b&&b.food&&b.biz==='restaurant'&&!b.ab?FV[b.food]:null},
 /* every restaurant gets a kind (all eight show up, spread over the map) and a name of its own */
 gen(){this.list=[];const all=World.blds.map((b,i)=>[b,i]).filter(([b])=>b.biz==='restaurant'&&!b.ab&&b.dc!=null).sort((a,c)=>(a[0].site-c[0].site)||(hash(a[0].x,a[0].y,981)-hash(c[0].x,c[0].y,981)));
  const used={};all.forEach(([b],k)=>{const id=FORDER[k%FORDER.length],V=FV[id];used[id]=(used[id]|0);b.food=id;
   if(!b.hq&&!b.hn){const nm=V.names[used[id]%V.names.length];b.hn=used[id]<V.names.length?nm:nm+' '+(World.sites[b.site].n.split(' ')[0]);used[id]++}
   b.hrs=V.h.slice();b.awn=1;b.roof=V.roof;b.wall=V.wall;this.list.push(b)})},
 special(b){const V=this.kind(b),ids=[...new Set(V.cats.flatMap(c=>c[1]))];return ids[hash(b.x+Ev.day,b.y,983)*ids.length|0]},
 limited(b){return hash(b.x,b.y+Math.floor(Ev.day/3),985)<.55?this.kind(b).lim:null},
 /* price of one, after the day's special or an offer the existing discount system is running here */
 price(b,id){const base=FCOST[id]*Eco.ci()*(b.site!=null?Eco.siteCond(b.site).w:1);
  const full=Math.max(1,Math.round(b.own?base*(b.mk||1):NPC.price(b,base)));let now=full,tag='';
  if(!b.own&&id===this.special(b)){now=Math.max(1,Math.round(full*.8));tag='Today’s special'}
  else if(!b.own){try{const d=Deals.pct(b,id);if(d&&d.now<d.was){now=Math.max(1,Math.round(full*(d.now/d.was)));tag=Deals.label(d.o)}}catch(e){}}
  return{now,full,tag}},
 /* ---------- cart ---------- */
 key(id,n,top){return id+'|'+n+'|'+top.join('.')},
 line(b,id,whole){const top=whole?FTOP.map(t=>t[0]).filter(t=>this.tops[t]):[],n=whole?FSIZE[this.size][1]:1,p=this.price(b,id);
  const unit=whole?Math.round(p.now*n*.85)+Math.round(top.reduce((a,t)=>a+FTOP.find(x=>x[0]===t)[2],0)*Eco.ci()):p.now;
  return{key:this.key(id,whole?n:0,top),id,n,top,whole:!!whole,unit,name:whole?FSIZE[this.size][0]+' '+ITEMS[id].n.replace(' Slice','')+' Pizza':ITEMS[id].n,tag:p.tag}},
 add(l,d){let c=this.cart.find(x=>x.key===l.key);if(!c){if(d<0)return;this.cart.push(c=Object.assign({qty:0},l))}
  c.qty=Math.max(0,Math.min(12,c.qty+d));if(!c.qty)this.cart.splice(this.cart.indexOf(c),1)},
 total(){return this.cart.reduce((a,c)=>a+c.unit*c.qty,0)},
 units(lines){const o=[];for(const c of lines)for(let i=0;i<c.qty;i++)o.push({id:c.id,n:c.n,top:c.top});return o},
 /* would everything fit in the bag? */
 fits(units){const inv=PD.inv.map(s=>s?{id:s.id,n:s.n,top:s.top}:null);for(const u of units){let left=u.n;const max=ITEMS[u.id].max;
   if(!u.top.length)for(const s of inv){if(left&&s&&s.id===u.id&&!s.top&&s.n<max){const k=Math.min(left,max-s.n);s.n+=k;left-=k}}
   while(left>0){const i=inv.indexOf(null);if(i<0)return false;const k=Math.min(left,max);inv[i]={id:u.id,n:k,top:u.top.length?u.top:undefined};left-=k}}return true},
 give(u){if(!u.top.length)return addItem(u.id,u.n);const i=PD.inv.indexOf(null);if(i<0)return addItem(u.id,u.n);PD.inv[i]={id:u.id,n:u.n,top:u.top.slice()};invChanged();return true},
 /* take the money, tell the rest of the game about the sale */
 charge(b,total,id){if(PD.money<total){toast('Not enough cash: you need $'+total+'.');return false}if(!Eco.spend(total,'Food: '+bName(b)))return false;
  if(!b.own){if(b.till!=null)b.till+=total;if(typeof SR!=='undefined')SR.shopped(SR.bkey(b),total)}Eco.sale(b,total);
  try{Story.ev('buy',{b,id})}catch(e){}
  try{for(const c of this.cart){const d=Deals.pct(b,c.id);if(d&&c.tag===Deals.label(d.o))Deals.use(d.o)}}catch(e){}
  return true},
 confirm(here){const b=this.V;if(!this.cart.length){toast('Your order is empty.');return false}if(!NPC.open(b)){toast(bName(b)+' is closed (open '+hrsTxt(b)+')');return false}
  const units=this.units(this.cart),total=this.total(),bites=units.reduce((a,u)=>a+u.n,0);
  if(here){if(bites>8){toast('That is too much for one sitting. Take it away instead.');return false}if(this.S().meal){toast('Finish what is on your table first.');return false}}
  if(!this.fits(units)){toast('Your inventory cannot hold all of that.');return false}
  if(!this.charge(b,total,this.cart[0].id))return false;
  this.cart=[];this.close();
  if(here)this.sitDown(b,units);else{for(const u of units)this.give(u);toast('🛍 Order bought for $'+total+'. It is in your inventory.')}
  return true},
 /* ---------- menu screen ---------- */
 open(b,mode){const V=this.kind(b);if(!V)return;if(!NPC.open(b)){toast(bName(b)+' is closed (open '+hrsTxt(b)+')');return}
  if(this.V!==b){this.cart=[];this.tab=0;this.tops={};this.size=1}this.V=b;this.mode=mode||'counter';if(b.food==='diner'&&this.tab===0&&Env.t>=12&&!this.cart.length)this.tab=1;show('food')},
 close(){if(state==='food')show('play')},
 draw(){const b=this.V,V=this.kind(b),el=(t,c,h,p)=>{const x=document.createElement(t);if(c)x.className=c;if(h!=null)x.innerHTML=h;p.appendChild(x);return x},btn=(t,f,c,p)=>{const x=el('button',c||'bsm',t,p);x.onclick=()=>{f();if(state==='food')this.draw()};return x};
  if(!V)return this.close();$('foodT').textContent=V.ic+' '+bName(b);$('foodM').textContent=V.n+'  ·  Cash: $'+PD.money+'  ·  Open '+hrsTxt(b)+(NPC.open(b)?'':'  ·  CLOSED');
  const tabs=$('foodtabs');tabs.innerHTML='';V.cats.forEach(([n],i)=>btn(n,()=>{this.tab=i},'bsm'+(this.tab===i?' pri':''),tabs));
  const l=$('foodl'),top=l.scrollTop;l.innerHTML='';const[cat,ids]=V.cats[this.tab],whole=cat==='Whole pizzas';
  if(b.food==='diner'&&cat==='Breakfast'&&Env.t>=12)el('p','sm','Breakfast is served until 12:00.',l);
  if(whole){const o=el('div','fopts','',l);FSIZE.forEach(([n,s],i)=>btn(n+' ('+s+' slices)',()=>{this.size=i},'bsm'+(this.size===i?' pri':''),o));
   const t=el('div','fopts','',l);for(const[id,n,p]of FTOP)btn((this.tops[id]?'✓ ':'')+n+' +$'+Math.round(p*Eco.ci()),()=>{this.tops[id]=!this.tops[id]},'bsm'+(this.tops[id]?' pri':''),t)}
  const lim=this.limited(b),all=ids.concat(lim&&this.tab===0&&!ids.includes(lim)?[lim]:[]);
  for(const id of all){const it=ITEMS[id],ln=this.line(b,id,whole),have=(this.cart.find(c=>c.key===ln.key)||{}).qty||0,off=b.food==='diner'&&cat==='Breakfast'&&Env.t>=12;
   const r=el('div','row','<span class="fr"><span class="ico">'+it.i+'</span><span><b>'+ln.name+'</b>'+(id===lim&&!whole?' <em>Limited time</em>':'')+(ln.tag?' <em>'+ln.tag+'</em>':'')+'<br><small>'+it.d+'<br>'+Surv.fx(it)+(whole?' (per slice)':'')+'</small></span></span>',l),q=el('span','fq','',r);
   el('b',null,'$'+ln.unit,q);const m=btn('−',()=>this.add(ln,-1),'bsm',q);m.disabled=!have;el('b','fn',have,q);const p=btn('+',()=>this.add(ln,1),'bsm',q);p.disabled=off}
  l.scrollTop=top;
  const c=$('foodc');c.innerHTML='';if(!this.cart.length)el('p','sm','Your order is empty. Use + to add something.',c);
  for(const x of this.cart)el('div','fline','<span>'+x.qty+' × '+x.name+(x.top.length?' <small>+ '+x.top.map(t=>FTOP.find(f=>f[0]===t)[1].toLowerCase()).join(', ')+'</small>':'')+'</span><b>$'+x.unit*x.qty+'</b>',c);
  const t=this.total();el('div','fline tot','<span>Total</span><b>$'+t+'</b>',c);
  const f=el('div','fopts','',c),go=(n,h)=>{const x=btn(n,()=>this.confirm(h),'bsm pri',f);x.disabled=!this.cart.length||t>PD.money};
  go('Eat here',true);go('Take away',false);btn('Clear',()=>{this.cart=[]},'bsm',f);btn('Close',()=>this.close(),'bsm',f);
  if(t>PD.money)el('p','sm fwarn','You cannot afford this order yet.',c)},
 /* ---------- sitting and eating at a table ---------- */
 chairs(){return Int.o.filter(o=>o.k==='chair'&&o.tb)},
 taken(ch){return Int.o.some(o=>o.k==='ipn'&&Math.hypot(o.px.x-(ch.x+4),o.px.y-ch.sy)<9)||this.actors.some(a=>a.seat===ch)},
 freeChair(tb){const L=this.chairs().filter(c=>(!tb||c.tb===tb)&&!this.taken(c));if(!L.length)return null;return L.sort((a,c)=>Math.hypot(a.x-Pl.x,a.y-Pl.y)-Math.hypot(c.x-Pl.x,c.y-Pl.y))[0]},
 sit(ch){if(!ch){toast('No free seat there.');return false}if(this.taken(ch)){toast('Someone is sitting there.');return false}Int.sit(ch);return true},
 sitDown(b,units){const ch=Pl.sit&&Pl.sit.ch?Pl.sit.ch:this.freeChair();const m=this.S().meal={bi:World.blds.indexOf(b),items:units,t:0,bite:0,served:0};
  if(!ch||!this.sit(ch)){for(const u of units)this.give(u);this.S().meal=null;toast('No free seats: your order was bagged up.');return}
  m.wait=this.kind(b).service?99:2.2;const w=this.actors.find(a=>a.role==='waiter');
  if(w){w.task='serve';w.ch=ch;w.path=this.route(w,{x:ch.x+(ch.x>w.x?-12:20),y:ch.sy})}else m.wait=2.2;
  toast(w?'Your order is in. The waiter will bring it over.':'Your order is in. It will be ready in a moment.')},
 /* eat something you already have, at a table */
 fromBag(){const L=PD.inv.map((s,i)=>[s,i]).filter(([s])=>s&&ITEMS[s.id].type==='food'&&(ITEMS[s.id].hu||ITEMS[s.id].th));
  if(!L.length){toast('You have nothing to eat or drink.');return}if(this.S().meal){toast('Finish what is on your table first.');return}
  panel('Your bag','What would you like to eat here?',L.slice(0,7).map(([s,i])=>[ITEMS[s.id].i+' '+ITEMS[s.id].n+' ×'+s.n,()=>{const x=PD.inv[i];if(!x)return null;const u={id:x.id,n:1,top:x.top||[]};if(--x.n<=0)PD.inv[i]=null;invChanged();show('play');
    this.S().meal={bi:World.blds.indexOf(Pl.in),items:[u],t:0,bite:0,wait:0,served:1};return null}]).concat([['Never mind',()=>null]]))},
 /* one serving: the full effect, even if you were not very hungry, plus a little for each topping */
 apply(u){const it=ITEMS[u.id],c=(v,a)=>Math.min(a,v);PD.hun=c(PD.hun+(it.hu||0)+(u.top||[]).length*2,100);PD.thi=c(PD.thi+(it.th||0),100);PD.hp=c(PD.hp+(it.heal||0),PD.max);PD.st=c(PD.st+(it.st||0),PD.smax);PD.en=c(PD.en+(it.en||0),100);
  if(it.ret)addItem(it.ret,1);Surv.hudBars(true)},
 /* stood up, left, or loaded a save: what is left goes into the bag */
 packUp(msg){const m=this.S().meal;if(!m)return;this.S().meal=null;let lost=0;for(const u of m.items){for(let k=0;k<u.n;k++)if(!this.give({id:u.id,n:1,top:u.top||[]}))lost++}if(msg)toast(lost?'You bagged up what you could.':msg)},
 tickMeal(dt){const m=this.S().meal;if(!m)return;const here=Pl.in&&World.blds.indexOf(Pl.in)===m.bi;
  if(!here||!Pl.sit){this.packUp('You take the rest of your food with you.');return}
  if(m.wait>0){m.wait-=dt;const w=this.actors.find(a=>a.role==='waiter');if(w&&w.task==='serve'&&!w.path.length){m.wait=0;w.say=['Here you go. Enjoy!',2.2];w.task='back';w.path=this.route(w,w.home)}else if(m.wait>0)return;
   if(!m.served){m.served=1;if(!w)toast('Your food is here.')}}
  const u=m.items[0];if(!u){this.S().meal=null;return}
  m.t+=dt;Pl.use=Math.max(Pl.use,.1);
  if(m.t>=.75){m.t=0;m.bite++;if(m.bite>=3){m.bite=0;this.apply(u);const it=ITEMS[u.id];toast(it.n+': '+Surv.fx(it));if(--u.n<=0)m.items.shift();if(!m.items.length){this.S().meal=null;toast('You finish your meal. That hit the spot.')}}}},
 /* ---------- staff and customers ---------- */
 look(i,over){const P=NPC.all.filter(d=>d.type==='civ'),d=P.length?P[(i>>>0)%P.length]:NPC.all[0];
  return Object.assign({},d,{type:'civ',mode:'norm',vx:0,vy:0,anim:0,face:'d',near:false,em:null,id:(i%97)|0},over)},
 actor(role,x,y,i,over){const a={role,x,y,home:{x,y},path:[],task:'idle',t:1+Math.random()*3,say:null,d:this.look(i,over),seat:null};this.actors.push(a);return a},
 /* walk along the aisle beside the counter, then across */
 route(a,to){const ax=92;return[{x:ax,y:a.y},{x:ax,y:to.y},{x:to.x,y:to.y}]},
 populate(b){this.actors=[];const V=this.kind(b);if(!V||!NPC.open(b))return;const s=Math.floor(hash(b.x,b.y,990)*200);
  this.actor('chef',62,50,s+1,{sc:'#f2f2f2',pc:'#3a3a44'});
  if(V.service)this.actor('waiter',92,88,s+2,{sc:'#22222a',pc:'#22222a'});
  const h=Env.t,busy=(h>=7&&h<10)||(h>=12&&h<14)||(h>=18&&h<21),n=busy?3:h>=22||h<7?1:2;
  for(let i=0;i<n;i++){const ch=this.freeChair();if(!ch)break;const free=this.chairs().filter(c=>!this.taken(c));const c=free[(hash(b.x,b.y+i,991+(h|0))*free.length)|0];
   const a=this.actor('guest',c.x+4,c.sy,s+10+i*7);a.seat=c;a.task='eat';a.d.face=c.face;a.t=8+i*9+Math.random()*10}
  if(Int.kpOn)this.greet=1.2},
 tickActors(dt){const b=Pl.in,V=b&&this.kind(b);if(!V){this.actors=[];return}
  if(this.greet>0&&(this.greet-=dt)<=0){const c=this.actors.find(a=>a.role==='waiter')||this.actors.find(a=>a.role==='chef');if(c)c.say=[pickA(FSAY.greet),2.6]}
  for(let i=this.actors.length-1;i>=0;i--){const a=this.actors[i],d=a.d;if(a.say&&(a.say[1]-=dt)<=0)a.say=null;
   if(a.path.length){const p=a.path[0],dx=p.x-a.x,dy=p.y-a.y,L=Math.hypot(dx,dy),st=34*dt;
    if(L<=st){a.x=p.x;a.y=p.y;a.path.shift()}else{a.x+=dx/L*st;a.y+=dy/L*st;d.face=NPC.fdir(dx,dy)}
    d.vx=a.path.length?34:0;d.anim+=dt;continue}
   d.vx=0;
   if(Math.hypot(Pl.x-a.x,Pl.y-a.y)<24&&!a.say&&(a.hush||0)<=0&&Math.random()<dt*.7){a.say=[pickA(a.role==='waiter'?FSAY.waiter:a.role==='chef'?FSAY.chef:FSAY.near),2.2];a.hush=14}
   a.hush=(a.hush||0)-dt;a.t-=dt;
   if(a.role==='chef'){if(a.t<=0){a.t=3+Math.random()*4;a.spot=!a.spot;a.path=[{x:a.spot?24:62,y:50}];if(Math.random()<.3)a.say=[pickA(FSAY.chef),2]}else d.face='u'}
   else if(a.role==='waiter'){if(a.task==='idle'&&a.t<=0){a.t=7+Math.random()*8;const g=this.actors.filter(x=>x.role==='guest'&&x.task==='eat'&&!x.path.length);if(g.length){const x=pickA(g);a.task='visit';a.path=this.route(a,{x:x.x+(x.x>a.x?-13:13),y:x.y})}}
     else if(a.task==='visit'){a.say=[pickA(FSAY.waiter),2];a.task='back';a.path=this.route(a,a.home)}else if(a.task==='back'){a.task='idle';d.face='d'}}
   else{ /* guests: eat and chat, pay and leave; a new one comes in, orders at the counter and finds a seat */
    if(a.task==='eat'){d.face=a.seat.face;if(Math.random()<dt*.09&&!a.say)a.say=[pickA(FSAY.guest),3];if(a.t<=0){a.task='leave';a.seat=null;a.path=this.route(a,{x:Int.W/2,y:Int.H-4})}}
    else if(a.task==='leave'){this.actors.splice(i,1);if(NPC.open(b))this.next=4+Math.random()*8}
    else if(a.task==='come'){a.task='order';a.t=2.5;d.face='u';a.say=[pickA(['One special, please.','The usual, thanks.','What is fresh today?','Make it a large one.']),2.2]}
    else if(a.task==='order'&&a.t<=0){const free=this.chairs().filter(c=>!this.taken(c)&&!(Pl.sit&&Pl.sit.ch===c));if(!free.length){a.task='leave';a.path=this.route(a,{x:Int.W/2,y:Int.H-4})}else{const c=pickA(free);a.seat=c;a.task='walk';a.path=this.route(a,{x:c.x+4,y:c.sy})}}
    else if(a.task==='walk'){a.task='eat';a.t=18+Math.random()*25;d.face=a.seat.face}}}
  if(this.next>0&&(this.next-=dt)<=0&&this.actors.filter(a=>a.role==='guest').length<3&&NPC.open(b)){const a=this.actor('guest',Int.W/2,Int.H-6,Math.random()*5000|0);a.task='come';a.path=this.route(a,{x:52,y:92})}},
 talk(a){const who={chef:'Chef',waiter:'Waiter',guest:'Customer'}[a.role],line=pickA(a.role==='waiter'?FSAY.waiter:a.role==='chef'?FSAY.chef:FSAY.guest),V=this.kind(Pl.in);
  const ch=[['Goodbye',()=>null]];if(a.role==='waiter')ch.unshift(['I would like to order',()=>{show('play');this.open(Pl.in,'table');return null}]);
  if(a.role==='guest')ch.unshift(['What is good here?',()=>N('"'+pickA(['The '+ITEMS[this.special(Pl.in)].n.toLowerCase()+' is cheaper today.','I always get the '+ITEMS[pickA(V.cats[0][1])].n.toLowerCase()+'.','Anything but what I am having.','The '+ITEMS[pickA(V.cats[V.cats.length-1][1])].n.toLowerCase()+' is worth it.'])+'"',['Thanks',()=>null])]);
  panel(who,'"'+line+'"',ch)},
 /* what a table (or the chair you are sitting on) offers */
 tableActs(tb){const b=Int.b,V=this.kind(b),here=Pl.sit&&Pl.sit.ch&&Pl.sit.ch.tb===tb,a=[];
  if(!here)a.push(E_(V.service?'Sit and order':'Sit at table',()=>{if(this.sit(this.freeChair(tb))&&V.service)this.open(b,'table')}));
  else a.push(E_(V.service?'Order with the waiter':'Order food',()=>this.open(b,'table')));
  a.push(R_('Eat from your bag',()=>{if(!here&&!this.sit(this.freeChair(tb)))return;this.fromBag()}));
  return{n:'Table',a}},
 /* ---------- delivery ---------- */
 open4delivery(){return this.list.filter(b=>this.kind(b)&&this.kind(b).deliver).sort((a,c)=>Math.hypot(a.dx-Pl.x,a.dy-Pl.y)-Math.hypot(c.dx-Pl.x,c.dy-Pl.y))},
 here(){if(Pl.in)return{x:(Pl.in.x+Pl.in.dc)*TS+8,y:(Pl.in.y+Pl.in.h)*TS+10,label:'the door of '+bName(Pl.in),bi:World.blds.indexOf(Pl.in)};return{x:Pl.x,y:Pl.y,label:'where you are now',bi:-1}},
 dests(){const L=[this.here()],add=b=>{const bi=World.blds.indexOf(b);if(bi<0||L.some(d=>d.bi===bi))return;L.push({x:(b.x+b.dc)*TS+8,y:(b.y+b.h)*TS+10,label:'your place in '+World.sites[b.site].n,bi})};
  try{const h=Housing.S.home;if(h&&h.b!=null)add(typeof h.b==='number'?World.blds[h.b]:h.b)}catch(e){}
  try{for(const k in PRS.S.own){const b=World.blds[k];if(b&&b.dc!=null&&L.length<4)add(b)}}catch(e){}return L},
 fee(b,to){return Math.round((3+Math.min(9,Math.hypot(b.dx-to.x,b.dy-to.y)/TS/45))*Eco.ci())},
 eta(b,to){return .4+Math.min(.7,Math.hypot(b.dx-to.x,b.dy-to.y)/TS/600)},
 order(b,to){const S=this.S();if(!this.cart.length){toast('Your order is empty.');return false}if(!NPC.open(b)){toast(bName(b)+' is closed (open '+hrsTxt(b)+')');return false}
  if(S.orders.length>=2){toast('Two deliveries are already on the way.');return false}if(typeof Jail!=='undefined'&&Ph.held()){toast('No deliveries to a cell.');return false}
  const food=this.total(),fee=this.fee(b,to),id=this.cart[0].id;if(PD.money<food+fee){toast('Not enough cash: you need $'+(food+fee)+'.');return false}
  if(!this.charge(b,food+fee,id))return false;
  const eta=this.eta(b,to);S.orders.push({no:++S.n,bi:World.blds.indexOf(b),units:this.units(this.cart),food,fee,to,eta:absT()+eta,st:'way'});this.cart=[];
  this.tell('Order #'+S.n+' from '+bName(b)+': about '+Math.round(eta*60)+' minutes.');return true},
 tell(msg){let shown=false;try{if(Ph.carried()&&Ph.S().notify){Ph.note(msg,'food');shown=true}}catch(e){}if(!shown)toast('🛵 '+msg)},
 /* walkable path from the spot back out to a little way off, so the courier can walk in along it */
 path(to){const k=(x,y)=>x+','+y,sx=to.x/TS|0,sy=(to.y-4)/TS|0,prev={[k(sx,sy)]:null},q=[[sx,sy,0]];let far=q[0];
  for(let h=0;h<q.length&&h<600;h++){const[x,y,d]=q[h];if(d>far[2])far=q[h];if(d>=9)continue;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+dx,Y=y+dy,id=k(X,Y);if(id in prev||World.hit(X*TS+3,Y*TS+7,10,6))continue;prev[id]=k(x,y);q.push([X,Y,d+1])}}
  const out=[];let c=k(far[0],far[1]);while(c){const[x,y]=c.split(',').map(Number);out.push({x:x*TS+8,y:y*TS+10});c=prev[c]}return out},
 handOver(o){const S=this.S();if(!this.fits(o.units)){if(!o.full){o.full=1;toast('🛵 Make room in your inventory to take your order.')}return}
  for(const u of o.units)this.give(u);S.orders.splice(S.orders.indexOf(o),1);const c=this.courier[o.no];if(c){c.done=1;c.say=['Enjoy your food!',2.5];c.path=c.back.slice()}toast('🛵 Order #'+o.no+' delivered. It is in your inventory.')},
 tickDelivery(dt){const S=this.S(),now=absT();
  for(const o of S.orders.slice()){const jailed=typeof Jail!=='undefined'&&Ph.held();
   if(jailed||now>o.eta+6){S.orders.splice(S.orders.indexOf(o),1);delete this.courier[o.no];PD.money+=o.food;invChanged();this.tell('Order #'+o.no+' was cancelled. $'+o.food+' refunded (delivery fee kept).');continue}
   if(now<o.eta)continue;
   const inside=Pl.in&&World.blds.indexOf(Pl.in)===o.to.bi,near=!Pl.in&&Math.hypot(Pl.x-o.to.x,Pl.y-o.to.y)<230;
   if(o.st==='way'){o.st='here';if(!inside&&!near)this.tell('Order #'+o.no+' is waiting at '+o.to.label+'. See the Food app for directions.')}
   if(inside){o.knock=(o.knock||0)+dt;if(o.knock>1.5)this.handOver(o);continue}
   if(!near)continue;let c=this.courier[o.no];
   if(!c){const p=this.path(o.to);c=this.courier[o.no]={x:p[0].x,y:p[0].y,path:p.slice(1),back:p.slice(0,-1).reverse(),done:0,say:null,d:this.look(o.no*31+7,{type:'deliv',pact:'deliver',sc:'#d84a2a',pc:'#2a2a34'})};this.tell('Your delivery is arriving.')}
   if(Math.hypot(Pl.x-c.x,Pl.y-c.y)<26)this.handOver(o)}
  for(const no in this.courier){const c=this.courier[no],d=c.d;if(c.say&&(c.say[1]-=dt)<=0)c.say=null;
   const p=c.path[0];d.vx=0;if(p){const dx=p.x-c.x,dy=p.y-c.y,L=Math.hypot(dx,dy),st=55*dt;if(L<=st){c.x=p.x;c.y=p.y;c.path.shift()}else{c.x+=dx/L*st;c.y+=dy/L*st}d.face=NPC.fdir(dx,dy);d.vx=55;d.anim+=dt}
   else if(c.done||!S.orders.some(o=>o.no===+no))delete this.courier[no];else d.face=NPC.fdir(Pl.x-c.x,Pl.y-c.y)}},
 /* ---------- the phone app ---------- */
 phone(ui){const{el,btn,title,body}=ui,S=this.S(),card=()=>el('div','padding:6px;margin:4px 0;background:rgba(255,255,255,.07);border-radius:8px'),sm=(t,p)=>el('div','font-size:10px;opacity:.75',t,p),wide='width:100%';
  if(this.pb&&!this.kind(this.pb))this.pb=null;
  if(!this.pb){title('Food');
   for(const o of S.orders){const b=World.blds[o.bi],c=card();el('div','font-size:12px;font-weight:bold','Order #'+o.no+' · '+bName(b),c);sm(o.st==='here'?'Waiting at '+o.to.label:'Arriving in about '+Math.max(1,Math.round((o.eta-absT())*60))+' minutes',c);btn('Directions',()=>{Housing.wp=[o.to.x,o.to.y];toast('📍 Waypoint set.')},'',c)}
   el('div','font-size:10px;opacity:.6;margin-top:6px','DELIVERY, NEAREST FIRST');
   for(const b of this.open4delivery().slice(0,8)){const V=this.kind(b),c=card();el('div','font-size:12px;font-weight:bold',V.ic+' '+bName(b),c);sm(V.n+' · '+World.sites[b.site].n+' · '+(NPC.open(b)?'Open':'Closed, opens '+b.hrs[0]+':00'),c);
    const m=btn('Menu',()=>{if(!NPC.open(b)){toast(bName(b)+' is closed (open '+hrsTxt(b)+')');return}this.pb=b;this.cart=[];this.pd=0},'',c);m.style.opacity=NPC.open(b)?1:.45;btn('Directions',()=>{Housing.wp=[b.dx,b.dy];toast('📍 Waypoint to '+bName(b)+'.')},'margin-left:4px',c)}
   return}
  const b=this.pb,V=this.kind(b);title(V.ic+' '+bName(b));
  for(const[cat,ids]of V.cats){const whole=cat==='Whole pizzas';if(b.food==='diner'&&cat==='Breakfast'&&Env.t>=12)continue;el('div','font-size:10px;opacity:.6;margin-top:6px',cat.toUpperCase()+(whole?' (medium)':''));
   const keep=this.size,kt=this.tops;this.size=1;this.tops={};
   for(const id of ids){const ln=this.line(b,id,whole),have=(this.cart.find(c=>c.key===ln.key)||{}).qty||0,c=card();c.style.cssText+=';display:flex;gap:6px;align-items:center';el('div','flex:1;font-size:11px',ITEMS[id].i+' '+ln.name+' · $'+ln.unit,c);
    btn('−',()=>this.add(ln,-1),'padding:2px 7px',c);el('span','font-size:11px',have,c);btn('+',()=>this.add(ln,1),'padding:2px 7px',c)}
   this.size=keep;this.tops=kt}
  const D=this.dests(),to=D[(this.pd||0)%D.length],fee=this.fee(b,to),food=this.total();
  el('div','font-size:11px;margin-top:10px','Food $'+food+' + delivery $'+fee+' = $'+(food+fee)+' · about '+Math.round(this.eta(b,to)*60)+' min · cash $'+PD.money);
  btn('Deliver to: '+to.label+(D.length>1?'  ⟳':''),()=>{this.pd=(this.pd||0)+1},wide);
  const go=btn('Confirm order',()=>{if(this.order(b,to))this.pb=null},wide);go.style.opacity=food&&PD.money>=food+fee?1:.45;
  btn('‹ Back',()=>{this.pb=null;this.cart=[]},wide)},
 update(dt){this.tickMeal(dt);this.tickActors(dt);this.tickDelivery(dt);if(this.anim&&(this.anim.t-=dt)<=0)this.anim=null},
 afterLoad(){this.cart=[];this.courier={};this.actors=[];this.anim=null;this.pb=null;const S=this.S();if(S.meal){if(!Pl.sit)this.packUp('')}if(Pl.in&&this.kind(Pl.in))this.populate(Pl.in)}};
/* ================= wiring ================= */
{const og=genWorld;genWorld=function(){FDS.S=Food.fresh();Food.cart=[];Food.courier={};Food.actors=[];Food.anim=null;Food.V=Food.pb=null;Food.next=0;const r=og.apply(this,arguments);try{Food.gen()}catch(e){console.warn('food',e)}return r}}
Save.ROOTS.push(['Food',()=>FDS.S]);
{const oa=Save.apply;Save.apply=function(){const r=oa.apply(this,arguments);try{Food.afterLoad()}catch(e){console.warn('food load',e)}return r}}
{const ou=Legal.update;Legal.update=function(dt){try{Food.update(dt)}catch(e){console.warn('food',e)}return ou.apply(this,arguments)}}
/* places that stay open past midnight */
{const oo=NPC.openAt;NPC.openAt=function(b,h){const r=b&&b.hrs;if(r&&r[1]>24&&h<r[1]-24&&!(b.closed>Ev.day))return true;return oo.apply(this,arguments)}}
/* ---- interiors ---- */
function lFood(L){const{P,W,H,b,kp}=L,id=b.food,V=FV[id];
 /* kitchen and counter sit where they always did, so the diner job still lines up */
 P('stove',12,32,14,16,{on:true});P('fridge',28,32,14,22);P('kc',44,32,28,12);P('cnt',12,64,72,12);kp(48,62);
 P('fmenu',76,6,34,20,{ns:1});P('fdecor',W-40,4,26,20,{ns:1,v:id});
 if(id==='pizza')P('foven',76,32,18,16);
 if(id==='bakery'||id==='cafe')P('fcase',12,82,44,12);
 if(id==='diner')P('fjuke',12,H-42,14,22);
 if(id==='family')P('plant',12,H-28,8,14);
 if(id==='fine'){P('fwine',12,H-44,14,26);P('plant',W-18,H-30,8,14)}
 P('plant',W-18,32,8,14);
 const G={fast:[38,38,16,12],burger:[42,42,18,12],pizza:[42,42,18,14],cafe:[36,38,12,12],diner:[44,42,20,12],family:[50,44,30,14],bakery:[36,40,12,12],fine:[52,46,22,14]}[id];
 const[px,py,tw,th]=G,few=id==='bakery'?3:9,got=[];
 for(let y=46;y+th+14<=H-10;y+=py)for(let x=104;x+tw<=W-14;x+=px){if(got.length>=few)break;if(y+th+14>H-30&&x<W/2+16&&x+tw>W/2-16)continue;
  const tb=P('table',x,y,tw,th,{rest:1,st:id});got.push(tb);
  const seats=id==='family'?[[3,-9,'d'],[tw-11,-9,'d'],[3,th+1,'u'],[tw-11,th+1,'u']]:[[tw/2-4,-9,'d'],[tw/2-4,th+1,'u']];
  for(const[sx,sy,face]of seats)P('chair',x+sx,y+sy,8,8,{tb,face,sy:face==='d'?y-1:y+th+10,st:id})}
 /* one or two townsfolk you can actually talk to take seats (four spots: the engine steps through them by threes) */
 const ch=Int.o.filter(o=>o.k==='chair'&&o.tb);[...new Set([1,4,7,10].map(i=>ch[i%ch.length]).concat(ch))].slice(0,4).forEach(c=>L.ps(c.x+4,c.sy))}
{const ol=lRest;lRest=function(L){return Food.kind(L.b)?lFood(L):ol.apply(this,arguments)}}
{const og=Int.gen;Int.gen=function(b){const V=Food.kind(b);let r;if(V&&!b.leg){const k='food_'+b.food;LSZ[k]=V.size;LFL[k]=V.floor;LAY[k]=L=>lFood(L);b.leg=k;try{r=og.apply(this,arguments)}finally{delete b.leg}}else r=og.apply(this,arguments);Food.actors=[];Food.next=0;if(V)Food.populate(b);return r}}
/* sit on the side of the table the chair is on */
{const os=Int.sit;Int.sit=function(o){const r=os.apply(this,arguments);if(o.tb&&Pl.sit){Pl.sit.ch=o;Pl.face=o.face;Pl.y=o.sy}return r}}
{const oe=Int.exit;Int.exit=function(){Food.packUp('You take the rest of your food with you.');Food.actors=[];Food.next=0;return oe.apply(this,arguments)}}
/* the waiter, chef and customers are drawn with the room, sorted by how far down they stand */
{const od=Int.draw;Int.draw=function(t){const n=this.o.length;for(const a of Food.actors){a.d.x=a.x;a.d.y=a.y;this.o.push({k:'fact',x:a.x-6,y:a.y-14,w:12,h:14,ns:1,a})}
  try{return od.apply(this,arguments)}finally{this.o.length=n}}}
{const os=Int.scan;Int.scan=function(){const n=this.o.length;for(const a of Food.actors)if(a.role!=='chef'&&!a.path.length)this.o.push({k:'fact',x:a.x-6,y:a.y-14,w:12,h:14,ns:1,a});try{return os.apply(this,arguments)}finally{this.o.length=n}}}
const fBubble=(g,x,y,s)=>{g.font='6px monospace';g.textAlign='center';const w=g.measureText(s).width+6,X=Int.b&&Pl.in?Math.max(w/2+9,Math.min(Int.W-w/2-9,x)):x;g.fillStyle='rgba(255,255,255,.93)';g.fillRect(X-w/2,y-8,w,10);g.fillStyle='#14181f';g.fillText(s,X,y-1);g.textAlign='left'};
const fSeated=(g,x,y,draw)=>{g.save();g.beginPath();g.rect(x-20,y-48,40,45);g.clip();g.translate(0,3);draw();g.restore()};
const fEmoji=(g,s,x,y,sz)=>{g.font=(sz||7)+'px sans-serif';g.textAlign='center';g.fillText(s,x,y);g.textAlign='left'};
IO.fact=(g,o,t)=>{const a=o.a,d=a.d,x=Math.round(a.x),y=Math.round(a.y),sat=a.role==='guest'&&a.task==='eat';
 if(sat){fSeated(g,x,y,()=>DR.npc(g,d,t));if(Math.sin(t*2.4+d.id)>.55)fEmoji(g,'🍴',x+5,y-7,6)}else DR.npc(g,d,t);
 if(a.role==='chef'){g.fillStyle='#fff';g.fillRect(x-3,y-21-(d.tall|0),6,4);g.fillRect(x-4,y-23-(d.tall|0),8,3)}
 if(a.role==='waiter'&&a.task==='serve'){g.fillStyle='#ddd';g.fillRect(x+3,y-10,7,2);fEmoji(g,'🍽',x+7,y-10,6)}
 if(a.say)fBubble(g,x,y-24,a.say[0])};
{const oi=IO.ipn;IO.ipn=function(g,o,t){const V=Pl.in&&Food.kind(Pl.in);if(V&&Food.chairs().some(c=>Math.hypot(o.px.x-(c.x+4),o.px.y-c.sy)<3))return fSeated(g,Math.round(o.px.x),Math.round(o.px.y),()=>oi.call(this,g,o,t));return oi.apply(this,arguments)}}
{const ot=IO.table;IO.table=function(g,o,t){if(!o.st||!FV[o.st])return ot.apply(this,arguments);
  const c={fast:['#e8e4dc','#c8281e'],burger:['#b08a5a','#7a5a38'],pizza:['#f0f0e8','#b8302a'],cafe:['#8a6444','#5a3f28'],diner:['#d8e4e8','#2a8ab8'],family:['#e8d8b8','#8a3a6a'],bakery:['#f0dcb8','#b8862a'],fine:['#f8f8f4','#b8b4c8']}[o.st];
  BX(g,o,c[0],c[1]);if(o.st==='pizza')for(let i=0;i<o.w-2;i+=4)Q(g,'rgba(190,40,30,.45)',o.x+1+i,o.y+((i/4)&1)*4,3,4);
  const mx=o.x+o.w/2;if(o.st==='fine'){Q(g,'#ffd23f',mx-1,o.y+1,2,3);Q(g,'#f80',mx-1,o.y-1,2,2)}else if(o.st==='family'){Q(g,'#3a8a35',mx-2,o.y+2,4,3);Q(g,'#e0507a',mx-1,o.y+1,2,2)}else Q(g,'#c33',mx-1,o.y+2,3,3);
  const m=Food.S().meal;if(m&&m.served&&Pl.sit&&Pl.sit.ch&&Pl.sit.ch.tb===o){const y=Pl.sit.ch.face==='d'?o.y+5:o.y+o.h-5;Q(g,'#fff',Pl.sit.ch.x-1,y-3,11,6);m.items.slice(0,3).forEach((u,i)=>fEmoji(g,ITEMS[u.id].i,Pl.sit.ch.x+4+(i-(Math.min(3,m.items.length)-1)/2)*7,y+2,7))}
  for(const a of Food.actors)if(a.seat&&a.seat.tb===o&&a.task==='eat'){const y=a.seat.face==='d'?o.y+3:o.y+o.h-4;Q(g,'#fff',a.seat.x,y-2,8,4);Q(g,'#d89a4a',a.seat.x+2,y-1,4,2)}}}
Object.assign(IO,{
 fmenu:(g,o)=>{const V=FV[Int.b.food];if(!V)return;Q(g,'#14181f',o.x,o.y,o.w,o.h);Q(g,V.col,o.x+1,o.y+1,o.w-2,5);for(let i=0;i<4;i++){Q(g,'#e8e4dc',o.x+3,o.y+8+i*3,16-(i&1)*4,1);Q(g,'#ffd86a',o.x+o.w-7,o.y+8+i*3,4,1)}},
 fdecor:(g,o)=>{Q(g,'#3a2a20',o.x,o.y,o.w,o.h);Q(g,'rgba(255,255,255,.85)',o.x+2,o.y+2,o.w-4,o.h-4);Q(g,FV[o.v].col,o.x+6,o.y+6,o.w-12,o.h-12)},
 foven:(g,o,t)=>{BX(g,o,'#a8503a','#6a2a1a');Q(g,'#14181f',o.x+3,o.y+4,o.w-6,7);Q(g,t*5%2<1?'#f60':'#fa0',o.x+5,o.y+7,o.w-10,3)},
 fcase:(g,o)=>{BX(g,o,'#9fd3f0','#5a7a8a');['#d8a050','#c87838','#e8b8c8','#a86a3a','#e8d8a0'].forEach((c,i)=>Q(g,c,o.x+3+i*8,o.y+3,6,4))},
 fjuke:(g,o,t)=>{BX(g,o,'#b8302a','#6a1a14');Q(g,['#ffd86a','#5ad0ff','#7be07b'][(t*2|0)%3],o.x+2,o.y+2,o.w-4,6);Q(g,'#222',o.x+3,o.y+10,o.w-6,6)},
 fwine:(g,o)=>{BX(g,o,'#5a3a24','#32200f');for(let i=0;i<4;i++)for(let k=0;k<3;k++)Q(g,(i+k)&1?'#7a1a3a':'#2a5a3a',o.x+2+k*4,o.y+2+i*5,3,3)}});
/* ---- what things do when you walk up to them ---- */
{const oc=IA.cnt;IA.cnt=o=>{const b=Int.b;if(!Food.kind(b))return oc(o);const kp=b.kp&&Int.kpOn;return{n:'Counter',a:[E_('Order food',()=>Food.open(b,'counter')),R_(kp?'Talk to '+b.kp.name:'Browse goods',()=>Int.trade(0))]}}}
{const ot=IA.table;IA.table=o=>Food.kind(Int.b)&&o.st?Food.tableActs(o):ot(o)}
{const oc=IA.chair;IA.chair=o=>{if(!Food.kind(Int.b)||!o.tb)return oc(o);if(Pl.sit&&Pl.sit.ch===o)return Food.tableActs(o.tb);return{n:'Chair',a:[E_('Sit',()=>Food.sit(o))]}}}
IA.fact=o=>({n:{chef:'Chef',waiter:'Waiter',guest:'Customer'}[o.a.role],a:[E_('Talk',()=>Food.talk(o.a))]});
/* the person behind the counter also takes food orders */
{const ot=topNode;topNode=function(d){const n=ot.apply(this,arguments);if(n&&n.c&&Pl.in&&Food.kind(Pl.in)&&Pl.in.kp===d&&NPC.open(Pl.in)){const b=Pl.in;n.c.unshift(['I would like some food',()=>{Dlg.close(true);Food.open(b,'counter');return 0}])}return n}}
/* ---- eating from the inventory gets a short animation; toppings add a bit ---- */
{const oc=Surv.consume;Surv.consume=function(i){const s=PD.inv[i];if(!s)return oc.apply(this,arguments);const it=ITEMS[s.id],top=(s.top||[]).length,r=oc.apply(this,arguments);
  if(r&&it.type==='food'&&(it.hu||it.th)){Food.anim={t:1.3,i:it.i,drink:itCat(it)==='drink'};if(top){PD.hun=Math.min(100,PD.hun+top*2);this.hudBars(true)}}return r}}
{const op=DR.pl;DR.pl=function(g,o,t){const x=Math.round(Pl.x),y=Math.round(Pl.y),sat=Pl.in&&Pl.sit&&Pl.sit.ch&&!Pl.veh,m=Food.S().meal;
  if(sat)fSeated(g,x,y,()=>op.apply(this,arguments));else op.apply(this,arguments);
  const eat=m&&m.served&&m.wait<=0&&m.items[0],a=Food.anim;if((eat||a)&&!Pl.veh){const it=eat?ITEMS[eat.id]:null,phase=eat?m.t/.75:(1.3-a.t)*2.2%1,up=Math.sin(phase*Math.PI);
   fEmoji(g,it?it.i:a.i,x+6-up*4,y-(sat?5:7)-up*7,7)}}}
/* ---- outside: a sign on the roof edge with the name, lit green when open. Long names take two lines ---- */
function roofSign(g,o,name,col){g.font='bold 7px monospace';const max=Math.max(40,o.w*TS-12),lines=[''];
  for(const word of name.split(' ')){const i=lines.length-1,t=lines[i]?lines[i]+' '+word:word;if(lines[i]&&g.measureText(t).width>max)lines.push(word);else lines[i]=t}
  const w=Math.max(...lines.map(l=>g.measureText(l).width))+12,h=5+lines.length*7,cx=o.x*TS+o.w*TS/2,y=(o.y+o.h-2)*TS+3-h;
  g.fillStyle='#14181f';g.fillRect(cx-w/2,y,w,h);g.fillStyle=col;g.fillRect(cx-w/2,y+h-1,w,2);g.fillStyle='#fff';g.textAlign='center';lines.forEach((l,i)=>g.fillText(l,cx,y+9+i*7));g.textAlign='left';return{x:cx+w/2,y}}
/* the old little SHOP/DINER sign would poke out from behind the new one, so it is not drawn on these */
{const ob=DR.b;DR.b=function(g,o,t){const V=o.food&&Food.kind(o),s=o.s;if(V||o.work)o.s=0;try{ob.apply(this,arguments)}finally{if(s!==undefined)o.s=s}if(!V)return;const p=roofSign(g,o,o.hn||V.n,V.col);g.fillStyle=NPC.open(o)?'#5cff8a':'#ff5a5a';g.fillRect(p.x-4,p.y+2,2,2)}}
/* the courier walking up to you */
{const om=Jobs.drawMarkers;Jobs.drawMarkers=function(g,t){if(!Pl.in)for(const no in Food.courier){const c=Food.courier[no];c.d.x=c.x;c.d.y=c.y;DR.npc(g,c.d,t);if(c.say)fBubble(g,c.x,c.y-24,c.say[0])}return om.apply(this,arguments)}}
/* ---- phone, map, screen ---- */
UIP.LEG.splice(2,0,['food','Restaurants & cafés','#ff7a3a']);
{const om=UIP.mapOpen;UIP.mapOpen=function(){om.apply(this,arguments);const M=UIP.M;M.st=M.st.filter(m=>!(m.k==='shop'&&Food.list.some(b=>Math.abs(b.dx/TS-m.x)<.01&&Math.abs(b.dy/TS-m.y)<.01)));
  for(const b of Food.list){const V=Food.kind(b);if(V)M.st.push({k:'food',x:b.dx/TS,y:b.dy/TS,ic:V.ic,b,n:bName(b)+' · '+V.n+(NPC.open(b)?' (open)':' (closed)')+' · click to mark'})}}}
/* from zoom 2 each eatery shows its own icon */
{const ob=bigMap;bigMap=function(t){ob.apply(this,arguments);const M=UIP.M;if(M.hid.food||M.z<2)return;const s=640/W*M.z;bm.font='13px sans-serif';bm.textAlign='center';
  for(const m of M.st){if(m.k!=='food')continue;const x=320+(m.x-M.cx)*s,y=320+(m.y-M.cy)*s;if(x>0&&y>0&&x<640&&y<640)bm.fillText(m.ic,x,y+4)}}}
{const c=$('bm');let at=null;c.addEventListener('mousedown',e=>{at=[e.clientX,e.clientY]});c.addEventListener('mouseup',e=>{const h=UIP.M.mx!==undefined&&at&&Math.hypot(e.clientX-at[0],e.clientY-at[1])<4;at=null;if(!h)return;
  const s=640/W*UIP.M.z,m=UIP.M.st.find(m=>m.k==='food'&&!UIP.M.hid.food&&Math.hypot(320+(m.x-UIP.M.cx)*s-UIP.M.mx,320+(m.y-UIP.M.cy)*s-UIP.M.my)<10);if(!m)return;Housing.wp=[m.b.dx,m.b.dy];toast('📍 Waypoint to '+bName(m.b)+'.')})}
{const os=UIP.onShow;UIP.onShow=function(n){if(n==='food')Food.draw();return os.apply(this,arguments)}}
