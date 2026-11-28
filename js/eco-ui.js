'use strict';
/* ===== JOBS & ECONOMY MENU (J) + HUD job tracker / work bar / timing minigame ===== */
Eco.jobsAt=i=>World.blds.filter(b=>b.ec&&b.site===i&&!b.closed&&!b.ab).length;
Eco.baseline=()=>{Eco.hist.length=0;Eco.earned=0;Eco.spent=0;Eco.cat={};Eco.dayIn=0;Eco.dayOut=0};
Eco.dayLabel=()=>['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'][Ev.day%7];
Eco.ui={tab:'jobs',b:null,at:false,
 open(tab,b){if(tab==='bank')this.at=true;else if(tab==='jobs'&&!b)this.at=false;this.tab=tab||'jobs';if(b)this.b=b;show('eco');},
 go(t){this.tab=t;this.draw()},
 draw(){const R=$('ecob'),T=$('ecot');R.innerHTML='';T.innerHTML='';const el=(tag,cls,html,p)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(html!=null)x.innerHTML=html;(p||R).appendChild(x);return x};
  const btn=(t,f,p,dis)=>{const x=document.createElement('button');x.className='bsm';x.textContent=t;x.onclick=()=>{f();if(state==='eco')this.draw()};if(dis)x.disabled=true;p.appendChild(x);return x};
  const row=(l,r)=>{const d=el('div','row',null);d.style.width='560px';d.innerHTML='<span>'+l+'</span>';if(typeof r==='string')d.innerHTML+='<b>'+r+'</b>';else if(r)r(d);return d};
  for(const[k,n]of[['jobs','💼 Jobs'],['wallet','💵 Wallet'],['biz','🏪 Business'],['home','🏠 Home'],['veh','🚗 Vehicles'],['court','⚖ Court'],['rec','📋 Record'],['jail','⛓ Jail'],['surv','🍖 Survival'],['craft','🛠 Crafting'],['career','⭐ Career'],['news','📰 News'],['events','📡 Events'],['bank','🏦 Bank']])btn((this.tab===k?'● ':'')+n,()=>this.go(k),T);
  el('p','sm','Cash <b>$'+PD.money+'</b> · Bank <b>$'+PD.bank+'</b> · '+Eco.dayLabel()+' day '+(Ev.day+1)+', '+(Env.label?Env.label():''));
  const t=this.tab;
  if(t==='jobs'){const J=Jobs,cur=s=>{const j=J[s];if(!j)return;const d=JB[j.id],sh=J.shift&&J.shift.slot===s;
     row(d.ic+' <b>'+(s==='main'?'Main job':'Side job')+':</b> '+J.title(j.id)+' at '+bName(j.b)+'<br><small>Lv '+J.lvl(j.id)+' · '+J.wage(j.id)+' · '+J.htxt(J.hours(j.id,j.b))+' · '+d.d.slice(0,70)+'…</small>',r=>{
      btn(sh?'End shift':'Start shift',()=>sh?J.end('You ended your shift.'):J.start(s),r);btn('Quit',()=>J.quit(s),r)})};
    el('h3',null,'Current jobs');cur('main');cur('side');if(!J.main&&!J.side)el('p','sm','Unemployed. Talk to employers or use job boards 📋 around the city, then apply.');
    if(J.shift){const sh=J.shift;row('<b>Active task:</b> '+(sh.task?sh.task.label:'–'),'$'+Math.round(sh.tot||0)+' this shift')}
    el('h3',null,'Available jobs');for(const id in JB){const d=JB[id],rq=J.reqs(id),has=J.holds(id),b=J.pickB?World.blds.filter(x=>x.jobs&&x.jobs.includes(id)).sort((a,c)=>Math.hypot(a.dx-Pl.x,a.dy-Pl.y)-Math.hypot(c.dx-Pl.x,c.dy-Pl.y))[0]:null;
     row(d.ic+' <b>'+d.n+'</b>'+(d.side?' <small>(side job)</small>':'')+' <small>– '+J.wage(id)+' · '+J.htxt(d.hrs)+' · '+['','Easy','Medium','Hard'][d.diff]+'</small><br><small>'+(has?'You hold this job.':rq.length?'Needs: '+rq.join(', '):'You qualify – apply at '+(b?bName(b):'an employer')+'.')+'</small>',r=>{if(b&&!has)btn('📍 Mark',()=>{J.wp=b;toast('Waypoint set: '+bName(b))},r)})}
    el('h3',null,'Recent work');for(const l of J.log.slice(0,6))row(JB[l.job].ic+' '+l.label,'+$'+l.pay)}
  else if(t==='home'){Housing.ui(el,row,btn)}
  else if(t==='veh'){Own.ui(el,row,btn)}
  else if(t==='court'){Legal.ui(el,row,btn)}
  else if(t==='rec'){Record.ui(el,row,btn)}
  else if(t==='jail'){Prison.ui(el,row,btn)}else if(t==='surv'){Surv.ui(el,row,btn)}else if(t==='events'){Sim.ui(el,row,btn)}else if(t==='craft'){Surv.craftUI(el,row,btn)}
  else if(t==='wallet'){el('h3',null,'Money');row('Cash','$'+PD.money);row('Bank','$'+PD.bank);row('Total earned','$'+Eco.earned);row('Total spent','$'+Eco.spent);row('Today: in / out','$'+Eco.dayIn+' / $'+Eco.dayOut);
    el('h3',null,'By category');const cs=Object.entries(Eco.cat).sort((a,b)=>(b[1].i+b[1].o)-(a[1].i+a[1].o)).slice(0,8);for(const[k,v]of cs)row(k,'+$'+v.i+' / −$'+v.o);
    el('h3',null,'Transaction history');if(!Eco.hist.length)el('p','sm','No transactions yet.');for(const h of Eco.hist.slice(0,22))row('<small>D'+(h.d+1)+' '+(h.acct==='bank'?'🏦':'💵')+'</small> '+h.l,(h.a>0?'+':'−')+'$'+Math.abs(h.a))}
  else if(t==='biz')this.drawBiz(el,btn,row);
  else if(t==='career'){const J=Jobs;el('h3',null,'Career level '+J.career());row('Career XP',J.cxp()+' XP');row('Shifts / tasks done',J.st.shifts+' / '+J.st.tasks);row('Total earned from work','$'+J.st.earned);row('Parcels / fares',J.st.deliv+' / '+J.st.fares);
    el('h3',null,'Job levels');for(const id in JB)if(J.xp[id])row(JB[id].ic+' '+J.title(id),'Lv '+J.lvl(id)+' · '+J.xp[id]+' XP · wage ×'+J.lmul(id).toFixed(2));
    el('h3',null,'Achievements');for(const a of J.ACH)row((J.ach[a[0]]?'🏆 ':'🔒 ')+'<b>'+a[1]+'</b> <small>'+a[2]+'</small>',J.ach[a[0]]?'done':'+$'+Math.round(a[4]*.5))}
  else if(t==='news'){el('h3',null,'Active economic events');if(!Eco.ev.length)el('p','sm','Markets are calm.');for(const e of Eco.ev)row(e.label,'until day '+(e.until+1));
    el('h3',null,'Headlines');if(!Eco.news.length)el('p','sm','No news yet.');for(const n of Eco.news.slice(0,12))row('<small>D'+(n.d+1)+'</small> '+n.t);
    el('h3',null,'Local economy');{const ss=World.sites.map((x,i)=>[i,Math.hypot(x.x*TS-Pl.x,x.y*TS-Pl.y)]).sort((a,b)=>a[1]-b[1]).slice(0,5);for(const[i]of ss){const sc=Eco.siteCond(i);row(World.sites[i].n+' <small>· '+Eco.jobsAt(i)+' businesses</small>','wealth ×'+sc.w.toFixed(2)+((sc.trend||0)>.003?' ▲':(sc.trend||0)<-.003?' ▼':''))}}
    el('h3',null,'Supply & demand');const sup=Object.entries(Eco.sup).filter(([k,v])=>Math.abs(v-1)>.06).sort((a,b)=>b[1]-a[1]).slice(0,8);if(!sup.length)el('p','sm','Supply is normal across the city.');for(const[k,v]of sup)row(ITEMS[k].i+' '+ITEMS[k].n,(v>1?'scarce · ':'plentiful · ')+'price ×'+v.toFixed(2))}
  else if(t==='bank'){const ok=this.at;el('h3',null,'Bank account');row('Balance','$'+PD.bank);row('Cash on hand','$'+PD.money);row('Interest','1% daily (max $50)');
    if(!ok)el('p','sm','You can only deposit or withdraw at a bank counter or ATM.');
    for(const[lab,fn,av]of[['Deposit',n=>Eco.deposit(n),PD.money],['Withdraw',n=>Eco.withdraw(n),PD.bank]]){const d=row('<b>'+lab+'</b>',r=>{for(const n of[50,200,1000,'All'])btn(n==='All'?'All':'$'+n,()=>fn(n==='All'?av:n),r,!ok||av<=0)})}
    el('h3',null,'Bank transactions');for(const h of Eco.hist.filter(h=>h.acct==='bank').slice(0,12))row('<small>D'+(h.d+1)+'</small> '+h.l,(h.a>0?'+':'−')+'$'+Math.abs(h.a));
    const bs=Biz.owned();if(bs.length){el('h3',null,'Business accounts');for(const b of bs)row(bName(b),'till $'+Math.round(b.till))}}},
 drawBiz(el,btn,row){const O=Biz.owned();let b=this.b&&this.b.own?this.b:null;
  if(!b){const near=World.blds.filter(x=>Biz.can(x)&&Math.hypot(x.dx-Pl.x,x.dy-Pl.y)<420).slice(0,5);
   el('h3',null,'Your businesses ('+O.length+')');if(!O.length)el('p','sm','You own no businesses. Walk up to a shop, warehouse, factory or farmhouse door and choose “Buy business”.');
   for(const o of O){const p=Biz.perf(o);row('<b>'+bName(o)+'</b> <small>till $'+Math.round(o.till)+' · profit $'+p.profit+'/day</small>',r=>btn('Manage',()=>{this.b=o;},r))}
   if(near.length){el('h3',null,'For sale nearby');for(const x of near)row(bName(x)+(Biz.kind(x)!==bName(x)?' <small>('+Biz.kind(x)+')</small>':''),r=>btn('Buy $'+Eco.value(x),()=>Biz.buy(x),r,PD.money<Eco.value(x)))}return}
  const p=Biz.perf(b);btn('← All businesses',()=>{this.b=null},$('ecob'));el('h3',null,bName(b)+(Biz.kind(b)!==bName(b)?' – '+Biz.kind(b):''));
  row('Till (business account)','$'+Math.round(b.till));row('Yesterday: revenue / costs / profit','$'+p.rev+' / $'+p.exp+' / $'+p.profit);row('7-day profit','$'+p.p7);row('Value','$'+Eco.value(b));
  row('Money',r=>{btn('Collect $100',()=>Biz.collect(b,100),r);btn('Collect all',()=>Biz.collect(b,b.till),r);btn('Add $100',()=>Biz.fund(b,100),r);btn('Add $500',()=>Biz.fund(b,500),r)});
  if(b.ec==='retail'){row('Prices ×'+b.mk.toFixed(2),r=>{btn('−5%',()=>Biz.setMk(b,-.05),r);btn('+5%',()=>Biz.setMk(b,.05),r)});
   row('Stock',r=>{btn('Restock now',()=>Biz.restock(b),r);btn('Auto-restock: '+(b.auto?'ON':'OFF'),()=>{b.auto=!b.auto},r)});
   const st=Eco.stk(b);for(const id of BIZ[b.biz].s)row('<small>'+ITEMS[id].i+' '+ITEMS[id].n+' · '+st[id]+'/'+Math.ceil(b.tg[id]*(1+.25*b.up.st))+' · <b>$'+Eco.price(b,id)+'</b> (×'+((b.im&&b.im[id])||1).toFixed(2)+')</small>',r=>{btn('−',()=>Biz.setItem(b,id,-.05),r);btn('+',()=>Biz.setItem(b,id,.05),r)})}
  else row('Production','Output depends on staff, equipment and local wealth');
  el('h3',null,'Staff ('+b.emp.length+'/'+Biz.maxEmp(b)+')');for(let i=0;i<b.emp.length;i++){const e=b.emp[i];row(e.name+' <small>skill '+e.sk+' · $'+e.wage+'/day</small>',r=>btn('Dismiss',()=>Biz.fire(b,i),r))}
  Biz.cands(b).forEach((c,i)=>row('<small>Candidate:</small> '+c.name+' <small>skill '+c.sk+' · $'+c.wage+'/day</small>',r=>btn('Hire',()=>Biz.hire(b,i),r)));
  el('h3',null,'Upgrades');for(let k=0;k<4;k++){const u=Biz.UP[k];row('<b>'+u[1]+'</b> L'+b.up[u[0]]+'/'+Biz.MAXU+' <small>'+u[2]+'</small>',r=>btn(b.up[u[0]]>=Biz.MAXU?'Max':'$'+Biz.upCost(b,u[0]),()=>Biz.upgrade(b,u[0]),r,b.up[u[0]]>=Biz.MAXU))}
  row('Sell this business',r=>btn('Sell for $'+Biz.sellValue(b),()=>{Biz.sell(b);this.b=null},r))}};
/* ---------- HUD tracker, work bar, minigame ---------- */
function hideJobUI(){$('mg').style.display='none'}
Jobs.upUI=function(dt){this._u=(this._u||0)-dt;if(this._u>0)return;this._u=.12;const sh=this.shift,j=$('job'),wk=$('wk'),mg=$('mg');
 if(sh){const h=n=>{n=(n%24+24)%24;return(n|0)+':'+('0'+Math.floor((n%1)*60)).slice(-2)};j.style.display='block';j.innerHTML='<b>'+JB[sh.id].ic+' '+JB[sh.id].n+'</b> · $'+Math.round(sh.tot||0)+' · done '+sh.done+(sh.quota?'/'+sh.quota:'')+'<br>'+(sh.task?sh.task.label:'')+(sh.task&&sh.task.tl?' <i>⏱ '+Math.max(0,Math.ceil(sh.task.tl-sh.task.el))+'s</i>':'')+(this.carry?'<br>🎒 '+this.carry.l:'')}else j.style.display='none';
 if(Pl.work){wk.style.display='block';$('wkb').style.width=Math.min(100,Pl.work.t/Pl.work.d*100)+'%';$('wkt').textContent=Pl.work.l}else wk.style.display='none';
 const m=this.mg;if(m){mg.style.display='block';$('mgt').textContent=m.l+'  ('+m.n+'/'+m.r+')';$('mgz').style.left=(m.zone*100-9)+'%';$('mgp').style.left=(m.pos*100)+'%'}else if(mg.style.display!=='none')mg.style.display='none'};
