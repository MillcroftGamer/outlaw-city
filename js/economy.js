'use strict';
/* ===== ECONOMY CORE: money ledger, bank, prices, stock, business simulation, economic events =====
   One currency ($). PD.money is the cash purse; PD.bank the bank balance. Every change to cash is recorded
   through the PD.money accessor below, so old and new code share ONE ledger. Use Eco.earn/spend/xfer for labelled transactions. */
const Eco={on:false,hist:[],earned:0,spent:0,cat:{},ctx:null,dayIn:0,dayOut:0,lh:8,ev:[],sup:{},sites:[],news:[],
 reset(){this.hist=[];this.earned=0;this.spent=0;this.cat={};this.ctx=null;this.dayIn=0;this.dayOut=0;this.ev=[];this.news=[];this.lh=Env.t|0;this.sup={};for(const k in ITEMS)this.sup[k]=1;this.sites=[];this.on=true},
 log(a,l,acct,xfer){const c=(l.split(':')[0]||'Misc').trim();this.hist.unshift({a,l,acct:acct||'cash',d:Ev.day,t:Env.t,x:!!xfer});if(this.hist.length>150)this.hist.pop();
  if(!xfer){if(a>0){this.earned+=a;this.dayIn+=a}else{this.spent-=a;this.dayOut-=a}const e=this.cat[c]||(this.cat[c]={i:0,o:0});if(a>0)e.i+=a;else e.o-=a}},
 earn(n,l,bank){n=Math.round(n);if(n<=0)return 0;if(bank){PD.bank+=n;this.log(n,l,'bank')}else{this.ctx=l;PD.money+=n;this.ctx=null}toast('+$'+n+'  '+l.replace(/^[^:]*:\s*/,'')+(bank?' (to bank)':''));return n},
 spend(n,l){n=Math.round(n);if(n<=0)return true;if(PD.money<n){toast('Not enough money (need $'+n+')');return false}this.ctx=l;PD.money-=n;this.ctx=null;return true},
 deposit(n){n=Math.min(Math.round(n),PD.money);if(n<=0)return false;this.ctx='#x';PD.money-=n;this.ctx=null;PD.bank+=n;this.log(n,'Deposit','bank',true);toast('Deposited $'+n);return true},
 withdraw(n){n=Math.min(Math.round(n),PD.bank);if(n<=0)return false;PD.bank-=n;this.ctx='#x';PD.money+=n;this.ctx=null;this.log(-n,'Withdrawal','bank',true);toast('Withdrew $'+n);return true},
 bankPay(n,l){n=Math.round(n);if(PD.bank<n)return false;PD.bank-=n;this.log(-n,l,'bank');return true},
 /* ---------- regional conditions ---------- */
 siteCond(id){let s=this.sites[id];if(!s){const t=World.sites[id].t,r=hash(id,77,5);s=this.sites[id]={w:[1.1,1.0,1.16,1.1,.95,1.12][t]*(.94+r*.14),tf:[1.3,1,.5,.5,.8,.6][t],boom:0};s.w0=s.w}return s},
 /* ---------- stock + prices ---------- */
 tgt(id){const p=ITEMS[id].p;return p>200?2:p>100?3:p>30?5:p>10?8:10},
 stk(b){if(!b.stk||!b.tg){b.tg={};b.stk={}}/* also fills in goods added to a shop type after this shop was first stocked */const B=BIZ[b.biz];if(B)for(const id of B.s)if(b.tg[id]==null){b.tg[id]=this.tgt(id);b.stk[id]=Math.round(b.tg[id]*(.5+NPC.rn()*.6))}return b.stk},
 scar(b,id){if(b&&!b.stk&&BIZ[b.biz])this.stk(b);const tg=(b.tg&&b.tg[id])||this.tgt(id),r=(b.stk&&b.stk[id]||0)/tg;return r<=0?1.7:r<.25?1.4:r<.6?1.15:r>1.6?.88:1},
 evMul(b,id){let m=1;for(const e of this.ev){if(e.t==='fuel'&&(id==='fuelcan'||id==='dieselcan'))m*=e.m;else if(e.t==='short'&&e.ids.includes(id))m*=e.m;else if((e.t==='disc'||e.t==='new')&&e.b===b)m*=e.m;else if(e.t==='boom'&&e.site===b.site)m*=1.06}return m},
 base(b,id){return ITEMS[id].p*(ITEMS[id].type==='food'?this.ci():1)*this.siteCond(b.site).w*(this.sup[id]||1)*this.scar(b,id)*this.evMul(b,id)},
 price(b,id){const p=this.base(b,id);return b.own?Math.max(1,Math.round(p*(b.mk||1)*(b.im&&b.im[id]||1))):NPC.price(b,p)},
 sellPrice(b,id){const it=ITEMS[id],sc=b.biz&&BIZ[b.biz]&&BIZ[b.biz].s.includes(id)?Math.min(1.25,Math.max(.8,this.scar(b,id))):1;return Math.max(1,Math.round(it.p*.5*this.siteCond(b.site).w*sc))},
 wholesale(b,id){return Math.max(1,ITEMS[id].p*.55*(this.sup[id]||1)*(this.ev.some(e=>e.t==='fuel'&&id==='fuelcan')?1.25:1)*(b.up&&b.up.eq?1-.05*b.up.eq:1))},
 /* player transactions with a shop (used by the shop screen) */
 buy(b,id){const stk=this.stk(b),it=ITEMS[id],c=this.price(b,id);if(!(stk[id]>0))return toast('Out of stock');if(PD.money<c)return toast('Not enough money');if(!addItem(id,1))return toast('Inventory full');
  this.ctx='Shop: '+it.n;PD.money-=c;this.ctx=null;if(b.till!=null)b.till+=c;stk[id]--;this.sale(b,c);toast('Bought '+it.n+'  −$'+c);return true},
 sell(b,i){const s=PD.inv[i],it=ITEMS[s.id],px=this.sellPrice(b,s.id);if(b.till!=null&&b.till<px)return toast("The shop can't afford that right now");
  this.ctx='Sale: '+it.n;PD.money+=px;this.ctx=null;if(b.till!=null){b.till-=px;b.de=(b.de||0)+px}if(b.stk&&b.stk[s.id]!=null&&b.stk[s.id]<(b.tg[s.id]||9)*1.5)b.stk[s.id]++;if(--s.n<=0)PD.inv[i]=null;invChanged();toast('Sold '+it.n+'  +$'+px);return true},
 sale(b,p){b.dr=(b.dr|0)+p;b.sold=(b.sold|0)+1},
 /* shops that stock an item, cheapest nearby - used by jobs/events */
 /* how many units a shop could still take on its shelves (0 = already full) */
 stockRoom(b){const B=BIZ[b.biz];if(!B||!B.s.length)return 0;this.stk(b);let r=0;for(const id of B.s)r+=Math.max(0,Math.ceil(b.tg[id]*1.3)-b.stk[id]);return r},
 resupply(b,n){const B=BIZ[b.biz];if(!B)return 0;this.stk(b);let a=0;const ids=B.s.slice().sort((x,y)=>(b.stk[x]/b.tg[x])-(b.stk[y]/b.tg[y]));for(const id of ids){if(a>=n)break;const add=Math.min(n-a,Math.max(0,Math.ceil(b.tg[id]*1.3)-b.stk[id]));b.stk[id]+=add;a+=add}return a},
 /* ---------- classification of buildings ---------- */
 TYPES:{grocery:{v:4500,tr:[[.5,0],[1.4,8,1.5],[1.6,17.5,2]]},restaurant:{v:5500,tr:[[.2,0],[2.2,12.5,1.3],[2.4,19,1.8]]},clothing:{v:4000,tr:[[.4,0],[1.1,15,3]]},petrol:{v:8000,tr:[[.7,0],[1.3,8,1.5],[1.2,17,2]]},repair:{v:5000,tr:[[.3,0],[.9,10,2.5],[.5,15,2]]},hardware:{v:4800,tr:[[.3,0],[1,11,3]]},medical:{v:5200,tr:[[.3,0],[.8,10,3],[.5,17,2]]},weapons:{v:6500,tr:[[.2,0],[.6,15,3]]}},
 IND:{Warehouse:{k:'warehouse',v:9000,cap:140,ut:35},Factory:{k:'factory',v:14000,cap:230,ut:60},Farmhouse:{k:'farm',v:7000,cap:120,ut:25}},
 gen(){this.reset();let n=0;for(const b of World.blds){b.mk=1;b.up={st:0,mk:0,sl:0,eq:0};b.emp=[];b.h7=[];b.dr=b.de=b.sold=b.lost=0;b.sale=false;b.own=null;b.closed=0;b.str=0;
   const T=this.TYPES[b.biz],I=this.IND[b.n];
   if(T&&!b.ab){b.ec='retail';b.till=b.till>0?b.till:150+(NPC.rn()*200|0);b.sale=hash(b.x,b.y,31)<.45}
   else if(I&&!b.ab){b.ec=I.k;b.till=100+(NPC.rn()*200|0);b.sale=hash(b.x,b.y,32)<.5}
   else b.ec=null;if(b.ec)n++}
  this.nb=n;this.lh=Env.t|0},
 value(b){const T=this.TYPES[b.biz]||this.IND[b.n]||{v:5000},sz=Math.max(.75,Math.min(1.5,b.w*b.h/42));return Math.round(T.v*sz*this.siteCond(b.site).w/50)*50},
 staff(b){if(b.own)return Math.min(1.4,b.emp.reduce((a,e)=>a+e.sk*.35,0));return b.hrs||b.ec!=='retail'?1:1},
 /* ---------- simulation (all businesses, even far from the player) ---------- */
 trf(b,h){const T=this.TYPES[b.biz];let v=0;for(const[a,p,w]of T.tr)v+=w?a*Math.exp(-((h-p)**2)/(2*w*w)):a;return v},
 hourTick(h){const hr=h;for(const b of World.blds){if(!b.ec||b.closed>Ev.day)continue;
   if(b.ec==='retail'){if(!b.hrs||!(b.hrs[1]>=24?hr>=b.hrs[0]:hr>=b.hrs[0]&&hr<b.hrs[1]))continue;
    const sc=this.siteCond(b.site);let c=this.trf(b,hr)*sc.tf*(sc.w0?sc.w/sc.w0:1)*(b.own?(.45+Math.min(1,this.staff(b)))*(1+.15*b.up.mk):1)*(b.str?.35:1);
    for(const e of this.ev){if(e.t==='crowd'&&e.site===b.site)c*=1.6;if(e.t==='new'&&e.b===b)c*=2;if(e.t==='disc'&&e.b===b)c*=1.4;if(e.t==='strug'&&e.b===b)c*=.35}
    const stk=this.stk(b),ids=BIZ[b.biz].s;if(!ids.length)continue;if(typeof Fac!=='undefined'&&Fac.on)c*=Fac.fx(b.site);let n=Math.floor(c+NPC.rn());
    while(n-->0){const av=ids.filter(i=>stk[i]>0);if(!av.length){b.lost++;continue}const id=av[NPC.rn()*av.length|0],p=this.price(b,id);stk[id]--;b.till+=p;this.sale(b,p)}}}},
 dayTick(){const dn=Ev.day;this.dayIn=0;this.dayOut=0;const wg={},jb={};this.wg=wg;
  for(const b of World.blds){if(!b.ec)continue;const I=this.IND[b.n];let exp=0,rev=0;
   if(b.ec==='retail'){this.stk(b);const sc=this.siteCond(b.site);
    const wages=Math.round((b.own?b.emp.reduce((a,e)=>a+e.wage,0):(BIZ[b.biz]?NT.shop.w:0))*this.wi()),ut=Math.round((12+(b.own?4*(b.up.st+b.up.sl):0))*this.ci());
    if(b.till>=wages+ut){b.till-=wages+ut;exp+=wages+ut;wg[b.site]=(wg[b.site]||0)+wages;if(b.own)for(const e of b.emp)e.unpaid=0}else{if(b.own){for(const e of b.emp)e.unpaid=(e.unpaid|0)+1;this.quit(b)}b.till=Math.max(0,b.till-ut);exp+=ut}
    if(!b.own||b.auto){for(const id of BIZ[b.biz].s){const tg=Math.ceil(b.tg[id]*(1+.25*b.up.st)),need=tg-b.stk[id];if(need<=0||need<tg*.35&&b.stk[id]>0)continue;const u=this.wholesale(b,id),q=Math.min(need,Math.floor(b.till/u));if(q>0){b.till-=q*u;exp+=q*u;b.stk[id]+=q}}}
    if(!b.own&&b.till>600){const d=Math.round((b.till-500)*.2);b.till-=d}
    if(!b.own&&b.till<40&&!b.str){b.str=2}else if(b.str)b.str--}
   else{const eff=b.own?this.staff(b):1,full=b.ec==='factory'?Math.min(1,.5+.25*(b.own?b.emp.length:2)):1,cap=I.cap*(b.own?(.5+eff)*full:1)*this.siteCond(b.site).w,ut=I.ut+(b.own?4*(b.up.st+b.up.sl):0);
    const wages=b.own?b.emp.reduce((a,e)=>a+e.wage,0):40;rev=Math.round(cap*(.8+NPC.rn()*.4)*(this.ev.some(e=>e.t==='strug'&&e.b===b)?.4:1));b.till+=rev;b.dr+=rev;const out=wages+ut;
    if(b.till>=out){b.till-=out;exp+=out;wg[b.site]=(wg[b.site]||0)+wages;if(b.own)for(const e of b.emp)e.unpaid=0}else{if(b.own){for(const e of b.emp)e.unpaid=(e.unpaid|0)+1;this.quit(b)}b.till=0;exp+=out}
    if(b.ec==='farm'){this.sup.food=Math.max(.75,this.sup.food-.01);this.sup.apple=Math.max(.75,this.sup.apple-.01)}
    if(b.ec==='factory'&&!(b.own&&b.emp.length<1)){for(const id of['soda','chips','water','wrench'])if(this.sup[id])this.sup[id]=Math.max(.75,this.sup[id]-.01)}
    if(!b.own&&b.till>600)b.till-=Math.round((b.till-500)*.2)}
   if(!b.closed&&!b.str)jb[b.site]=(jb[b.site]|0)+(b.own?b.emp.length:b.ec==='retail'?1:2);b.de=(b.de|0)+exp;b.h7.unshift({r:b.dr|0,e:b.de|0,d:dn});if(b.h7.length>7)b.h7.pop();b.lastRev=b.dr|0;b.lastExp=b.de|0;b.dr=b.de=b.sold=b.lost=0}
  this.local(wg,jb);
  for(const id in this.sup){let s=this.sup[id];const ev=this.ev.find(e=>e.t==='short'&&e.ids.includes(id));s+=(1-s)*.18+(NPC.rn()-.5)*.1;if(ev)s=Math.max(s,1.35);this.sup[id]=Math.max(.75,Math.min(1.5,s))}
  if(PD.bank>0){const i=Math.min(50,Math.floor(PD.bank*.01));if(i>0){PD.bank+=i;this.log(i,'Interest: savings','bank')}}
  this.events();if(typeof Housing!=='undefined')Housing.dayTick();if(typeof Fac!=='undefined')Fac.dayTick();if(typeof Biz!=='undefined')Biz.dayTick()},
 /* local economy: wages paid by businesses become NPC income; employment and wages move each district's wealth */
 local(wg,jb){const cnt={};for(const d of NPC.all)cnt[d.site]=(cnt[d.site]|0)+1;
  this.sites.forEach((sc,id)=>{if(!sc)return;sc.jobs=jb[id]|0;const per=(wg[id]||0)/Math.max(8,cnt[id]||1),tg=sc.w0*(1+Math.max(-.1,Math.min(.14,(per-4)/40))),o=sc.w;sc.w+=(tg-sc.w)*.25;sc.trend=sc.w-o;
   if(sc.wn==null)sc.wn=sc.w0;if(Math.abs(sc.w/sc.wn-1)>.06){this.say(sc.w>sc.wn?'Wages and employment are rising in '+World.sites[id].n+'.':'Jobs are drying up in '+World.sites[id].n+'; prices are softening.');sc.wn=sc.w}});
  for(const d of NPC.all){const sc=this.siteCond(d.site),wk=d.work&&d.work.ec&&!d.work.closed&&!d.work.str;d.cash=Math.min(220,(d.cash|0)+Math.round((wk?14:6)*sc.w))}},
 quit(b){for(let i=b.emp.length-1;i>=0;i--){const e=b.emp[i];if(e.unpaid>=2){b.emp.splice(i,1);this.news.unshift({d:Ev.day,t:e.name+' quit '+bName(b)+' because wages were not paid.'});toast(e.name+' quit '+bName(b)+' (unpaid wages)')}}},
 /* ---------- random economic events ---------- */
 say(t){this.news.unshift({d:Ev.day,t});if(this.news.length>25)this.news.pop();toast('📰 '+t)},
 pickB(f){const l=World.blds.filter(b=>b.ec==='retail'&&b.hrs&&f(b));return l.length?l[NPC.rn()*l.length|0]:null},
 events(){this.ev=this.ev.filter(e=>(e.until=e.until)>Ev.day);for(const b of World.blds)if(b.closed&&b.closed<=Ev.day)b.closed=0;if(this.ev.length>=3||NPC.rn()>.75)return;
  const d=Ev.day,r=NPC.rn(),ty=['fuel','short','disc','deliv','constr','strug','new','crowd'][r*8|0];
  const near=()=>this.pickB(b=>Math.hypot(b.dx-Pl.x,b.dy-Pl.y)<2400)||this.pickB(()=>true);
  if(this.ev.some(e=>e.t===ty))return;let e=null;
  if(ty==='fuel'){e={t:'fuel',m:1.35+NPC.rn()*.25,until:d+2+(NPC.rn()*3|0)};this.say('Fuel prices are rising across the city! Petrol is '+Math.round((e.m-1)*100)+'% more expensive.')}
  else if(ty==='short'){const g=['food','soda','medkit','chips','water','coffee'],ids=[g[NPC.rn()*6|0],g[NPC.rn()*6|0]].filter((v,i,a)=>a.indexOf(v)===i);e={t:'short',ids,m:1.45,until:d+2+(NPC.rn()*2|0)};for(const b of World.blds)if(b.ec==='retail'&&b.stk)for(const i of ids)if(b.stk[i]!=null)b.stk[i]=Math.floor(b.stk[i]*.3);this.say('Shortage of '+ids.map(i=>ITEMS[i].n.toLowerCase()).join(' & ')+'. Prices up, deliveries needed!')}
  else if(ty==='disc'){const b=near();if(b){e={t:'disc',b,m:.75,until:d+1+(NPC.rn()*2|0)};this.say(bName(b)+' is offering 25% off everything!');this.crowd(b)}}
  else if(ty==='deliv'){e={t:'deliv',m:1.5,until:d+2};this.say('Delivery demand is up – couriers and drivers earn 50% more.')}
  else if(ty==='constr'){e={t:'constr',m:1.4,until:d+3};this.say('A big construction project has started. Construction pay is up 40%.')}
  else if(ty==='strug'){const b=near();if(b&&!b.own){e={t:'strug',b,m:.4,until:d+3};if(NPC.rn()<.5)b.closed=d+2;this.say(bName(b)+' is struggling'+(b.closed?' and has closed for a few days.':'. Customers are staying away.'))}}
  else if(ty==='new'){const b=this.pickB(x=>!x.own);if(b){e={t:'new',b,m:.7,until:d+2};b.sale=true;this.say('Grand opening at '+bName(b)+' – 30% off, big crowds expected.');this.crowd(b)}}
  else if(ty==='crowd'){const b=near();if(b){e={t:'crowd',site:b.site,until:d+1,b};this.say('A big crowd is gathering in '+World.sites[b.site].n+' – shops there are busier.');this.crowd(b)}}
  if(e){e.label=this.label(e);this.ev.push(e)}},
 label(e){return{fuel:'Fuel price spike',short:'Shortage: '+(e.ids||[]).join(', '),disc:'Discounts at '+(e.b?bName(e.b):''),deliv:'High delivery demand',constr:'Construction boom',strug:'Struggling: '+(e.b?bName(e.b):''),new:'Grand opening: '+(e.b?bName(e.b):''),crowd:'Crowds in '+(e.b?World.sites[e.b.site].n:'')}[e.t]},
 crowd(b){let n=0;for(const d of NPC.act)if(n<10&&d.mode==='norm'&&d.type==='civ'&&Math.hypot(d.x-b.dx,d.y-b.dy)<500){NPC.toward(d,b.dx,b.dy+14,'🛒',25,40);n++}},
 wi(){return Math.pow(1.025,Math.floor(Ev.day/30))},ci(){return Math.pow(1.033,Math.floor(Ev.day/30))},
 jobMul(k){let m=1;for(const e of this.ev)if(e.t===k)m*=e.m;return m},
 q(n,l){this.ctx=l;PD.money+=n;this.ctx=null},
 fuelMul(site){return this.siteCond(site).w*(this.sup.fuelcan||1)*this.evMul({site},'fuelcan')},
 fuelMulHere(){const tx=Math.min(W-1,Pl.x/TS|0),ty=Math.min(H-1,Pl.y/TS|0);return this.fuelMul(World.region[ty*W+tx])},
 fuelCan(o){if(o.site==null)o.site=World.region[Math.min(H-1,o.y/TS|0)*W+Math.min(W-1,o.x/TS|0)];return Math.max(1,Math.round(25*this.fuelMul(o.site)))},
 update(dt){if(!this.on)return;let g=0;const h=Env.t|0;while(this.lh!==h&&g++<30){this.lh=(this.lh+1)%24;this.hourTick(this.lh);if(this.lh===0)Ev.dayRoll()}}};
{let _c=0;Object.defineProperty(PD,'money',{get:()=>_c,set(v){v=Math.max(0,Math.round(v));const d=v-_c;_c=v;if(Eco.on&&d&&Eco.ctx!=='#x')Eco.log(d,Eco.ctx||(d>0?'Misc: income':'Misc: spending'))},enumerable:true,configurable:true})}
