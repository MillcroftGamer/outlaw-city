'use strict';
/* ===== BUSINESS OWNERSHIP: buy, stock, price, staff, upgrade, collect, sell. The hourly/daily simulation lives in Eco. ===== */
const Biz={MAXU:3,
 reset(){},
 owned(){return World.blds.filter(b=>b.own)},
 can(b){return b&&b.ec&&!b.own&&!b.ab&&!b.fac},
 kind(b){return b.ec==='retail'?(BIZ[b.biz]?BIZ[b.biz].n||b.biz:'Shop'):b.n},
 buy(b){if(!this.can(b))return toast('This is not for sale.');const c=Eco.value(b);if(PD.money<c)return toast('You need $'+c+' in cash to buy this business.');
  Eco.ctx='Business: bought '+bName(b);PD.money-=c;Eco.ctx=null;b.own=true;b.emp=[];b.mk=1;b.auto=false;b.till=Math.max(b.till||0,150);b.closed=0;b.str=0;Eco.stk(b);
  Eco.say('You bought '+bName(b)+' for $'+c+'. Hire staff and stock the shelves!');Jobs.chk();return true},
 sellValue(b){return Math.round(Eco.value(b)*.8+(b.up.st+b.up.mk+b.up.sl+b.up.eq)*300)},
 sell(b){if(!b.own)return;const v=this.sellValue(b),t=Math.round(b.till||0);b.own=null;b.emp=[];b.till=Math.max(100,0);b.auto=false;b.mk=1;b.im=null;Eco.q(v+t,'Business: sold '+bName(b));toast('Sold '+bName(b)+' for $'+v+(t?' (+$'+t+' till)':''));return true},
 /* pricing & stock */
 setMk(b,d){b.mk=Math.max(.7,Math.min(1.6,Math.round((b.mk+d)*100)/100));return b.mk},
 restock(b){if(b.ec!=='retail')return toast('This business produces goods itself.');Eco.stk(b);let cost=0,n=0;
  for(const id of BIZ[b.biz].s){const tg=Math.ceil(b.tg[id]*(1+.25*b.up.st)),u=Eco.wholesale(b,id);while(b.stk[id]<tg&&b.till>=u){b.till-=u;cost+=u;b.stk[id]++;n++}}
  toast(n?'Restocked '+n+' items for $'+Math.round(cost):'Nothing to restock (or the till is empty).');return n},
 setItem(b,id,d){b.im=b.im||{};b.im[id]=Math.max(.6,Math.min(1.8,Math.round(((b.im[id]||1)+d)*100)/100));return b.im[id]},
 desk(b){const f=Int.free(26,14);if(f)Int.o.push({k:'mgmt',x:f[0],y:f[1],w:26,h:14,name:'Manager\'s Desk'})},
 /* till <-> purse */
 collect(b,n){n=Math.min(Math.round(n),Math.floor(b.till));if(n<=0)return toast('Nothing to collect.');b.till-=n;Eco.q(n,'Business: profit from '+bName(b));return n},
 fund(b,n){n=Math.min(Math.round(n),PD.money);if(n<=0)return toast('No cash to put in.');Eco.ctx='#x';PD.money-=n;Eco.ctx=null;b.till+=n;Eco.log(-n,'Business funding: '+bName(b),'cash',true);toast('Moved $'+n+' into the till.');return n},
 /* staff */
 cands(b){if(!b.cd||b.cdd!==Ev.day){b.cdd=Ev.day;b.cd=[0,1,2].map(()=>{const sk=Math.round((.4+NPC.rn()*.9)*100)/100;return{name:NPC.rn()<.5?FN[NPC.rn()*FN.length|0]+' '+LNM[NPC.rn()*LNM.length|0]:FN[NPC.rn()*FN.length|0]+' '+LNM[NPC.rn()*LNM.length|0],sk,wage:Math.round(14+sk*22)}})}return b.cd},
 maxEmp(b){return 2+b.up.sl},
 hire(b,i){const c=this.cands(b)[i];if(!c)return;if(b.emp.length>=this.maxEmp(b))return toast('Staff room is full – upgrade it for more staff.');b.emp.push({name:c.name,sk:c.sk,wage:c.wage,unpaid:0});b.cd.splice(i,1);toast('Hired '+c.name+' ($'+c.wage+'/day).');return true},
 fire(b,i){const e=b.emp[i];if(!e)return;b.emp.splice(i,1);toast(e.name+' was let go.')},
 /* upgrades: 0 storage, 1 marketing, 2 staff room, 3 equipment */
 UP:[['st','Storage','Hold 25% more stock per level'],['mk','Marketing','More customers per level'],['sl','Staff room','+1 staff slot, comfier workers'],['eq','Equipment','Cheaper wholesale (-5%/level)']],
 upCost(b,k){return 700*(b.up[k]+1)},
 upgrade(b,k){if(b.up[k]>=this.MAXU)return toast('Already at maximum level.');const c=this.upCost(b,k);if(!Eco.spend(c,'Business: upgrade '+bName(b)))return;b.up[k]++;toast('Upgraded! Level '+b.up[k]);return true},
 /* performance */
 perf(b){const h=b.h7||[],r=h.reduce((a,x)=>a+x.r,0),e=h.reduce((a,x)=>a+x.e,0);return{rev:b.lastRev|0,exp:b.lastExp|0,profit:(b.lastRev|0)-(b.lastExp|0),r7:r,e7:e,p7:r-e,h}},
 /* daily: owner XP from profit, auto-closing warnings */
 dayTick(){let tot=0;for(const b of this.owned()){const p=(b.lastRev|0)-(b.lastExp|0);if(p>0){tot+=p;Jobs.addXp('owner',Math.min(40,6+Math.round(p/12)))}
   if(b.till<20&&!b.warn){b.warn=1;toast('⚠ '+bName(b)+' is almost out of money!')}else if(b.till>=60)b.warn=0}
  if(tot)Jobs.st.kinds.profit=(Jobs.st.kinds.profit|0)+tot}};
