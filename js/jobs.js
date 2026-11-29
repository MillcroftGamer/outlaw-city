'use strict';
/* ===== JOBS: definitions, applications, shifts, XP/levels, achievements, markers ===== */
const LV=[0,60,170,380,750],CLV=[0,100,300,700,1400,2600,4500];
const JB={
 delivery:{n:'Delivery Driver',ic:'📦',wpn:'Depot (warehouse)',hrs:[6,22],hr:0,cash:1,side:1,diff:1,t:['Trainee Driver','Delivery Driver','Senior Driver','Route Lead','Fleet Chief'],tk:['Load parcels at the depot','Deliver each parcel before the timer runs out','Shop drops restock the shelves'],d:'Collect parcels at the depot and deliver them to homes and shops. Fast deliveries earn bonuses, and drops at shops restock their shelves.'},
 taxi:{n:'Taxi Driver',ic:'🚕',wpn:'Taxi rank (petrol station)',hrs:[0,24],hr:0,cash:1,side:1,diff:2,req:{any:{delivery:2},career:2},t:['Cabbie','Taxi Driver','Senior Cabbie','Cab Captain','Taxi King'],tk:['Pick up waiting passengers','Drive them to their destination','Gentle driving earns tips'],d:'Pick up passengers waiting around town and drive them to their destination. Fares depend on distance; smooth, fast rides earn tips.'},
 truck:{n:'Truck Driver',ic:'🚚',wpn:'Freight depot (warehouse/factory)',hrs:[5,21],hr:0,cash:1,diff:3,req:{any:{delivery:3,taxi:3},career:3},t:['Trucker','Hauler','Long-Haul Driver','Freight Captain','Logistics Chief'],tk:['Drive a Delivery Van or Pickup Truck','Load cargo at the depot','Haul it to a far depot, undamaged'],d:'Haul freight between depots in a Delivery Van or Pickup Truck. Long distances, big pay, but damaged cargo pays less.'},
 shop:{n:'Shop Assistant',ic:'🛒',wpn:'Any shop',hrs:[9,18],hr:9,diff:1,t:['Trainee','Shop Assistant','Senior Assistant','Supervisor','Store Manager'],tk:['Serve customers at the counter','Restock the shelves from the storeroom'],d:'Work behind the counter: serve customers by ringing up what they ask for, and restock the shelves from the storage boxes.'},
 construction:{n:'Construction Worker',ic:'👷',wpn:'Construction office',hrs:[7,16],hr:14,diff:2,t:['Labourer','Builder','Skilled Builder','Foreman','Site Manager'],tk:['Travel to the building site','Haul bricks, mix cement, hammer the frame','Finish the wall'],d:'Travel to building sites and put up walls: haul bricks, mix cement and hammer the frame. Hard on your stamina; a hammer in hand speeds you up.'},
 mechanic:{n:'Mechanic',ic:'🔧',wpn:'Repair shop',hrs:[8,17],hr:13,diff:2,req:{any:{shop:2,warehouse:2,factory:2,construction:2},career:3},t:['Apprentice','Mechanic','Senior Mechanic','Master Mechanic','Garage Owner'],tk:['Find the broken-down vehicle','Diagnose the fault','Fit the right parts'],d:'Take repair requests: find the broken-down vehicle, diagnose the fault, then fix it with the correct parts (the garage supplies a kit each shift).'},
 cleaner:{n:'Cleaner',ic:'🧹',wpn:'Office',hrs:[17,24],hr:8,side:1,diff:1,t:['Cleaner','Senior Cleaner','Team Cleaner','Cleaning Lead','Facilities Boss'],tk:['Sweep litter and mop spills','Empty the rubbish at the chute'],d:'Clean the workplace after hours: sweep the litter, mop the spills and empty the bags at the rubbish chute.'},
 security:{n:'Security Guard',ic:'🛡️',wpn:'Bank / office / warehouse',hrs:[20,30],hr:11,diff:2,req:{career:2,rep:-10,clean:1},t:['Night Watch','Security Guard','Senior Guard','Patrol Chief','Head of Security'],tk:['Patrol every checkpoint','Deal with trespassers'],d:'Patrol the checkpoints around the building through the night and deal with trespassers. Needs a clean record.'},
 factory:{n:'Factory Worker',ic:'🏭',wpn:'Factory',hrs:[6,18],hr:11,diff:1,t:['Operator','Line Worker','Machinist','Line Supervisor','Plant Manager'],tk:['Run each machine','Time your presses for quality','Hit the quota'],d:'Run the machines on the factory floor. Time your presses to make quality products and hit the shift quota.'},
 farmer:{n:'Farmer',ic:'🌾',wpn:'Farm',hrs:[6,18],hr:7,cash:0,side:1,diff:1,t:['Farmhand','Farmer','Senior Farmer','Estate Farmer','Agri-Boss'],tk:['Till and sow the plots','Water and wait for crops to grow','Harvest and deliver'],d:'Till, sow, water and harvest crops, then deliver the harvest to the farmhouse. Crops take a few in-game hours to grow, and the food supply benefits.'},
 restaurant:{n:'Restaurant Worker',ic:'🍽️',wpn:'Restaurant',hrs:[11,23],hr:8,diff:1,t:['Dishwasher','Waiter','Senior Waiter','Head Chef','Restaurant Manager'],tk:['Take orders from tables','Cook in the kitchen','Serve before they leave'],d:'Take orders at the tables, cook in the kitchen and serve hungry customers before they walk out. Tips come in cash on top of the wage.'},
 warehouse:{n:'Warehouse Worker',ic:'📋',wpn:'Warehouse',hrs:[7,16],hr:10,diff:1,t:['Packer','Warehouse Hand','Forklift Hand','Stock Lead','Warehouse Boss'],tk:['Pick crates from the loading bay','Shelve each crate in the right aisle'],d:'Move crates from the loading bay to the correct shelves. Accuracy counts toward your bonus.'},
 courier:{n:'Courier',ic:'✉️',wpn:'Courier desk (office)',hrs:[8,20],hr:0,cash:1,side:1,diff:1,t:['Runner','Courier','Express Courier','Courier Captain','Dispatch Chief'],tk:['Collect urgent envelopes','Deliver on foot before time runs out','Chain deliveries for streak bonuses'],d:'Rush urgent envelopes between businesses on foot. Deliver on time to build a streak multiplier.'},
 owner:{n:'Business Owner',ic:'💼',wpn:'Your businesses',hrs:[0,24],hr:0,diff:3,t:['Shop Owner','Proprietor','Entrepreneur','Magnate','Tycoon'],tk:['Own a business','Earn profits for experience'],d:'Own and run businesses. You earn Owner experience each day your businesses turn a profit.'}};
const JT={};
const Jobs={xp:{},main:null,side:null,shift:null,log:[],st:{earned:0,tasks:0,shifts:0,deliv:0,fares:0},ach:{},cool:{},wp:null,mg:null,carry:null,boards:[],_u:0,
 reset(){this.xp={};this.main=null;this.side=null;this.shift=null;this.log=[];this.st={earned:0,tasks:0,shifts:0,deliv:0,fares:0,kinds:{}};this.ach={};this.cool={};this.wp=null;this.mg=null;this.carry=null;Pl.work=null},
 lvl(id){const x=this.xp[id]|0;let l=1;for(let i=1;i<LV.length;i++)if(x>=LV[i])l=i+1;return l},
 lmul(id){return 1+.18*(this.lvl(id)-1)},
 title(id){return JB[id].t[this.lvl(id)-1]},
 cxp(){let s=0;for(const k in this.xp)s+=this.xp[k];return s},
 career(){const x=this.cxp();let l=1;for(let i=1;i<CLV.length;i++)if(x>=CLV[i])l=i+1;return l},
 hours(id,b){return(b&&b.hrs&&JB[id].hr&&b.biz)?b.hrs:JB[id].hrs},
 inWin(h,r){const t=Env.t;return r[1]>24?(t>=r[0]||t<r[1]-24):t>=r[0]&&t<r[1]},
 htxt(r){return r[0]+':00–'+(r[1]%24)+':00'},
 wage(id){const J=JB[id];return J.hr?'$'+Math.round(J.hr*this.lmul(id)*Eco.wi())+'/h + task pay':'Task pay (paid in cash)'},
 /* ----- world setup: which buildings offer which jobs, boards, company vehicles ----- */
 gen(){this.reset();this.boards=[];let nb=0;
  for(const b of World.blds){b.jobs=null;if(b.ab)continue;const h=hash(b.x,b.y,41),L=[];
   if(b.n==='Warehouse'){L.push('delivery','warehouse');if(h<.5)L.push('truck')}
   else if(b.n==='Factory'){L.push('factory');if(h<.4)L.push('truck')}
   else if(b.n==='Farmhouse')L.push('farmer');
   else if(b.leg||b.n==='Warehouse'&&b.leg){}
   else if(b.n==='Office'){const O=['construction','cleaner','security','courier'];L.push(O[(h*4)|0],O[((h*4)|0)+1&3]);if(L[0]===L[1])L.pop()}
   else if(b.biz==='bank')L.push('security');
   else if(b.biz==='petrol'){L.push('shop');if(h<.8)L.push('taxi')}
   else if(b.biz==='restaurant')L.push('restaurant');
   else if(b.biz==='repair')L.push('mechanic','shop');
   else if(['grocery','clothing','hardware','medical','weapons'].includes(b.biz))L.push('shop');
   if(L.length){b.jobs=L;nb++}}
  {const offs=World.blds.filter(b=>!b.ab&&b.n==='Office'&&!b.leg);for(const id of['construction','cleaner','security','courier']){if(offs.length&&!offs.some(o=>o.jobs&&o.jobs.includes(id))){const o=offs.find(o=>o.jobs&&o.jobs.length<3)||offs[0];if(!o.jobs){o.jobs=[];nb++}o.jobs.push(id)}}}
  const urb=[0,1,4,5];let n=Disc.scatter((t,x,y)=>(t===T.WALK||t===T.CONC)&&urb.includes(Disc.reg(x,y)),46,(x,y)=>{const o=World.addProp('jboard',x,y,0);this.boards.push(o)},16);
  for(const b of World.blds){if(!b.jobs)continue;
   if(b.jobs.includes('taxi')||b.jobs.includes('delivery')||b.jobs.includes('truck')){const v=b.jobs.includes('taxi')?2:(b.jobs.includes('truck')&&hash(b.x,b.y,42)<.5?5:3),x=(b.x+b.dc+4)*TS+8,y=(b.y+b.h+1)*TS+14;if(Disc.free(x,y,28,18)&&World.tileAt(x/TS|0,(y-8)/TS|0)!==T.WATER)World.addProp('car',x,y,v)}
   if(!b.leg&&(b.n==='Warehouse'||b.n==='Factory'||b.n==='Office')){const x=(b.x+b.dc-2)*TS+8,y=(b.y+b.h+1)*TS+14;if(Disc.free(x,y,14,12))this.boards.push(World.addProp('jboard',x,y,0))}}
  this.nb=nb},
 /* ----- employer + application ----- */
 employer(b){if(this._em)return this._em;const h=hash(b.x,b.y,8);return{name:b.kp?b.kp.name:FN[h*FN.length|0]+' '+LNM[hash(b.x,b.y,9)*LNM.length|0],pers:b.kp?b.kp.pers:PERS[hash(b.x,b.y,10)*PERS.length|0]}},
 holds(id,b){const m=this.main,s=this.side;return(m&&m.id===id&&(!b||m.b===b))||(s&&s.id===id&&(!b||s.b===b))},
 reqs(id){const J=JB[id],r=J.req,out=[];if(id==='owner'){if(!World.blds.some(b=>b.own))out.push('own a business');return out}
  if(!r)return out;if(r.career&&this.career()<r.career)out.push('Career level '+r.career+' (you: '+this.career()+')');
  if(r.any){let ok=false;for(const k in r.any)if(this.lvl(k)>=r.any[k]&&(this.xp[k]|0)>0)ok=true;if(!ok&&!(r.career&&this.career()>=r.career+1))out.push('Experience: '+Object.keys(r.any).map(k=>JB[k].n+' level '+r.any[k]).join(' or ')+' (or one level above the career minimum)')}
  if(r.rep!=null&&PD.rep<r.rep)out.push('Reputation of at least '+r.rep);if(r.clean&&PD.heat>0)out.push('No active police wanted level');return out},
 ivNode(b,id){const J=JB[id],em=this.employer(b),hr=this.hours(id,b),back=['Not now',()=>null];
  if(this.holds(id,b))return N(em.name+': "You already work for us. Need anything else?"',['What do I need to do?',()=>N(J.tk.join('\n• '),back)],['Quit this job',()=>{this.quit(this.main&&this.main.id===id&&this.main.b===b?'main':'side');return N('"Sorry to see you go. Good luck."',['OK',()=>null])}],back);
  const greet={friendly:"Hi there! Great timing.",greedy:"Time is money, so listen up.",suspicious:"Hm. Who are you? Anyway.",lazy:"Oh... another applicant. Fine.",helpful:"Welcome! Let me explain."}[em.pers]||'Hello.';
  return N(em.name+': "'+greet+' We have an opening for a '+J.n+' at '+bName(b)+'. Pay: '+this.wage(id)+'. Hours: '+this.htxt(hr)+'."',['Apply',()=>this.applyNode(b,id)],['What does the job involve?',()=>N(J.d+'\n\n• '+J.tk.join('\n• '),['Apply',()=>this.applyNode(b,id)],back)],back)},
 applyNode(b,id){const J=JB[id],em=this.employer(b),k=b.x+','+b.y+','+id,rq=this.reqs(id),ok=['OK',()=>null];
  if(this.cool[k]===Ev.day)return N('"I told you, we are not hiring you. Try again tomorrow."',ok);
  if(rq.length){this.cool[k]=Ev.day;return N(em.name+': "Sorry, we need '+rq.join(', ')+'. Come back when you have more experience."',ok)}
  const slot=this.slotFor(id);if(!slot)return N('"You already have a main job (also check your side job). Quit it first from the Jobs menu (J)."',ok);
  let p=.92;if(PD.rep<-20)p-=.3;if(PD.heat>0)p-=.4;if(em.pers==='suspicious')p-=.12;if(em.pers==='friendly'||em.pers==='helpful')p+=.05;if(this.cxp()>200)p+=.05;if(typeof Record!=='undefined')p-=.05*Record.lvl();
  if(hash(b.x,b.y,Ev.day*7+id.length)>p){this.cool[k]=Ev.day;return N(em.name+': "I\'m afraid we found someone else. Try again tomorrow."',ok)}
  this.hire(id,b,slot);return N(em.name+': "You\'re hired as '+this.title(id)+'! Start a shift from the Jobs menu (J), any time between '+this.htxt(this.hours(id,b))+'."',['Great!',()=>null])},
 slotFor(id){if(!this.main)return'main';if(JB[id].side&&!this.side&&this.main.id!==id)return'side';return null},
 hire(id,b,slot){this[slot]={id,b,since:Ev.day};this.wp=null;toast('💼 Hired: '+JB[id].n+' at '+bName(b));this.chk()},
 quit(slot){const j=this[slot];if(!j)return;if(this.shift&&this.shift.slot===slot)this.end('You quit.');this[slot]=null;toast('You quit your job as '+JB[j.id].n+'.')},
 /* ----- shifts ----- */
 start(slot){const j=this[slot];if(!j)return;if(this.shift)return toast('Finish your current shift first.');const r=this.hours(j.id,j.b);if(!this.inWin(j.id,r))return toast('Outside working hours ('+this.htxt(r)+')');
  const q=4+this.lvl(j.id)*1;this.shift={id:j.id,slot,b:j.b,t0:Env.t,d0:Ev.day,earn:0,done:0,quota:q,objs:[],data:{},task:null,fails:0,hrsEnd:r};this.st.shifts++;this.st.kinds[j.id]=1;
  toast('Shift started: '+JB[j.id].n);JT[j.id].begin(this.shift);if(Pl.in)this.onEnter(Pl.in);this.chk()},
 end(why){const sh=this.shift;if(!sh)return;const J=JB[sh.id];this.clear();let hrs=Math.max(0,(Env.t-sh.t0)+(Ev.day-sh.d0)*24);hrs=Math.min(hrs,12);
  let pay=0;if(J.hr){pay=Math.round(hrs*J.hr*this.lmul(sh.id)*Eco.wi()*(J.flat||sh.done>=Math.min(sh.quota,3)?1:.6))}pay+=Math.round(sh.earn);
  if(pay>0){Eco.earn(pay,'Salary: '+J.n,true);this.st.earned+=pay-Math.round(sh.earn)}
  if(sh.done>=sh.quota)this.addXp(sh.id,15,'shift complete');
  panel('Shift Report','💼 '+J.n+' – '+why+'\nTasks completed: '+sh.done+' / '+sh.quota+(J.hr?'\nHours worked: '+hrs.toFixed(1):'')+'\n'+(pay>0?'Paid into your bank account: $'+pay:J.cash?'Task payments were paid in cash during the shift.':'No pay this time.'));
  this.shift=null;this.carry=null;this.chk()},
 clear(){const sh=this.shift;if(!sh)return;for(const o of sh.objs)Dyn.remove(o);sh.objs=[];Pl.work=null;this.mg=null;this.carry=null;hideJobUI()},
 /* ----- paying + progression ----- */
 /* pay scale per job: tuned so task income is roughly $15-25 per real minute (walk 5 tiles/s, 1 game hour = 72s) */
 PS:{delivery:.22,taxi:.4,truck:.4,courier:.3,shop:.5,restaurant:.5,warehouse:.4,factory:.3,cleaner:.55,construction:.5,mechanic:.4,security:.5,farmer:.5,owner:1},
 pay(sh,amt,xp,label){const J=JB[sh.id];amt=amt<=0?0:Math.max(1,Math.round(amt*(this.PS[sh.id]||.5)*this.lmul(sh.id)*Eco.wi()*(sh.id==='delivery'||sh.id==='courier'||sh.id==='truck'?Eco.jobMul('deliv'):1)*(sh.id==='construction'?Eco.jobMul('constr'):1)));
  if(amt>0){sh.tot=(sh.tot|0)+amt;if(J.cash)Eco.earn(amt,'Wages: '+J.n+' – '+label);else{sh.earn+=amt;toast('✔ '+label+'  (+$'+amt+' on your payslip)')}this.st.earned+=J.cash?amt:0}
  sh.done++;this.st.tasks++;this.log.unshift({d:Ev.day,t:Env.t,job:sh.id,label,pay:amt});if(this.log.length>40)this.log.pop();this.addXp(sh.id,xp||8,label);this.chk()},
 addXp(id,x,why){const l0=this.lvl(id);this.xp[id]=(this.xp[id]|0)+x;const l1=this.lvl(id);if(l1>l0){toast('⭐ Promoted: '+this.title(id)+'!  Wage x'+this.lmul(id).toFixed(2));PD.rep=Math.min(100,PD.rep+2)}},
 ACH:[['first','First Paycheck','Earn money from a job',()=>Jobs.st.earned>0||Jobs.st.tasks>0,50],['t10','Getting Busy','Complete 10 tasks',()=>Jobs.st.tasks>=10,100],['t50','Hard Worker','Complete 50 tasks',()=>Jobs.st.tasks>=50,250],['t200','Workaholic','Complete 200 tasks',()=>Jobs.st.tasks>=200,800],
  ['l3','Promoted','Reach level 3 in any job',()=>Object.keys(Jobs.xp).some(k=>Jobs.lvl(k)>=3),200],['l5','Top of the Ladder','Reach level 5 in any job',()=>Object.keys(Jobs.xp).some(k=>Jobs.lvl(k)>=5),1000],['c4','Career Climber','Reach career level 4',()=>Jobs.career()>=4,400],
  ['e1k','Earner','Earn $1,000 from jobs',()=>Jobs.st.earned>=1000,150],['e10k','Big Earner','Earn $10,000 from jobs',()=>Jobs.st.earned>=10000,1000],['jack','Jack of All Trades','Work 5 different jobs',()=>Object.keys(Jobs.st.kinds||{}).length>=5,500],
  ['d25','Delivery King','Make 25 deliveries',()=>Jobs.st.deliv>=25,300],['f20','Cab Legend','Complete 20 taxi fares',()=>Jobs.st.fares>=20,300],['own','Boss','Buy your first business',()=>World.blds.some(b=>b.own),300],['own3','Tycoon','Own 3 businesses',()=>World.blds.filter(b=>b.own).length>=3,1500],
  ['sav','Saver','Hold $5,000 in the bank',()=>PD.bank>=5000,400],['rich','Wealthy','Hold $25,000 in cash and bank',()=>PD.bank+PD.money>=25000,1500]],
 chk(){for(const a of this.ACH)if(!this.ach[a[0]]&&a[3]()){this.ach[a[0]]=Ev.day+1;Eco.q(Math.round(a[4]*.5),'Achievement: '+a[1]);toast('🏆 Achievement: '+a[1]+'  (+$'+Math.round(a[4]*.5)+')')}},
 statLine(){const m=this.main,s=this.side,f=j=>JB[j.id].ic+' '+this.title(j.id)+' (Lv '+this.lvl(j.id)+') – '+bName(j.b);return(m?f(m):'Unemployed')+(s?'  ·  Side: '+f(s):'')+(this.shift?'  ·  ON SHIFT':'')},
 careerLine(){return'Level '+this.career()+' · '+this.cxp()+' XP · '+this.st.tasks+' tasks · $'+this.st.earned+' earned from work'},
 /* ----- helpers for task code ----- */
 task(sh,t){t.t0=Env.t;t.el=0;sh.task=t;return t},
 doorSpot(b,off){const x=b.dx+(off==null?13:off),y=b.dy+6;return World.hitS(x-6,y-6,12,6)?[b.dx-13,b.dy+6]:[x,y]},
 pickB(pred,cx,cy,r0,r1){const L=World.blds.filter(b=>b.dx!=null&&!b.ab&&pred(b)),sc=[];for(const b of L){const d=Math.hypot(b.dx-cx,b.dy-cy)/TS;if(d>=r0&&d<=r1)sc.push(b)}
  const P=sc.length?sc:L.filter(b=>Math.hypot(b.dx-cx,b.dy-cy)/TS>=r0*.5);return P.length?P[NPC.rn()*P.length|0]:null},
 spotNear(cx,cy,r0,r1,okT){for(let i=0;i<60;i++){const a=NPC.rn()*6.283,r=r0+NPC.rn()*(r1-r0),tx=(cx+Math.cos(a)*r)/TS|0,ty=(cy+Math.sin(a)*r)/TS|0;if(tx<2||ty<2||tx>W-3||ty>H-3)continue;const t=World.tileAt(tx,ty);if(!okT(t))continue;const x=tx*TS+8,y=ty*TS+12;if(Disc.free(x,y,16,16))return[x,y]}return null},
 /* world / interior job objects (single interaction spec) */
 wobj(sh,s){const o=Object.assign({k:'jt',key:s.y,mark:1,name:'Task',w:12,h:12},s);Dyn.add(o);sh.objs.push(o);return o},
 iobj(s){const o=Object.assign({k:'jt',mark:1,name:'Task',w:s.w||14,h:s.h||12},s);Int.o.push(o);return o},
 drop(sh,o){if(!o)return;o.done=true;Dyn.remove(o);sh.objs=sh.objs.filter(q=>q!==o);if(Int.o)Int.o=Int.o.filter(q=>q!==o)},
 onEnter(b){const sh=this.shift;if(sh&&JT[sh.id].enter)JT[sh.id].enter(sh,b)},
 /* progress-bar work + timing minigame */
 work(label,secs,cb,st){if(Pl.work)return;if(PD.st<(st||0)){toast('Too tired – catch your breath first');return}Pl.work={l:label,t:0,d:secs,cb,st:st||0}},
 timing(label,rounds,cb){if(this.mg)return;this.mg={l:label,r:rounds,hit:0,n:0,pos:0,dir:1,sp:1.1,zone:.35+NPC.rn()*.3,cb}},
 mgPress(){const m=this.mg;if(!m)return;const z=m.zone;const good=Math.abs(m.pos-z)<.09;m.n++;if(good)m.hit++;toast(good?'✔ Perfect!':'✖ Missed');m.zone=.2+NPC.rn()*.6;m.sp+=.25;if(m.n>=m.r){this.mg=null;hideJobUI();m.cb(m.hit/m.r)}},
 update(dt){this._em=null;this.upUI(dt);const sh=this.shift;if(Pl.work){const w=Pl.work,mv=K.KeyW||K.KeyA||K.KeyS||K.KeyD||K.ArrowUp||K.ArrowDown||K.ArrowLeft||K.ArrowRight;if(mv||Pl.veh){Pl.work=null;toast('Work interrupted')}else{w.t+=dt;Pl.act=.15;if(w.t>=w.d){Pl.work=null;PD.st=Math.max(0,PD.st-w.st);w.cb()}}}
  if(this.mg){const m=this.mg;m.pos+=m.dir*m.sp*dt;if(m.pos>1){m.pos=1;m.dir=-1}if(m.pos<0){m.pos=0;m.dir=1}}
  if(!sh)return;if(!this.inWin(sh.id,sh.hrsEnd)){this.end('The shift is over.');return}
  const t=sh.task;if(t){t.el+=dt;if(t.tl&&t.el>t.tl&&!t.late){t.late=true;toast('⏱ Too slow! Reduced pay.')}}
  if(JT[sh.id].tick)JT[sh.id].tick(sh,dt)},
 /* ----- markers ----- */
 targets(){const a=[];const sh=this.shift;if(sh&&sh.task&&sh.task.tx!=null&&!sh.task.hide)a.push([sh.task.tx,sh.task.ty,sh.task.label]);if(this.wp)a.push([this.wp.dx,this.wp.dy,'Job: '+bName(this.wp)]);return a},
 drawMarkers(g,t,vw,vh){const T0=this.targets().concat(this.always());if(Pl.in)return;const k2=ZM()/DPX,rects=[],placed=[];try{for(const id of['mm','chips','tip','trk']){const e=document.getElementById(id);if(e&&e.getClientRects().length){const r=e.getBoundingClientRect();if(r.width>0&&r.height>0)rects.push(r)}}}catch(e){}const fs=11/ZM(),lab=(s,x,y,ux,uy,lc)=>{g.save();g.font='bold '+fs.toFixed(2)+'px monospace';g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=fs/3;g.strokeStyle='#000';const w=g.measureText(s).width;x-=(ux||0)*(w/2+12/ZM()*2);y-=(uy||0)*14/ZM()*2;x=Math.max(Cam.x+w/2+3,Math.min(Cam.x+vw-w/2-3,x));y=Math.max(Cam.y+fs,Math.min(Cam.y+vh-fs,y));g.strokeText(s,x,y);g.fillStyle=lc||'#ffe27a';g.fillText(s,x,y);g.restore()};
  for(const[x,y,l,col]of T0){const sx=x-Cam.x,sy=y-Cam.y,n=Math.round(Math.hypot(x-Pl.x,y-Pl.y)/TS),tx=(l?l+' · ':'')+n+' tiles';if(sx>8&&sx<vw-8&&sy>14&&sy<vh-8){const b=Math.sin(t*5)*2;g.fillStyle='#000';g.beginPath();g.moveTo(x-5,y-34+b);g.lineTo(x+5,y-34+b);g.lineTo(x,y-26+b);g.fill();g.fillStyle=col||'#ffd23f';g.beginPath();g.moveTo(x-4,y-33+b);g.lineTo(x+4,y-33+b);g.lineTo(x,y-27+b);g.fill();lab(tx,x,y-39+b-fs/2,0,0,col)}
   else{const cx=vw/2,cy=vh/2,dx=sx-cx,dy=sy-cy,k=Math.min((vw/2-14)/Math.abs(dx||1),(vh/2-14)/Math.abs(dy||1)),ex=Cam.x+cx+dx*k,a=Math.atan2(dy,dx);let ey=Cam.y+cy+dy*k;{for(let pass=0;pass<4;pass++)for(const r of rects){const px=(ex-Cam.x)*k2,py=(ey-Cam.y)*k2;if(px>r.left-10&&px<r.right+10&&py>r.top-10&&py<r.bottom+10)ey=Cam.y+(r.bottom+18)/k2}}for(let pass=0;pass<8;pass++){let hit=false;for(const q of placed){if(Math.abs(q[0]-ex)<30/k2&&Math.abs(q[1]-ey)<22/k2){ey=q[1]+(ey>=q[1]?1:-1)*24/k2;hit=true}}if(ey>Cam.y+vh-14){ey=Cam.y+vh-14;if(!hit)break}if(!hit)break}ey=Math.max(Cam.y+14,Math.min(Cam.y+vh-14,ey));placed.push([ex,ey]);g.save();g.translate(ex,ey);g.rotate(a);g.fillStyle='#000';g.beginPath();g.moveTo(8,0);g.lineTo(-5,-6);g.lineTo(-5,6);g.fill();g.fillStyle=col||'#ffd23f';g.beginPath();g.moveTo(6,0);g.lineTo(-4,-4);g.lineTo(-4,4);g.fill();g.restore();lab(tx,ex,ey,Math.cos(a),Math.sin(a),col)}}},
 /* always-on markers: your home, your workplace and your parked cars (Settings > Gameplay can turn them off) */
 always(){const a=[];if(Cfg.wpAlways===false||Pl.in)return a;const add=(b,l,c)=>{try{if(!b)return;let x,y;if(b.dx!=null){x=b.dx;y=b.dy}else if(b.dc!=null){x=(b.x+b.dc)*TS+8;y=(b.y+b.h)*TS+8}else{x=(b.x+b.w/2)*TS;y=(b.y+b.h)*TS}if(Math.hypot(x-Pl.x,y-Pl.y)>56)a.push([x,y,l,c])}catch(e){}};
  try{const h=typeof Housing!=='undefined'&&Housing.S&&Housing.S.home;if(h&&!h.cut)add(h.b,'Home','#8be28b')}catch(e){}
  try{const w=this.main||this.side;if(w&&w.b){const sh=this.shift;add(w.b,(sh?'Work (on shift)':'Work')+' · '+bName(w.b),'#6ec1ff')}if(this.main&&this.side&&this.side.b!==this.main.b)add(this.side.b,'Side job · '+bName(this.side.b),'#6ec1ff')}catch(e){}
  try{for(const c of(PD.cars||[])){if(c.loc==='garage'||c.x==null)continue;if(Pl.veh===c)continue;if(Math.hypot(c.x-Pl.x,c.y-Pl.y)>40)a.push([c.x,c.y-4,'Your '+Veh.t(c).n,'#ff9a40'])}}catch(e){}
  return a},
 dots(c,sx,sy){for(const[x,y]of this.targets()){const px=(x/TS-sx)*2,py=(y/TS-sy)*2;if(px<2||py<2||px>158||py>158)continue;c.fillStyle='#000';c.fillRect(px-3,py-3,6,6);c.fillStyle='#4af';c.fillRect(px-2,py-2,4,4)}},
 bigDots(c){for(const[x,y]of this.targets()){c.fillStyle='#000';c.fillRect(x/TS-4,y/TS-4,8,8);c.fillStyle='#4af';c.fillRect(x/TS-3,y/TS-3,6,6)}}};
