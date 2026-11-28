'use strict';
/* ===== HOUSING: rent or buy a home, monthly rent/utilities (rising 3.3%/month), deposit, eviction, sleeping + stash at home ===== */
const HT={House:{n:'House',p:9000,r:520,u:62},Cabin:{n:'Cabin',p:5200,r:300,u:40},Farmhouse:{n:'Farmhouse',p:11500,r:640,u:78},Apartments:{n:'Apartment',p:6200,r:360,u:46}};
const Housing={on:false,S:null,wp:null,
 gen(){this.on=true;this.wp=null;this.S={home:null,stash:[],log:[]};
  for(const b of World.blds){b.list=0;if(!HT[b.n]||b.hq||b.fac||b.dx==null)continue;b.list=(b.n==='Apartments'||b.ab||hash(b.x,b.y,55)<.3)?1:0}
  this.signs()},
 signs(){for(const b of World.blds){if(!b.list||b.hsn)continue;const x=b.dx+(b.n==='Apartments'?-22:20),y=b.dy+8;if(Disc.free(x,y,10,8)){World.addProp('hsign',x,y,b.ab?1:0);b.hsn=1}}},
 /* ---------- prices ---------- */
 wf(b){return Eco.siteCond(b.site).w},
 val(b){return Math.round(HT[b.n].p*this.wf(b)*Eco.ci()*((b.ab||b.fx)?.45:1)/50)*50},
 rent(b){return Math.round(HT[b.n].r*this.wf(b)*Eco.ci()/5)*5},
 util(b){return Math.round(HT[b.n].u*this.wf(b)*Eco.ci())},
 charge(h){return h.type==='rent'?this.rent(h.b):this.util(h.b)},
 funds(){return PD.money+PD.bank},
 pay(n,l){n=Math.round(n);if(this.funds()<n)return false;let rest=n;const fb=Math.min(PD.bank,rest);if(fb>0){Eco.bankPay(fb,l);rest-=fb}if(rest>0)Eco.q(-rest,l);return true},
 can(b){return this.on&&b&&(b.list||(this.S.home&&this.S.home.b===b))},
 mine(b){const h=this.S&&this.S.home;return !!(h&&h.b===b&&!h.cut)},
 siteName(b){return World.sites[b.site].n},
 /* ---------- dialogue ---------- */
 open(b){Dlg.d=null;Dlg.title='🏠 '+HT[b.n].n+' · '+this.siteName(b);Dlg.go(this.menu(b));show('dlg')},
 menu(b){const h=this.S.home,own=h&&h.b===b,T=HT[b.n],ok=['OK',()=>null],again=['Back',()=>this.menu(b)];
  let t=T.n+' in '+this.siteName(b)+(b.ab?' (boarded-up fixer-upper)':'')+'.\n';
  if(own){const d=h.due-Ev.day;t+=h.type==='rent'?'You rent this home. Rent $'+this.charge(h)+' a month, next due in '+Math.max(0,d)+' day(s). Deposit held: $'+h.dep+'.':'You own this home (worth about $'+this.sell(b)+' if sold). Utilities $'+this.charge(h)+' a month, next due in '+Math.max(0,d)+' day(s).';if(h.cut)t+='\nBills are overdue: the bed and stash are unavailable.';
   return N(t,['Move out / sell…',()=>this.leaveNode(b,again)],ok)}
  if(!b.ab)t+='For rent: $'+this.rent(b)+' a month (deposit $'+this.rent(b)+').\n';t+='For sale: $'+this.val(b)+'.\nRents, utilities and prices rise about 3.3% every month.';
  if(h)return N(t+'\n\nYou already have a home ('+bName(h.b)+'). End it first in the Economy menu (J > Home).',ok);
  const c=[];if(!b.ab)c.push(['Rent ($'+this.rent(b)+'/month)',()=>this.rentNode(b,again)]);c.push(['Buy ($'+this.val(b)+')',()=>this.buyNode(b,again)],['Not now',()=>null]);return N(t,...c)},
 rentNode(b,back){const r=this.rent(b);return N('Move in today for $'+(2*r)+': deposit $'+r+' (refunded when you move out properly) plus the first month $'+r+'.\nRent is taken from your bank (then cash) every 30 days. Miss it for 5 days and you are evicted and lose the deposit.\nYou have $'+PD.money+' cash and $'+PD.bank+' in the bank.',['Sign the lease',()=>this.rentIt(b,back)],back)},
 rentIt(b,back){const r=this.rent(b);if(!this.pay(2*r,'Housing: deposit and first month'))return N('You need $'+(2*r)+' in cash and bank combined.',back);
  this.S.home={b,type:'rent',dep:r,due:Ev.day+30,late:-1,since:Ev.day};b.lock=0;this.log('Rented '+bName(b)+' for $'+r+'/month');toast('🏠 You rented a '+HT[b.n].n.toLowerCase()+' in '+this.siteName(b));return N('Keys are yours. Go inside, sleep in the bed and use the stash chest. Next rent is due on day '+(Ev.day+31)+'.',['OK',()=>null])},
 buyNode(b,back){const p=this.val(b);return N('Buy for $'+p+'?'+(b.ab?'\nThe boarded-up windows will be cleared and the house is yours.':'')+'\nYou own it outright. You only pay utilities (about $'+this.util(b)+' a month). You can sell it later for about 90% of its value at the time.\nYou have $'+PD.money+' cash and $'+PD.bank+' in the bank.',['Buy it',()=>this.buyIt(b,back)],back)},
 buyIt(b,back){const p=this.val(b);if(!this.pay(p,'Housing: bought a home'))return N('You need $'+p+' in cash and bank combined.',back);
  if(b.ab){b.ab=0;b.hsn=1;b.fx=1}b.lock=0;b.list=0;this.S.home={b,type:'own',paid:p,due:Ev.day+30,late:-1,since:Ev.day};this.log('Bought '+bName(b)+' for $'+p);toast('🏠 You bought a '+HT[b.n].n.toLowerCase()+' in '+this.siteName(b)+'!');return N('Congratulations. It is yours.',['OK',()=>null])},
 sell(b){return Math.round(this.val(b)*.9/50)*50},
 leaveNode(b,back){const h=this.S.home;if(h.type==='rent')return N('Move out? You get your $'+h.dep+' deposit back'+(h.late>=0?' minus nothing, but you still owe the overdue rent':'')+'.',['Move out',()=>{this.end(true);return N('You hand back the keys. Your stash was moved to your inventory where it fits.',['OK',()=>null])}],back);
  return N('Sell for about $'+this.sell(b)+' (paid into your bank)?',['Sell the home',()=>{this.end(true);return N('Sold. The money is in your bank.',['OK',()=>null])}],back)},
 end(good,why){const h=this.S.home;if(!h)return;const b=h.b;if(good){if(h.type==='rent'&&h.dep>0)Eco.earn(h.dep,'Housing: deposit refund',true);else if(h.type==='own'){const s=this.sell(b);Eco.earn(s,'Housing: sold a home',true)}}
  this.S.home=null;b.list=1;b.lock=b.sd>.5?1:0;this.stashBack();this.log((why||(good?'Moved out of ':'Lost '))+bName(b));if(Pl.in===b&&why)toast('You must leave: you no longer live here.')},
 stashBack(){const L=this.S.stash.slice();this.S.stash=[];let lost=0;for(const s of L){if(!addItem(s.id,s.n))lost+=s.n}if(lost)toast('Some stash items did not fit and were lost.')},
 log(t){this.S.log.unshift({d:Ev.day,t});if(this.S.log.length>12)this.S.log.pop()},
 /* ---------- monthly bills ---------- */
 dayTick(){if(!this.on||!this.S||!this.S.home)return;const h=this.S.home,d=Ev.day,rent=h.type==='rent';
  if(h.due-d===3)toast('🏠 '+(rent?'Rent':'Utilities')+' due in 3 days: about $'+this.charge(h));
  if(d>=h.due){const amt=this.charge(h);
   if(this.pay(amt,rent?'Housing: rent':'Housing: utilities')){h.due+=30;h.late=-1;h.cut=0;toast('🏠 Paid '+(rent?'rent':'utilities')+' $'+amt)}
   else{if(h.late<0){h.late=d;toast('⚠ You cannot pay $'+amt+' for your home. You have 5 days.')}
    else if(rent&&d-h.late>=5){this.log('Evicted from '+bName(h.b));h.dep=0;this.end(false,'Evicted from ');toast('🚪 You were evicted for unpaid rent. The deposit is lost.')}
    else if(!rent){h.cut=1;if(d-h.late>=60){this.log('Home repossessed');this.end(false,'Repossessed: ');toast('🏚 Your home was repossessed for unpaid utilities.')}}}}},
 /* ---------- stash ---------- */
 stashOpen(){const S=this.S;if(!this.mine(Pl.in)){toast('You cannot use the stash right now.');return}Dlg.d=null;Dlg.title='🧰 Home stash ('+S.stash.length+'/18)';Dlg.go(this.stashNode());show('dlg')},
 stashNode(){const S=this.S,back=['Back',()=>this.stashNode()];return N('Your stash chest keeps your things safe at home.',['Take items out',()=>this.takeNode()],['Put items in',()=>this.putNode()],['Close',()=>null])},
 takeNode(){const S=this.S,c=[];S.stash.slice(0,9).forEach((s,i)=>c.push([ITEMS[s.id].i+' '+ITEMS[s.id].n+' ×'+s.n,()=>{if(!addItem(s.id,s.n))return N('Your inventory is full.',['Back',()=>this.takeNode()]);S.stash.splice(S.stash.indexOf(s),1);return this.takeNode()}]));
  c.push(['Back',()=>this.stashNode()]);return N(S.stash.length?'Take what? (first 9 shown)':'The stash is empty.',...c)},
 putNode(){const S=this.S,c=[],seen=[];PD.inv.forEach((s,i)=>{if(s&&c.length<9)c.push([ITEMS[s.id].i+' '+ITEMS[s.id].n+' ×'+s.n,()=>{if(S.stash.length>=18&&!S.stash.some(q=>q.id===s.id))return N('The stash is full.',['Back',()=>this.putNode()]);const m=S.stash.find(q=>q.id===s.id);if(m)m.n+=s.n;else S.stash.push({id:s.id,n:s.n});PD.inv[i]=null;invChanged();return this.putNode()}])});
  c.push(['Back',()=>this.stashNode()]);return N(c.length>1?'Store what? (first 9 shown)':'You are carrying nothing to store.',...c)},
 /* ---------- Economy menu tab ---------- */
 ui(el,row,btn){const S=this.S,h=S.home;
  if(h){const b=h.b,d=h.due-Ev.day;el('h3',null,'Your home');
   row('🏠 <b>'+bName(b)+'</b> <small>('+HT[b.n].n+' in '+this.siteName(b)+')</small>',h.type==='rent'?'Rented':'Owned');
   row(h.type==='rent'?'Rent (rises 3.3% a month)':'Utilities (rise 3.3% a month)','$'+this.charge(h)+' / 30 days');
   row('Next payment',(d<=0?'due now':'in '+d+' day(s)')+(h.late>=0?' <span style="color:#e66">OVERDUE</span>':''));
   if(h.type==='rent')row('Deposit held','$'+h.dep);else row('Estimated sale value','$'+this.sell(b));
   row('Stash','<small>'+(S.stash.length?S.stash.map(s=>ITEMS[s.id].i+'×'+s.n).join(' '):'empty')+'</small>');
   row('',r=>{btn('Mark on map',()=>{Housing.wp=[b.dx,b.dy]},r);btn(h.type==='rent'?'Move out':'Sell home',()=>{Housing.end(true)},r)})}
  else el('p','sm','You do not have a home. Look for "For rent / sale" signs outside houses and apartments, or check the listings below. Stand at the door and press R.');
  el('h3',null,'Homes for rent / sale near you');
  const L=World.blds.filter(b=>b.list&&b.dx!=null&&b!==(h&&h.b)).sort((p,q)=>Math.hypot(p.dx-Pl.x,p.dy-Pl.y)-Math.hypot(q.dx-Pl.x,q.dy-Pl.y)).slice(0,6);
  for(const b of L)row('<b>'+HT[b.n].n+'</b> <small>'+this.siteName(b)+(b.ab?' · fixer-upper':'')+' · '+(Math.hypot(b.dx-Pl.x,b.dy-Pl.y)/TS|0)+' tiles</small><br><small>'+(b.ab?'':'Rent $'+this.rent(b)+'/mo · ')+'Buy $'+this.val(b)+'</small>',r=>btn('Waypoint',()=>{Housing.wp=[b.dx,b.dy]},r));
  if(this.wp)row('Waypoint set',r=>btn('Clear',()=>{Housing.wp=null},r));
  if(S.log.length){el('h3',null,'History');S.log.slice(0,5).forEach(x=>row('<small>Day '+(x.d+1)+': '+x.t+'</small>',''))}}};
{const jt=Jobs.targets;Jobs.targets=function(){const a=jt.call(this);const w=Housing.on&&Housing.wp;if(w){if(Math.hypot(Pl.x-w[0],Pl.y-w[1])<36)Housing.wp=null;else a.push([w[0],w[1],'Home'])}return a}}
/* ---------- art: yard sign and stash chest ---------- */
Object.assign(HB,{hsign:[2,2]});
DR.hsign=(g,o)=>{const x=Math.round(o.x),y=Math.round(o.y);Q(g,'rgba(0,0,0,.25)',x-6,y-1,12,2);Q(g,'#6a4a2a',x-1,y-12,2,12);Q(g,'#fff',x-8,y-18,16,8);Q(g,o.v?'#c0463a':'#3a8a4a',x-8,y-18,16,2);g.fillStyle='#222';g.font='5px sans-serif';g.textAlign='center';g.fillText(o.v?'SALE':'RENT',x,y-10)};
IO.stash=(g,o)=>{const x=o.x,y=o.y;Q(g,'rgba(0,0,0,.25)',x,y+o.h-2,o.w,2);Q(g,'#6a4a2a',x,y+3,o.w,o.h-3);Q(g,'#8a6a3a',x,y,o.w,5);Q(g,'#3a2a1a',x,y+5,o.w,1);Q(g,'#d4b84a',x+o.w/2-1,y+5,3,4)};
IA.stash=o=>({n:'Stash chest',a:[E_('Open stash',()=>Housing.stashOpen())]});
