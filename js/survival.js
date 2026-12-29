'use strict';
/* ===== SURVIVAL & CRAFTING: hunger, thirst, energy, food, water, gathering, crafting, stations, sleeping, saving.
   Extends the existing inventory (ITEMS/addItem), shops (BIZ/Eco), world props (INTER/AC), interiors (IA/Int) and time (Env). ===== */
const SV_CAT={food:'Food',drink:'Drink',material:'Material',craft:'Crafted',medical:'Medical',gear:'Gear',misc:'Misc'};
Object.assign(ITEMS,{
 /* materials */
 wood:{n:'Wood',i:'🪵',c:'#8a5a2a',type:'misc',cat:'material',max:40,p:4,d:'Logs and branches. Used for planks, fires, tools and boxes.'},
 stone:{n:'Stone',i:'🪨',c:'#8a8f96',type:'misc',cat:'material',max:40,p:3,d:'Rough stone. Used for fires and cooking stations.'},
 metal:{n:'Metal',i:'🔩',c:'#9aa7b8',type:'misc',cat:'material',max:40,p:10,d:'Solid metal. Used for tools, boxes and parts.'},
 cloth:{n:'Cloth',i:'🧵',c:'#c9b79a',type:'misc',cat:'material',max:40,p:5,d:'Rags and fabric. Used for bandages, rope and rods.'},
 plastic:{n:'Plastic',i:'🧴',c:'#6aa8d8',type:'misc',cat:'material',max:40,p:4,d:'Plastic scraps. Used for containers and fuel cans.'},
 elec:{n:'Electronic Parts',i:'🔌',c:'#4a9a6a',type:'misc',cat:'material',max:20,p:18,d:'Circuit boards and wires. Used for advanced equipment.'},
 wplank:{n:'Wooden Planks',i:'🟫',c:'#a8743a',type:'misc',cat:'material',max:40,p:7,d:'Cut planks. A building material.'},
 rope:{n:'Rope',i:'🪢',c:'#b89a5a',type:'misc',cat:'material',max:20,p:8,d:'Twisted cloth rope.'},
 /* containers */
 cbottle:{n:'Water Container',i:'🪣',c:'#6aa8d8',type:'misc',cat:'drink',max:12,p:3,d:'Empty. Fill it at a well, fountain, tap or lake (use it with F).'},
 dwater:{n:'Dirty Water',i:'🌊',c:'#7a7a4a',type:'food',cat:'drink',th:25,sick:.4,dmg:8,ret:'cbottle',max:12,p:1,d:'Untreated lake water. Boil it at a fire to make it safe.'},
 /* raw ingredients */
 berries:{n:'Wild Berries',i:'🫐',c:'#4a4aa8',type:'food',cat:'food',hu:8,th:5,heal:2,max:20,p:3,d:'Foraged from bushes.'},
 banana:{n:'Banana',i:'🍌',c:'#e8d04a',type:'food',cat:'food',hu:12,th:4,st:6,max:20,p:3,d:'Quick fruit.'},
 bread:{n:'Bread',i:'🍞',c:'#d8b070',type:'food',cat:'food',hu:22,max:20,p:4,d:'A plain loaf.'},
 canned:{n:'Canned Food',i:'🥫',c:'#a85a3a',type:'food',cat:'food',hu:30,th:3,max:12,p:6,d:'Lasts for ever. Better heated.'},
 rawmeat:{n:'Raw Meat',i:'🥩',c:'#c04a4a',type:'food',cat:'food',hu:10,sick:.6,dmg:10,max:12,p:8,d:'Cook it first, or risk getting sick.'},
 rawfish:{n:'Raw Fish',i:'🐟',c:'#6a9ac0',type:'food',cat:'food',hu:9,sick:.5,dmg:8,max:12,p:7,d:'Cook it first, or risk getting sick.'},
 veg:{n:'Vegetables',i:'🥕',c:'#e08a3a',type:'food',cat:'food',hu:12,th:3,heal:2,max:20,p:4,d:'Fresh vegetables. Good for cooking.'},
 snack:{n:'Snack Bar',i:'🍫',c:'#6a3a1a',type:'food',cat:'food',hu:10,st:12,max:20,p:3,d:'A small energy snack.'},
 juice:{n:'Fruit Juice',i:'🧃',c:'#e8962a',type:'food',cat:'drink',th:30,hu:5,st:10,max:12,p:4,d:'Sweet and refreshing.'},
 /* cooked meals */
 hcan:{n:'Hot Canned Meal',i:'🍲',c:'#c8683a',type:'food',cat:'food',hu:45,th:4,heal:4,max:10,p:8,d:'Canned food, heated over a fire.'},
 cmeat:{n:'Cooked Meat',i:'🍖',c:'#a8602a',type:'food',cat:'food',hu:40,heal:8,st:10,max:10,p:12,d:'Safe and filling.'},
 cfish:{n:'Cooked Fish',i:'🍤',c:'#e8a06a',type:'food',cat:'food',hu:36,th:2,heal:10,max:10,p:11,d:'Safe and filling.'},
 rveg:{n:'Roasted Vegetables',i:'🥗',c:'#7ab04a',type:'food',cat:'food',hu:24,th:6,heal:5,max:10,p:6,d:'Simple and healthy.'},
 sandwich:{n:'Sandwich',i:'🥪',c:'#d8b070',type:'food',cat:'food',hu:42,th:2,st:10,max:10,p:10,d:'Bread and cooked meat.'},
 soup:{n:'Hot Soup',i:'🍜',c:'#e0a050',type:'food',cat:'food',hu:32,th:22,heal:10,max:10,p:9,d:'Fills you up and quenches thirst.'},
 stew:{n:'Hearty Stew',i:'🥘',c:'#a8602a',type:'food',cat:'food',hu:62,th:12,heal:20,st:15,max:10,p:16,d:'The best meal you can cook.'},
 /* crafted gear, containers and stations */
 rod:{n:'Fishing Rod',i:'🎣',c:'#a8743a',type:'tool',cat:'gear',max:1,p:25,d:'Hold it near water and press F to fish.'},
 btool:{n:'Basic Tool',i:'🛠️',c:'#9aa7b8',type:'tool',cat:'gear',max:1,p:30,d:'Carry it to gather more wood and stone.'},
 sbox:{n:'Storage Box',i:'📦',c:'#a8743a',type:'misc',cat:'craft',max:4,p:40,place:'sboxw',d:'Place it (F) to store 16 stacks of items.'},
 campfirei:{n:'Campfire',i:'🔥',c:'#e8602a',type:'misc',cat:'craft',max:4,p:15,place:'campfire',d:'Place it (F). Basic cooking and warmth.'},
 wbi:{n:'Workbench',i:'🪚',c:'#8a5a2a',type:'misc',cat:'craft',max:2,p:70,place:'wbw',d:'Place it (F). Basic tools and storage.'},
 tbi:{n:'Tool Bench',i:'⚒️',c:'#5a6068',type:'misc',cat:'craft',max:2,p:160,place:'tbw',d:'Place it (F). Advanced equipment.'},
 cooki:{n:'Cooking Station',i:'🍳',c:'#c8c8d0',type:'misc',cat:'craft',max:2,p:85,place:'cookst',d:'Place it (F). Advanced meals.'},
 manual:{n:'Survival Manual',i:'📖',c:'#4a6aa8',type:'misc',cat:'misc',max:5,p:50,d:'Read it (F) to learn a new recipe.'}});
/* existing items now take part in the survival needs */
Object.assign(ITEMS.food,{hu:32,cat:'food'});Object.assign(ITEMS.soda,{cat:'drink',th:22,hu:3});
Object.assign(ITEMS.water,{cat:'drink',th:40,st:10,ret:'cbottle',d:'Clean drinking water. Leaves an empty container.'});
Object.assign(ITEMS.chips,{hu:10,cat:'food'});Object.assign(ITEMS.coffee,{cat:'drink',th:12,en:12});
Object.assign(ITEMS.meal,{hu:55,th:6,cat:'food'});Object.assign(ITEMS.apple,{hu:9,th:5,cat:'food'});
ITEMS.medkit.cat='medical';ITEMS.bandage.cat='medical';ITEMS.pills.cat='medical';ITEMS.scrap.cat='material';ITEMS.scrap.d='Scrap metal. Smelt 3 into 1 Metal at a workbench.';
for(const k in ITEMS)ITEMS[k].id=k;
const itCat=it=>it.cat||(it.type==='food'?'food':['weapon','tool','cloth'].includes(it.type)?'gear':'misc');
/* shops sell food, drinks and materials; loot containers hold them */
BIZ.grocery.s.push('apple','banana','bread','canned','rawmeat','rawfish','veg','snack','juice','cbottle');
BIZ.restaurant.s.push('sandwich','soup','juice','bread');BIZ.clothing.s.push('cloth');
BIZ.hardware.s.push('wood','metal','plastic','rope','elec','cbottle','stone');BIZ.repair.s.push('metal','elec','plastic');
BIZ.petrol.s.push('snack','juice','cbottle');BIZ.medical.s.push('bandage');
LOOT.push('bread','canned','banana','wood','cloth','plastic','cbottle','snack','manual');BINL.push('plastic','cloth','plastic','elec','cbottle','scrap','metal');
CONT.fridge.push('bread','canned','veg','rawmeat','juice','banana','berries');CONT.drawer.push('cloth','snack');CONT.wardrobe.push('cloth','cloth');
CONT.crates.push('wood','metal','plastic','cloth','canned');CONT.cab.push('canned','cloth','cbottle','bread');CONT.locker.push('metal','elec');
CONT.hay.push('veg','berries');CONT.desk.push('elec','plastic');if(CONT.cache)CONT.cache.push('manual');
/* gatherable world props */
['tree','pine','dead','palm','log','rock','bush'].forEach(k=>INTER.add(k));
const icnt=id=>PD.inv.reduce((a,s)=>a+(s&&s.id===id?s.n:0),0);
const take=(id,n)=>{if(icnt(id)<n)return false;let r=n;for(let i=0;i<PD.inv.length&&r>0;i++){const s=PD.inv[i];if(s&&s.id===id){const a=Math.min(s.n,r);s.n-=a;r-=a;if(s.n<=0)PD.inv[i]=null}}invChanged();return true};
const Surv={
 hunger:1.4,thirst:2.1,lt:9,slp:false,w:{},xp:0,bk:[],placed:[],boxes:{},cr:null,fs:null,pf:{r:1,d:1,s:1},hd:0,_pa:0,_h:'',bx:null,pend:null,
 init(){PD.hun=85;PD.thi=85;PD.en=100;this.lt=Env.t;this.slp=false;this.w={};this.xp=0;this.bk=[];this.placed=[];this.boxes={};this.cr=null;this.fs=null;this.hd=0;this.bx=null;this.perf();this.hudBars(true)},
 pack(){return{hun:PD.hun,thi:PD.thi,en:PD.en,xp:this.xp,bk:this.bk,boxes:this.boxes,placed:this.placed.map(o=>({k:o.k,x:o.x,y:o.y,items:o.items||null}))}},
 restore(s){if(!s)return;PD.hun=s.hun==null?85:s.hun;PD.thi=s.thi==null?85:s.thi;PD.en=s.en==null?100:s.en;this.xp=s.xp|0;this.bk=s.bk||[];this.boxes=s.boxes||{};this.lt=Env.t;
  for(const o of this.placed)Dyn.remove(o);this.placed=[];for(const p of s.placed||[])this.spawn(p.k,p.x,p.y,p.items);this.perf();this.hudBars(true)},
 lvl(){const T=[0,6,16,32,56];let l=1;for(let i=1;i<T.length;i++)if(this.xp>=T[i])l=i+1;return l},
 lvlNext(){return[6,16,32,56,null][this.lvl()-1]},
 /* ---------- needs ---------- */
 perf(){let r=1,d=1,s=1;const H=PD.hun,T=PD.thi,E=PD.en;
  if(H<25){r*=.8;d*=1.3}if(H<10){r*=.75;d*=1.25;s*=.95}if(T<25){r*=.8;d*=1.3}if(T<10){r*=.7;d*=1.3;s*=.93}
  if(E<30){r*=.8;s*=.97}if(E<12){r*=.6;d*=1.3;s*=.92}
  this.pf={r:Math.max(.3,r),d:Math.min(2.2,d),s:Math.max(.8,s)}},
 regen(){return this.pf.r},drain(){return this.pf.d},spd(){return this.pf.s},
 canRegen(){return PD.hun>0&&PD.thi>0},
 clock(){const t=Env.t;let dh=t-this.lt;if(dh<0)dh+=24;this.lt=t;if(dh<=0||dh>14)return;
  const pr=typeof Prison!=='undefined'&&Prison.on,sl=this.slp?.45:1,pm=pr?.6:1;
  PD.hun=Math.max(pr?25:this.slp?Math.min(PD.hun,8):0,PD.hun-this.hunger*dh*sl*pm);PD.thi=Math.max(pr?25:this.slp?Math.min(PD.thi,8):0,PD.thi-this.thirst*dh*sl*pm);
  if(!this.slp)PD.en=Math.max(0,PD.en-1*dh)},
 fatigue(n){PD.en=Math.max(0,PD.en-n)},
 feed(h,t){PD.hun=Math.min(100,PD.hun+(h||0));PD.thi=Math.min(100,PD.thi+(t||0));this.perf();this.hudBars(true)},
 rested(e){PD.en=Math.min(100,PD.en+e);this.perf();this.hudBars(true)},
 revive(){PD.hun=Math.max(PD.hun,50);PD.thi=Math.max(PD.thi,50);PD.en=Math.max(PD.en,60);this.perf()},
 warn(k,v,lv){const w=this.w;for(const[lim,msg]of lv){const key=k+lim;if(v<lim&&!w[key]){w[key]=1;toast(msg)}else if(v>=lim+6)w[key]=0}},
 update(dt){this.clock();if(this.cr)return;
  if(state!=='play'){this.hudBars();return}
  if(Pl.run&&Pl.moving)this.fatigue(.12*dt);if(Pl.atk>0&&this._pa<=0)this.fatigue(.4);this._pa=Pl.atk;
  this.perf();
  this.warn('h',PD.hun,[[25,'You are getting hungry. Eat something.'],[10,'You are starving! Find food soon.']]);
  this.warn('t',PD.thi,[[25,'You are getting thirsty. Find water.'],[10,'You are severely dehydrated!']]);
  this.warn('e',PD.en,[[30,'You are getting tired. Find a bed or rest.'],[10,'You are exhausted! You need sleep.']]);
  if(PD.hun<=0||PD.thi<=0){this.hd+=dt;const floor=PD.max*.15;if(PD.hp>floor)PD.hp=Math.max(floor,PD.hp-.25*dt);if(this.hd>14){this.hd=0;toast(PD.hun<=0?'You are starving. Your health is failing.':'You are dehydrated. Your health is failing.')}}else this.hd=0;
  if(this.fs)this.fishTick(dt);
  this.hudBars()},
 stat(n,v){return v>=75?'Good':v>=50?'Okay':v>=25?n==='en'?'Tired':n==='hun'?'Hungry':'Thirsty':v>=10?n==='en'?'Very tired':n==='hun'?'Very hungry':'Very thirsty':n==='en'?'Exhausted':n==='hun'?'Starving':'Dehydrated'},
 hudBars(force){const e=document.getElementById('sv');if(!e)return;const key=Math.round(PD.hun)+'|'+Math.round(PD.thi)+'|'+Math.round(PD.en);if(!force&&key===this._h)return;this._h=key;
  [['svh',PD.hun],['svt',PD.thi],['sve',PD.en]].forEach(([id,v])=>{const b=document.getElementById(id),f=document.getElementById(id+'f'),n=document.getElementById(id+'n');if(!b||!f||!n)return;f.style.width=v+'%';n.textContent=Math.round(v);b.classList.toggle('low',v<25)})},
 /* ---------- eating, drinking, medicine ---------- */
 fx(it){const a=[];if(it.hu)a.push('🍖 '+(it.hu>0?'+':'')+it.hu+' hunger');if(it.th)a.push('💧 +'+it.th+' thirst');if(it.heal)a.push('❤ +'+it.heal+' HP');if(it.st)a.push('⚡ +'+it.st+' stamina');if(it.en)a.push('😴 +'+it.en+' energy');if(it.sick)a.push('⚠ '+Math.round(it.sick*100)+'% chance of sickness');return a.join(' · ')},
 consume(i){const s=PD.inv[i];if(!s)return false;const it=ITEMS[s.id],hu=it.hu||0,th=it.th||0,heal=it.heal||0,st=it.st||0,en=it.en||0,cat=itCat(it);
  const needH=hu>0&&PD.hun<96,needT=th>0&&PD.thi<96,needHp=heal>0&&PD.hp<PD.max,needS=st>0&&PD.st<PD.smax,needE=en>0&&PD.en<96;
  if(!needH&&!needT&&!needHp&&!needS&&!needE){toast(hu>0&&PD.hun>=96?'You are too full to eat more.':th>0&&PD.thi>=96?'You are not thirsty.':'Nothing to restore right now');return false}
  const full=hu>0?(PD.hun<70?1:PD.hun<90?.6:.3):1,m=cat==='food'&&hu>0?full:1;
  if(needH)PD.hun=Math.min(100,PD.hun+hu*(full<1&&!needT?1:1));if(needT)PD.thi=Math.min(100,PD.thi+th);
  PD.hp=Math.min(PD.max,PD.hp+heal*m);PD.st=Math.min(PD.smax,PD.st+st*m);if(needE)PD.en=Math.min(100,PD.en+en);
  Pl.use=.5;if(--s.n<=0)PD.inv[i]=null;let msg=it.n+': '+this.fx(it);
  if(it.sick&&NPC.rn()<it.sick){PD.hp=Math.max(1,PD.hp-(it.dmg||8));msg+=' · You feel sick! −'+(it.dmg||8)+' HP'}
  if(full<1&&hu>0)msg+=' (full: reduced benefit)';
  if(it.ret)addItem(it.ret,1);invChanged();this.perf();this.hudBars(true);toast(msg);return true},
 use(i){const s=PD.inv[i];if(!s)return false;const it=ITEMS[s.id];
  if(s.id==='manual'){this.read(i);return true}
  if(s.id==='cbottle'){this.fillAt();return true}
  if(s.id==='rod'){this.fishStart();return true}
  if(s.id==='btool'){toast('Basic Tool: carry it while you gather wood and stone to get more.');return true}
  if(it.place){this.place(i);return true}
  if(it.hu||it.th||it.heal||it.st||it.en){this.consume(i);return true}
  return false},
 read(i){const L=this.RECIPES.filter(r=>r.bk&&!this.bk.includes(r.bk));if(!L.length){toast('You already know everything in the manuals.');return}
  const r=L[NPC.rn()*L.length|0];this.bk.push(r.bk);take('manual',1);toast('📖 You learn how to craft: '+ITEMS[r.out].n+(this.lvl()<r.lv?' (needs crafting level '+r.lv+')':''))},
 /* ---------- water ---------- */
 waterTile(){const D=DIR[Pl.face]||[0,1];for(const r of[10,18,26])for(const[dx,dy]of[[D[0],D[1]],[1,0],[-1,0],[0,1],[0,-1]]){const x=Pl.x+dx*r,y=Pl.y+dy*r;if(World.tileAt(x/TS|0,y/TS|0)===T.WATER)return true}return false},
 source(){if(Pl.veh)return null;
  if(Pl.in){for(const o of Int.o){if(o.k!=='kc'&&o.k!=='cooler')continue;const dx=Math.max(o.x-Pl.x,0,Pl.x-(o.x+o.w)),dy=Math.max(o.y-Pl.y,0,Pl.y-(o.y+o.h));if(Math.hypot(dx,dy)<22)return{t:'clean',n:o.k==='kc'?'tap':'water cooler'}}return null}
  for(const o of nearby())if((o.k==='well'||o.k==='fountain')&&Math.hypot(Pl.x-o.x,Pl.y-o.y)<30)return{t:'clean',n:o.k==='well'?'well':'fountain'};
  return this.waterTile()?{t:'dirty',n:'lake'}:null},
 fillAt(){const src=this.source();if(!src){toast('Find a well, fountain, tap or lake to fill a container.');return}
  const n=icnt('cbottle');if(!n){toast('You have no empty water container.');return}
  const id=src.t==='clean'?'water':'dwater';take('cbottle',n);if(!addItem(id,n)){addItem('cbottle',n);toast('No room in your inventory');return}
  toast('You fill '+n+' container'+(n>1?'s':'')+' at the '+src.n+(src.t==='dirty'?'. Lake water is dirty: boil it at a fire.':'.'))},
 drinkAt(src){if(PD.thi>=96){toast('You are not thirsty.');return}PD.thi=Math.min(100,PD.thi+(src.t==='clean'?30:22));let m='You drink from the '+src.n+'. +'+(src.t==='clean'?30:22)+' thirst';
  if(src.t==='dirty'&&NPC.rn()<.4){PD.hp=Math.max(1,PD.hp-8);m+=' · The water makes you sick! −8 HP'}toast(m);this.perf();this.hudBars(true)},
 waterMenu(o,name){const src=this.source()||{t:'clean',n:name};panel(name,'Clean water. Drink some, or fill your empty containers.'+(icnt('cbottle')?'\nEmpty containers: '+icnt('cbottle'):''),[['Drink',()=>{this.drinkAt(src);return null}],['Fill containers',()=>{this.fillAt();return null}],['Cancel',()=>null]])},
 /* ---------- fishing ---------- */
 fishStart(){if(Pl.in||Pl.veh){toast('You need to be outside, next to water.');return}if(!this.waterTile()){toast('Stand next to water to fish.');return}
  if(this.fs){toast('Already fishing.');return}this.fs={t:3+NPC.rn()*4,x:Pl.x,y:Pl.y};Pl.use=.6;toast('🎣 You cast your line...')},
 fishTick(dt){const f=this.fs;if(Math.hypot(Pl.x-f.x,Pl.y-f.y)>6||Pl.in||Pl.veh||!(ITEMS[heldId()]&&heldId()==='rod')){this.fs=null;toast('You reel in your line.');return}
  f.t-=dt;if(f.t>0)return;this.fs=null;this.fatigue(1);const r=NPC.rn();
  if(r<.55){if(addItem('rawfish',1)){toast('🐟 You caught a fish!');PD.stats.found++}else toast('Inventory full')}
  else if(r<.7){const j=['plastic','scrap','cbottle'][NPC.rn()*3|0];if(addItem(j,1))toast('You reel in some junk: '+ITEMS[j].n)}
  else toast('Nothing bites this time.')},
 /* ---------- gathering ---------- */
 GATH:{tree:{n:'Tree',w:'wood',a:[1,2],u:3},pine:{n:'Pine Tree',w:'wood',a:[1,2],u:3},dead:{n:'Dead Tree',w:'wood',a:[1,3],u:2},palm:{n:'Palm Tree',w:'wood',a:[1,2],u:3},oak:{n:'Tree',w:'wood',a:[1,2],u:3},small:{n:'Small Tree',w:'wood',a:[1,1],u:2},
  log:{n:'Fallen Log',w:'wood',a:[2,3],u:2},rock:{n:'Rock',w:'stone',a:[1,2],u:4},bush:{n:'Bush',w:'berries',a:[1,2],u:2}},
 gatherA(o){const g=this.GATH[o.k];if(!g)return null;if(o.g==null){o.g=g.u;o.rg=0}
  const left=o.g>0||Ev.day>=o.rg;const act=o.k==='rock'?'Break off stone':o.k==='bush'?'Forage for berries':'Chop for wood';
  const a=[E_(left?act+(o.g>0?' ('+o.g+' left)':''):'Picked clean (regrows in '+Math.max(1,o.rg-Ev.day)+' day'+(o.rg-Ev.day>1?'s':'')+')',()=>this.gather(o))];
  if(o.k==='palm')a.push(R_('Shake for bananas',()=>this.shake(o)));return{n:g.n,a}},
 gather(o){const g=this.GATH[o.k];if(!g)return;if(o.g==null){o.g=g.u;o.rg=0}
  if(o.g<=0){if(Ev.day>=o.rg)o.g=g.u;else{toast('Picked clean. It regrows in '+(o.rg-Ev.day)+' day(s).');return}}
  if(PD.st<4){toast('Too tired. Catch your breath.');return}
  const bt=icnt('btool')>0&&o.k!=='bush',n=g.a[0]+(NPC.rn()*(g.a[1]-g.a[0]+1)|0)+(bt?1:0);
  PD.st-=4;Pl.stDelay=1;this.fatigue(1.2);Pl.act=.4;o.g--;if(o.g<=0)o.rg=Ev.day+3;
  if(!addItem(g.w,n)){o.g++;toast('Inventory full');return}
  let m=(g.w==='berries'?'Foraged ':'Gathered ')+n+' '+ITEMS[g.w].n+(bt?' (Basic Tool bonus)':'');
  if(o.k==='rock'&&NPC.rn()<(bt?.3:.15)){const x=NPC.rn()<.6?'scrap':'metal';if(addItem(x,1))m+=' + 1 '+ITEMS[x].n}
  if(o.k==='bush'&&NPC.rn()<.15&&addItem('veg',1))m+=' + 1 Vegetables';
  toast(m)},
 shake(o){if(o.dd===Ev.day){toast('No more bananas today.');return}o.dd=Ev.day;const n=1+(NPC.rn()*3|0);if(addItem('banana',n))toast('🍌 '+n+' banana'+(n>1?'s':'')+' fall down!');else toast('Inventory full')},
 /* ---------- sleeping and resting ---------- */
 hoursToRest(){return Math.max(3,Math.min(10,Math.ceil((100-PD.en)/10)))},
 sleepMenu(home){const need=this.hoursToRest(),tired=PD.en<85||Env.t>=20||Env.t<6;
  panel('Bed',tired?'You lie down. Energy '+Math.round(PD.en)+'/100. Time will pass while you sleep, and you will get hungry and thirsty.':'You are not very tired. You can still take a short nap.',[
   [tired?'Sleep until rested ('+need+'h)':'Sleep anyway ('+need+'h)',()=>{this.sleep(need,home,false);return null}],['Take a nap (2h)',()=>{this.sleep(2,home,true);return null}],['Get up',()=>null]])},
 sleep(h,home,nap){const e0=PD.en;this.slp=true;Legal.skip(h,nap?'😴 Napping':'😴 Sleeping',()=>{this.slp=false;
  const gain=Math.min(100-e0,h*(home?14:11));PD.en=Math.min(100,e0+gain);PD.st=PD.smax;const fed=PD.hun>=40&&PD.thi>=40;PD.hp=Math.min(PD.max,PD.hp+PD.max*(nap?.15:fed?(home?1:.6):.3));
  PD.heat=Math.max(0,PD.heat-(home?3:1));Pl.noHit=0;this.lt=Env.t;this.perf();this.hudBars(true);Legal.hide();
  toast('You wake at '+((Env.t|0)<10?'0':'')+(Env.t|0)+':00. Energy '+Math.round(PD.en)+'/100'+(PD.hun<30||PD.thi<30?' · You wake hungry and thirsty.':'')+(PD.heat===0?'':'.'))})},
 rest(h,en){if(PD.st>=PD.smax&&PD.hp>=PD.max&&PD.en>=95){toast("You don't need a rest right now");return}Legal.adv(h);PD.st=PD.smax;PD.hp=Math.min(PD.max,PD.hp+10);PD.en=Math.min(100,PD.en+en);this.clock();this.perf();this.hudBars(true);toast('You rest for a while. +'+en+' energy')}
};
Object.assign(PD,{hun:85,thi:85,en:100});
{const r0=PD.reset;PD.reset=function(){r0.call(this);Surv.init()}}
/* ---------- recipes, stations and crafting ---------- */
const STN={hand:'By hand',fire:'Campfire',cook:'Stove / cooking station',bench:'Workbench',tool:'Tool bench'},STO=['hand','fire','cook','bench','tool'];
Surv.RECIPES=[
 {id:'plank',out:'wplank',q:2,m:{wood:1},t:2,st:'hand',lv:1},{id:'bandage',out:'bandage',q:2,m:{cloth:1},t:2,st:'hand',lv:1},
 {id:'bottle',out:'cbottle',q:1,m:{plastic:1},t:2,st:'hand',lv:1,n:'Water Container'},{id:'rope',out:'rope',q:1,m:{cloth:2},t:2,st:'hand',lv:1},
 {id:'campfire',out:'campfirei',q:1,m:{wood:3,stone:2},t:4,st:'hand',lv:1},{id:'rod',out:'rod',q:1,m:{wood:1,cloth:1},t:3,st:'hand',lv:1,n:'Simple Fishing Rod'},
 {id:'wbench',out:'wbi',q:1,m:{wood:6,metal:2},t:8,st:'hand',lv:2},
 {id:'cmeat',out:'cmeat',q:1,m:{rawmeat:1},t:3,st:'fire',lv:1},{id:'cfish',out:'cfish',q:1,m:{rawfish:1},t:3,st:'fire',lv:1},
 {id:'rveg',out:'rveg',q:1,m:{veg:2},t:3,st:'fire',lv:1},{id:'hcan',out:'hcan',q:1,m:{canned:1},t:2,st:'fire',lv:1},
 {id:'boil',out:'water',q:1,m:{dwater:1},t:3,st:'fire',lv:1,n:'Boil Water'},
 {id:'sandwich',out:'sandwich',q:1,m:{bread:1,cmeat:1},t:3,st:'cook',lv:1},{id:'soup',out:'soup',q:1,m:{veg:2,water:1},t:4,st:'cook',lv:2},
 {id:'stew',out:'stew',q:1,m:{rawmeat:1,veg:2,water:1},t:6,st:'cook',lv:3,bk:'chef'},
 {id:'metal',out:'metal',q:1,m:{scrap:3},t:4,st:'bench',lv:1,n:'Smelt Metal'},{id:'sbox',out:'sbox',q:1,m:{wood:3,metal:2},t:6,st:'bench',lv:1},
 {id:'btool',out:'btool',q:1,m:{metal:2,wood:2},t:5,st:'bench',lv:1},{id:'knife',out:'knife',q:1,m:{metal:2,cloth:1},t:5,st:'bench',lv:2},
 {id:'crowbar',out:'crowbar',q:1,m:{metal:3},t:6,st:'bench',lv:2},{id:'fuelcan',out:'fuelcan',q:1,m:{plastic:3,metal:1},t:5,st:'bench',lv:2},
 {id:'cookst',out:'cooki',q:1,m:{metal:4,stone:3,wood:2},t:8,st:'bench',lv:2},{id:'tbench',out:'tbi',q:1,m:{metal:6,wood:4,elec:2},t:10,st:'bench',lv:3},
 {id:'repair',out:'repair',q:1,m:{metal:2,scrap:2,elec:1},t:8,st:'tool',lv:3,bk:'mech'},{id:'flash',out:'flash',q:1,m:{plastic:1,metal:1,elec:1},t:6,st:'tool',lv:3},
 {id:'medkit',out:'medkit',q:1,m:{bandage:3,plastic:1,cloth:1},t:6,st:'tool',lv:3},{id:'vest',out:'vest',q:1,m:{cloth:4,metal:4,plastic:2},t:12,st:'tool',lv:4,bk:'armor'},
 {id:'key',out:'key',q:1,m:{metal:3,elec:1},t:8,st:'tool',lv:4,bk:'lock'}];
Object.assign(Surv,{
 reach(){const s=new Set(['hand']);const add=k=>{s.add(k);if(k==='cook')s.add('fire');if(k==='tool')s.add('bench')};
  if(Pl.in){for(const o of Int.o){const dx=Math.max(o.x-Pl.x,0,Pl.x-(o.x+o.w)),dy=Math.max(o.y-Pl.y,0,Pl.y-(o.y+o.h));if(Math.hypot(dx,dy)>34)continue;if(o.k==='stove')add('cook');else if(o.k==='wbench')add('bench');else if(o.k==='tbench')add('tool')}}
  else{const M={campfire:'fire',cookst:'cook',wbw:'bench',tbw:'tool'};for(const o of[...nearby(),...Dyn.list]){const k=M[o.k];if(k&&Math.hypot(Pl.x-o.x,Pl.y-(o.y-5))<38)add(k)}}
  return s},
 mats(r){const m=Object.assign({},r.m);if(this.lvl()>=4){let b=null;for(const k in m)if(m[k]>=3&&(!b||m[k]>m[b]))b=k;if(b)m[b]--}return m},
 ctime(r){return Math.max(1,Math.round(r.t*(1-.08*(this.lvl()-1))*10)/10)},
 locked(r){if(r.lv>this.lvl())return'Needs crafting level '+r.lv;if(r.bk&&!this.bk.includes(r.bk))return'Find a Survival Manual to learn this';return''},
 why(r){const l=this.locked(r);if(l)return l;if(!this.reach().has(r.st))return'Needs: '+STN[r.st];const m=this.mats(r);for(const k in m)if(icnt(k)<m[k])return'Not enough '+ITEMS[k].n;return''},
 openCraft(){Eco.ui.open('craft')},
 craft(r){if(this.cr)return;const w=this.why(r);if(w){toast(w);return}const T=this.ctime(r);this.cr={r,t:0,T};
  const iv=setInterval(()=>{const c=this.cr;if(!c||state!=='eco'){clearInterval(iv);this.cr=null;return}c.t+=.08;const b=document.getElementById('crbar');if(b)b.style.width=Math.min(100,c.t/c.T*100)+'%';if(c.t>=c.T){clearInterval(iv);this.cr=null;this.finish(r);if(state==='eco'&&Eco.ui.tab==='craft')Eco.ui.draw()}},80)},
 finish(r){const w=this.why(r);if(w){toast(w);return}const m=this.mats(r);for(const k in m)take(k,m[k]);
  if(!addItem(r.out,r.q)){for(const k in m)addItem(k,m[k]);toast('Inventory full: could not craft '+ITEMS[r.out].n);return}
  const l0=this.lvl();this.xp+=r.st==='hand'||r.st==='fire'?1:2;this.fatigue(.5);Legal.adv(this.ctime(r)*1.5/60);this.perf();
  toast('Crafted '+ITEMS[r.out].i+' '+ITEMS[r.out].n+(r.q>1?' ×'+r.q:'')+(this.lvl()>l0?' · Crafting level '+this.lvl()+'! New recipes unlocked.':''))},
 craftUI(el,row,btn){const L=this.lvl(),nx=this.lvlNext(),S=this.reach();
  el('h3',null,'🛠 Crafting');
  el('p','sm','Crafting level <b>'+L+'</b> · XP '+this.xp+(nx?' / '+nx+' for the next level':' (max level)')+' · Higher levels craft faster'+(L>=4?' and use fewer materials':' (level 4 also saves materials)')+'.');
  el('p','sm','In reach now: <b>'+STO.filter(k=>S.has(k)).map(k=>STN[k]).join(', ')+'</b>. Stoves, workbenches and tool benches are in homes, garages and workshops; campfires are in the wild. You can also craft and place your own (F).');
  if(this.cr){const d=el('div','row',null);d.style.width='560px';d.innerHTML='<span>Crafting '+ITEMS[this.cr.r.out].n+'...</span><div style="width:260px;height:12px;background:#222;border:2px solid #55657d"><div id="crbar" style="height:100%;width:'+Math.min(100,this.cr.t/this.cr.T*100)+'%;background:#e8c14a"></div></div>'}
  for(const g of STO){const L2=this.RECIPES.filter(r=>r.st===g);el('h3',null,STN[g]+(S.has(g)?' ✓':' (not in reach)'));
   for(const r of L2){const o=ITEMS[r.out],m=this.mats(r),lk=this.locked(r),why=this.why(r);
    const ms=Object.keys(m).map(k=>'<span style="color:'+(icnt(k)>=m[k]?'#7ee07e':'#e07e7e')+'">'+ITEMS[k].i+' '+ITEMS[k].n+' '+Math.min(icnt(k),99)+'/'+m[k]+'</span>').join(' · ');
    row('<b style="opacity:'+(lk?.5:1)+'">'+o.i+' '+(r.n||o.n)+(r.q>1?' ×'+r.q:'')+'</b><br><small>'+(lk?'🔒 '+lk:ms+' · ⏱ '+this.ctime(r)+'s')+'</small>',d=>{btn('Craft',()=>this.craft(r),d,!!why||!!this.cr);if(why&&!lk&&!this.cr){const sp=document.createElement('small');sp.style.cssText='margin-left:6px;color:#e0a070';sp.textContent=why;d.appendChild(sp)}})}}},
 /* ---------- survival menu ---------- */
 bar(v,c,n){return'<span style="display:inline-block;width:190px;height:10px;background:#222;border:1px solid #55657d;vertical-align:middle"><i style="display:block;height:100%;width:'+Math.max(0,Math.min(100,v))+'%;background:'+c+'"></i></span> '+Math.round(v)+'/100 · '+n},
 shopNear(){let best=null,bd=1e9;for(const b of World.blds){if(!b.biz||!['grocery','restaurant','petrol'].includes(b.biz))continue;const d=Math.hypot(b.dx-Pl.x,b.dy-Pl.y);if(d<bd){bd=d;best=b}}return best?bName(best)+' · '+Math.round(bd/TS)+' tiles '+Ev.dir(best.dx-Pl.x+Pl.x,best.dy):'none found'},
 ui(el,row,btn){const fh=v=>v<=0?'now':Math.round(v)+'h';
  el('h3',null,'🍖 Survival');
  row('❤ Health',this.bar(PD.hp/PD.max*100,'hsl('+PD.hp*1.2+',70%,45%)',Math.ceil(PD.hp)+' / '+PD.max));
  row('🍖 Hunger',this.bar(PD.hun,'#d08a40',this.stat('hun',PD.hun)));row('💧 Thirst',this.bar(PD.thi,'#4cc9e8',this.stat('thi',PD.thi)));
  row('😴 Energy',this.bar(PD.en,'#9b6bff',this.stat('en',PD.en)));row('⚡ Stamina',this.bar(PD.st/PD.smax*100,'#3aa0e8',Math.round(PD.st)+' / '+PD.smax));
  const fx=[];if(PD.hun<25)fx.push('Hungry: stamina drains faster and recovers slower');if(PD.hun<10)fx.push('Starving: you move slower');if(PD.thi<25)fx.push('Thirsty: stamina drains faster and recovers slower');if(PD.thi<10)fx.push('Dehydrated: you move slower');
  if(PD.en<30)fx.push('Tired: stamina recovers slower');if(PD.en<12)fx.push('Exhausted: you move slower and tire quickly');if(PD.hun<=0||PD.thi<=0)fx.push('Your health is draining (it will not kill you from hunger alone)');
  el('p','sm',fx.length?'<b>Effects:</b> '+fx.join(' · '):'<b>Effects:</b> none. You are doing fine.');
  el('p','sm','Hungry in about '+fh((PD.hun-25)/this.hunger)+' · thirsty in about '+fh((PD.thi-25)/this.thirst)+' · tired in about '+fh((PD.en-30)/1)+'. Eating when full gives reduced benefit.');
  el('h3',null,'Food, drinks and medicine you carry');let n=0;
  PD.inv.forEach((s,i)=>{if(!s)return;const it=ITEMS[s.id],c=itCat(it);if(!(it.hu||it.th||it.heal||it.en)||it.place)return;n++;row(it.i+' <b>'+it.n+'</b> ×'+s.n+'<br><small>'+this.fx(it)+'</small>',d=>btn(c==='drink'?'Drink':c==='medical'?'Use':'Eat',()=>this.consume(i),d))});
  if(!n)el('p','sm','Nothing edible in your inventory. Buy food at grocery stores, diners and petrol stations, or find it in fridges and cupboards.');
  el('p','sm','Empty water containers: <b>'+icnt('cbottle')+'</b> · Nearest food: '+this.shopNear()+'. Fill containers at wells, fountains, taps and water coolers. Lake water is dirty: boil it at a fire.');
  el('h3',null,'Resting');el('p','sm','Sleep in a bed (homes, clinics) to restore energy and health; time passes while you sleep. Benches and tents give short rests.');
  el('h3',null,'Crafting');row('Crafting level '+this.lvl()+' · '+this.xp+' XP · '+this.bk.length+' manual recipe(s) learned',d=>btn('Open crafting',()=>this.openCraft(),d))}
});
/* ---------- placing stations, storage boxes ---------- */
const PLACE_BACK={campfire:'campfirei',cookst:'cooki',wbw:'wbi',tbw:'tbi',sboxw:'sbox'},PLACE_NAME={campfire:'Campfire',cookst:'Cooking Station',wbw:'Workbench',tbw:'Tool Bench',sboxw:'Storage Box'};
Object.assign(Surv,{
 spawn(k,x,y,items){const o={k,x,y,pl:1,items:k==='sboxw'?(items||[]):null};Dyn.add(o,k!=='campfire'?{x:x-13,y:y-9,w:26,h:9}:null);this.placed.push(o);return o},
 place(i){const s=PD.inv[i];if(!s)return;const k=ITEMS[s.id].place;if(Pl.in||Pl.veh){toast('Place it outside, on open ground.');return}
  const D=DIR[Pl.face]||[0,1],x=Math.round(Pl.x+D[0]*20),y=Math.round(Pl.y+D[1]*14+(D[1]>0?4:0));const t=World.tileAt(x/TS|0,(y-4)/TS|0);
  if(t===T.WATER||t===T.ROAD||t===T.BRIDGE||World.hit(x-13,y-9,26,10)||Dyn.hit(x-13,y-9,26,10)){toast('There is no room to place that here.');return}
  if(!take(s.id,1))return;this.spawn(k,x,y);toast('You place the '+PLACE_NAME[k]+'. Press E next to it to use it, R to pick it up.')},
 pickup(o){if(o.items&&o.items.length){toast('Empty the box first.');return}const id=PLACE_BACK[o.k];if(!addItem(id,1)){toast('Inventory full');return}
  Dyn.remove(o);this.placed=this.placed.filter(q=>q!==o);toast('You pick up the '+PLACE_NAME[o.k]+'.')},
 stationMenu(o,name,craft){const ch=[];if(craft)ch.push(['Craft / cook here',()=>{this.openCraft();return null}]);if(o.k==='sboxw')ch.push(['Open the box',()=>{this.openBox(o);return null}]);if(o.k==='campfire')ch.push(['Warm up',()=>{o._warm();return null}]);ch.push(['Pick it up',()=>{this.pickup(o);return null}],['Cancel',()=>null]);panel(name,'Your '+name.toLowerCase()+'.',ch)},
 /* storage UI (placed boxes and home fridges) */
 openBox(o){this.bx={list:o.items,cap:16,title:'Storage Box',filter:null};this.boxUI()},
 openFridge(o){const k=Int.b.x+','+Int.b.y+':fridge';this.boxes[k]=this.boxes[k]||[];this.bx={list:this.boxes[k],cap:12,title:'Fridge',filter:id=>['food','drink'].includes(itCat(ITEMS[id]))};this.boxUI()},
 boxUI(){const B=this.bx;if(!B)return;const b=(side,i,s)=>'<button class="bsm" style="margin:2px" onclick="Surv.mv('+side+','+i+',event.shiftKey)">'+ITEMS[s.id].i+' '+ITEMS[s.id].n+' ×'+s.n+'</button>';
  const L=B.list.map((s,i)=>b(0,i,s)).join('')||'<small>(empty)</small>',R=PD.inv.map((s,i)=>s&&(!B.filter||B.filter(s.id))?b(1,i,s):'').join('')||'<small>(nothing to store)</small>';
  Legal.scr('📦 '+B.title,'<div style="display:flex;gap:16px;text-align:left"><div style="flex:1"><b>Stored ('+B.list.length+'/'+B.cap+' stacks)</b><br>'+L+'</div><div style="flex:1"><b>Your inventory</b><br>'+R+'</div></div><p style="font-size:11px;opacity:.7">Click an item to move one. Shift-click moves the whole stack.</p>',[['Close',()=>{this.bx=null;Legal.hide()}]])},
 mv(side,i,all){const B=this.bx;if(!B)return;
  if(side===1){const s=PD.inv[i];if(!s)return;const n=all?s.n:1,mx=ITEMS[s.id].max||20;let r=n;
   for(const q of B.list)if(q.id===s.id&&r>0){const a=Math.min(mx-q.n,r);q.n+=a;r-=a}
   while(r>0&&B.list.length<B.cap){const a=Math.min(mx,r);B.list.push({id:s.id,n:a});r-=a}
   const moved=n-r;if(!moved){toast('It is full.');return}s.n-=moved;if(s.n<=0)PD.inv[i]=null;invChanged()}
  else{const s=B.list[i];if(!s)return;const n=all?s.n:1;if(!addItem(s.id,n)){toast('Inventory full');return}s.n-=n;if(s.n<=0)B.list.splice(i,1)}
  this.boxUI()}
});
const DRW=(g,o)=>({x:Math.round(o.x),y:Math.round(o.y)});
DR.cookst=(g,o)=>{const{x,y}=DRW(g,o);sh(g,x,y,28);Q(g,'#444850',x-13,y-8,26,8);Q(g,'#c8ccd2',x-13,y-15,26,8);Q(g,'#222',x-9,y-13,7,4);Q(g,'#222',x+2,y-13,7,4);Q(g,'#f80',x-7,y-12,3,2);Q(g,'#f80',x+4,y-12,3,2)};
DR.wbw=(g,o)=>{const{x,y}=DRW(g,o);sh(g,x,y,30);Q(g,'#5a3a1c',x-13,y-8,3,8);Q(g,'#5a3a1c',x+10,y-8,3,8);Q(g,'#a8743a',x-15,y-14,30,6);Q(g,'#c89058',x-15,y-14,30,2);Q(g,'#9aa7b8',x-9,y-18,6,4);Q(g,'#d44',x+4,y-17,4,3)};
DR.tbw=(g,o)=>{const{x,y}=DRW(g,o);sh(g,x,y,30);Q(g,'#30343a',x-13,y-8,3,8);Q(g,'#30343a',x+10,y-8,3,8);Q(g,'#5a6068',x-15,y-14,30,6);Q(g,'#8a929c',x-15,y-14,30,2);Q(g,'#e8c14a',x-10,y-19,5,5);Q(g,'#4a9a6a',x+3,y-17,8,3)};
DR.sboxw=(g,o)=>{const{x,y}=DRW(g,o);sh(g,x,y,20);Q(g,'#a8743a',x-9,y-12,18,12);Q(g,'#6a4a2a',x-9,y-12,18,2);Q(g,'#8a5a2a',x-9,y-6,18,1);Q(g,'#d8b060',x-2,y-9,4,3)};
{const AC0=AC.campfire;AC.campfire=o=>{const b=AC0(o);if(!b)return b;o._warm=b.a[0][2];if(o.pl)return{n:'Campfire',a:[E_('Use the fire',()=>Surv.stationMenu(o,'Campfire',true))]};return{n:b.n,a:[E_('Cook / craft',()=>Surv.openCraft()),R_('Warm up',b.a[0][2])]}};
 AC.wbw=o=>({n:'Workbench',a:[E_('Use the workbench',()=>Surv.stationMenu(o,'Workbench',true))]});AC.tbw=o=>({n:'Tool Bench',a:[E_('Use the tool bench',()=>Surv.stationMenu(o,'Tool Bench',true))]});
 AC.cookst=o=>({n:'Cooking Station',a:[E_('Use the cooking station',()=>Surv.stationMenu(o,'Cooking Station',true))]});AC.sboxw=o=>({n:'Storage Box',a:[E_('Open',()=>Surv.openBox(o)),R_('Pick up',()=>Surv.pickup(o))]});
 for(const k of['tree','pine','dead','palm','log','rock','bush'])AC[k]=o=>Surv.gatherA(o);
 for(const k of['oak','small']){const f=AC[k];AC[k]=o=>o.fz&&f?f(o):Surv.gatherA(o)}
 const bn=AC.bench;AC.bench=o=>{const b=bn(o);return{n:b.n,a:[b.a[0],R_('Rest (30 min)',()=>Surv.rest(.5,6))]}};
 const wf=o=>{const b=AC[o];return b};
 const DA=Disc.acts.bind(Disc);Disc.acts=function(o){const r=DA(o);if(!r)return r;
  if(o.k==='fountain')return{n:r.n,a:[E_('Drink / fill containers',()=>Surv.waterMenu(o,'Fountain')),r.a[1]]};
  if(o.k==='well')return{n:r.n,a:[E_('Draw water',()=>Surv.waterMenu(o,'Old Well')),r.a[1]]};
  if(o.k==='tent'){const f=r.a[0][2];return{n:r.n,a:[E_('Search',()=>{const first=!o.done;f();if(first&&o.done&&NPC.rn()<.7&&addItem('manual',1))toast('📖 You find a Survival Manual!')}),R_('Rest in the tent (4h)',()=>Surv.rest(4,28))]}}
  if(o.k==='cache'){const f=r.a[0][2];return{n:r.n,a:[E_('Dig',()=>{const first=!o.done;f();if(first&&o.done&&NPC.rn()<.5&&addItem('manual',1))toast('📖 You find a Survival Manual!')})]}}
  return r}}
/* interiors: stations, taps, fridges, beds */
IO.tbench=(g,o)=>{BX(g,o,'#5a6068','#30343a');Q(g,'#e8c14a',o.x+4,o.y-4,6,5);Q(g,'#4a9a6a',o.x+o.w-12,o.y-2,8,3)};
Object.assign(Surv,{
 placeInt(k,w,h){const W=Int.W,H=Int.H;for(let y=36;y<H-30;y+=4)for(let x=14;x<W-w-14;x+=4){if(y>H-40&&Math.abs(x+w/2-W/2)<28)continue;if(Int.hit(x-8,y-8,w+16,h+16))continue;
   const o={k,x,y,w,h,s:0};Int.o.push(o);Int.sol.push({x,y,w,h,o});return o}return null}});
{const og=Int.gen;Int.gen=function(b){og.call(this,b);if(!b.leg&&(b.biz==='repair'||b.n==='Factory'||(b.n==='Warehouse'&&b.sd>.5)))Surv.placeInt('tbench',30,14)};
 Int.sleep=function(){Surv.sleepMenu(typeof Housing!=='undefined'&&Housing.mine(Pl.in))};
 const wb=IA.wbench;IA.wbench=o=>({n:'Workbench',a:[E_('Use the workbench',()=>Surv.openCraft()),R_('Search the bench',()=>{const k=o.k;o.k='locker';openCont(o,'Workbench','Found');o.k=k})]});
 IA.tbench=o=>({n:'Tool Bench',a:[E_('Use the tool bench',()=>Surv.openCraft())]});
 const st=IA.stove;IA.stove=o=>{const b=st(o);return{n:'Stove',a:[b.a[0],R_('Cook',()=>Surv.openCraft())]}};
 IA.kc=o=>({n:'Kitchen Counter',a:[E_('Use the tap',()=>Surv.waterMenu(o,'Tap'))]});IA.cooler=o=>({n:'Water Cooler',a:[E_('Drink / fill containers',()=>Surv.waterMenu(o,'Water Cooler'))]});
 const fr=IA.fridge;IA.fridge=o=>{const b=fr(o);return{n:'Fridge',a:[b.a[0],R_('Store food',()=>Surv.openFridge(o))]}}}
/* inventory, status screen and damage hooks */
Object.assign(Surv,{flt:'all',
 invExtra(){const g=$('grid');if(!g)return;let f=$('ifl');if(!f){f=document.createElement('div');f.id='ifl';f.style.cssText='display:flex;gap:4px;justify-content:center;flex-wrap:wrap;margin:4px 0';g.parentNode.insertBefore(f,g)}
  f.innerHTML='';for(const[k,n]of[['all','All'],['food','Food'],['drink','Drinks'],['material','Materials'],['craft','Crafted'],['medical','Medical'],['gear','Gear']]){const b=document.createElement('button');b.className='bsm';b.textContent=(this.flt===k?'● ':'')+n;b.onclick=()=>{this.flt=k;drawInv()};f.appendChild(b)}
  if(this.flt!=='all')Array.from(g.children).forEach((d,i)=>{const s=PD.inv[i];d.style.opacity=s&&itCat(ITEMS[s.id])===this.flt?'1':'.25'});
  const s=PD.inv[isel];if(!s)return;const it=ITEMS[s.id],c=itCat(it),fx=this.fx(it),ia=$('iact');
  $('idet').textContent=it.i+' '+it.n+' ×'+s.n+' ['+SV_CAT[c]+'] – '+it.d+(fx?'  '+fx:'')+(typeof Cmb!=='undefined'?Cmb.info(s.id,s):'');
  const mk=(t,fn)=>{const b=document.createElement('button');b.className='bsm';b.textContent=t;b.onclick=fn;ia.insertBefore(b,ia.firstChild)};
  for(const b of ia.children)if(b.textContent==='Use'&&!it.gad)b.textContent=c==='drink'?'Drink':c==='medical'?'Use':'Eat';
  if(s.id==='cbottle')mk('Fill',()=>Surv.fillAt());else if(s.id==='rod')mk('Fish',()=>{show('play');Surv.fishStart()});else if(s.id==='manual')mk('Read',()=>{Surv.read(isel);drawInv()});
  else if(it.place)mk('Place',()=>{show('play');Surv.place(PD.inv.indexOf(s))});
  else if(c==='material'||c==='craft')mk('Craft...',()=>Surv.openCraft())}});
{const di=drawInv;drawInv=function(){di();Surv.invExtra()};
 const us=useSlot;useSlot=function(i){if(Surv.use(i))return;us(i)};
 const ds=drawStat;drawStat=function(){ds();const b=$('sbody');if(b)b.innerHTML+='<div class="row"><span>Hunger</span><b>'+Math.round(PD.hun)+' / 100 ('+Surv.stat('hun',PD.hun)+')</b></div><div class="row"><span>Thirst</span><b>'+Math.round(PD.thi)+' / 100 ('+Surv.stat('thi',PD.thi)+')</b></div><div class="row"><span>Energy</span><b>'+Math.round(PD.en)+' / 100 ('+Surv.stat('en',PD.en)+')</b></div><div class="row"><span>Crafting level</span><b>'+Surv.lvl()+'</b></div>'};
 const dm=damage;damage=function(n,...a){Surv.fatigue((n||0)*.04);return dm.call(this,n,...a)}}
