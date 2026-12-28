'use strict';
/* ===== ATM EXPANSION: builds on the existing bank (PD.bank, Eco.deposit/withdraw, Eco.log) and the existing ATMs.
   Using an ATM or bank counter shows Deposit, Withdraw, Transfer, History and Exit. The J menu's Bank tab stays view-only.
   Saved with the economy: Eco.bankLog (last 50 bank entries), Eco.sent (money sent per contact), Eco.atmQ (thank-you transfers on
   their way). Older saves simply do not have them yet, so always read them through Atm.data(). Nothing else is stored. */
const Atm={view:'home',busy:false,timer:null,msg:null,pick:null,amt:'',src:'ATM',LIMIT:50,BIG:500,
 data(){if(!Eco.bankLog)Eco.bankLog=Eco.hist.filter(h=>h.acct==='bank').slice(0,this.LIMIT);if(!Eco.sent)Eco.sent={};if(!Eco.atmQ)Eco.atmQ=[];return Eco},
 /* ---- contacts: story people you have met. from = the mission that has to be finished; off() = why they cannot be paid right now ---- */
 C:[['gus','Gus',3,f=>(f.ch4&&f.ch4.gusTrust==='refuse')||['wronged','saved'].includes(typeof SQ!=='undefined'&&SQ.S&&SQ.S.f.o35)?'No longer in touch':''],['rosa','Rosa',3],['dev','Dev',3],['maya','Maya',6,f=>f.mayaMissing?'Missing':''],['theo','Theo',7],['nia','Nia',15],['imani','Imani Okafor',21],['park','Det. Lena Park',23],['ellis','Ellis Rourke',31],['noah','Noah Reyes',34,f=>f.ch5&&f.ch5.noah==='cut'?'You cut ties':'']],
 contacts(){const S=(typeof Story!=='undefined'&&Story.S)||{},done=S.done||[],f=S.f||{},free=f.freeRoam||(f.ch5&&f.ch5.free);
  return this.C.map(([k,n,m,off])=>{let why=free||done.includes(m)?'':'Not met yet';if(!why&&off)why=off(f)||'';return{k,n,why}})},
 contact(k){return this.contacts().find(c=>c.k===k)},
 /* ---- money ---- */
 parse(s){const t=String(s==null?'':s).trim().replace(/^\$/,'').replace(/,/g,'');return/^\d{1,9}$/.test(t)&&+t>0?+t:0},
 /* returns '' when the transfer may go ahead, otherwise the reason */
 check(kind,n,k){if(!Number.isInteger(n)||n<=0)return'Enter a whole number of dollars above 0.';
  if(kind==='deposit')return n>Math.floor(PD.money)?'You only have $'+Math.floor(PD.money)+' in cash.':'';
  if(kind==='send'){const c=this.contact(k);if(!c)return'Choose a contact.';if(c.why)return c.n+' is not available: '+c.why.toLowerCase()+'.'}
  return n>Math.floor(PD.bank)?'Insufficient funds. Your balance is $'+Math.floor(PD.bank)+'.':''},
 /* does the transaction at once; returns {ok,text} */
 run(kind,n,k){const e=this.check(kind,n,k);if(e)return{ok:false,text:e};this.data();
  if(kind==='deposit')return Eco.deposit(n)?{ok:true,text:'Deposited $'+n+'.'}:{ok:false,text:'The deposit failed.'};
  if(kind==='withdraw')return Eco.withdraw(n)?{ok:true,text:'Withdrew $'+n+'.'}:{ok:false,text:'The withdrawal failed.'};
  const c=this.contact(k);PD.bank-=n;Eco.log(-n,'Transfer to '+c.n,'bank');Eco.sent[k]=(Eco.sent[k]||0)+n;
  /* friends send a small thank-you (a tenth, never more than $200) a day or two later; one on the way per person */
  const back=Math.min(200,Math.floor(n*.1));if(back>0&&!Eco.atmQ.some(q=>q.k===k))Eco.atmQ.push({k,n:c.n,a:back,due:absT()+24+(n%24)});
  toast('Sent $'+n+' to '+c.n);return{ok:true,text:'Transfer complete: $'+n+' sent to '+c.n+'.'}},
 tick(){const q=Eco.atmQ;if(!q||!q.length||state!=='play')return;const now=absT();for(let i=q.length-1;i>=0;i--)if(now>=q[i].due){const t=q.splice(i,1)[0];this.data();PD.bank+=t.a;Eco.log(t.a,'Transfer from '+t.n+': thank you','bank');toast('💸 '+t.n+' sent you $'+t.a+' as a thank-you')}},
 /* ---- screen ---- */
 reset(){clearTimeout(this.timer);this.busy=false;this.view='home';this.msg=null;this.pick=null;this.amt=''},
 go(v){if(this.busy)return;this.view=v;this.msg=null;this.amt='';if(v!=='confirm'&&v!=='send')this.pick=v==='transfer'?null:this.pick;Eco.ui.draw()},
 /* one transaction at a time: the buttons are locked while the machine works */
 submit(kind,n,k){if(this.busy)return;const r=this.run(kind,n,k);if(!r.ok){this.msg=r;Eco.ui.draw();return}
  this.busy=true;this.msg=null;this.amt='';Eco.ui.draw();try{if(typeof Cmb!=='undefined')Cmb.sfx('empty')}catch(e){}
  this.timer=setTimeout(()=>{this.busy=false;this.view='home';this.pick=null;this.msg=r;if(state==='eco')Eco.ui.draw()},900)},
 type(h){const l=h.l||'';return/^Deposit/.test(l)?'Deposit':/^Withdrawal/.test(l)?'Withdrawal':/^Transfer to/.test(l)?'Sent':/^Transfer from/.test(l)?'Received':h.a>0?'Received':'Payment'},
 el(tag,cls,text,p){const x=document.createElement(tag);if(cls)x.className=cls;if(text!=null)x.textContent=text;(p||$('ecob')).appendChild(x);return x},
 row(label,value,p){const d=this.el('div','row',null,p);d.style.width='560px';this.el('span',null,label,d);if(value!=null)this.el('b',null,value,d);return d},
 btn(text,f,p,dis){const b=this.el('button','bsm',text,p);b.disabled=!!dis||this.busy;b.onclick=()=>{if(!this.busy)f()};return b},
 balances(){this.row('Bank balance','$'+PD.bank);this.row('Cash','$'+PD.money);this.row('Total available','$'+(PD.bank+PD.money))},
 history(max){const L=this.data().bankLog;this.el('h3',null,'Transaction history');if(!L.length){this.el('p','sm','No bank transactions yet.');return}
  for(const h of L.slice(0,max))this.row('Day '+(h.d+1)+' · '+this.type(h)+' · '+h.l,(h.a>0?'+':'−')+'$'+Math.abs(h.a))},
 bar(p){const d=this.el('div','atmbar',null,p);return d},
 draw(){const R=$('ecob');R.innerHTML='';const bar=()=>this.bar(R);
  if(this.busy){this.el('h3',null,this.src);this.el('p','sm','Processing your transaction, please wait...');const w=this.el('div','atmproc',null,R);this.el('i',null,null,w);return}
  if(this.msg){const p=this.el('p','sm',(this.msg.ok?'✔ ':'✖ ')+this.msg.text);p.style.color=this.msg.ok?'#7be07b':'#ff8a8a';p.style.fontWeight='bold'}
  const v=this.view;
  if(v==='home'){this.balances();const b=bar();this.btn('Deposit',()=>this.go('deposit'),b);this.btn('Withdraw',()=>this.go('withdraw'),b);this.btn('Transfer',()=>this.go('transfer'),b);this.btn('History',()=>this.go('history'),b);this.btn('Exit',()=>show('play'),b)}
  else if(v==='history'){this.history(this.LIMIT);this.btn('← Back',()=>this.go('home'),bar())}
  else if(v==='deposit'||v==='withdraw'){const dep=v==='deposit',have=Math.floor(dep?PD.money:PD.bank);this.el('h3',null,dep?'Deposit cash':'Withdraw cash');this.balances();
   const q=bar();for(const n of[50,200,1000])this.btn('$'+n,()=>this.submit(v,n),q,have<n);this.btn('All ($'+have+')',()=>this.submit(v,have),q,have<=0);
   this.entry(dep?'Deposit':'Withdraw',n=>this.submit(v,n));this.btn('← Back',()=>this.go('home'),bar())}
  else if(v==='transfer'){this.el('h3',null,'Send money to');this.row('Bank balance','$'+PD.bank);
   for(const c of this.contacts()){const sent=(Eco.sent||{})[c.k],d=this.row(c.n+(c.why?' ('+c.why+')':sent?' · sent so far $'+sent:''),null);this.btn(c.why?'🔒':'Select',()=>{this.pick=c.k;this.go('send')},d,!!c.why)}
   this.btn('← Back',()=>this.go('home'),bar())}
  else if(v==='send'){const c=this.contact(this.pick);if(!c||c.why){this.go('transfer');return}this.el('h3',null,'Send money to '+c.n);this.row('Bank balance','$'+PD.bank);
   this.entry('Continue',n=>{const e=this.check('send',n,c.k);if(e){this.msg={ok:false,text:e};Eco.ui.draw();return}this.n=n;this.go('confirm')});this.btn('← Back',()=>this.go('transfer'),bar())}
  else if(v==='confirm'){const c=this.contact(this.pick),n=this.n;if(!c){this.go('transfer');return}this.el('h3',null,'Confirm transfer');this.row('To',c.n);this.row('Amount','$'+n);this.row('Balance afterwards','$'+(PD.bank-n));
   if(n>=this.BIG||n>PD.bank/2){const w=this.el('p','sm','⚠ Large transfer'+(n>PD.bank/2?': this is more than half of your balance':'')+'. Money sent cannot be taken back.');w.style.color='#ffd23f'}
   const b=bar();this.btn('Confirm',()=>this.submit('send',n,c.k),b);this.btn('Cancel',()=>this.go('transfer'),b)}},
 /* a box for typing any amount; Enter presses the button */
 entry(label,f){const d=this.bar($('ecob')),i=this.el('input','atmin',null,d);i.type='text';i.inputMode='numeric';i.placeholder='Amount';i.maxLength=11;i.value=this.amt;
  const go=()=>{if(this.busy)return;const n=this.parse(i.value);this.amt=i.value;if(!n){this.msg={ok:false,text:'Invalid amount. Enter a whole number of dollars above 0.'};Eco.ui.draw();return}f(n)};
  i.oninput=()=>{this.amt=i.value};i.onkeydown=e=>{if(e.key==='Escape')return;e.stopPropagation();if(e.key==='Enter'&&!e.repeat)go()};this.btn(label,go,d)}};
/* using an ATM or a bank counter is the only way to move money; every other way into the menu is view-only */
{const oo=Eco.ui.open;Eco.ui.open=function(tab,b){this.at=false;Atm.reset();Atm.src=Atm.next||'Bank counter';Atm.next=null;return oo.call(this,tab,b)}}
{const od=Eco.ui.draw;Eco.ui.draw=function(){od.apply(this,arguments);const atm=this.tab==='bank'&&this.at,h=$('eco').querySelector('h2'),T=$('ecot');
 h.textContent=atm?Atm.src:'Jobs & Economy';T.style.display=atm?'none':'';
 if(atm)Atm.draw();else if(this.tab==='bank'){Atm.data();$('ecob').innerHTML='';Atm.el('h3',null,'Bank account');Atm.balances();Atm.row('Interest','1% daily (max $50)');Atm.el('p','sm','Use an ATM or a bank counter to deposit, withdraw or send money.');Atm.history(15);const bs=Biz.owned();if(bs.length){Atm.el('h3',null,'Business accounts');for(const b of bs)Atm.row(bName(b),'till $'+Math.round(b.till))}}}}
{const oa=AC.atm;AC.atm=o=>{const r=oa(o),f=r.a[0][2];r.a[0]=E_('Use ATM',()=>{Atm.next='ATM';f()});return r}}
{const ol=Eco.log;Eco.log=function(a,l,acct,xfer){const r=ol.apply(this,arguments);if(acct==='bank'){if(!this.bankLog)this.bankLog=this.hist.filter(h=>h.acct==='bank').slice(0,Atm.LIMIT);else{this.bankLog.unshift({a,l,acct:'bank',d:Ev.day,t:Env.t});if(this.bankLog.length>Atm.LIMIT)this.bankLog.length=Atm.LIMIT}}return r}}
{const or=Eco.reset;Eco.reset=function(){or.apply(this,arguments);this.bankLog=[];this.sent={};this.atmQ=[]}}
{const ob=Eco.baseline;Eco.baseline=function(){const r=ob&&ob.apply(this,arguments);this.bankLog=[];this.sent={};this.atmQ=[];return r}}
{const ou=Legal.update;Legal.update=function(dt){try{Atm.tick()}catch(e){console.warn('atm',e)}return ou.apply(this,arguments)}}
