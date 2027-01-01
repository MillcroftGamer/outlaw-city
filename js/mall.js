'use strict';
/* ===== SHOPPING MALLS: three malls with their own buildings, floors and stores =====
   This file: the malls, their stores, placing them in the city, the inside of each floor, and buying.
   mall-life.js adds the people, security, events, activities, directory, phone app, map, jobs and achievements.
   The malls are built after the save baseline on empty land, using only hash() (never the world's random generator),
   so older saves load unchanged. Stores reuse the existing shop screen, food ordering, electronics shop, wardrobe,
   furniture buying and discounts. Saved: MLS.S (store stock, visits, receipts, shopping bags, directory choices). */
const MLS={S:null};
/* ---------- new goods. use: read a book, give a gift, play, or train ---------- */
const MALL_ITEMS={
 m_novel:['Paperback Novel','📕',12,'A thick thriller. Read it to rest your mind.','read'],
 m_guide:['City Guidebook','📘',16,'Odd facts about every district.','read'],
 m_comic:['Comic Book','📗',6,'Capes and cliffhangers.','read'],
 m_card:['Greetings Card','💌',4,'A card for someone. Stand next to them and use it.','gift'],
 m_flowers:['Bunch of Flowers','💐',14,'A small gift that goes down well.','gift'],
 m_ornament:['Glass Ornament','🔮',22,'A keepsake. Makes a thoughtful present.','gift'],
 m_ring:['Silver Ring','💍',90,'A simple silver band. A generous gift.','gift'],
 m_necklace:['Pendant Necklace','📿',150,'A fine chain with a blue stone. A generous gift.','gift'],
 m_goldwatch:['Dress Watch','🕰️',240,'A handsome dress watch in a box.','gift'],
 m_teddy:['Teddy Bear','🧸',18,'Soft and solemn. A lovely present.','gift'],
 m_kite:['Kite','🪁',15,'Fly it outside for a bit of fresh air.','play'],
 m_puzzle:['Puzzle Box','🧩',13,'Harder than it looks.','play'],
 m_ball:['Football','⚽',20,'A kickabout clears the head.','play'],
 m_rope:['Skipping Rope','➰',11,'A quick workout wakes you up.','train'],
 m_weights:['Hand Weights','🏋️',34,'A short set once a day builds stamina.','train'],
 m_console:['Games Console','🎮',220,'Sit down with a game once a day.','play'],
 m_handheld:['Handheld Game','🕹️',95,'Pocket-sized fun.','play'],
 m_gum:['Chewing Gum','🍬',2,'A quick lift.',{type:'food',st:10}],
 m_protein:['Protein Bar','🍫',5,'Restores stamina and a little health.',{type:'food',st:35,heal:6}]};
for(const id in MALL_ITEMS){const[n,i,p,d,x]=MALL_ITEMS[id];ITEMS[id]=Object.assign({id,n,i,p,d,c:'#c8a8d8',type:'misc',max:5},typeof x==='string'?{mall:x}:x)}
/* ---------- store types. kind: shop (ordinary shelves), cloth, elec, furn, food, fun ---------- */
const MST={
 grocery:{cat:'Supermarkets',biz:'grocery',col:'#3a8a3a',art:'shelf'},
 conv:{cat:'Convenience',biz:'m_conv',col:'#2f8a7a',art:'shelf',s:['water','soda','chips','coffee','apple','m_gum','pills']},
 casual:{cat:'Clothing',sub:'Everyday clothing',kind:'cloth',biz:'m_casual',col:'#4a6ab0',art:'rack',s:['cap','jacket'],w:['tee_white','tee_black','shirt_check','jumper_green','jeans_blue','cargo','joggers','denim','raincoat','bomber','shorts_khaki']},
 formal:{cat:'Clothing',sub:'Formal clothing',kind:'cloth',biz:'m_formal',col:'#2a2a3a',art:'rack',s:[],w:['shirt_white','shirt_blue','blazer','longcoat','trousers_black','chinos','tie','fedora','tophat','dress']},
 sportw:{cat:'Clothing',sub:'Sportswear',kind:'cloth',biz:'m_sportw',col:'#d8501c',art:'rack',s:[],w:['tank','jersey','hoodie_grey','hoodie_purple','headband','shorts_sport','joggers','parka']},
 shoes:{cat:'Clothing',sub:'Shoes',kind:'cloth',biz:'m_shoes',col:'#8a5a3a',art:'shoerack',s:[],w:['trainers','boots','boots_black','dress','gold_kicks']},
 access:{cat:'Clothing',sub:'Accessories',kind:'cloth',biz:'m_access',col:'#a8488a',art:'rack',s:['cap'],w:['glasses','shades','scarf','tie','chain','backpack','beanie','strawhat','cap_red','headband']},
 electro:{cat:'Electronics',sub:'Phones, headphones, computers, tablets',kind:'elec',biz:'electronics',col:'#6a3ab0',art:'etable'},
 games:{cat:'Electronics',sub:'Gaming equipment',biz:'m_games',col:'#3a3ac8',art:'etable',s:['m_console','m_handheld','m_puzzle']},
 jewel:{cat:'Gifts & jewellery',sub:'Jewellery',biz:'m_jewel',col:'#b89020',art:'case',s:['m_ring','m_necklace','m_goldwatch','m_ornament']},
 gift:{cat:'Gifts & jewellery',sub:'Gifts',biz:'m_gift',col:'#c83a6a',art:'shelf',s:['m_card','m_flowers','m_ornament','m_teddy']},
 books:{cat:'Books & toys',sub:'Bookshop',biz:'m_books',col:'#5a4a2a',art:'bookcase',s:['m_novel','m_guide','m_comic','m_card']},
 toys:{cat:'Books & toys',sub:'Toys',biz:'m_toys',col:'#e0a020',art:'shelf',s:['m_teddy','m_kite','m_puzzle','m_ball','m_comic']},
 sports:{cat:'Sports',sub:'Sports store',biz:'m_sports',col:'#1f8ac0',art:'shelf',s:['m_ball','m_rope','m_weights','m_protein','water','bat']},
 furn:{cat:'Home',sub:'Furniture',kind:'furn',biz:'m_furn',col:'#7a5a38',art:'furndisp',s:[]},
 fast:{cat:'Food & drink',sub:'Fast food',kind:'food',food:'fast',col:'#e0482a'},
 burger:{cat:'Food & drink',sub:'Burgers',kind:'food',food:'burger',col:'#d8801c'},
 pizza:{cat:'Food & drink',sub:'Pizza',kind:'food',food:'pizza',col:'#2f9a4a'},
 cafe:{cat:'Food & drink',sub:'Café',kind:'food',food:'cafe',col:'#8a5a3a'},
 bakery:{cat:'Food & drink',sub:'Bakery',kind:'food',food:'bakery',col:'#d8a838'},
 dessert:{cat:'Food & drink',sub:'Desserts',kind:'food',food:'dessert',col:'#e05a9a'},
 juice:{cat:'Food & drink',sub:'Juice & drinks',kind:'food',food:'juice',col:'#7ac020'},
 cinema:{cat:'Fun',sub:'Cinema',kind:'fun',col:'#8a1a2a'},
 arcade:{cat:'Fun',sub:'Arcade',kind:'fun',col:'#2a1a5a'},
 play:{cat:'Fun',sub:"Children's play area",kind:'fun',col:'#e07a20'},
 rest:{cat:'Facilities',sub:'Seating area',kind:'fun',col:'#5a7a8a'},
 mgmt:{cat:'Facilities',sub:'Management office',kind:'fun',col:'#3a4a5a'}};
/* two food kinds the city did not have yet; they are only found in malls, so they are not added to the Diner list */
FV.dessert={n:'Dessert Shop',ic:'🍨',col:'#e05a9a',h:[10,23],names:['Sweet Spoon'],cats:[['Ice cream & shakes',['f_ice','f_shake','f_pancake']],['Cakes',['f_cake','f_cookie','f_donut','f_muffin','f_tiramisu']],['Drinks',['coffee','f_tea','water']]],lim:'f_croissant'};
FV.juice={n:'Juice Bar',ic:'🥤',col:'#7ac020',h:[9,22],names:['Press Play'],cats:[['Juices',['f_oj','f_aj','juice','f_mint']],['Blends & boosts',['f_shake','f_energy','soda','water']],['Light bites',['f_salad','f_bagel']]],lim:'f_latte'};
Object.assign(BIZ,Object.fromEntries(Object.entries(MST).filter(([,t])=>t.biz&&!BIZ[t.biz]&&t.biz!=='electronics').map(([k,t])=>[t.biz,{n:t.sub||t.cat,sg:(t.sub||t.cat).toUpperCase(),h:[9,21],s:t.s||[]}])));
Object.assign(DEAL_CHANCE,{m_conv:.35,m_casual:.35,m_formal:.3,m_sportw:.35,m_shoes:.35,m_access:.3,m_games:.35,m_jewel:.2,m_gift:.35,m_books:.35,m_toys:.35,m_sports:.35});
Object.assign(DEAL_BUNDLES,{m_conv:[['Snack run',['soda','chips','m_gum']]],m_gift:[['Birthday bundle',['m_card','m_flowers']]],m_books:[['Reading pile',['m_novel','m_comic']]],m_toys:[['Play pack',['m_ball','m_kite']]],m_sports:[['Training kit',['m_rope','m_protein','water']]],m_games:[['Gamer pack',['m_handheld','m_puzzle']]],m_jewel:[['Matching set',['m_ring','m_necklace']]]});
/* ---------- the three malls. n and s are the stores along the back and the front of each floor ---------- */
const MALLS=[
 {id:'galleria',n:'Meridian Galleria',tier:'Main mall',sizes:[[18,8],[16,7],[14,7],[12,6]],hrs:[8,24],W:640,west:56,
  nx:[[64,192],[192,320],[320,448],[448,576]],sx:[[64,176],[176,288],[352,464],[464,576]],floor:'stone',wall:'#dfe7ee',col:'#3aa0d8',
  floors:[{n:'Ground floor · Fashion & essentials',s:[['grocery','FreshWay Supermarket',[8,22]],['casual','Threadline'],['shoes','Sole Story'],['jewel','Aurora Jewellers']],f:[['electro','Voltage'],['access','Trinket & Co'],['gift','The Gift Nook'],['books','Paper Lantern Books']]},
   {n:'First floor · Style, sport & home',s:[['formal','Sterling & Vale'],['sportw','Stride Active'],['sports','Summit Sports'],['games','Pixel Pit']],f:[['toys','Tumble Toys'],['furn','Hearth & Frame'],['play','Galleria Play Corner'],['mgmt','Mall Management']]},
   {n:'Second floor · Food court & cinema',s:[['fast','Galleria Grill Express',[10,23]],['pizza','Forno Galleria',[11,24]],['cafe','Skylight Café',[8,22]],['dessert','Sweet Spoon',[10,23]]],f:[['cinema','Starfall Cinema',[11,24]],['juice','Press Play Juice',[9,22]],['arcade','Neon Alley Arcade',[10,23]],['rest','Terrace Seating']],food:1}]},
 {id:'harbour',n:'Harbour Row Centre',tier:'Shopping centre',sizes:[[13,7],[11,6],[10,6]],hrs:[8,22],W:512,west:56,
  nx:[[64,192],[192,320],[320,448]],sx:[[64,224],[288,448]],floor:'wood',wall:'#e8c9a8',col:'#c8603a',
  floors:[{n:'Ground floor · Harbour shops',s:[['conv','Quick Stop',[8,22]],['casual','Dockside Outfitters'],['gift','Anchor Gifts']],f:[['books','Harbour Books'],['electro','Bytewave']]},
   {n:'Upper floor · Galley food hall',s:[['burger','The Galley Burger',[10,22]],['bakery','Tideline Bakery',[8,19]],['cafe','Lookout Coffee',[8,21]]],f:[['sports','Tide Sports'],['toys','Little Skipper Toys']],food:1}]},
 {id:'green',n:'Applegate Green',tier:'Neighbourhood centre',sizes:[[10,6],[9,5],[8,5]],hrs:[7,21],W:448,west:48,
  nx:[[56,168],[168,280],[280,392]],sx:[[56,176],[272,392]],floor:'tile',wall:'#e4ead0',col:'#4a9a5a',
  floors:[{n:'Applegate Green',s:[['conv','Green Basket',[7,21]],['bakery','Applegate Oven',[7,19]],['juice','The Pressing Shed',[9,20]]],f:[['gift','Petal & Post',[9,18]],['shoes','Corner Soles',[9,18]]]}]}];
/* ---------- the module ---------- */
const MH=320,MN=120,MS=220,LANEN=136,LANES=206;
const Mall={list:[],stores:[],floor:0,ride:null,visitBuys:0,
 fresh(){return{ppl:{},nid:0,st:{},seen:{},bought:{},food:0,receipts:[],bags:0,vis:0,arcade:0,films:0,photos:0,day:{},warn:0}},
 S(){return MLS.S||(MLS.S=this.fresh())},
 def(b){return b&&b.mall?MALLS[b.mall-1]:null},
 here(){return Pl.in&&Pl.in.mall?Pl.in:null},
 /* ---------- one store. Its stock lives in the save, so the object itself can be rebuilt every time ---------- */
 mkStore(b,m,fl,front,slot,type,name,hrs){const t=MST[type],x=(front?m.sx:m.nx)[slot],key=m.id+':'+type,
   o={k:'mstore',mall:b,def:m,type,t,fl,front,x0:x[0],x1:x[1],key,sid:20000+this.stores.length,hn:name,hrs:hrs||[9,m.id==='galleria'?21:m.id==='harbour'?19:20],site:b.site,x:b.x+this.stores.length*3,y:b.y+fl,dc:b.dc,dx:b.dx,dy:b.dy,biz:t.kind==='food'?'restaurant':t.biz||null,food:t.food||null,ab:false,own:null,kp:null,closed:0,lock:0,till:null,dr:0,sold:0,n:name};
  const rec=()=>{const S=this.S().st;return S[key]||(S[key]={day:Ev.day})};
  for(const p of['stk','tg'])Object.defineProperty(o,p,{get:()=>rec()[p],set:v=>{rec()[p]=v},enumerable:false});
  this.stores.push(o);return o},
 find(b,key){return this.stores.find(s=>s.mall===b&&s.key===key)},
 of(b){return this.stores.filter(s=>s.mall===b)},
 open(s){return NPC.open(s)&&NPC.open(s.mall)},
 staffed(b){return[Jobs.main,Jobs.side].some(j=>j&&j.b===b)},
 center(s){return(s.x0+s.x1)/2},
 /* new stock each day */
 restock(){const S=this.S();for(const s of this.stores){const r=S.st[s.key];if(!r||r.day===Ev.day||!r.stk)continue;r.day=Ev.day;for(const id in r.stk)r.stk[id]=Math.max(r.stk[id],r.tg[id])}},
 /* ---------- a purchase anywhere in a mall ---------- */
 bought(s,n,what){if(!s||s.k!=='mstore')return;const S=this.S();S.bought[s.key]=1;if(s.t.kind==='food'){S.food++}else{this.visitBuys+=n;S.bags+=n}
  S.receipts.unshift({d:Ev.day,t:Env.t,s:s.hn,w:what});if(S.receipts.length>20)S.receipts.pop();
  if(s.t.kind!=='food'&&this.visitBuys>=3&&this.visitBuys-n<3)toast('🛍 They have bagged your shopping up for you.')},
 carrying(){return this.visitBuys>=3?Math.min(3,1+(this.visitBuys/4|0)):0},
 stow(){this.visitBuys=0;toast('You pack the shopping away into your inventory and fold up the bags.')},
 /* ---------- opening a counter ---------- */
 shop(s){if(!this.open(s)){toast(s.hn+' is closed (open '+hrsTxt(s)+').');return}
  if(s.t.kind==='food'){Food.open(s,'counter');return}
  shopTab=0;openShop(s)},
 assist(s){if(!this.open(s)){toast(s.hn+' is closed (open '+hrsTxt(s)+').');return}
  const who={cloth:'"Have a look round. You can try anything on before you buy."',elec:'"Phones, laptops, tablets, headphones. The dearer phones only look better, honestly."',furn:'"Anything you buy goes to your spare furniture. Place it from your Property screen."',food:'"Order here, then take any free seat."'}[s.t.kind]||'"Welcome to '+s.hn+'. Shout if you need a hand."';
  const rec=()=>{if(s.t.kind==='cloth'){const L=Wardrobe.stock(s),c=L[(Ev.day+s.sid)%Math.max(1,L.length)];return c?'"People are after the '+c.n.toLowerCase()+' this week."':'"It is all good."'}
    if(s.t.kind==='food'){const id=Food.special(s);return'"Today the '+ITEMS[id].n.toLowerCase()+' is the one to get."'}
    const L=BIZ[s.biz]&&BIZ[s.biz].s||[],id=L[(Ev.day+s.sid)%Math.max(1,L.length)];return id?'"I would pick the '+ITEMS[id].n.toLowerCase()+'. '+ITEMS[id].d+'"':'"Everything on show is worth a look."'},back=['Back',()=>{this.assist(s);return 0}];
  panel(s.hn,who,[['Show me what you sell',()=>{show('play');this.shop(s);return 0}],['What do you recommend?',()=>N(rec(),back)],['Any offers?',()=>N('"'+(Deals.summary(s)||'Nothing special today.')+'"',back)],['Goodbye',()=>null]])},
 /* ---------- drawing the shop screens that need their own list ---------- */
 row(icon,name,html,label,f,dis){const l=$('shopl'),r=document.createElement('div');r.className='row';r.innerHTML='<span style="display:flex;gap:12px;align-items:center;min-width:0"><span class="ico">'+icon+'</span><span><b>'+name+'</b><br><small>'+html+'</small></span></span>';const b=document.createElement('button');b.className='bsm pri';b.textContent=label;b.disabled=!!dis;b.onclick=f;r.appendChild(b);l.appendChild(r);return r},
 drawCloth(s){const l=$('shopl');l.innerHTML='';$('shopT').textContent=s.hn;$('shopM').textContent=s.t.sub+'  ·  Cash: $'+PD.money+'  ·  Open '+hrsTxt(s);
  const o=Deals.offer(s);if(o&&Deals.left(o))l.appendChild(Deals.banner(o));
  for(const c of Wardrobe.stock(s)){const own=Wardrobe.owned(c.id),price=Wardrobe.price(s,c),was=this.basePrice(s,c),slot=(SLOTS.find(q=>q[0]===c.slot)||[0,''])[1];
   const r=this.row('👕',c.n,slot+' · '+c.d+(price<was?'<br><s style="opacity:.55">$'+was+'</s> <b style="color:#ffd23f">$'+price+'</b> · save $'+(was-price):''),own?'Owned':'Buy $'+price,()=>{if(Wardrobe.buy(s,c.id))this.drawCloth(s)},own||PD.money<price);
   const t=document.createElement('button');t.className='bsm';t.textContent='Try on';t.onclick=()=>Wardrobe.open('shop',s,c.id);r.insertBefore(t,r.lastChild)}},
 drawFurn(s){const l=$('shopl');l.innerHTML='';$('shopT').textContent=s.hn;$('shopM').textContent='Furniture  ·  Cash: $'+PD.money+'  ·  Open '+hrsTxt(s);l.style.maxHeight='56vh';l.style.overflowY='auto';
  const o=Deals.offer(s);if(o&&Deals.left(o))l.appendChild(Deals.banner(o));
  const st=Prop.shopStyle|0,sr=document.createElement('div');sr.className='row';l.appendChild(sr);PSTYLE.forEach((x,i)=>{const b=document.createElement('button');b.className='bsm';b.textContent=(i===st?'● ':'')+x.n;b.onclick=()=>{Prop.shopStyle=i;this.drawFurn(s)};sr.appendChild(b)});
  for(const id in FURN){const p=Prop.furnPrice(id,st),was=this.baseFurn(id,st);this.row('🛋️',FURN[id].n,PSTYLE[st].n+' style'+(p<was?'<br><s style="opacity:.55">$'+was+'</s> <b style="color:#ffd23f">$'+p+'</b> · save $'+(was-p):''),'Buy $'+p,()=>{if(Prop.buyFurn(id,st))this.bought(s,1,FURN[id].n);this.drawFurn(s)},PD.money<p)}},
 /* the percentage off this store is running on goods that are not inventory items (clothes, furniture) */
 cut(s,id){const o=Deals.offer(s);return o&&o.kind==='pct'&&Deals.left(o)&&(o.all||id&&o.ids.includes(id))?o:null},
 /* ---------- placing the malls ---------- */
 spot(free,m,taken){const sp=World.spawn,clear=(x,y,w,h)=>!this.blocked.some(r=>x<r[0]+r[2]&&x+w>r[0]&&y<r[1]+r[3]&&y+h>r[1]);
  for(const urban of[[0,1,5],[0,1,4,5]])for(const[w,h]of m.sizes){let best=null,bs=1e9;
   for(let y=4;y<H-h-9;y+=1)for(let x=4;x<W-w-4;x+=1){if(!free(x,y,w,h+5)||!clear(x,y,w,h+5))continue;
    /* a road close below the car park, so it can be driven into and walked to */
    const cx=x+(w>>1);let road=0;for(let k=h+5;k<h+14;k++){const t=World.tileAt(cx,y+k);if(t===T.ROAD||t===T.DIRT){road=k;break}if(t===T.WATER||!free(cx-1,y+k,3,1)&&t!==T.WALK)break}
    if(!road)continue;const rt=World.sites[World.region[y*W+cx]].t,rb=World.sites[World.region[(y+h+4)*W+cx]].t;if(!urban.includes(rt)||!urban.includes(rb))continue;
    if(taken.some(b=>Math.hypot(b.x-x,b.y-y)<(m.id==='green'?40:60)))continue;
    const s=Math.hypot(x-sp.x/TS,y-sp.y/TS)+hash(x,y,2101)*50;if(s<bs){bs=s;best={x,y,w,h,road}}}
   if(best)return best}
  return null},
 /* level, tidy ground for a building, its pavement, car park and driveway */
 clear(x,y,w,h){const x0=x*TS-2,y0=y*TS-2,x1=(x+w)*TS+2,y1=(y+h)*TS+2,gone=new Set(),ok=o=>o.k==='b'||o.k==='tlight'||!(o.x>=x0&&o.x<=x1&&o.y>=y0&&o.y<=y1);
  for(const[k,a]of World.draw){const keep=a.filter(o=>{if(ok(o))return true;if(o.sol)gone.add(o.sol);return false});if(keep.length!==a.length)World.draw.set(k,keep)}
  if(gone.size)for(const[k,a]of World.sol){const keep=a.filter(r=>!gone.has(r));if(keep.length!==a.length)World.sol.set(k,keep)}},
 place(m,p,i){const{x,y,w,h,road}=p,dc=w>>1,set=(tx,ty,t)=>{World.tiles[ty*W+tx]=t};
  this.clear(x-1,y-1,w+2,h+6);
  for(let j=0;j<h;j++)for(let k=0;k<w;k++)set(x+k,y+j,T.CONC);
  for(let k=-1;k<=w;k++){set(x+k,y+h,T.WALK);for(let j=1;j<4;j++)set(x+k,y+h+j,T.CONC);set(x+k,y+h+4,T.WALK)}
  this.clear(x+dc-2,y+h+5,5,road-h-5);
  for(let j=h+5;j<road;j++){for(let k=-1;k<=1;k++)set(x+dc+k,y+j,T.CONC);set(x+dc-2,y+j,T.WALK);set(x+dc+2,y+j,T.WALK)}
  const b={k:'b',n:'Mall',x,y,w,h,dc,roof:m.col,wall:m.wall,awn:0,s:0,chim:0,r:World.sites[World.region[y*W+x]].t,sd:hash(x,y,2102),open:false,inter:true,key:(y+h)*TS,
   mall:i+1,leg:'mall',hn:m.n,hrs:m.hrs,lock:0,closed:0,ab:false,own:null,kp:null,till:0,res:[],ws:[],fam:'',dx:(x+dc)*TS+8,dy:(y+h)*TS,site:World.region[(y+(h>>1))*W+x+dc],jobs:['mallasst','mallcs','mallclean','mallmaint','mallsec','mallmgr']};
  World.blds.push(b);World.addDraw(b,x*TS-4,y*TS-60,w*TS+8,h*TS+66);
  const X=x*TS,Y=y*TS;World.addSol({x:X,y:Y,w:w*TS,h:(h-1)*TS});World.addSol({x:X,y:Y+(h-1)*TS,w:dc*TS,h:TS});World.addSol({x:X+(dc+1)*TS,y:Y+(h-1)*TS,w:(w-dc-1)*TS,h:TS});World.addSol({x:X+dc*TS,y:Y+(h-1)*TS,w:TS,h:TS,door:b});
  /* car park: two rows of bays either side of the way in, with the aisle between them, using the whole paved width */
  b.lot={x:x*TS-TS,y:(y+h+1)*TS,w:(w+2)*TS,h:3*TS,slots:[],drive:[(x+dc)*TS+8,(y+road)*TS+8]};
  for(const row of[12,46])for(const side of[-1,1])for(let sx=b.dx+side*28;sx-12>=b.lot.x&&sx+12<=b.lot.x+b.lot.w;sx+=side*26)b.lot.slots.push({x:sx,y:b.lot.y+row,car:null,i:b.lot.slots.length});
  const lot=World.addProp('malllot',x*TS+w*TS/2,(y+h+1)*TS,0);lot.b=b;lot.key=(y+h+1)*TS;World.addDraw(lot,b.lot.x,(y+h+1)*TS-30,b.lot.w,3*TS+34);
  const sign=World.addProp('msignp',(x+w)*TS-10,(y+h+4)*TS+14,0);sign.b=b;
  for(const k of[-1,w])World.addProp('lamp',(x+k)*TS+8,(y+h+4)*TS+14,0);
  for(const k of[dc-3,dc+3])World.addProp('bush',(x+k)*TS+8,(y+h)*TS+13,0);
  if(w>=9){World.addProp('bench',(x+1)*TS+8,(y+h)*TS+14,0);World.addProp('bin',(x+w-2)*TS+8,(y+h)*TS+14,0)}
  this.list.push(b);
  m.floors.forEach((f,fl)=>{f.s.forEach((s,k)=>this.mkStore(b,m,fl,0,k,s[0],s[1],s[2]));f.f.forEach((s,k)=>this.mkStore(b,m,fl,1,k,s[0],s[1],s[2]))});
  return b},
 /* rectangles, in tiles, that already have something on them */
 occupied(){const L=[];for(const p of Parks.list)L.push([p.x-1,p.y-1,p.w+2,p.h+2]);for(const o of Dyn.list)if(o.x!=null)L.push([(o.x/TS|0)-1,(o.y/TS|0)-1,3,3]);return L},
 gen(){this.list=[];this.stores=[];this.floor=0;this.ride=null;this.visitBuys=0;MLS.S=this.fresh();
  const free=Parks.ground(),mm=World.mini.getContext('2d');this.blocked=this.occupied();
  MALLS.forEach((m,i)=>{const p=this.spot(free,m,this.list);if(!p){console.warn('no room for '+m.n);return}this.place(m,p,i);this.blocked.push([p.x-2,p.y-2,p.w+4,p.road+4]);
   mm.fillStyle='#b9bcc2';mm.fillRect(p.x-1,p.y+p.h,p.w+2,5);mm.fillRect(p.x+(p.w>>1)-2,p.y+p.h+5,5,Math.max(0,p.road-p.h-5));mm.fillStyle=m.col;mm.fillRect(p.x,p.y,p.w,p.h);mm.fillStyle='#fff';mm.fillRect(p.x+1,p.y+1,p.w-2,1)});
  Render.chunks.clear();NPC.pc.fill(0);
  /* the save must refer to these buildings by number (your job there, for example), not copy them */
  if(Save.anch)for(const b of this.list)Save.anch.set(b,['b',World.blds.indexOf(b)])}};
/* ================= outside ================= */
const mText=(g,s,x,y,c,sz)=>{g.font='bold '+(sz||7)+'px monospace';g.textAlign='center';g.fillStyle=c||'#fff';g.fillText(s,x,y);g.textAlign='left'};
function mallExterior(g,o,t){const m=MALLS[o.mall-1],X=o.x*TS,Y=o.y*TS,w=o.w*TS,hh=o.h*TS,base=Y+hh,dx=o.dx,night=Env.night>.35,open=NPC.open(o),glass=night?(open?'#ffe9a8':'#3a4a6a'):'#9fd3f0';
 Q(g,'rgba(0,0,0,.25)',X+4,base,w,5);
 if(m.id==='galleria'){/* a tall glass front under a domed atrium */
  Q(g,'#8fa2b4',X,Y-8,w,hh-40);Q(g,'#a8bccc',X+3,Y-5,w-6,hh-48);for(let i=12;i<w-12;i+=24)Q(g,'#7d90a2',X+i,Y-2,12,hh-56);
  g.fillStyle=night?'#ffe9a8':'#bfe8ff';g.beginPath();g.ellipse(X+w/2,Y+16,w*.2,30,0,Math.PI,0);g.fill();g.strokeStyle='#4a6a8a';g.lineWidth=1.5;g.beginPath();g.ellipse(X+w/2,Y+16,w*.2,30,0,Math.PI,0);g.stroke();for(let i=-2;i<=2;i++){g.beginPath();g.moveTo(X+w/2,Y-14);g.lineTo(X+w/2+i*w*.08,Y+16);g.stroke()}
  Q(g,'#e8eef4',X,base-48,w,48);for(let f=0;f<2;f++)for(let i=4;i<w-14;i+=18){if(Math.abs(X+i+7-dx)<30&&f)continue;Q(g,'#2a4a6a',X+i,base-44+f*22,15,17);Q(g,glass,X+i+1,base-43+f*22,13,15);Q(g,'rgba(255,255,255,.35)',X+i+3,base-42+f*22,3,11)}
  Q(g,'#3aa0d8',X,base-25,w,3)}
 else if(m.id==='harbour'){/* brick, a clock tower and striped awnings */
  Q(g,'#8a3a28',X,Y,w,hh-40);for(let i=4;i<hh-44;i+=7)Q(g,'#a04a34',X+3,Y+i,w-6,3);
  const tx=dx-16;Q(g,'#b85a3a',tx,Y-34,32,hh-14);Q(g,'#5a2a1a',tx-3,Y-40,38,7);g.fillStyle='#f4f0e4';g.beginPath();g.arc(dx,Y-22,9,0,7);g.fill();g.strokeStyle='#222';g.lineWidth=1;const a=Env.t/12*6.283-1.57,am=(Env.t%1)*6.283-1.57;g.beginPath();g.moveTo(dx,Y-22);g.lineTo(dx+Math.cos(a)*5,Y-22+Math.sin(a)*5);g.moveTo(dx,Y-22);g.lineTo(dx+Math.cos(am)*7,Y-22+Math.sin(am)*7);g.stroke();
  Q(g,'#d89a6a',X,base-40,w,40);for(let i=5;i<w-16;i+=22){if(Math.abs(X+i+8-dx)<30)continue;Q(g,'#3a2418',X+i,base-28,17,24);Q(g,glass,X+i+2,base-26,13,20);for(let k=0;k<18;k+=3)Q(g,(k/3)&1?'#f4f0e4':'#2f8a5a',X+i+k,base-33,3,7)}}
 else{/* a low parade of little shop fronts with a flat green roof */
  Q(g,'#5a8a5a',X,Y+6,w,hh-46);Q(g,'#6a9a66',X+4,Y+10,w-8,hh-56);for(let i=16;i<w-20;i+=34){Q(g,'#c8ced6',X+i,Y+18,14,10);Q(g,'#8a9098',X+i+2,Y+20,10,6)}
  Q(g,'#f0e8cc',X,base-36,w,36);const C=['#c85a4a','#4a8ac8','#d8a030','#6a9a4a','#8a5a9a'];for(let i=0,k=0;i<w-18;i+=32,k++){if(Math.abs(X+i+14-dx)<28)continue;Q(g,C[k%5],X+i+3,base-30,27,7);Q(g,'#3a2a1a',X+i+6,base-21,21,18);Q(g,glass,X+i+7,base-20,19,16)}}
 /* wide glass entrance under a canopy */
 Q(g,'#26323f',dx-22,base-30,44,30);Q(g,o.open?'#10131a':glass,dx-19,base-27,38,27);Q(g,'#26323f',dx-1,base-27,2,27);Q(g,'#26323f',dx-11,base-27,1,27);Q(g,'#26323f',dx+10,base-27,1,27);
 Q(g,m.col,dx-27,base-36,54,7);Q(g,'rgba(255,255,255,.35)',dx-27,base-36,54,2);
 /* the name */
 g.font='bold 9px monospace';const tw=g.measureText(m.n.toUpperCase()).width+16,sy=base-(m.id==='galleria'?66:m.id==='harbour'?56:52),sw=Math.min(w-4,tw);
 Q(g,'#14181f',dx-sw/2,sy,sw,14);Q(g,m.col,dx-sw/2,sy+12,sw,2);mText(g,m.n.toUpperCase(),dx,sy+10,'#fff',tw>w-4?7:9);Q(g,open?'#5cff8a':'#ff5a5a',dx+sw/2-5,sy+2,3,3);
 if(Mall.decor&&Mall.decor(o))for(let i=4;i<w;i+=10)Q(g,['#ff5a5a','#ffd23f','#5cff8a','#5ad0ff'][(i/10+(t*2|0))%4|0],X+i,base-50+((i/10)&1)*2,4,4)}
{const ob=DR.b;DR.b=function(g,o,t){if(o.mall)return mallExterior(g,o,t);return ob.apply(this,arguments)}}
HB.msignp=[10,5];
const drawBays=(g,o)=>{const L=o.b.lot;for(const s of L.slots){Q(g,'rgba(255,255,255,.55)',s.x-13,s.y-12,1,14);Q(g,'rgba(255,255,255,.55)',s.x+13,s.y-12,1,14)}Q(g,'#e8c84a',o.b.dx-16,L.y,2,48);Q(g,'#e8c84a',o.b.dx+15,L.y,2,48);for(let i=4;i<40;i+=10)Q(g,'rgba(255,255,255,.7)',o.b.dx-12,L.y+i,24,4)};
DR.malllot=drawBays;
DR.msignp=(g,o)=>{const x=Math.round(o.x),y=Math.round(o.y),b=o.b,n=b.lot.slots.filter(s=>!s.car).length;Q(g,'#555',x-1,y-18,2,18);Q(g,'#14306a',x-13,y-34,26,17);mText(g,'P',x-6,y-22,'#fff',10);mText(g,n?String(n):'0',x+6,y-22,n?'#7be07b':'#ff7a7a',8)};
AC.msignp=o=>({n:'Parking sign',a:[['E','Read',()=>toast(o.b.hn+' car park: '+o.b.lot.slots.filter(s=>!s.car).length+' of '+o.b.lot.slots.length+' bays free. Parking is free.')]]});
INTER.add('msignp');
/* ================= inside ================= */
Object.assign(LSZ,{mall:[40,20]});Object.assign(LFL,{mall:'stone'});
/* a sealed-off room against one side wall, with a gap in its front */
function mRoom(P,wall,x,y,w,h,dw){const dx=x+((w-dw)>>1);wall(x,y,4,h);wall(x+4,y,dx-x-4,4);wall(dx+dw,y,x+w-dx-dw,4);return dx}
function lMall(L){const{P,wall,W:wid,H:ht,b}=L,m=MALLS[b.mall-1],fl=Mall.floor=Math.max(0,Math.min(Mall.floor,m.floors.length-1)),f=m.floors[fl],R=wid-m.west-8,west=m.west;
 /* upper floors have no way out to the street */
 if(fl){const i=Int.o.findIndex(o=>o.k==='mat');if(i>=0)Int.o.splice(i,1);Int.sol.push({x:wid/2-8,y:ht-8,w:16,h:8})}
 const stores=Mall.of(b).filter(s=>s.fl===fl);
 for(const s of stores){const x0=s.x0,x1=s.x1,w=x1-x0,cx=(x0+x1)/2,t=s.t,open=Mall.open(s),front=s.front,food=t.kind==='food',plain=!food&&t.kind!=='fun';
  const top=front?MS:32,bot=front?ht-8:MN;
  P('mfloor',x0+4,top+(front?4:0),w-8,bot-top-(front?4:4),{ns:1,s:s.sid,col:t.col});
  P('mhead',x0+4,front?MS+5:2,w-8,front?10:28,{ns:1,st:s});
  /* walls: sides, and the shop front with its doorway */
  wall(x0,top,4,bot-top+(front?0:4));wall(x1-4,top,4,bot-top+(front?0:4));
  const wy=front?MS:MN,door=t.kind==='rest'||t.kind==='play'||food?w-8:36,d0=cx-door/2;
  if(d0>x0+4){wall(x0+4,wy,d0-x0-4,4);wall(d0+door,wy,x1-4-d0-door,4)}
  if(!open&&plain)P('mshut',d0,wy,door,4,{st:s});
  const art=t.art,wallY=front?ht-22:32,desk=front?254:60;
  if(plain||s.type==='furn'){
   for(const xx of[x0+8,x1-44])P('mdisp',xx,wallY,36,12,{st:s,art});
   if(w>=128)P('mdisp',cx-18,wallY,36,12,{st:s,art});
   P('mdisp',x0+10,front?262:80,34,12,{st:s,art});
   P('mcnt',x1-44,desk,36,10,{st:s});P('mstaff',x1-32,desk-12,12,10,{ns:1,st:s})}
  else if(food){const cy=front?234:90;
   P('mcnt',x0+10,cy,w-20,10,{st:s,food:1});P('mstaff',cx-6,front?cy+10:cy-12,12,10,{ns:1,st:s});
   if(front){P('mkitchen',x0+10,ht-24,w-20,14,{st:s})}else P('mkitchen',x0+10,32,w-20,14,{st:s});
   if(!open)P('mshut',x0+10,cy-6,w-20,4,{ns:1,st:s})}
  else if(s.type==='cinema'){P('mcnt',x0+14,238,w-28,10,{st:s,cinema:1});P('mstaff',cx-6,248,12,10,{ns:1,st:s});P('mposter',x0+12,ht-40,24,28,{v:0});P('mposter',x1-36,ht-40,24,28,{v:1});if(w>=120)P('mposter',cx-12,ht-40,24,28,{v:2})}
  else if(s.type==='arcade'){for(let k=0;k<3;k++)P('marcade',x0+12+k*(w-40)/2,ht-30,16,20,{v:k,st:s});P('marcade',x0+10,246,16,20,{v:3,st:s});P('marcade',x1-28,246,16,20,{v:1,st:s})}
  else if(s.type==='play'){P('mplayset',x0+14,ht-52,44,32);P('mplayset',x1-46,232,34,22,{v:1});P('mphoto',x1-32,ht-34,22,26);P('sofa',x0+12,240,32,14,{c:'#e07a20'})}
  else if(s.type==='rest'){for(const xx of[x0+20,x1-40]){P('table',xx,262,18,12,{fc:1});const tb=Int.o[Int.o.length-1];P('chair',xx+5,253,8,8,{tb,face:'d',sy:261,fc:1});P('chair',xx+5,275,8,8,{tb,face:'u',sy:284,fc:1})}P('plant',x0+8,ht-26,8,14);P('plant',x1-18,ht-26,8,14)}
  else if(s.type==='mgmt'){P('desk',x0+14,262,32,12,{pc:1});P('chair',x0+26,276,8,8);P('desk',x1-46,262,32,12,{pc:1});P('cab',x0+8,ht-28,14,18);P('cab',x0+24,ht-28,14,18);P('table',cx-16,ht-30,32,14);P('mboss',cx-6,238,12,14,{ns:1,st:s})}}
 /* ---- the walkway ---- */
 for(const x of m.nx.slice(1).map(a=>a[0]))if(Math.abs(x-wid/2)>60)P('plant',x-4,124,8,12);
 if(!f.food){for(const x of[m.sx[0][0]+26,wid-west-58])P('sofa',x,166,32,12,{c:m.col});P('mbin',m.sx[0][0]+64,166,9,11);P('mbin',wid-west-70,188,9,11)}
 else{const step=wid>560?62:58;let k=0;for(let x=west+26;x+18<wid-west-14;x+=step,k++){P('table',x,166,18,12,{fc:1});const tb=Int.o[Int.o.length-1];P('chair',x+5,157,8,8,{tb,face:'d',sy:165,fc:1});P('chair',x+5,179,8,8,{tb,face:'u',sy:188,fc:1})}
  P('mbin',west+8,166,9,11);P('mbin',wid-west-6,166,9,11)}
 P('mdir',wid/2-56,188,14,18);
 if(!fl){P('minfo',wid/2+24,188,38,10);P('mstaff',wid/2+37,176,12,10,{ns:1,info:1})}
 P('mboard',wid/2-48,123,96,9,{ns:1});
 /* ---- west side: lift and escalators ---- */
 if(m.floors.length>1){P('mlift',14,32,30,18);
  if(fl<m.floors.length-1)P('mesc',10,140,18,48,{ns:1,up:1});
  if(fl>0)P('mesc',31,140,18,48,{ns:1,up:0})}
 else P('plant',14,36,8,14);
 P('sofa',12,ht-66,28,12,{c:m.col});P('plant',12,ht-28,8,14);P('mcam',10,34,8,6,{ns:1});P('mcam',wid-18,130,8,6,{ns:1});
 /* ---- east side: toilets, and the security office on the ground floor ---- */
 const ex=wid-m.west-8,ew=m.west;
 mRoom(P,wall,ex,32,ew,88,24);wall(ex,116,4,8);
 const dx0=ex+((ew-24)>>1);wall(ex+4,116,dx0-ex-4,4);wall(dx0+24,116,ex+ew-dx0-24,4);
 P('mwc',wid-30,34,20,16);P('msink',ex+8,60,10,14);P('mlsign',ex+4,106,ew-4,9,{ns:1,txt:'TOILETS'});
 if(!fl){wall(ex,MS,4,ht-8-MS);const sd=ex+((ew-24)>>1);wall(ex+4,MS,sd-ex-4,4);wall(sd+24,MS,ex+ew-sd-24,4);
  P('mdoor',sd,MS,24,4,{open:Mall.staffed(b)});P('mlsign',ex+4,MS+6,ew-4,9,{ns:1,txt:'SECURITY'});P('mmonitor',ex+10,ht-28,ew-18,16)}
 else P('plant',wid-22,ht-28,8,14);
 if(Mall.extras)Mall.extras(L,m,fl,f)}
LAY.mall=lMall;
{const og=Int.gen;Int.gen=function(b){if(b.mall){const m=MALLS[b.mall-1];LSZ.mall=[m.W/16,MH/16];LFL.mall=m.floor}const r=og.apply(this,arguments);if(b.mall&&Mall.populate)Mall.populate(b);return r}}
{const oe=Int.enter;Int.enter=function(b){if(b.mall){Mall.floor=0;Mall.ride=null;Mall.visitBuys=0;const S=Mall.S();S.seen[b.mall]=1;S.vis++}const r=oe.apply(this,arguments);if(b.mall&&Mall.arrive)Mall.arrive(b);return r}}
{const ox=Int.exit;Int.exit=function(){const b=this.b;if(b&&b.mall){Mall.ride=null;if(Mall.leave)Mall.leave(b)}return ox.apply(this,arguments)}}
/* ---- floors ---- */
Mall.goFloor=function(fl,x,y){const b=Int.b;if(!b||!b.mall)return;if(Food.S().meal)Food.packUp('You take the rest of your food with you.');
 this.floor=fl;Int.gen(b);Pl.x=x;Pl.y=y;Pl.vx=Pl.vy=0;Pl.sit=null;cand=null;Cam.snap=true;try{Jobs.onEnter(b)}catch(e){}toast(MALLS[b.mall-1].floors[this.floor].n)};
Mall.escalate=function(up){if(this.ride)return;const x=up?19:40;this.ride={t:0,up,x,to:this.floor+(up?1:-1)};Pl.vx=Pl.vy=0;toast(up?'Going up…':'Going down…')};
Mall.lift=function(){const b=Int.b,m=MALLS[b.mall-1];panel('Lift','Which floor?',m.floors.map((f,i)=>[(i===this.floor?'● ':'')+f.n,()=>{if(i!==this.floor){show('play');this.goFloor(i,29,60)}return null}]).reverse().concat([['Stay here',()=>null]]))};
/* ---- art ---- */
Object.assign(IO,{
 mfloor:(g,o)=>{g.globalAlpha=.16;Q(g,o.col,o.x,o.y,o.w,o.h);g.globalAlpha=1},
 mhead:(g,o)=>{const s=o.st;Q(g,s.t.col,o.x,o.y,o.w,o.h);Q(g,'rgba(255,255,255,.18)',o.x,o.y,o.w,1);g.font='bold 7px monospace';const n=s.hn,fit=g.measureText(n).width<=o.w-4;
  mText(g,n,o.x+o.w/2,o.y+(s.front?8:13),'#fff',fit?7:6);if(!s.front){const d=typeof Deals!=='undefined'&&s.t.kind!=='fun'?Deals.offer(s):null;mText(g,!Mall.open(s)?'CLOSED':d&&Deals.left(d)?'★ '+Deals.label(d):(s.t.sub||s.t.cat).slice(0,Math.floor(o.w/4.2)),o.x+o.w/2,o.y+23,!Mall.open(s)?'#ffb0b0':d?'#ffe070':'rgba(255,255,255,.75)',6)}},
 mdisp:(g,o,t)=>{const a=o.art,c=o.st.t.col;
  if(a==='rack'){BX(g,o,'#555','#333');for(let i=0;i<o.w-4;i+=4)Q(g,GC[(i+o.s+o.st.sid)%7],o.x+2+i,o.y+2,3,o.h-6)}
  else if(a==='shoerack'){BX(g,o,'#8a6a42','#5a4128');for(let i=0;i<o.w-6;i+=8){Q(g,GC[(i/8+o.s)%7],o.x+2+i,o.y+3,5,2);Q(g,GC[(i/8+o.s+3)%7],o.x+2+i,o.y+7,5,2)}}
  else if(a==='case'){BX(g,o,'#bfe0f0','#6a5a2a');for(let i=0;i<o.w-6;i+=8){Q(g,'#e8c84a',o.x+4+i,o.y+3,3,3);Q(g,Math.sin(t*3+i+o.x)>.6?'#fff':'#5ad0ff',o.x+5+i,o.y+4,1,1)}}
  else if(a==='bookcase')IO.bookcase(g,o,t);
  else if(a==='etable'){BX(g,o,'#c8ced6','#8a929c');for(let i=0;i<o.w-6;i+=10){Q(g,'#14181f',o.x+3+i,o.y-2,7,7);Q(g,['#5ad0ff','#7be07b','#ff9ad0'][(i/10+(t|0))%3],o.x+4+i,o.y-1,5,5)}}
  else if(a==='furndisp'){Q(g,'rgba(0,0,0,.2)',o.x,o.y+o.h,o.w,2);Q(g,'#6a4a7a',o.x,o.y+2,18,9);Q(g,'#8a6aa0',o.x+2,o.y+4,14,4);Q(g,'#b08a5a',o.x+22,o.y+5,13,6);Q(g,'#ffe9a0',o.x+26,o.y-3,5,4);Q(g,'#555',o.x+28,o.y+1,1,4)}
  else IO.shelf(g,o,t);
  Q(g,c,o.x,o.y+o.h-2,o.w,1)},
 mcnt:(g,o,t)=>{const c=o.st.t.col;BX(g,o,'#d8d0c0','#8a8070');Q(g,c,o.x,o.y+o.h-5,o.w,2);Q(g,'#222',o.x+o.w-11,o.y-3,8,5);Q(g,'#7be07b',o.x+o.w-10,o.y-2,6,3);
  if(o.food){const C=['#d8a050','#c83a2a','#6ab04a','#f0e0a0','#e8a0c0'];for(let i=0;i<3;i++)Q(g,C[(i+o.st.sid)%5],o.x+5+i*11,o.y+1,7,4)}},
 mkitchen:(g,o,t)=>{BX(g,o,'#9aa0a8','#5a6068');const p=o.st.type;for(let i=0;i<o.w-16;i+=18){if(p==='pizza'||p==='bakery'){Q(g,'#6a2a1a',o.x+3+i,o.y+2,12,9);Q(g,t*5%2<1?'#f60':'#fa0',o.x+5+i,o.y+6,8,3)}else if(p==='juice'){Q(g,'#dfe8f0',o.x+5+i,o.y+2,7,9);Q(g,['#f0902a','#e04a6a','#8ac030'][(i/18|0)%3],o.x+6+i,o.y+5,5,5)}else if(p==='cafe'){Q(g,'#333',o.x+4+i,o.y+2,10,9);Q(g,'rgba(255,255,255,.5)',o.x+8+i,o.y-2-((t*5+i)%3|0),1,3)}else if(p==='dessert'){for(let k=0;k<3;k++)Q(g,['#f8c8d8','#c89060','#f8f0c0'][k],o.x+3+i+k*4,o.y+3,4,5)}else{Q(g,'#222',o.x+3+i,o.y+2,12,6);Q(g,t*6%2<1?'#f60':'#fa0',o.x+5+i,o.y+4,3,2)}}},
 mshut:(g,o)=>{Q(g,'#6a7078',o.x,o.y-14,o.w,18);for(let y=-12;y<3;y+=3)Q(g,'#4a5058',o.x,o.y+y,o.w,1);if(o.w>30)mText(g,'CLOSED',o.x+o.w/2,o.y-4,'#ffb0b0',6)},
 mlsign:(g,o)=>{Q(g,'#14181f',o.x+1,o.y,o.w-2,o.h);mText(g,o.txt,o.x+o.w/2,o.y+7,'#9fd3f0',6)},
 mbin:(g,o)=>{BX(g,o,'#4a5a4a','#2a3a2a');Q(g,'#222',o.x+2,o.y+2,o.w-4,2)},
 mdir:(g,o,t)=>{Q(g,'#444',o.x+6,o.y+12,2,6);BX(g,{x:o.x,y:o.y,w:o.w,h:13},'#14306a','#0a1a40');for(let i=0;i<3;i++)Q(g,'#cfe0ff',o.x+2,o.y+2+i*3,o.w-4,1);Q(g,(t*2|0)%2?'#ffd23f':'#ff5a5a',o.x+o.w-5,o.y+2,3,3)},
 minfo:(g,o)=>{BX(g,o,'#e8eef4','#8a96a8');mText(g,'i',o.x+7,o.y+7,'#14306a',9);Q(g,'#222',o.x+o.w-12,o.y-3,8,5)},
 mboard:(g,o,t)=>{Q(g,'#14181f',o.x,o.y,o.w,o.h);const b=Int.b,e=Mall.event&&Mall.event(b),s=(e?e.n:'Welcome to '+MALLS[b.mall-1].n)+'   ★   Open '+hrsTxt(b)+'   ★   ';g.save();g.beginPath();g.rect(o.x+1,o.y,o.w-2,o.h);g.clip();g.font='bold 6px monospace';g.fillStyle=e?'#ffd23f':'#5ad0ff';const w=g.measureText(s).width,x=o.x+1-(t*18%w);g.fillText(s,x,o.y+7);g.fillText(s,x+w,o.y+7);g.restore()},
 mlift:(g,o)=>{BX(g,o,'#aab2bc','#6a727c');Q(g,'#39424e',o.x+3,o.y+3,o.w-6,o.h-6);Q(g,'#9aa4b0',o.x+4,o.y+4,(o.w-9)/2,o.h-7);Q(g,'#9aa4b0',o.x+o.w/2+1,o.y+4,(o.w-9)/2,o.h-7);mText(g,String(Mall.floor),o.x+o.w/2,o.y+2,'#ffd23f',6)},
 mesc:(g,o,t)=>{Q(g,'#3a424e',o.x,o.y,o.w,o.h);Q(g,'#8a94a0',o.x+2,o.y,o.w-4,o.h);const d=o.up?-1:1;for(let i=0;i<o.h;i+=6){const y=o.y+(((i+t*14*d)%o.h)+o.h)%o.h;Q(g,'#5a646e',o.x+2,y,o.w-4,2)}Q(g,'#222',o.x,o.y,2,o.h);Q(g,'#222',o.x+o.w-2,o.y,2,o.h);mText(g,o.up?'▲':'▼',o.x+o.w/2,o.y-2,o.up?'#7be07b':'#ffd23f',8)},
 mcam:(g,o,t)=>{Q(g,'#333',o.x,o.y,o.w,4);Q(g,'#111',o.x+2,o.y+4,4,2);Q(g,(t*2|0)%2?'#f33':'#600',o.x+6,o.y+1,1,1)},
 mwc:(g,o)=>{Q(g,'#dfe4e8',o.x,o.y,o.w,o.h);Q(g,'#aab0b6',o.x+o.w/2,o.y,1,o.h);mText(g,'WC',o.x+o.w/2,o.y+11,'#3a6aa8',7)},
 msink:(g,o)=>{BX(g,o,'#eef2f6','#9aa0a8');Q(g,'#6ab0e0',o.x+3,o.y+3,4,5)},
 mdoor:(g,o)=>{if(!o.open){Q(g,'#5a6470',o.x,o.y-10,o.w,14);Q(g,'#e8c14a',o.x+o.w-6,o.y-4,2,2);Q(g,'#39424e',o.x+o.w/2,o.y-10,1,14)}},
 mmonitor:(g,o,t)=>{BX(g,o,'#3a4450','#1e242c');for(let i=0;i<3;i++){const x=o.x+2+i*(o.w-4)/3;Q(g,'#0c1c28',x,o.y+2,(o.w-10)/3,9);Q(g,'#4a9ac8',x+1+((t*3+i*2)%5|0),o.y+5,2,3)}},
 mposter:(g,o)=>{const V=[['#1a2a5a','#ffd23f'],['#5a1a2a','#5ad0ff'],['#1a4a3a','#ff9ad0']][o.v];Q(g,'#e8c14a',o.x,o.y,o.w,o.h);Q(g,V[0],o.x+2,o.y+2,o.w-4,o.h-4);Q(g,V[1],o.x+6,o.y+7,o.w-12,o.w-12);Q(g,'#fff',o.x+5,o.y+o.h-8,o.w-10,2)},
 marcade:(g,o,t)=>{BX(g,o,['#8a2ac8','#c82a5a','#1f7ac0','#2a9a4a'][o.v],'#14181f');Q(g,['#5ad0ff','#ffd23f','#7be07b','#ff7ad0'][((t*3|0)+o.v)%4],o.x+2,o.y+3,o.w-4,7);Q(g,'#eee',o.x+3,o.y+13,2,2);Q(g,'#f44',o.x+9,o.y+13,3,3)},
 mplayset:(g,o,t)=>{Q(g,'rgba(0,0,0,.2)',o.x,o.y+o.h-2,o.w,3);if(o.v){Q(g,'#3a8ad8',o.x,o.y+8,o.w,o.h-10);for(let i=0;i<18;i++)Q(g,GC[(i*3)%7],o.x+3+(i*11%(o.w-8)),o.y+11+(i*7%(o.h-18)),3,3)}else{Q(g,'#e0a020',o.x,o.y+6,4,o.h-6);Q(g,'#e0a020',o.x+18,o.y+6,4,o.h-6);Q(g,'#d8402a',o.x-2,o.y,26,7);for(let i=0;i<18;i++)Q(g,'#3ac06a',o.x+20+i,o.y+10+i,6,3)}
  if(Env.t>=9&&Env.t<20){const a=t*1.5+o.x,kx=o.x+o.w/2+Math.round(Math.cos(a)*12),ky=o.y+o.h-4+Math.round(Math.sin(a)*3),hop=Math.round(Math.abs(Math.sin(t*8+o.x))*3);Q(g,'#3a4a6a',kx-2,ky-4,4,4);Q(g,'#e05a4a',kx-3,ky-8-hop,6,4);Q(g,'#e8b88a',kx-2,ky-12-hop,5,4);Q(g,'#3a2616',kx-2,ky-13-hop,5,2)}},
 mphoto:(g,o)=>{BX(g,o,'#c83a6a','#7a1a3a');Q(g,'#14181f',o.x+3,o.y+8,o.w-6,o.h-11);Q(g,'#5a1a2a',o.x+3,o.y+8,6,o.h-11);mText(g,'PHOTO',o.x+o.w/2,o.y+6,'#fff',5)},
 mstaff:(g,o,t)=>{const s=o.st,b=Int.b;if(s?!Mall.open(s):!NPC.open(b))return;const d=o.d||(o.d=Food.look((s?s.sid*7:b.mall*13)%997,{sc:s?s.t.col:'#14306a',pc:'#2a2a34'}));d.x=o.x+o.w/2;d.y=o.y+o.h;d.face=s&&s.front&&s.t.kind!=='food'?'d':s&&s.front?'u':'d';DR.npc(g,d,t)}});
/* ---- what things do ---- */
Object.assign(IA,{
 mcnt:o=>{const s=o.st;if(o.cinema)return{n:s.hn,a:[E_('Buy a ticket',()=>Mall.cinema(s))]};
  return{n:s.hn+(Mall.open(s)?'':' (closed)'),a:[E_(s.t.kind==='food'?'Order':'Browse goods',()=>Mall.shop(s)),R_('Ask the assistant',()=>Mall.assist(s))]}},
 mdisp:o=>({n:o.st.hn,a:[E_('Look through the '+(o.art==='rack'?'rails':o.art==='case'?'display case':'display'),()=>Mall.shop(o.st))]}),
 mbin:o=>({n:'Rubbish Bin',a:[E_('Search',()=>{if(o.dd===Ev.day){toast('Nothing else in there.');return}if(giveLoot(BINL))o.dd=Ev.day})]}),
 msink:()=>({n:'Sink',a:[E_('Wash up',()=>{PD.en=Math.min(100,PD.en+4);toast('You splash some water on your face.')})]}),
 mwc:()=>({n:'Toilets',a:[E_('Use',()=>{const S=Mall.S(),k='wc';if(S.day[k]===Ev.day+':'+(Env.t|0)){toast('You have only just been.');return}S.day[k]=Ev.day+':'+(Env.t|0);PD.st=Math.min(PD.smax,PD.st+15);toast('Much better.')})]}),
 mesc:o=>({n:'Escalator',a:[E_(o.up?'Ride up':'Ride down',()=>Mall.escalate(o.up))]}),
 mlift:()=>({n:'Lift',a:[E_('Call the lift',()=>Mall.lift())]}),
 mdir:()=>({n:'Mall directory',a:[E_('Read the directory',()=>Mall.directory(Int.b))]}),
 mmonitor:()=>({n:'Security monitors',a:[E_('Watch',()=>toast('Camera feeds from all over the mall. Nothing out of the ordinary.'))]}),
 mdoor:o=>o.open?null:{n:'Staff only',a:[E_('Try the door',()=>toast('Security staff only.'))]}});
IO.table=(ot=>function(g,o,t){if(!o.fc)return ot.apply(this,arguments);BX(g,o,'#e8eef4','#8a96a8');const m=Food.S().meal;
 if(m&&m.served&&Pl.sit&&Pl.sit.ch&&Pl.sit.ch.tb===o){const y=Pl.sit.ch.face==='d'?o.y+5:o.y+o.h-5;Q(g,'#fff',Pl.sit.ch.x-1,y-3,11,6);m.items.slice(0,3).forEach((u,i)=>fEmoji(g,ITEMS[u.id].i,Pl.sit.ch.x+4+(i-(Math.min(3,m.items.length)-1)/2)*7,y+2,7))}
 else Q(g,'#c33',o.x+o.w/2-1,o.y+3,3,3)})(IO.table);
{const ot=IA.table;IA.table=o=>{if(!o.fc)return ot(o);const here=Pl.sit&&Pl.sit.ch&&Pl.sit.ch.tb===o;
 return{n:'Food court table',a:[E_(here?'Eat from your bag':'Sit down',()=>{if(here){Food.fromBag();return}Food.sit(Food.freeChair(o))}),R_('Eat from your bag',()=>{if(!here&&!Food.sit(Food.freeChair(o)))return;Food.fromBag()})]}}}
{const oc=IA.chair;IA.chair=o=>{if(!o.fc)return oc(o);if(Pl.sit&&Pl.sit.ch===o)return IA.table(o.tb);return{n:'Chair',a:[E_('Sit',()=>Food.sit(o))]}}}
/* ================= making the existing systems understand a mall store ================= */
{const o=Deals.sid;Deals.sid=function(t){return t&&t.k==='mstore'?t.sid:o.apply(this,arguments)}}
{const o=Ph.shopOf;Ph.shopOf=function(b){return b&&b.k==='mstore'&&b.t.kind==='elec'?{b,name:b.hn,x:b.dx,y:b.dy}:o.apply(this,arguments)}}
{const od=drawShop;drawShop=function(){const s=shopO;if(!s||s.k!=='mstore')return od.apply(this,arguments);$('shopl').style.maxHeight='56vh';$('shopl').style.overflowY='auto';shopTab=shopTab>1?0:shopTab;
  if(s.t.kind==='cloth')return Mall.drawCloth(s);if(s.t.kind==='furn')return Mall.drawFurn(s);
  const r=od.apply(this,arguments);if(s.t.kind!=='elec'){$('shopT').textContent=s.hn}else $('shopM').textContent='Electronics · Cash: $'+PD.money+' · Open '+hrsTxt(s);return r}}
{const o=Wardrobe.stock;Wardrobe.stock=function(b){if(!b||b.k!=='mstore')return o.apply(this,arguments);return(b.t.w||[]).concat(b.t.s||[]).map(id=>CLO[id]).filter(c=>c&&!c.ach)}}
Mall.basePrice=null;
{const o=Wardrobe.price;Mall.basePrice=(s,c)=>o.call(Wardrobe,s,c);Wardrobe.price=function(b,c){const p=o.apply(this,arguments);if(!b||b.k!=='mstore')return p;const d=Mall.cut(b,c.id);return d?Deals.off(p,d.p):p}}
{const o=Prop.furnPrice;Mall.baseFurn=(id,st)=>o.call(Prop,id,st);Prop.furnPrice=function(id,st){const p=o.apply(this,arguments),s=state==='shop'&&shopO&&shopO.k==='mstore'&&shopO.t.kind==='furn'?shopO:null,d=s&&Mall.cut(s);return d?Deals.off(p,d.p):p}}
{const o=Wardrobe.buy;Wardrobe.buy=function(b,id){const had=Wardrobe.owned(id),r=o.apply(this,arguments);if(r&&!had&&b&&b.k==='mstore'){Mall.bought(b,1,CLO[id].n);const d=Mall.cut(b,id);if(d&&!CLO[id].inv)Deals.use(d)}return r}}
{const o=Eco.buy;Eco.buy=function(b,id){const r=o.apply(this,arguments);if(r===true&&b&&b.k==='mstore'&&b.t.kind!=='cloth')Mall.bought(b,1,ITEMS[id].n);return r}}
{const o=Deals.take;Deals.take=function(t,q,label){const r=o.apply(this,arguments);if(r&&t&&t.k==='mstore')Mall.bought(t,q.give.reduce((a,g)=>a+g[1],0),label);return r}}
for(const k of['buyPhone','buyItem']){const o=Ph[k];Ph[k]=function(id){const r=o.apply(this,arguments);if(r&&state==='shop'&&shopO&&shopO.k==='mstore')Mall.bought(shopO,1,k==='buyPhone'?this.MODELS[id].n:ITEMS[id].n);return r}}
{const o=Food.charge;Food.charge=function(b,total){const what=this.cart.map(c=>c.qty+'× '+c.name).join(', '),r=o.apply(this,arguments);if(r&&b&&b.k==='mstore')Mall.bought(b,1,what);return r}}
/* a sale across the whole mall also comes off the food */
{const o=Food.price;Food.price=function(b,id){const p=o.apply(this,arguments);if(b&&b.k==='mstore'){const d=Deals.offer(b);if(d&&d.kind==='pct'&&d.all&&Deals.left(d)){const now=Math.max(1,Deals.off(p.full,d.p));if(now<p.now)return{now,full:p.full,tag:Deals.label(d)}}}return p}}
{const o=Food.sitDown;Food.sitDown=function(b,units){const r=o.apply(this,arguments),m=this.S().meal;if(m&&b.k==='mstore'){m.bi=World.blds.indexOf(b.mall);m.wait=2.2}return r}}
{const o=Food.open;Food.open=function(b){if(b&&b.k==='mstore'&&!NPC.open(b.mall)){toast(b.mall.hn+' is closed.');return}return o.apply(this,arguments)}}
/* ---- using the things bought here ---- */
{const ou=useSlot;useSlot=function(i){const s=PD.inv[i],it=s&&ITEMS[s.id];if(!it||!it.mall)return ou.apply(this,arguments);if(state==='inv')show('play');Mall.use(i,it)}}
Mall.use=function(i,it){const S=this.S(),today=k=>{if(S.day[k]===Ev.day){toast('You have done enough of that for today.');return false}S.day[k]=Ev.day;return true},spend=()=>{const s=PD.inv[i];if(--s.n<=0)PD.inv[i]=null;invChanged()};
 if(it.mall==='gift'){const near=Pl.in&&Pl.in.mall&&this.actors.find(a=>a.role!=='child'&&Math.hypot(a.x-Pl.x,a.y-Pl.y)<34);
  if(near){near.say=['For me? Thank you!',3];near.d.lik=Math.min(100,near.d.lik+20);near.d.mem.gift++;PD.rep=Math.min(100,PD.rep+1);spend();toast('They love the '+it.n.toLowerCase()+'.');return}
  const d=NPC.act.filter(d=>d.mode!=='down'&&Math.hypot(d.x-Pl.x,d.y-Pl.y)<34).sort((a,c)=>Math.hypot(a.x-Pl.x,a.y-Pl.y)-Math.hypot(c.x-Pl.x,c.y-Pl.y))[0];
  if(!d){toast('Stand next to someone to give them the '+it.n.toLowerCase()+'.');return}const v=Math.min(45,8+it.p/5|0);d.lik=Math.min(100,d.lik+v);d.mem.gift++;d.em='❤';d.emt=2;PD.rep=Math.min(100,PD.rep+1);spend();toast(d.name+' loves the '+it.n.toLowerCase()+'.');return}
 if(it.mall==='read'){if(!today('read:'+it.id))return;PD.en=Math.min(100,PD.en+12);PD.st=Math.min(PD.smax,PD.st+10);panel(it.n,it.id==='m_guide'?areaGuide():it.id==='m_comic'?'Captain Comet clings to the ledge. Below, the city holds its breath. To be continued…':'Chapter nine. The detective had been looking at the wrong door the whole time.\n\nYou feel rested.');return}
 if(Pl.in&&(it.id==='m_kite'||it.id==='m_ball')){toast('Take it outside.');return}
 if(!today('use:'+it.id))return;PD.en=Math.min(100,PD.en+(it.mall==='train'?10:8));PD.st=PD.smax;Pl.use=.5;toast(it.mall==='train'?'A quick workout. You feel sharp.':'You have a good few minutes with the '+it.n.toLowerCase()+'.')};
const areaGuide=()=>{const s=World.sites[World.region[Math.min(H-1,Pl.y/TS|0)*W+Math.min(W-1,Pl.x/TS|0)]];return'Guidebook: '+(Pl.in&&Pl.in.mall?Pl.in.hn+' is one of three shopping malls in the city.':s.n+' is known as a '+RN[s.t].toLowerCase()+' district.')+'\n\n'+Mall.list.map(b=>b.hn+' – '+World.sites[b.site].n).join('\n')};
/* ================= wiring ================= */
{const og=genWorld;genWorld=function(){MLS.S=Mall.fresh();const r=og.apply(this,arguments);try{Mall.gen()}catch(e){console.warn('mall',e)}return r}}
Save.ROOTS.push(['Mall',()=>MLS.S]);
