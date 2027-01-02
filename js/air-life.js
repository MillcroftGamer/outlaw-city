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
  if(f.ret){S.at=null;Airport.go(2,340,250)}else{S.at=f.dest;S.seen[f.dest]=1;Airport.go('d:'+f.dest,...AP_ARRIVE)}
  this.cutscene({f,from,to,t:0,biz:t.biz,bag:t.bag});return true},
 cutscene(fx){let e=document.getElementById('flight');if(!e){e=document.createElement('div');e.id='flight';e.style.cssText='position:fixed;inset:0;z-index:20;background:#000;display:none';e.innerHTML='<canvas width="480" height="270" style="width:100%;height:100%;object-fit:contain;image-rendering:pixelated;display:block"></canvas>';e.onclick=()=>this.skip();document.body.appendChild(e)}
  e.style.display='block';this.fx=fx;state='flight';const g=e.firstChild.getContext('2d');let last=performance.now();
  const step=now=>{if(this.fx!==fx)return;fx.t+=Math.min(.05,(now-last)/1000);last=now;if(state!=='flight')state='flight';if(fx.t>=(fx.dur||16)){this.land();return}this.paint(g,fx);requestAnimationFrame(step)};this.paint(g,fx);requestAnimationFrame(step)},
 paint(g,fx){if(fx.act)apScene(g,fx);else this.drawFlight(g,fx)},
 skip(){const d=this.fx&&(this.fx.dur||16);if(d&&this.fx.t<d-.4)this.fx.t=d-.05},
 land(){const fx=this.fx;if(!fx)return;this.fx=null;document.getElementById('flight').style.display='none';state='play';if(fx.done){fx.done();return}toast('🛬 Welcome to '+fx.to+'.'+(fx.bag?' Collect your bag at the carousel.':''));if(this.here())this.say('Welcome to '+fx.to+'. Local time '+apClock(Env.t)+'.',6);Cam.snap=true;Save.save(true)},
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
 spot(d,i){return i?AP_TOWN[d].sights[i-1]:AP_DEST[d].sight},
 doing(d,i){return i?AP_TOWN[d].act:AP_DEST[d].act},
 sight(d,i){const S=this.S(),D=this.spot(d,i),k=d+(i?':'+i:''),first=!S.sights[k];S.sights[k]=1;if(first){PD.en=Math.min(100,PD.en+12);PD.rep=Math.min(100,PD.rep+1)}
  Dlg.d=null;show('play');this.cutscene({act:'s:'+d+':'+(i||0),title:D[0],t:0,dur:6,done:()=>panel(D[0],D[1]+(first?'\n\nA view worth the trip.':''),[['Lovely',()=>null]])})},
 activity(d,i){const S=this.S(),D=this.doing(d,i),k='act:'+d+(i?':'+i:'');if(S.day[k]===Ev.day){toast('Once a day is plenty.');return}S.day[k]=Ev.day;Env.t=(Env.t+1)%24;PD.en=Math.min(100,PD.en+20);PD.st=PD.smax;PD.hp=Math.min(PD.max,PD.hp+10);
  /* everything is already counted, so closing the game mid-scene loses nothing */
  Dlg.d=null;show('play');this.cutscene({act:d+':'+(i||0),title:D[0],t:0,dur:7,done:()=>panel(D[0],D[1],[['That was good',()=>null]])})},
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
 exitSpot(){return Airport.zone===1?[40,200]:typeof Airport.zone==='string'?[AP_AVE,Int.H-20]:[Int.W/2,Int.H-6]},
 lanePath(a,x,y){return typeof Airport.zone==='string'?apStreetPath(a,x,y):Mall.lanePath.call(this,a,x,y)},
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
  if(typeof z==='string'){const d=z.slice(2),put=(role,o)=>{const q=apStreetPoint();this.add(role,q.x,q.y,o)};for(let i=0;i<9;i++)put('local',{key:'air:d:'+d+':'+i,t:Math.random()*3});for(let i=0;i<5;i++)put('pax',{case:i%2,t:Math.random()*3});return}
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
 plan(a){if(typeof Airport.zone==='string'){const q=apStreetPoint();a.seat=null;a.path=apStreetPath(a,q.x,q.y);a.task='idle';return}
  const z=Airport.zone,r=Math.random(),seats=Int.o.filter(o=>o.k==='aseat'&&!this.actors.some(q=>q.seat===o)),go=(x,y,task)=>{a.path=this.lanePath(a,x,y);a.task=task};a.seat=null;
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
 bar(html){let e=document.getElementById('airhud');if(!html){if(e)e.style.display='none';return}if(!e){e=document.createElement('div');e.id='airhud';e.style.cssText='position:fixed;left:14px;top:44px;z-index:5;background:rgba(10,14,20,.9);border:3px solid #55657d;color:#fff;font:bold 12px monospace;padding:5px 12px;max-width:340px;line-height:1.6;pointer-events:none';document.body.appendChild(e)}e.style.display='block';e.style.top=(Jobs.shift?116:44)+'px';if(e._h!==html){e._h=html;e.innerHTML=html}},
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
  if(typeof z==='string'){const dx=632-Pl.x,dy=866-Pl.y,n=Math.round(Math.hypot(dx,dy)/TS);if(n>8)h+='<br><span style="color:#8fd0ff">Flights home: '+n+' tiles '+(Math.abs(dy)>Math.abs(dx)?dy>0?'south':'north':dx>0?'east':'west')+'</span>'}
  if(this.ann)h+='<br><span style="color:#ffd23f">'+this.ann.t+'</span>';this.bar(h)},
 announce(){const L=Flights.board(false,24),now=absNow(),pick=a=>a[Math.random()*a.length|0],m=[];
  for(const f of L){const s=Flights.status(f),to=f.no+' to '+AP_DEST[f.dest].n;if(s==='Boarding')m.push((f.dep-now<.25?'Last call for ':'Now boarding ')+to+', gate '+f.gate+'.');else if(f.cancel&&f.dep-now<4)m.push('We regret that '+to+' is cancelled.');else if(f.delay&&f.dep-now<4&&s!=='Departed')m.push(to+' is delayed until '+apClock(f.dep)+'.')}
  const arr=Flights.board(true,24).find(f=>Flights.status(f)==='Arrived'&&now-f.arr<.6);if(arr)m.push(arr.no+' from '+AP_DEST[arr.dest].n+' has landed'+(arr.early?' early':'')+'. Bags on the carousel shortly.');
  if(this.busy())m.push('The terminal is very busy today. Please allow extra time.');const pr=this.promoDest();if(pr)m.push('New route offer: 25% off flights to '+AP_DEST[pr].n+'.');
  m.push('Please do not leave your baggage unattended.');this.say('📣 '+(m.length>1&&Math.random()<.8?pick(m.slice(0,-1)):m[m.length-1]),6)},
 comeHome(){const S=this.S();S.at=null;if(S.holdAt&&S.holdAt!=='checkin'&&S.holdAt!=='home')S.holdAt='home';const t=this.ticket(true);if(t)this.drop(t,.8,'Your flight home is no longer needed.')},
 afterLoad(){this.actors=[];this.ann=null;this.fx=null;const e=document.getElementById('flight');if(e)e.style.display='none';const S=this.S();if(S.at&&Airport.b&&AP_DEST[S.at]){const at=S.at;Int.enter(Airport.b);Airport.go('d:'+at,...AP_ARRIVE);this.ann=null}}};
/* ---------- the activities, each with its own little scene (480×270) ---------- */
/* you, in whatever you are wearing */
const apMe=(g,x,y,s,face,walk,t)=>{const k={x:Pl.x,y:Pl.y,face:Pl.face,vx:Pl.vx,vy:Pl.vy,anim:Pl.anim,sit:Pl.sit};Pl.x=0;Pl.y=0;Pl.face=face;Pl.vx=walk?40:0;Pl.vy=0;Pl.anim=t*(walk||0);Pl.sit=null;
 /* hands free: nothing carried while swimming or sledging */
 const sel=PD.sel,eq=PD.eq;PD.sel=-1;PD.eq={weapon:null,tool:null};g.save();g.translate(x,y);g.scale(s,s);try{DR.pl(g,Pl,t)}finally{g.restore();Object.assign(Pl,k);PD.sel=sel;PD.eq=eq}};
const apBall=(g,x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
const apTri=(g,c,a)=>{g.fillStyle=c;g.beginPath();g.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)g.lineTo(a[i],a[i+1]);g.fill()};
const apPalm=(g,x,y,h)=>{Q(g,'#8a6a3a',x-4,y-h,8,h);g.fillStyle='#2a9a4a';for(const[a,b]of[[-40,8],[-28,-22],[4,-34],[36,-14],[40,16]]){g.beginPath();g.ellipse(x+a*.6,y-h+b*.6,28,8,Math.atan2(b,a),0,7);g.fill()}};
const apSea=(g,y,t,c)=>{Q(g,c,0,y,480,270-y);for(let j=0;j<5;j++)for(let i=0;i<10;i++)Q(g,'rgba(255,255,255,.4)',(i*60+j*23+t*(14+j*5))%520-20,y+8+j*24,18,2)};
const AP_SCENES={
 'sol:0':(g,t)=>{Q(g,'#9fd8f4',0,0,480,130);apBall(g,400,48,24,'#ffe27a');apSea(g,130,t,'#1f86b8');const x=120+t*34,y=184+Math.sin(t*4)*5;g.save();g.beginPath();g.rect(0,0,480,y+2);g.clip();apMe(g,x,y+26,3.4,'r',0,t);g.restore();
  const a=Math.sin(t*7);Q(g,'#e8b88a',x+14+a*10,y-12-Math.max(0,a)*16,8,16);for(let i=0;i<8;i++){const u=(t*2+i/8)%1;Q(g,'#dff4ff',x-14-u*46,y-u*22*(i%2?1:.4)+u*u*24,4,4)}},
 'sol:1':(g,t)=>{Q(g,'#9fd8f4',0,0,480,140);Q(g,'#5a6a4a',300,120,130,24);Q(g,'#f4f4f0',350,40,26,84);for(let j=0;j<84;j+=26)Q(g,'#c0342a',350,52+j,26,11);Q(g,'#333',346,24,34,16);Q(g,Math.sin(t*3)>0?'#ffe27a':'#a89850',354,28,18,9);apSea(g,144,t,'#1f7ab0');
  const x=10+t*46,y=190+Math.sin(t*2.6)*5;apTri(g,'#7a4a2a',[x,y,x+130,y,x+108,y+26,x+18,y+26]);Q(g,'#fff',x+58,y-86,4,86);apTri(g,'#f4f0e4',[x+64,y-82,x+112,y-12,x+64,y-12]);apMe(g,x+34,y+4,2.4,'r',0,t);
  for(let i=0;i<3;i++){const gx=(i*170+t*50)%520,gy=40+i*18+Math.sin(t*5+i)*6;Q(g,'#fff',gx,gy,8,2);Q(g,'#fff',gx+8,gy+2,4,3);Q(g,'#fff',gx+12,gy,8,2)}},
 'vel:0':(g,t)=>{const u=Math.min(1,t/6);Q(g,'#14204a',0,0,480,270);for(let i=0;i<14;i++){const h=90+hash(i,7,3700)*190,x=i*36,y=250-h+u*190;Q(g,['#2a3450','#3a4464','#222a42'][i%3],x,y,32,h+200);for(let j=y+8;j<270;j+=14)for(let k=5;k<28;k+=9)if(hash(i,(j-y)|0,k)<.55)Q(g,['#ffe27a','#7ae0ff','#ff7ac8'][(i+k)%3],x+k,j,4,6)}
  Q(g,'rgba(160,220,255,.16)',176,60,128,170);Q(g,'#c8d0dc',170,52,140,10);Q(g,'#c8d0dc',170,228,140,12);for(const x of[170,238,306])Q(g,'#c8d0dc',x,52,4,188);apMe(g,240,226,4.6,'u',0,t);
  apT(g,'FLOOR '+(1+Math.floor(u*88)),240,46,'#ffd23f',14)},
 'vel:1':(g,t)=>{Q(g,'#1a2040',0,0,480,190);Q(g,'#6a6e78',0,190,480,80);for(let i=0;i<9;i++)Q(g,['#ff4aa0','#4af0ff','#ffd23f'][i%3],i*56+8,30+(i%2)*16,34,8);
  Q(g,'#5a2a8a',222,130,36,56);Q(g,'#e8b88a',228,108,24,22);Q(g,'#222',224,186,12,30);Q(g,'#222',244,186,12,30);for(let i=0;i<4;i++){const u=(t*.9+i/4)%1;apBall(g,196+u*88,138-Math.sin(u*Math.PI)*104,8,['#e0482a','#ffd23f','#4af0ff','#7be07b'][i])}
  Q(g,'#c0342a',340,176,44,30);Q(g,'#f4f0e4',340,170,44,8);const hit=Math.sin(t*11)>0;Q(g,'#ddd',348,hit?160:148,4,18);Q(g,'#ddd',372,hit?148:160,4,18);
  for(let i=0;i<8;i++){const x=30+i*62,j=Math.max(0,Math.sin(t*6+i*1.7))*7;if(i===3){apMe(g,x+6,266-j,3.6,'u',0,t);continue}apBall(g,x,228-j,13,'#14181f');Q(g,'#14181f',x-18,240-j,36,40)}},
 'fro:0':(g,t)=>{Q(g,'#b8e0f8',0,0,480,270);for(let i=0;i<5;i++){const x=i*150-(t*10)%150-40;apTri(g,'#6a7a96',[x,220,x+90,70,x+190,220]);apTri(g,'#fff',[x+66,110,x+90,70,x+118,114,x+92,104])}
  apTri(g,'#eef4fa',[0,270,0,232,480,96,480,270]);const x=50+t*50,y=232-(x/480)*136+6;for(let i=0;i<12;i++){const px=x-i*20;if(px>10)Q(g,'#b8c8da',px,232-(px/480)*136+6,7,3)}apMe(g,x,y,3.2,'r',9,t);Q(g,'#6a4a2a',x+22,y-52,4,54);
  for(let i=0;i<50;i++)Q(g,'#fff',(i*47+Math.sin(t*2+i)*10)%480,(i*31+t*30)%270,3,3)},
 'fro:1':(g,t)=>{Q(g,'#b8e0f8',0,0,480,270);apTri(g,'#eef4fa',[0,270,0,70,480,240,480,270]);for(let i=0;i<7;i++){const x=((i*90-t*190)%630+630)%630-70,y=70+x*.354-6;apTri(g,'#2a5a46',[x-20,y,x,y-60,x+20,y]);Q(g,'#5a3a22',x-3,y,6,10)}
  const x=190+Math.sin(t*3)*30,y=70+x*.354+Math.abs(Math.sin(t*9))*-4;g.save();g.translate(x,y);g.rotate(.34);apMe(g,0,-2,3,'r',0,t);Q(g,'#a83a2a',-30,-8,66,9);Q(g,'#555',-34,3,74,4);Q(g,'#555',38,-6,4,12);g.restore();
  for(let i=0;i<14;i++){const u=(t*3+i/14)%1;Q(g,'#fff',x-30-u*90,y-20+u*10-Math.sin(u*3)*30*(i%3)/2,6-u*4,6-u*4)}},
 'edd:0':(g,t)=>{Q(g,'#bfe6ff',0,0,480,150);Q(g,'#6aac56',0,150,480,120);for(let i=0;i<5;i++){const x=((i*130-t*26)%650+650)%650-80;Q(g,'#5a3a22',x-5,110,10,52);apBall(g,x,96,34,'#3a7a34');apBall(g,x-10,86,18,'#4a9a44')}
  Q(g,'#b89a6a',0,196,480,36);g.fillStyle='#3a8aa0';g.beginPath();g.ellipse(240,256,210,20,0,0,7);g.fill();for(let i=0;i<4;i++){const x=(i*110+t*20)%420+30;Q(g,'#fff',x,248,18,10);Q(g,'#fff',x+14,240,9,9);Q(g,'#e0a020',x+23,244,6,3)}
  const bx=((360-t*26)%650+650)%650-60;Q(g,'#8a5a32',bx,176,60,8);Q(g,'#6a4222',bx,188,60,7);Q(g,'#333',bx+6,195,5,12);Q(g,'#333',bx+48,195,5,12);apMe(g,240,224,3.4,'r',6,t)},
 'edd:1':(g,t)=>{Q(g,'#bfe6ff',0,0,480,160);Q(g,'#6aac56',0,160,480,110);for(let i=0;i<24;i++)apTri(g,['#e0482a','#2a7ac8','#ffd23f'][i%3],[i*21,26+Math.sin(i*.8)*8,i*21+18,26+Math.sin(i*.8)*8,i*21+9,46+Math.sin(i*.8)*8]);
  Q(g,'#8a6a3a',300,150,140,50);for(let i=0;i<140;i+=20)Q(g,i%40?'#fff':'#e0482a',300+i,76,20,18);Q(g,'#6a4a2a',304,94,6,106);Q(g,'#6a4a2a',430,94,6,106);g.fillStyle='#5a9a34';g.beginPath();g.ellipse(370,138,34,14,0,0,7);g.fill();Q(g,'#8ac050',348,132,44,4);
  apMe(g,130,226,3.8,'r',0,t);const u=(t%2)/2,hx=160+u*(u<1?210:0),hy=160-Math.sin(u*Math.PI)*90-u*22;g.strokeStyle='#d8a020';g.lineWidth=4;g.beginPath();g.ellipse(hx,hy,15,6+Math.sin(t*9)*3,0,0,7);g.stroke();
  if(t>5.4)apT(g,'SO CLOSE!',370,70,'#14306a',15)},
 'kin:0':(g,t)=>{Q(g,'#14181f',0,0,480,270);Q(g,'#2a3a5a',40,30,300,150);Q(g,'#f4f4f0',50,40,280,130);const n=Math.min(8,Math.floor(t*1.4)+1);for(let i=0;i<n;i++){const h=22+i*11+Math.sin(i*2)*9;Q(g,i%2?'#2a7ac8':'#16948e',66+i*32,160-h,20,h)}apT(g,'OUTLOOK: UP, PROBABLY',190,56,'#14181f',10);
  Q(g,'#5a4a3e',340,188,120,18);Q(g,'#2a3a5a',388,122,30,66);Q(g,'#e8b88a',392,100,22,22);Q(g,'#2a3a5a',Math.sin(t*3)>0?362:368,132,28,8);
  for(let i=0;i<7;i++){const x=40+i*66;if(i===2){apMe(g,x,266,3.4,'u',0,t);continue}apBall(g,x,232+(i%2)*8,15,'#3a424e');Q(g,'#3a424e',x-22,245+(i%2)*8,44,30)}
  if((t|0)%3===2)apT(g,'(polite applause)',240,206,'#8fd0ff',10)},
 'kin:1':(g,t)=>{const dusk=Math.min(1,t/6),sky=g.createLinearGradient(0,0,0,200);sky.addColorStop(0,'rgb('+(110-90*dusk|0)+','+(150-120*dusk|0)+','+(210-130*dusk|0)+')');sky.addColorStop(1,'#f0b880');g.fillStyle=sky;g.fillRect(0,0,480,270);
  for(let i=0;i<20;i++){const h=50+hash(i,9,3701)*130,x=((i*46-t*22)%920+920)%920-60;Q(g,'#28364e',x,210-h,40,h);for(let y=216-h;y<206;y+=11)for(let k=5;k<36;k+=10)if(hash(i,y-(210-h)|0,k)<dusk*.7)Q(g,'#ffe27a',x+k,y,5,6)}
  Q(g,'#5a6270',0,210,480,60);Q(g,'#c8d0dc',0,196,480,5);for(let i=((-t*40)%60);i<480;i+=60)Q(g,'#c8d0dc',i,196,4,34);apMe(g,240,250,4,'u',0,t)},
 'mar:0':(g,t)=>{const gr=g.createLinearGradient(0,0,0,270);gr.addColorStop(0,'#3ac8d0');gr.addColorStop(1,'#0a4a72');g.fillStyle=gr;g.fillRect(0,0,480,270);for(let i=0;i<5;i++)apTri(g,'rgba(255,255,255,.07)',[i*110+Math.sin(t+i)*14,0,i*110+40,0,i*110-30,270,i*110-90,270]);
  Q(g,'#d8c89a',0,244,480,26);for(let i=0;i<11;i++){const x=i*46+10,c=['#e0487a','#f08a24','#a84ac0','#e0c020'][i%4];for(let k=-1;k<=1;k++){Q(g,c,x+k*10,224-Math.abs(k)*-6,6,22-Math.abs(k)*6);apBall(g,x+k*10+3,224+Math.abs(k)*6,5,c)}}
  for(let i=0;i<12;i++){const d=i%2?1:-1,x=((i*97+d*t*(30+i*3))%540+540)%540-30,y=40+(i*53)%170+Math.sin(t*3+i)*6,c=['#ffd23f','#ff7a3a','#7ae0ff','#ff5ad8'][i%4];g.fillStyle=c;g.beginPath();g.ellipse(x,y,11,6,0,0,7);g.fill();apTri(g,c,[x-d*8,y,x-d*19,y-7,x-d*19,y+7]);Q(g,'#111',x+d*5,y-2,2,2)}
  const x=110+t*40,y=124+Math.sin(t*2)*16;g.save();g.translate(x,y);g.rotate(1.45);apMe(g,0,16,3.4,'u',8,t);g.restore();Q(g,'#ffd23f',x+36,y-26,4,18);for(let i=0;i<7;i++){const u=(t*.9+i/7)%1;g.strokeStyle='rgba(255,255,255,'+(.9-u*.8)+')';g.lineWidth=1.5;g.beginPath();g.arc(x+38+Math.sin(u*9+i)*6,y-14-u*120,2+u*4,0,7);g.stroke()}},
 'mar:1':(g,t)=>{const u=Math.min(1,t/6.5),gr=g.createLinearGradient(0,0,0,180);gr.addColorStop(0,'rgb('+(127-90*u|0)+','+(208-170*u|0)+','+(240-150*u|0)+')');gr.addColorStop(1,'rgb(255,'+(220-90*u|0)+',140)');g.fillStyle=gr;g.fillRect(0,0,480,180);apBall(g,380,50+u*110,26,'#ffd23f');apSea(g,150,t,'#148a98');Q(g,'#e4cc94',0,212,480,58);
  apPalm(g,90,232,150);apPalm(g,390,232,150);const a=Math.sin(t*1.6)*16;g.strokeStyle='#f4f0e4';g.lineWidth=3;g.beginPath();g.moveTo(92,128);g.quadraticCurveTo(240+a,262,388,128);g.stroke();g.strokeStyle='#e0482a';g.lineWidth=9;g.beginPath();g.moveTo(150,174);g.quadraticCurveTo(240+a,224,330,174);g.stroke();
  g.save();g.translate(240+a*.5,188);g.rotate(-1.5);apMe(g,0,40,3.4,'d',0,t);g.restore();for(let i=0;i<3;i++){const k=(t*.5+i/3)%1;apT(g,'z',292+k*44,156-k*70,'rgba(255,255,255,'+(1-k)+')',10+k*14)}}};
/* ---------- the viewpoints ---------- */
const apSkyG=(g,a,b,h)=>{const gr=g.createLinearGradient(0,0,0,h||270);gr.addColorStop(0,a);gr.addColorStop(1,b);g.fillStyle=gr;g.fillRect(0,0,480,270)};
const apGull=(g,x,y,t,c)=>{const f=Math.sin(t*8+x*.1)*3;Q(g,c||'#fff',x-8,y-f,8,2);Q(g,c||'#fff',x,y,4,3);Q(g,c||'#fff',x+4,y-f,8,2)};
const apSmall=(g,x,y,c,bob)=>{Q(g,c,x-7,y-22-bob,14,16);apBall(g,x,y-28-bob,7,'#e8b88a');Q(g,'#222',x-6,y-6-bob,4,8);Q(g,'#222',x+2,y-6-bob,4,8)};
Object.assign(AP_SCENES,{
 's:sol:0':(g,t)=>{apSkyG(g,'#24306a','#f0a870',170);apBall(g,90,150,24,'#ffd878');apSea(g,160,t,'#185a88');apTri(g,'#5a6a4a',[250,200,330,150,470,200]);Q(g,'#f4f4f0',322,50,34,104);for(let j=0;j<104;j+=34)Q(g,'#c0342a',322,64+j,34,14);Q(g,'#333',316,30,46,20);
  const a=Math.sin(t*.9)*1.1+3.14;apTri(g,'rgba(255,240,160,.35)',[339,40,339+Math.cos(a-.09)*420,40+Math.sin(a-.09)*420,339+Math.cos(a+.09)*420,40+Math.sin(a+.09)*420]);apBall(g,339,40,8,'#ffe27a');Q(g,'#b89a6a',0,236,480,34);apMe(g,150,256,3.6,'u',0,t)},
 's:sol:1':(g,t)=>{apSkyG(g,'#9fd8f4','#dff0fa',150);apSea(g,120,t,'#2a82a8');for(let i=0;i<4;i++){const x=30+i*120,y=160+(i%2)*26+Math.sin(t*2+i)*4,c=['#c0342a','#2a6a4a','#e0a020','#3a5aa8'][i];apTri(g,c,[x,y,x+90,y,x+74,y+20,x+12,y+20]);Q(g,'#6a4a2a',x+42,y-56,3,56);apT(g,['MARY JO','PEARL','GULL II','SOLACE'][i],x+44,y+12,'#fff',8)}
  for(let i=0;i<=480;i+=16){Q(g,'rgba(60,60,60,.45)',i,212,1,26)}for(let j=212;j<240;j+=8)Q(g,'rgba(60,60,60,.45)',0,j,480,1);Q(g,'#8a6a3a',0,238,480,32);for(let i=0;i<5;i++)apGull(g,(i*120+t*40)%540-30,34+i*16+Math.sin(t*2+i)*8,t);apMe(g,400,262,3.4,'u',0,t)},
 's:sol:2':(g,t)=>{apSkyG(g,'#8aa8c8','#d8e0e8',160);apSea(g,120,t,'#1a6890');for(let j=0;j<4;j++)for(let i=-1;i<12;i++){Q(g,'#5a5650',i*44+(j%2)*22,176+j*24,43,23);Q(g,'#8a847a',i*44+(j%2)*22+2,178+j*24,39,19)}Q(g,'#3a3630',200,204,80,16);apT(g,'J.W.  1704',240,216,'#d8d0c0',11);
  const u=(t%2.4)/2.4;if(u<.5)for(let i=0;i<26;i++)Q(g,'#eef8ff',60+i*7+(i%3)*4,176-Math.sin(u*2*Math.PI)*(30+(i*13)%46),4,4);apMe(g,380,258,3.6,'u',0,t)},
 's:vel:0':(g,t)=>{const u=Math.min(1,t/5.2),cam=u*430;apSkyG(g,'#3a5a9a','#b8c8e0');g.save();g.translate(0,cam);for(let i=0;i<9;i++)Q(g,'#3a4464',i*56,190-hash(i,4,3702)*90,48,200);Q(g,'#c8d0e0',216,-150,48,420);Q(g,'#a8b0c8',248,-150,16,420);for(let y=-140;y<260;y+=16)Q(g,'#5a6a9a',220,y,40,6);Q(g,'#d8dce8',228,-220,24,70);Q(g,'#ff4aa0',200,-100,80,10);
   for(let i=0;i<9;i++){const x=120+i*30+Math.sin(t+i)*10;apBall(g,x,-205+(i%3)*12,28,'rgba(255,255,255,.92)')}Q(g,'#4a4e5a',0,250,480,120);apMe(g,120,268,3,'u',0,t);g.restore()},
 's:vel:1':(g,t)=>{apSkyG(g,'#b8c8e0','#e8eef8');for(let i=0;i<9;i++)Q(g,'#8a94b0',i*56,30+hash(i,6,3703)*60,48,140);Q(g,'#6a6e78',0,160,480,110);g.fillStyle='#9aa0a8';g.beginPath();g.ellipse(240,214,170,46,0,0,7);g.fill();g.fillStyle='#3a9ac8';g.beginPath();g.ellipse(240,210,150,34,0,0,7);g.fill();
  for(let i=0;i<22;i++){const x=120+(i*53)%240,y=196+(i*17)%28;apBall(g,x,y,3,Math.sin(t*5+i)>.4?'#fff2a0':'#b89a30')}Q(g,'#c8ccd4',228,100,24,110);Q(g,'#c8ccd4',196,132,88,9);for(let i=0;i<40;i++){const u=(t*.9+i/40)%1,s=i%2?1:-1,r=20+(i%5)*16;Q(g,'#eaf8ff',240+s*u*r,100-Math.sin(u*Math.PI)*70+u*u*100,3,3)}apMe(g,80,262,3.4,'u',0,t)},
 's:vel:2':(g,t)=>{apSkyG(g,'#0a0c20','#241a40');Q(g,'#1a1c28',0,200,480,70);const N=[['NOODLES','#ff4aa0',40,40],['ARCADE','#4af0ff',180,26],['HOTEL','#ffd23f',330,50],['KARAOKE','#7be07b',70,110],['OPEN 24H','#ff7a3a',230,96],['DANCE','#b07aff',370,126],['CINEMA','#ff5a5a',150,160]];
  N.forEach(([n,c,x,y],i)=>{const on=Math.sin(t*3+i*2.1)>-.75;Q(g,'#10121c',x-6,y-18,96,28);g.fillStyle=c;g.globalAlpha=on?.18:.04;g.fillRect(x-14,y-26,112,44);g.globalAlpha=1;apT(g,n,x+42,y+2,on?c:'#3a3e50',14);Q(g,c,x+20,214+(i%3)*10,44,2)});apMe(g,240,262,3.8,'u',0,t)},
 's:fro:0':(g,t)=>{apSkyG(g,'#6ab0e8','#e0f0fc');for(const[o,c,h,v]of[[0,'#9ab0cc',90,3],[60,'#7a90ae',130,6],[20,'#5a6a88',170,10]])for(let i=0;i<5;i++){const x=i*150+o-(t*v)%150-80,y=230;apTri(g,c,[x,y,x+90,y-h,x+190,y]);apTri(g,'#fff',[x+62,y-h*.68,x+90,y-h,x+122,y-h*.66,x+100,y-h*.76,x+84,y-h*.64])}
  Q(g,'#f4f8fc',0,222,480,48);const a=t*.9,ex=250+Math.cos(a)*130,ey=60+Math.sin(a)*26,f=Math.sin(t*3)*5;apTri(g,'#3a2a20',[ex,ey,ex-34,ey-8-f,ex-8,ey+5]);apTri(g,'#3a2a20',[ex,ey,ex+34,ey-8-f,ex+8,ey+5]);apBall(g,ex,ey+2,5,'#fff');apMe(g,110,262,3.8,'u',0,t)},
 's:fro:1':(g,t)=>{apSkyG(g,'#8ac0e8','#e8f4fc',120);for(let i=0;i<16;i++){const x=i*32;apTri(g,'#2a5a46',[x,124,x+16,74+(i%3)*10,x+32,124])}Q(g,'#a8d0e8',0,122,480,148);for(let i=0;i<14;i++)Q(g,'rgba(255,255,255,.7)',(i*83)%440,134+(i*37)%120,30,2);
  const n=Math.min(9,Math.floor(t*1.8));g.strokeStyle='#eefaff';g.lineWidth=2;g.beginPath();let x=300,y=140;g.moveTo(x,y);for(let i=0;i<n;i++){x+=(i%2?-18:22);y+=13;g.lineTo(x,y)}g.stroke();if(t>2.5&&t<3.6)apT(g,'creeeak',330,180,'#2a4a6a',12);for(let i=0;i<40;i++)Q(g,'#fff',(i*61+Math.sin(t+i)*8)%480,(i*41+t*18)%270,2,2);apMe(g,100,250,3.6,'u',0,t)},
 's:fro:2':(g,t)=>{apSkyG(g,'#b8c8e0','#eef4fa');apTri(g,'#8a9ab8',[90,270,400,30,480,90,480,270]);Q(g,'#f4f8fc',0,230,480,40);Q(g,'#6a4a2a',20,150,130,80);apTri(g,'#5a3a20',[8,154,85,104,162,154]);apTri(g,'#fff',[40,132,85,104,130,132]);Q(g,'#2a1a10',60,180,36,50);apT(g,'1911',85,166,'#ffd878',11);
  g.strokeStyle='#333';g.lineWidth=2;g.beginPath();g.moveTo(140,130);g.lineTo(440,40);g.stroke();const u=(Math.sin(t*.5-1.2)+1)/2,x=150+270*u,y=127-81*u,w=Math.sin(t*3)*3;Q(g,'#333',x,y,3,22);Q(g,'#a83a2a',x-20+w,y+22,44,30);Q(g,'#ffe9a0',x-14+w,y+28,12,12);Q(g,'#ffe9a0',x+4+w,y+28,12,12);apMe(g,210,262,3.4,'u',0,t)},
 's:edd:0':(g,t)=>{apSkyG(g,'#bfe6ff','#e8f6ff',160);for(let i=0;i<6;i++){Q(g,['#e8d8b8','#d8b090','#c8d0b8'][i%3],i*86,90,80,80);apTri(g,'#8a4a3a',[i*86-4,92,i*86+40,58,i*86+84,92])}Q(g,'#a89878',0,170,480,100);Q(g,'#8a8478',190,214,100,18);Q(g,'#9a9488',204,198,72,18);Q(g,'#b8b0a0',230,80,20,120);Q(g,'#b8b0a0',204,104,72,16);
  apSmall(g,120,236,'#3a7a3a',Math.max(0,Math.sin(t*7))*5);apSmall(g,350,236,'#a83a2a',Math.max(0,Math.sin(t*7+3))*5);const a=(t|0)%2;apT(g,a?'Marrows!':'Turnips!',a?120:350,190,'#14181f',13);apMe(g,240,266,3,'u',0,t)},
 's:edd:1':(g,t)=>{apSkyG(g,'#bfe6ff','#e8f6ff',130);for(let i=0;i<7;i++){apBall(g,i*78+10,100,32,'#3a7a34')}Q(g,'#6aac56',0,116,480,154);g.fillStyle='#3a8aa0';g.beginPath();g.ellipse(240,186,220,56,0,0,7);g.fill();
  for(let i=0;i<6;i++){const u=Math.min(1,t/4),x0=60+i*70,x=x0+(240-x0)*u*.75+Math.sin(t*2+i)*6,y=160+(i%3)*22,d=x0<240?1:-1;g.fillStyle=i===2?'#a8743a':'#fff';g.beginPath();g.ellipse(x,y,14,8,0,0,7);g.fill();apBall(g,x+d*11,y-9,6,i===2?'#2a6a3a':'#fff');Q(g,'#e0a020',x+d*15-2,y-9,6,3)}
  if((t%1.5)<.8)for(let i=0;i<5;i++){const u=(t%1.5)/.8;Q(g,'#d8a860',240-i*8+u*i*5,250-Math.sin(u*Math.PI)*(70+i*8),4,4)}apMe(g,240,268,3.4,'u',0,t)},
 's:edd:2':(g,t)=>{apSkyG(g,'#8ac8f0','#f0d8b0');Q(g,'#b8b0a0',180,70,120,200);apTri(g,'#5a4a4a',[170,74,240,4,310,74]);for(let j=80;j<270;j+=16)for(let i=0;i<3;i++)Q(g,'#a8a090',184+i*40+(j%32?18:0),j,30,2);apBall(g,240,122,36,'#3a3630');apBall(g,240,122,31,'#f4f0e4');for(let i=0;i<12;i++){const a=i*.5236;Q(g,'#222',240+Math.cos(a)*26-1,122+Math.sin(a)*26-1,3,3)}
  g.strokeStyle='#222';g.lineWidth=3;for(const[a,r]of[[t*.4-1.6,18],[t*2.4-.4,27]]){g.beginPath();g.moveTo(240,122);g.lineTo(240+Math.cos(a)*r,122+Math.sin(a)*r);g.stroke()}if(t>3.4)apT(g,'BONG!',340,80,'#5a3a20',18);for(let i=0;i<6;i++)apGull(g,t>3.4?240+(i-2.5)*(t-3.4)*70:150+i*14,t>3.4?60-(t-3.4)*26-i*5:66+(i%2)*8,t,'#3a3a44');apMe(g,90,264,3.4,'u',0,t)},
 's:kin:0':(g,t)=>{Q(g,'#10141c',0,0,480,270);for(let r=0;r<3;r++){Q(g,'#181e2a',0,16+r*30+14,480,24);g.save();g.beginPath();g.rect(0,30+r*30,480,24);g.clip();const s='KGX ▲ 2.4   MERID ▼ 0.8   ASTRA ▲ 5.1   LNTRN ▼ 3.2   HBR ▲ 0.4   ';apT(g,s+s,240+((t*(50+r*30))%300)*(r%2?1:-1),46+r*30,r%2?'#ff7a7a':'#5cff8a',13,2000);g.restore()}
  for(let i=0;i<3;i++){const x=30+i*150;Q(g,'#0a2a3a',x,130,120,60);g.strokeStyle=['#5cff8a','#ff7a7a','#ffd23f'][i];g.lineWidth=2;g.beginPath();for(let k=0;k<=110;k+=11){const y=166-Math.sin(k*.09+t*3+i)*14-k*(i===1?-.15:.2);k?g.lineTo(x+5+k,y):g.moveTo(x+5,y)}g.stroke()}
  for(let i=0;i<7;i++){const x=34+i*68,j=Math.max(0,Math.sin(t*9+i*1.9))*9;if(i===3){apMe(g,x,268,3.2,'u',0,t);continue}apSmall(g,x,252,['#2a3a5a','#e8eef4','#5a2a2a'][i%3],j);if(j>4){Q(g,'#e8b88a',x-16,216-j,6,16);Q(g,'#fff',x-19,208-j,11,9)}}},
 's:kin:1':(g,t)=>{apSkyG(g,'#a8b8d0','#f0e0c8');for(let i=0;i<9;i++){const h=100+hash(i,8,3704)*80,x=i*58;Q(g,'#4a6a8a',x,220-h,50,h);for(let y=226-h;y<214;y+=10)Q(g,'#8ab0d0',x+3,y,44,5)}Q(g,'#5a6270',0,218,480,52);Q(g,'#8a8f98',190,176,100,54);apT(g,'THE FOUNDER',240,204,'#14181f',10);
  const c='#4a7a6a';Q(g,c,222,96,36,62);apBall(g,240,82,14,c);Q(g,c,226,156,10,22);Q(g,c,246,156,10,22);Q(g,c,256,104,50,10);Q(g,c,304,102,12,12);Q(g,c,212,104,12,40);
  const p=(t*.8)%1;apT(g,'$',340+p*70,108-p*40,'rgba(20,90,40,'+(1-p)+')',14+p*16);apGull(g,240+Math.max(0,t-4)*90,64-Math.max(0,t-4)*30,t,'#e8eef4');apMe(g,90,262,3.4,'u',0,t)},
 's:kin:2':(g,t)=>{apSkyG(g,'#c8d8ec','#eef2f8');for(let i=0;i<8;i++){Q(g,'#5a7a9a',i*62,20+(i%3)*22,54,150);for(let y=30+(i%3)*22;y<160;y+=12)Q(g,'#a8c8e8',i*62+4,y,46,5)}Q(g,'#8a909a',0,164,480,106);Q(g,'#9aa0a8',120,196,240,34);Q(g,'#3a9ac8',128,196,224,22);
  for(let i=0;i<30;i++){const u=(t+i/30)%1,x=160+(i%5)*40;Q(g,'#eaf8ff',x+Math.sin(i)*u*10,196-Math.sin(u*Math.PI)*(40+(i%3)*18),3,3)}for(const[x,k]of[[70,0],[150,1],[330,2],[410,3]]){apSmall(g,x,252,'#2a3042',0);const b=Math.abs(Math.sin(t*10+k*2))*6;Q(g,'#d8a860',x-8,226-b,16,6);Q(g,'#5aa83a',x-8,229-b,16,2)}apMe(g,240,266,3,'u',0,t)},
 's:mar:0':(g,t)=>{apSkyG(g,'#5ac0e8','#f8d8a0',180);apSea(g,168,t,'#14a8b0');apTri(g,'#5a4a42',[100,190,220,62,260,62,390,190]);apTri(g,'#3a2a24',[220,62,240,78,260,62]);const br=1+Math.sin(t*2)*.2;for(let i=0;i<6;i++){const u=(t*.3+i/6)%1;apBall(g,240+u*60+Math.sin(t+i)*6,56-u*56,(6+u*16)*br,'rgba(225,225,225,'+(.75-u*.6)+')')}
  for(let i=0;i<3;i++){const k=(t*.5+i/3)%1;apT(g,'z',286+k*60,70-k*50,'rgba(40,40,60,'+(1-k)+')',10+k*14)}Q(g,'#e4cc94',0,226,480,44);apPalm(g,40,246,120);apPalm(g,440,246,140);apMe(g,240,262,3.4,'u',0,t)},
 's:mar:1':(g,t)=>{apSkyG(g,'#7fd8f0','#d8f4f8',100);Q(g,'#14b8b8',0,96,480,174);Q(g,'rgba(235,215,160,.45)',0,190,480,80);for(let i=0;i<24;i++)Q(g,'rgba(255,255,255,.4)',(i*67+t*10)%470,104+(i*29)%130,16,1);const n=Math.min(9,Math.floor(t*1.8));
  for(let i=0;i<9;i++){const d=i%2?1:-1,x=50+(i*131)%380+Math.sin(t*1.4+i)*24*d,y=122+(i*47)%100,c=['#ffd23f','#ff7a3a','#ff5ad8','#3a5aa8'][i%4];g.fillStyle=c;g.beginPath();g.ellipse(x,y,12,6,0,0,7);g.fill();const e=Math.cos(t*1.4+i)>0?1:-1;apTri(g,c,[x-e*9,y,x-e*20,y-7,x-e*20,y+7]);if(i<n)apT(g,''+(i+1),x,y-11,'#0a3a4a',11)}
  apPalm(g,450,250,190);Q(g,'#e4cc94',0,244,480,26);apMe(g,110,264,3.4,'u',0,t)},
 's:mar:2':(g,t)=>{const q=t>2.6&&t<4.4?Math.sin(t*70)*5:0;g.save();g.translate(q,q*.5);apSkyG(g,'#c88a6a','#f0d0a0');apTri(g,'#4a3a34',[60,240,220,50,260,50,430,240]);const n=t>2.6?14:4;for(let i=0;i<n;i++){const u=(t*.6+i/n)%1;apBall(g,240+Math.sin(i*2.3)*u*60,46-u*50,5+u*16,'rgba(90,80,80,'+(.8-u*.6)+')')}if(t>2.8)for(let i=0;i<16;i++){const u=(t*1.4+i/16)%1;Q(g,'#ff7a20',240+Math.sin(i*3)*u*90,50-Math.sin(u*Math.PI)*46+u*u*40,4,4)}
  Q(g,'#5a7a3a',-10,226,500,50);apPalm(g,30,240,110);Q(g,'#6a4a2a',354,168,8,70);Q(g,'#a8824a',312,138,92,40);apT(g,'TURN BACK',358,154,'#2a1408',12);apT(g,'IF IT RUMBLES',358,169,'#2a1408',9);apMe(g,160,262,3.4,t>3.4?'d':'u',0,t);g.restore();if(q)apT(g,'RUMMMBLE',240,110,'#fff',20)}});
const apScene=(g,fx)=>{g.save();g.beginPath();g.rect(0,0,480,270);g.clip();AP_SCENES[fx.act](g,fx.t);g.restore();Q(g,'rgba(10,14,24,.8)',0,0,480,22);apT(g,fx.title.toUpperCase(),240,15,'#fff',12);apT(g,'SPACE or click to skip',392,262,'rgba(255,255,255,.8)',8)};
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
 asight:o=>({n:Air.spot(o.d,o.i)[0],a:[E_('Take in the view',()=>Air.sight(o.d,o.i))]}),
 aact:o=>({n:Air.doing(o.d,o.i)[0],a:[E_(Air.doing(o.d,o.i)[0]+' (1 hour)',()=>Air.activity(o.d,o.i))]}),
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
