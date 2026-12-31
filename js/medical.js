'use strict';
/* ===== HOSPITALS & MEDICAL: seven facilities fitted into houses that are not homes, staff and patients, health
   conditions on top of the existing HP, treatment, appointments, insurance, pharmacy, ambulances, medical careers
   and a phone app. Saved in MDS.S (root 'Medical'). */
const MDS={S:null};
/* ---------- supplies (p is the shop price; selling back is always lower) ---------- */
{const A=(id,n,i,p,d,x)=>{ITEMS[id]=Object.assign({id,n,i,c:'#e8f0f8',type:'food',cat:'medical',max:5,p,d},x)};
 A('woundkit','Wound-Care Kit','🩹',18,'Cleans and covers a wound. Restores 10 HP and clears an Open Wound.',{heal:10,cures:'wound'});
 A('splint','Support Splint','🦴',22,'Straps up a sprain so you can walk properly again.',{cures:'sprain'});
 A('rehydrate','Rehydration Drink','🧴',14,'Settles a stomach bug and quenches thirst.',{th:30,cures:'stomach'});
 A('recpack','Recovery Pack','🎒',30,'Snacks and supplies for getting back on your feet. +25 HP, +30 stamina.',{heal:25,st:30});
 ITEMS.bandage.cures='wound';
 BIZ.medical.s.push('woundkit','splint','rehydrate')}
/* ---------- conditions. They sit on top of HP; there is no second health bar ---------- */
const MCOND={
 wound:{n:'Open Wound',d:'Your health does not recover on its own.',h:24,noRegen:1},
 sprain:{n:'Sprain',d:'You walk slower.',h:36,spd:.85},
 fracture:{n:'Broken Bone',d:'Much slower, and no natural recovery.',h:96,spd:.75,noRegen:1,serious:1},
 stomach:{n:'Stomach Bug',d:'Health comes back at half speed.',h:18,regen:.5}};
/* ---------- services. cures = conditions treated; heal = HP given ---------- */
const MTREAT={
 check:{n:'Check-up',dep:'General Practice',c:25,heal:5,cures:[],t:.5,rec:'Results straight away.'},
 general:{n:'General Treatment',dep:'General Practice',c:45,heal:40,cures:['wound','sprain','stomach'],t:1,rec:'Wounds, sprains and stomach bugs cleared.'},
 emergency:{n:'Emergency Care',dep:'Emergency Department',c:95,heal:999,cures:['wound','sprain','stomach','fracture'],t:1.5,rec:'Full health. A broken bone is set and heals over a day.'},
 surgery:{n:'Surgery',dep:'Surgery & Trauma',c:170,heal:999,cures:['wound','sprain','stomach','fracture'],t:3,rec:'Full health. A broken bone is repaired at once.'},
 follow:{n:'Follow-up',dep:'Outpatients',c:15,heal:25,cures:[],recover:1,t:.5,rec:'Signs off anything still healing.'}};
/* insurance: share paid at public and private facilities, and the most it pays out in one week */
const MPLAN={basic:{n:'Basic',w:35,pub:.4,priv:0,cap:150},plus:{n:'Plus',w:80,pub:.65,priv:.35,cap:400},premium:{n:'Premium',w:150,pub:.8,priv:.65,cap:900}};
/* ---------- the seven facilities ---------- */
const MFAC=[
 {t:'central',n:'St. Aldric General Hospital',kind:'Central hospital',size:[24,14],m:1.1,wait:20,hrs:[0,24],roof:'#8a2a2a',wall:'#e8ecf0',floor:'tile',col:'#c8281e',
  svc:['check','general','emergency','surgery','follow'],rooms:['EXAM','OFFICE','EMERGENCY','SURGERY','WARD','STAFF ONLY'],amb:2,pharm:1,staff:['recep','doctor','doctor','nurse','nurse','surgeon','admin','pharmacist','medic']},
 {t:'district',n:'Northside District Hospital',kind:'District hospital',size:[20,13],m:1,wait:15,hrs:[0,24],roof:'#2a5a8a',wall:'#dce6ee',floor:'tile',col:'#2a6ab0',
  svc:['check','general','emergency','follow'],rooms:['EXAM','EMERGENCY','WARD','STAFF ONLY'],amb:1,pharm:1,staff:['recep','doctor','nurse','nurse','pharmacist','medic']},
 {t:'district',n:'Eastbank District Hospital',kind:'District hospital',size:[20,13],m:1,wait:15,hrs:[0,24],roof:'#2a6a6a',wall:'#e0e8e4',floor:'tile',col:'#1f8a8a',
  svc:['check','general','emergency','follow'],rooms:['EXAM','WARD','EMERGENCY','STAFF ONLY'],amb:1,pharm:1,staff:['recep','doctor','nurse','nurse','pharmacist']},
 {t:'clinic',n:'Willow Community Clinic',kind:'Community clinic',size:[15,11],m:.75,wait:12,hrs:[8,18],roof:'#3a7a4a',wall:'#e8e4d0',floor:'wood',col:'#3a8a4a',
  svc:['check','general','follow'],rooms:['EXAM','WARD','STAFF ONLY'],pharm:1,staff:['recep','doctor','nurse']},
 {t:'clinic',n:'Harbour Street Clinic',kind:'Community clinic',size:[15,11],m:.8,wait:12,hrs:[9,20],roof:'#5a6a3a',wall:'#e4e0d4',floor:'tile',col:'#6a8a2a',
  svc:['check','general','follow'],rooms:['EXAM','EXAM 2','STAFF ONLY'],staff:['recep','doctor','nurse']},
 {t:'private',n:'Silverleaf Private Medical',kind:'Private medical centre',size:[17,12],m:1.8,wait:5,hrs:[8,20],priv:1,roof:'#4a4a6a',wall:'#efe8dc',floor:'carpet',col:'#7a5ac0',
  svc:['check','general','follow','surgery'],rooms:['EXAM','OFFICE','SURGERY','STAFF ONLY'],pharm:1,staff:['recep','doctor','nurse','admin','surgeon']},
 {t:'emergency',n:'Rapid Care Emergency Centre',kind:'Emergency facility',size:[17,12],m:1.2,wait:9,hrs:[0,24],roof:'#a83a1a',wall:'#f0e4d8',floor:'conc',col:'#e0641e',
  svc:['emergency','follow'],rooms:['EMERGENCY','TRIAGE','WARD','STAFF ONLY'],amb:2,staff:['recep','doctor','nurse','medic','medic']}];
const MNAMES=['Ada Okafor','Ben Lindqvist','Carmen Ruiz','Dev Patel','Elin Novak','Femi Adeyemi','Grace Lam','Hugo Brandt','Iris Kowalski','Jonah Mbeki','Kira Santos','Liam Farouk','Mei Tanaka','Noor Haddad','Owen Price','Priya Nair','Rafael Costa','Sana Iqbal','Theo Marsh','Uma Reyes','Viktor Hale','Wren Castillo','Yusuf Demir','Zoe Ferrand'];
const MROLE={recep:{n:'Receptionist',sc:'#4a8a8a'},doctor:{n:'Doctor',sc:'#f4f6f8'},nurse:{n:'Nurse',sc:'#3a9ad0'},surgeon:{n:'Surgeon',sc:'#2a8a5a'},admin:{n:'Administrator',sc:'#5a4a6a'},pharmacist:{n:'Pharmacist',sc:'#e8f0e8'},medic:{n:'Paramedic',sc:'#d8b020'}};
const MPERS=['calm','cheerful','brisk','dry'];
const MSAY={
 recep:{calm:['Take your time. How can I help?','You are in the right place.'],cheerful:['Hello! Lovely to see you.','Hi there! Name at the desk, please.'],brisk:['Next, please.','Registering? This way.'],dry:['Welcome. The chairs are as comfortable as they look.','Another one. Go ahead.']},
 doctor:{calm:['Listen to your body. It usually complains early.','Rest is underrated.'],cheerful:['You look better than my last patient!','Drink water. Doctor’s orders.'],brisk:['Busy shift. Keep it short.','Check-ups catch things early.'],dry:['I see you have been walking into cars again. Hypothetically.','Sleep. Try it.']},
 nurse:{calm:['I will be with you shortly.','Breathe. You are fine.'],cheerful:['Need anything? A smile is free.','Nearly lunch, thank goodness.'],brisk:['Mind the floor, it is wet.','Coming through.'],dry:['Twelve hours in. Ask me how I am. Do not.','The vending machine ate my coin.']},
 surgeon:{calm:['Steady hands, steady day.'],cheerful:['Good news travels fast in here.'],brisk:['I am due in theatre.'],dry:['I have seen your insides. Metaphorically.']},
 admin:{calm:['Paperwork keeps the lights on.'],cheerful:['We love a tidy form!'],brisk:['I have a meeting.'],dry:['Form 7B. Nobody knows what it is for.']},
 pharmacist:{calm:['Everything on the shelf has a price on it.'],cheerful:['Stock up before you need it!'],brisk:['What will it be?'],dry:['Plasters do not fix bad decisions.']},
 medic:{calm:['We get there as fast as the traffic lets us.'],cheerful:['Quiet shift. Do not say that word.'],brisk:['Radio is going. Make way.'],dry:['Look both ways. Please. For me.']}};
const MCHAT=[['Bed three wants more toast.','Bed three always wants more toast.'],['Did you see the rota?','Do not talk to me about the rota.'],['The new scanner works.','For how long?'],['Coffee after this?','Two coffees.'],['Room two is free.','Sending them through.']];
const MPAT=['I have been here ages.','It only hurts when I laugh.','The nurses are lovely.','I hope it is nothing.','My number is nearly up. The queue number.','I slipped on the stairs.','Second visit this month.'];
const MANN=['Would the owner of a red hatchback please move it from the ambulance bay.','Visiting hours end at nine.','Dr. Hale to reception, please.','Please keep the corridors clear.','Flu checks are available at the desk.'];
/* ---------- the module ---------- */
const Med={actors:[],fac:[],inc:null,ko:null,tx:null,visitors:[],walk:[],_in:8,wp:null,pv:'home',_t:0,_n:0,say:null,sayT:20,treat:null,
 fresh(){return{cond:[],visits:{},count:0,treats:0,calls:0,records:[],appt:null,visit:null,ins:null,callCd:0,nextInc:0,ev:null,evDay:-1,stab:-1}},
 S(){return MDS.S||(MDS.S=this.fresh())},
 now(){return Ev.day*24+Env.t},
 tell(msg){let shown=false;try{if(Ph.carried()&&Ph.S().notify){Ph.note(msg,'health');shown=true}}catch(e){}if(!shown)toast('🏥 '+msg)},
 def(b){return b&&b.med?MFAC[b.med-1]:null},
 bi(b){return World.blds.indexOf(b)},
 at(bi){return World.blds[bi]},
 dist(b){return Math.round(Math.hypot(b.dx-Pl.x,b.dy-Pl.y)/TS)},
 near(f){return this.fac.filter(f||(()=>true)).sort((a,c)=>Math.hypot(a.dx-Pl.x,a.dy-Pl.y)-Math.hypot(c.dx-Pl.x,c.dy-Pl.y))},
 /* ---------- hours and departments ---------- */
 maint(b){const e=this.S().ev;return!!(e&&e.t==='maint'&&e.d===Ev.day&&e.bi===this.bi(b))},
 open(b,k){const F=this.def(b);if(!F||!F.svc.includes(k))return false;if(k==='emergency')return true;if(this.maint(b))return false;
  const h=F.hrs[1]-F.hrs[0]===24?(k==='surgery'?[7,19]:[7,21]):F.hrs;return Env.t>=h[0]&&Env.t<h[1]},
 hoursTxt(b){const F=this.def(b);if(this.maint(b))return'Closed today for maintenance';const h=F.hrs;if(h[1]-h[0]===24)return F.svc.length>2?'Emergency 24h · other departments 07:00–21:00':'Open 24 hours';return h[0]+':00 to '+h[1]+':00 · '+(Env.t>=h[0]&&Env.t<h[1]?'Open now':'Closed now')},
 /* ---------- money ---------- */
 plan(){const i=this.S().ins;return i&&Ev.day<i.until?Object.assign({},MPLAN[i.plan],i):null},
 price(b,k){const F=this.def(b),e=this.S().ev;let c=MTREAT[k].c*F.m*Eco.ci();if(k==='check'&&e&&e.t==='service'&&e.d===Ev.day&&e.bi===this.bi(b))c*=.5;
  const a=this.S().appt;if(a&&a.bi===this.bi(b)&&a.k===k&&Math.abs(this.now()-a.t)<=1.5)c*=.9;return Math.max(5,Math.round(c))},
 quote(b,k){const full=this.price(b,k),P=this.plan();let off=0;if(P)off=Math.min(Math.round(full*(this.def(b).priv?P.priv:P.pub)),Math.max(0,P.cap-P.used),full-5);return{full,off,pay:full-off}},
 quoteTxt(q){return q.off?'$'+q.pay+' (full price $'+q.full+', insurance pays $'+q.off+')':'$'+q.pay},
 buyPlan(k){const P=MPLAN[k],S=this.S(),cost=Math.round(P.w*Eco.ci()),cur=this.plan();
  if(cur){toast('You already have '+cur.n+' cover until day '+(cur.until+1)+'.');return false}
  if(PD.money<cost){toast('The premium is $'+cost+'.');return false}if(!Eco.spend(cost,'Insurance: '+P.n+' plan'))return false;
  S.ins={plan:k,until:Ev.day+7,used:0};this.tell(P.n+' health cover is active for 7 days.');return true},
 /* ---------- conditions ---------- */
 has(k){return this.S().cond.find(c=>c.k===k)},
 add(k){const S=this.S(),C=MCOND[k];if(k==='sprain'&&this.has('fracture'))return;if(k==='fracture')S.cond=S.cond.filter(c=>c.k!=='sprain');
  const c=this.has(k);if(c){c.until=this.now()+C.h;c.rec=0;return}S.cond.push({k,until:this.now()+C.h,rec:0});this.tell('You have a '+C.n.toLowerCase()+'. '+C.d+' See a clinic or use supplies.')},
 cure(k){const S=this.S(),n=S.cond.length;S.cond=S.cond.filter(c=>c.k!==k);return S.cond.length<n},
 fx(key,mul){let v=1;for(const c of(MDS.S&&MDS.S.cond)||[]){const x=MCOND[c.k][key];if(x!=null)v*=c.rec?(1+x)/2:x}return v},
 noRegen(){return((MDS.S&&MDS.S.cond)||[]).some(c=>!c.rec&&MCOND[c.k].noRegen)},
 statusTxt(){const S=this.S(),hp=Math.round(PD.hp)+'/'+PD.max,w=PD.hp>=PD.max*.8?'Good':PD.hp>=PD.max*.45?'Fair':'Poor';
  return'Health '+hp+' ('+w+')'+(S.cond.length?S.cond.map(c=>'\n• '+MCOND[c.k].n+(c.rec?' (healing)':'')+': '+MCOND[c.k].d+' About '+Math.max(1,Math.ceil(c.until-this.now()))+'h left.').join(''):'\nNo injuries or illness.')},
 /* ---------- records ---------- */
 record(b,what,cost){const R=this.S().records;R.unshift({d:Ev.day,at:bName(b),what,cost});if(R.length>30)R.pop()},
 visit(b){const S=this.S(),i=this.bi(b),v=S.visits[i]||(S.visits[i]={n:0,d:-1});if(v.d!==Ev.day){v.n++;v.d=Ev.day;S.count++}},
 /* ---------- registration, waiting, treatment ---------- */
 deskNode(b){const F=this.def(b),S=this.S(),back=['Back',()=>this.deskNode(b)],ch=[],v=S.visit&&S.visit.bi===this.bi(b)?S.visit:null,me=this.actors.find(a=>a.role==='recep');
  if(v)ch.push(['Cancel my registration',()=>{S.visit=null;return N('"Cancelled. No charge."',back)}]);else ch.push(['Register for treatment',()=>this.depNode(b)]);
  ch.push(['Book an appointment',()=>this.bookNode(b,()=>this.deskNode(b))]);
  if(S.appt&&S.appt.bi===this.bi(b))ch.push(['About my appointment',()=>N('"'+MTREAT[S.appt.k].n+', '+this.when(S.appt.t)+'."',['Cancel it',()=>{S.appt=null;return N('"Cancelled."',back)}],back)]);
  ch.push(['Insurance',()=>this.insNode(()=>this.deskNode(b))],['My health',()=>N(this.statusTxt(),back)],['Opening hours and departments',()=>N(F.kind+'\n'+this.hoursTxt(b)+'\n'+F.svc.map(k=>'• '+MTREAT[k].dep+': '+MTREAT[k].n+' '+(this.open(b,k)?'(open)':'(closed)')).join('\n'),back)]);
  ch.push(['About working here',()=>Career.bossNode(b)],['Goodbye',()=>null]);
  return N((me?me.name+': "'+pickA(MSAY.recep[me.pers])+'"':'"How can I help?"')+(v?'\n\nYou are registered for '+MTREAT[v.k].n+'. '+(this.ready(v)?'The doctor is ready for you.':'Please take a seat.'):''),...ch)},
 depNode(b){const F=this.def(b),back=['Back',()=>this.deskNode(b)];
  return N('"Which department?"',...F.svc.map(k=>[MTREAT[k].dep+' · '+MTREAT[k].n+(this.open(b,k)?' · $'+this.quote(b,k).pay:' · closed'),()=>{if(!this.open(b,k))return N('"That department is closed right now. Emergency care is always available at a hospital."',back);
    const T=MTREAT[k],q=this.quote(b,k),S=this.S();
    return N(T.n+' – '+bName(b)+'\n'+this.statusTxt()+'\n\nCost: '+this.quoteTxt(q)+'\nExpected: '+T.rec+'\nYou pay when the doctor sees you.',['Register',()=>{
      if(PD.money<q.pay){if(k==='emergency'&&PD.hp<25&&S.stab!==Ev.day){S.stab=Ev.day;PD.hp=Math.max(PD.hp,30);this.record(b,'Emergency stabilisation',0);return N('"You cannot pay, but we will not send you out like that. We have stabilised you."',['Thank you',()=>null])}return N('"I am afraid you cannot cover that at the moment."',back)}
      this.register(b,k);return N('"You are on the list. Please take a seat."',['OK',()=>null])}],back)}]),back)},
 register(b,k){const S=this.S(),F=this.def(b),e=S.ev,a=S.appt;let w=F.wait;
  if(k==='emergency'&&(PD.hp<35||this.has('fracture')))w=3;
  if(a&&a.bi===this.bi(b)&&a.k===k&&Math.abs(this.now()-a.t)<=1.5)w=2;
  if(e&&e.d===Ev.day&&e.bi===this.bi(b)){if(e.t==='busy')w*=2;if(e.t==='docoff')w+=14}
  S.visit={bi:this.bi(b),k,left:w,told:0};this.visit(b)},
 ready(v){return v.left<=0},
 doctorNode(b,a){const S=this.S(),v=S.visit&&S.visit.bi===this.bi(b)?S.visit:null,bye=['Goodbye',()=>null];
  if(!v||!this.ready(v))return N(a.name+': "'+pickA(MSAY[a.role][a.pers])+'"'+(v?'\n\n"I will call you when it is your turn."':''),['How do I look?',()=>N(a.name+': "'+(PD.hp>=PD.max*.8&&!S.cond.length?'Perfectly fine from here.':'Register at the desk and let us have a proper look.')+'"',bye)],bye);
  const T=MTREAT[v.k],q=this.quote(b,v.k);
  return N(a.name+': "Come through. Let me take a look."\n\n'+this.statusTxt()+'\n\n'+T.n+': '+this.quoteTxt(q)+'\n'+T.rec,['Go ahead ($'+q.pay+')',()=>this.treatStart(b,v.k)?null:N('"You cannot cover the cost. Come back when you can."',['OK',()=>null])],['Not now',()=>null])},
 /* you get on the bed, the doctor comes over, and the bill is taken only when it is finished */
 treatStart(b,k){if(PD.money<this.quote(b,k).pay)return false;const beds=Int.o.filter(o=>o.k==='hbed'),bed=(k==='surgery'&&beds.find(o=>o.op))||(k==='emergency'&&beds.find(o=>o.em))||beds.find(o=>!o.occ&&!o.em&&!o.op)||beds.find(o=>!o.occ)||beds[0];if(!bed)return false;
  const doc=this.actors.find(a=>k==='surgery'&&a.role==='surgeon')||this.actors.find(a=>a.role==='doctor');
  if(doc){const x=bed.x>Int.W/2?bed.x-7:bed.x+bed.w+7;doc.busy=1;doc.say=null;doc.path=[{x:doc.x,y:doc.aisle},{x,y:doc.aisle},{x,y:bed.y+22}]}
  this.tx={b,k,bed,doc,t:0,dur:{check:5,general:6,emergency:7,surgery:9,follow:4}[k],drawing:0};Pl.sit=null;Pl.face='d';return true},
 treatSteps:{check:['Checking your pulse','Listening to your chest','Writing up the results'],general:['Looking you over','Cleaning and dressing','Nearly done'],emergency:['Checking your injuries','Stabilising you','Patching you up','Nearly done'],surgery:['Preparing theatre','You drift off','Operating','Waking you up'],follow:['Checking how you have healed','All looking good']},
 treatTick(dt){const T=this.tx;if(!T)return;if(Pl.in!==T.b){this.tx=null;return}T.t+=dt;Pl.x=T.bed.x+T.bed.w/2;Pl.y=T.bed.y+T.bed.h+1;Pl.vx=Pl.vy=0;Pl.face='d';
  if(T.t<T.dur)return;this.tx=null;const q=Int.out(T.bed);Pl.x=q[0];Pl.y=q[1];if(T.doc)T.doc.busy=0;const n=this.treatNow(T.b,T.k);panel(MTREAT[T.k].n,n||'"You cannot cover the cost. Come back when you can."',[['OK',()=>null]])},
 treatNow(b,k){const S=this.S(),T=MTREAT[k],q=this.quote(b,k);if(PD.money<q.pay)return null;if(!Eco.spend(q.pay,'Medical: '+T.n))return null;
  if(q.off)S.ins.used+=q.off;if(b.till!=null)b.till+=q.pay;const before=PD.hp;PD.hp=Math.min(PD.max,PD.hp+T.heal);const done=[];
  for(const c of S.cond.slice()){if(c.k==='fracture'&&k==='emergency'){c.rec=1;c.until=Math.min(c.until,this.now()+24);done.push('bone set')}else if(T.cures.includes(c.k)){this.cure(c.k);done.push(MCOND[c.k].n.toLowerCase()+' treated')}else if(T.recover&&c.rec){this.cure(c.k);done.push(MCOND[c.k].n.toLowerCase()+' signed off')}}
  Env.t=Math.min(23.9,Env.t+T.t);PD.st=PD.smax;S.treats++;this.record(b,T.n,q.pay);if(S.appt&&S.appt.bi===this.bi(b)&&S.appt.k===k)S.appt=null;S.visit=null;Pl.use=.8;
  if(this.has('fracture'))this.tell('Book a follow-up once your bone has had time to heal.');
  return'All done.\nHealth '+Math.round(before)+' → '+Math.round(PD.hp)+(done.length?'\n'+done.join(', ')+'.':k==='check'?'\nNothing to worry about.':'')+'\nPaid $'+q.pay+(q.off?' (insurance covered $'+q.off+')':'')+'.'},
 /* ---------- appointments ---------- */
 when(t){const d=Math.floor(t/24),h=Math.floor(t%24),m=Math.round((t%1)*60);return(d===Ev.day?'today':d===Ev.day+1?'tomorrow':'day '+(d+1))+' at '+(h<10?'0':'')+h+':'+(m<10?'0':'')+m},
 slots(b,k){const F=this.def(b),h=F.hrs[1]-F.hrs[0]===24?[7,21]:F.hrs,out=[];for(const[d,t]of[[0,Math.ceil(Env.t)+2],[1,10],[1,15]])if(t>=h[0]&&t<h[1]-.5)out.push((Ev.day+d)*24+t);return out},
 bookNode(b,ret){const F=this.def(b),back=['Back',ret];
  if(this.S().appt)return N('"You already have an appointment at '+bName(this.at(this.S().appt.bi))+'. Cancel that one first."',['Cancel it',()=>{this.S().appt=null;return this.bookNode(b,ret)}],back);
  return N('Book at '+bName(b)+'. No charge to book; you pay at the visit, with 10% off.',...F.svc.filter(k=>k!=='emergency').map(k=>[MTREAT[k].n+' · $'+this.quote(b,k).pay,()=>N('Choose a time.',...this.slots(b,k).map(t=>[this.when(t),()=>{this.S().appt={bi:this.bi(b),k,t,told:0};this.tell('Appointment booked: '+MTREAT[k].n+', '+this.when(t)+', '+bName(b)+'.');return N('"Booked. See you then."',['OK',()=>null])}]),back)]),back)},
 insNode(ret){const P=this.plan(),back=['Back',ret],again=()=>this.insNode(ret);
  return N(P?'You hold '+P.n+' cover until day '+(P.until+1)+'. Paid out this week: $'+P.used+' of $'+P.cap+'.':'No health cover.\nPlans last 7 days and are not renewed by themselves.',
   ...(P?[]:Object.keys(MPLAN).map(k=>{const x=MPLAN[k];return[x.n+' $'+Math.round(x.w*Eco.ci())+': '+Math.round(x.pub*100)+'% public, '+Math.round(x.priv*100)+'% private, max $'+x.cap,()=>{const ok=this.buyPlan(k);return N(ok?'"You are covered."':'"That did not go through."',['OK',again])}]})),back)},
 /* ---------- pharmacy ---------- */
 drug(b,id){return Math.max(1,Math.round(ITEMS[id].p*Eco.ci()*Math.max(1,this.def(b).m)))},
 pharmNode(b){const ids=['bandage','woundkit','medkit','splint','pills','rehydrate','recpack','water'];
  return N('PHARMACY – '+bName(b)+'\nCash: $'+PD.money,...ids.map(id=>[ITEMS[id].i+' '+ITEMS[id].n+' · $'+this.drug(b,id),()=>N(ITEMS[id].i+' '+ITEMS[id].n+'\n'+ITEMS[id].d+'\nPrice: $'+this.drug(b,id),['Buy one',()=>{const p=this.drug(b,id);if(PD.money<p)return N('"You are a bit short."',['Back',()=>this.pharmNode(b)]);const inv=PD.inv;
     if(!inv.some(s=>!s||(s.id===id&&s.n<ITEMS[id].max)))return N('"Your bag is full."',['Back',()=>this.pharmNode(b)]);if(!Eco.spend(p,'Pharmacy: '+ITEMS[id].n))return null;addItem(id,1);if(b.till!=null)b.till+=p;return N('Bought: '+ITEMS[id].n+'.',['Buy more',()=>this.pharmNode(b)],['Done',()=>null])}],['Back',()=>this.pharmNode(b)])]),['Close',()=>null])},
 show(title,n){panel(title,n.t,n.c)},
 /* ---------- staff and patients inside ---------- */
 populate(b){this.actors=[];this.say=null;const F=this.def(b);if(!F)return;const W=Int.W,H=Int.H,split=Math.round(H*.48),aisle=split+12,h=Math.floor(hash(b.x,b.y,1400)*900),rw=(W-16)/F.rooms.length;
  const add=(role,x,y,i,x2)=>{const sc=role==='patient'?['#8a6ab0','#b07a4a','#4a8a6a','#a85a6a'][i%4]:MROLE[role].sc;const a=Object.assign({role,x,y,home:{x,y},path:[],t:2+Math.random()*5,say:null,aisle,i,d:Food.look(h+i*13,{sc,pc:role==='doctor'||role==='admin'?'#2a2f3a':role==='patient'?'#3a4a5a':sc})},x2||{});
   a.name=MNAMES[(h+i*7)%MNAMES.length];a.pers=MPERS[(h+i)%4];this.actors.push(a);return a};
  const room=n=>8+Math.max(0,F.rooms.indexOf(n))*rw+rw/2,work=F.rooms.filter(n=>n!=='STAFF ONLY');let i=0,w=0;
  for(const r of F.staff){i++;if(r==='recep')add(r,Math.round(W/2)+36,H-38,i,{still:1});else if(r==='pharmacist')add(r,W-34,split+42,i,{still:1});
   else{const n=r==='surgeon'?(F.rooms.includes('SURGERY')?'SURGERY':work[0]):r==='admin'?(F.rooms.includes('OFFICE')?'OFFICE':work[0]):work[w++%work.length];add(r,room(n),split-4,i)}}
  /* people waiting, more when the place is busy */
  const e=this.S().ev,busy=e&&e.t==='busy'&&e.d===Ev.day&&e.bi===this.bi(b),night=Env.t<7||Env.t>=21,chairs=Int.o.filter(o=>o.k==='chair'),n=Math.min(chairs.length-2,busy?4:night?1:2+(h%2));
  this.crowd=n;this._in=10;const real=this.visitors.filter(v=>v.bi===this.bi(b));
  for(const v of real){const c=this.freeChair();if(c)this.patient(c,v)}
  for(let k=real.length;k<n;k++){const c=this.freeChair();if(c)this.patient(c,null)}},
 freeChair(){const L=Int.o.filter(o=>o.k==='chair'&&!this.actors.some(a=>a.seat===o));return L.length?L[Math.random()*L.length|0]:null},
 patient(c,v,walkIn){const i=this._pid=(this._pid|0)+1,x=c.x+5,y=c.y+9,aisle=Math.round(Int.H*.48)+12;
  const d=v?Object.assign({},v.d,{mode:'norm',vx:0,vy:0,anim:0,face:'d',near:false,em:null}):Food.look(Math.floor(Math.random()*900),{sc:['#8a6ab0','#b07a4a','#4a8a6a','#a85a6a'][i%4],pc:'#3a4a5a'});
  const a={role:'patient',x,y,home:{x,y},path:[],t:2,say:null,aisle,i,d,seat:c,still:1,v,st:'wait',next:9+Math.random()*30,name:'Patient',pers:MPERS[i%4]};
  if(walkIn){a.x=Int.W/2;a.y=Int.H-6;a.path=[{x:Int.W/2,y:aisle},{x,y:aisle},{x,y}]}this.actors.push(a);return a},
 flow(dt){const b=Pl.in,F=this.def(b),W=Int.W;
  for(const a of this.actors.slice()){if(a.role!=='patient')continue;if(a.v)a.v.d.inU=NPC.clock+8;if(a.path.length)continue;a.next-=dt;if(a.next>0)continue;
   if(a.st==='wait'){if(this.actors.some(x=>x.st==='called'))continue;const rw=(W-16)/F.rooms.length,rooms=F.rooms.map((n,k)=>[n,k]).filter(([n])=>/EXAM|WARD|EMERGENCY|TRIAGE/.test(n)),[n,k]=pickA(rooms),x=8+k*rw+rw/2;
    a.st='called';a.seat=null;a.say=['That is me.',1.8];a.path=[{x:a.x,y:a.aisle},{x,y:a.aisle},{x,y:a.aisle-18}];a.next=8}
   else if(a.st==='called'){a.st='leave';a.say=[pickA(['Much better, thank you.','All sorted.','Just a prescription.','See you, doc.']),2.2];a.path=[{x:a.x,y:a.aisle},{x:W/2,y:a.aisle},{x:W/2,y:Int.H-6}]}
   else{this.actors.splice(this.actors.indexOf(a),1);if(a.v){a.v.d.inU=NPC.clock+2;const j=this.visitors.indexOf(a.v);if(j>=0)this.visitors.splice(j,1)}}}
  if((this._in-=dt)<=0){this._in=14+Math.random()*16;if(this.actors.filter(a=>a.role==='patient').length<this.crowd&&(this.open(b,'general')||this.open(b,'emergency'))){const c=this.freeChair();if(c)this.patient(c,null,true)}}},
 /* ---------- people on the street who are not feeling well go in ---------- */
 comeIn(b,d){NPC.off(d);d.inU=NPC.clock+35;const v={d,bi:this.bi(b),left:30};this.visitors.push(v);
  if(Pl.in===b){const c=this.freeChair();if(c)this.patient(c,v,true)}},
 street(dt){for(const v of this.visitors.slice()){if(this.actors.some(a=>a.v===v))continue;if((v.left-=dt)<=0)this.visitors.splice(this.visitors.indexOf(v),1);else if(!Pl.in||this.bi(Pl.in)!==v.bi)v.d.inU=Math.max(v.d.inU||0,NPC.clock+Math.min(v.left,30))}
  for(const w of this.walk.slice()){w.age+=dt;const near=w.d.on&&Math.hypot(w.d.x-w.b.dx,w.d.y-w.b.dy-6)<22;if(near)this.comeIn(w.b,w.d);if(near||!w.d.on||w.d.mode!=='inv'||w.age>45)this.walk.splice(this.walk.indexOf(w),1)}},
 sendSomeone(b){if(this.walk.length>=2||this.visitors.filter(v=>v.bi===this.bi(b)).length>=3||!(this.open(b,'general')||this.open(b,'emergency')))return false;
  const d=NPC.act.filter(d=>d.type==='civ'&&d.mode==='norm'&&!d.story&&!d.fixed&&!d.qmark&&!this.walk.some(w=>w.d===d)&&Math.hypot(d.x-b.dx,d.y-b.dy)<230).sort((a,c)=>Math.hypot(a.x-b.dx,a.y-b.dy)-Math.hypot(c.x-b.dx,c.y-b.dy))[0];
  if(!d)return false;NPC.toward(d,b.dx,b.dy+6,'🤒',45,8);this.walk.push({d,b,age:0});return true},
 tickInside(dt){const b=Pl.in,F=this.def(b);if(!F){this.actors=[];this.say=null;return}
  this.flow(dt);
  for(const a of this.actors){if(a.say&&(a.say[1]-=dt)<=0)a.say=null;const d=a.d;a.hush=(a.hush||0)-dt;
   if(a.path.length){const p=a.path[0],dx=p.x-a.x,dy=p.y-a.y,L=Math.hypot(dx,dy),st=30*dt;if(L<=st){a.x=p.x;a.y=p.y;a.path.shift()}else{a.x+=dx/L*st;a.y+=dy/L*st;d.face=NPC.fdir(dx,dy)}d.vx=a.path.length?30:0;d.anim+=dt;continue}
   d.vx=0;d.face='d';if(!a.say&&a.hush<=0&&Math.hypot(Pl.x-a.x,Pl.y-a.y)<26&&Math.random()<dt*.5){a.say=[a.role==='patient'?pickA(MPAT):pickA(MSAY[a.role][a.pers]),2.6];a.hush=18}
   if(a.still||a.busy)continue;if((a.t-=dt)>0)continue;a.t=5+Math.random()*7;
   const W=Int.W,rw=(W-16)/F.rooms.length,go=[];F.rooms.forEach((n,k)=>{if(n!=='STAFF ONLY'||a.role!=='medic')go.push({x:8+k*rw+rw/2+(Math.random()*16-8),y:a.aisle-16})});go.push({x:W/2,y:a.aisle});
   const mate=this.actors.find(x=>x!==a&&!x.still&&!x.busy&&!x.path.length),chat=mate&&Math.random()<.25,p=chat?{x:mate.x+12,y:mate.y}:go[Math.random()*go.length|0];
   a.path=[{x:a.x,y:a.aisle},{x:p.x,y:a.aisle},{x:p.x,y:p.y}];
   if(chat){const c=pickA(MCHAT);a.say=[c[0],2.5];setTimeout(()=>{mate.say=[c[1],2.5]},2600)}}
  if((this.sayT-=dt)<=0){this.sayT=35+Math.random()*30;if(F.t!=='clinic'){this.say=[pickA(MANN),5];this.beep(660)}}
  if(this.say&&(this.say[1]-=dt)<=0)this.say=null;
  if((this._bp=(this._bp||0)-dt)<=0){this._bp=3.2;if(Int.o.some(o=>o.k==='mmon'))this.beep(980,.03)}
  /* staff only */
  const emp=[Jobs.main,Jobs.side].some(j=>j&&j.b===b),k=F.rooms.indexOf('STAFF ONLY');
  if(k>=0&&!emp){const rw=(Int.W-16)/F.rooms.length,x0=8+k*rw,split=Math.round(Int.H*.48);if(Pl.x>x0&&Pl.y<split-6){Pl.y=split-4;Pl.vy=0;toast('Staff only past here.')}}},
 beep(hz,v){try{if(!Cfg.vol)return;const a=Aud.ctx();if(!a)return;const o=a.createOscillator(),g=a.createGain(),t=a.currentTime;o.frequency.value=hz;g.gain.setValueAtTime((v||.05)*Cfg.vol/100,t);g.gain.exponentialRampToValueAtTime(.0001,t+.18);o.connect(g);g.connect(Sfx.output(a,'ambience'));o.start(t);o.stop(t+.2)}catch(e){}},
 /* ---------- ambulances ---------- */
 roadNear(x,y){for(let r=0;r<=40;r++)for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue;const tx=(x/TS|0)+dx,ty=(y/TS|0)+dy;if(tx>0&&ty>0&&tx<W-1&&ty<H-1&&Traf.road(tx,ty))return ty*W+tx}return-1},
 /* breadth-first over road tiles from a start: stops at the goal, or (no goal) returns the farthest tile within max steps */
 spread(a,goal,max){const prev=new Map([[a,-1]]);let q=[a],last=a;for(let d=0;q.length&&d<max;d++){const nq=[];for(const i of q){const x=i%W,y=i/W|0;for(let n=0;n<4;n++){const nx=x+DX[n],ny=y+DY[n],j=ny*W+nx;if(prev.has(j)||!Traf.road(nx,ny))continue;prev.set(j,i);nq.push(j);last=j;if(j===goal)return{prev,end:j}}}q=nq}return{prev,end:goal==null?last:-1}},
 /* tile centres from the start of a spread to tile k */
 trail(prev,k){const out=[];for(;k!==-1;k=prev.get(k))out.push([(k%W)*TS+8,(k/W|0)*TS+8]);return out.reverse()},
 ambulance(x,y){const to=this.roadNear(x,y);if(to<0)return null;const r=this.spread(to,null,30),path=this.trail(r.prev,r.end).reverse(),t=VT[16],[X,Y]=path.shift();
  const c={k:'tcar',x:X,y:Y,v:16,vt:16,len:t.len,dir:0,spd:0,tg:t.top*.9,key:Y,lt:-1,bl:0,emg:{x,y},sir:true,siren:true,d:null,born:Sim.clock,mpath:path};Traf.l.push(c);return c},
 drive(c,x,y){c.park=false;c.emg={x,y};c.born=Sim.clock;c.sir=c.siren=true;c.lt=-1;const a=this.roadNear(c.x,c.y),to=this.roadNear(x,y);c.mpath=[];if(a<0||to<0)return;const r=this.spread(a,to,2000);if(r.end>=0)c.mpath=this.trail(r.prev,to)},
 /* at the end of its road route; a route that somehow takes far too long is finished off at the end of the road */
 arrived(c,limit){if(!c.mpath.length)return true;if(Sim.clock-c.born>limit){const p=c.mpath[c.mpath.length-1];c.x=p[0];c.y=p[1];c.mpath=[];return true}return false},
 follow(c,dt){const p=c.mpath[0];if(!p){c.spd=0;return}const dx=p[0]-c.x,dy=p[1]-c.y,L=Math.hypot(dx,dy);if(L>.5)c.dir=Math.abs(dx)>Math.abs(dy)?(dx>0?0:2):(dy>0?1:3);
  /* it stops for someone in the road; other drivers make way */
  c.spd=Traf.blocked(c)===1?Math.max(0,c.spd-220*dt):Math.min(c.tg,c.spd+120*dt);const st=c.spd*dt;if(L<=st){c.x=p[0];c.y=p[1];c.mpath.shift()}else{c.x+=dx/L*st;c.y+=dy/L*st}c.key=c.y},
 park(c){c.park=true;c.spd=0;c.sir=false},
 release(c){if(!c)return;const i=Traf.l.indexOf(c);if(i>=0)Traf.l.splice(i,1)},
 spawnIncident(x,y){const I=this.inc={kind:'npc',x,y,phase:'down',t:0};I.obj=Dyn.add({k:'mpatient',x,y});
  this.tell(pickA(['Someone has collapsed nearby','A pedestrian needs medical attention','Someone has been taken unwell'])+' to the '+Ev.dir(x,y)+'. You can help or call an ambulance.');return I},
 endIncident(){const I=this.inc;if(!I)return;if(I.obj)Dyn.remove(I.obj);for(const o of I.medics||[])Dyn.remove(o);this.release(I.car);this.inc=null},
 send(){const I=this.inc,c=this.ambulance(I.x,I.y);if(!c)return false;I.car=c;I.phase='coming';I.t=0;return true},
 /* the player rings for help */
 canCall(){if(typeof Prison!=='undefined'&&Prison.on)return'The prison has its own medical officer.';const I=this.inc;
  if(I&&I.phase!=='down')return'An ambulance is already dealing with a call near here.';
  if(I)return'';if(this.S().callCd>this.now())return'You called recently. Ambulances are needed elsewhere.';
  if(PD.hp>PD.max*.6&&!this.has('fracture')&&!this.has('wound'))return'The operator says this is not an emergency. Visit a clinic instead.';return''},
 call(){const why=this.canCall();if(why){toast(why);return false}let x=Pl.x,y=Pl.y;if(Pl.in){x=Pl.in.dx;y=Pl.in.dy+10}
  if(this.inc){this.inc.byYou=1;if(!this.send())return false}else{this.inc={kind:'you',x,y,phase:'down',t:0};if(!this.send()){this.inc=null;toast('No ambulance can reach you here.');return false}this.S().callCd=this.now()+3}
  const rg=World.sites[World.region[Math.min(H-1,y/TS|0)*W+Math.min(W-1,x/TS|0)]].n,h=this.near(b=>this.def(b).svc.includes('emergency'))[0];
  this.tell('Emergency services: ambulance sent to '+rg+' ('+(x/TS|0)+', '+(y/TS|0)+')'+(h?' from '+bName(h):'')+'. Stay where you are.');return true},
 medics(I){const c=I.car,x=c.x,y=c.y,px=I.x,py=I.y;I.medics=[0,1].map(i=>Dyn.add({k:'mmedic',x:x+(i?10:-10),y:y+6,gx:px+(i?14:-14),gy:py+2,i}))},
 tickIncident(dt){const I=this.inc;if(!I)return;I.t+=dt;const c=I.car;
  for(const m of I.medics||[]){const dx=m.gx-m.x,dy=m.gy-m.y,L=Math.hypot(dx,dy);if(L>2){const st=Math.min(L,(L>80?90:40)*dt);m.x+=dx/L*st;m.y+=dy/L*st;m.key=m.y}}
  if(I.phase==='down'){if(I.t>30&&!this.send())this.endIncident()}
  else if(I.phase==='coming'){if(I.kind==='you'&&!Pl.in){I.x=Pl.x;I.y=Pl.y;/* you wandered off: head for where you are now */if(Math.hypot(c.emg.x-Pl.x,c.emg.y-Pl.y)>TS*14)this.drive(c,Pl.x,Pl.y)}
   if(this.arrived(c,45)){this.park(c);this.medics(I);I.phase='there';I.t=0;this.beep(880);
    if(I.kind==='you'||I.byYou){this.S().calls++;Jobs.chk();this.tell('The ambulance has arrived.'+(I.kind==='you'?' Speak to the paramedics.':''));if(I.byYou){PD.rep=Math.min(100,PD.rep+2)}}}}
  else if(I.phase==='there'){if(I.kind==='npc'&&I.t>9){Dyn.remove(I.obj);I.obj=null;for(const o of I.medics)Dyn.remove(o);I.medics=[];const h=this.near(b=>this.def(b).svc.includes('emergency')).sort((a,d)=>Math.hypot(a.dx-I.x,a.dy-I.y)-Math.hypot(d.dx-I.x,d.dy-I.y))[0];
     if(!h)return this.endIncident();I.phase='taking';I.h=h;I.t=0;this.drive(c,h.dx,h.dy+12)}
   else if(I.kind==='you'&&I.t>45){this.tell('The paramedics could not wait any longer.');this.endIncident()}}
  else if(I.phase==='taking'){if(this.arrived(c,60))this.endIncident()}
  if(this.inc===I&&I.t>120)this.endIncident()},
 fee(k){return Math.max(5,Math.round((k==='here'?40:60)*Eco.ci()*(this.plan()?1-this.plan().pub:1)))},
 medicNode(){const I=this.inc,bye=['I will manage',()=>{this.endIncident();return null}];
  if(!I||I.kind!=='you'||I.phase!=='there')return N('"We have got this. Please give us some room."',['OK',()=>null]);
  const pay=(f,fn)=>{if(PD.money<f&&!(PD.hp<25))return N('"We cannot run that without payment."',bye);const p=Math.min(f,PD.money);if(p>0)Eco.spend(p,'Medical: ambulance');fn(p);this.endIncident();return N('"There we go. Take care."',['Thanks',()=>null])};
  const h=this.near(b=>this.def(b).svc.includes('emergency'))[0];
  return N('Paramedic: "Easy now. What happened?"\n\n'+this.statusTxt(),['Treat me here ($'+this.fee('here')+')',()=>pay(this.fee('here'),p=>{PD.hp=Math.min(PD.max,PD.hp+35);this.cure('wound');this.S().treats++;this.record(h,'Paramedic care',p)})],
   ['Take me to hospital ($'+this.fee('go')+')',()=>pay(this.fee('go'),p=>{Pl.veh=null;Pl.sit=null;Pl.x=h.dx;Pl.y=h.dy+12;Cam.snap=true;this.record(h,'Ambulance ride',p);this.register(h,'emergency');this.S().visit.left=2;Int.enter(h)})],bye)},
 /* ---------- now and then ---------- */
 event(){const S=this.S();if(S.evDay===Ev.day||Env.t<8)return;S.evDay=Ev.day;S.ev=null;if(Math.random()>.55||!this.fac.length)return;
  const t=pickA(['busy','docoff','service','discharge','maint']),L=this.fac.filter(b=>t==='maint'?this.def(b).t==='clinic':t==='service'?this.def(b).svc.includes('check'):true),b=pickA(L);if(!b)return;
  if(t==='maint'&&((S.appt&&S.appt.bi===this.bi(b))||(S.visit&&S.visit.bi===this.bi(b))))return;S.ev={t,d:Ev.day,bi:this.bi(b)};
  const n=bName(b);this.tell({busy:n+' is unusually busy today. Expect a wait.',docoff:'A doctor is off at '+n+' today, so waits are longer.',service:n+' has a new walk-in service: half-price check-ups today.',discharge:'A patient was discharged from '+n+' with a clean bill of health.',maint:n+' is closed today for maintenance.'}[t])},
 /* ---------- every frame ---------- */
 update(dt){const S=this.S();this.tickInside(dt);this.treatTick(dt);this.street(dt);this.tickIncident(dt);
  if(this.ko){const k=this.ko;this.ko=null;this.wake(k)}
  const v=S.visit;if(v){if(v.left>0){v.left-=dt}else if(!v.told){v.told=1;const b=this.at(v.bi);toast('🏥 '+bName(b)+': the doctor will see you now.');this.beep(720)}
   if(v.told&&!Pl.in){v.gone=(v.gone||0)+dt;if(v.gone>90){S.visit=null;this.tell('Your place in the queue was given up.')}}}
  if((this._t-=dt)>0)return;this._t=1;const now=this.now();
  for(const c of S.cond.slice())if(now>=c.until){this.cure(c.k);this.tell('Your '+MCOND[c.k].n.toLowerCase()+' has healed.')}
  const a=S.appt;if(a){if(!a.told&&a.t-now<=1&&a.t-now>0){a.told=1;this.tell('Reminder: '+MTREAT[a.k].n+' '+this.when(a.t)+' at '+bName(this.at(a.bi))+'.')}if(now>a.t+1.5&&!(S.visit&&S.visit.bi===a.bi)){S.appt=null;this.tell('You missed your appointment. No charge.')}}
  if(S.ins&&Ev.day>=S.ins.until){this.tell('Your health cover has run out.');S.ins=null}
  if(!Pl.in&&!(typeof Prison!=='undefined'&&Prison.on)){
   if(!S.nextInc)S.nextInc=now+2+Math.random()*3;
   if(!this.inc&&now>=S.nextInc){const p=Jobs.spotNear(Pl.x,Pl.y,130,320,t=>t===T.WALK||t===T.CONC);if(p){this.spawnIncident(p[0],p[1]);S.nextInc=now+5+Math.random()*7}}
   /* now and then someone who does not feel well heads for the door */
   if((this._n-=1)<=0){this._n=12;const b=this.near()[0];if(b&&this.dist(b)<40)this.sendSomeone(b)}}
  this.event()},
 /* knocked out: wake at the nearest emergency department instead of the middle of town */
 wake(k){if((typeof Prison!=='undefined'&&Prison.on)||Math.hypot(Pl.x-World.spawn.x,Pl.y-World.spawn.y)>2)return;
  const h=this.fac.filter(b=>this.def(b).svc.includes('emergency')).sort((a,c)=>Math.hypot(a.dx-k.x,a.dy-k.y)-Math.hypot(c.dx-k.x,c.dy-k.y))[0];if(!h)return;
  Pl.x=h.dx;Pl.y=h.dy+12;Cam.snap=true;const S=this.S();S.cond=[];S.visit=null;const fee=Math.max(0,k.money-PD.money),P=this.plan();let back=0;
  if(P&&fee){back=Math.min(Math.round(fee*P.pub),P.cap-P.used);if(back>0){S.ins.used+=back;Eco.q(back,'Insurance: hospital bill')}}
  this.record(h,'Emergency admission',fee-back);this.visit(h);toast('🏥 You wake up at '+bName(h)+'.'+(back>0?' Insurance covered $'+back+' of the bill.':''))},
 /* ---------- saved games ---------- */
 afterLoad(){this.actors=[];this.inc=null;this.ko=null;this.tx=null;this.visitors=[];this.walk=[];
  /* a house that became a facility but that this save already lives in or owns goes back to being a house */
  for(const b of this.fac.slice()){const i=this.bi(b);if((typeof PRS!=='undefined'&&PRS.S&&PRS.S.own[i])||(Housing.S.home&&Housing.S.home.b===b)){delete b.med;delete b.hn;b.jobs=null;this.fac.splice(this.fac.indexOf(b),1)}}
  this.props();if(Pl.in)this.populate(Pl.in)},
 /* ---------- city setup ---------- */
 gen(){this.fac=[];const all=World.blds,free=all.filter(b=>['House','Apartments'].includes(b.n)&&b.w>=5&&!b.biz&&!b.ab&&!b.list&&b.dc!=null&&b.dx!=null&&!b.hq&&!b.fac&&!b.sec&&!b.leg&&!b.own&&!b.kp&&!b.agency&&!b.work&&!(b.jobs&&b.jobs.length));
  let reserved=[];try{reserved=SQ.reserved().concat(SQD.map(q=>(SQ.home(q)||{}).bi))}catch(e){}
  const C=free.filter(b=>!reserved.includes(all.indexOf(b))).sort((a,b)=>hash(a.x,a.y,1401)-hash(b.x,b.y,1401));
  const urban=b=>[0,1,4].includes(World.sites[b.site].t);
  /* ambulances need a road close to the door */
  const onRoad=b=>{const tx=b.x+b.dc,ty=b.y+b.h;for(let dy=-6;dy<=6;dy++)for(let dx=-6;dx<=6;dx++)if(Traf.road(tx+dx,ty+dy))return true;return false},byRoad=C.filter(onRoad);
  MFAC.forEach((F,i)=>{const pool=(byRoad.filter(c=>!this.fac.includes(c)).length?byRoad:C).filter(c=>!this.fac.includes(c));if(F.t==='central')pool.sort((a,b)=>(urban(b)-urban(a))||(b.w*b.h-a.w*a.h));
   /* spread out, and with room for a car park where possible */
   let b=null;for(const[gap,park]of[[34,1],[18,1],[6,1],[18,0],[6,0]]){b=pool.find(c=>!this.fac.some(u=>Math.hypot(u.x-c.x,u.y-c.y)<gap)&&(!park||this.lotSpot(c,[],4)));if(b)break}if(!b)return;
   b.med=i+1;b.hn=F.n;b.lock=0;b.hrs=F.hrs[1]-F.hrs[0]===24?[0,24]:F.hrs.slice();b.awn=1;b.roof=F.roof;b.wall=F.wall;b.res=[];this.fac.push(b);
   const jobs={central:['hosprec','hospclean','medasst','nurse','medic','doctor','hospmgr'],district:['hosprec','hospclean','medasst','nurse','medic','doctor'],clinic:['hosprec','hospclean','medasst','nurse','doctor'],private:['hosprec','nurse','doctor'],emergency:['medic','nurse','doctor']}[F.t];b.jobs=jobs.slice()});
  this.lots();this.props()},
 /* ---------- visitor car parks: a patch of open ground beside each building, with real cars in some bays ---------- */
 lotSpot(b,taken,cols){const w=cols*TS,h=48,ok=(tx,ty)=>{if(tx<2||ty<2||tx+cols>W-3||ty+3>H-3)return false;for(let y=ty;y<ty+3;y++)for(let x=tx;x<tx+cols;x++){const t=World.tileAt(x,y);if(t!==T.WALK&&t!==T.CONC&&t!==T.GRASS&&t!==T.DIRT&&t!==T.FIELD)return false}
    const px=tx*TS,py=ty*TS;if(World.hit(px,py,w,h))return false;if(py+h>b.dy-24&&px<b.dx+20&&px+w>b.dx-20)return false;if(taken.some(l=>px<l.x+l.w&&px+w>l.x&&py<l.y+l.h&&py+h>l.y))return false;
    return!(typeof Collect!=='undefined'&&Object.values(Collect.spot||{}).some(s=>s.x>px-8&&s.x<px+w+8&&s.y>py-8&&s.y<py+h+8))};
  for(let r=1;r<=9;r++){for(const ty of[b.y+b.h-3,b.y+b.h-2,b.y,b.y+b.h])for(const tx of[b.x+b.w+r,b.x-cols-r])if(ok(tx,ty))return{x:tx*TS,y:ty*TS,w,h};
   for(let dx=-cols;dx<=b.w;dx++)if(ok(b.x+dx,b.y+b.h+r))return{x:(b.x+dx)*TS,y:(b.y+b.h+r)*TS,w,h}}
  return null},
 lots(){const taken=[];for(const b of this.fac){const l=this.lotSpot(b,taken,6)||this.lotSpot(b,taken,4);b.lot=l||null;if(!l)continue;taken.push(l);
   const bays=[[20,20],[l.w-20,20],[20,44],[l.w-20,44]],skip=hash(b.x,b.y,1410)*4|0,two=hash(b.x,b.y,1411)<.5?(skip+2)%4:-1;
   bays.forEach(([x,y],i)=>{if(l.w<96?i!==(skip&2):i===skip||i===two)return;World.addProp('car',l.x+x,l.y+y,hash(b.x+i,b.y,1412)*400|0)})}},
 /* ambulances standing outside, on open ground beside the building */
 props(){for(const o of Dyn.list.filter(o=>o.k==='mparked'||o.k==='mlot'))Dyn.remove(o);
  /* the tarmac is laid in 32px strips, under anything standing on it */
  for(const b of this.fac){const l=b.lot;if(l)for(let x=0;x<l.w;x+=32){const o=Dyn.add({k:'mlot',x:l.x+x+16,y:l.y+l.h/2,l,i:x/32});o.key=l.y-1}}
  for(const b of this.fac){const F=this.def(b),n=F.amb||0;if(!n)continue;let made=0;const used=[];
   const ok=(tx,ty)=>{for(let x=tx-1;x<=tx+1;x++){const t=World.tileAt(x,ty);if(t!==T.WALK&&t!==T.CONC&&t!==T.GRASS)return false}const l=b.lot;if(l&&tx*TS-14<l.x+l.w&&tx*TS+30>l.x&&ty*TS+2<l.y+l.h&&ty*TS+16>l.y)return false;return!World.hit(tx*TS-14,ty*TS+2,44,14)};
   for(let r=1;r<9&&made<n;r++)for(const tx of[b.x+b.w+r,b.x-r-1])for(const ty of[b.y+b.h-1,b.y+b.h,b.y+b.h-3]){if(made>=n)break;if(!ok(tx,ty)||used.some(u=>Math.abs(u[0]-tx)<4&&Math.abs(u[1]-ty)<2))continue;used.push([tx,ty]);made++;const x=tx*TS+8,y=ty*TS+14;Dyn.add({k:'mparked',x,y,b},{x:x-16,y:y-8,w:32,h:9})}}}};
/* ---------- damage, recovery and supplies ---------- */
{const od=damage;damage=function(n,src){const hp=PD.hp;const r=od.apply(this,arguments);const lost=hp-PD.hp;if(PD.hp>0&&lost>0){if(src==='car'){if(lost>=45)Med.add('fracture');else if(lost>=15)Med.add('sprain')}else if(lost>=18&&Math.random()<.6)Med.add('wound')}return r}}
{const a=Surv.canRegen;Surv.canRegen=function(){return a.apply(this,arguments)&&!Med.noRegen()};
 const r=Surv.regen;Surv.regen=function(){return r.apply(this,arguments)*Med.fx('regen')};
 const s=Surv.spd;Surv.spd=function(){return s.apply(this,arguments)*Med.fx('spd')};
 const v=Surv.revive;Surv.revive=function(){Med.ko={x:Pl.x,y:Pl.y,money:PD.money};return v.apply(this,arguments)};
 const c=Surv.consume;Surv.consume=function(i){const s=PD.inv[i];if(!s)return c.apply(this,arguments);const it=ITEMS[s.id],sick=it.sick,hp=PD.hp,cures=it.cures&&Med.has(it.cures);
  /* a cure is worth using even when nothing else needs restoring */
  if(cures&&!(it.heal&&PD.hp<PD.max)&&!(it.th&&PD.thi<96)){if(--s.n<=0)PD.inv[i]=null;Med.cure(it.cures);invChanged();Pl.use=.5;toast(it.n+': '+MCOND[it.cures].n+' treated.');return true}
  const r=c.apply(this,arguments);if(r&&cures){Med.cure(it.cures);toast(it.n+': '+MCOND[it.cures].n+' treated.')}if(r&&sick&&PD.hp<hp)Med.add('stomach');return r}}
{const u=Surv.use;Surv.use=function(i){const s=PD.inv[i];if(s&&ITEMS[s.id].cures&&Med.has(ITEMS[s.id].cures)){this.consume(i);return true}return u.apply(this,arguments)}}
{const ts=Traf.step;Traf.step=function(c,dt){if(c.mpath){if(!c.park)Med.follow(c,dt);return}return ts.apply(this,arguments)}}
/* ---------- careers: medical jobs on the existing career system ---------- */
CAT.med='Medical';
CERTS.firstaid={n:'First Aid Certificate',c:100,q:[['Someone is bleeding. First you','Press on it with something clean','Run away','Take a photo'],['Before helping, check','That it is safe for you','Their wallet','The time'],['Someone is not responding. You','Call for emergency help','Let them sleep','Shake them hard']]};
CERTS.nursing={n:'Nursing Diploma',c:350,q:[['Before touching a patient','Clean your hands','Put on a hat','Check your phone'],['A patient is worried. You','Listen and explain','Tell them to hush','Walk off'],['You are unsure of an instruction. You','Ask before acting','Guess','Ignore it']]};
CERTS.medicine={n:'Medical Degree',c:900,q:[['Before any treatment you need','The patient’s consent','A bigger desk','Silence'],['Two patients arrive. You see first','The most serious','The loudest','The richest'],['Patient records are','Private','Gossip','Optional']]};
AJ('hosprec','med','📋','Hospital Receptionist','Hospital or clinic',9,7,[6,22],rk('Hospital Receptionist'),'Register patients and keep the waiting room calm.',[Qd('c','Register a patient','cnt',[['I have cut my hand.','Register them and alert a nurse','Ask them to come next week','Hand them a leaflet'],['How long is the wait?','Give an honest estimate','No idea, go away','Say one minute'],['Can you tell me about my neighbour?','Records are private','Show them the file','Guess']]),W_('Answer the desk phone','desk'),W_('File patient forms','cab')],{side:1});
AJ('hospclean','med','🧽','Hospital Cleaner','Hospital or clinic',8,6,[5,23],rk('Hospital Cleaner'),'Keep wards and corridors spotless.',[W_('Clean a ward bed area','hbed'),W_('Wipe down the desk','desk',1.8),F_('Restock clean linen','cab','hbed','Linen')],{side:1});
AJ('medasst','med','🩺','Medical Assistant','Hospital or clinic',11,9,[7,21],rk('Medical Assistant'),'Set up rooms, fetch supplies and help the nurses.',[F_('Take supplies to a bed','cab','hbed','Supplies'),W_('Prepare an exam room','hbed'),Qd('c','Settle a patient','hbed',[['I feel dizzy.','Sit them down and tell a nurse','Spin the chair','Ignore it']])],{req:{cert:'firstaid'}});
AJ('nurse','med','💉','Nurse','Hospital or clinic',15,12,[0,24],['Junior Nurse','Staff Nurse','Senior Nurse','Charge Nurse','Matron'],'Check on patients and keep the ward running.',[W_('Check on a patient','hbed'),T_('Take observations','hbed',3),Qd('c','Comfort a patient','hbed',[['I am scared of the results.','Listen and explain what happens next','Say it is probably awful','Change the subject']]),F_('Deliver supplies','cab','hbed','Supplies')],{req:{cert:'nursing',any:{medasst:2}},diff:2});
AJ('medic','med','🚑','Paramedic','Hospital ambulance bay, and call-outs',16,14,[0,24],rk('Paramedic'),'Answer emergency calls and bring people in safely.',[V_('Answer an emergency call','street',[['Someone has fallen and is not moving. You','Check it is safe, then check them','Drag them up','Drive past'],['A crowd has gathered. You','Ask them to give space','Join them','Sound the horn at them']]),W_('Check the ambulance kit','cab'),T_('Hand over a patient','hbed',2)],{req:{cert:'firstaid'},diff:2});
AJ('doctor','med','👨‍⚕️','Doctor','Hospital or clinic',28,18,[0,24],['Junior Doctor','Doctor','Senior Doctor','Consultant','Chief of Medicine'],'Examine patients and decide what happens next.',[T_('Examine a patient','hbed',3),Qd('c','Hold a consultation','desk',[['I have had this pain for weeks.','Ask questions before deciding','Say it is nothing','Book surgery at once'],['Can I skip the follow-up?','Explain why it matters','Sure, never come back','Sigh']]),W_('Write up the notes','desk')],{req:{cert:'medicine',any:{nurse:3}},diff:3});
AJ('hospmgr','med','🏥','Hospital Manager','Central hospital',30,18,[8,19],['Deputy Manager','Hospital Manager','Senior Manager','Operations Director','Chief Executive'],'Budgets, rotas and the whole building.',[T_('Balance the department budget','desk',3),Qd('q','Handle a staffing gap','desk',[['A ward is short tonight. You','Find cover and tell the team','Close your door','Cut breaks']]),W_('Walk the wards','hbed')],{week:1,req:{any:{doctor:3,hosprec:4,nurse:3},cert:'mgmt'},diff:3});
for(const id of['hosprec','hospclean','medasst','nurse','medic','doctor','hospmgr'])JT[id]=JT.officeasst;
/* ---------- interiors ---------- */
function lMed(L){const{P,wall,W,H,b}=L,F=MFAC[b.med-1],split=Math.round(H*.48),rw=(W-16)/F.rooms.length,sign=(x,y,w,t,c)=>P('msign',x,y,w,8,{ns:1,t,c});
 F.rooms.forEach((n,i)=>{const x=Math.round(8+i*rw),w=Math.round(rw);if(i)wall(x,32,3,split-48);
  sign(x+3,21,w-6,n,n==='STAFF ONLY'?'#a02a2a':n==='EMERGENCY'||n==='TRIAGE'?'#c8601a':'#2a5a8a');
  if(n.startsWith('EXAM')){P('hbed',x+w-22,40,16,28);P('desk',x+6,44,24,12,{pc:1})}
  else if(n==='EMERGENCY'||n==='TRIAGE'){P('hbed',x+6,40,16,28,{em:1});P('mmon',x+25,38,10,14);if(w>=62)P('hbed',x+w-22,40,16,28,{em:1})}
  else if(n==='WARD'){P('hbed',x+7,40,16,28,{occ:1});if(w>=52)P('hbed',x+w-23,40,16,28,{occ:i%2})}
  else if(n==='OFFICE'){P('desk',x+10,46,28,12,{pc:1});P('cab',x+w-20,34,14,20)}
  else if(n==='SURGERY'){P('hbed',x+w/2-12,44,24,26,{op:1});P('mmon',x+6,38,10,14)}
  else{P('cab',x+8,34,14,20);if(w>=50)P('desk',x+w-32,48,24,12)}});
 /* waiting room */
 sign(14,split+22,58,'WAITING','#2a5a8a');const rows=H-split>=92?3:2;for(let r=0;r<rows;r++)for(let c=0;c<(W>=300?5:4);c++)P('chair',14+c*16,split+34+r*22,10,10);
 /* reception beside the way in */
 const dx=Math.round(W/2)+14;P('cnt',dx,H-34,44,12);sign(dx-4,H-19,52,'RECEPTION','#2a7a5a');
 if(F.pharm){P('shelf',W-58,split+18,46,11,{mp:1});P('mpharm',W-58,split+44,46,11);sign(W-62,split+8,54,'PHARMACY','#2a8a4a')}
 P('cooler',W-22,H-28,12,14);P('plant',12,32,8,14)}
{const og=Int.gen;Int.gen=function(b){let r;if(b.med&&!b.leg){const k='med_'+b.med,F=MFAC[b.med-1];LSZ[k]=F.size;LFL[k]=F.floor;LAY[k]=lMed;b.leg=k;try{r=og.apply(this,arguments)}finally{delete b.leg}}else r=og.apply(this,arguments);try{Med.populate(b)}catch(e){console.warn('medical room',e)}return r}}
Object.assign(IO,{
 hbed:(g,o,t)=>{BX(g,o,'#e8eef4','#8a96a4');const me=Med.tx&&Med.tx.bed===o;Q(g,'#fff',o.x+3,o.y+2,o.w-6,6);Q(g,o.op?'#2a8a6a':o.em?'#c86a4a':'#6a9ac8',o.x+1,o.y+10,o.w-2,o.h-13);if(me){/* your own head on the pillow, the rest under the blanket */g.save();g.beginPath();g.rect(o.x-4,o.y-10,o.w+8,23);g.clip();g.translate(o.x+o.w/2-Math.round(Pl.x),o.y+22-Math.round(Pl.y));Med.tx.drawing=1;DR.pl(g);Med.tx.drawing=0;g.restore();Q(g,o.op?'#2a8a6a':o.em?'#c86a4a':'#6a9ac8',o.x+1,o.y+12,o.w-2,o.h-15);Q(g,'rgba(255,255,255,.3)',o.x+1,o.y+12,o.w-2,2)}else if(o.occ){Q(g,'#e0b088',o.x+o.w/2-3,o.y+3,6,6);Q(g,'#3a2616',o.x+o.w/2-3,o.y+2,6,2);Q(g,'rgba(255,255,255,.35)',o.x+4,o.y+11,o.w-8,o.h-16+Math.sin(t*2+o.x)*1)}if(o.op){Q(g,'#fff6b0',o.x+o.w/2-6,o.y-6,12,4);Q(g,'#888',o.x+o.w/2-1,o.y-10,2,4)}},
 mmon:(g,o,t)=>{BX(g,o,'#3a4450','#1e242c');Q(g,'#08140c',o.x+1,o.y+1,o.w-2,7);const k=(t*9|0)%8;for(let i=0;i<8;i++)Q(g,'#4ae06a',o.x+1+i,o.y+(i===k?2:5),1,1);Q(g,'#888',o.x+4,o.y+o.h,2,6)},
 mpharm:(g,o)=>{BX(g,o,'#e8f4ec','#3a8a5a');Q(g,'#2a8a4a',o.x+o.w/2-1,o.y+2,3,7);Q(g,'#2a8a4a',o.x+o.w/2-3,o.y+4,7,3)},
 msign:(g,o)=>{g.font='6px monospace';g.textAlign='center';const w=Math.max(12,Math.min(o.w,g.measureText(o.t).width+6)),x=o.x+o.w/2;Q(g,o.c,x-w/2,o.y,w,8);g.fillStyle='#fff';g.fillText(o.t,x,o.y+6,w-2);g.textAlign='left'},
 mact:(g,o,t)=>{const a=o.a,d=a.d;d.x=a.x;d.y=a.y;if(a.seat&&!a.path.length)fSeated(g,a.x,a.y,()=>DR.npc(g,d,t));else DR.npc(g,d,t);if(a.role==='doctor'||a.role==='surgeon'){Q(g,'#3a4450',a.x-2,a.y-10,1,4);Q(g,'#3a4450',a.x+1,a.y-10,1,4)}if(a.role==='nurse'){Q(g,'#d22',a.x-1,a.y-9,2,4);Q(g,'#d22',a.x-2,a.y-8,4,2)}
  const v=MDS.S&&MDS.S.visit;if(a.role==='doctor'&&v&&v.left<=0&&Pl.in&&Med.bi(Pl.in)===v.bi){g.fillStyle='#ffd23f';g.font='bold 9px monospace';g.fillText('!',a.x-2,a.y-24)}
  if(a.say)fBubble(g,a.x,a.y-24,a.say[0])},
 manno:(g,o)=>{if(Med.say)fBubble(g,o.x,o.y,Med.say[0]);const T=Med.tx;if(!T)return;const k=Math.min(.999,T.t/T.dur),S=Med.treatSteps[T.k],bed=T.bed,x=bed.x+bed.w/2;
  if(T.k==='surgery'&&k>.25&&k<.75){g.fillStyle='rgba(0,0,10,'+(.45*Math.sin((k-.25)*2*Math.PI))+')';g.fillRect(0,0,Int.W,Int.H)}
  const y=bed.y+bed.h+16;fBubble(g,x,y,S[k*S.length|0]+'.'.repeat(1+(T.t*3|0)%3));Q(g,'#14181f',x-26,y+4,52,6);Q(g,'#4ae06a',x-25,y+5,Math.round(50*k),4);
  if((T.t*2|0)%2){Q(g,'#d22',bed.x+bed.w+1,bed.y+2,2,6);Q(g,'#d22',bed.x+bed.w-1,bed.y+4,6,2)}}});
{const op=DR.pl;DR.pl=function(g){if(Med.tx&&!Med.tx.drawing)return;return op.apply(this,arguments)}}
{const extra=()=>Med.actors.map(a=>({k:'mact',x:a.x-6,y:a.y-14,w:12,h:14,ns:1,a}));
 const od=Int.draw;Int.draw=function(t){const n=this.o.length;this.o.push(...extra());if(Med.say||Med.tx)this.o.push({k:'manno',x:this.W/2,y:this.H,w:0,h:0});try{return od.apply(this,arguments)}finally{this.o.length=n}};
 const os=Int.scan;Int.scan=function(){if(Med.tx)return null;const n=this.o.length;this.o.push(...extra().filter(o=>!o.a.path.length));try{return os.apply(this,arguments)}finally{this.o.length=n}}}
IA.mact=o=>{const a=o.a,b=Int.b;if(a.role==='patient')return{n:'Patient',a:[E_('Talk',()=>panel('Patient','"'+pickA(MPAT)+'"',[['Get well soon',()=>null]]))]};
 return{n:a.name+' · '+MROLE[a.role].n,a:[E_('Talk',()=>{if(a.role==='recep'){const n=Med.deskNode(b);Med.show(bName(b),n)}else if(a.role==='pharmacist'){Med.show('Pharmacy',Med.pharmNode(b))}else if(a.role==='doctor'||a.role==='surgeon'){Med.show(a.name,Med.doctorNode(b,a))}else if(a.role==='admin')panel(a.name,'"'+pickA(MSAY.admin[a.pers])+'"',[['About working here',()=>Career.bossNode(b)],['Goodbye',()=>null]]);else panel(a.name,'"'+pickA(MSAY[a.role][a.pers])+'"',[['Goodbye',()=>null]])})]}};
IA.mpharm=o=>({n:'Pharmacy Counter',a:[E_('Buy supplies',()=>Med.show('Pharmacy',Med.pharmNode(Int.b)))]});
{const oc=IA.cnt;IA.cnt=o=>Int.b.med?{n:'Reception',a:[E_('Speak to reception',()=>Med.show(bName(Int.b),Med.deskNode(Int.b)))]}:oc(o);
 const os=IA.shelf;IA.shelf=o=>o.mp?{n:'Pharmacy Shelves',a:[E_('Buy supplies',()=>Med.show('Pharmacy',Med.pharmNode(Int.b)))]}:os(o)}
/* ---------- outside ---------- */
DR.mparked=(g,o,t)=>{const x=Math.round(o.x),y=Math.round(o.y);Q(g,'rgba(255,255,255,.55)',x-19,y-11,1,13);Q(g,'rgba(255,255,255,.55)',x+18,y-11,1,13);Veh.spr(g,x,y,1,0,VT[16],'#f4f4f4',1,t,o)};
DR.mmedic=(g,o,t)=>DR.paramed(g,o,t);
DR.mlot=(g,o)=>{const l=o.l,x=l.x+o.i*32,y=l.y,n=l.w/32;Q(g,'#4a4e57',x,y,32,l.h);Q(g,'#d8d8d0',x,y,32,1);Q(g,'#d8d8d0',x,y+l.h-1,32,1);
  if(!o.i){Q(g,'#d8d8d0',x,y,1,l.h);for(const r of[2,24,46])Q(g,'#d8d8d0',x+2,y+r,38,1);Q(g,'#d8d8d0',x+40,y+2,1,45)}
  if(o.i===n-1){Q(g,'#d8d8d0',x+31,y,1,l.h);for(const r of[2,24,46])Q(g,'#d8d8d0',x-8,y+r,38,1);Q(g,'#d8d8d0',x-9,y+2,1,45)}
  if(o.i===(n>>1)){Q(g,'#2a5a9a',x-5,y+3,11,11);g.fillStyle='#fff';g.font='bold 9px monospace';g.textAlign='center';g.fillText('P',x+.5,y+12);g.textAlign='left'}};
DR.mpatient=(g,o,t)=>{DR.injured(g,o,t);if(Math.sin(t*5)>0){g.fillStyle='#ff5a4a';g.font='bold 9px monospace';g.textAlign='center';g.fillText('!',o.x,o.y-12);g.textAlign='left'}};
AC.mparked=o=>({n:'Ambulance',a:[E_('Talk to the crew',()=>panel('Ambulance crew','"'+pickA(MSAY.medic[pickA(MPERS)])+'"',[['Goodbye',()=>null]]))]});
AC.mmedic=o=>({n:'Paramedic',a:[E_('Talk',()=>Med.show('Paramedic',Med.medicNode()))]});
AC.mpatient=o=>({n:'Person taken unwell',a:[E_('Call an ambulance',()=>{const I=Med.inc;if(!I||I.phase!=='down')return toast('Help is already on the way.');Med.call()}),
  R_('Give first aid (Bandage)',()=>{const I=Med.inc;if(!I||I.phase!=='down')return toast('Leave it to the paramedics.');if(!take('bandage',1))return toast('You need a Bandage.');PD.rep=Math.min(100,PD.rep+3);Eco.q(20,'Tip: first aid');toast('You patch them up and they get back on their feet. +$20');Med.endIncident()})]});
const mCross=(g,x,y,c,bg)=>{Q(g,bg||'#fff',x-6,y-6,12,12);Q(g,c,x-1,y-4,3,8);Q(g,c,x-4,y-1,9,3)};
const mShape=(g,o,F,t)=>{const x=o.x*TS,y=o.y*TS,w=o.w*TS,rh=(o.h-2)*TS,wy=y+rh,dx=x+o.dc*TS,lit=Env.night>.4?'#ffe9a0':'#9fd3f0';
 const windows=(wx,top,ww,rows)=>{for(let r=0;r<rows;r++)for(let i=wx+4;i<wx+ww-8;i+=11){Q(g,'#2a2f3a',i,top+r*11,8,8);Q(g,lit,i+1,top+1+r*11,6,6)}};
 if(F.t==='central'){/* raised middle block, flag masts and a helipad */const tw=Math.round(w*.46),tx=x+Math.round((w-tw)/2);Q(g,'rgba(0,0,0,.25)',tx+4,y-24,tw,36);Q(g,F.wall,tx,y-28,tw,38);Q(g,F.roof,tx-2,y-34,tw+4,7);windows(tx,y-22,tw,2);mCross(g,tx+tw/2,y-42,'#d22');
  const r=Math.max(7,Math.min(11,rh/2)),hx=x+Math.round((tx-x)/2),hy=y+Math.round(rh/2)-2;g.fillStyle='#4a4e57';g.beginPath();g.arc(hx,hy,r,0,7);g.fill();g.strokeStyle='#ffd23f';g.stroke();g.fillStyle='#ffd23f';g.font='bold 9px monospace';g.textAlign='center';g.fillText('H',hx,hy+3);g.textAlign='left';
  for(const mx of[x+w-10,x+w-22]){Q(g,'#888',mx,y-16,1,18);Q(g,mx>x+w-16?'#d22':'#2a6ab0',mx+1,y-16,8,5)}}
 else if(F.t==='district'){/* a stair tower at one end and plant on the roof */const tx=o.med%2?x+w-28:x+4;Q(g,'rgba(0,0,0,.25)',tx+4,y-24,24,30);Q(g,F.wall,tx,y-28,24,36);Q(g,F.roof,tx-2,y-33,28,6);mCross(g,tx+12,y-18,F.col);windows(tx,y-7,24,1);
  const ax=o.med%2?x+8:x+w-46;for(let i=0;i<2;i++){Q(g,'#8a929c',ax+i*20,y+4,15,10);Q(g,'#5a6068',ax+i*20+3,y+6,9,6)}}
 else if(F.t==='clinic'){/* pitched gables: one wide, or two side by side */const twin=o.med%2,n=twin?2:1,gw=(w-12)/n;for(let i=0;i<n;i++){const a=x+6+i*gw,m=a+gw/2;g.fillStyle=F.roof;g.beginPath();g.moveTo(a,y+8);g.lineTo(m,y-20);g.lineTo(a+gw,y+8);g.fill();g.strokeStyle='#f0ead8';g.lineWidth=2;g.beginPath();g.moveTo(a,y+8);g.lineTo(m,y-20);g.lineTo(a+gw,y+8);g.stroke();g.lineWidth=1;mCross(g,m,y-2,F.col)}}
 else if(F.t==='private'){/* glass top floor and a columned entrance */Q(g,'#c8a040',x+8,y-20,w-16,3);Q(g,'#2a4a6a',x+10,y-17,w-20,22);for(let i=x+12;i<x+w-12;i+=10){Q(g,Env.night>.4?'#ffe9a0':'#7ab8e0',i,y-15,8,18);Q(g,'rgba(255,255,255,.35)',i+1,y-14,2,14)}
  Q(g,'#c8a040',dx-9,wy+6,34,4);for(const c of[dx-7,dx+20]){Q(g,'#f4eee0',c,wy+10,4,22);Q(g,'#c8a040',c-1,wy+30,6,2)}}
 else{/* drive-in canopy and a flashing beacon */Q(g,'#4a4e57',x+w/2-7,y-6,14,10);const on=(t*3|0)%2;Q(g,on?'#ff3a3a':'#3a6aff',x+w/2-4,y-13,8,8);if(Env.night>.3)Q(g,on?'rgba(255,60,60,.25)':'rgba(70,120,255,.25)',x+w/2-12,y-21,24,24);
  Q(g,'#e0641e',x,wy,w,3);const cx=Math.max(x,dx-20),cw=56;for(let i=0;i<cw;i+=8)Q(g,i%16?'#fff':'#d22',cx+i,wy+8,8,6);Q(g,'#888',cx+2,wy+14,2,18);Q(g,'#888',cx+cw-4,wy+14,2,18)}};
{const ob=DR.b;DR.b=function(g,o,t){const F=o.med&&MFAC[o.med-1],s=o.s;if(F)o.s=0;ob.apply(this,arguments);if(!F)return;o.s=s;mShape(g,o,F,t);const p=roofSign(g,o,o.hn,F.col);if(p){const x=Math.round(p.x),y=Math.round(p.y)-17;Q(g,'#fff',x-6,y,12,12);Q(g,'#d22',x-1,y+2,3,8);Q(g,'#d22',x-4,y+5,9,3);if(Env.night>.4){Q(g,'rgba(255,90,90,.25)',x-9,y-3,18,18)}}}}
/* ---------- map ---------- */
{const i=UIP.LEG.findIndex(l=>l[0]==='medical');UIP.LEG.splice(i<0?UIP.LEG.length:i+1,0,['pharm','Pharmacies','#4ad0b0']);if(i<0)UIP.LEG.push(['medical','Hospitals & clinics','#ff6a6a'])}
{const om=UIP.mapOpen;UIP.mapOpen=function(){om.apply(this,arguments);const M=UIP.M;for(const m of M.st)if(m.k==='medical'&&!m.med)m.k='pharm';for(const b of Med.fac)M.st.push({k:'medical',med:1,b,x:b.dx/TS,y:b.dy/TS,n:bName(b)+' · '+Med.def(b).kind})}}
{const c=$('bm');let at=null;c.addEventListener('mousedown',e=>{at=[e.clientX,e.clientY]});c.addEventListener('mouseup',e=>{const h=UIP.M.mx!==undefined&&at&&Math.hypot(e.clientX-at[0],e.clientY-at[1])<4;at=null;if(!h)return;
  const s=640/W*UIP.M.z,m=UIP.M.st.find(m=>m.med&&!UIP.M.hid.medical&&Math.hypot(320+(m.x-UIP.M.cx)*s-UIP.M.mx,320+(m.y-UIP.M.cy)*s-UIP.M.my)<10);if(!m)return;Housing.wp=[m.b.dx,m.b.dy];toast('📍 Waypoint to '+bName(m.b)+'.')})}
/* ---------- the phone app ---------- */
Med.phone=function(ui){const{el,btn,title,body}=ui,S=this.S(),card=()=>el('div','padding:6px;margin:4px 0;background:rgba(255,255,255,.07);border-radius:8px'),tx=(t,p)=>el('div','font-size:10px;opacity:.85;white-space:pre-line',t,p),bold=(t,p)=>el('div','font-size:12px;font-weight:bold',t,p),wide='width:100%';
 title('Health');const bar=el('div','display:flex;gap:3px;flex-wrap:wrap');for(const[k,n]of[['home','Me'],['near','Nearby'],['ins','Insurance'],['log','Records']])btn((this.pv===k?'● ':'')+n,()=>{this.pv=k},'flex:1;font-size:10px;padding:4px',bar);
 if(this.pv==='home'){const why=this.canCall();const e=btn('Call emergency services',()=>{Ph.close();this.call()},wide+';background:#a8282a');if(why){e.disabled=true;e.style.opacity=.5;tx(why)}
  tx(this.statusTxt(),card());const a=S.appt;if(a){const c=card();bold('Appointment',c);tx(MTREAT[a.k].n+'\n'+this.when(a.t)+'\n'+bName(this.at(a.bi)),c);btn('Directions',()=>this.mark(this.at(a.bi)),'',c);btn('Cancel',()=>{S.appt=null},'margin-left:4px',c)}else tx('No appointments.');
  if(S.visit)tx('In the queue at '+bName(this.at(S.visit.bi))+(S.visit.left>0?', please wait.':': the doctor is ready.'),card())}
 else if(this.pv==='near'){for(const b of this.near()){const c=card(),F=this.def(b);bold(bName(b),c);tx(F.kind+' · '+this.dist(b)+' tiles\n'+this.hoursTxt(b)+'\n'+F.svc.map(k=>MTREAT[k].n+' $'+this.quote(b,k).pay).join(' · '),c);btn('Directions',()=>this.mark(b),'',c);if(F.svc.some(k=>k!=='emergency'))btn('Book',()=>{Ph.close();this.show(bName(b),this.bookNode(b,()=>null))},'margin-left:4px',c)}}
 else if(this.pv==='ins'){const P=this.plan();if(P)tx(P.n+' cover until day '+(P.until+1)+'\nPays '+Math.round(P.pub*100)+'% at public and '+Math.round(P.priv*100)+'% at private facilities.\nUsed $'+P.used+' of $'+P.cap+' this week.',card());
  else for(const k in MPLAN){const x=MPLAN[k],c=card();bold(x.n+' · $'+Math.round(x.w*Eco.ci())+' a week',c);tx(Math.round(x.pub*100)+'% public · '+Math.round(x.priv*100)+'% private · pays up to $'+x.cap,c);btn('Buy',()=>this.buyPlan(k),wide,c)}}
 else{if(!S.records.length)tx('No treatment records yet.');for(const r of S.records)tx('Day '+(r.d+1)+' · '+r.what+' · $'+r.cost+'\n'+r.at,card())}};
Med.mark=function(b){Jobs.wp=b;toast('📍 Waypoint set: '+bName(b))};
/* ---------- wiring ---------- */
{const oup=Jobs.update;Jobs.update=function(dt){const r=oup.apply(this,arguments);try{Med.update(dt)}catch(e){console.warn('medical',e)}return r}}
{const og=genWorld;genWorld=function(){MDS.S=Med.fresh();Med.actors=[];Med.inc=null;Med.ko=null;Med.tx=null;Med.visitors=[];Med.walk=[];Med.pv='home';const r=og.apply(this,arguments);try{Med.gen()}catch(e){console.warn('medical gen',e)}return r}}
Save.ROOTS.push(['Medical',()=>MDS.S]);
{const oa=Save.apply;Save.apply=function(){const r=oa.apply(this,arguments);try{Med.afterLoad()}catch(e){console.warn('medical load',e)}return r}}
{const oi=Prop.isHome;Prop.isHome=function(b){return!(b&&b.med)&&oi.apply(this,arguments)}}
/* ---------- achievements ---------- */
{if(!ACH_CATS.some(c=>c[0]==='med'))ACH_CATS.splice(ACH_CATS.length-1,0,['med','🏥','Health']);
 const add=()=>{const S=()=>Med.S(),A=(id,tier,n,d,prog,rw)=>{if(!Ach.list.some(a=>a.id===id))Ach.list.push({id,cat:'med',tier,n,d,prog,rw,secret:false})};
  A('md_first',0,'First Check-Up','Visit a hospital or clinic for the first time',()=>[S().count,1],{cash:50});A('md_safe',0,'Better Safe','Receive medical treatment',()=>[S().treats,1],{cash:75});
  A('md_three',1,'City Healthcare','Visit three different medical facilities',()=>[Object.keys(S().visits).length,3],{cash:200});A('md_call',1,'Emergency Response','Successfully request emergency assistance',()=>[S().calls,1],{cash:150});
  A('md_regular',2,'Regular Patient','Make eight visits to medical facilities',()=>[S().count,8],{cash:300})};
 const ob=Ach.build;Ach.build=function(){const r=ob.apply(this,arguments);add();return r};if(Ach.list)add()}
