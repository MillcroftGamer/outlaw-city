'use strict';
/* ===== VEHICLE OWNERSHIP: dealerships, garages, customisation, the "Vehicles" menu tab. ===== */
BIZ.dealer={n:'Car Dealership',sg:'MOTORS',h:[9,18],s:[],nosell:1};
const VPAL=[['Red','#c0392b'],['Blue','#2c6fb5'],['Yellow','#d8b030'],['White','#e6e6e6'],['Black','#2a2a2e'],['Green','#3a8a4a'],['Orange','#e07a20'],['Purple','#7a3ab0'],['Pink','#e070a0'],['Silver','#a8b0b8'],['Teal','#2aa8a0'],['Brown','#7a5232']];
const WHEELS=[['stock','Stock wheels',0],['sport','Sport rims',90],['chrome','Chrome wheels',140],['off','Off-road tyres',120]];
const UPG={eng:['Engine',[450,1100,2400],'+6% top speed and +8% acceleration per level'],hnd:['Handling',[300,750,1600],'+8% steering response per level'],brk:['Brakes',[250,600,1300],'+12% braking power per level'],tyr:['Tyres',[200,500,1100],'Better grip in the rain']};
const COSM={spoiler:['Spoiler',180],tint:['Window tint',120],stripe:['Racing stripe',100],glow:['Underglow lights',260]};
const money=n=>'$'+Math.round(n).toLocaleString();
const Own={
 list(){return PD.cars||(PD.cars=[])},
 init(){PD.cars=[];PD.act=null;PD.carSeq=0;Own.track=null},
 get(id){return this.list().find(c=>c.id===id)},
 mk(vt,o){o=o||{};const t=VT[vt],c={id:'V'+String(++PD.carSeq).padStart(3,'0'),k:'car',own:true,vt,v:vt,name:t.n,plate:String.fromCharCode(65+NPC.rn()*26|0)+String.fromCharCode(65+NPC.rn()*26|0)+'-'+(100+(NPC.rn()*900|0)),col:o.col||VPAL[NPC.rn()*VPAL.length|0][1],col2:null,wheel:'stock',up:{eng:0,hnd:0,brk:0,tyr:0},mods:{},
   hp:o.hp!=null?o.hp:t.hp,fuel:o.fuel!=null?o.fuel:t.fuel,odo:0,loc:'garage',x:0,y:0,ang:0,spd:0,paid:o.paid||0,day:Ev.day};return c},
 mult(c){const t=VT[c.vt];return Math.max(.4,Math.min(3,t.price/9000||.5))*Eco.ci()},
 /* money value of upgrades (used when selling) */
 modValue(c){let v=0;for(const k in UPG)for(let i=0;i<(c.up[k]||0);i++)v+=UPG[k][1][i];for(const k in c.mods)if(c.mods[k])v+=COSM[k][1];if(c.wheel!=='stock')v+=(WHEELS.find(w=>w[0]===c.wheel)||[0,0,0])[2];return v},
 cond(c){return Math.max(0,Math.min(1,c.hp/VT[c.vt].hp))},
 value(c){const t=VT[c.vt];return Math.round(t.price*Eco.ci()*(.35+.4*this.cond(c))+this.modValue(c)*.35)},
 /* find a free spot for a parked vehicle near (cx,cy) */
 spot(cx,cy,vt){const t=VT[vt],L=t.len;for(let r=0;r<=110;r+=12)for(let a=0;a<(r?16:1);a++){const an=a/16*6.283,x=Math.round(cx+Math.cos(an)*r),y=Math.round(cy+Math.sin(an)*r),tt=World.tileAt(x/TS|0,(y-4)/TS|0);
   if(tt!==T.ROAD&&tt!==T.CONC&&tt!==T.WALK&&tt!==T.DIRT&&tt!==T.BRIDGE)continue;if(World.hit(x-L-1,y-10,2*L+2,12)||Dyn.hit(x-L-1,y-10,2*L+2,12))continue;
   if(Traf.l.some(q=>Math.hypot(q.x-x,q.y-y)<30))continue;if(Math.hypot(Pl.x-x,Pl.y-y)<18)continue;return{x,y}}return null},
 place(c,x,y){const t=VT[c.vt],L=t.len;c.x=x;c.y=y;c.ang=0;c.spd=0;c.loc='world';c.gid=null;c.door=0;c.sol=null;const r={x:x-L,y:y-8,w:2*L,h:8};Dyn.add(c,r);return c},
 inWorld(c){return c.loc==='world'&&Dyn.list.includes(c)},
 store(c,b){if(Pl.veh===c){toast('Get out of the vehicle first');return false}Dyn.remove(c);c.loc='garage';c.gid=b?World.blds.indexOf(b):-1;c.gname=b?bName(b):'garage';if(PD.act===c.id){}return true},
 retrieve(c,b){const x=(b.x+b.dc)*TS+8,y=(b.y+b.h+1)*TS+10,p=this.spot(x,y,c.vt);if(!p){toast('There is no room outside. Move something out of the way.');return false}this.place(c,p.x,p.y);toast(c.name+' is parked outside.');return true},
 sell(c,price){Dyn.remove(c);const i=this.list().indexOf(c);if(i>=0)this.list().splice(i,1);if(PD.act===c.id)PD.act=null;Eco.q(price,'Vehicle sale: '+c.name)},
 /* ---- display helpers ---- */
 stats(t,hp,fuel){return 'Top speed '+Math.round(t.top*.6)+' km/h · Acceleration '+t.acc+' · Handling '+t.turn.toFixed(1)+' · Braking '+((t.brk||1)*100|0)+' · Durability '+t.hp+' · '+FUELS[t.ft].n+' · Tank '+t.fuel+' '+FUELS[t.ft].u+' · Uses '+(Math.round(.0018*(t.burn||1)*100*TS*10)/10)+' '+FUELS[t.ft].u+' per 100 tiles'},
 where(c){if(c.loc==='garage')return '📦 Stored at '+(c.gname||'garage');if(Pl.veh===c)return '🚗 Driving';const d=Math.hypot(c.x-Pl.x,c.y-Pl.y)|0;return '🅿 '+(d<400?d+' px away':(d/TS|0)+' tiles away')},
 ui(el,row,btn){const L=this.list();el('h3',null,'My Vehicles');
  if(!L.length){el('p','sm','You do not own a vehicle yet. Visit a Car Dealership (MOTORS) to buy one. Garages (GARAGE) can repair, customise and store your vehicles.')}
  L.forEach((c,i)=>{const t=VT[c.vt];row((PD.act===c.id?'★ ':'')+'<b>'+c.name+'</b> <span class="sm">'+c.id+' · '+c.plate+'</span><br><span class="sm">Condition '+Math.round(this.cond(c)*100)+'% · '+Fuel.info(c)+' · '+this.where(c)+' · worth '+money(this.value(c))+'</span>',d=>{
   btn(PD.act===c.id?'Active':'Set active',()=>{PD.act=c.id},d,PD.act===c.id);btn('Track',()=>{Own.track=c.id;toast('Tracking '+c.name+' on your map')},d,c.loc==='garage');btn('↑',()=>{if(i>0){L.splice(i,1);L.splice(i-1,0,c)}},d,i===0);btn('↓',()=>{if(i<L.length-1){L.splice(i,1);L.splice(i+1,0,c)}},d,i===L.length-1)})});
  el('h3',null,'📞 Call a taxi');el('p','sm','A taxi picks you up wherever you are and drives you to any major location. Fare includes pickup.');
  if(typeof Transport!=='undefined')Transport.taxiUI(el,row,btn)}
};
Own.pack=function(){return{act:PD.act,seq:PD.carSeq,cars:Own.list().map(c=>({id:c.id,vt:c.vt,name:c.name,plate:c.plate,col:c.col,col2:c.col2,wheel:c.wheel,up:c.up,mods:c.mods,hp:c.hp,fuel:c.fuel,odo:c.odo,loc:c.loc,gid:c.gid,gname:c.gname,x:c.x,y:c.y,ang:c.ang,paid:c.paid}))}};
Own.restore=function(s){Own.init();PD.act=s.act;PD.carSeq=s.seq|0;for(const q of s.cars||[]){const c=Object.assign(Own.mk(q.vt),q);c.k='car';c.own=true;c.v=q.vt;c.id=q.id;Own.list().push(c);if(q.loc==='world')Own.place(c,q.x,q.y);c.ang=q.ang||0}};
/* ===== DEALERSHIP ===== */
const Dealer={
 stock(b){if(b.stock)return b.stock;const h=k=>hash(b.x,b.y,k),com=h(77)>.72,pool=com?[3,13,14,12,18,19,20,5]:[1,6,7,0,8,5,4,9,10,11,3,2];const n=com?6:9,st=[];const used=new Set();
  for(let i=0;i<n;i++){let vt=pool[Math.floor(h(100+i)*pool.length)];if(used.has(vt)&&i<pool.length)vt=pool[(pool.indexOf(vt)+1)%pool.length];if(vt===9&&h(150+i)<.55)vt=4;used.add(vt);const u=h(200+i)<.45;st.push({vt,used:u,cond:u?.55+.3*h(300+i):1,col:VPAL[Math.floor(h(400+i)*VPAL.length)][1]})}
  b.stock=st.sort((a,c)=>VT[a.vt].price-VT[c.vt].price);b.com=com;return b.stock},
 price(s){const t=VT[s.vt];return Math.round(t.price*Eco.ci()*(s.used?.55+.4*s.cond:1)/10)*10},
 open(b){const st=this.stock(b);panel(bName(b),(b.com?'Commercial vehicles and trucks. ':'New and used cars and bikes. ')+'What can I do for you?',[['Browse vehicles',()=>this.list(b)],['Sell one of my vehicles',()=>this.sellList(b)],['Leave',()=>null]])},
 list(b){const st=this.stock(b),ch=st.map((s,i)=>[VT[s.vt].n+(s.used?' (used)':'')+' - '+money(this.price(s)),()=>this.view(b,i)]);ch.push(['Back',()=>this.node(b)]);return N('Cash: '+money(PD.money)+'. Choose a vehicle to look at:',...ch)},
 node(b){return N('What can I do for you?',['Browse vehicles',()=>this.list(b)],['Sell one of my vehicles',()=>this.sellList(b)],['Leave',()=>null])},
 view(b,i){const s=this.stock(b)[i],t=VT[s.vt],p=this.price(s);return N(t.n+(s.used?' (used, '+Math.round(s.cond*100)+'% condition)':' (new)')+'\n'+VCLS[t.cls]+' · '+Own.stats(t)+'\nPrice: '+money(p),
  ['Buy for '+money(p),()=>this.buy(b,i)],['Back',()=>this.list(b)])},
 buy(b,i){const s=this.stock(b)[i],t=VT[s.vt],p=this.price(s);if(t.nosale){return N('That one is not for sale.',['Back',()=>this.list(b)])}
  const x=(b.x+b.dc)*TS+8,y=(b.y+b.h+1)*TS+10,sp=Own.spot(x,y,s.vt);if(!sp)return N('The lot is full right now. Try again in a minute.',['Back',()=>this.list(b)]);
  if(!Eco.spend(p,'Vehicle purchase: '+t.n))return N('You cannot afford that. You have '+money(PD.money)+' in cash.',['Back',()=>this.list(b)]);
  const c=Own.mk(s.vt,{col:s.col,hp:t.hp*(s.used?s.cond:1),fuel:t.fuel*(s.used?.4:.8),paid:p});Own.list().push(c);Own.place(c,sp.x,sp.y);if(!PD.act)PD.act=c.id;b.stock.splice(i,1);
  toast('🔑 You bought a '+t.n+'. It is parked outside.');return N('Congratulations! Your '+t.n+' (plate '+c.plate+') is parked outside the dealership with the keys in it. It is saved under My Vehicles in your menu.',['Thanks!',()=>null])},
 sellList(b){const L=Own.list().filter(c=>Own.inWorld(c)&&Math.hypot(c.x-Pl.x,c.y-Pl.y)<260&&Pl.veh!==c);const ch=L.map(c=>[c.name+' ('+c.plate+') - offer '+money(Own.value(c)),()=>N('Sell your '+c.name+' ('+Math.round(Own.cond(c)*100)+'% condition) for '+money(Own.value(c))+'?',['Sell',()=>{Own.sell(c,Own.value(c));return N('Pleasure doing business.',['OK',()=>null])}],['No',()=>this.node(b)])]);
  ch.push(['Back',()=>this.node(b)]);return N(L.length?'Which vehicle do you want to sell? (It must be parked near the dealership.)':'Bring the vehicle you want to sell here and park it near the dealership first.',...ch)}};
/* ===== GARAGE / CUSTOMS ===== */
let GarageShop=null;
const Garage={
 open(b,shop){panel(bName(b),'Garage & Customs. Repairs, paint, upgrades and secure storage.',[['Buy parts and supplies',()=>{setTimeout(()=>shop(b),0);return null}],['My vehicles',()=>this.my(b)],['Leave',()=>null]])},
 mine(b){const ent=(b.x+b.dc)*TS+8,eny=(b.y+b.h+1)*TS;return Own.list().filter(c=>c.loc==='garage'&&c.gid===World.blds.indexOf(b)||Own.inWorld(c)&&Math.hypot(c.x-ent,c.y-eny)<260)},
 node(b){return N('Garage & Customs. What do you need?',['Buy parts and supplies',()=>{setTimeout(()=>GarageShop(b),0);return null}],['My vehicles',()=>this.my(b)],['Leave',()=>null])},
 my(b){const L=this.mine(b),ch=L.map(c=>[(c.loc==='garage'?'📦 ':'🅿 ')+c.name+' ('+c.plate+') '+Math.round(Own.cond(c)*100)+'%',()=>this.veh(b,c)]);ch.push(['Back',()=>this.node(b)]);
  return N(L.length?'Your vehicles here or parked nearby:':'You have no vehicles here. Park one near the garage entrance or leave one in storage here.',...ch)},
 repairCost(c){const t=VT[c.vt];return Math.max(15,Math.round((1-Own.cond(c))*t.price*.2*Eco.ci()))},
 veh(b,c){const t=VT[c.vt],here=c.loc==='world',rc=this.repairCost(c),ch=[];
  ch.push([Own.cond(c)>.98?'Repair (not needed)':'Repair - '+money(rc),()=>{if(Own.cond(c)>.98)return this.veh(b,c);if(!Eco.spend(rc,'Vehicle repair: '+c.name))return this.veh(b,c);c.hp=t.hp;toast('🔧 '+c.name+' fully repaired.');return this.veh(b,c)}]);
  ch.push(['Paint',()=>this.paint(b,c,'col')],['Secondary colour / trim',()=>this.paint(b,c,'col2')],['Wheels',()=>this.wheels(b,c)],['Performance upgrades',()=>this.upg(b,c)],['Cosmetic modifications',()=>this.cosm(b,c)]);
  ch.push(here?['Store in this garage',()=>{if(Own.store(c,b))toast('Stored '+c.name);return this.my(b)}]:['Bring it outside',()=>{Own.retrieve(c,b);return this.my(b)}]);ch.push(['Back',()=>this.my(b)]);
  const up=UPG.eng[0]+' '+(c.up.eng||0)+'/3 · '+UPG.hnd[0]+' '+(c.up.hnd||0)+'/3 · '+UPG.brk[0]+' '+(c.up.brk||0)+'/3 · '+UPG.tyr[0]+' '+(c.up.tyr||0)+'/3';
  return N(c.name+' ('+c.plate+') · '+c.id+'\nCondition '+Math.round(Own.cond(c)*100)+'% · '+Fuel.info(c)+' · Uses '+Fuel.per100(c)+' '+Fuel.type(c).u+' per 100 tiles · '+Own.where(c)+'\n'+up+'\nWheels: '+((WHEELS.find(w=>w[0]===c.wheel)||[0,'Stock'])[1])+' · Worth '+money(Own.value(c)),...ch)},
 paint(b,c,key){const cost=Math.round((key==='col'?80:45)*Own.mult(c)),ch=VPAL.map(p=>[p[0]+' - '+money(cost),()=>{if(!Eco.spend(cost,'Vehicle paint: '+c.name))return this.veh(b,c);c[key]=p[1];toast('🎨 Painted '+p[0]);return this.paint(b,c,key)}]);if(key==='col2')ch.unshift(['No trim colour',()=>{c.col2=null;return this.veh(b,c)}]);ch.push(['Back',()=>this.veh(b,c)]);return N(key==='col'?'Pick a body colour.':'Pick a trim colour (roof, stripe, spoiler).',...ch)},
 wheels(b,c){const ch=WHEELS.map(w=>{const cost=Math.round(w[2]*Own.mult(c));return[(c.wheel===w[0]?'● ':'')+w[1]+(w[2]?' - '+money(cost):''),()=>{if(c.wheel===w[0])return this.wheels(b,c);if(cost&&!Eco.spend(cost,'Vehicle wheels: '+c.name))return this.wheels(b,c);c.wheel=w[0];toast('Fitted '+w[1]);return this.wheels(b,c)}]});ch.push(['Back',()=>this.veh(b,c)]);return N('Wheels. Sport and off-road wheels also change how the vehicle handles.',...ch)},
 upg(b,c){const ch=[];for(const k in UPG){const lv=c.up[k]||0,u=UPG[k];if(lv>=3)ch.push([u[0]+' - MAX',()=>this.upg(b,c)]);else{const cost=Math.round(u[1][lv]*Own.mult(c));ch.push([u[0]+' level '+(lv+1)+' - '+money(cost),()=>{if(!Eco.spend(cost,'Vehicle upgrade: '+c.name))return this.upg(b,c);c.up[k]=lv+1;toast('🔧 '+u[0]+' upgraded to level '+(lv+1));return this.upg(b,c)}])}}
  ch.push(['Back',()=>this.veh(b,c)]);return N('Performance upgrades:\n'+Object.keys(UPG).map(k=>UPG[k][0]+': '+UPG[k][2]).join('\n'),...ch)},
 cosm(b,c){const ch=[];for(const k in COSM){const cm=COSM[k],cost=Math.round(cm[1]*Own.mult(c));ch.push([(c.mods[k]?'✔ ':'')+cm[0]+(c.mods[k]?' (remove)':' - '+money(cost)),()=>{if(c.mods[k]){c.mods[k]=0;return this.cosm(b,c)}if(!Eco.spend(cost,'Vehicle styling: '+c.name))return this.cosm(b,c);c.mods[k]=1;toast('✨ '+cm[0]+' fitted');return this.cosm(b,c)}])}
  ch.push(['Back',()=>this.veh(b,c)]);return N('Cosmetic modifications. Trim colour is used for stripes and spoilers.',...ch)}};
/* ===== hooks ===== */
(function(){
 const os=openShop;GarageShop=os;openShop=function(o){if(o&&o.biz==='dealer')return Dealer.open(o);if(o&&o.biz==='repair')return Garage.open(o,os);return os(o)};
 /* owned vehicles show a star and the plate in the prompt */
 const ac=AC.car;AC.car=function(o){const r=ac(o);if(o.own){r.n=(PD.act===o.id?'★ ':'')+r.n+' · '+o.plate}return r};
 /* the tracked vehicle appears as a job-style waypoint on the map */
 const tg=Jobs.targets;Jobs.targets=function(){const a=tg.call(this);const c=Own.track&&Own.get(Own.track);if(c&&c.loc==='world')a.push([c.x,c.y,'My '+c.name]);return a};
})();
