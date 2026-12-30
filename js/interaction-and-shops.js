'use strict';
/* ===== INTERACTIVE WORLD: items, businesses, shop UI, unified interaction ===== */
Object.assign(ITEMS,{
 water:{n:'Water',i:'💧',c:'#6ab0d0',type:'food',st:25,p:3,d:'Restores 25 stamina'},
 chips:{n:'Chips',i:'🍟',c:'#e0b030',type:'food',heal:6,st:15,p:4,d:'Restores 6 HP and 15 stamina'},
 coffee:{n:'Coffee',i:'☕',c:'#5a3a22',type:'food',st:50,p:5,d:'Restores 50 stamina'},
 meal:{n:'Hot Meal',i:'🍲',c:'#d08a40',type:'food',heal:30,st:30,p:14,d:'Restores 30 HP and 30 stamina'},
 pills:{n:'Painkillers',i:'💊',c:'#eeeeee',type:'food',heal:18,p:12,d:'Restores 18 HP'},
 apple:{n:'Apple',i:'🍎',c:'#c33',type:'food',heal:8,st:8,p:2,d:'Restores 8 HP and 8 stamina'},
 cap:{n:'Cap',i:'🧢',c:'#3a6aa8',type:'cloth',def:0,max:1,p:15,d:'Clothing: a blue cap. Wear it from your wardrobe or inventory.'},
 jacket:{n:'Jacket',i:'🧥',c:'#6b4a2a',type:'cloth',def:.15,max:1,p:60,d:'Clothing: take 15% less damage while wearing it'},
 vest:{n:'Armor Vest',i:'🦺',c:'#3a4a5a',type:'cloth',def:.3,max:1,p:140,d:'Clothing: take 30% less damage while wearing it'},
 shotgun:{n:'Shotgun',i:'🔫',c:'#4a3a2a',type:'weapon',dmg:40,cd:.9,rng:1,max:1,p:260,d:'Powerful ranged weapon'},
 crowbar:{n:'Crowbar',i:'🪝',c:'#8a2a2a',type:'weapon',dmg:12,cd:.45,max:1,p:35,d:'Melee weapon. Also forces locked doors'},
 hammer:{n:'Hammer',i:'🔨',c:'#8a6a3a',type:'tool',dmg:9,cd:.5,max:1,p:25,d:'Tool. Also clears fallen trees'},
 fuelcan:{n:'Petrol Can',i:'⛽',c:'#c33',type:'misc',max:3,p:25,d:'10 L of petrol (press R next to a petrol vehicle)'},
 repair:{n:'Repair Kit',i:'🧰',c:'#d49a20',type:'misc',max:3,p:45,d:'Repairs a vehicle (press R next to it)'},
 relic:{n:'Ancient Relic',i:'🗿',c:'#d4af37',type:'misc',max:20,p:400,d:'A rare collectible worth a fortune'}});
ITEMS.pistol.rng=1;ITEMS.key.p=15;ITEMS.scrap.p=4;ITEMS.pistol.d='Ranged weapon (fast shots)';
for(const k in ITEMS)ITEMS[k].id=k;
['sign','pump','vend','phone','gate','fountain','statue','well','campfire','tent','glowstone','tower','cache'].forEach(k=>INTER.add(k));
const BIZ={
 grocery:{n:'Grocery Store',sg:'GROCERY',h:[7,22],s:['food','soda','water','chips','coffee','medkit']},
 restaurant:{n:'Restaurant',sg:'DINER',h:[11,23],s:['meal','food','coffee','soda','chips']},
 clothing:{n:'Clothing Store',sg:'CLOTHES',h:[9,19],s:['cap','jacket','vest']},
 weapons:{n:'Weapon & Gear Shop',sg:'ARMORY',h:[10,19],s:['knife','bat','pistol','shotgun','crowbar','flash']},
 hardware:{n:'Hardware Store',sg:'HARDWARE',h:[8,18],s:['wrench','hammer','crowbar','flash','fuelcan','repair']},
 medical:{n:'Medical Shop',sg:'PHARMACY',h:[8,20],s:['medkit','pills','water']},
 repair:{n:'Repair Shop',sg:'GARAGE',h:[8,17],s:['repair','fuelcan','wrench','hammer','scrap']},
 petrol:{n:'Petrol Station',sg:'PETROL',h:[6,24],s:['fuelcan','repair','soda','chips','coffee','water']},
 bank:{n:'Bank',sg:'BANK',h:[9,17],s:[],nosell:1},
 vend:{n:'Vending Machine',h:[0,24],s:['soda','chips','water','coffee'],nosell:1},
 market:{n:'Street Market',h:[0,24],s:['food','water','chips','coffee','meal','apple'],nosell:1}};
const takeItem=(id,n=1)=>{const i=PD.inv.findIndex(s=>s&&s.id===id&&s.n>=n);if(i<0)return false;PD.inv[i].n-=n;if(PD.inv[i].n<=0)PD.inv[i]=null;invChanged();return true};
const hasItem=id=>PD.inv.some(s=>s&&s.id===id);
function giveLoot(tbl,lb){const id=tbl[NPC.rn()*tbl.length|0],n=id==='cash'?5+(NPC.rn()*45|0):1;if(!addItem(id,n)){toast('Inventory full');return false}toast((lb||'Found')+' '+ITEMS[id].i+' '+ITEMS[id].n+(n>1?' ×'+n:''));return true}
function panel(title,text,ch){Dlg.d=null;Dlg.title=title;Dlg.go(N(text,...(ch||[['OK',()=>null]])));show('dlg')}
function sitAt(x,y,face,ox,oy){Pl.sit={ox,oy};Pl.x=x;Pl.y=y;Pl.face=face;Pl.vx=Pl.vy=0;toast('You sit down. Move to stand up.')}
/* ----- shops ----- */
let shopO=null,shopTab=0;
function openShop(o){shopO=o;shopTab=0;if(!o.biz)o.biz='grocery';if(o.site==null)o.site=World.region[Math.min(H-1,((Pl.in?Pl.in.y:Pl.y/TS)|0))*W+Math.min(W-1,((Pl.in?Pl.in.x:Pl.x/TS)|0))];show('shop')}
function drawShop(){const b=shopO,B=BIZ[b.biz],l=$('shopl'),stk=Eco.stk(b),hr=b.hrs||B.h,ev=Eco.ev.find(e=>(e.b===b&&(e.t==='disc'||e.t==='new'))||e.t==='fuel'&&b.biz==='petrol'||e.t==='short');
 $('shopT').textContent=(b.own?'YOUR ':'')+(B.sg?B.sg:B.n)+(b.kp&&b.k==='b'?' – '+b.kp.name:'');
 $('shopM').textContent='Cash: $'+PD.money+'  ·  Bank: $'+PD.bank+(b.till!=null&&!B.nosell&&!b.own?'  ·  Till: $'+(b.till|0):'')+'  ·  Open '+hr[0]+':00–'+(hr[1]%24)+':00'+(ev?'  ·  📰 '+ev.label:'');l.innerHTML='';
 const mk=(t,f,p)=>{const x=document.createElement('button');x.className='bsm'+(/^(Buy|Sell) \$/.test(t)?' pri':'');x.textContent=t;x.onclick=f;p.appendChild(x);return x};
 if(!B.nosell){const tb=document.createElement('div');tb.className='row';mk((shopTab===0?'● ':'')+'Buy',()=>{shopTab=0;drawShop()},tb);mk((shopTab===1?'● ':'')+'Sell',()=>{shopTab=1;drawShop()},tb);if(b.own)mk('Manage business',()=>Eco.ui.open('biz',b),tb);l.appendChild(tb)}
 const row=(it,txt,bt,f,dis)=>{const r=document.createElement('div');r.className='row';r.innerHTML='<span style="display:flex;gap:12px;align-items:center;min-width:0"><span class="ico">'+it.i+'</span><span><b>'+it.n+'</b><br><small>'+txt+'</small></span></span>';const x=mk(bt,f,r);if(dis)x.disabled=true;l.appendChild(r)};
 if(shopTab===0||B.nosell)for(const id of B.s){const it=ITEMS[id],c=Eco.price(b,id),q=stk[id]||0,r=c/it.p,tag=r>1.2?' <b style="color:#e66">▲ pricey</b>':r<.92?' <b style="color:#6c6">▼ cheap</b>':'';
  row(it,it.d+' · '+q+' in stock'+tag,'Buy $'+c,()=>{Eco.buy(b,id);drawShop()},q<=0)}
 else{let n=0;PD.inv.forEach((s,i)=>{if(!s)return;const it=ITEMS[s.id];if(!it.p)return;n++;const px=Eco.sellPrice(b,s.id);
  row(it,'×'+s.n+(PD.eq[it.type]===s.id?' (equipped)':''),'Sell $'+px,()=>{Eco.sell(b,i);drawShop()})});
  if(!n){const p=document.createElement('p');p.className='sm';p.textContent='You have nothing to sell.';l.appendChild(p)}}}
/* ----- interaction scan and dispatch ----- */
function los(x0,y0,x1,y1,m){const dx=x1-x0,dy=y1-y0,d=Math.hypot(dx,dy);for(let s=5;s<d-m;s+=4)if(World.hitS(x0+dx*s/d-1,y0+dy*s/d-1,2,2))return false;return true}
const E_=(l,f)=>['E',l,f],R_=(l,f)=>['R',l,f];
function acts(o){const f=AC[o.k];return f?f(o):null}
function scanCand(){Pl.inDoor=false;cand=null;let best=26;
 if(Pl.veh){for(const o of nearby())if(o.k==='pump'){const d=Math.hypot(Pl.x-o.x,Pl.y-o.y);if(d<34&&d<best){best=d;cand=o}}if(!cand){let b2=50;for(const o of Dyn.list){if(o.done||o.k!=='jt'||!o.R)continue;const d=Math.hypot(Pl.x-o.x,Pl.y-o.y);if(d<b2){b2=d;cand=o}}}}
 else if(Pl.in)cand=Int.scan();
 else{const fv={u:[0,-1],d:[0,1],l:[-1,0],r:[1,0]}[Pl.face]||[0,1],fac=(x,y)=>{const dx=x-Pl.x,dy=y-(Pl.y-4),L=Math.hypot(dx,dy)||1;return 1+.6*(1-(dx*fv[0]+dy*fv[1])/L)};let bs=1e9;
  /* when several things are in reach, the one you are facing wins unless another is much closer */
  const test=(o,d,m)=>{if(AC[o.k]&&(o.k==='npc'||los(Pl.x,Pl.y-4,o.x,o.y-4,m))){const sc=d*fac(o.x,o.y-4);if(sc<bs){bs=sc;best=d;cand=o}}};
  for(const o of nearby()){if(o.k==='b'){const dxp=(o.x+o.dc)*TS+8,dyp=(o.y+o.h)*TS,d=Math.hypot(Pl.x-dxp,Pl.y-dyp);
    if(Pl.x>(o.x+o.dc)*TS&&Pl.x<(o.x+o.dc+1)*TS&&Pl.y>(o.y+o.h-1)*TS&&Pl.y<=dyp)Pl.inDoor=o;if(d<26){const sc=d*fac(dxp,dyp);if(sc<bs){bs=sc;best=d;cand=o}}}
   else if(o.inter&&!o.done){const d=Math.hypot(Pl.x-o.x,Pl.y-(o.y-5));if(d<22)test(o,d,(HB[o.k]?HB[o.k][0]/2:6)+3)}}
  for(const o of Dyn.list){if(o.done||!AC[o.k])continue;const d=Math.hypot(Pl.x-o.x,Pl.y-(o.y-5));if(d<26)test(o,d,8)}
  {let nbs=1e9;for(const d of NPC.act){if(d.mode==='down')continue;const q=Math.hypot(Pl.x-d.x,Pl.y-(d.y-6));if(q>=26)continue;const sc=q*fac(d.x,d.y-6)*(d.qmark?.45:1);/* the person the current mission needs (the one with the ❗) wins in a crowd */if(sc<nbs&&sc<bs+(cand&&cand.k==='b'?(Pl.inDoor?-8:-2):8)){nbs=sc;cand=d}}}}
 Pl.key=Pl.y+(Pl.inDoor?400:0);
 const pr=$('pr');pr.style.marginBottom=Pl.veh?'46px':'';let h='';
 if(Pl.veh){h='<b>'+Veh.name(Pl.veh)+'</b> · [E] Exit vehicle'+(cand?cand.k==='jt'?'  [R] '+(cand.Rl||'Use'):'  [R] '+(cand.ev?'Charge':'Refuel')+' · $'+Fuel.price(Fuel.stOf(cand),Fuel.ty(Pl.veh).ft).toFixed(2)+'/'+Fuel.type(Pl.veh).u:Fuel.frac(Pl.veh)<.25&&hasItem(Fuel.type(Pl.veh).can)?'  [R] Use '+ITEMS[Fuel.type(Pl.veh).can].n:'')}
 else if(cand){const a=acts(cand);if(a)h='<b>'+a.n+'</b> · '+a.a.map(q=>'['+q[0]+'] '+q[1]).join('  ')}
 if(h){pr.style.display='block';const k=kbd(h);if(pr._k!==k){pr._k=k;pr.innerHTML=k}}else pr.style.display='none'}
function interact(alt){if(Pl.icd>0)return;Pl.icd=.25;
 if(Pl.veh){if(alt){if(cand&&cand.k==='pump')Veh.refuel(Pl.veh,cand);else if(cand&&cand.k==='jt'&&cand.R)cand.R();else if(hasItem(Fuel.type(Pl.veh).can)){if(Math.abs(Pl.veh.spd)>8)toast('Stop the vehicle first.');else Fuel.pour(Pl.veh)}else toast('No fuel pump nearby')}else Veh.exit();return}
 if(Pl.sit&&!cand){Pl.sit=null;return}
 const o=cand;if(!o){if(!alt)toast('Nothing to interact with here');return}
 const a=acts(o);if(!a)return;const ac=a.a.find(q=>q[0]===(alt?'R':'E'));if(!ac){if(alt)toast('No alternate action here');return}Pl.act=.3;ac[2]()}
/* ----- buildings (doors, locks, opening hours) ----- */
function hrsTxt(b){const h=b.hrs;return h?h[0]+':00 to '+(h[1]%24)+':00':'always open'}
function bName(b){if(b.hn)return b.hn;return (b.biz&&BIZ[b.biz]?BIZ[b.biz].n:b.n)+(b.ab?' (abandoned)':'')}
const worksAt=b=>typeof Jobs!=='undefined'&&!b.ab&&((Jobs.main&&Jobs.main.b===b)||(Jobs.side&&Jobs.side.b===b));
function tryEnter(b){
 try{Story.openUp(b)}catch(e){}
 if(worksAt(b)){toast('You let yourself in: you work here.');Int.enter(b);return}
 if(b.lock){
  if(hasItem('key')){takeItem('key',1);b.lock=0;toast('You unlock the door with a key.');Int.enter(b);return}
  if(PD.eq.weapon==='crowbar'||heldId()==='crowbar'){b.lock=0;toast('You pry the door open!');if(!b.ab){PD.rep=Math.max(-100,PD.rep-3);NPC.emit('threat',Pl.x,Pl.y,220,true)}Int.enter(b);return}
  toast(b.ab?'Boarded up. A Key or a Crowbar would get you in.':'Locked. A Key or a Crowbar would get you in.');return}
 if(b.hrs&&!NPC.open(b)){toast(bName(b)+' is closed (open '+hrsTxt(b)+')');return}
 Int.enter(b)}
const AC={
 b:b=>(Story.openUp(b),{n:bName(b),a:[E_(worksAt(b)?'Enter (you work here)':b.lock?'Unlock / break in':b.hrs&&!NPC.open(b)?'(Closed) '+hrsTxt(b):'Enter',()=>tryEnter(b)),R_(Housing.can(b)?'🏠 Rent / buy / my home':'Inspect',()=>Housing.can(b)?Housing.open(b):Disc.inspect(b))]}),
 npc:o=>({n:o.name+' · '+NT[o.type].l,a:[E_('Talk',()=>Dlg.open(o,o.type==='police'&&PD.heat>0?arrestNode(o):null))]}),
 gi:o=>({n:ITEMS[o.id].n+(o.n>1?' ×'+o.n:''),a:[E_('Pick up',()=>{if(!addItem(o.id,o.n)){toast('Inventory full – cannot pick up '+ITEMS[o.id].n);return}o.done=true;if(o.id==='relic')Disc.relic();else toast('Picked up '+ITEMS[o.id].i+' '+ITEMS[o.id].n+(o.n>1?' ×'+o.n:''))})]}),
 crate:o=>({n:'Crate',a:[E_('Search',()=>{if(giveLoot(LOOT))o.done=true})]}),
 barrel:o=>({n:'Barrel',a:[E_('Search',()=>{if(giveLoot(LOOT))o.done=true})]}),
 bin:o=>({n:'Rubbish Bin',a:[E_('Search',()=>{if(giveLoot(BINL))o.done=true})]}),
 car:o=>({n:Veh.name(o),a:[E_('Drive',()=>Veh.enter(o)),R_(Veh.svcLabel(o),()=>Veh.service(o))]}),
 bench:o=>({n:'Park Bench',a:[E_('Sit',()=>sitAt(o.x,o.y-2,'d',o.x,o.y+9)),R_('Rest',()=>{if(PD.st>=PD.smax&&PD.hp>=PD.max){toast("You don't need a rest right now");return}PD.st=PD.smax;PD.hp=Math.min(PD.max,PD.hp+10);toast('You rest for a moment.')})]}),
 mailbox:o=>({n:'Mailbox',a:[E_('Open',()=>{if(o.dd===Ev.day){toast('The mailbox is empty.');return}o.dd=Ev.day;if(NPC.rn()<.4){const c=2+(NPC.rn()*18|0);Eco.q(c,'Found: mailbox');toast('Found $'+c+' in the mailbox')}else toast('Just junk mail.')})]}),
 sign:o=>({n:'Road Sign',a:[E_('Read',()=>Disc.sign(o))]}),
 vend:o=>({n:'Vending Machine',a:[E_('Use',()=>openShop(o))]}),
 oak:o=>o.fz?{n:'Fruit Tree',a:[E_('Shake tree',()=>Disc.shake(o))]}:null,
 small:o=>o.fz?{n:'Fruit Tree',a:[E_('Shake tree',()=>Disc.shake(o))]}:null};
for(const k of['phone','gate','fountain','statue','well','campfire','tent','glowstone','tower','cache'])AC[k]=o=>Disc.acts(o);
