'use strict';
/* ===== AIR TRAVEL: people, tickets, check-in, security, boarding, flights, baggage, screens, events, transport, jobs,
   achievements, phone, map and saving. Builds on airport.js and reuses the mall's saved people, stores and parking.
   Saved: AIR.S. A checked bag holds the real inventory slots (moved, never copied). */
const AP_SAY={pax:['Is that my flight?','I always arrive far too early.','I have checked my passport six times.','Window seat. I insist.','My sister is meeting me at the other end.','Please do not be delayed. Please.'],
 agent:['Next, please.','Have your booking ready.','Gates close before departure, so do not dawdle.'],secoff:['Boarding pass ready, please.','Bags flat on the belt.','Keep it moving, thank you.'],
 guard:['All calm today.','Do not leave bags unattended.'],cleaner:['Careful, wet floor.','Someone spilled a whole coffee at gate three.'],pilot:['Smooth skies forecast.','Just stretching my legs before we go.','The taxiway is the slowest part.'],
 attendant:['Boarding soon. Have your pass ready.','Would you believe I have slept in three cities this week?'],bagh:['Heavy one, this.','Bags follow the passengers. Usually.'],manager:['We move a lot of people through here.','On time is the only statistic I love.'],
 agentb:['Lost something? We can forward bags.'],clerk:['Shout if you need a hand.']};
const AP_ROLE={pax:'Passenger',agent:'Airline Staff',secoff:'Security Officer',guard:'Airport Security',cleaner:'Airport Cleaner',pilot:'Pilot',attendant:'Flight Attendant',bagh:'Baggage Handler',manager:'Airport Manager',clerk:'Shop Assistant',local:'Local'};
const Air={actors:[],ann:null,annT:12,next:0,alert:0,fight:0,swung:0,t:0,cars:[],walkers:[],carT:4,fx:null,screenT:0,tab:0,dest:'sol',booker:null,
 fresh(){return{tk:[],hist:[],seen:{},sec:{},sights:{},at:null,hold:[],holdAt:null,flights:0,note:{},day:{}}},
 S(){return AIR.S||(AIR.S=this.fresh())},
 here(){return Pl.in&&Pl.in.air?Pl.in:null},
 away(){return!!this.S().at},
 staff(b){return[Jobs.main,Jobs.side].some(j=>j&&j.b===b)},
 section(z){if(typeof z==='number')this.S().sec[z]=1},
 /* ---------- occasional news ---------- */
 busy(d){return hash(d==null?Ev.day:d,5,3700)<.15},
 promoDest(d){d=d==null?Ev.day:d;return d%10<3?Object.keys(AP_DEST)[((d/10|0)+1)%6]:null},
 promo(dest){return this.promoDest()===dest?25:0},
 say(t,s){this.ann={t,s:s||6};if(this.here())[660,880].forEach((f,i)=>Mall.tone(f,.08,.45,'sine',i*.2))},
 /* ---------- tickets ---------- */
 flightOf(t){return Flights.get(t.day,t.n,t.ret)},
 ticket(ret){return this.S().tk.find(t=>t.ret===!!ret)},
 label(t){const f=this.flightOf(t);return f.no+' '+(f.ret?AP_DEST[f.dest].n+' → '+AP_SHORT:AP_SHORT+' → '+AP_DEST[f.dest].n)},
 details(f,t){return f.al.n+' · '+f.no+'\n'+(f.ret?AP_DEST[f.dest].n+' → '+AP_NAME:AP_NAME+' → '+AP_DEST[f.dest].n)+'\nDay '+(Math.floor(f.dep/24)+1)+' · departs '+apClock(f.dep)+' · about '+f.dur+' h · arrives '+apClock(f.arr)+(f.ret?'':'\nGate '+f.gate)+'\nStatus: '+Flights.status(f)+(t?'\n'+(t.biz?'Business':'Economy')+' class · paid $'+t.paid+(t.bag?' · bag in the hold':''):'')},
 buy(f,biz,free){const S=this.S(),st=Flights.status(f);if(f.cancel||absNow()>=f.dep-.5){toast('That flight can no longer be booked.');return false}
  if(S.tk.some(t=>t.ret===f.ret)){toast('You already hold a ticket for that direction. Cancel it first.');return false}
  const p=free?0:Flights.fare(f,biz);if(p&&!Eco.spend(p,'Travel: flight '+f.no))return false;
  S.tk.push({day:f.day,n:f.n,ret:f.ret,biz:!!biz,paid:p,st:'booked',bag:false});toast('🎫 Booked '+f.no+' to '+(f.ret?AP_SHORT:AP_DEST[f.dest].n)+', departs '+apClock(f.dep)+' (day '+(Math.floor(f.dep/24)+1)+')');return true},
 drop(t,refund,why){const S=this.S(),i=S.tk.indexOf(t);if(i<0)return;S.tk.splice(i,1);const back=Math.round(t.paid*refund);
  if(t.bag&&S.holdAt==='checkin'){S.holdAt=null;this.collect(true)}
  if(why)toast(why+(back?' $'+back+' refunded.':''));if(back)Eco.earn(back,'Travel: ticket refund')},
 cancelTicket(t){this.drop(t,.8,'Ticket cancelled.')},
 /* cancellations, missed flights and reminders */
 watch(){const S=this.S(),now=absNow();
  for(const t of S.tk.slice()){const f=this.flightOf(t),k=t.day+':'+t.n+':'+(t.ret?1:0),once=(s,m)=>{if(!S.note[k+s]){S.note[k+s]=1;toast(m);if(this.here())this.say('📣 '+m.replace(/^[^ ]+ /,''),6)}};
   if(f.cancel){this.drop(t,1,'✖ Flight '+f.no+' has been cancelled.');continue}
   if(now>=f.dep-.05){this.drop(t,.3,'⌛ You missed flight '+f.no+'.');continue}
   if(f.delay&&now>=f.dep-8)once('d','🕑 Flight '+f.no+' is delayed. New departure '+apClock(f.dep)+'.');
   if(f.gate!==f.gate0&&now>=f.dep-4)once('g','🚪 Gate change: '+f.no+' now leaves from gate '+f.gate+'.');
   if(now>=f.dep-4)once('o','🎫 Check-in is open for '+f.no+'.');
   if(now>=f.dep-.75)once('b','🛫 '+f.no+' is now boarding'+(t.ret?'.':' at gate '+f.gate+'.'))}},
 /* ---------- baggage: real inventory slots move into the hold and back ---------- */
 restricted(s){const it=s&&ITEMS[s.id];return!!it&&(it.type==='weapon'||it.type==='ammo'||/ammo/.test(s.id)||typeof WPN!=='undefined'&&!!WPN[s.id]&&it.type!=='food')},
 pack(idx){const S=this.S();let n=0;for(const i of idx){const s=PD.inv[i];if(!s||s.id==='phone')continue;S.hold.push(s);PD.inv[i]=null;if(PD.eq.weapon===s.id&&!PD.inv.some(q=>q&&q.id===s.id))PD.eq.weapon=null;n++}if(n)invChanged();return n},
 collect(quiet){const S=this.S();let n=0;while(S.hold.length){const i=PD.inv.findIndex(s=>!s);if(i<0)break;PD.inv[i]=S.hold.shift();n++}
  if(!S.hold.length)S.holdAt=null;if(n)invChanged();if(!quiet||n)toast(n?'🧳 You collect your bag ('+n+' item'+(n>1?'s':'')+').'+(S.hold.length?' The rest will not fit: make room and come back.':''):S.hold.length?'Your pockets are full. Make room and come back.':'No bag to collect.');return n},
 /* ---------- check-in ---------- */
 checkin(al){const back=['Back',()=>{this.checkin(al);return 0}],t=this.ticket(false),f=t&&this.flightOf(t),bye=['Goodbye',()=>null];
  if(!t||f.al!==al){panel(al.n+' · Check-in','"'+al.tag+'"'+(t?'\n\nYour booking is with '+f.al.n+'.':'\n\nI have no booking in your name.'),[['Buy a ticket',()=>{this.booking(al);return 0}],bye]);return}
  if(t.st!=='booked'){panel('Boarding pass',this.details(f,t),[['Thanks',()=>null]]);return}
  if(absNow()<f.dep-4){panel(al.n,'Check-in for '+f.no+' opens at '+apClock(f.dep-4)+'.\n\n'+this.details(f,t),[['Wait here until it opens',()=>{this.wait(f.dep-4+.01);return null}],['Cancel my ticket (80% back)',()=>{this.cancelTicket(t);return null}],bye]);return}
  if(absNow()>=f.dep-.4){panel(al.n,'"I am sorry, check-in for '+f.no+' has closed."',[bye]);return}
  const guns=PD.inv.some(s=>this.restricted(s));
  panel(al.n+' · Check-in',this.details(f,t)+(guns?'\n\nWeapons and ammunition must travel in the hold.':''),[['Check in, carry-on only'+(guns?' (weapons go in the hold)':''),()=>this.doCheck(t,[])],['Check in with a suitcase',()=>{this.suitcase(t);return 0}],bye])},
 doCheck(t,idx){const guns=PD.inv.map((s,i)=>this.restricted(s)?i:-1).filter(i=>i>=0),n=this.pack([...new Set(idx.concat(guns))]);t.st='checked';if(n){t.bag=true;this.S().holdAt='checkin'}
  const f=this.flightOf(t);return N('"All done. Here is your boarding pass."\n\n'+this.details(f,t)+'\n\nGo through security, then gate '+f.gate+'.',['Thank you',()=>null])},
 suitcase(t,chosen){chosen=chosen||new Set();const ch=[];PD.inv.forEach((s,i)=>{if(!s||s.id==='phone'||this.restricted(s))return;ch.push([(chosen.has(i)?'☑ ':'☐ ')+ITEMS[s.id].n+(s.n>1?' ×'+s.n:''),()=>{chosen.has(i)?chosen.delete(i):chosen.add(i);this.suitcase(t,chosen);return 0}])});
  panel('Pack your suitcase','Tick what goes in the hold. You collect it after you land.',ch.concat([['Check in',()=>this.doCheck(t,[...chosen])],['Back',()=>{this.checkin(this.flightOf(t).al);return 0}]]))},
 /* ---------- security ---------- */
 security(){const t=this.ticket(false),off=this.actors.find(a=>a.role==='secoff'),bye=['OK',()=>null];
  if(this.staff(Int.b)&&!(t&&t.st!=='booked')){panel('Security','"Staff pass. Through you go."',[['Go airside',()=>{show('play');Airport.go(1,60,200);return null}],['Stay here',()=>null]]);return}
  if(!t||t.st==='booked'){panel('Security','"Boarding pass, please."\n\n'+(t?'Check in at the '+this.flightOf(t).al.n+' counter first.':'You need a ticket and a boarding pass to go any further.'),[bye]);return}
  if(PD.heat>=2){if(off){Dlg.open(off.d,arrestNode(off.d));return}panel('Security','"You are wanted. You are not flying anywhere."',[bye]);return}
  const guns=PD.inv.map((s,i)=>this.restricted(s)?i:-1).filter(i=>i>=0);
  panel('Security check',(guns.length?'The scanner beeps. "That cannot go in the cabin."':'"Bags on the belt, walk through when ready."'),[[guns.length?'Put it in the hold and go through':'Walk through the scanner',()=>{if(guns.length){this.pack(guns);t.bag=true;this.S().holdAt='checkin'}t.st='secure';show('play');Airport.go(1,60,200);this.say('Security cleared. Your flight leaves from gate '+this.flightOf(t).gate+'.',6);return null}],['Not yet',()=>null]])},
 /* ---------- gates and boarding ---------- */
 wait(to){const d=to-absNow();if(d<=0)return true;if(d>23){toast('That is a long way off. Come back later.');return false}Env.t=(Env.t+d)%24;PD.en=Math.min(100,PD.en+Math.min(20,d*4));toast('🕑 You wait. It is now '+apClock(Env.t)+'.');return true},
 gate(g){const t=this.ticket(false),bye=['OK',()=>null],next=Flights.board(false,24).find(f=>f.gate===g&&!f.cancel&&absNow()<f.dep);
  if(!t||t.st!=='secure'){panel('Gate '+g,(next?'Next departure: '+next.no+' to '+AP_DEST[next.dest].n+' at '+apClock(next.dep)+'.':'No departures for a while.')+'\n\n"I can only board passengers with a boarding pass."',[bye]);return}
  const f=this.flightOf(t),s=Flights.status(f);
  if(f.gate!==g){panel('Gate '+g,'"Your flight '+f.no+' boards at gate '+f.gate+', not here."',[bye]);return}
  if(absNow()<f.dep-.75){panel('Gate '+g,'Boarding for '+f.no+' starts at '+apClock(f.dep-.75)+'.',[['Wait for boarding',()=>{this.wait(f.dep-.7);return null}],bye]);return}
  if(s==='Gate closed'){panel('Gate '+g,'"The gate has closed."',[bye]);return}
  panel('Gate '+g+' · Boarding',this.details(f,t),[['Hand over your boarding pass and board',()=>{show('play');this.fly(t);return 0}],['Not yet',()=>null]])},
 /* ---------- flying ---------- */
 fly(t){if(Jobs.shift){toast('Finish your shift before you fly.');return false}if(PD.heat>=2){toast('Not while the police want you.');return false}
  const S=this.S(),f=this.flightOf(t),i=S.tk.indexOf(t);if(i<0)return false;const b=Int.b;
  if(Food.S().meal)Food.packUp('You take the rest of your food with you.');
  const from=f.ret?AP_DEST[f.dest].n:AP_SHORT,to=f.ret?AP_SHORT:AP_DEST[f.dest].n;
  /* everything is settled before the picture starts, so closing the game mid-flight loses nothing */
  S.tk.splice(i,1);const t0=absNow(),land=Math.max(f.arr,t0+f.dur);Env.t=(Env.t+Math.min(23,land-t0))%24;
  S.flights++;S.hist.unshift({d:Ev.day,no:f.no,from,to,al:f.al.n,paid:t.paid});if(S.hist.length>20)S.hist.pop();
  if(t.bag)S.holdAt=f.ret?'home':f.dest;
  if(t.biz){PD.en=Math.min(100,PD.en+25);PD.hp=Math.min(PD.max,PD.hp+15)}else PD.en=Math.max(0,PD.en-Math.round(f.dur));
  PD.st=PD.smax;Pl.sit=null;
  if(f.ret){S.at=null;Airport.go(2,340,250)}else{S.at=f.dest;S.seen[f.dest]=1;Airport.go('d:'+f.dest,320,250)}
  this.cutscene({f,from,to,t:0,biz:t.biz,bag:t.bag});return true},
 cutscene(fx){let e=document.getElementById('flight');if(!e){e=document.createElement('div');e.id='flight';e.style.cssText='position:fixed;inset:0;z-index:20;background:#000;display:none';e.innerHTML='<canvas width="480" height="270" style="width:100%;height:100%;object-fit:contain;image-rendering:pixelated;display:block"></canvas>';e.onclick=()=>this.skip();document.body.appendChild(e)}
  e.style.display='block';this.fx=fx;state='flight';const g=e.firstChild.getContext('2d');let last=performance.now();
  const step=now=>{if(this.fx!==fx)return;fx.t+=Math.min(.05,(now-last)/1000);last=now;if(state!=='flight')state='flight';if(fx.t>=16){this.land();return}this.drawFlight(g,fx);requestAnimationFrame(step)};this.drawFlight(g,fx);requestAnimationFrame(step)},
 skip(){if(this.fx&&this.fx.t<15.6)this.fx.t=15.9},
 land(){const fx=this.fx;if(!fx)return;this.fx=null;document.getElementById('flight').style.display='none';state='play';toast('🛬 Welcome to '+fx.to+'.'+(fx.bag?' Collect your bag at the carousel.':''));if(this.here())this.say('Welcome to '+fx.to+'. Local time '+apClock(Env.t)+'.',6);Cam.snap=true;Save.save(true)},
 drawFlight(g,fx){const t=fx.t,al=fx.f.al,W_=480,H_=270,night=Env.night>.4,txt=(s,y,c,z)=>apT(g,s,240,y,c,z||12,460),sky=(a,b)=>{const gr=g.createLinearGradient(0,0,0,H_);gr.addColorStop(0,a);gr.addColorStop(1,b);g.fillStyle=gr;g.fillRect(0,0,W_,H_)};
  const plane=(x,y,s,alt,dir,cr)=>{g.save();g.translate(x,y);g.scale(s,s);apPlane(g,0,0,al,dir||1,alt,t,cr);g.restore()};
  if(t<3){/* boarding */Q(g,'#2a313c',0,0,W_,H_);Q(g,'#9fd3f0',40,40,400,120);Q(g,'#767c84',40,130,400,30);plane(250,152,2,0);Q(g,'#b8c0ca',60,118,130,26);for(let i=0;i<5;i++){const x=70+((t*46+i*26)%128);Q(g,['#d8402a','#3a6ab0','#3a9a5a','#d8a030','#8a4ab0'][i],x,126,8,12);Q(g,'#e8b88a',x+1,120,6,6)}Q(g,'#3a4450',0,190,W_,80);txt('BOARDING · '+fx.f.no,214,'#ffd23f',16);txt(al.n+' · '+(fx.biz?'Business':'Economy')+' class',236,'#fff')}
  else if(t<6){/* pushback and taxi */sky(night?'#0c1430':'#8fd0f0',night?'#2a3458':'#e0f0fc');Q(g,'#4a8a3e',0,180,W_,20);Q(g,'#3a3e46',0,200,W_,70);for(let i=0;i<14;i++)Q(g,'#fff',((i*40-t*60)%560+560)%560-40,232,18,3);plane(90+(t-3)*55,226,1.9,0);txt('Taxiing to the runway',40,night?'#fff':'#14306a',14)}
  else if(t<8.5){const k=(t-6)/2.5;sky(night?'#0c1430':'#8fd0f0',night?'#2a3458':'#e0f0fc');Q(g,'#4a8a3e',0,180+k*90,W_,20);Q(g,'#3a3e46',0,200+k*90,W_,70);for(let i=0;i<14;i++)Q(g,'#fff',((i*40-t*260)%560+560)%560-40,232+k*90,26,3);plane(240+k*90,226-k*40,1.9,k*k*46);txt('Take-off',40,night?'#fff':'#14306a',14)}
  else if(t<13){/* cruise with a route map */sky(night?'#080c24':'#3a8ad8',night?'#222c54':'#bfe4fa');for(let i=0;i<9;i++){const x=((i*71-t*(30+i*6))%620+620)%620-70,y=120+(i*37)%90;g.fillStyle='rgba(255,255,255,'+(night?.25:.8)+')';g.beginPath();g.ellipse(x,y,44,13,0,0,7);g.ellipse(x+26,y-7,28,14,0,0,7);g.fill()}
   plane(240,252+Math.sin(t*2)*4,1.9,30,1,true);const k=(t-8.5)/4.5;Q(g,'rgba(10,14,24,.85)',60,20,360,62);txt(fx.from+'  →  '+fx.to,40,'#fff',14);Q(g,'#556',90,52,300,4);Q(g,'#ffd23f',90,52,300*k,4);Q(g,'#fff',86+300*k,48,10,12);txt('Journey time about '+fx.f.dur+' h',74,'#8fd0ff',10)}
  else{/* landing */const k=(t-13)/3;sky(night?'#0c1430':'#a8d8f0',night?'#2a3458':'#f0f8fc');Q(g,'#4a8a3e',0,200-Math.min(1,k*1.4)*20,W_,90);Q(g,'#3a3e46',0,220-Math.min(1,k*1.4)*20,W_,60);for(let i=0;i<14;i++)Q(g,'#fff',((i*40-t*(240-k*180))%560+560)%560-40,238-Math.min(1,k*1.4)*20,22,3);plane(110+k*200,236-Math.min(1,k*1.4)*20,1.9,Math.max(0,(1-k*1.6))*40);txt('Arriving at '+fx.to,40,night?'#fff':'#14306a',14);txt('Local time '+apClock(Env.t),60,night?'#8fd0ff':'#14306a',11)}
  apT(g,'SPACE or click to skip',392,262,'rgba(255,255,255,.7)',8)},
 /* ---------- destinations ---------- */
 desk(){const S=this.S(),d=Airport.zone.slice(2),t=this.ticket(true),D=AP_DEST[d],bye=['Goodbye',()=>null];
  if(t&&this.flightOf(t).dest===d){const f=this.flightOf(t);panel(D.n+' · Flights home',this.details(f,t),[['Check in and board (wait if needed)',()=>{show('play');if(!this.wait(Math.max(absNow(),f.dep-.6)))return 0;this.fly(t);return 0}],['Cancel this ticket (80% back)',()=>{this.cancelTicket(t);return null}],bye]);return}
  const list=Flights.bookable(d,true),cheap=list.length?Math.min(...list.map(f=>Flights.fare(f))):0,ch=[['See flights home',()=>{this.booking(null,d,true);return 0}]];
  /* never stranded: no money still gets you home */
  if(list.length&&PD.money<cheap)ch.push(['I cannot afford it. Take a free standby seat',()=>{if(this.buy(list[0],false,true))this.desk();return 0}]);
  panel(D.n+' · Flights home','"Heading back to '+AP_SHORT+'?"',ch.concat([bye]))},
 sight(d){const S=this.S(),D=AP_DEST[d],first=!S.sights[d];S.sights[d]=1;if(first){PD.en=Math.min(100,PD.en+12);PD.rep=Math.min(100,PD.rep+1)}panel(D.sight[0],D.sight[1]+(first?'\n\nA view worth the trip.':''),[['Lovely',()=>null]])},
 activity(d){const S=this.S(),D=AP_DEST[d];if(S.day['act:'+d]===Ev.day){toast('Once a day is plenty.');return}S.day['act:'+d]=Ev.day;Env.t=(Env.t+1)%24;PD.en=Math.min(100,PD.en+20);PD.st=PD.smax;PD.hp=Math.min(PD.max,PD.hp+10);panel(D.act[0],D.act[1],[['That was good',()=>null]])},
 hotel(d){const c=Math.round((d==='vel'||d==='mar'?70:35)*Eco.ci());panel('Hotel · '+AP_DEST[d].n,'A room for the night is $'+c+'. You wake at 07:00.',[['Take a room ($'+c+')',()=>{if(!Eco.spend(c,'Travel: hotel'))return null;Env.t=7;PD.hp=PD.max;PD.st=PD.smax;PD.en=100;toast('You sleep soundly until 07:00.');return null}],['No thanks',()=>null]])},
 /* ---------- booking and flight screens ---------- */
 booking(al,dest,ret){this.bk={al:al||null,ret:!!ret,lock:!!dest};this.dest=dest||(al?al.to[0]:this.dest);if(state==='phone')Ph.close();Dlg.d=null;show('airbk');this.drawBooking()},
 drawBooking(){const B=$('airbkb'),bk=this.bk,el=(t,c,h,p)=>{const x=document.createElement(t);if(c)x.className=c;if(h!=null)x.innerHTML=h;(p||B).appendChild(x);return x},btn=(t,f,p,pri,dis)=>{const x=el('button','bsm'+(pri?' pri':''),null,p);x.textContent=t;x.onclick=f;x.disabled=!!dis;return x};
  const D=AP_DEST[this.dest],pro=this.promoDest();$('airbkT').textContent=bk.al?bk.al.n+' · Tickets':bk.ret?'Flights home from '+D.n:'Book a flight';$('airbkM').textContent=D.kind+(D.intl?' · overseas':'')+' · '+D.about+'  ·  Cash $'+PD.money+(pro===this.dest?'  ·  NEW ROUTE OFFER 25% OFF':'');
  const tabs=$('airbktabs');tabs.innerHTML='';if(!bk.lock)for(const d of(bk.al?bk.al.to:Object.keys(AP_DEST)))btn(AP_DEST[d].n+(pro===d?' ★':''),()=>{this.dest=d;this.drawBooking()},tabs,d===this.dest);
  B.innerHTML='';const held=this.S().tk.find(t=>t.ret===bk.ret);
  if(held){const f=this.flightOf(held),r=el('div','row');r.style.cssText='display:block;text-align:center';el('p','sm','<b>You hold a ticket:</b><br>'+this.details(f,held).replace(/\n/g,'<br>'),r);btn('Cancel it (80% back)',()=>{this.cancelTicket(held);this.drawBooking()},r)}
  const L=Flights.bookable(this.dest,bk.ret).filter(f=>!bk.al||f.al===bk.al).slice(0,10);if(!L.length)el('p','sm','No flights on sale right now.');
  for(const f of L){const r=el('div','row');r.style.cssText='display:flex;align-items:center;justify-content:space-between;gap:10px;width:min(640px,96%);margin:4px auto;padding:5px 8px;text-align:left;border-left:6px solid '+f.al.col;
   el('span',null,'<b>'+f.al.n+' '+f.no+'</b><br><small>Day '+(Math.floor(f.dep/24)+1)+' · '+apClock(f.dep)+' → '+apClock(f.arr)+' · '+f.dur+' h · '+Flights.status(f)+(f.ret?'':' · gate '+f.gate)+'</small>',r);
   const w=el('span',null,'',r);w.style.cssText='flex:none;display:flex;gap:6px';for(const[biz,n]of[[false,'Economy'],[true,'Business']]){const p=Flights.fare(f,biz);btn(n+' $'+p,()=>{if(this.buy(f,biz))this.drawBooking()},w,!biz,!!held||PD.money<p)}}},
 screen(arr){this.tab=arr?1:0;if(state==='phone')Ph.close();Dlg.d=null;show('airb');this.drawScreen()},
 drawScreen(){const tabs=$('airbtabs'),B=$('airbb');tabs.innerHTML='';['Departures','Arrivals'].forEach((n,i)=>{const x=document.createElement('button');x.className='bsm'+(this.tab===i?' pri':'');x.textContent=n;x.onclick=()=>{this.tab=i;this.drawScreen()};tabs.appendChild(x)});
  $('airbM').textContent=AP_NAME+' · '+apClock(Env.t)+(this.busy()?' · Very busy today':'');const arr=!!this.tab,C={Cancelled:'#ff6a6a',Delayed:'#ffb040',Boarding:'#7be07b','Gate closed':'#ffb040',Arrived:'#7be07b',Departed:'#8a96a8','Check-in Open':'#8fd0ff'};
  B.innerHTML='<table style="width:min(660px,98%);margin:0 auto;border-collapse:collapse;font:bold 12px monospace;text-align:left;background:#0c1018"><tr style="color:#ffd23f"><td>Flight</td><td>Airline</td><td>'+(arr?'From':'To')+'</td><td>Departs</td><td>Arrives</td><td>Gate</td><td>Status</td></tr>'+
   Flights.board(arr,14).map(f=>{const s=Flights.status(f);return'<tr style="color:#dfe8f4;border-top:1px solid #223"><td>'+f.no+'</td><td style="color:'+(f.al.id==='cl'?'#e8c24a':f.al.col)+'">'+f.al.n+'</td><td>'+AP_DEST[f.dest].n+'</td><td>'+apClock(f.dep)+(f.delay?' <s style="opacity:.5">'+apClock(f.sch)+'</s>':'')+'</td><td>'+apClock(f.arr)+(f.early?' early':'')+'</td><td>'+(arr?'—':f.gate+(f.gate!==f.gate0?' (new)':''))+'</td><td style="color:'+(C[s]||'#dfe8f4')+'">'+s+'</td></tr>'}).join('')+'</table>'},
 /* ---------- people ---------- */
 exitSpot(){return Airport.zone===1?[40,200]:[Int.W/2,Int.H-6]},
 lanePath:Mall.lanePath,
 run1(a){const e=this.exitSpot();a.seat=null;a.task='leave';a.spd=70;a.path=this.lanePath(a,e[0],e[1])},
 add(role,x,y,o){o=o||{};const b=Int.b,key=o.key||this.spare(),a=Object.assign({role,x,y,path:[],task:'idle',t:1+Math.random()*3,say:null,bag:0,hush:0,spd:26+Math.random()*12,seat:null,case:0},o,{key,d:Mall.person(b,key,role==='pax'||role==='local'?'shopper':role==='guard'?'guard':role==='bagh'?'maint':'staff',o.look)});this.actors.push(a);return a},
 /* travellers come from a small pool of regulars, so the save stays small */
 spare(){const P=Mall.S().ppl||{},used=new Set(this.actors.map(a=>a.key)),s=Math.random()*40|0;for(let i=0;;i++){const k='air:p'+(i<40?(s+i)%40:i);if(!used.has(k)&&!(P[k]&&P[k].mode==='down'&&absT()<P[k].up))return k}},
 crowd(){const h=Env.t,c=h<5?.25:h<9?1:h<12?.8:h<17?.9:h<21?1:.5;return Math.max(3,Math.round(14*c*(this.busy()?1.5:1)*Math.max(.4,Math.min(1.2,Cfg.npc))))},
 posted(role,key,x,y,o,look){const k='air:'+key,p=Mall.person(Int.b,k,role==='guard'?'guard':role==='bagh'?'maint':'staff',look);if(p.mode==='down'&&absT()<p.up)return;this.add(role,x,y,Object.assign({key:k,task:'station',home:{x,y},look},o))},
 populate(b){this.actors=[];const z=Airport.zone,W_=Int.W,take=Int.o.filter(o=>o.k==='mstaff'||o.k==='aboss');Int.o=Int.o.filter(o=>!take.includes(o));
  const uni={sc:'#1a2440',pc:'#11141c'};let n=0;
  for(const o of take){const x=o.x+o.w/2,y=o.y+o.h,key=z+':post'+n++;
   if(o.k==='aboss')this.posted('manager','boss',o.x+6,o.y+14,{},{sc:'#2a2a3a',pc:'#1a1a22'});else if(o.st)this.posted('clerk','c:'+o.st.key,x,y,{store:o.st},{sc:o.st.t.col,pc:'#2a2a34'});
   else if(o.sec)this.posted('secoff',key,x,y,{},{sc:'#2a4a6a',pc:'#14202c'});else if(o.bag)this.posted('bagh',key,x,y,{},{sc:'#e0a020',pc:'#3a3a44'});
   else this.posted('agent',key,x,y,{},{sc:typeof z==='string'?'#1f6a8a':'#2a3a6a',pc:'#1a1a22'})}
  const lane=()=>Math.random()<.5?136:206,rx=()=>80+Math.random()*(W_-160);
  if(typeof z==='string'){const d=z.slice(2);for(let i=0;i<5;i++)this.add('local',rx(),lane(),{key:'air:d:'+d+':'+i});for(let i=0;i<2;i++)this.add('pax',rx(),lane(),{case:1});return}
  for(const[x,y]of z===0?[[40,136],[820,206]]:[[60,206]])this.add('guard',x,y,{key:'air:'+z+':g'+x,look:uni,task:'patrol',spd:30,dir:x<W_/2?1:-1});
  this.add('cleaner',rx(),210,{key:'air:'+z+':cl',look:{sc:'#3a8a7a',pc:'#2a3a44'},task:'clean',spd:18});
  if(z!==2){const p=this.add('pilot',rx(),136,{key:'air:'+z+':pil',look:{sc:'#14204a',pc:'#14181f'},case:1,task:'stroll'});
   for(let i=0;i<2;i++)this.add('attendant',p.x+12*(i+1),138,{key:'air:'+z+':fa'+i,look:{sc:'#8a2a4a',pc:'#2a1a2a'},case:1,task:'follow',lead:p,off:12*(i+1)})}
  else for(let i=0;i<2;i++)this.add('bagh',120+i*330,130,{key:'air:2:h'+i,look:{sc:'#e0a020',pc:'#3a3a44'},task:'haul',case:1,home:{x:120+i*330,y:130}});
  const m=this.crowd(),seats=Int.o.filter(o=>o.k==='aseat');
  /* a queue at security */
  if(z===0)for(let i=0;i<3;i++)this.add('pax',862-i*16,176,{case:1,task:'queue',q:i}).d.face='r';
  for(let i=0;i<m;i++){const sit=seats.length&&Math.random()<(z===1?.65:.25);if(sit){const s=seats[Math.random()*seats.length|0];if(this.actors.some(a=>a.seat===s)){continue}const a=this.add('pax',s.x+6,s.y+8,{seat:s,task:'sit',case:z===0?1:0,t:12+Math.random()*30});a.d.face='d'}else this.add('pax',rx(),lane(),{case:z===1?0:1})}},
 /* what a traveller does next */
 plan(a){const z=Airport.zone,r=Math.random(),seats=Int.o.filter(o=>o.k==='aseat'&&!this.actors.some(q=>q.seat===o)),go=(x,y,task)=>{a.path=this.lanePath(a,x,y);a.task=task};a.seat=null;
  const boards=Int.o.filter(o=>o.k==='aboard'),shops=Int.o.filter(o=>o.k==='mcnt');
  if(r<.24&&boards.length){const o=boards[Math.random()*boards.length|0];go(o.x+10+Math.random()*(o.w-20),190,'board')}
  else if(r<.44&&seats.length){const s=seats[Math.random()*seats.length|0];a.seat=s;go(s.x+6,s.y+8,'tosit')}
  else if(r<.62&&shops.length){const o=shops[Math.random()*shops.length|0];go(o.x+o.w/2-6,o.y+22,'shop')}
  else if(r<.78){const e=z===0?[858,178]:z===2?[Int.W/2,Int.H-6]:[40,200];go(e[0],e[1],'leave')}
  else go(80+Math.random()*(Int.W-160),Math.random()<.5?136:206,'idle')},
 tick(dt,b){const L=this.actors,z=Airport.zone,now=absNow();
  const boarding=z===1?Flights.board(false,24).filter(f=>Flights.status(f)==='Boarding'):[];
  for(const a of L){const d=a.d;d.x=a.x;d.y=a.y;if(a.say&&(a.say[1]-=dt)<=0)a.say=null;a.hush-=dt;
   if(Mall.react.call(this,a,dt,b))continue;
   if(a.task==='follow'){const p=a.lead;if(p.gone){a.gone=true;continue}const dx=p.x-a.off-a.x,dy=p.y+2-a.y,l=Math.hypot(dx,dy);if(l>60){a.x=p.x-a.off;a.y=p.y+2}else if(l>3){const st=Math.min(l,(p.spd+8)*dt);a.x+=dx/l*st;a.y+=dy/l*st;d.face=NPC.fdir(dx,dy);d.vx=26;d.anim+=dt}else d.vx=0;continue}
   if(a.path.length){const p=a.path[0],dx=p.x-a.x,dy=p.y-a.y,l=Math.hypot(dx,dy),st=a.spd*dt;if(l<=st){a.x=p.x;a.y=p.y;a.path.shift();if(!a.path.length){d.vx=0;
       if(a.task==='board'){a.t=3+Math.random()*5;d.face='u';const f=Flights.board(false,6).find(f=>now<f.dep);if(f&&Math.random()<.5)a.say=[f.cancel?'Cancelled?! You are joking.':f.delay?'Delayed. Of course it is.':'Gate '+f.gate+', '+apClock(f.dep)+'. Good.',2.6]}
       else if(a.task==='tosit'){a.task='sit';a.t=15+Math.random()*30;d.face='d'}else if(a.task==='shop'){a.t=4+Math.random()*5;d.face='d'}else if(a.task==='leave'||a.task==='togate')a.gone=true;else{a.task=a.task==='haul'?'haul':a.task;a.t=1+Math.random()*4}}}
     else{a.x+=dx/l*st;a.y+=dy/l*st;d.face=NPC.fdir(dx,dy)}d.vx=a.path.length?a.spd:0;d.anim+=dt;continue}
   d.vx=0;a.t-=dt;
   if(!a.say&&a.hush<=0&&Math.hypot(Pl.x-a.x,Pl.y-a.y)<24&&Math.random()<dt*.3){const D=typeof z==='string'&&AP_DEST[z.slice(2)];a.say=[a.role==='local'?D.hi[Math.random()*D.hi.length|0]:(AP_SAY[a.role]||AP_SAY.pax)[Math.random()*(AP_SAY[a.role]||AP_SAY.pax).length|0],2.4];a.hush=18}
   if(a.role==='pax'||a.role==='local'){
    if(a.task==='sit'){const f=boarding.length&&Math.random()<dt*.07?boarding[Math.random()*boarding.length|0]:null;if(f){const g=Int.o.find(o=>o.k==='agdesk'&&o.g===f.gate);if(g){a.seat=null;a.path=this.lanePath(a,g.x+55,72);a.task='togate';a.say=['That is us. Boarding!',2]}}else if(a.t<=0)this.plan(a)}
    else if(a.task==='queue'){d.face='r';if(a.t<=0){a.t=4+Math.random()*3;if(a.q===0){a.gone=true;for(const o of L)if(o.task==='queue'&&o!==a){o.q--;o.path=[{x:862-o.q*16,y:176}]}this.add('pax',810,206,{case:1,task:'queue',q:2}).path=[{x:830,y:176}]}}}
    else if(a.t<=0)this.plan(a)}
   else if(a.role==='guard'){if(a.task==='patrol'&&a.t<=0){a.t=2+Math.random()*4;a.dir=-a.dir;const x=a.dir>0?Int.W-90:60;a.path=this.lanePath(a,x,a.y<170?136:206)}}
   else if(a.role==='cleaner'){if(a.t<=0){if(a.mop){a.mop=0;a.path=this.lanePath(a,80+Math.random()*(Int.W-160),Math.random()<.5?138:210)}else{a.mop=1;a.t=4+Math.random()*4}}}
   else if(a.role==='pilot'){if(a.t<=0){a.t=2+Math.random()*3;a.path=this.lanePath(a,80+Math.random()*(Int.W-160),Math.random()<.5?136:206)}}
   else if(a.task==='haul'){if(a.t<=0){a.t=2+Math.random()*2;a.away=!a.away;a.case=a.away?0:1;a.path=[a.away?{x:a.home.x+150,y:128}:{x:a.home.x,y:130}]}}}
  for(let i=L.length-1;i>=0;i--)if(L[i].gone)L.splice(i,1);
  if((this.next-=dt)<=0){this.next=2+Math.random()*3;if(typeof z!=='string'&&L.filter(a=>a.role==='pax'&&a.task!=='queue').length<this.crowd()){const e=this.exitSpot(),a=this.add('pax',e[0],e[1],{case:z===1?0:1});this.plan(a)}}},
 talk(a){const d=a.d,chat=()=>{Dlg.close(true);Dlg.open(d);return 0};if(d.mem.hit||d.lik<-50)return Dlg.open(d);
  if(a.role==='manager')return this.manager();
  const D=typeof Airport.zone==='string'&&AP_DEST[Airport.zone.slice(2)],pool=a.role==='local'?D.hi:AP_SAY[a.role]||AP_SAY.pax,ch=[['Have a proper chat with '+d.name.split(' ')[0],chat],['Goodbye',()=>null]];
  if(a.role==='local')ch.unshift(['What is there to do here?',()=>N('"'+D.sight[0]+' is worth it. Or '+D.act[0].toLowerCase()+'."',['Thanks',()=>null])]);
  if(a.role==='pax')ch.unshift(['Where are you heading?',()=>{const L=Flights.board(false,8),f=L[d.id%L.length];return N('"'+(f?AP_DEST[f.dest].n+', with '+f.al.n+'.':'Home, eventually.')+'"',['Safe trip',()=>null])}]);
  panel(AP_ROLE[a.role]||'Visitor','"'+pool[Math.random()*pool.length|0]+'"',ch)},
 manager(){const back=['Back',()=>{this.manager();return 0}];panel('Airport Manager','"Welcome to '+AP_NAME+'. What can I do for you?"',[['Ask about work',()=>Jobs.workNode(Int.b,null,back)],['How is the airport today?',()=>{const L=Flights.board(false,24),bad=L.filter(f=>f.cancel||f.delay);return N('"'+(this.busy()?'Rushed off our feet. ':'A normal day. ')+(bad.length?bad.length+' flight'+(bad.length>1?'s are':' is')+' disrupted.':'Everything is on time.')+(this.promoDest()?' And we have a new route offer to '+AP_DEST[this.promoDest()].n+'.':'')+'"',back)}],['Goodbye',()=>null]])},
 info(bags){const S=this.S(),ch=[['Book a flight',()=>{this.booking();return 0}],['Show departures and arrivals',()=>{this.screen(0);return 0}],['Where do I go?',()=>N('"Book, check in at your airline, go through security on the right, then find your gate. Arrivals and baggage are through the left doors."',['Thanks',()=>null])]];
  if(S.hold.length&&S.holdAt!=='checkin')ch.push(['I left a bag behind',()=>{this.collect();return null}]);
  panel(bags?'Baggage services':'Information and tickets','"How can I help?"',ch.concat([['Take a job here',()=>Jobs.workNode(Int.b,null,['Back',()=>{this.info(bags);return 0}])],['Goodbye',()=>null]]))},
 assault(b,victims){this.swung=1;if(!(this.fight>NPC.clock))this.say('📣 Security! Disturbance in the '+apZoneName(Airport.zone).toLowerCase()+'.',6);this.fight=NPC.clock+12;PD.heat=Math.max(PD.heat,2);if(!(this.alert>0))this.alert=6;
  for(const a of this.actors){if(a.d.mode==='down')continue;if(a.role==='guard'||a.role==='secoff')NPC.hostile(a.d);else if(!victims.includes(a)&&a.d.mode==='norm'&&Math.hypot(a.x-Pl.x,a.y-Pl.y)<130)NPC.scare(a.d,Pl.x,Pl.y,'😨')}},
 arrive(b){this.alert=0;this.fight=0;this.annT=10;this.section(0);this.say('Welcome to '+AP_NAME+'.',5)},
 taxi(from){if(Pl.veh){toast('Get out of your vehicle first.');return}const list=[{x:World.spawn.x,y:World.spawn.y,n:'City centre'}].concat(Transport.stops.filter(s=>!s.air));
  panel('Airport taxi','"Where to?"',list.slice(0,9).map(s=>{const f=Math.max(12,Math.round(Math.hypot(from.x-s.x,from.y-s.y)/TS*.22*Eco.ci()));return[s.n+' ($'+f+')',()=>Transport.go(from,s,f,true)]}).concat([['Not now',()=>null]]))},
 toAirport(){const b=Airport.b;if(!b){toast('There is no airport in this city.');return}if(this.away()){toast('Book a flight home first.');return}if(Pl.in){toast('Step outside first.');return}if(Pl.veh){toast('Get out of your vehicle first.');return}if(PD.heat>0){toast('No taxi will stop while the police want you.');return}
  const f=Math.max(12,Math.round(Math.hypot(Pl.x-b.dx,Pl.y-b.dy)/TS*.22*Eco.ci()));if(!Eco.spend(f,'Transport: airport taxi'))return;if(state==='phone')Ph.close();show('play');Transport.start({x:b.dx,y:b.dy+2,n:AP_NAME},.15+Math.hypot(Pl.x-b.dx,Pl.y-b.dy)/TS*.003,true)},
 /* ---------- outside: cars dropping people off, and travellers walking in and out ---------- */
 outside(dt){const b=Airport.b;if(!b)return;const ap=b.ap,near=!Pl.in&&Math.hypot(b.dx-Pl.x,b.dy-Pl.y)<700;
  if(!near){if(this.cars.length||this.walkers.length){for(const o of this.cars.concat(this.walkers))Dyn.remove(o);this.cars=[];this.walkers=[]}return}
  if((this.carT-=dt)<=0){this.carT=(this.busy()?4:7)+Math.random()*4;
   const c={k:'apcar',x:ap.x+12,y:ap.drop,vt:[0,1,2,4,6,7][Math.random()*6|0],col:['#c0392b','#2c6fb5','#e8e4dc','#3a3d44','#4a9a4a','#d8a030'][Math.random()*6|0],stop:b.dx-24+Math.random()*48,wait:3,done:0};c.key=c.y;Dyn.add(c);this.cars.push(c);
   if(Math.random()<.5){const w={k:'apwalk',x:b.dx+88,y:(b.y+b.h)*TS+8,tx:b.dx-96+Math.random()*30,ty:(b.y+b.h)*TS+22,d:Food.look(Math.random()*500|0)};w.key=w.y;Dyn.add(w);this.walkers.push(w)}}
  for(const c of this.cars.slice()){if(!c.done&&c.x>=c.stop){if(c.wait===3){const w={k:'apwalk',x:c.x,y:c.y-10,tx:b.dx,ty:(b.y+b.h)*TS+2,d:Food.look(Math.random()*500|0)};w.key=w.y;Dyn.add(w);this.walkers.push(w)}if((c.wait-=dt)<=0)c.done=1}
    else if(!(Math.abs(Pl.y-c.y)<14&&Pl.x>c.x&&Pl.x-c.x<34))c.x+=60*dt;if(c.x>ap.x+ap.w-12){Dyn.remove(c);this.cars.splice(this.cars.indexOf(c),1)}}
  for(const w of this.walkers.slice()){const dx=w.tx-w.x,dy=w.ty-w.y,l=Math.hypot(dx,dy);if(l<2){Dyn.remove(w);this.walkers.splice(this.walkers.indexOf(w),1);continue}w.x+=dx/l*26*dt;w.y+=dy/l*26*dt;w.key=w.y;w.d.x=w.x;w.d.y=w.y;w.d.face=NPC.fdir(dx,dy);w.d.vx=26;w.d.anim+=dt}},
 rumble(dt){const b=Airport.b;if(!b||Pl.in||Math.hypot(b.x*TS+b.w*TS/2-Pl.x,b.y*TS-Pl.y)>600)return;if((this.rt=(this.rt||0)-dt)>0)return;this.rt=.25;if(apAircraft(b.ap,absNow()).some(a=>a.at==='takeoff'||a.at==='landing'))Mall.tone(55+Math.random()*10,.09,.4,'sawtooth')},
 /* ---------- every frame ---------- */
 bar(html){let e=document.getElementById('airhud');if(!html){if(e)e.style.display='none';return}if(!e){e=document.createElement('div');e.id='airhud';e.style.cssText='position:fixed;left:14px;top:44px;z-index:5;background:rgba(10,14,20,.9);border:3px solid #55657d;color:#fff;font:bold 12px monospace;padding:5px 12px;max-width:340px;line-height:1.6;pointer-events:none';document.body.appendChild(e)}e.style.display='block';if(e._h!==html){e._h=html;e.innerHTML=html}},
 update(dt){if(!Airport.b)return;const S=this.S();
  if(state==='airb'&&(this.screenT-=dt)<=0){this.screenT=1;this.drawScreen()}
  /* carried out of the airport by something else (hospital, arrest): you are home again */
  if(S.at&&!Pl.in)this.comeHome();
  if((this.t-=dt)<=0){this.t=.5;this.watch()}
  this.outside(dt);this.parking.parking(dt);this.rumble(dt);
  const b=this.here();if(!b){if(this.actors.length)this.actors=[];this.bar(null);return}
  if(this.ann&&(this.ann.s-=dt)<=0)this.ann=null;
  this.tick(dt,b);
  if(this.alert>0&&(this.alert-=dt)<=0&&PD.heat>=2){this.say('📣 The police have been called.',5);try{NPC.report(Pl.ox,Pl.oy)}catch(e){}}
  const swing=Pl.atk>0;if(swing&&!this.swung&&!(this.fight>NPC.clock)){const g=this.actors.find(a=>a.role==='guard'&&a.d.mode==='norm');if(g){g.say=['Put that away. Last warning.',3];PD.rep=Math.max(-100,PD.rep-1)}}this.swung=swing;
  const z=Airport.zone;if((this.annT-=dt)<=0&&typeof z!=='string'){this.annT=25+Math.random()*20;this.announce()}
  Mall.sounds.call(this.sound,dt,b);
  const t=S.tk.find(t=>t.ret===(typeof z==='string'));let h='✈ '+(typeof z==='string'?apZoneName(z):AP_SHORT+' · '+apZoneName(z))+' · '+apClock(Env.t);
  if(t){const f=this.flightOf(t),next=t.st==='booked'?(t.ret?'go to Flights Home':'check in at '+f.al.n):t.st==='checked'?'go through security':t.ret?'':'go to gate '+f.gate;h+='<br><span style="color:#5cff8a">'+f.no+' '+apClock(f.dep)+' · '+Flights.status(f)+(next?' · '+next:'')+'</span>'}
  if(S.hold.length&&S.holdAt!=='checkin')h+='<br>Your bag is waiting at the carousel';
  if(this.ann)h+='<br><span style="color:#ffd23f">'+this.ann.t+'</span>';this.bar(h)},
 announce(){const L=Flights.board(false,24),now=absNow(),pick=a=>a[Math.random()*a.length|0],m=[];
  for(const f of L){const s=Flights.status(f),to=f.no+' to '+AP_DEST[f.dest].n;if(s==='Boarding')m.push((f.dep-now<.25?'Last call for ':'Now boarding ')+to+', gate '+f.gate+'.');else if(f.cancel&&f.dep-now<4)m.push('We regret that '+to+' is cancelled.');else if(f.delay&&f.dep-now<4&&s!=='Departed')m.push(to+' is delayed until '+apClock(f.dep)+'.')}
  const arr=Flights.board(true,24).find(f=>Flights.status(f)==='Arrived'&&now-f.arr<.6);if(arr)m.push(arr.no+' from '+AP_DEST[arr.dest].n+' has landed'+(arr.early?' early':'')+'. Bags on the carousel shortly.');
  if(this.busy())m.push('The terminal is very busy today. Please allow extra time.');const pr=this.promoDest();if(pr)m.push('New route offer: 25% off flights to '+AP_DEST[pr].n+'.');
  m.push('Please do not leave your baggage unattended.');this.say('📣 '+(m.length>1&&Math.random()<.8?pick(m.slice(0,-1)):m[m.length-1]),6)},
 comeHome(){const S=this.S();S.at=null;if(S.holdAt&&S.holdAt!=='checkin'&&S.holdAt!=='home')S.holdAt='home';const t=this.ticket(true);if(t)this.drop(t,.8,'Your flight home is no longer needed.')},
 afterLoad(){this.actors=[];this.ann=null;this.fx=null;const e=document.getElementById('flight');if(e)e.style.display='none';const S=this.S();if(S.at&&Airport.b&&AP_DEST[S.at]){const at=S.at;Int.enter(Airport.b);Airport.go('d:'+at,320,250);this.ann=null}}};
/* ---------- borrowed machinery ---------- */
Air.sound={actors:[],level:()=>Mall.level(),tone:function(){Mall.tone.apply(Mall,arguments)},musT:0,stepT:0,beat:0,ride:null};
Mall.sounds=(os=>function(dt,b){if(!b.air)return os.apply(this,arguments);/* terminal: soft chimes of music, murmur and footsteps */
 if(!this.level())return;if((this.musT-=dt)<=0){this.musT=.9;const tune=[392,494,587,740,587,494];this.beat=(this.beat|0)+1;this.tone(tune[this.beat%6],.014,.8,'triangle')}
 if(Math.random()<dt*4)this.tone(140+Math.random()*220,.011,.09+Math.random()*.1,'sawtooth');if(Math.hypot(Pl.vx,Pl.vy)>20&&(this.stepT-=dt)<=0){this.stepT=Pl.run?.22:.34;this.tone(90+Math.random()*30,.04,.06,'square')}})(Mall.sounds);
Air.parking=Object.create(Mall);
Object.assign(Air.parking,{list:[],cars:[],parkT:0,
 parkTarget(b){const h=Env.t,f=h<6?.25:h<10?.6:h<18?.7:.45;return Math.round(b.lot.slots.length*Math.min(.85,f*(Air.busy()?1.25:1)))},
 fill(b){const want=this.parkTarget(b);let n=0;for(const s of b.lot.slots){if(n>=want)break;if(hash(s.i,Ev.day,3600)<.7&&!this.mine(s)){const c=this.car(b,s);c.box.off=0;n++}}b.lot.ready=1},
 way(b,s){const L=b.lot,aisle=L.y+38;return[{x:L.drive[0],y:L.drive[1]},{x:L.drive[0],y:aisle},{x:s.x,y:aisle},{x:s.x,y:s.y}]}});
DR.apcar=(g,o,t)=>{Veh.spr(g,Math.round(o.x),Math.round(o.y),1,0,VT[o.vt]||VT[1],o.col,false,t)};
DR.apwalk=(g,o,t)=>{DR.npc(g,o.d,t);const x=Math.round(o.x)+7,y=Math.round(o.y);Q(g,'#a83a2a',x,y-7,5,6);Q(g,'#222',x+1,y-10,1,3);Q(g,'#111',x,y-1,1,1);Q(g,'#111',x+4,y-1,1,1)};
IO.airp=(g,o,t)=>{const a=o.a;mallActor(g,a,t);
 const cap={pilot:'#14204a',attendant:'#8a2a4a',secoff:'#1a2a3a'}[a.role];if(cap&&a.d.mode!=='down'){const x=Math.round(a.x),y=Math.round(a.y);Q(g,cap,x-4,y-19,8,3);Q(g,'#ffd23f',x-1,y-18,2,1)}if(a.case&&a.d.mode!=='down'){const x=Math.round(a.x)-11,y=Math.round(a.y),c=['#a83a2a','#2a5a8a','#3a7a3a','#5a3a6a','#222'][a.d.id%5];Q(g,c,x,y-8,6,7);Q(g,'#555',x+2,y-12,1,4);Q(g,'#111',x,y-1,2,1);Q(g,'#111',x+4,y-1,2,1)}};
IA.airp=o=>({n:o.a.d.name+' · '+(AP_ROLE[o.a.role]||'Visitor'),a:[E_('Talk',()=>Air.talk(o.a))]});
{const extra=()=>Air.here()?Air.actors.map(a=>({k:'airp',x:a.x-6,y:a.y-14,w:12,h:14,ns:1,a})):[];
 const od=Int.draw;Int.draw=function(t){const n=this.o.length;this.o.push(...extra());try{return od.apply(this,arguments)}finally{this.o.length=n}};
 const os=Int.scan;Int.scan=function(){const n=this.o.length;this.o.push(...extra().filter(o=>!o.a.path.length&&o.a.d.mode!=='down'&&o.a.role!=='clerk'&&o.a.role!=='agent'&&o.a.role!=='secoff'));try{return os.apply(this,arguments)}finally{this.o.length=n}}}
{const oi=Cmb.indoorTargets;Cmb.indoorTargets=function(){const r=oi.apply(this,arguments);if(Air.here())for(const a of Air.actors){if(a.d.mode==='down'||a.d.hp<=0)continue;r.push(new Proxy(a.d,{get(t,k){return k==='x'?a.x:k==='y'?a.y:k==='on'?true:k==='__r'?t:t[k]}}))}return r};
 const oa=Cmb.attack;Cmb.attack=function(){const b=Air.here(),before=b?Air.actors.map(a=>[a,a.d.hp]):null,r=oa.apply(this,arguments);if(before){const v=before.filter(([a,h])=>a.d.hp<h).map(p=>p[0]);if(v.length)Air.assault(b,v)}return r}}
/* your own small case once you are through security */
{const op=DR.pl;DR.pl=function(g,o,t){op.apply(this,arguments);if(!Air.here()||state!=='play')return;const S=Air.S();if(!S.tk.some(t=>t.st==='secure')&&!S.at)return;const x=Math.round(Pl.x)+6,y=Math.round(Pl.y);Q(g,'#2a4a8a',x,y-7,5,6);Q(g,'#555',x+2,y-10,1,3)}}
/* ---- what things do ---- */
Object.assign(IA,{
 acheck:o=>({n:o.al.n+' check-in',a:[E_('Check in',()=>Air.checkin(o.al)),R_('Tickets and times',()=>Air.booking(o.al))]}),
 aboard:o=>({n:'Flight information',a:[E_('Read the screen',()=>Air.screen(o.arr))]}),
 ainfo:o=>({n:o.bags?'Baggage services':'Information and tickets',a:[E_('Ask for help',()=>Air.info(o.bags))]}),
 amap:()=>({n:'Terminal map',a:[E_('Read',()=>panel('Terminal map','DEPARTURES HALL: check-in, information, shops, toilets, airport office, security.\nAIRSIDE: gates 1–6, duty free, electronics, clothing, restaurant, café.\nARRIVALS HALL: baggage belts, baggage services, taxi and shuttle desk, shops.',[['OK',()=>null]]))]}),
 asec:()=>({n:'Security checkpoint',a:[E_('Go through security',()=>Air.security())]}),
 aseat:o=>({n:'Seat',a:[E_('Sit',()=>Int.sit(o))].concat(Air.ticket(false)&&Air.ticket(false).st==='secure'?[R_('Wait for boarding',()=>{const f=Air.flightOf(Air.ticket(false));Air.wait(f.dep-.7)})]:[])}),
 agdesk:o=>({n:'Gate '+o.g,a:[E_('Speak to the gate staff',()=>Air.gate(o.g))]}),
 adoor:o=>({n:o.txt,a:[E_('Go through',()=>{if(Airport.zone===1){const t=Air.ticket(false);if(t&&t.st==='secure')t.st='checked';Airport.go(0,800,206)}else if(o.to===2)Airport.go(2,640,200);else Airport.go(0,60,200)})]}),
 adoor2:o=>o.open?null:{n:'Airport office',a:[E_('Try the door',()=>toast('Airport staff only.'))]},
 abelt:o=>({n:o.g?'Baggage belt '+o.g:'Baggage claim',a:[E_('Collect your bag',()=>{const S=Air.S();if(!S.hold.length){toast('Nothing of yours on the belt.');return}if(S.holdAt==='checkin'){toast('Your bag is waiting to be loaded.');return}if(S.holdAt!==(S.at||'home')){toast('Your bag is not here. Ask baggage services to forward it.');return}Air.collect()})]}),
 ataxid:()=>({n:'Taxi and shuttle desk',a:[E_('Book a taxi',()=>Air.taxi({x:Airport.b.dx,y:Airport.b.dy}))]}),
 aret:()=>({n:'Flights home',a:[E_('Speak to the agent',()=>Air.desk())]}),
 asight:o=>({n:AP_DEST[o.d].sight[0],a:[E_('Take in the view',()=>Air.sight(o.d))]}),
 aact:o=>({n:AP_DEST[o.d].act[0],a:[E_(AP_DEST[o.d].act[0]+' (1 hour)',()=>Air.activity(o.d))]}),
 ahotel:o=>({n:'Hotel',a:[E_('Ask about a room',()=>Air.hotel(o.d))]})});
/* ---- outdoors ---- */
AC.aptaxi=()=>({n:'Airport taxi rank',a:[['E','Take a taxi',()=>Air.taxi({x:Pl.x,y:Pl.y})]]});
AC.apshuttle=()=>({n:'Airport shuttle',a:[['E','Ride to the city centre ($'+Math.round(8*Eco.ci())+')',()=>{if(Pl.veh)return;if(!Eco.spend(Math.round(8*Eco.ci()),'Transport: airport shuttle'))return;Transport.start({x:World.spawn.x,y:World.spawn.y,n:'City centre'},.5,false)}]]});
AC.apcar=o=>({n:'A car dropping someone off',a:[['E','Look',()=>toast('A quick goodbye at the kerb.')]]});
HB.apcar=[14,6];HB.apwalk=[5,4];
AC.apwalk=o=>({n:'Traveller',a:[['E','Say hello',()=>toast('"Sorry, cannot stop. Flight to catch!"')]]});
/* ---------- screens ---------- */
{const add=(id,html)=>{if(!document.getElementById(id)){const d=document.createElement('div');d.className='scr';d.id=id;d.innerHTML=html;$('pause').parentNode.appendChild(d)}SCR.push(id)};
 add('airb','<div class="panel wide"><h2>Flight information</h2><p class="sm" id="airbM"></p><div id="airbtabs" class="tabs"></div><div id="airbb" style="max-height:56vh;overflow:auto"></div><div class="foot"><button id="airbC">Close</button></div></div>');
 add('airbk','<div class="panel wide"><h2 id="airbkT">Book a flight</h2><p class="sm" id="airbkM"></p><div id="airbktabs" class="tabs"></div><div id="airbkb" style="max-height:52vh;overflow:auto"></div><div class="foot"><button id="airbkC">Close</button></div></div>');
 $('airbC').onclick=$('airbkC').onclick=()=>show('play')}
addEventListener('keydown',e=>{if(!World.tiles)return;if(state==='flight'){e.preventDefault();e.stopImmediatePropagation();if((e.code==='Space'||e.code==='Enter'||e.code==='Escape')&&!e.repeat)Air.skip()}else if((state==='airb'||state==='airbk')&&e.code==='Escape'){e.preventDefault();e.stopImmediatePropagation();show('play')}},true);
/* ---------- phone ---------- */
{const od=Ph.draw;Ph.draw=function(){const r=od.apply(this,arguments);if(state!=='phone')return r;const body=document.querySelector('#phone > div > div:nth-child(2)');if(!body||!Airport.b)return r;
 const css='font:bold 12px monospace;cursor:pointer;color:#fff;background:rgba(255,255,255,.1);border:2px solid rgba(255,255,255,.18);border-radius:10px;padding:6px 8px;margin:2px 0;',btn=(t,f,x,p)=>{const b=document.createElement('button');b.style.cssText=css+(x||'');b.textContent=t;b.onclick=ev=>{ev.stopPropagation();f();if(state==='phone')this.draw()};(p||body).appendChild(b);return b},line=(t,x,p)=>{const d=document.createElement('div');d.style.cssText=(x||'font-size:10px;opacity:.8')+';white-space:pre-line';d.textContent=t;(p||body).appendChild(d);return d},card=()=>{const c=document.createElement('div');c.style.cssText='padding:6px;margin:4px 0;background:rgba(255,255,255,.07);border-radius:8px';body.appendChild(c);return c};
 if(this.app==='home'){const grid=[...body.children].filter(c=>c.children.length>3).pop()||body.lastChild,b=btn('',()=>{this.app='air'},'display:flex;flex-direction:column;align-items:center;gap:2px;padding:8px 2px;margin:0',grid);line('✈','font-size:20px',b);line('Flights','font-size:10px',b)}
 else if(this.app==='air'){const S=Air.S();line('Flights · '+AP_SHORT,'font-weight:bold;font-size:14px;margin:2px 0 6px');
  if(!S.tk.length)line('No bookings.');for(const t of S.tk){const c=card(),f=Air.flightOf(t);line(t.st==='booked'?'BOOKING':'BOARDING PASS','font-size:10px;font-weight:bold;color:#ffd23f',c);line(Air.details(f,t),null,c);if(t.st==='booked')btn('Cancel (80% back)',()=>Air.cancelTicket(t),'',c)}
  if(!S.at){btn('Book a flight',()=>Air.booking(),'width:100%');btn('Departures and arrivals',()=>Air.screen(0),'width:100%');btn('Taxi to the airport',()=>Air.toAirport(),'width:100%');btn('Directions',()=>{Housing.wp=[Airport.b.dx,Airport.b.dy];toast('📍 Waypoint to '+AP_NAME+'.')},'width:100%')}
  line('DESTINATIONS','font-size:10px;opacity:.6;margin-top:8px');for(const d in AP_DEST){const D=AP_DEST[d];line((S.seen[d]?'✔ ':'• ')+D.n+' – '+D.kind+', '+D.h+' h'+(Air.promoDest()===d?'  ★ 25% off':''))}
  if(S.hist.length){line('TRAVEL HISTORY','font-size:10px;opacity:.6;margin-top:8px');for(const h of S.hist.slice(0,5))line('Day '+(h.d+1)+' · '+h.no+': '+h.from+' → '+h.to)}
  btn('‹ Back',()=>{this.app='home'},'width:100%')}
 return r}}
/* ---------- map ---------- */
UIP.LEG.push(['air','Airport, taxi, bus & parking','#9ad0ff']);
{const om=UIP.mapOpen;UIP.mapOpen=function(){om.apply(this,arguments);const b=Airport.b;if(!b)return;const add=(x,y,n)=>UIP.M.st.push({k:'air',b,wx:x,wy:y,x:x/TS,y:y/TS,n:n+' · click to mark'});
 add(b.dx,b.dy-40,AP_NAME+' (terminal entrance)');add(b.dx+88,b.dy,'Airport arrivals entrance');add(b.dx-120,b.dy+20,'Airport taxi rank');add(Airport.stop.x,Airport.stop.y,'Airport bus stop');add(b.dx,b.ap.y+27*TS,'Airport car park')}}
{const c=$('bm');let at=null;c.addEventListener('mousedown',e=>{at=[e.clientX,e.clientY]});c.addEventListener('mouseup',e=>{const h=UIP.M.mx!==undefined&&at&&Math.hypot(e.clientX-at[0],e.clientY-at[1])<4;at=null;if(!h)return;
 const s=640/W*UIP.M.z,m=UIP.M.st.find(m=>m.k==='air'&&!UIP.M.hid.air&&Math.hypot(320+(m.x-UIP.M.cx)*s-UIP.M.mx,320+(m.y-UIP.M.cy)*s-UIP.M.my)<9);if(!m)return;Housing.wp=[m.wx,m.wy];toast('📍 Waypoint set.')})}
{const ob=bigMap;bigMap=function(t){ob.apply(this,arguments);const M=UIP.M,b=Airport.b;if(!b||M.hid.air)return;const s=640/W*M.z,x=320+(b.x+b.w/2-M.cx)*s,y=320+(b.y-M.cy)*s-6;if(x<0||y<0||x>640||y>640)return;bm.font='bold '+Math.round(9+M.z)+'px sans-serif';bm.textAlign='center';const w=bm.measureText('✈ '+AP_SHORT+' Airport').width+8;bm.fillStyle='#000c';bm.fillRect(x-w/2,y-11,w,14);bm.fillStyle='#9ad0ff';bm.fillText('✈ '+AP_SHORT+' Airport',x,y)}}
/* ---------- careers, run by the existing job system ---------- */
{const rk=(a,b,c,d,e)=>[a,b,c,d,e],Q3=(q,a,b,c)=>[q,a,b,c];
 AJ('aircheck','retail','🎫','Check-In Assistant','Airport check-in',9,7,[5,23],rk('Check-In Assistant','Senior Agent','Check-In Lead','Duty Supervisor','Passenger Services Manager'),'Check passengers in and tag their bags.',[Qd('c','Serve a passenger','cnt',[Q3('My bag is over the limit. Can you help?','Explain the options and repack calmly','Wave it through','Shout for security'),Q3('Can I still make my flight?','Check the gate time and fast-track them','Shrug','Tell them to run, probably')]),T_('Tag a suitcase','cnt'),W_('Reconcile the passenger list','desk')]);
 AJ('airsec','pub','🛂','Airport Security Officer','Airport security',12,9,[4,24],rk('Security Officer','Senior Officer','Team Leader','Shift Commander','Head of Airport Security'),'Screen travellers and keep the terminal safe.',[Qd('q','Resolve a scanner alert','table',[Q3('A bag shows an odd shape. You','Ask politely and check it together','Wave it on','Empty it on the floor'),Q3('A bag is left unattended. You','Cordon it off and report it','Take it home','Ignore it')]),W_('Patrol the concourse','table'),T_('Run the scanner','desk',3)]);
 AJ('airbag','trans','🧳','Baggage Handler','Airport baggage',10,8,[4,24],rk('Baggage Handler','Senior Handler','Ramp Lead','Baggage Supervisor','Ramp Operations Manager'),'Move bags between the desks, the aircraft and the belts.',[F_('Load the baggage belt','shelf','cnt','Suitcase'),T_('Sort the transfer bags','shelf',3),W_('Clear a belt jam','shelf',3)]);
 AJ('airfa','retail','🧑‍✈️','Flight Attendant','Airport gates',14,11,[5,23],rk('Trainee Attendant','Flight Attendant','Senior Attendant','Cabin Manager','Cabin Services Lead'),'Prepare the cabin and look after passengers at the gate.',[Qd('c','Look after a passenger','table',[Q3('I am terribly nervous about flying.','Reassure them and explain what to expect','Tell them it is probably fine','Laugh'),Q3('Could I swap my seat?','Check what is free and help','Say no without looking','Give them the pilot’s')]),W_('Check the cabin supplies','shelf'),T_('Deliver the safety briefing','table',3)]);
 AJ('airclean','build','🧹','Airport Cleaner','Airport terminal',8,6,[0,24],rk('Cleaner','Senior Cleaner','Hygiene Lead','Shift Supervisor','Facilities Supervisor'),'Keep a busy terminal spotless.',[W_('Mop a spill','table',3),W_('Empty the bins','cab'),F_('Restock the washroom','cab','table','Paper towels')]);
 AJ('airrecep','retail','💁','Airport Receptionist','Airport information desk',9,7,[5,23],rk('Receptionist','Senior Receptionist','Guest Adviser','Team Leader','Guest Experience Manager'),'Answer travellers at the information desk.',[Qd('c','Answer a traveller','cnt',[Q3('Where is gate four?','Through security, along the concourse','No idea','Outside somewhere'),Q3('My flight is cancelled!','Apologise and get them rebooked or refunded','Say that is life','Hide under the desk')]),T_('Make an announcement','desk'),W_('Update the screens','desk')]);
 AJ('airground','build','🦺','Ground Crew Worker','Airport apron',11,9,[4,24],rk('Ground Crew','Senior Crew','Crew Chief','Ground Supervisor','Apron Operations Manager'),'Get aircraft turned around: fuel, chocks and checks.',[T_('Approve a refuelling','desk',3),W_('Check the ground equipment','shelf',3),T_('Signal a pushback','table',3)]);
 AJ('airmgr','off','🛫','Airport Manager','Airport office',28,17,[8,19],rk('Assistant Airport Manager','Terminal Manager','Operations Manager','Airport Manager','Airport Director'),'Run the whole airport: airlines, staff and safety.',[Qd('q','Settle an airline dispute','desk',[Q3('Two airlines want the same gate. You','Re-plan the gates fairly','Give it to the louder one','Close the gate')]),T_('Plan the gate schedule','desk'),T_('Approve the staff rota','desk')],{req:{rep:20,clean:1,any:{airrecep:3,airsec:3,aircheck:3}}});}
for(const id of['aircheck','airsec','airbag','airfa','airclean','airrecep','airground','airmgr'])JT[id]=JT.officeasst;
/* ---------- achievements ---------- */
{if(!ACH_CATS.some(c=>c[0]==='air'))ACH_CATS.splice(ACH_CATS.length-1,0,['air','✈','Air travel']);
 const add=()=>{const S=()=>Air.S(),A=(id,tier,name,d,prog,rw)=>{if(!Ach.list.some(a=>a.id===id))Ach.list.push({id,cat:'air',tier,n:name,d,prog,rw,secret:false})},seen=()=>Object.keys(S().seen);
  A('air_first',0,'First Flight','Complete your first flight',()=>[S().flights,1],{cash:50});
  A('air_five',2,'Frequent Flyer','Complete five flights',()=>[S().flights,5],{cash:300,title:'Frequent Flyer'});
  A('air_intl',1,'International Traveller','Visit an overseas destination',()=>[seen().some(d=>AP_DEST[d]&&AP_DEST[d].intl)?1:0,1],{cash:200});
  A('air_explore',1,'Airport Explorer','Visit every part of the terminal: departures, airside and arrivals',()=>[Object.keys(S().sec).length,3],{cash:150});
  A('air_well',3,'Well Travelled','Visit four different destinations',()=>[seen().length,4],{cash:600})};
 const ob=Ach.build;Ach.build=function(){const r=ob.apply(this,arguments);add();return r};if(Ach.list)add()}
/* ---------- wiring ---------- */
{const o=Mall.event;Mall.event=function(b){return b&&b.air?null:o.apply(this,arguments)}}
{const o=Mall.bought;Mall.bought=function(s){if(s&&s.mall&&s.mall.air){if(s.t.kind==='food')PD.st=Math.min(PD.smax,PD.st);return}return o.apply(this,arguments)}}
{const ox=Int.exit;Int.exit=function(){const b=this.b;if(b&&b.air){if(Air.away())Air.comeHome();Air.actors=[];Air.bar(null);Air.fx=null}return ox.apply(this,arguments)}}
{const o=Prop.canTravel;Prop.canTravel=function(){return Air.away()?'You are a long way from home. Fly back first.':o.apply(this,arguments)}}
{const ou=Legal.update;Legal.update=function(dt){try{Air.update(dt)}catch(e){console.warn('air',e)}return ou.apply(this,arguments)}}
{const oa=Save.apply;Save.apply=function(){const r=oa.apply(this,arguments);try{Air.afterLoad()}catch(e){console.warn('air load',e)}return r}}
{const og=genWorld;genWorld=function(){AIR.S=Air.fresh();Air.actors=[];Air.cars=[];Air.walkers=[];Air.parking.cars=[];Air.parking.list=[];Air.ann=null;Air.fx=null;Air.bar(null);Flights.memo={};const r=og.apply(this,arguments);try{Airport.gen();Air.parking.list=Airport.b?[Airport.b]:[]}catch(e){console.warn('airport',e)}return r}}
Save.ROOTS.push(['Air',()=>AIR.S]);
