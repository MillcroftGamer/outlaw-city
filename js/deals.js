'use strict';
/* ===== SHOP DISCOUNTS AND SPECIAL OFFERS =====
   One offer at most per shop, so nothing can stack. An offer is worked out from the world seed, the shop and the in-game
   clock, so it is the same after saving and loading and cannot be re-rolled. Saved: DL.S (how often each offer has been used,
   and what was bought on a deal, so it cannot be sold back for a profit). */
const DL={S:null};
const DEAL_BUNDLES={
 grocery:[['Meal deal',['food','soda','chips']],['Everyday essentials',['water','coffee','medkit']]],
 restaurant:[['Lunch combo',['meal','soda']],['Coffee break',['coffee','chips']]],
 clothing:[['Outfit bundle',['cap','jacket']],['Full look',['cap','jacket','vest']]],
 hardware:[['Toolbox bundle',['hammer','wrench','flash']],['Breakdown kit',['repair','fuelcan']]],
 medical:[['First aid bundle',['medkit','pills','water']]],
 repair:[['Workshop bundle',['wrench','hammer','scrap']]],
 petrol:[['Road trip pack',['fuelcan','water','chips']]],
 electronics:[['Listening bundle',['headphones','speaker']],['Work from anywhere',['laptop','headphones']],['Entertainment bundle',['tablet','speaker']]],
 vendor:[['Snack pack',['food','water']],['Quick bite',['chips','soda']]]};
/* how often each kind of shop runs something (the chance per three-day stretch) */
const DEAL_CHANCE={grocery:.55,petrol:.45,restaurant:.35,hardware:.35,clothing:.3,electronics:.35,vendor:.35,medical:.2,repair:.2,weapons:.12,gunshop:.1};
const Deals={MULTI:3,PCT:5,lock:0,
 S(){return DL.S||(DL.S={used:{},cheap:{}})},
 /* ---------- which shop is this ---------- */
 vendor(t){return !!t&&t.k==='vendor'},
 type(t){return this.vendor(t)?'vendor':t&&t.biz},
 sid(t){return this.vendor(t)?10000+t.vid:World.blds.indexOf(t)},
 items(t){const k=this.type(t);if(k==='vendor')return Object.keys(Vend.data(t).q);if(k==='electronics')return Object.keys(Ph.MODELS).map(m=>'phone:'+m).concat(Object.keys(ITEM_E));return(BIZ[k]&&BIZ[k].s)||[]},
 name(id){return id.startsWith('phone:')?Ph.MODELS[id.slice(6)].n:ITEMS[id].n},
 /* the price without any offer, for this player at this shop, right now */
 normal(t,id){if(id.startsWith('phone:'))return Ph.price(Ph.MODELS[id.slice(6)].p);const k=this.type(t);if(k==='vendor')return Vend.price(t,id);if(k==='electronics')return Ph.price(ITEMS[id].p);return Eco.price(t,id)},
 off(c,p){return Math.max(1,Math.round(c*(1-p/100)))},
 /* ---------- the current offer ---------- */
 offer(t){const k=this.type(t),ch=DEAL_CHANCE[k];if(!ch||!World.blds.length)return null;
  if(t.own||Eco.ev.some(e=>(e.t==='disc'||e.t==='new')&&e.b===t))return null;/* your own shop, or one already discounting through a city event */
  const sid=this.sid(t);if(sid<0)return null;let seed=0;for(const c of String(World.seed))seed=(seed*31+c.charCodeAt(0))|0;
  const R=(a,b)=>hash(sid+(seed%9973),a,b),now=absT(),day=Math.floor(now/24);
  const style=R(0,1100),often=style<.25?1.6:style<.75?1:.35;
  /* clothing shops hold weekend sales, named for the season */
  if(k==='clothing'&&day%7>=5){const wk=Math.floor(day/7);if(R(wk,1101)<.55*Math.min(1.4,often+.4)){const p=R(wk,1102)<.6?20:30,season=['Spring','Summer','Autumn','Winter'][Math.floor(day/30)%4];return this.live(t,{kind:'pct',all:1,p,title:season+' weekend sale',start:(wk*7+5)*24,end:(wk*7+7)*24,sid})}}
  const off=Math.floor(R(1,1103)*72),n=Math.floor((now-off)/72),base=n*72+off;
  if(R(n,1104)>=ch*often)return null;
  const start=base+Math.floor(R(n,1105)*16),end=Math.min(base+72,start+18+Math.floor(R(n,1106)*36));
  if(now<start||now>=end)return null;
  return this.live(t,Object.assign(this.roll(t,k,x=>R(n,1110+x)),{start,end,sid}))},
 roll(t,k,r){const items=this.items(t),pick=(a,x)=>a[Math.floor(r(x)*a.length)],pc=()=>{const v=r(3);return v<.35?10:v<.7?20:v<.92?30:50};
  /* items on a percentage sale are ones dear enough for the price to actually drop */
  const some=(c,x,p)=>{const a=items.filter(i=>i.startsWith('phone:')||ITEMS[i].p*p/100>=1),out=[];for(let i=0;i<c&&a.length;i++)out.push(a.splice(Math.floor(r(x+i)*a.length),1)[0]);return out};
  if(k==='weapons'||k==='gunshop'){const p=r(3)<.7?10:20;return{kind:'pct',p,ids:some(3,4,p),title:'Special offer'}}
  const bundles=(DEAL_BUNDLES[k]||[]).filter(([,l])=>l.every(i=>items.includes(i))),bundle=()=>{const b=pick(bundles,7);return{kind:'bundle',list:b[1],p:k==='electronics'?15:18,title:b[0]}};
  if(k==='electronics')return r(1)<.3&&bundles.length?bundle():{kind:'pct',p:Math.min(30,pc()),ids:some(2,4,Math.min(30,pc())),title:'Special promotion'};
  const v=r(1);
  if(v<.18&&bundles.length)return bundle();
  if(k==='vendor'){if(v<.55)return{kind:'pct',all:1,p:r(3)<.7?10:20,title:"Today's special"};return v<.78?{kind:'b2g1',ids:items,title:'Buy 2, get 1 free'}:{kind:'second',p:r(3)<.6?50:25,ids:items,title:'Second one cheaper'}}
  if((k==='hardware'||k==='petrol'||k==='repair')&&v<.34)return{kind:'pct',all:1,p:r(3)<.6?10:20,title:'Clearance sale'};
  /* food and small goods suit multi-buys */
  const small=items.filter(i=>ITEMS[i].p<=30);
  if(v<.62&&small.length){const w=r(2),id=pick(small,5);return w<.3?{kind:'bogo',ids:[id],title:'Buy 1, get 1 free'}:w<.7?{kind:'b2g1',ids:[id],title:'Buy 2, get 1 free'}:{kind:'second',p:r(3)<.6?50:25,ids:[id],title:'Second one cheaper'}}
  return{kind:'pct',p:pc(),ids:some(2,4,pc()),title:'Sale'}},
 live(t,o){o.key=o.sid+':'+o.start;o.max=o.kind==='pct'?this.PCT:this.MULTI;return o},
 left(o){const u=this.S().used[o.key];return Math.max(0,o.max-(u?u.n:0))},
 use(o){const U=this.S().used,now=absT();for(const k in U)if(U[k].end<now)delete U[k];const u=U[o.key]||(U[o.key]={n:0,end:o.end});u.n++},
 has(o,id){return!!o&&o.kind!=='bundle'&&(o.all||o.ids.includes(id))},
 /* percentage price for one item, or null when there is no such discount */
 pct(t,id){const o=this.offer(t);if(!o||o.kind!=='pct'||!this.has(o,id)||!this.left(o))return null;const c=this.normal(t,id),s=this.off(c,o.p);return s<c?{o,was:c,now:s}:null},
 /* what a multi-buy or bundle would give and cost */
 quote(t,id){const o=this.offer(t);if(!o||o.kind==='pct')return null;
  if(o.kind==='bundle'){const was=o.list.reduce((a,i)=>a+this.normal(t,i),0);return{o,give:o.list.map(i=>[i,1]),was,now:this.off(was,o.p)}}
  if(!this.has(o,id))return null;const c=this.normal(t,id),q=o.kind==='b2g1'?3:2,now=o.kind==='bogo'?c:o.kind==='b2g1'?c*2:c+this.off(c,o.p);return{o,give:[[id,q]],was:c*q,now}},
 /* ---------- when it ends ---------- */
 ends(o){let d=Math.floor(o.end/24),h=o.end%24,when;if(h===0){d--;when='midnight'}else when=String(h|0).padStart(2,'0')+':00';
  const today=Math.floor(absT()/24),name=d===today?'today':d===today+1?'tomorrow':['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'][d%7],hrs=Math.ceil(o.end-absT());
  return name+' at '+when+(hrs<=24?' ('+hrs+'h left)':'')},
 label(o){return o.kind==='pct'?o.p+'% OFF':o.kind==='bogo'?'BUY 1 GET 1 FREE':o.kind==='b2g1'?'BUY 2 GET 1 FREE':o.kind==='second'?'2ND ITEM '+o.p+'% OFF':'BUNDLE '+o.p+'% OFF'},
 /* multi-buys are named by their label, so the title does not repeat it */
 title(o){return o.kind==='bogo'||o.kind==='b2g1'?'Special offer':o.title},
 list(a){return a.length>1?a.slice(0,-1).join(', ')+' and '+a[a.length-1]:a[0]},
 summary(t){const o=this.offer(t);if(!o||!this.left(o))return null;
  const what=o.kind==='bundle'?this.list(o.list.map(i=>this.name(i)))+' together':o.all||o.ids.length>=this.items(t).length?'everything':this.list(o.ids.map(i=>this.name(i)));
  return this.title(o)+': '+this.label(o)+' on '+what+', ends '+this.ends(o)},
 /* ---------- buying ---------- */
 stock(t,id){const k=this.type(t);if(k==='vendor')return Vend.data(t).q[id]||0;if(k==='electronics')return hasItem(id)?0:1;return Eco.stk(t)[id]||0},
 fits(give){const inv=PD.inv.map(s=>s&&{id:s.id,n:s.n});for(const[id,q]of give){const mx=ITEMS[id].max||20;let r=q;for(const s of inv)if(s&&s.id===id&&r>0){const a=Math.max(0,Math.min(mx-s.n,r));s.n+=a;r-=a}for(let i=0;i<inv.length&&r>0;i++)if(!inv[i]){const a=Math.min(mx,r);inv[i]={id,n:a};r-=a}if(r>0)return false}return true},
 /* remember what was bought cheaply: it can never be sold back for more than it cost */
 remember(give,paid){const C=this.S().cheap,q=give.reduce((a,g)=>a+g[1],0),full=give.reduce((a,[id,n])=>a+ITEMS[id].p*n,0);
  for(const[id,n]of give){const unit=Math.max(1,Math.floor(paid*(ITEMS[id].p/full))),e=C[id]||(C[id]={n:0,p:unit});e.p=e.n?Math.min(e.p,unit):unit;e.n+=n}},
 /* one path for every deal: check everything first, then take the money and hand over the goods */
 take(t,q,label){if(Date.now()<this.lock)return false;const o=q.o,cur=this.offer(t);if(!cur||cur.key!==o.key){toast('That offer has ended.');return false}
  if(!this.left(o)){toast('You have used this offer as much as the shop allows.');return false}
  for(const[id,n]of q.give)if(this.stock(t,id)<n){toast('Not enough '+this.name(id)+' in stock'+(this.type(t)==='electronics'?' (you already own one)':''));return false}
  if(PD.money<q.now){toast('Not enough money (need $'+q.now+')');return false}
  if(!this.fits(q.give)){toast('Not enough room in your inventory');return false}
  if(!Eco.spend(q.now,'Shop: '+label))return false;this.lock=Date.now()+350;
  for(const[id,n]of q.give)addItem(id,n);
  const k=this.type(t);
  if(k==='vendor'){const s=Vend.data(t);for(const[id,n]of q.give)s.q[id]-=n;const d=Vend.person(t);if(d){d.em='💰';d.emt=1.2}Vend.sold[t.vid]=Date.now()}
  else if(k!=='electronics'){const s=Eco.stk(t);for(const[id,n]of q.give)s[id]-=n;if(t.till!=null)t.till+=q.now;Eco.sale(t,q.now)}
  this.remember(q.give,q.now);this.use(o);invChanged();toast('Bought '+q.give.map(([id,n])=>(n>1?n+'× ':'')+ITEMS[id].n).join(' + ')+'  −$'+q.now+' (saved $'+(q.was-q.now)+')');return true},
 buyPct(t,id){const p=this.pct(t,id);return p?this.take(t,{o:p.o,give:[[id,1]],was:p.was,now:p.now},ITEMS[id].n+' (sale)'):false},
 buyDeal(t,id){const q=this.quote(t,id);return q?this.take(t,q,q.o.title):false},
 /* ---------- the shop screens ---------- */
 priceLine(was,now,o){return '<s style="opacity:.55">$'+was+'</s> <b style="color:#ffd23f">$'+now+'</b> · <b style="color:#7be07b">'+this.label(o)+'</b> · save $'+(was-now)+' · limited time'},
 banner(o){const d=document.createElement('div');d.className='deal';d.style.cssText='border:3px solid #ffd23f;background:rgba(255,210,63,.12);padding:6px 10px;margin:4px 0;max-width:560px';const left=this.left(o);
  d.innerHTML='<b style="color:#ffd23f">🏷 '+this.title(o).toUpperCase()+' · '+this.label(o)+'</b><br><small>Limited time: ends '+this.ends(o)+' · '+(left?left+' use'+(left===1?'':'s')+' left for you':'you have used this offer up; normal prices apply')+'</small>';return d},
 mark(row,html){row.style.borderLeft='5px solid #ffd23f';const s=row.querySelector('small');if(s){const x=document.createElement('div');x.innerHTML=html;s.appendChild(x)}},
 card(icon,name,html,label,f,dis){const r=document.createElement('div');r.className='row';r.innerHTML='<span style="display:flex;gap:12px;align-items:center;min-width:0"><span class="ico">'+icon+'</span><span><b>'+name+'</b><br><small>'+html+'</small></span></span>';const b=document.createElement('button');b.className='bsm pri';b.textContent=label;b.disabled=!!dis;b.onclick=f;r.appendChild(b);r.style.borderLeft='5px solid #ffd23f';return r},
 /* add the offer to a shop screen that has already been drawn; rows are its product rows, in the same order as ids */
 decorate(t,rows,ids,redraw,before){const o=this.offer(t),l=$('shopl');if(!o)return;const add=[this.banner(o)],left=this.left(o);
  if(left&&o.kind==='pct')ids.forEach((id,i)=>{const r=rows[i],p=r&&this.pct(t,id);if(!p)return;this.mark(r,this.priceLine(p.was,p.now,o));const b=r.querySelector('button');if(!b)return;b.textContent='Buy $'+p.now;b.disabled=this.stock(t,id)<1||PD.money<p.now;b.onclick=()=>{this.buyPct(t,id);redraw()}});
  else if(left&&o.kind==='bundle'){const q=this.quote(t),have=q.give.every(([id,n])=>this.stock(t,id)>=n);
   add.push(this.card('🎁',o.title,'Includes: '+o.list.map(i=>ITEMS[i].i+' '+ITEMS[i].n).join(', ')+'<div>'+this.priceLine(q.was,q.now,o)+'</div>'+(have?'':'<div>Not all of it is available right now.</div>'),'Buy bundle $'+q.now,()=>{this.buyDeal(t);redraw()},!have||PD.money<q.now))}
  else if(left)ids.forEach((id,i)=>{const r=rows[i],q=r&&this.quote(t,id);if(!q)return;const n=q.give[0][1],paid=o.kind==='bogo'?'pay for 1':o.kind==='b2g1'?'pay for 2':'second one '+o.p+'% off';
   this.mark(r,'Get '+n+' ('+paid+'): '+this.priceLine(q.was,q.now,o));const b=document.createElement('button');b.className='bsm pri';b.textContent='Get '+n+' · $'+q.now;b.disabled=this.stock(t,id)<n||PD.money<q.now;b.onclick=()=>{this.buyDeal(t,id);redraw()};r.appendChild(b);for(const x of r.querySelectorAll('button'))x.style.whiteSpace='nowrap'});
  for(const e of add)l.insertBefore(e,before||l.firstChild)},
 /* ---------- what the shopkeeper says ---------- */
 ask(d){const t=d.vendor?Vend.list.find(v=>v.vid===d.vendor):d.elec?(Ph.shops[d.elec-1]||{}).b:d.type==='shop'&&d.work&&DEAL_CHANCE[d.work.biz]?d.work:null;return t||null}};
/* ---------- wiring ---------- */
/* the ordinary shop window (electronics and carts draw their own) */
{const od=drawShop;drawShop=function(){od.apply(this,arguments);const b=shopO;if(!b||b.k==='vendor'||b.biz==='electronics'||shopTab!==0&&!BIZ[b.biz].nosell)return;
  const l=$('shopl'),rows=[...l.querySelectorAll(':scope > .row')];if(!BIZ[b.biz].nosell)rows.shift();Deals.decorate(b,rows,BIZ[b.biz].s,()=>drawShop(),rows[0])}}
{const od=Vend.draw;Vend.draw=function(){od.apply(this,arguments);const v=shopO,rows=[...$('shopl').querySelectorAll(':scope > .row')];Deals.decorate(v,rows,Object.keys(Vend.data(v).q),()=>this.draw(),rows[0])}}
{const os=Eco.sellPrice;Eco.sellPrice=function(b,id){const px=os.apply(this,arguments),e=Deals.S().cheap[id];return e&&e.n>0?Math.min(px,Math.max(1,Math.floor(e.p*.9))):px}}
{const os=Eco.sell;Eco.sell=function(b,i){const s=PD.inv[i],id=s&&s.id,before=s&&s.n,r=os.apply(this,arguments);const e=id&&Deals.S().cheap[id];if(e&&r===true&&e.n>0)e.n--;return r}}
{const ot=topNode;topNode=function(d){const n=ot.apply(this,arguments),t=d&&n&&n.c&&n.c.length>1&&Deals.ask(d);if(t)n.c.splice(n.c.length-1,0,['Any offers today?',()=>N('"'+(Deals.summary(t)||'No offers just now. Try me another day.')+'"',['Back',()=>topNode(d)])]);return n}}
{const og=genWorld;genWorld=function(){DL.S={used:{},cheap:{}};return og.apply(this,arguments)}}
Save.ROOTS.push(['DL',()=>DL]);
