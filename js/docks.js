'use strict';
/* ===== FISHING DOCKS: piers, 10 fish species with random sizes, tackle box, fish selling ($10/kg), Fisherman job ($5/h) ===== */
const FISH=[
 {id:'sardine',n:'Sardine',i:'🐟',lo:.1,hi:.3,w:30},{id:'mackerel',n:'Mackerel',i:'🐟',lo:.4,hi:1.2,w:22},{id:'perch',n:'Perch',i:'🐟',lo:.3,hi:1.5,w:20},
 {id:'trout',n:'Trout',i:'🐟',lo:.5,hi:3,w:14},{id:'bass',n:'Sea Bass',i:'🐟',lo:1,hi:6,w:10},{id:'cod',n:'Cod',i:'🐟',lo:1.5,hi:9,w:8},
 {id:'salmon',n:'Salmon',i:'🍣',lo:2,hi:12,w:6},{id:'catfish',n:'Catfish',i:'🐟',lo:2,hi:15,w:4},{id:'tuna',n:'Tuna',i:'🐟',lo:10,hi:40,w:1.6},{id:'swordfish',n:'Swordfish',i:'🗡️',lo:20,hi:60,w:.6}];
const Docks={list:[],PRICE:10,CAP:40,
 /* one random catch: species by rarity, size anywhere between the species' min and max (small ones are more common) */
 roll(lv){let t=0;for(const f of FISH)t+=f.w;let r=NPC.rn()*t,s=FISH[0];for(const f of FISH){r-=f.w;if(r<=0){s=f;break}}
  const k=NPC.rn()**(1.7-Math.min(.6,(lv||0)*.08));return{s:FISH.indexOf(s),kg:Math.round((s.lo+(s.hi-s.lo)*k)*100)/100}},
 sp(f){return FISH[f.s]},
 bucket(){return PD.fish||(PD.fish=[])},
 stat(){return PD.fst||(PD.fst={n:0,kg:0,best:null,sp:{}})},
 kg(L){let t=0;for(const f of L)t+=f.kg;return Math.round(t*100)/100},
 val(L){return Math.round(this.kg(L)*this.PRICE)},
 txt(f){return this.sp(f).i+' '+this.sp(f).n+' ('+f.kg.toFixed(2)+' kg)'},
 /* record a catch in the stats; returns true if it was a trophy-sized one */
 note(f){const S=this.stat(),sp=this.sp(f);S.n++;S.kg=Math.round((S.kg+f.kg)*100)/100;S.sp[sp.id]=(S.sp[sp.id]|0)+1;if(!S.best||f.kg>S.best.kg)S.best={s:f.s,kg:f.kg};PD.stats.found++;return f.kg>=sp.lo+(sp.hi-sp.lo)*.8},
 /* a catch from free fishing goes into the fish bucket */
 land(f){const B=this.bucket();if(B.length>=this.CAP){toast('Your fish bucket is full ('+this.CAP+'). Sell some at a tackle box.');return false}
  B.push(f);const tr=this.note(f);toast((tr?'🏆 Trophy! ':'🎣 ')+this.txt(f));return true},
 /* ---------- tackle box menu ---------- */
 node(){const B=this.bucket(),n=B.length,hasRod=PD.inv.some(s=>s&&s.id==='rod'),S=this.stat();
  const best=S.best?FISH[S.best.s].n+' '+S.best.kg.toFixed(2)+' kg':'none yet';
  const t='Fish bucket: '+n+' / '+this.CAP+' fish · '+this.kg(B).toFixed(2)+' kg · worth $'+this.val(B)+' ($'+this.PRICE+' per kg)\nSpecies caught: '+Object.keys(S.sp).length+' / '+FISH.length+' · Biggest: '+best;
  const ch=[];
  if(n)ch.push(['Sell all fish ($'+this.val(B)+')',()=>{this.sellAll();return this.node()}]);
  if(n)ch.push(['Sell the biggest fish ('+this.txt(this.big(B))+')',()=>{this.sellOne(this.big(B));return this.node()}]);
  if(n)ch.push(['Keep the smallest fish to cook',()=>{this.keep();return this.node()}]);
  if(n)ch.push(['Look in the bucket',()=>this.list()]);
  ch.push([hasRod?'You already own a Fishing Rod':'Buy a Fishing Rod ($'+ITEMS.rod.p+')',()=>{if(!hasRod)this.buyRod();return this.node()}]);
  ch.push(['Close',()=>null]);return N(t,...ch)},
 menu(){Dlg.d=null;Dlg.title='🎣 Tackle Box';Dlg.go(this.node());show('dlg')},
 big(L){return L.reduce((a,b)=>b.kg>a.kg?b:a)},
 list(){const B=this.bucket().slice().sort((a,b)=>b.kg-a.kg),t=B.slice(0,12).map(f=>this.txt(f)).join('\n')+(B.length>12?'\n…and '+(B.length-12)+' more':'');return N(t||'The bucket is empty.',['Back',()=>this.node()])},
 sellAll(){const B=this.bucket(),v=this.val(B),k=this.kg(B);if(!B.length)return;PD.fish=[];Eco.earn(v,'Fish sold: '+k.toFixed(2)+' kg')},
 sellOne(f){const B=this.bucket(),i=B.indexOf(f);if(i<0)return;B.splice(i,1);Eco.earn(Math.round(f.kg*this.PRICE),'Fish sold: '+this.sp(f).n)},
 keep(){const B=this.bucket();if(!B.length)return;const f=B.reduce((a,b)=>b.kg<a.kg?b:a);if(!addItem('rawfish',1)){toast('Inventory full');return}B.splice(B.indexOf(f),1);toast('You kept the '+this.sp(f).n+' as Raw Fish. Cook it over a fire.')},
 buyRod(){if(PD.money<ITEMS.rod.p)return toast('Not enough money');if(!addItem('rod',1))return toast('Inventory full');PD.money-=ITEMS.rod.p;invChanged();toast('🎣 Bought a Fishing Rod (-$'+ITEMS.rod.p+')')},
 /* ---------- fishing from a pier spot ---------- */
 cast(o){if(typeof Jobs!=='undefined'&&Jobs.shift&&Jobs.shift.id==='fisherman')return;
  let i=PD.inv.findIndex(s=>s&&s.id==='rod');if(i<0)return toast('You need a Fishing Rod. Buy one at the tackle box.');
  if(heldId()!=='rod'){if(i>8){const hb=PD.inv.findIndex((s,j)=>j<9&&!s);moveSlot(i,hb>=0?hb:8);i=hb>=0?hb:8}holdSlot(i);invChanged()}
  Pl.face=o.fc||Pl.face;Surv.fishStart()},
 /* ---------- world generation ---------- */
 gen(){this.list=[];World.pier=new Set();const ground=t=>t===T.GRASS||t===T.DIRT||t===T.WALK||t===T.CONC,wat=(x,y)=>World.tileAt(x,y)===T.WATER;
  const D=[[1,0,'r'],[-1,0,'l'],[0,1,'d'],[0,-1,'u']],C=[];
  for(let ty=8;ty<H-8;ty+=2)for(let tx=8;tx<W-8;tx+=2){if(!ground(World.tileAt(tx,ty)))continue;
   for(const[dx,dy,fc]of D){const px=-dy,py=dx;let L=0;while(L<7&&wat(tx+dx*(L+1),ty+dy*(L+1))&&wat(tx+dx*(L+1)+px,ty+dy*(L+1)+py))L++;
    if(L<4)continue;if(!ground(World.tileAt(tx-dx,ty-dy)))continue;
    if(!Disc.free(tx*TS+8,ty*TS+16,14,14)||!Disc.free((tx+px)*TS+8,(ty+py)*TS+16,14,14))continue;C.push({tx,ty,dx,dy,fc,L:Math.min(L,6)});break}}
  const sp=World.spawn,done=[];C.sort((a,b)=>Math.hypot(a.tx*TS-sp.x,a.ty*TS-sp.y)-Math.hypot(b.tx*TS-sp.x,b.ty*TS-sp.y));
  const take=[];for(const c of C){if(take.length>=6)break;if(take.every(q=>Math.hypot(q.tx-c.tx,q.ty-c.ty)>45))take.push(c)}
  for(const c of take)this.build(c);
  try{Render.chunks.clear()}catch(e){}},
 build(c){const{tx,ty,dx,dy,fc,L}=c,px=-dy,py=dx,mg=World.mini.getContext('2d');
  const set=(x,y)=>{World.tiles[y*W+x]=T.BRIDGE;World.pier.add(y*W+x);mg.fillStyle='#8a6a3a';mg.fillRect(x,y,1,1)};
  for(let k=1;k<=L;k++){set(tx+dx*k,ty+dy*k);set(tx+dx*k+px,ty+dy*k+py)}
  const ctr=(x,y)=>[x*TS+8,y*TS+8],E1=ctr(tx+dx*L,ty+dy*L),E2=ctr(tx+dx*L+px,ty+dy*L+py),M=ctr(tx+dx*(L-2),ty+dy*(L-2)),M2=ctr(tx+dx*(L-2)+px,ty+dy*(L-2)+py);
  const d={x:tx,y:ty,dx,dy,fc,L,ex:(E1[0]+E2[0])/2,ey:(E1[1]+E2[1])/2,spots:[{x:E1[0],y:E1[1]+6},{x:E2[0],y:E2[1]+6},{x:M[0],y:M[1]+6},{x:M2[0],y:M2[1]+6}],emp:null};
  /* props on the shore: tackle box + job board, beside the pier mouth */
  const sx=tx*TS+8,sy=ty*TS+14,side=[[-px,-py],[px+px,py+py]];
  let tb=null;for(const[ox,oy]of[[-px*2,-py*2],[px*3,py*3],[-px*2-dx,-py*2-dy],[-dx*2,-dy*2]]){const x=sx+ox*TS,y=sy+oy*TS;if(Disc.free(x,y,14,12)){tb=World.addProp('tbox',x,y,0);break}}
  if(tb){d.tb=tb;for(const[ox,oy]of[[-px*3,-py*3],[px*4,py*4],[-px*3-dx,-py*3-dy]]){const x=sx+ox*TS,y=sy+oy*TS;if(Disc.free(x,y,14,12)){const o=World.addProp('jboard',x,y,0);if(typeof Jobs!=='undefined')Jobs.boards.push(o);break}}}
  /* two fishing spots at the end of the pier */
  d.fp=[E1,E2].map(e=>{const o=World.addProp('fspot',e[0],e[1]+6,0);o.fc=fc;return o});
  this.list.push(d)},
 near(x,y){let b=null,bd=1e9;for(const d of this.list){const q=Math.hypot(d.ex-x,d.ey-y);if(q<bd){bd=q;b=d}}return b},
 sum(){const S=this.stat(),B=this.bucket();return{n:S.n,kg:S.kg,best:S.best?FISH[S.best.s].n+' '+S.best.kg.toFixed(2)+' kg':'—',sp:Object.keys(S.sp).length,bn:B.length,bkg:this.kg(B),bv:this.val(B)}}};
/* per-game state */
{const _r=PD.reset;PD.reset=function(){_r.apply(this,arguments);this.fish=[];this.fst={n:0,kg:0,best:null,sp:{}}}}
/* free fishing (Survival rod) now lands real fish with species + size */
{const s=Surv.fishTick;Surv.fishTick=function(dt){const f=this.fs;if(!f)return;const t0=f.t;
  if(Math.hypot(Pl.x-f.x,Pl.y-f.y)>6||Pl.in||Pl.veh||heldId()!=='rod'){this.fs=null;toast('You reel in your line.');return}
  f.t-=dt;if(f.t>0)return;this.fs=null;this.fatigue(1);const r=NPC.rn();
  if(r<.6)Docks.land(Docks.roll(0));
  else if(r<.72){const j=['plastic','scrap','cbottle'][NPC.rn()*3|0];if(addItem(j,1))toast('You reel in some junk: '+ITEMS[j].n)}
  else toast('Nothing bites this time.')}}
/* ---------- world props ---------- */
INTER.add('tbox');INTER.add('fspot');HB.tbox=[12,5];HB.fspot=[6,3];
DR.tbox=(g,o,t)=>{const x=Math.round(o.x),y=Math.round(o.y);Q(g,'rgba(0,0,0,.25)',x-8,y-2,16,3);Q(g,'#3a6a8a',x-8,y-11,16,10);Q(g,'#4f86ab',x-8,y-11,16,3);Q(g,'#1d3a4d',x-1,y-8,2,3);Q(g,'#e8f4ff',x-5,y-8,3,2);Q(g,'#e8f4ff',x+3,y-7,3,2);Q(g,'#a8743a',x+9,y-16,1,14);Q(g,'#ddd',x+9,y-16,4,1)};
DR.fspot=(g,o,t)=>{const x=Math.round(o.x),y=Math.round(o.y),b=Math.sin(t*2+x)*1;Q(g,'#6a4a2a',x-3,y-6,6,6);Q(g,'#8a6a3a',x-3,y-6,6,2);Q(g,'#bfe6ff',x-1,y-4,2,2);Q(g,'#ffd23f',x-1,y-14+b,2,2);g.fillStyle='#000';g.beginPath();g.moveTo(x-3,y-16+b);g.lineTo(x+3,y-16+b);g.lineTo(x,y-11+b);g.fill();g.fillStyle='#4cc9e8';g.beginPath();g.moveTo(x-2,y-15+b);g.lineTo(x+2,y-15+b);g.lineTo(x,y-12+b);g.fill()};
AC.tbox=o=>({n:'Tackle Box',a:[E_('Open the tackle box',()=>Docks.menu())]});
AC.fspot=o=>({n:'Fishing Spot',a:[E_(PD.inv.some(s=>s&&s.id==='rod')?'Fish here':'Fish here (need a rod)',()=>Docks.cast(o))]});
/* ---------- the Fisherman job: $5/hour + you sell the catch for $10/kg ---------- */
JB.fisherman={n:'Fisherman',ic:'🎣',wpn:'Fish shop or restaurant near a fishing dock',hrs:[5,19],hr:5,flat:1,cash:1,side:1,diff:1,t:['Deckhand','Fisherman','Senior Angler','Master Angler','Dock Captain'],tk:['Go to the fishing dock','Cast your line and reel in fish','Hand your catch to your boss: you are paid $10 per kg'],d:'Spend your shift on the fishing dock. You earn a wage of $5 an hour just for being on shift, and your boss buys every fish you bring in at $10 per kilo. Bigger fish pay more, and you get better at finding them as you level up.'};
Jobs.PS.fisherman=.5;
{const _g=Jobs.gen;Jobs.gen=function(){_g.apply(this,arguments);Docks.gen();
  for(const d of Docks.list){const px=d.ex,py=d.ey,ok=b=>!b.ab&&b.dx!=null&&!b.leg,pr=b=>b.biz==='grocery'||b.biz==='restaurant',
    L=World.blds.filter(ok),near=a=>a.slice().sort((p,q)=>Math.hypot(p.dx-px,p.dy-py)-Math.hypot(q.dx-px,q.dy-py))[0];
   let b=near(L.filter(pr).filter(q=>Math.hypot(q.dx-px,q.dy-py)<TS*70));if(!b)b=near(L.filter(q=>q.biz&&BIZ[q.biz]&&!BIZ[q.biz].nosell));
   if(b){b.jobs=b.jobs||[];if(!b.jobs.includes('fisherman'))b.jobs.push('fisherman');d.emp=b}}}}
JT.fisherman={begin(sh){const d=Docks.near(sh.b.dx,sh.b.dy);sh.data={d,fish:[],lv:Jobs.lvl('fisherman')};
  if(!d){Jobs.task(sh,{label:'No fishing dock in this world – wait'});return}
  d.spots.forEach((s,i)=>{Jobs.wobj(sh,{x:s.x,y:s.y,sub:'fspot',name:'Fishing Spot '+(i+1),El:'Cast your line',E:()=>this.cast(sh)})});
  const sp=Jobs.doorSpot(sh.b);Jobs.wobj(sh,{x:sp[0],y:sp[1],sub:'pkg',name:'Hand in your catch',El:'Hand over the fish',E:()=>this.hand(sh)});
  Jobs.task(sh,{label:'Fish at the dock',tx:d.ex,ty:d.ey})},
 cast(sh){const d=sh.data;if(d.fish.length>=25)return toast('Your catch is full. Hand it in at '+bName(sh.b)+'.');
  Jobs.work('Fishing...',3,()=>{const r=NPC.rn();if(r<.8){const f=Docks.roll(d.lv);d.fish.push(f);const tr=Docks.note(f);toast((tr?'🏆 Trophy! ':'🎣 ')+Docks.txt(f)+'  ·  catch: '+Docks.kg(d.fish).toFixed(2)+' kg')}else toast('Nothing bites this time.')},3)},
 hand(sh){const d=sh.data;if(!d.fish.length)return toast('You have no fish to hand in yet.');
  Jobs.work('Weighing the catch...',1.5,()=>{const L=d.fish.splice(0),kg=Docks.kg(L),v=Math.round(kg*Docks.PRICE);Eco.earn(v,'Fish sold: '+L.length+' fish, '+kg.toFixed(2)+' kg');Jobs.pay(sh,0,6+Math.min(14,L.length*2),'Catch delivered ('+kg.toFixed(1)+' kg)')},0)},
 tick(sh){const d=sh.data;if(!d||!sh.task)return;sh.task.label=d.fish.length?'Hand in your catch ('+d.fish.length+' fish, '+Docks.kg(d.fish).toFixed(2)+' kg = $'+Math.round(Docks.kg(d.fish)*Docks.PRICE)+') at '+bName(sh.b):'Fish at the dock'}};
