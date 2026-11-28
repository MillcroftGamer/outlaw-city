'use strict';
/* ===== GUN SHOP: 10 firearms priced $400-$800 + a "Gun Shop" business =====
   Guns are normal weapon items. Combat (combat.js) already handles any WPN entry with an ammo type, magazine, range,
   noise and durability, so these only need data + a sprite. */
const GUNS=[
 {id:'revolver',n:'Revolver',p:400,dmg:26,cd:.7,mag:6,rng:140,arc:8,ammo:'bullet',noise:360,du:220,len:5,col:'#8a8f98',stock:'#6a4a2a',d:'Six-shot revolver. Slow but hits hard. Uses pistol ammo.'},
 {id:'compact',n:'Compact 9mm',p:450,dmg:15,cd:.2,mag:15,rng:130,arc:8,ammo:'bullet',noise:320,du:300,len:4,col:'#3a3f48',stock:'#2a2d33',d:'Light semi-auto with a big magazine. Fast and easy to handle. Uses pistol ammo.'},
 {id:'sawedoff',n:'Sawed-Off Shotgun',p:500,dmg:30,cd:.8,mag:2,rng:70,arc:70,ammo:'shell',noise:400,du:160,pel:1,kb:100,len:5,col:'#444',stock:'#6a4a2a',d:'Two barrels, huge spread. Devastating up close, useless far away. Uses shells.'},
 {id:'pumpgun',n:'Pump Shotgun',p:550,dmg:22,cd:.9,mag:6,rng:100,arc:48,ammo:'shell',noise:390,du:220,pel:1,kb:85,len:9,col:'#3a3a3a',stock:'#8a5a2a',d:'Reliable pump-action. Solid spread and range. Uses shells.'},
 {id:'smg',n:'Submachine Gun',p:600,dmg:9,cd:.09,mag:30,rng:120,arc:10,ammo:'bullet',noise:340,du:400,len:6,col:'#2c3038',stock:'#1c1e22',d:'Sprays bullets very fast. Burns through ammo. Uses pistol ammo.'},
 {id:'carbine',n:'Carbine Rifle',p:650,dmg:24,cd:.33,mag:20,rng:190,arc:8,ammo:'rifle',noise:380,du:300,len:9,col:'#3d4452',stock:'#2a2d33',d:'Handy mid-range rifle. Good all-rounder. Uses rifle rounds.'},
 {id:'handcannon',n:'Hand Cannon',p:700,dmg:42,cd:.65,mag:7,rng:150,arc:8,ammo:'bullet',noise:430,du:200,len:6,col:'#b8bcc4',stock:'#1c1e22',d:'Massive pistol. Each shot is very loud and very powerful. Uses pistol ammo.'},
 {id:'hunting',n:'Hunting Rifle',p:750,dmg:46,cd:1.1,mag:5,rng:260,arc:6,ammo:'rifle',noise:420,du:260,len:11,col:'#3a3a3a',stock:'#8a5a2a',d:'Bolt-action. Slow, accurate and powerful at long range. Uses rifle rounds.'},
 {id:'assault',n:'Assault Rifle',p:800,dmg:20,cd:.13,mag:30,rng:200,arc:9,ammo:'rifle',noise:400,du:450,len:10,col:'#2f3a2f',stock:'#1c1e22',d:'Fully automatic. Fast, accurate and deadly. Uses rifle rounds.'},
 {id:'marksman',n:'Marksman Rifle',p:800,dmg:62,cd:1.5,mag:5,rng:320,arc:4,ammo:'rifle',noise:440,du:260,len:12,col:'#2b2f36',stock:'#4a3a2a',d:'Semi-auto precision rifle with the longest range in town. Uses rifle rounds.'}
];
const GUN_IDS=GUNS.map(g=>g.id);
ITEMS.rifle={n:'Rifle Rounds',i:'🔸',c:'#d4a84a',type:'ammo',max:60,p:5,d:'Ammunition for rifles. Auto-reloads from your bag.'};
for(const g of GUNS){
 ITEMS[g.id]={n:g.n,i:'🔫',c:g.col,type:'weapon',dmg:g.dmg,cd:g.cd,max:1,p:g.p,gun:1,d:g.d};
 WPN[g.id]={cat:'ranged',rng:g.rng,arc:g.arc,du:g.du,noise:g.noise,st:0,sty:'shoot',ammo:g.ammo,mag:g.mag,pel:g.pel,kb:g.kb,fx:g.pel?'#ffb347':'#ffe27a'};
 if(!g.pel)delete WPN[g.id].pel;if(!g.kb)delete WPN[g.id].kb}
for(const k of['rifle',...GUN_IDS])ITEMS[k].id=k;
/* sprite: a stock and a barrel along the aim direction */
{const _s=Cmb.sprite;Cmb.sprite=function(g,h,hx,hy,a,d,bl){const G=GUNS.find(q=>q.id===h.id);if(!G)return _s.apply(this,arguments);
  const bx=Math.round(hx+d[0]*3),by=Math.round(hy+d[1]*3);
  for(let i=-3;i<G.len;i++){g.fillStyle=i<1?G.stock:G.col;g.fillRect(Math.round(bx+d[0]*i)-1,Math.round(by+d[1]*i)-1,2,2)}
  if(G.len>=9){g.fillStyle='#111';g.fillRect(Math.round(bx+d[0]*3)-1,Math.round(by+d[1]*3)-2,1,1)}
  return true}}
/* the Gun Shop business */
BIZ.gunshop={n:'Gun Shop',sg:'GUN SHOP',h:[10,19],s:[...GUN_IDS,'bullet','shell','rifle']};
Eco.TYPES.gunshop={v:9000,tr:[[.2,0],[.6,15,3]]};
/* guns always cost their listed price ($400-$800); the economy does not move them */
{const _p=Eco.price,_b=Eco.base;Eco.price=function(b,id){const it=ITEMS[id];return it&&it.gun&&!b.own?it.p:_p.call(this,b,id)};Eco.base=function(b,id){const it=ITEMS[id];return it&&it.gun?it.p:_b.call(this,b,id)}
 const _k=Eco.stk;Eco.stk=function(b){const had=!!b.stk,r=_k.call(this,b);if(!had&&b.biz==='gunshop')for(const id of GUN_IDS){b.tg[id]=Math.max(b.tg[id]||0,3);b.stk[id]=Math.max(b.stk[id]||0,2)}return r}}
/* make sure gun shops exist: mix them into the shop types, and guarantee one close to where you start */
{const _g=Disc.gen;Disc.gen=function(){_g.apply(this,arguments);try{
  const sh=World.blds.filter(b=>b.n==='Shop'&&!b.ab&&!b.leg&&b.dx!=null),have=()=>World.blds.filter(b=>b.biz==='gunshop');
  const ok=b=>['hardware','clothing','repair'].includes(b.biz),conv=b=>{b.biz='gunshop';b.hrs=BIZ.gunshop.h.slice();b.lock=0};
  const near=sh.slice().sort((a,c)=>Math.hypot(a.dx-World.spawn.x,a.dy-World.spawn.y)-Math.hypot(c.dx-World.spawn.x,c.dy-World.spawn.y));
  if(!near.some(b=>b.biz==='gunshop'&&Math.hypot(b.dx-World.spawn.x,b.dy-World.spawn.y)<TS*45)){const b=near.find(q=>ok(q)&&Math.hypot(q.dx-World.spawn.x,q.dy-World.spawn.y)>TS*8);if(b)conv(b)}
  let n=have().length;for(const b of sh){if(n>=4)break;if(ok(b)&&b.sd>.5){conv(b);n++}}
 }catch(e){console.error&&console.error('gunshop gen',e)}}}
/* shop staff can work at a gun shop like any other shop */
{const _j=Jobs.gen;Jobs.gen=function(){_j.apply(this,arguments);for(const b of World.blds)if(b.biz==='gunshop'&&!b.ab){b.jobs=b.jobs||[];if(!b.jobs.includes('shop'))b.jobs.push('shop')}}}
