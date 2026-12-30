'use strict';
/* ===== VEHICLE FUEL =====
   Builds on the existing tank (VT[].fuel, VT[].burn, o.fuel). This file adds fuel types, fuel stations with attendants and
   chargers, the refuelling screen, fuel cans with a measured amount in them, warnings and NPC drivers who stop for fuel.
   Tank units are litres (kWh for electric). Saved: the fuel in your own vehicles is already part of PD.cars; the only new
   saved data is how much is left in an opened can (FUS.S). */
const FUELS={petrol:{n:'Petrol',u:'L',p:.6,c:'#3a8a4a',can:'fuelcan',size:10},diesel:{n:'Diesel',u:'L',p:.66,c:'#333333',can:'dieselcan',size:10},electric:{n:'Electric',u:'kWh',p:.3,c:'#2a7ad0',can:'powerpack',size:5}};
VT.forEach((t,i)=>{t.ft=[3,5,8,12,13,14,16,17,18,19,20].includes(i)?'diesel':i===11?'electric':'petrol'});
Object.assign(ITEMS,{
 dieselcan:{n:'Diesel Can',i:'🛢',c:'#444',type:'misc',max:3,p:27,d:'10 L of diesel (press R next to a diesel vehicle)',id:'dieselcan'},
 powerpack:{n:'Power Pack',i:'🔋',c:'#2a7ad0',type:'misc',max:3,p:22,d:'5 kWh for electric vehicles (press R next to one)',id:'powerpack'}});
BIZ.hardware.s.push('dieselcan','powerpack');BIZ.repair.s.push('dieselcan');BIZ.petrol.s.push('dieselcan','powerpack');
const FUS={S:null};
const Fuel={list:[],all:[],npc:[],st:new Map(),t:3,anim:null,
 S(){return FUS.S||(FUS.S={open:{}})},
 ty(o){return VT[o.vt!=null?o.vt:o.v%6]},
 type(o){return FUELS[this.ty(o).ft]},
 frac(o){return Math.max(0,Math.min(1,o.fuel/this.ty(o).fuel))},
 amt(n,o){return (Math.round(n*10)/10)+' '+this.type(o).u},
 /* how far the fuel goes, in map tiles, and how much 100 tiles uses */
 rate(o){return .0018*(this.ty(o).burn||1)*(1+.08*((o.up&&o.up.eng)||0))},
 range(o){return Math.round(o.fuel/this.rate(o)/TS)},
 per100(o){return Math.round(this.rate(o)*100*TS*10)/10},
 info(o){const F=this.type(o),t=this.ty(o);return F.n+' · '+Math.round(this.frac(o)*100)+'% ('+(Math.round(o.fuel*10)/10)+' / '+t.fuel+' '+F.u+') · about '+this.range(o)+' tiles left'},
 /* ---- stations ---- */
 siteOf(x,y){return World.region[Math.max(0,Math.min(H-1,y/TS|0))*W+Math.max(0,Math.min(W-1,x/TS|0))]},
 /* petrol-shop pumps that were already in the world get station details the first time they are used */
 stOf(p){if(p.st)return p.st;let s=this.st.get(p);if(!s){s={name:'Petrol Station',id:Math.round(hash(p.x|0,p.y|0,7001)*9999),f:.94+hash(p.x|0,p.y|0,7002)*.12,x:p.x,y:p.y};this.st.set(p,s)}return s},
 price(s,ft){const F=FUELS[ft],day=.96+.08*hash(Ev.day,s.id,7003);return Math.max(.05,Math.round(F.p*Eco.fuelMul(this.siteOf(s.x,s.y))*s.f*day*100)/100)},
 pumps(){const out=[],seen=new Set();for(const a of World.draw.values())for(const o of a)if(o.k==='pump'&&!seen.has(o)){seen.add(o);out.push(o)}return out},
 nearest(x,y,ft){let best=null,bd=1e9;for(const p of this.all){if(ft&&(ft==='electric')!==!!p.ev)continue;const d=Math.hypot(p.x-x,p.y-y);if(d<bd){bd=d;best=p}}return best&&{p:best,d:bd,name:this.stOf(best).name}},
 /* a forecourt needs open ground beside a road, with a straight drive in that a truck fits through */
 spotOk(x,y){const tx0=(x-50)/TS|0,tx1=(x+50)/TS|0,ty0=(y-46)/TS|0,ty1=(y+16)/TS|0;if(tx0<3||ty0<3||tx1>=W-3||ty1>=H-3)return false;
  for(let ty=ty0;ty<=ty1;ty++)for(let tx=tx0;tx<=tx1;tx++){const t=World.tiles[ty*W+tx];if(t!==T.WALK&&t!==T.CONC&&t!==T.GRASS&&t!==T.FIELD&&t!==T.FOREST)return false}
  if(World.hit(x-50,y-46,100,62)||!Disc.free(x,y+14,100,58))return false;
  for(const b of World.blds)if(x+56>b.x*TS&&x-56<(b.x+b.w)*TS&&y+24>b.y*TS&&y-56<(b.y+b.h+1)*TS)return false;
  if(CW.list.some(w=>Math.hypot(w.x-x,w.y-y)<110))return false;
  for(let r=1;r<=8;r++)for(const[dx,dy]of[[0,1],[-1,0],[1,0],[0,-1]]){const rx=(x/TS|0)+dx*(r+(dx?3:0)),ry=(y/TS|0)+dy*r,t=World.tileAt(rx,ry);if(t!==T.ROAD&&t!==T.DIRT)continue;
   const X=rx*TS+8,Y=ry*TS+12,n=Math.ceil(Math.hypot(X-x,Y-(y+10))/4);let clear=true;for(let i=0;i<=n&&clear;i++){const px=x+(X-x)*i/n,py=y+10+(Y-y-10)*i/n;if(World.hit(px-12,py-9,24,9))clear=false}if(clear)return true}
  return false},
 gen(){this.list=[];this.npc=[];this.st=new Map();this.anim=null;
  const order=World.sites.map((s,i)=>[s,i]).sort((a,b)=>hash(a[1],3,7004)-hash(b[1],3,7004)),types=new Set(),N=['Petro Star','Greenway Fuel','Red Rock Gas','Harbour Fuel','Sunline Fuel','Northside Gas','Crown Petrol','Meadow Fuel','Iron Works Fuel','Blue Arrow','Golden Mile Gas','Hilltop Fuel','Junction Fuel','Old Mill Gas'];
  const tryAt=(s)=>{for(let r=0;r<=18;r++)for(let a=0;a<(r?24:1);a++){const an=a/24*6.283,x=Math.round(s.x+Math.cos(an)*r)*TS+8,y=Math.round(s.y+Math.sin(an)*r)*TS+12;if(this.spotOk(x,y))return{x,y}}return null};
  for(const pass of[0,1])for(const[s]of order){if(this.list.length>=14)break;if(pass===0&&types.has(s.t))continue;if(this.list.some(q=>Math.hypot(q.x-s.x*TS,q.y-s.y*TS)<(pass?85:40)*TS))continue;
   const sp=tryAt(s);if(!sp||this.list.some(q=>Math.hypot(q.x-sp.x,q.y-sp.y)<40*TS))continue;types.add(s.t);this.build(sp.x,sp.y,N[this.list.length%N.length],s)}
  this.all=this.pumps()},
 build(x,y,name,site){const i=this.list.length,lay=i%3,col=['#c0392b','#2a8a52','#2c6fb5','#e07a20','#7a3ab0'][i%5];
  const o=World.addProp('fuelstation',x,y,lay);Object.assign(o,{name,col,lay,key:y-30,f:.9+hash(x|0,y|0,7005)*.18,sid:100+i,district:site.n});World.addDraw(o,x-60,y-70,120,90);World.addSol({x:x-48,y:y-28,w:96,h:6});
  const s={name,id:o.sid,f:o.f,x,y};o.info=s;
  const xs=lay===1?[-28,-2]:lay===2?[-32,-10,12]:[-24,4];for(const dx of xs){const p=World.addProp('pump',x+dx,y,1);p.st=s;p.col=col}
  const c=World.addProp('pump',x+(lay===2?38:-44),y,2);c.st=s;c.ev=true;c.col=col;
  const a=World.addProp('attendant',x+(lay===1?30:lay===2?-42:34),y-13,i);a.st=s;a.col=col;this.list.push(o)},
 staffed(){return Env.t>=6&&Env.t<24},
 /* ---- on foot: the attendant, or a pump ---- */
 menu(s,charger){const P=ft=>FUELS[ft].n+' $'+this.price(s,ft).toFixed(2)+'/'+FUELS[ft].u,ch=[];
  for(const ft of charger?['electric']:['petrol','diesel']){const F=FUELS[ft],cost=this.canPrice(s,ft);ch.push(['Buy '+ITEMS[F.can].n+' ('+F.size+' '+F.u+') · $'+cost,()=>{this.buyCan(s,ft);return this.menu(s,charger)}]);
   const open=this.S().open[F.can]||0;if(open>0&&hasItem(F.can)){const need=F.size-open,c=Math.max(1,Math.ceil(need*this.price(s,ft)));ch.push(['Top up your '+ITEMS[F.can].n+' (+'+need.toFixed(1)+' '+F.u+') · $'+c,()=>{if(Eco.spend(c,'Fuel: can top-up')){this.S().open[F.can]=0;this.cans()}return this.menu(s,charger)}])}}
  ch.push(['Leave',()=>null]);
  return N('⛽ '+s.name+'\n'+(charger?P('electric'):P('petrol')+' · '+P('diesel'))+'\nTo fill a vehicle, drive it up to a '+(charger?'charger':'pump')+' and press R.\n'+this.canText(),...ch)},
 talk(s,charger){Dlg.d=null;Dlg.title=s.name;Dlg.go(this.menu(s,charger));show('dlg')},
 canPrice(s,ft){return Math.max(1,Math.round(ITEMS[FUELS[ft].can].p*Eco.fuelMul(this.siteOf(s.x,s.y))*s.f))},
 buyCan(s,ft){const id=FUELS[ft].can,c=this.canPrice(s,ft);if(PD.money<c){toast('Not enough money');return}const had=hasItem(id);if(!addItem(id,1)){toast('Inventory full');return}Eco.spend(c,'Fuel: '+ITEMS[id].n);if(!had)this.S().open[id]=0;this.cans();toast('Bought a '+ITEMS[id].n+'  −$'+c)},
 /* ---- cans: one is "open" at a time, and what is left in it is remembered ---- */
 left(id){const F=Object.values(FUELS).find(f=>f.can===id),open=this.S().open[id]||0;return open>0?open:F.size},
 count(id){return PD.inv.reduce((n,s)=>n+(s&&s.id===id?s.n:0),0)},
 canText(){const out=[];for(const F of Object.values(FUELS)){const n=this.count(F.can);if(n)out.push(ITEMS[F.can].i+' '+ITEMS[F.can].n+': '+this.left(F.can).toFixed(1)+' '+F.u+(n>1?' (+'+(n-1)+' full)':''))}return out.join(' · ')||'You are not carrying any fuel.'},
 cans(){for(const F of Object.values(FUELS)){const it=ITEMS[F.can],open=this.S().open[F.can]||0;it.d=F.size+' '+F.u+' of '+F.n.toLowerCase()+' per '+(F.u==='kWh'?'pack':'can')+(open>0?'. Opened one has '+open.toFixed(1)+' '+F.u+' left':'')+'. Press R next to a matching vehicle.'}},
 pour(o){const F=this.type(o),t=this.ty(o),id=F.can,space=t.fuel-o.fuel;if(!hasItem(id)){toast('This '+t.n+' needs '+F.n.toLowerCase()+'. You have no '+ITEMS[id].n+'.');return false}
  if(space<.5){toast('The tank is already full.');return false}
  const have=this.left(id),add=Math.min(have,space),rest=have-add;o.fuel=Math.min(t.fuel,o.fuel+add);o.dry=0;o.lw=0;
  if(rest<.05){takeItem(id,1);this.S().open[id]=0}else this.S().open[id]=rest;this.cans();
  toast('You add '+this.amt(add,o)+'. '+(rest<.05?'The '+(F.u==='kWh'?'pack':'can')+' is empty.':this.amt(rest,o)+' left in the '+(F.u==='kWh'?'pack':'can')+'.'));if(typeof Aud!=='undefined')Aud.ding();return true},
 /* ---- the refuelling screen ---- */
 open(p,o){o=o||Pl.veh;if(!o)return;if(Math.abs(o.spd)>30){toast('Slow down first.');return}
  const F=this.type(o),ev=F===FUELS.electric;if(ev!==!!p.ev){toast(ev?'This is a fuel pump. Your '+this.ty(o).n+' is electric: find a ⚡ charger.':'This is a charger. Your '+this.ty(o).n+' takes '+F.n.toLowerCase()+': use a fuel pump.');return}
  if(this.ty(o).fuel-o.fuel<.5){toast('The tank is already full.');return}o.spd=0;this.ses={o,s:this.stOf(p),want:this.ty(o).fuel-o.fuel};this.anim=null;show('fuel')},
 quote(){const{o,s,want}=this.ses,t=this.ty(o),ft=t.ft,p=this.price(s,ft),space=Math.max(0,t.fuel-o.fuel),l=Math.min(want,space);return{p,space,l,cost:l>0?Math.max(1,Math.ceil(l*p-1e-9)):0}},
 buy(){const S=this.ses;if(!S||this.anim)return false;const{o,s}=S,q=this.quote(),t=this.ty(o);if(q.l<=0||Pl.veh!==o||Math.abs(o.spd)>30)return false;
  if(!Eco.spend(q.cost,'Fuel: '+t.n+' at '+s.name))return false;const from=o.fuel;o.fuel=Math.min(t.fuel,o.fuel+q.l);o.dry=0;o.lw=0;
  this.anim={from,to:o.fuel,cost:q.cost,l:q.l,t0:Date.now(),secs:1.2+2*q.l/t.fuel};this.draw();return true},
 affordable(){const q=this.quote(),l=Math.floor(Math.min(q.space,PD.money/q.p)*10)/10;return l},
 draw(){const B=$('fuelb'),S=this.ses;if(!B||!S)return;const{o,s}=S,t=this.ty(o),F=this.type(o),q=this.quote(),a=this.anim;B.innerHTML='';
  const el=(tag,cls,html,p=B)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;p.appendChild(e);return e},btn=(txt,f,p,dis,pri)=>{const b=el('button','bsm'+(pri?' pri':''),txt,p);b.onclick=f;b.disabled=!!dis;return b};
  const k=a?Math.min(1,(Date.now()-a.t0)/1000/a.secs):0,level=a?a.from+(a.to-a.from)*k:o.fuel,pc=Math.round(level/t.fuel*100);
  el('p','fuhead','<b>'+esc(s.name)+'</b> · '+esc(t.n)+(o.plate?' '+esc(o.plate):''));
  el('div','fubar','<i style="width:'+pc+'%;background:'+F.c+'"></i><span>'+pc+'% · '+level.toFixed(1)+' / '+t.fuel+' '+F.u+'</span>');
  el('p',null,F.n+' · <b>$'+q.p.toFixed(2)+' per '+F.u+'</b> · your cash $'+PD.money);
  if(a){el('div','fuanim'+(k<1?' on':''),(F.u==='kWh'?'🔌':'⛽')+' <span></span><span></span><span></span><span></span> 🚗');
   el('p','futotal',k<1?(F.u==='kWh'?'Charging':'Filling')+'... '+(level-a.from).toFixed(1)+' '+F.u:'Done. '+a.l.toFixed(1)+' '+F.u+' added for $'+a.cost);
   btn(k<1?'Please wait':'Drive on',()=>show('play'),el('div','furow'),k<1,true);
   if(k<1)setTimeout(()=>{if(state==='fuel'&&this.anim===a)this.draw()},60);return}
  const half=t.fuel/2-o.fuel,row=el('div','furow');
  for(const[n,v]of[['5 '+F.u,5],['10 '+F.u,10],['Half tank',half],['Full tank',q.space]])btn(n,()=>{S.want=Math.min(v,q.space);this.draw()},row,v<=0||(v>q.space+.01&&n!=='Full tank'),Math.abs(S.want-v)<.05);
  const r=el('input','fuslide');r.type='range';r.min=0;r.max=Math.floor(q.space*10)/10;r.step=.1;r.value=q.l;
  const tot=el('p','futotal'),row2=el('div','furow'),pay=btn('',()=>this.buy(),row2,false,true),cash=btn('Spend all my cash',()=>{S.want=this.affordable();this.draw()},row2);btn('Cancel',()=>show('play'),row2);
  const upd=()=>{const c=this.quote(),poor=c.cost>PD.money;tot.innerHTML=c.l.toFixed(1)+' '+F.u+' × $'+c.p.toFixed(2)+' = <b>$'+c.cost+'</b>'+(poor?' · not enough cash':'');pay.textContent='Pay $'+c.cost;pay.disabled=poor||c.l<=0;cash.style.display=poor&&this.affordable()>0?'':'none'};
  r.oninput=()=>{S.want=+r.value;upd()};upd()},
 /* ---- warnings while you drive ---- */
 warn(o){const f=this.frac(o),lv=o.fuel<=0?3:f<.1?2:f<.25?1:0;if(lv<=(o.lw||0)){if(f>.3)o.lw=0;return}o.lw=lv;
  const F=this.type(o),n=this.nearest(o.x,o.y,this.ty(o).ft),where=n?' Nearest '+(F.u==='kWh'?'charger':'station')+': '+n.name+', '+Math.round(n.d/TS)+' tiles.':'';
  toast((lv===3?(F.u==='kWh'?'🔋 The battery is flat.':'⛽ Out of fuel!')+' Use a '+ITEMS[F.can].n+' (R) or walk to get one.':lv===2?'⚠ Fuel very low.':'⛽ Fuel is getting low.')+where)},
 /* ---- other drivers ---- */
 update(dt){for(let i=this.npc.length-1;i>=0;i--){const n=this.npc[i];n.t+=dt;if(n.t>=5){this.npc.splice(i,1);n.c.fr=1;n.c.spd=0;n.c.lt=-1;if(!Traf.l.includes(n.c))Traf.l.push(n.c)}}
  this.t-=dt;if(this.t>0)return;this.t=4;const px=Pl.in?Pl.ox:Pl.x,py=Pl.in?Pl.oy:Pl.y;
  for(const s of this.list){if(Math.hypot(s.x-px,s.y-py)>420||Math.hypot(s.x-px,s.y-py)<90||this.npc.some(n=>n.s===s.info))continue;
   const c=Traf.l.find(c=>!c.cop&&!c.emg&&!c.sir&&c.fr!=null&&c.fr<.5&&this.ty(c).cls==='car'&&Math.hypot(c.x-s.x,c.y-s.y)<170);if(c){Traf.l.splice(Traf.l.indexOf(c),1);this.npc.push({s:s.info,c,t:0});return}}},
 tick(){this.cans()}};
/* ---- in the world ---- */
INTER.add('attendant');
AC.attendant=o=>Fuel.staffed()?{n:'Attendant · '+o.st.name,a:[E_('Talk',()=>Fuel.talk(o.st,false))]}:null;
AC.pump=o=>{const s=Fuel.stOf(o);return{n:(o.ev?'⚡ Charger':'Fuel Pump')+' · '+s.name,a:[E_(o.ev?'Prices and power packs':'Prices and fuel cans',()=>Fuel.talk(s,!!o.ev))]}};
DR.attendant=function(g,o){if(!Fuel.staffed())return;const x=Math.round(o.x),y=Math.round(o.y);sh(g,x,y,6);Q(g,'#2a2f38',x-3,y-5,2,5);Q(g,'#2a2f38',x+1,y-5,2,5);Q(g,o.col,x-4,y-13,8,8);Q(g,'#fff',x-1,y-12,2,6);Q(g,'#e8b890',x-3,y-19,6,6);Q(g,o.col,x-4,y-21,8,3);Q(g,'#222',x-2,y-17,1,1);Q(g,'#222',x+1,y-17,1,1)};
DR.pump=function(g,o){const x=Math.round(o.x),y=Math.round(o.y),col=o.col||'#c0392b';sh(g,x,y,10);Q(g,'#222',x-5,y-2,10,2);
 if(o.ev){Q(g,'#e8e8e8',x-3,y-18,6,16);Q(g,'#2a7ad0',x-3,y-18,6,4);Q(g,'#ffd23f',x-1,y-12,2,3);Q(g,'#ffd23f',x-2,y-10,2,3);Q(g,'#333',x+3,y-11,2,9);return}
 Q(g,col,x-4,y-16,8,14);Q(g,'#fff',x-3,y-14,6,4);Q(g,'#6c6',x-2,y-13,4,2);Q(g,'#333',x+4,y-12,2,8)};
DR.fuelstation=function(g,o,t){const x=Math.round(o.x),y=Math.round(o.y),col=o.col,night=Env.night>.3;
 /* forecourt slab with bay lines */
 Q(g,'rgba(120,124,132,.85)',x-50,y-22,100,32);Q(g,'rgba(255,255,255,.35)',x-50,y+8,100,1);for(let i=-36;i<=36;i+=24)Q(g,'rgba(255,230,120,.5)',x+i,y+3,8,2);
 const kiosk=(kx,w)=>{Q(g,'#d8d4c8',kx,y-44,w,24);Q(g,'#3a4048',kx,y-22,w,2);Q(g,night?'#ffd86a':'#9fd3f0',kx+3,y-38,w-6,10);Q(g,col,kx-2,y-48,w+4,5)};
 const posts=(a,b)=>{Q(g,'#8a8f96',a,y-42,3,22);Q(g,'#8a8f96',b,y-42,3,22)};
 if(o.lay===0){posts(x-44,x+12);Q(g,'#e8e8e8',x-48,y-50,68,9);Q(g,col,x-48,y-43,68,3);kiosk(x+24,22)}
 else if(o.lay===1){kiosk(x+18,28);for(let i=0;i<6;i++)Q(g,col,x+16+i*2,y-49-i,32-i*4,1);posts(x-42,x+2);Q(g,col,x-44,y-44,52,6)}
 else{kiosk(x-50,18);posts(x-26,x+40);Q(g,'#3a4048',x-32,y-50,82,8);Q(g,col,x-32,y-43,82,3);Q(g,'#fff',x-30,y-47,78,1)}
 /* sign with the name and today's petrol price */
 const sx=o.lay===2?x+12:o.lay===1?x-18:x-14;g.font='bold 6px monospace';g.textAlign='center';const w=Math.max(46,Math.ceil(g.measureText(o.name).width)+8);
 Q(g,'#111',sx-w/2,y-66,w,17);Q(g,col,sx-w/2,y-66,w,8);g.fillStyle='#fff';g.fillText(o.name,sx,y-60);g.fillStyle='#ffd23f';g.fillText('$'+Fuel.price(o.info,'petrol').toFixed(2)+' ⛽',sx,y-52);g.textAlign='left';
 const n=Fuel.npc.find(n=>n.s===o.info);if(n){const c=n.c,ty=Fuel.ty(c);Veh.spr(g,x-10,y+9,1,0,ty,c.col||CARC[c.v%CARC.length],1,t,c);Q(g,'#222',x-12,y-4,1,6);Q(g,'#222',x-12,y+2,6,1)}};
/* traffic carries fuel too: it starts part full, drains slowly and never strands */
{const od=Transport.dress;Transport.dress=function(c){const r=od.apply(this,arguments);c.fr=.2+Math.random()*.8;return r}}
{const os=Traf.step;Traf.step=function(c,dt){const x=c.x,y=c.y,r=os.apply(this,arguments);if(c.fr!=null){const t=Fuel.ty(c);c.fr=Math.max(.12,c.fr-Math.hypot(c.x-x,c.y-y)*.0018*(t.burn||1)/t.fuel)}return r}}
{const oi=Veh.init;Veh.init=function(o){const fresh=o.hp==null;oi.apply(this,arguments);const t=this.t(o);if(fresh&&o.fr!=null)o.fuel=t.fuel*o.fr;if(!Number.isFinite(o.fuel))o.fuel=t.fuel*.6}}
{const od=Veh.drive;Veh.drive=function(dt){const o=Pl.veh;const r=od.apply(this,arguments);if(o)Fuel.warn(o);return r}}
{const tg=Jobs.targets;Jobs.targets=function(){const a=tg.call(this),o=Pl.veh;if(o&&Fuel.frac(o)<.15){const n=Fuel.nearest(o.x,o.y,Fuel.ty(o).ft);if(n)a.push([n.p.x,n.p.y,'⛽ '+n.name])}return a}}
UIP.LEG.push(['fuel','Fuel stations','#e07a20']);
{const om=UIP.mapDyn;UIP.mapDyn=function(){const o=om.apply(this,arguments),seen=[];/* one marker per station, not per pump */for(const p of Fuel.all){if(seen.some(q=>Math.hypot(q.x-p.x,q.y-p.y)<10*TS))continue;seen.push(p);o.push({k:'fuel',x:p.x/TS,y:p.y/TS,n:Fuel.stOf(p).name})}return o}}
{const os=UIP.onShow;UIP.onShow=function(n){if(n==='fuel')Fuel.draw();return os.apply(this,arguments)}}
$('bFuelC').onclick=()=>show('play');
{const og=genWorld;genWorld=function(){FUS.S={open:{}};const r=og.apply(this,arguments);try{Fuel.gen();Fuel.cans()}catch(e){console.warn('fuel',e)}return r}}
{const ou=Legal.update;Legal.update=function(dt){try{Fuel.update(dt)}catch(e){console.warn('fuel',e)}return ou.apply(this,arguments)}}
Save.ROOTS.push(['FU',()=>FUS.S||Fuel.S()]);
setInterval(()=>{if(World.tiles)Fuel.tick()},1000);
