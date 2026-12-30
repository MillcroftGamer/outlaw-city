'use strict';
/* ===== PROPERTY & REAL ESTATE: grows the Housing system (rent/buy one home) into a portfolio.
   Housing.S.home stays "where you live" (the primary residence) so the story, map, raids and bed keep working.
   Every place you own or rent is a record in PRS.S.own[buildingIndex]; the primary record IS Housing.S.home. */
const PRS={S:null};
/* w,h in tiles. top = rooms along the back (walled), bottom = open rooms by the door (garage is walled off) */
const PCLS={
 studio:{n:'Small Apartment',p:5500,w:13,h:11,store:12,top:['bed','bath','kitchen'],bot:['living']},
 apt:{n:'Standard Apartment',p:9500,w:15,h:12,store:18,top:['bed','bath','kitchen'],bot:['dining','living']},
 luxapt:{n:'Luxury Apartment',p:24000,w:19,h:13,store:26,top:['bed','bed','bath','kitchen'],bot:['dining','living']},
 pent:{n:'Penthouse',p:90000,w:24,h:15,store:40,top:['bed','bed','bath','study','kitchen'],bot:['dining','living','lounge']},
 house:{n:'Small House',p:9000,w:14,h:12,store:20,top:['bed','bath','kitchen'],bot:['living','garage'],gar:1},
 family:{n:'Family House',p:18000,w:19,h:13,store:30,top:['bed','bed','bath','kitchen'],bot:['dining','living','garage'],gar:1},
 luxhouse:{n:'Luxury House',p:45000,w:24,h:15,store:44,top:['bed','bed','bath','study','kitchen'],bot:['dining','living','garage'],gar:1},
 mansion:{n:'Mansion',p:150000,w:30,h:17,store:70,top:['bed','bed','bed','bath','bath','study','kitchen'],bot:['dining','lounge','living','lounge','garage'],gar:1}};
const PDIST=[{n:'Affordable',m:.8},{n:'Middle-class',m:1},{n:'Wealthy',m:1.25},{n:'Exclusive',m:1.5}];
const PSTYLE=[{n:'Basic',m:1,c:'#7a6a5a',a:'#c9b79a'},{n:'Modern',m:1.6,c:'#3a7a8a',a:'#dfe8ee'},{n:'Classic',m:2,c:'#7a3a3a',a:'#d8b060'},{n:'Luxury',m:3.5,c:'#4a2a7a',a:'#ffd23f'}];
/* kind = which existing interior drawing and use it has */
const FURN={
 bed:{n:'Single bed',kind:'bed',w:20,h:32,p:250},dbed:{n:'Double bed',kind:'bed',w:30,h:32,p:600},
 sofa:{n:'Sofa',kind:'sofa',w:32,h:14,p:300},armchair:{n:'Armchair',kind:'sofa',w:16,h:14,p:160},chair:{n:'Chair',kind:'chair',w:8,h:8,p:40},
 table:{n:'Table',kind:'table',w:24,h:14,p:150},desk:{n:'Desk',kind:'desk',w:28,h:12,p:220},tv:{n:'Television',kind:'tv',w:16,h:12,p:350},
 rug:{n:'Rug',kind:'rug',w:40,h:24,p:120,ns:1},plant:{n:'House plant',kind:'plant',w:8,h:14,p:30},lamp:{n:'Floor lamp',kind:'lamp',w:6,h:12,p:45},
 bookcase:{n:'Bookcase',kind:'bookcase',w:16,h:20,p:180},drawer:{n:'Chest of drawers',kind:'drawer',w:16,h:12,p:120},cab:{n:'Cabinet',kind:'cab',w:14,h:20,p:200},
 fridge:{n:'Fridge',kind:'fridge',w:14,h:22,p:300},stove:{n:'Stove',kind:'stove',w:14,h:16,p:250},kc:{n:'Kitchen counter',kind:'kc',w:28,h:12,p:200},
 mirror:{n:'Mirror',kind:'mirror',w:12,h:18,p:80,wall:1},bath:{n:'Bathtub',kind:'bath',w:28,h:16,p:400},toilet:{n:'Toilet',kind:'toilet',w:10,h:12,p:120},sink:{n:'Wash basin',kind:'sink',w:12,h:10,p:90},
 bench:{n:'Tool bench',kind:'wbench',w:28,h:12,p:150},piano:{n:'Piano',kind:'piano',w:30,h:16,p:1500},fire:{n:'Fireplace',kind:'fire',w:26,h:14,p:900},
 aqua:{n:'Aquarium',kind:'aqua',w:22,h:12,p:450},statue:{n:'Statue',kind:'pstatue',w:12,h:20,p:700},
 paint:{n:'Painting',kind:'painting',w:16,h:12,p:90,wall:1},clock:{n:'Wall clock',kind:'clock',w:10,h:10,p:60,wall:1}};
const PROOMS={bed:['bed','drawer','lamp','paint'],bath:['bath','toilet','sink','mirror'],kitchen:['fridge','stove','kc'],study:['desk','bookcase','chair','clock'],
 living:['sofa','tv','rug','plant','paint','bookcase'],dining:['table','chair','chair','chair','clock'],lounge:['sofa','rug','plant','lamp','paint','armchair'],garage:['bench']};
const PRN={bed:'Bedroom',bath:'Bathroom',kitchen:'Kitchen',study:'Study',living:'Living room',dining:'Dining area',lounge:'Lounge',garage:'Garage'};
/* cost = share of the class price */
const PUP={interior:{n:'Interior refit',pc:.04,d:'New skirting and panelling.'},light:{n:'Improved lighting',pc:.02,d:'Ceiling lights in every room.'},
 furn:{n:'Better furniture',pc:.06,d:'Upgrades everything basic to the Modern style.'},kitchen:{n:'Kitchen upgrade',pc:.05,d:'Tiled splashback and worktop.',room:'kitchen'},
 bath:{n:'Bathroom upgrade',pc:.04,d:'Tiled floor and fittings.',room:'bath'},security:{n:'Security system',pc:.05,d:'Alarm and camera. Police take much longer to break in.'},
 garage:{n:'Garage upgrade',pc:.06,d:'Roller door and room for 3 vehicles instead of 1.',gar:1},storage:{n:'Extra storage',pc:.04,d:'+20 storage slots.'},
 display:{n:'Collectable display',pc:.03,d:'A cabinet that shows your collection.'},luxury:{n:'Luxury interior',pc:.12,d:'Gold trim and a red runner. Needs the interior refit.',need:'interior',lux:1}};
const PWALL=[['','As built'],['#d8cfb8','Cream'],['#c9d4dc','Pale blue'],['#c8d8c0','Sage'],['#d9b8a8','Terracotta'],['#8a7aa8','Plum'],['#3f4a5a','Charcoal'],['#e8e4da','White']];
const PFLOOR=[['','As built'],['wood','Wooden boards'],['tile','Tiles'],['carpet','Carpet'],['stone','Stone']];
const PLIGHT=[['','Daylight',null],['warm','Warm',"rgba(255,170,60,.12)"],['cool','Cool',"rgba(80,150,255,.12)"],['dim','Low and cosy',"rgba(20,10,40,.34)"]];
const PAGENTS=[{n:'cheery',hi:'“Oh, lovely, a buyer! Sit down, sit down. What sort of place are we dreaming about?”',tip:'“Buy where you like the neighbours. The money follows.”'},
 {n:'blunt',hi:'“Buying or wasting my time? Kidding. Mostly. What is your budget?”',tip:'“Cheap districts are cheap for a reason. Exclusive ones hold their value.”'},
 {n:'posh',hi:'“Good day. We represent only the finest addresses. And also some others.”',tip:'“One does not merely buy a mansion. One grows into it.”'}];

const Prop={view:'mine',sel:null,filter:'',detail:'info',sel_f:-1,pick:'',agents:[],
 fresh(){return{own:{},spare:[],depot:[],mk:{},week:0,off:{},added:[],stolen:[],day:-1}},
 S(){return PRS.S||(PRS.S=this.fresh())},
 /* ---------- what a building is ---------- */
 bi(b){return World.blds.indexOf(b)},
 rec(b){return b&&PRS.S?PRS.S.own[this.bi(b)]||null:null},
 isHome(b){return!!(b&&!b.agency&&HT[b.n]&&!b.hq&&!b.fac&&b.dx!=null)},
 /* 0..3, fixed for a seed: how smart a district is */
 dk(site){const s=World.sites[site],r=hash(s.x,s.y,8101)+(s.t===1?.12:s.t===4?-.3:0);return r<.3?0:r<.62?1:r<.86?2:3},
 cls(b){const d=this.dk(b.site),h=hash(b.x,b.y,8102);
  if(b.n==='Apartments')return this.flats().get(b);
  if(b.n==='Cabin')return'house';
  if(b.n==='Farmhouse')return d>=3&&h<.5?'mansion':d>=2?'luxhouse':'family';
  return d===0?'house':d===1?(h<.55?'house':'family'):d===2?(h<.5?'family':'luxhouse'):(h<.45?'mansion':'luxhouse')},
 /* apartment blocks are shared out by how smart their street is, so every world has penthouses and cheap flats alike */
 flats(){if(this.fl&&this.flW===World.blds)return this.fl;const L=World.blds.filter(b=>b.n==='Apartments'),score=b=>this.dk(b.site)+(World.sites[b.site].t===0?.5:0)+hash(b.x,b.y,8104)*.4;
  L.sort((a,b)=>score(b)-score(a));this.flW=World.blds;this.fl=new Map(L.map((b,i)=>{const q=i/L.length;return[b,q<.2?'pent':q<.45?'luxapt':q<.72?'apt':'studio']}));return this.fl},
 C(b){return PCLS[this.cls(b)]},
 name(b){const r=this.rec(b);return(1+hash(b.x,b.y,8103)*98|0)+' '+World.sites[b.site].n+(b.n==='Apartments'?' Court':' Road')},
 district(b){return World.sites[b.site].n+' ('+PDIST[this.dk(b.site)].n.toLowerCase()+' '+RN[World.sites[b.site].t].toLowerCase()+')'},
 idx(site){return this.S().mk[site]||1},
 market(b){return this.idx(b.site)*Eco.ci()},
 value(b){return Math.round(this.C(b).p*PDIST[this.dk(b.site)].m*this.market(b)*((b.ab||b.fx)?.45:1)/50)*50},
 rooms(b){const c=this.C(b),n={};for(const r of c.top.concat(c.bot))n[r]=(n[r]||0)+1;return Object.entries(n).map(([k,v])=>(v>1?v+' × ':'')+PRN[k]).join(', ')},
 roomCount(b){const c=this.C(b);return c.top.length+c.bot.length},
 facilities(b){const c=this.C(b);return['Bed to sleep in','Item storage ('+c.store+' slots)','Wardrobe','Kitchen'].concat(c.gar?['Garage']:[]).join(', ')},
 desc(b){const c=this.cls(b),d=this.dk(b.site),t=World.sites[b.site].t;
  const a={studio:'A compact flat with everything within arm’s reach.',apt:'A sensible flat with room to sit down and eat.',luxapt:'A roomy flat with two bedrooms and good finishes.',pent:'The top of the building, with space to show off.',house:'A modest house with its own garage.',family:'A proper family house with a dining area.',luxhouse:'A large, smart house with a study.',mansion:'A mansion: three bedrooms, two bathrooms and halls to get lost in.'}[c];
  return a+' '+['The street is rough but cheap.','An ordinary, decent street.','A well-kept, well-off street.','One of the most exclusive addresses going.'][d]+(t===2?' Trees on every side.':t===3?' Open fields around it.':t===4?' You can hear the factories.':t===0?' Right in the thick of the city.':'')+(b.ab?' Boarded up: it needs work, hence the price.':'')},
 off(b){const u=this.S().off[this.bi(b)];return u!=null&&Ev.day<u},
 exclusive(b){const c=this.cls(b);return c==='mansion'||c==='pent'},
 forSale(){return World.blds.filter(b=>this.isHome(b)&&b.list&&!this.rec(b)&&!this.off(b))},
 /* ---------- ownership ---------- */
 owned(){return Object.values(this.S().own).filter(r=>r.type==='own')},
 worth(){return PD.money+PD.bank+this.owned().reduce((a,r)=>a+this.saleValue(r),0)},
 limitSteps(){return[['Career level 3',Jobs.career()>=3],['Own a business',World.blds.some(b=>b.own)],['Finish story chapter 2',!!(Story.S&&Story.S.act2)],['Be worth $100,000',this.worth()>=100000]]},
 limit(){return 2+this.limitSteps().filter(s=>s[1]).length},
 newRec(b,type,extra){const r=Object.assign({b,type,paid:0,mk0:this.market(b),due:Ev.day+30,late:-1,since:Ev.day,cut:0,up:{},spent:0,furn:null,stash:[],wall:'',floor:'',light:'',locked:1},extra);
  r.furn=this.plan(this.cls(b)).furn;this.S().own[this.bi(b)]=r;return r},
 buy(b){if(this.rec(b)&&this.rec(b).type==='own')return'You already own it.';if(this.off(b))return'It is under offer to someone else at the moment.';
  if(!b.list&&!this.rec(b))return'It is not for sale.';if(this.owned().length>=this.limit())return'You can own '+this.limit()+' properties for now. Grow your career, business or fortune to own more.';
  const p=this.value(b);if(!Housing.pay(p,'Housing: bought a property'))return'You need $'+p.toLocaleString()+' in cash and bank combined.';
  const old=this.rec(b);if(b.ab){b.ab=0;b.hsn=1;b.fx=1}b.list=0;b.lock=0;
  let r;if(old){/* buying the place you rent */Housing.earnBack(old);old.type='own';old.dep=0;old.paid=p;old.mk0=this.market(b);old.legacy=0;r=old}else r=this.newRec(b,'own',{paid:p});
  if(!Housing.S.home)Housing.S.home=r;Housing.log('Bought '+this.name(b)+' for $'+p);toast('🏠 '+this.name(b)+' is yours!');return''},
 setPrimary(r){Housing.S.home=r;toast('🏠 '+this.name(r.b)+' is now your primary residence.')},
 /* what you would be paid: what you paid, moved by the market, plus half of the upgrades, less 10% fees */
 currentValue(r){return Math.round((r.paid*(this.market(r.b)/(r.mk0||1))+r.spent*.5)/10)*10},
 saleValue(r){return r.type==='own'?Math.round(this.currentValue(r)*.9/10)*10:0},
 /* hand a place back: things go to the depot, furniture into spares, vehicles outside */
 release(r){const S=this.S(),b=r.b;for(const s of r.stash)S.depot.push(s);r.stash=[];
  for(const f of r.furn||[])if(!f.base)S.spare.push({id:f.id,st:f.st});
  for(const c of Own.list())if(c.loc==='garage'&&c.gid===this.bi(b)){if(!Own.retrieve(c,b)){c.gid=-1;c.gname='the city pound'}}
  delete S.own[this.bi(b)];b.list=1;b.lock=b.sd>.5?1:0;
  if(Housing.S.home===r){const n=Object.values(S.own)[0];Housing.S.home=n||null}
  if(Pl.in===b){toast('You no longer have the keys.');Int.exit()}},
 sell(r){const v=this.saleValue(r),b=r.b,n=this.name(b);if(r.type!=='own')return;this.release(r);Eco.earn(v,'Housing: sold a property',true);Housing.log('Sold '+n+' for $'+v);toast('Sold '+n+' for $'+v.toLocaleString()+'. The money is in your bank.')},
 sellConfirm(r){const b=r.b,items=r.stash.reduce((a,s)=>a+s.n,0),cars=Own.list().filter(c=>c.loc==='garage'&&c.gid===this.bi(b)).length;
  UIP.confirm('Sell '+this.name(b)+'?','You get $'+this.saleValue(r).toLocaleString()+' into your bank (market value $'+this.currentValue(r).toLocaleString()+', less 10% fees). You paid $'+r.paid.toLocaleString()+'.\n\n'+
   (items?items+' stored item(s) move to your storage depot, where you can collect them.\n':'')+'Furniture you bought goes back to your spare furniture. Upgrades and paint stay with the property.'+(cars?'\n'+cars+' stored vehicle(s) will be parked outside.':''),()=>{this.sell(r);this.sel=null;if(state==='prop')this.draw()},'Sell')},
 /* ---------- weekly market ---------- */
 week(){const S=this.S();if(Ev.day-S.week<7)return;S.week=Ev.day;const w=Ev.day/7|0;
  World.sites.forEach((s,i)=>{const v=this.idx(i),step=(hash(i,w,8110)-.5)*.05+(1-v)*.2;S.mk[i]=Math.round(Math.max(.9,Math.min(1.12,v+step))*1000)/1000});
  S.off={};const L=World.blds.filter(b=>this.isHome(b)&&b.list&&!this.rec(b));for(let i=0;i<6&&L.length;i++)S.off[this.bi(L[hash(w,i,8111)*L.length|0])]=Ev.day+7;
  const fresh=World.blds.filter(b=>this.isHome(b)&&!b.list&&!b.ab&&!this.rec(b)&&!b.own);
  if(fresh.length){const b=fresh[hash(w,9,8112)*fresh.length|0];this.list(b);S.added.push(this.bi(b));toast('🏘 New on the market: a '+this.C(b).n.toLowerCase()+' in '+World.sites[b.site].n+'.')}},
 list(b){b.list=1;if(this.exclusive(b)||b.hsn)return;const x=b.dx+(b.n==='Apartments'?-22:20),y=b.dy+8;if(Disc.free(x,y,10,8)){World.addProp('hsign',x,y,0);b.hsn=1}},
 bills(){for(const r of Object.values(this.S().own)){if(r===Housing.S.home)continue;const b=r.b,d=Ev.day,rent=r.type==='rent';if(d<r.due)continue;const amt=Housing.charge(r);
   if(Housing.pay(amt,rent?'Housing: rent':'Housing: utilities')){r.due+=30;r.late=-1;r.cut=0}
   else if(r.late<0){r.late=d;toast('⚠ You cannot pay $'+amt+' for '+this.name(b)+'.')}
   else if(rent&&d-r.late>=5){r.dep=0;this.release(r);toast('🚪 Evicted from '+this.name(b)+' for unpaid rent.')}
   else if(!rent){r.cut=1;if(d-r.late>=60){this.release(r);toast('🏚 '+this.name(b)+' was repossessed for unpaid utilities.')}}}},
 /* ---------- floor plans ---------- */
 geo(cls){const c=PCLS[cls],W=c.w*16,H=c.h*16,mid=104,rooms=[],walls=[],keep=[{x:W/2-16,y:H-42,w:32,h:42},{x:W/2-46,y:H-28,w:22,h:20}/* stash chest */];
  const wt={garage:1.1,bath:.65,kitchen:1,bed:.9,study:.9,living:1.5,dining:1,lounge:1};
  const row=(list,y,h,top)=>{const tot=list.reduce((a,t)=>a+wt[t],0);let x=8;list.forEach((t,i)=>{const w=i===list.length-1?W-8-x:Math.round((W-16)*wt[t]/tot);rooms.push({t,x,y,w,h,top});x+=w})};
  row(c.top,32,mid-32,1);row(c.bot,mid+4,H-8-mid-4,0);
  for(const r of rooms){if(r.top){const cx=Math.round(r.x+r.w/2);walls.push({x:r.x,y:mid,w:cx-12-r.x,h:4},{x:cx+12,y:mid,w:r.x+r.w-cx-12,h:4});keep.push({x:cx-14,y:mid-20,w:28,h:44});
     if(r.x>8)walls.push({x:r.x-2,y:32,w:4,h:mid-32})}
   else if(r.t==='garage'){walls.push({x:r.x-2,y:mid+34,w:4,h:H-8-mid-34});keep.push({x:r.x-20,y:mid+4,w:40,h:32})}}
  return{W,H,mid,rooms,walls:walls.filter(w=>w.w>0&&w.h>0),keep}},
 hitR(a,b,m=0){return a.x<b.x+b.w+m&&a.x+a.w+m>b.x&&a.y<b.y+b.h+m&&a.y+a.h+m>b.y},
 /* can the player still walk from the door to every room? */
 reach(g,furn){const sol=g.walls.concat({x:g.W/2-44,y:g.H-24,w:18,h:14},furn.filter(f=>!FURN[f.id].ns&&!FURN[f.id].wall).map(f=>({x:f.x,y:f.y,w:FURN[f.id].w,h:FURN[f.id].h})));
  const S=4,nx=Math.ceil(g.W/S),free=(x,y)=>x>=8&&x+10<=g.W-8&&y>=32&&y+5<=g.H-8&&!sol.some(r=>this.hitR({x,y,w:10,h:5},r)),seen=new Set(),q=[[(g.W/2-5)/S|0,(g.H-16)/S|0]];
  while(q.length){const[i,j]=q.pop(),k=j*nx+i;if(seen.has(k)||!free(i*S,j*S))continue;seen.add(k);q.push([i+1,j],[i-1,j],[i,j+1],[i,j-1])}
  const cells=[...seen].map(k=>[(k%nx)*S,(k/nx|0)*S]);return g.rooms.every(r=>cells.some(([x,y])=>x>r.x+4&&x<r.x+r.w-10&&y>=r.y&&y<r.y+r.h-4))},
 /* why a piece cannot go at x,y ('' = it can) */
 blocked(g,furn,id,x,y,skip){const f=FURN[id],me={x,y,w:f.w,h:f.h};
  if(f.wall){if(x<10||x+f.w>g.W-10||y<6||y+f.h>30)return'Wall pieces go on the back wall.';if(x+f.w>g.W-42)return'The display cabinet goes there.';if(furn.some((o,i)=>i!==skip&&FURN[o.id].wall&&this.hitR(me,{x:o.x,y:o.y,w:FURN[o.id].w,h:FURN[o.id].h},1)))return'Something is already hanging there.';return''}
  if(x<8||x+f.w>g.W-8||y<32||y+f.h>g.H-8)return'That is outside the walls.';
  if(g.walls.some(w=>this.hitR(me,w)))return'A wall is in the way.';
  if(!f.ns){if(g.keep.some(k=>this.hitR(me,k)))return'Keep doorways clear.';
   if(furn.some((o,i)=>i!==skip&&!FURN[o.id].ns&&!FURN[o.id].wall&&this.hitR(me,{x:o.x,y:o.y,w:FURN[o.id].w,h:FURN[o.id].h},1)))return'Something is already there.';
   if(!this.reach(g,furn.filter((o,i)=>i!==skip).concat({id,x,y})))return'That would block a room off.'}
  return''},
 cache:{},
 plan(cls){let p=this.cache[cls];if(!p){const g=this.geo(cls),furn=[];
   for(const r of g.rooms)for(const id of PROOMS[r.t]){const f=FURN[id];let done=false;
    if(f.wall){for(let x=r.x+6;x+f.w<=r.x+r.w-4&&!done;x+=4)if(!this.blocked(g,furn,id,x,10)){furn.push({id,x,y:10,st:0,base:1});done=true}continue}
    const y0=r.top?36:r.y+22;for(let y=f.ns&&!r.top?r.y+28:y0;y+f.h<=r.y+r.h&&!done;y+=4)for(let x=r.x+4;x+f.w<=r.x+r.w-3&&!done;x+=4){
     const me={x,y,w:f.w,h:f.h};if(!f.ns&&furn.some(o=>!FURN[o.id].ns&&!FURN[o.id].wall&&this.hitR(me,{x:o.x,y:o.y,w:FURN[o.id].w,h:FURN[o.id].h},6)))continue;
     if(!this.blocked(g,furn,id,x,y)){furn.push({id,x,y,st:0,base:1});done=true}}}
   p=this.cache[cls]={g,furn}}
  return{g:p.g,furn:p.furn.map(f=>Object.assign({},f))}},
 obj(f){const d=FURN[f.id],s=PSTYLE[f.st||0];return{k:'pfur',f:f.id,x:f.x,y:f.y,w:d.w,h:d.h,st:f.st||0,c:s.c,s:2,ns:d.ns||d.wall?1:0}},
 /* fill the interior of a property: yours, or a viewing of one that is for sale */
 layout(L){const b=L.b,r=this.rec(b),cls=this.cls(b),g=this.geo(cls),furn=r?r.furn:this.plan(cls).furn;
  for(const w of g.walls)L.wall(w.x,w.y,w.w,w.h);
  for(const f of furn){const o=this.obj(f);L.P('pfur',o.x,o.y,o.w,o.h,o)}
  const kids=r?r.up:{};
  if(kids.display){const gx=g.W-40;L.P('trophy',gx,8,22,20,{ns:1})}},
 applies(b){const r=this.rec(b);return this.isHome(b)&&!b.ab&&!(r&&r.classic)&&(!!r||!!b.list)},
 /* ---------- drawing extras ---------- */
 decor(g,b){const r=this.rec(b),up=r?r.up:{},G=this.geo(this.cls(b)),Q=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  if(up.kitchen)for(const m of G.rooms)if(m.t==='kitchen')for(let x=m.x+3;x<m.x+m.w-6;x+=6)for(let y=20;y<31;y+=6)Q(((x+y)/6|0)&1?'#dfe8ee':'#7aa8b8',x,y,5,5);
  if(up.bath)for(const m of G.rooms)if(m.t==='bath')for(let y=34;y<m.y+m.h;y+=8)for(let x=m.x+2;x<m.x+m.w-8;x+=8)Q(((x+y)>>3)&1?'rgba(120,190,220,.45)':'rgba(230,245,255,.45)',x,y,8,8);
  if(up.interior){Q('#f2e6c8',8,30,G.W-16,2);Q('#6a4a2a',8,32,2,G.H-40);Q('#6a4a2a',G.W-10,32,2,G.H-40)}
  if(up.luxury){Q('#ffd23f',0,27,G.W,2);Q('#8a1f2a',G.W/2-9,G.mid+4,18,G.H-G.mid-12);Q('#ffd23f',G.W/2-9,G.mid+4,1,G.H-G.mid-12);Q('#ffd23f',G.W/2+8,G.mid+4,1,G.H-G.mid-12)}
  const gar=G.rooms.find(m=>m.t==='garage');
  if(gar){Q('rgba(60,60,70,.35)',gar.x+2,gar.y+4,gar.w-4,gar.h-6);if(up.garage){Q('#8a929c',gar.x+6,G.H-20,gar.w-18,20);for(let y=G.H-16;y<G.H-1;y+=4)Q('#5a626c',gar.x+6,y,gar.w-18,1)}}
  if(up.security){Q('#2a2e36',G.W/2+14,G.H-20,7,10);Q('#ff4a4a',G.W/2+16,G.H-18,2,2);Q('#2a2e36',10,4,9,6);Q('#9ad8ff',17,5,3,3)}
  if(up.storage){Q('#6a4a2a',G.W-24,G.H-22,14,12);Q('#d4b84a',G.W-18,G.H-17,3,3)}},
 glow(g,b){const r=this.rec(b);if(!r)return;const G=this.geo(this.cls(b)),li=PLIGHT.find(l=>l[0]===r.light);
  if(li&&li[2]){g.fillStyle=li[2];g.fillRect(0,0,G.W,G.H)}
  if(r.up.light&&Int.lit)for(const m of G.rooms){const x=m.x+m.w/2,y=m.y+m.h/2,a=g.createRadialGradient(x,y,2,x,y,38);a.addColorStop(0,'rgba(255,235,170,.2)');a.addColorStop(1,'rgba(255,235,170,0)');g.fillStyle=a;g.fillRect(x-38,y-38,76,76);g.fillStyle='#ffe9a0';g.fillRect(x-3,y-2,6,3)}},
 /* if you are standing in the place you just changed, rebuild the room around you */
 refresh(b){if(Pl.in!==b)return;Int.gen(b);if(Int.hit(Pl.x-5,Pl.y-5,10,5)){Pl.x=Int.W/2;Pl.y=Int.H-12}Cam.snap=true},
 /* ---------- money things ---------- */
 upList(b){const c=this.cls(b),C=PCLS[c];return Object.entries(PUP).filter(([k,u])=>(!u.gar||C.gar)&&(!u.lux||['luxapt','pent','family','luxhouse','mansion'].includes(c)))},
 upCost(b,k){return Math.round(PCLS[this.cls(b)].p*PUP[k].pc*PDIST[this.dk(b.site)].m*Eco.ci()/10)*10},
 upgrade(r,k){const u=PUP[k],b=r.b;if(r.type!=='own'||r.up[k])return false;if(u.need&&!r.up[u.need]){toast('Needs the '+PUP[u.need].n.toLowerCase()+' first.');return false}
  const c=this.upCost(b,k);if(!Housing.pay(c,'Housing: '+u.n.toLowerCase())){toast('You cannot afford it.');return false}
  r.up[k]=1;r.spent+=c;if(k==='furn')for(const f of r.furn)f.st=Math.max(f.st,1);if(k==='luxury')for(const f of r.furn)if(f.base)f.st=3;
  toast('🔨 '+u.n+' fitted.');this.refresh(b);return true},
 furnPrice(id,st){return Math.round(FURN[id].p*PSTYLE[st].m*Eco.ci()/5)*5},
 buyFurn(id,st){const p=this.furnPrice(id,st);if(!Eco.spend(p,'Furniture: '+FURN[id].n)){toast('You cannot afford that.');return false}this.S().spare.push({id,st});toast('Bought a '+PSTYLE[st].n.toLowerCase()+' '+FURN[id].n.toLowerCase()+'. Place it from Property → your home → Decorate.');return true},
 paintCost(r,k){return Math.round({wall:60,floor:120,light:40}[k]*Math.sqrt(PCLS[this.cls(r.b)].p/5500)*Eco.ci()/5)*5},
 paintSet(r,k,v){if(r[k]===v)return;const c=v?this.paintCost(r,k):0;if(c&&!Eco.spend(c,'Housing: decorating')){toast('You cannot afford it.');return}r[k]=v},
 /* ---------- storage ---------- */
 cap(r){return PCLS[this.cls(r.b)].store+(r.up.storage?20:0)},
 put(r,id){const n=PD.inv.reduce((a,s)=>a+(s&&s.id===id?s.n:0),0);if(!n)return;let q=r.stash.find(s=>s.id===id);if(!q&&r.stash.length>=this.cap(r)){toast('Storage is full.');return}
  if(!takeItem(id,n))return;if(q)q.n+=n;else r.stash.push({id,n})},
 /* one at a time, so nothing is lost if the backpack fills up */
 take(list,i){const s=list[i];if(!s)return;let got=0;while(s.n>0&&addItem(s.id,1)){s.n--;got++}if(s.n<=0)list.splice(list.indexOf(s),1);if(s.n>0)toast('Your backpack is full. '+(got?'The rest stays here.':''))},
 /* ---------- garage ---------- */
 garCap(r){return PCLS[this.cls(r.b)].gar?(r.up.garage?3:1):0},
 parked(r){const i=this.bi(r.b);return Own.list().filter(c=>c.loc==='garage'&&c.gid===i)},
 nearby(r){const b=r.b;return Own.list().filter(c=>c.loc==='world'&&Pl.veh!==c&&Math.hypot(c.x-b.dx,c.y-b.dy)<260)},
 store(r,c){if(this.parked(r).length>=this.garCap(r)){toast('The garage is full.');return}if(Own.store(c,r.b)){c.gname=this.name(r.b)+' garage';toast('Stored '+c.name)}},
 /* ---------- getting around ---------- */
 mark(b){Housing.wp=[b.dx,b.dy];toast('📍 Waypoint set: '+this.name(b))},
 fare(b){return Math.max(10,Math.round(Math.hypot(Pl.x-b.dx,Pl.y-b.dy)/TS*.2))},
 canTravel(){if(Pl.veh)return'Get out of your vehicle first.';if(PD.heat>0)return'Not while the police want you.';if(Jail.on||Legal.cust||(typeof Prison!=='undefined'&&Prison.on))return'You are in custody.';if(Pl.in&&!this.rec(Pl.in))return'Step outside first.';return''},
 travel(r){const b=r.b,w=this.canTravel();if(w){toast(w);return}const f=this.fare(b);if(!Eco.spend(f,'Transport: cab home')){toast('You cannot afford the $'+f+' cab.');return}
  show('play');if(Pl.in)Int.exit();let x=(b.x+b.dc)*TS+8,y=(b.y+b.h)*TS+10;if(World.hit(x-5,y-5,10,5)){const p=NPC.nearPass(x,y,4);if(p){x=p[0];y=p[1]}}Pl.x=x;Pl.y=y;Pl.vx=Pl.vy=0;Cam.snap=true;Env.t=(Env.t+.5)%24;toast('🚕 You arrive at '+this.name(b)+'. −$'+f)},
 /* ---------- agents ---------- */
 /* the city has no spare offices, so three houses that are not for sale become estate agencies */
 pickAgents(){this.agents=[];const off=World.blds.filter(b=>this.isHome(b)&&b.n!=='Apartments'&&!b.list&&!b.ab&&!b.own&&!b.biz&&!(b.jobs&&b.jobs.length));
  [[W*.5,H*.5],[W*.2,H*.25],[W*.8,H*.75]].forEach(([tx,ty],i)=>{const b=off.filter(o=>!o.agency).sort((p,q)=>Math.hypot(p.x-tx,p.y-ty)-Math.hypot(q.x-tx,q.y-ty))[0];if(!b)return;
   const d=NPC.all.filter(d=>d.type==='civ'&&!d.story&&!d.fac&&!d.vendor&&!this.agents.some(a=>a.d===d)).sort((p,q)=>(p.site===b.site?0:1)-(q.site===b.site?0:1)||hash(p.id,i,8120)-hash(q.id,i,8120))[0];if(!d)return;
   b.hn=World.sites[b.site].n+' Estate Agents';b.agency=1;b.lock=0;d.agent=i+1;this.agents.push({b,d})})},
 agentNode(d){const p=PAGENTS[(d.agent-1)%3],back=['Back',()=>this.agentNode(d)];
  return N(p.hi,['Show me what is for sale',()=>this.agentTypes(d)],['Tell me about the districts',()=>{const L=[0,1,2,3].map(k=>{const s=World.sites.map((x,i)=>i).filter(i=>this.dk(i)===k).slice(0,3).map(i=>World.sites[i].n);return PDIST[k].n+': '+s.join(', ')+' (prices ×'+PDIST[k].m+')'});return N(L.join('\n')+'\n'+p.tip,back)}],
   ['How are prices doing?',()=>{const up=World.sites.map((s,i)=>i).sort((a,b)=>this.idx(b)-this.idx(a));if(this.idx(up[0])===this.idx(up[63]))return N('“Steady everywhere this week. Check back another time; everything creeps up with inflation regardless.”',back);return N('“'+World.sites[up[0]].n+' is the hottest at '+Math.round((this.idx(up[0])-1)*100)+'% on usual. '+World.sites[up[63]].n+' is soft at '+Math.round((this.idx(up[63])-1)*100)+'%. And everything creeps up with inflation.”',back)}],
   ['Just chat',()=>{const a=d.agent;d.agent=0;const n=topNode(d);d.agent=a;return n}],['Goodbye',()=>null])},
 agentTypes(d){const F=this.forSale(),c=[];for(const k in PCLS){const L=F.filter(b=>this.cls(b)===k).sort((a,b)=>this.value(a)-this.value(b));if(L.length)c.push([PCLS[k].n+' – from $'+this.value(L[0]).toLocaleString()+' ('+L.length+')',()=>this.agentList(d,L,0)])}
  c.push(['Back',()=>this.agentNode(d)]);return N(c.length>1?'“Here is what we have. What catches your eye?”':'“Nothing on the books this week, I am afraid.”',...c)},
 agentList(d,L,from){const c=L.slice(from,from+5).map(b=>['$'+this.value(b).toLocaleString()+' · '+World.sites[b.site].n+' · '+(Math.hypot(b.dx-Pl.x,b.dy-Pl.y)/TS|0)+' tiles',()=>this.agentOne(d,b,L,from)]);
  if(from+5<L.length)c.push(['More',()=>this.agentList(d,L,from+5)]);c.push(['Back',()=>this.agentTypes(d)]);return N('“'+this.C(L[0]).n+'s, cheapest first.”',...c)},
 agentOne(d,b,L,from){return N(this.card(b),['Mark it on my map (arrange a viewing)',()=>{this.mark(b);return N('“Marked. Walk right up and have a look inside.”',['Back',()=>this.agentOne(d,b,L,from)])}],['Buy it now ($'+this.value(b).toLocaleString()+')',()=>this.confirmNode(b,()=>this.agentOne(d,b,L,from))],['Back',()=>this.agentList(d,L,from)])},
 card(b){return this.name(b)+'\n'+this.C(b).n+' in '+this.district(b)+'\nPrice: $'+this.value(b).toLocaleString()+' · '+this.roomCount(b)+' rooms: '+this.rooms(b)+'\nIncludes: '+this.facilities(b)+'\n'+this.desc(b)},
 confirmNode(b,back){const u=Math.round(Housing.util(b));return N('Buy '+this.name(b)+' for $'+this.value(b).toLocaleString()+'?\nUtilities will be about $'+u+' a month. You own '+this.owned().length+' of '+this.limit()+' allowed.',
   ['Yes, buy it',()=>{const why=this.buy(b);return why?N(why,['Back',back]):N('🎉 Congratulations! '+this.name(b)+' is yours.\nManage it from the pause menu → Property.',['OK',()=>null])}],['Not yet',back])},
 /* the dialogue at a property's door or sign */
 door(b){const r=this.rec(b),bye=['Not now',()=>null],again=()=>this.door(b),view=['Look around inside',()=>{Dlg.close(true);show('play');Int.enter(b);toast(r?'Home sweet home.':'Viewing: have a look around.');return 0}];
  if(r){const t=this.name(b)+' · '+this.C(b).n+'\n'+(r.type==='own'?'You own this. Market value $'+this.currentValue(r).toLocaleString()+'.':'You rent this: $'+Housing.charge(r)+' a month.')+(r===Housing.S.home?'\nThis is your primary residence.':'');
   const c=[['Manage property',()=>{Dlg.close(true);this.open(this.bi(b));return 0}]];
   if(r!==Housing.S.home)c.push(['Make this my primary residence',()=>{this.setPrimary(r);return again()}]);
   if(r.type==='rent'){c.push(['Buy it ($'+this.value(b).toLocaleString()+')',()=>this.confirmNode(b,again)]);c.push(['Move out',()=>{Housing.endRent(r);return N('You hand back the keys.',['OK',()=>null])}])}
   c.push(bye);return N(t,...c)}
  if(this.off(b))return N(this.card(b)+'\n\nUNDER OFFER: not available this week.',bye);
  const c=[];if(!b.ab)c.push(view);c.push(['Buy ($'+this.value(b).toLocaleString()+')',()=>this.confirmNode(b,again)]);
  const renting=Object.values(this.S().own).some(x=>x.type==='rent'),c0=this.cls(b);
  if(!b.ab&&!renting&&['studio','apt','house','family'].includes(c0))c.push(['Rent ($'+Housing.rent(b)+'/month)',()=>Housing.rentNode(b,again)]);
  c.push(bye);return N(this.card(b)+'\n\nYou own '+this.owned().length+' of '+this.limit()+' properties allowed.',...c)},
 /* ---------- older saves, and after any load ---------- */
 afterLoad(){const S=this.S(),h=Housing.S&&Housing.S.home;
  for(const i of S.added){const b=World.blds[i];if(b&&b.list&&!this.exclusive(b)){const x=b.dx+(b.n==='Apartments'?-22:20),y=b.dy+8;if(Disc.free(x,y,10,8))World.addProp('hsign',x,y,0)}}
  if(h){const k=this.bi(h.b);let r=S.own[k];
   if(!r){/* a home from before this update keeps its old prices */
    r=this.newRec(h.b,h.type,h);r.legacy=1;r.classic=1;/* its rooms stay as they were until you choose to change them */r.paid=h.paid||(h.type==='own'?Housing.val(h.b):0);/* so it is worth today what it was worth yesterday */r.mk0=r.type==='own'?this.market(h.b)*r.paid/(Housing.val(h.b)||r.paid||1):this.market(h.b);r.stash=(Housing.S.stash||[]).slice();Housing.S.stash=[]}
   Housing.S.home=r}},
 open(sel){this.view='mine';this.sel=sel==null?null:sel;this.detail='info';show('prop')}
};

/* ---------- hooks into Housing ---------- */
{const o=Object.assign({},Housing);
 Housing.signs=function(){for(const b of World.blds){if(b.list&&Prop.isHome(b)&&Prop.exclusive(b)&&!b.hsn){const l=b.list;b.list=0;b.xl=l}}o.signs.call(this);for(const b of World.blds)if(b.xl){b.list=b.xl;delete b.xl}};
 /* homes from before this update keep the old price table */
 const legacy=b=>{const r=Prop.rec(b);return r&&r.legacy};
 Housing.val=function(b){return legacy(b)?o.val.call(this,b):Prop.value(b)};
 Housing.rent=function(b){return legacy(b)?o.rent.call(this,b):Math.round(Prop.C(b).p*PDIST[Prop.dk(b.site)].m*.055*Eco.ci()/5)*5};
 Housing.util=function(b){return legacy(b)?o.util.call(this,b):Math.min(900,Math.round(Prop.C(b).p*PDIST[Prop.dk(b.site)].m*.006*Eco.ci()))};
 Housing.sell=function(b){const r=Prop.rec(b);return r?Prop.saleValue(r):Math.round(Prop.value(b)*.9/10)*10};
 Housing.mine=function(b){const r=Prop.rec(b);return!!(r&&!r.cut)};
 Housing.can=function(b){return this.on&&!!b&&!!(b.list||Prop.rec(b))};
 Housing.menu=function(b){return Prop.door(b)};
 Housing.buyIt=function(b,back){const why=Prop.buy(b);return why?N(why,back):N('Congratulations, '+Prop.name(b)+' is yours.',['OK',()=>null])};
 Housing.rentIt=function(b,back){const r=this.rent(b);if(!this.pay(2*r,'Housing: deposit and first month'))return N('You need $'+(2*r)+' in cash and bank combined.',back);
  const rec=Prop.newRec(b,'rent',{dep:r});if(!this.S.home)this.S.home=rec;b.lock=0;b.list=0;this.log('Rented '+Prop.name(b)+' for $'+r+'/month');toast('🏠 You rented '+Prop.name(b));return N('Keys are yours. Manage it from the pause menu → Property.',['OK',()=>null])};
 Housing.earnBack=function(r){if(r.type==='rent'&&r.dep>0)Eco.earn(r.dep,'Housing: deposit refund',true)};
 Housing.endRent=function(r){this.earnBack(r);const n=Prop.name(r.b);Prop.release(r);this.log('Moved out of '+n)};
 /* used by the old "Move out / Sell" buttons and by eviction */
 Housing.end=function(good,why){const h=this.S.home;if(!h)return;const n=Prop.name(h.b);
  if(good){if(h.type==='own'){Prop.sell(h);return}this.endRent(h);return}
  h.dep=0;Prop.release(h);this.log((why||'Lost ')+n)};
 Housing.stashOpen=function(){const r=Prop.rec(Pl.in);if(!r||r.cut){toast('You cannot use the stash right now.');return}Prop.open(Prop.bi(Pl.in));Prop.detail='store';Prop.draw()};
 Housing.dayTick=function(){o.dayTick.call(this);if(this.on&&this.S){Prop.week();Prop.bills()}};
 Housing.ui=function(el,row,btn){const h=this.S.home;el('h3',null,'Your property');
  if(h)row('🏠 <b>'+Prop.name(h.b)+'</b> <small>(primary · '+Prop.C(h.b).n+')</small><br><small>'+(h.type==='rent'?'Rent':'Utilities')+' $'+this.charge(h)+' every 30 days · next in '+Math.max(0,h.due-Ev.day)+' day(s)'+(h.late>=0?' · <span style="color:#e66">OVERDUE</span>':'')+'</small>',r=>btn('Mark on map',()=>Prop.mark(h.b),r));
  else el('p','sm','You do not have a home. Look for sale signs, visit an estate agent, or open Property from the pause menu.');
  row('Properties owned: '+Prop.owned().length+' / '+Prop.limit(),r=>btn('Open property screen',()=>Prop.open(),r));
  if(this.wp)row('Waypoint set',r=>btn('Clear',()=>{Housing.wp=null},r));
  if(this.S.log.length){el('h3',null,'History');this.S.log.slice(0,5).forEach(x=>row('<small>Day '+(x.d+1)+': '+x.t+'</small>',''))}};
}
{const og=genWorld;genWorld=function(){PRS.S=Prop.fresh();Prop.sel=null;const r=og.apply(this,arguments);try{Prop.pickAgents()}catch(e){console.warn('property',e)}return r}}
{const oa=Save.apply;Save.apply=function(){const r=oa.apply(this,arguments);try{Prop.afterLoad()}catch(e){console.warn('property load',e)}return r}}
Save.ROOTS.push(['Prop',()=>PRS.S]);

/* ---------- entering: your own door is never locked or closed to you ---------- */
{const ot=tryEnter;tryEnter=function(b){if(Prop.rec(b)){b.lock=0;Int.enter(b);return}return ot.apply(this,arguments)}}
{const oa=AC.b;AC.b=b=>{const a=oa(b);if(Prop.rec(b)){a.n=Prop.name(b)+' (yours)';a.a[0]=E_('Enter',()=>tryEnter(b))}else if(b.list&&Prop.isHome(b))a.n=Prop.C(b).n+(Prop.off(b)?' (under offer)':' for sale');return a}}
/* ---------- interiors ---------- */
{const og=Int.gen;Int.gen=function(b){if(!Prop.applies(b))return og.apply(this,arguments);const c=PCLS[Prop.cls(b)],leg=b.leg,r=Prop.rec(b);
  LSZ.property=[c.w,c.h];LAY.property=L=>Prop.layout(L);LFL.property=(r&&r.floor)||(c.p>40000?'stone':'wood');b.leg='property';
  try{return og.apply(this,arguments)}finally{if(leg===undefined)delete b.leg;else b.leg=leg}}}
/* an estate agency is an office inside */
{const og=Int.gen;Int.gen=function(b){if(!b.agency)return og.apply(this,arguments);const leg=b.leg;LSZ.agency=[13,9];LAY.agency=lOffice;LFL.agency='carpet';b.leg='agency';try{return og.apply(this,arguments)}finally{if(leg===undefined)delete b.leg;else b.leg=leg}}}
/* the built-in stash chest goes by the door, out of the way of the furniture */
{const og=Int.gen;Int.gen=function(b){const r=og.apply(this,arguments);const s=this.o.find(o=>o.k==='stash');if(s&&Prop.applies(b)){const i=this.sol.findIndex(q=>q.o===s);s.x=this.W/2-44;s.y=this.H-24;if(i>=0)Object.assign(this.sol[i],{x:s.x,y:s.y})}return r}}
{const od=Int.draw;Int.draw=function(t){const b=this.b,r=b&&Prop.rec(b),wall=b&&b.wall;if(r&&r.wall)b.wall=r.wall;try{od.apply(this,arguments)}finally{if(b)b.wall=wall}}}
/* extras sit on the floor, under the furniture: drawn as a floor object */
{const og=Int.gen;Int.gen=function(b){const r=og.apply(this,arguments);if(Prop.applies(b)){this.o.unshift({k:'pdecor',x:0,y:-50,w:0,h:0,ns:1,b});this.o.push({k:'pglow',x:0,y:this.H+200,w:0,h:0,b})}return r}}
IO.pdecor=(g,o)=>Prop.decor(g,o.b);IO.pglow=(g,o)=>Prop.glow(g,o.b);
/* ---------- furniture drawing and use ---------- */
{const Q=(g,c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 const own={bath(g,o){Q(g,'#cfd6dc',o.x,o.y,o.w,o.h);Q(g,'#8fd0ee',o.x+3,o.y+3,o.w-6,o.h-6);Q(g,'#fff',o.x+5,o.y+4,6,2)},
  toilet(g,o){Q(g,'#e8ecf0',o.x+1,o.y,o.w-2,4);Q(g,'#fff',o.x,o.y+4,o.w,o.h-4);Q(g,'#8fd0ee',o.x+2,o.y+6,o.w-4,o.h-8)},
  sink(g,o){Q(g,'#e8ecf0',o.x,o.y,o.w,o.h);Q(g,'#8fd0ee',o.x+2,o.y+3,o.w-4,o.h-5);Q(g,'#888',o.x+o.w/2-1,o.y,2,3)},
  piano(g,o){Q(g,'#17171c',o.x,o.y,o.w,o.h);Q(g,'#fff',o.x+2,o.y+o.h-5,o.w-4,3);for(let x=4;x<o.w-4;x+=3)Q(g,'#111',o.x+x,o.y+o.h-5,1,2)},
  fire(g,o,t){Q(g,'#7a5a4a',o.x,o.y,o.w,o.h);Q(g,'#1a1210',o.x+5,o.y+4,o.w-10,o.h-4);for(let i=0;i<4;i++)Q(g,i&1?'#ffb030':'#ff6a20',o.x+7+i*3,o.y+o.h-3-((t*7+i*2)%5),2,3+((t*7+i*2)%5))},
  aqua(g,o,t){Q(g,'#4a3a2a',o.x,o.y+o.h-3,o.w,3);Q(g,'#2a7ab8',o.x,o.y,o.w,o.h-3);Q(g,'#ffa030',o.x+2+((t*5)%(o.w-6)),o.y+3,3,2);Q(g,'#e0e060',o.x+o.w-5-((t*3)%(o.w-7)),o.y+6,3,2)},
  pstatue(g,o){Q(g,'#6a6a72',o.x,o.y+o.h-5,o.w,5);Q(g,'#c8c8d0',o.x+3,o.y+4,o.w-6,o.h-9);Q(g,'#c8c8d0',o.x+4,o.y,o.w-8,5)},
  painting(g,o){Q(g,'#d8b060',o.x,o.y,o.w,o.h);Q(g,'#6ab0e0',o.x+2,o.y+2,o.w-4,o.h-4);Q(g,'#3a8a4a',o.x+2,o.y+o.h-5,o.w-4,3);Q(g,'#ffe060',o.x+o.w-6,o.y+3,2,2)},
  clock(g,o){Q(g,'#3a2a20',o.x,o.y,o.w,o.h);Q(g,'#fff',o.x+1,o.y+1,o.w-2,o.h-2);Q(g,'#111',o.x+o.w/2,o.y+2,1,o.h/2-1);Q(g,'#111',o.x+o.w/2,o.y+o.h/2,3,1)},
  kc(g,o){Q(g,'#8a6a4a',o.x,o.y,o.w,o.h);Q(g,'#d8d8d0',o.x,o.y,o.w,4)},
  bookcase(g,o){Q(g,'#6a4226',o.x,o.y,o.w,o.h);for(let y=3;y<o.h-3;y+=6)for(let x=2;x<o.w-2;x+=3)Q(g,['#c44','#48c','#4a4','#da4'][(x+y)%4],o.x+x,o.y+y,2,4)}};
 IO.pfur=function(g,o,t){const d=FURN[o.f],fn=own[d.kind]||IO[d.kind];if(fn)fn.call(IO,g,o,t);else Q(g,o.c,o.x,o.y,o.w,o.h);
  if(o.st&&!d.ns){Q(g,PSTYLE[o.st].a,o.x+1,o.y+o.h-2,o.w-2,1);if(o.st===3)Q(g,PSTYLE[3].a,o.x+1,o.y,o.w-2,1)}};
 const store=()=>Housing.stashOpen(),use={bed:['Sleep',()=>Int.sleep()],sofa:['Sit',o=>Int.sit(o)],chair:['Sit',o=>Int.sit(o)],fridge:['Open storage',store],drawer:['Open storage',store],cab:['Open storage',store],
  wbench:['Open storage',store],tv:['Watch',o=>{o.on=true;Int.tv(o)}],stove:['Turn on / off',o=>{o.on=!o.on}],desk:['Use computer',()=>Int.pc()],bookcase:['Browse',o=>panel('Bookcase',Disc.story(o.f.length+(Ev.day%12)))],
  mirror:['Look',()=>toast('Looking good.')],bath:['Freshen up',()=>{PD.st=Math.min(PD.smax,PD.st+10);toast('Refreshed. +10 stamina')}],sink:['Drink',()=>{PD.st=Math.min(PD.smax,PD.st+5);toast('Cool water. +5 stamina')}],
  lamp:['Lights on / off',()=>{Int.lit=!Int.lit;Int.b.lit=Int.lit}],piano:['Play',()=>toast('♪ You play something you half remember.')],fire:['Warm up',()=>toast('The fire is lovely and warm.')],aqua:['Watch the fish',()=>toast('Very calming.')]};
 IA.pfur=o=>{const d=FURN[o.f],u=use[d.kind];if(!u)return null;const mine=Prop.rec(Int.b);if(!mine)return{n:d.n,a:[E_('Look',()=>toast('It comes with the property.'))]};return{n:d.n,a:[E_(u[0],()=>u[1](o))]}}}
/* ---------- the police take longer to break into a secured property ---------- */
{const ou=Raid.update;Raid.update=function(dt){const r=this.ph==='break'&&Prop.rec(this.b);return ou.call(this,r&&r.up.security?dt*.35:dt)}}
/* ---------- estate agents: conversation, and at their desk ---------- */
{const ot=topNode;topNode=function(d){return d.agent?Prop.agentNode(d):ot.apply(this,arguments)}}
{const og=Int.gen;Int.gen=function(b){const r=og.apply(this,arguments);const a=Prop.agents.find(a=>a.b===b);if(a){const d=a.d,x=this.W/2+30,y=this.H-30;this.o=this.o.filter(o=>!(o.k==='ipn'&&o.d===d));
   this.o.push({k:'ipn',x:x-6,y:y-14,w:12,h:14,ns:1,d,px:Object.assign({},d,{x,y,face:'d',mode:'norm',vx:0,vy:0,near:true,em:null})})}return r}}
/* townsfolk mention the market now and then */
{const og=greeting;greeting=function(d){let s=og.apply(this,arguments);try{if(!d.agent&&d.lik>-10&&(d.id+Ev.day)%7===0){const i=d.site,v=Prop.idx(i);s+=v>1.03?' House prices round here keep going up, have you seen?':v<.97?' Nobody can shift a house round here just now.':Prop.dk(i)>=2?' Smart area, this. Costs you, mind.':' Rents round here are not too bad.'}}catch(e){}return s}}
/* ---------- furniture at the hardware store ---------- */
{const od=drawShop;drawShop=function(){const b=shopO;if(!b||b.biz!=='hardware'){if(shopTab===3)shopTab=0;return od.apply(this,arguments)}
  const tab=shopTab;if(tab===3)shopTab=0;od.apply(this,arguments);shopTab=tab;const l=$('shopl'),row=l.firstElementChild&&l.firstElementChild.querySelector('button')?l.firstElementChild:l.insertBefore(document.createElement('div'),l.firstChild);row.className='row';
  const mk=(t,f,p,dis)=>{const x=document.createElement('button');x.className='bsm';x.textContent=t;x.onclick=f;x.disabled=!!dis;p.appendChild(x);return x};
  if(tab===3){for(const x of row.children)x.textContent=x.textContent.replace('● ','');while(row.nextSibling)row.nextSibling.remove()}
  mk((tab===3?'● ':'')+'Furniture',()=>{shopTab=3;drawShop()},row);l.style.maxHeight=tab===3?'56vh':'';l.style.overflowY=tab===3?'auto':'';if(tab!==3)return;
  const st=Prop.shopStyle|0,sr=document.createElement('div');sr.className='row';l.appendChild(sr);PSTYLE.forEach((s,i)=>mk((i===st?'● ':'')+s.n,()=>{Prop.shopStyle=i;drawShop()},sr));
  for(const id in FURN){const r=document.createElement('div');r.className='row';r.innerHTML='<span><b>'+FURN[id].n+'</b></span>';const p=Prop.furnPrice(id,st);mk('Buy $'+p,()=>{Prop.buyFurn(id,st);drawShop()},r,PD.money<p);l.appendChild(r)}}}
/* ---------- the Property screen ---------- */
Prop.draw=function(){const B=$('propb'),keep=B.scrollTop,S=this.S(),el=(tag,cls,html,p=B)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;p.appendChild(e);return e},
  btn=(p,t,f,o={})=>{const b=el('button',o.on?'on':'',null,p);b.textContent=t;b.disabled=!!o.dis;b.onclick=()=>{f();if(state==='prop')this.draw()};return b},bar=()=>el('div','prbar'),
  row=(html,cls)=>{const r=el('div','colrow'+(cls?' '+cls:''),html);return r},money=n=>'$'+Math.round(n).toLocaleString();
 B.innerHTML='';const tabs=bar();for(const[v,t]of[['mine','🏠 My properties'],['sale','🏷 For sale'],['things','📦 Depot & furniture']])btn(tabs,t,()=>{this.view=v;this.sel=null;B.scrollTop=0},{on:this.view===v});
 const r=this.view==='mine'&&this.sel!=null?S.own[this.sel]:null;
 if(this.view==='mine'&&!r){const L=Object.values(S.own),own=this.owned();
  el('p','sm','Owned: <b>'+own.length+' / '+this.limit()+'</b> · Combined value <b>'+money(own.reduce((a,x)=>a+this.currentValue(x),0))+'</b> · Monthly costs <b>'+money(L.reduce((a,x)=>a+Housing.charge(x),0))+'</b><br><small>More slots: '+this.limitSteps().map(s=>(s[1]?'✔ ':'○ ')+s[0]).join(' · ')+'</small>');
  if(!L.length)el('p','sm','You have no property yet. Look in “For sale”, find a sale sign, or talk to an estate agent.');
  for(const x of L){const c=row('<b>'+(x===Housing.S.home?'⭐ ':'')+this.name(x.b)+'</b><span>'+(x.type==='own'?'OWNED':'RENTED')+'</span><small>'+this.C(x.b).n+' · '+this.district(x.b)+'<br>'+(x.type==='own'?'Bought for '+money(x.paid)+' · now '+money(this.currentValue(x)):'Not yours to sell')+' · '+(x.type==='rent'?'rent ':'utilities ')+money(Housing.charge(x))+'/month · '+this.upList(x.b).filter(([k])=>!x.up[k]).length+' upgrades available'+(x.cut?' · <b style="color:#e66">SERVICES CUT OFF</b>':x.late>=0?' · <b style="color:#e66">OVERDUE</b>':'')+'</small>','done');
   btn(el('div','prbar',null,c),'View',()=>{this.sel=this.bi(x.b);this.detail='info';B.scrollTop=0})}}
 else if(this.view==='mine'){const b=r.b,own=r.type==='own',inside=Pl.in===b;
  row('<b>'+this.name(b)+'</b><span>'+(own?'OWNED':'RENTED')+(r===Housing.S.home?' · PRIMARY':'')+'</span><small>'+this.C(b).n+' · '+this.district(b)+'</small>','done');
  const nav=bar();btn(nav,'← All',()=>{this.sel=null});for(const[v,t]of[['info','Overview'],['up','Upgrades'],['deco','Decorate'],['store','Storage']])btn(nav,t,()=>{this.detail=v;this.pick='';this.sel_f=-1;B.scrollTop=0},{on:this.detail===v});
  if(this.detail==='info'){const g=el('div','achstats');for(const[k,v]of[['Rooms',this.roomCount(b)+': '+this.rooms(b)],['Facilities',this.facilities(b)]].concat(own?[['Purchase price',money(r.paid)],['Current value',money(this.currentValue(r))],['If sold today',money(this.saleValue(r))]]:[['Deposit held',money(r.dep)]]).concat([[own?'Utilities':'Rent',money(Housing.charge(r))+' every 30 days, next in '+Math.max(0,r.due-Ev.day)+' day(s)'],['Upgrades fitted',Object.keys(r.up).map(k=>PUP[k].n).join(', ')||'None'],['Front door',r.locked?'Locked':'Unlocked']]))el('div','','<span>'+k+'</span><b>'+v+'</b>',g);
   const a=bar();btn(a,'Make primary',()=>this.setPrimary(r),{dis:r===Housing.S.home});btn(a,'Waypoint',()=>this.mark(b));btn(a,'Cab there ($'+this.fare(b)+')',()=>this.travel(r),{dis:inside});btn(a,r.locked?'Unlock door':'Lock door',()=>{r.locked=r.locked?0:1;b.lock=r.locked});
   if(own)btn(a,'Sell…',()=>this.sellConfirm(r));else{btn(a,'Buy it ('+money(this.value(b))+')',()=>UIP.confirm('Buy '+this.name(b)+'?','Price '+money(this.value(b))+'. Your deposit is returned.',()=>{const w=this.buy(b);if(w)toast(w);this.draw()},'Buy'));btn(a,'Move out',()=>UIP.confirm('Move out?','You get your deposit back. Stored items go to the depot.',()=>{Housing.endRent(r);this.sel=null;this.draw()},'Move out'))}
   el('p','sm',this.desc(b))}
  else if(r.classic&&this.detail!=='store'){el('p','sm','This is your home from before the property update, and its rooms are just as you left them. Modernise it (free) to get the new floor plan, which you can furnish, paint and upgrade. Your stored things stay.');const a=bar();btn(a,'Modernise this home (free)',()=>{r.classic=0;this.refresh(b);toast('Modernised. Furnish it however you like.')},{dis:!own&&this.detail==='up'})}
  else if(this.detail==='up'){if(!own)el('p','sm','You can only upgrade property you own.');
   for(const[k,u]of this.upList(b)){const c=row('<b>'+(r.up[k]?'✔ ':'')+u.n+'</b><span>'+(r.up[k]?'Fitted':money(this.upCost(b,k)))+'</span><small>'+u.d+'</small>',r.up[k]?'done':'');
    if(!r.up[k])btn(el('div','prbar',null,c),u.need&&!r.up[u.need]?'Needs '+PUP[u.need].n:'Fit',()=>this.upgrade(r,k),{dis:!own||(u.need&&!r.up[u.need])||PD.money+PD.bank<this.upCost(b,k)})}}
  else if(this.detail==='deco')this.drawDeco(r,el,btn,bar,money);
  else this.drawStore(r,el,btn,row)}
 else if(this.view==='sale'){const F=this.forSale(),f=el('div','prbar'),s=el('select','',null,f);for(const[v,t]of[['','All types']].concat(Object.entries(PCLS).map(([k,c])=>[k,c.n]))){const o=el('option','',t,s);o.value=v}s.value=this.filter;s.onchange=()=>{this.filter=s.value;this.draw()};
  const L=F.filter(b=>!this.filter||this.cls(b)===this.filter).sort((a,b)=>this.value(a)-this.value(b));
  el('p','sm',L.length+' for sale'+(L.length>25?' (showing 25, cheapest first; filter by type for more)':'')+'. Visit a property to look inside and buy it.');
  for(const b of L.slice(0,25)){const c=row('<b>'+this.name(b)+'</b><span>'+money(this.value(b))+'</span><small>'+this.C(b).n+' · '+this.district(b)+' · '+(Math.hypot(b.dx-Pl.x,b.dy-Pl.y)/TS|0)+' tiles<br>'+this.roomCount(b)+' rooms · '+this.facilities(b)+(this.exclusive(b)?' · agent listing (no sign)':'')+'</small>');
   btn(el('div','prbar',null,c),'Waypoint',()=>this.mark(b))}
  if(this.agents.length){el('h3',null,'Estate agents');for(const a of this.agents){const c=row('<b>'+bName(a.b)+'</b><span>'+(Math.hypot(a.b.dx-Pl.x,a.b.dy-Pl.y)/TS|0)+' tiles</span><small>'+a.d.name+' can sell you any listing on the spot.</small>');btn(el('div','prbar',null,c),'Waypoint',()=>this.mark(a.b))}}}
 else{const near=Pl.in&&(this.rec(Pl.in)||this.agents.some(a=>a.b===Pl.in));
  el('h3',null,'Storage depot');el('p','sm','Things from properties you no longer have. Collect them at any of your homes or an estate agent’s.');
  if(!S.depot.length)el('p','sm','Empty.');S.depot.forEach((s,i)=>{const c=row('<b>'+ITEMS[s.id].i+' '+ITEMS[s.id].n+' × '+s.n+'</b>');btn(el('div','prbar',null,c),near?'Take':'Visit a home or agent',()=>this.take(S.depot,i),{dis:!near})});
  el('h3',null,'Spare furniture');if(!S.spare.length)el('p','sm','None. Hardware Stores sell furniture (Furniture tab).');
  const n={};for(const f of S.spare){const k=PSTYLE[f.st].n+' '+FURN[f.id].n.toLowerCase();n[k]=(n[k]||0)+1}for(const k in n)row('<b>'+k+' × '+n[k]+'</b>')}
 B.scrollTop=keep};
Prop.drawStore=function(r,el,btn,row){const here=Pl.in===r.b;
 el('p','sm','<b>'+r.stash.length+' / '+this.cap(r)+'</b> storage slots used.'+(here?'':' Go inside to move things.')+'<br>Clothes you own are in the wardrobe at any home. Collectables are kept in your collection (key O).');
 el('h3',null,'Stored here');if(!r.stash.length)el('p','sm','Nothing yet.');
 r.stash.forEach((s,i)=>{const c=row('<b>'+ITEMS[s.id].i+' '+ITEMS[s.id].n+' × '+s.n+'</b>');btn(el('div','prbar',null,c),'Take',()=>this.take(r.stash,i),{dis:!here||r.cut})});
 el('h3',null,'Your backpack');const ids=[...new Set(PD.inv.filter(Boolean).map(s=>s.id))];if(!ids.length)el('p','sm','Empty.');
 for(const id of ids){const c=row('<b>'+ITEMS[id].i+' '+ITEMS[id].n+' × '+PD.inv.reduce((a,s)=>a+(s&&s.id===id?s.n:0),0)+'</b>');btn(el('div','prbar',null,c),'Store',()=>this.put(r,id),{dis:!here||r.cut})}
 if(PCLS[this.cls(r.b)].gar){const P=this.parked(r);el('h3',null,'Garage ('+P.length+' / '+this.garCap(r)+')');
  for(const c of P){const x=row('<b>🚗 '+c.name+'</b><span>Stored</span>');btn(el('div','prbar',null,x),'Bring outside',()=>Own.retrieve(c,r.b),{dis:!here})}
  for(const c of this.nearby(r)){const x=row('<b>🚗 '+c.name+'</b><span>Parked nearby</span>');btn(el('div','prbar',null,x),'Put in garage',()=>this.store(r,c),{dis:P.length>=this.garCap(r)})}
  if(!P.length&&!this.nearby(r).length)el('p','sm','Park a vehicle of yours outside to put it away.')}};
/* paint, floor, lights and the furniture planner */
Prop.drawDeco=function(r,el,btn,bar,money){const B=$('propb'),S=this.S(),g=this.geo(this.cls(r.b)),F=r.furn;
 const pick=(label,k,opts)=>{const w=el('label','prsel',label+' ('+money(this.paintCost(r,k))+') '),s=el('select','',null,w);for(const[v,n]of opts){const o=el('option','',n,s);o.value=v}s.value=r[k];s.onchange=()=>{this.paintSet(r,k,s.value);this.refresh(r.b);this.draw()}};
 pick('Walls','wall',PWALL);pick('Floor','floor',PFLOOR);pick('Lighting','light',PLIGHT);
 el('h3',null,'Furniture plan');el('p','sm',this.pick?'Click the plan to place the '+FURN[this.pick.split('|')[0]].n.toLowerCase()+'.':this.sel_f>=0?'Click an empty spot to move it, or use the buttons.':'Click a piece to select it, or choose a spare piece below.');
 const cv2=el('canvas','prplan'),z=Math.round(Math.min(2.5,600/g.W)*4)/4;cv2.width=g.W*z;cv2.height=g.H*z;const c=cv2.getContext('2d');c.imageSmoothingEnabled=false;c.scale(z,z);
 const Q=(col,x,y,w,h)=>{c.fillStyle=col;c.fillRect(x,y,w,h)},fl=FLR[r.floor||(PCLS[this.cls(r.b)].p>40000?'stone':'wood')];
 for(let y=32;y<g.H;y+=16)for(let x=0;x<g.W;x+=16)Q(((x+y)>>4)&1?fl[0]:fl[1],x,y,16,16);Q(r.wall||r.b.wall,0,0,g.W,32);Q('#5a4a3e',0,0,8,g.H);Q('#5a4a3e',g.W-8,0,8,g.H);Q('#5a4a3e',0,g.H-8,g.W/2-8,8);Q('#5a4a3e',g.W/2+8,g.H-8,g.W/2-8,8);
 this.decor(c,r.b);for(const w of g.walls)Q('#6a5a4a',w.x,w.y,w.w,w.h);
 c.font='7px sans-serif';c.textAlign='center';for(const m of g.rooms){c.fillStyle='rgba(0,0,0,.45)';c.fillText(PRN[m.t],m.x+m.w/2,m.y+m.h-3)}
 F.map((f,i)=>[f,i]).sort((a,b)=>(FURN[b[0].id].ns|0)-(FURN[a[0].id].ns|0)).forEach(([f,i])=>{const o=this.obj(f);IO.pfur(c,o,0);if(i===this.sel_f){c.strokeStyle='#ffd23f';c.lineWidth=2;c.strokeRect(o.x-1,o.y-1,o.w+2,o.h+2)}});
 cv2.onclick=e=>{const R=cv2.getBoundingClientRect(),mx=(e.clientX-R.left)/R.width*g.W,my=(e.clientY-R.top)/R.height*g.H,at=(id)=>[Math.round((mx-FURN[id].w/2)/2)*2,FURN[id].wall?Math.max(6,Math.min(30-FURN[id].h,Math.round(my-FURN[id].h/2))):Math.round((my-FURN[id].h/2)/2)*2];
  if(this.pick){const[id,st]=this.pick.split('|'),[x,y]=at(id),why=this.blocked(g,F,id,x,y);if(why){toast(why);return}const k=S.spare.findIndex(s=>s.id===id&&s.st===+st);if(k<0){this.pick=''}else{S.spare.splice(k,1);F.push({id,x,y,st:+st});this.pick='';this.sel_f=F.length-1;this.refresh(r.b)}}
  else{let hit=-1;F.forEach((f,i)=>{const d=FURN[f.id];if(mx>=f.x&&mx<=f.x+d.w&&my>=f.y&&my<=f.y+d.h&&(hit<0||!d.ns))hit=i});
   if(hit>=0)this.sel_f=hit;else if(this.sel_f>=0){const f=F[this.sel_f],[x,y]=at(f.id),why=this.blocked(g,F,f.id,x,y,this.sel_f);if(why){toast(why);return}f.x=x;f.y=y;this.refresh(r.b)}}
  this.draw()};
 const f=F[this.sel_f];
 if(f){const a=bar();el('span','prnm',PSTYLE[f.st].n+' '+FURN[f.id].n.toLowerCase(),a);
  btn(a,'Remove',()=>{F.splice(this.sel_f,1);S.spare.push({id:f.id,st:f.st});this.sel_f=-1;this.refresh(r.b)});
  const same=S.spare.findIndex(s=>s.id===f.id&&s.st!==f.st);
  btn(a,same>=0?'Replace with '+PSTYLE[S.spare[same].st].n:'Replace (no spare)',()=>{const s=S.spare[same];S.spare[same]={id:f.id,st:f.st};f.st=s.st;delete f.base;this.refresh(r.b)},{dis:same<0});
  btn(a,'Done',()=>{this.sel_f=-1})}
 el('h3',null,'Spare furniture');if(!S.spare.length)el('p','sm','None. Buy more at a Hardware Store (Furniture tab). Removed pieces come here.');
 const a=bar(),n={};for(const s of S.spare){const k=s.id+'|'+s.st;n[k]=(n[k]||0)+1}for(const k in n){const[id,st]=k.split('|');btn(a,PSTYLE[st].n+' '+FURN[id].n.toLowerCase()+' ×'+n[k],()=>{this.pick=this.pick===k?'':k;this.sel_f=-1},{on:this.pick===k})}};
{const os=UIP.onShow;UIP.onShow=function(n){if(n==='prop')Prop.draw();return os.apply(this,arguments)}}
$('bPropC').onclick=()=>show('pause');
{const op=UIP.pause;UIP.pause=function(){op.apply(this,arguments);const m=$('pmenu'),b=document.createElement('button');b.innerHTML='<span>🏠</span>Property';b.onclick=()=>{Prop.sel=null;show('prop')};m.insertBefore(b,[...m.children].find(c=>c.textContent.includes('Settings'))||null)}}
/* ---------- map ---------- */
UIP.LEG.push(['sale','Property for sale & agents','#ff7ad8']);
{const om=UIP.mapOpen;UIP.mapOpen=function(){om.apply(this,arguments);const st=UIP.M.st,add=(k,b,n)=>st.push({k,x:b.x+b.w/2,y:b.y+b.h/2,n});try{for(const r of Object.values(Prop.S().own))add('own',r.b,Prop.name(r.b)+' · '+Prop.C(r.b).n+(r===Housing.S.home?' · your home':''));for(const a of Prop.agents)add('sale',a.b,bName(a.b));/* only the closest listings, so the map stays readable */const far=b=>Math.hypot(b.dx-Pl.x,b.dy-Pl.y);for(const b of Prop.forSale().sort((a,b)=>far(a)-far(b)).slice(0,15))add('sale',b,Prop.C(b).n+' for sale · $'+Prop.value(b).toLocaleString())}catch(e){console.warn('property map',e)}}}

/* ===== NEIGHBOURHOOD LIFE: residents out by their front doors, and agents showing places. Only near you, only now and then. ===== */
Prop.life={t:0,held:[],tour:null,wait:40,
 reset(){this.t=0;this.held=[];this.tour=null;this.wait=40},
 free(d){return d&&!d.on&&d.r<Cfg.npc&&!d.story&&!d.fac&&!d.vendor&&!d.elec&&d.mode!=='down'&&d.hp>0},
 hold(d,x,y,secs,b){if(!NPC.on(d,x,y))return null;d.wt=secs;d.pace=0;const h={d,b,x:d.x,y:d.y,until:NPC.clock+secs};this.held.push(h);return h},
 /* time to go: walk to the door and in */
 release(h){const d=h.d;if(d.on&&d.mode==='norm'){d.wt=0;if(h.b)NPC.go(d,h.b,true)}},
 doorstep(){if(this.held.length>=5||Env.t<7||Env.t>=22||Weather.bad())return;
  const hr=Env.t|0,near=World.blds.filter(b=>b.res&&b.res.length&&!b.ab&&!b.agency&&b.dx!=null&&Math.abs(b.dx-Pl.x)<300&&Math.abs(b.dy-Pl.y)<230&&!this.held.some(h=>h.b===b));
  /* about one house in five has someone out, and which ones changes by the hour */
  const b=near.find(b=>hash(b.x+Ev.day,b.y+hr,8130)<.2&&b.res.some(d=>this.free(d)));if(!b)return;const L=b.res.filter(d=>this.free(d));
  const two=L.length>1&&hash(b.x,hr,8131)<.5,secs=20+hash(b.y,hr,8132)*30,h=this.hold(L[0],b.dx-12,b.dy+10,secs,b);if(!h)return;
  if(two){const q=this.hold(L[1],b.dx+12,b.dy+10,secs,b);if(q){h.d.face='r';q.d.face='l';h.d.em=q.d.em='💬';h.d.emt=q.d.emt=3;NPC.chats++}}},
 showing(){if(this.tour||Env.t<9||Env.t>=18||Weather.bad()||!Prop.agents.length)return;
  const b=Prop.forSale().find(b=>!b.ab&&Math.abs(b.dx-Pl.x)<320&&Math.abs(b.dy-Pl.y)<240&&Math.hypot(b.dx-Pl.x,b.dy-Pl.y)>60);if(!b)return;
  const a=Prop.agents[hash(Ev.day,Env.t|0,8133)*Prop.agents.length|0];if(!this.free(a.d))return;
  const c=NPC.all.find(d=>d.type==='civ'&&d.site===b.site&&!d.agent&&this.free(d));if(!c)return;
  const ag=this.hold(a.d,b.dx-11,b.dy+10,45,null);if(!ag)return;const cl=this.hold(c,b.dx+11,b.dy+10,45,null);
  a.d.face='r';a.d.em='🏠';a.d.emt=5;if(cl){c.face='l';c.em='💬';c.emt=5}this.tour={a:a.d,c,b,until:NPC.clock+45,say:0};
  toast('🏠 '+a.d.name+' is showing someone round a '+Prop.C(b).n.toLowerCase()+' for sale.')},
 update(dt){/* a neighbour on their own step does not get up to stare at a passer-by; trouble still moves them */
  const calm=PD.heat<=0&&!NPC.armed();
  for(const h of this.held){const d=h.d;if(!d.on||NPC.clock>=h.until)continue;
   if(calm&&(d.mode==='norm'||d.mode==='inv'||d.mode==='watch')){d.mode='norm';d.aw=0;d.goal=null;d.path=null;d.x=h.x;d.y=h.y;d.vx=d.vy=0;d.wt=Math.max(d.wt,4)}}
  this.t+=dt;if(this.t<3)return;this.t=0;
  const cl=NPC.clock;this.held=this.held.filter(h=>{if(!h.d.on||h.d.mode!=='norm')return false;if(cl>=h.until||Math.hypot(h.d.x-Pl.x,h.d.y-Pl.y)>520){this.release(h);return false}return true});
  const t=this.tour;if(t){if(cl>=t.until||!t.a.on)this.tour=null;else if(++t.say%3===0){t.a.em=['🛏','🍳','💲','🔑'][t.say/3%4|0];t.a.emt=2.5;t.c.em='👀';t.c.emt=2}}
  if(Pl.in)return;this.doorstep();this.wait-=3;if(this.wait<=0){this.wait=90;this.showing()}}};
{const og=genWorld;genWorld=function(){Prop.life.reset();return og.apply(this,arguments)}}
{const ou=Legal.update;Legal.update=function(dt){try{Prop.life.update(dt)}catch(e){console.warn('property life',e)}return ou.apply(this,arguments)}}
/* an agent who is out showing a place talks about that place */
{const oa=Prop.agentNode;Prop.agentNode=function(d){const t=this.life.tour;if(t&&t.a===d&&d.on)return N('“You have caught me mid-viewing. This one is lovely. Interested yourself?”',['Tell me about it',()=>N(this.card(t.b),['Buy it ($'+this.value(t.b).toLocaleString()+')',()=>this.confirmNode(t.b,()=>this.agentNode(d))],['Back',()=>this.agentNode(d)])],['I will leave you to it',()=>null]);return oa.call(this,d)}}
{const og=Int.gen;Int.gen=function(b){const r=og.apply(this,arguments);const t=Prop.life.tour;if(t&&b.agency&&t.a.on)this.o=this.o.filter(o=>!(o.k==='ipn'&&o.d===t.a));return r}}
/* ---------- the agencies look like businesses from the street ---------- */
{const op=Prop.pickAgents;Prop.pickAgents=function(){op.call(this);for(const a of this.agents){const b=a.b;b.awn=1;b.chim=0;b.roof='#2f7a8a';const x=b.dx-26,y=b.dy+10;World.addProp('esign',x,y,0)}}}
Object.assign(HB,{esign:[2,2]});
DR.esign=(g,o)=>{const x=Math.round(o.x),y=Math.round(o.y);Q(g,'rgba(0,0,0,.25)',x-10,y-1,20,2);Q(g,'#3a3a44',x-9,y-10,2,10);Q(g,'#3a3a44',x+7,y-10,2,10);Q(g,'#2f7a8a',x-14,y-22,28,13);Q(g,'#fff',x-12,y-20,24,9);g.fillStyle='#174a58';g.font='bold 6px sans-serif';g.textAlign='center';g.fillText('ESTATE',x,y-13)};

/* ===== SECURITY: only you get in. A burglar is the one exception, and what they take can be got back. ===== */
Object.assign(Prop,{
 risk(r){const base=r.up.security?(r.locked?0:.01):(r.locked?.01:.06);return base*[1.5,1,.7,.5][this.dk(r.b.site)]},
 burgle(r){const S=this.S(),taken=[];const n=Math.min(2,r.stash.length);
  for(let i=0;i<n;i++){const s=r.stash[(hash(Ev.day,i,8140)*r.stash.length)|0];if(!s)break;const k=Math.ceil(s.n/2);s.n-=k;taken.push({id:s.id,n:k});if(s.n<=0)r.stash.splice(r.stash.indexOf(s),1)}
  if(!taken.length)return false;r.burg=Ev.day;S.stolen.push({name:this.name(r.b),items:taken,day:Ev.day,back:0});
  toast('🚨 Break-in at '+this.name(r.b)+'! '+taken.map(t=>ITEMS[t.id].n+' ×'+t.n).join(', ')+' taken. Report it from Property → Depot.');return true},
 report(i){const t=this.S().stolen[i];if(!t||t.back)return;t.back=Ev.day+2;toast('🚔 Reported. The police expect to have it back in two days.')},
 security(){const S=this.S();if(S.day===Ev.day)return;S.day=Ev.day;
  S.stolen=S.stolen.filter(t=>{if(!t.back||Ev.day<t.back)return true;for(const s of t.items){const q=S.depot.find(d=>d.id===s.id);if(q)q.n+=s.n;else S.depot.push({id:s.id,n:s.n})}toast('🚔 Police recovered your things from '+t.name+'. They are in your depot.');return false});
  for(const r of Object.values(S.own))if(r.stash.length&&Pl.in!==r.b&&Ev.day-(r.burg==null?-99:r.burg)>=7&&hash(Ev.day,this.bi(r.b),8141)<this.risk(r))this.burgle(r)}});
{const od=Housing.dayTick;Housing.dayTick=function(){od.apply(this,arguments);if(this.on&&this.S)Prop.security()}}

/* ===== COMMERCIAL PROPERTY: the game's businesses, listed with the rest of your property ===== */
{const od=Prop.draw;Prop.draw=function(){od.call(this);const B=$('propb'),keep=B.scrollTop,el=(tag,cls,html,p=B)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;p.appendChild(e);return e},
   btn=(p,t,f,dis)=>{const b=el('button','',null,p);b.textContent=t;b.disabled=!!dis;b.onclick=()=>f();return b},money=n=>'$'+Math.round(n).toLocaleString(),
   card=(html,done)=>{const c=el('div','colrow'+(done?' done':''),html);return el('div','prbar',null,c)},dist=b=>(Math.hypot(b.dx-Pl.x,b.dy-Pl.y)/TS|0)+' tiles',mark=b=>{Housing.wp=[b.dx,b.dy];toast('📍 Waypoint set: '+bName(b))};
  if(this.view==='mine'&&!(this.sel!=null&&this.S().own[this.sel])){const L=Biz.owned();el('h3',null,'Commercial property ('+L.length+')');if(!L.length)el('p','sm','You own no businesses. See “For sale”.');
   for(const b of L){const a=card('<b>'+bName(b)+'</b><span>OWNED</span><small>'+this.district(b)+'<br>Value '+money(Eco.value(b))+' · sells for '+money(Biz.sellValue(b))+' · staff '+b.emp.length+' · till '+money(b.till||0)+' · last day’s costs '+money(b.lastExp||0)+'</small>',1);
    btn(a,'Manage',()=>Eco.ui.open('biz',b));btn(a,'Waypoint',()=>mark(b))}}
  else if(this.view==='sale'){const L=World.blds.filter(b=>Biz.can(b)&&b.dx!=null).sort((p,q)=>Math.hypot(p.dx-Pl.x,p.dy-Pl.y)-Math.hypot(q.dx-Pl.x,q.dy-Pl.y));el('h3',null,'Commercial property for sale (nearest 8 of '+L.length+')');el('p','sm','Buy at the building: press R at its door.');
   for(const b of L.slice(0,8)){const a=card('<b>'+bName(b)+'</b><span>'+money(Eco.value(b))+'</span><small>'+this.district(b)+' · '+dist(b)+'</small>');btn(a,'Waypoint',()=>mark(b))}}
  else if(this.view==='things'){const T=this.S().stolen;if(T.length){el('h3',null,'Stolen goods');T.forEach((t,i)=>{const a=card('<b>'+t.name+'</b><span>Day '+(t.day+1)+'</span><small>'+t.items.map(s=>ITEMS[s.id].i+' '+ITEMS[s.id].n+' × '+s.n).join(', ')+'</small>');btn(a,t.back?'Police are on it':'Report to police',()=>{this.report(i);this.draw()},!!t.back)})}}
  B.scrollTop=keep}}
{const om=UIP.mapOpen;UIP.mapOpen=function(){om.apply(this,arguments);try{for(const b of Biz.owned())UIP.M.st.push({k:'own',x:b.x+b.w/2,y:b.y+b.h/2,n:bName(b)+' · your business'})}catch(e){}}}
