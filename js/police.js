'use strict';
/* ===== POLICE & LAW ENFORCEMENT (part 1): stations, offices and outposts, interiors, ranked officers, desk services,
   police careers, map markers and achievements. Street operations are in police-ops.js. Saved in PLS.S (root 'Police').
   It builds on the existing heat (wanted), Jail charges, Legal fines / records and station buildings. */
const PLS={S:null};
const PRANK=['Police Recruit','Police Constable','Senior Constable','Sergeant','Inspector','Chief Inspector','Superintendent','Police Commissioner'];
const PSTN={
 hq:{kind:'Police headquarters',col:'#2a4aa8',size:[26,13]},
 district:{kind:'District police station',col:'#2a5ab8',size:[23,13]},
 local:{kind:'Local police office',col:'#3a7ac0',size:[17,12],roof:'#2a4a6a',wall:'#d8e0ea',floor:'tile'},
 outpost:{kind:'Police outpost',col:'#3a8a9a',size:[13,11],roof:'#3a5a5a',wall:'#d4dcd4',floor:'conc'},
 invest:{kind:'Special investigations office',col:'#6a4a9a',size:[18,12],roof:'#3a2a4a',wall:'#dcd6e4',floor:'carpet'}};
/* premises fitted into houses that are not homes (the original stations stay exactly where they were) */
const PNEW=[['local','Mossgate Local Police Office'],['local','Market Ward Police Office'],['outpost','Northgate Police Outpost'],['outpost','Riverside Police Outpost'],['invest','Special Investigations Office']];
const PNAMES=['Aaron Beckett','Bianca Ferreira','Callum Doyle','Dana Okoro','Elliot Marsh','Farah Siddiqui','Gareth Lowe','Hana Sato','Imran Qureshi','Jodie Palmer','Kwame Boateng','Lucia Moreno','Martin Vale','Nadia Petrov','Oscar Lindgren','Paula Drummond','Quentin Ashby','Rosa Delgado','Samir Haddad','Tess Whitlock','Umar Sheikh','Vera Kozak','Wes Carver','Yara Nasser'];
const PPERS=['friendly','strict','weary','keen'];
/* what officers say, by rank group: 0 recruit/constables, 1 sergeants, 2 inspectors, 3 superintendent and commissioner */
const PSAY=[
 {friendly:['Morning! Well, whenever it is.','Stay safe out there.','First week, they gave me the loud radio.'],strict:['Keep it legal and we will get on fine.','Move along, please.','No loitering by the desk.'],weary:['Twelve hour shift. Ten to go.','My boots have opinions.','Paperwork never ends.'],keen:['I am revising for my sergeant exam!','Anything to report? Anything at all?','I ran to work today.']},
 {friendly:['My lot are good officers. Mostly.','Tea is in the back if you are one of ours.','How can we help?'],strict:['I run a tight watch.','Reports on my desk by six.','Do not make work for my officers.'],weary:['Three people off sick. Lovely.','I have signed my name four hundred times today.','Ask me after the handover.'],keen:['Patrols are up this week.','We cleared three jobs before lunch.','Good shift so far.']},
 {friendly:['Most cases are solved by people who talk to us.','Details matter. Small ones especially.','Good of you to come in.'],strict:['I deal in evidence, not rumour.','Choose your next sentence carefully.','Every case has a file. So do some visitors.'],weary:['Another open case. Put it on the pile.','Nobody sees anything. Allegedly.','Coffee first, theories later.'],keen:['Something in that last statement does not add up.','Look at the board. There is a pattern.','I like a puzzle.']},
 {friendly:['The city is only as safe as its neighbours make it.','My door is open. Occasionally.','Community first.'],strict:['This station runs on standards.','The city is watching us. We watch it back.','I expect results.'],weary:['Budget meetings. Endless budget meetings.','Everyone wants more patrols. Nobody wants to pay.','The mayor rang again.'],keen:['We are trialling new patrol routes.','Crime figures are moving the right way.','I still walk a beat once a month.']}];
const PCHAT=[['Any coffee left?','Define left.'],['Quiet night?','Do not use that word.'],['Did you file the Ashford report?','I filed something.'],['That witness rang again.','With a new story?'],['Car four needs fuel.','Car four always needs fuel.'],['Handover in an hour.','I am counting the minutes.'],['The new recruit is keen.','Give it a month.'],['Traffic is awful on the main road.','Send them a cone.']];
const PCHATD=[['The timeline does not fit.','Then one of them is lying.'],['Camera only caught the back of a head.','Better than last time.'],['Where are we on the board?','More string than answers.'],['Second witness matches the first.','Then we knock on some doors.']];
/* ---------- the module (part 1) ---------- */
const Police={actors:[],bld:[],say:null,
 fresh(){return{std:0,att:{},enc:0,met:0,seen:{},lv:{},reasons:[],log:[],inv:[],calls:[],held:[],due:{},cleanT:null,hadFine:0,cleared:0,warnDay:-9,certDay:-9,repT:-99,stmt:{},boost:null,nextEv:0,nextBust:0,seq:0}},
 S(){return PLS.S||(PLS.S=this.fresh())},
 now(){return Ev.day*24+Env.t},
 site(x,y){return World.region[Math.min(H-1,Math.max(0,y/TS|0))*W+Math.min(W-1,Math.max(0,x/TS|0))]},
 area(x,y){return World.sites[this.site(x,y)].n},
 tell(msg){const S=this.S();S.log.unshift({d:Ev.day,h:Env.t,t:msg});if(S.log.length>25)S.log.pop();let shown=false;try{if(Ph.carried()&&Ph.S().notify){Ph.note(msg,'police');shown=true}}catch(e){}if(!shown)toast('🚓 '+msg)},
 /* standing: how officers regard you. Separate from the wanted level and from street reputation. */
 std(n,why){const S=this.S(),o=S.std;S.std=Math.max(-100,Math.min(100,S.std+n));if(Math.abs(n)>=3&&S.std!==o){try{Fac.add('police',n>0?1:-1,why||'Police standing',true)}catch(e){}}},
 attitude(){let v=this.S().std;try{const l=SR.level(SR.at(Pl.x,Pl.y));if(SR.isBad(l))v-=20}catch(e){}return v},
 attitudeTxt(){const v=this.attitude();return v>=40?'Officers know you as a helpful local.':v>=10?'Officers are friendly towards you.':v>-10?'Officers treat you like anyone else.':v>-40?'Officers are wary of you.':'Officers keep a close eye on you.'},
 /* ---------- stations ---------- */
 def(b){return b&&b.pol?PSTN[b.pol]:null},
 bi(b){return World.blds.indexOf(b)},
 near(f){return this.bld.filter(f||(()=>true)).sort((a,c)=>Math.hypot(a.dx-Pl.x,a.dy-Pl.y)-Math.hypot(c.dx-Pl.x,c.dy-Pl.y))},
 dist(b){return Math.round(Math.hypot(b.dx-Pl.x,b.dy-Pl.y)/TS)},
 mark(b){Jobs.wp=b;toast('📍 Waypoint set: '+bName(b))},
 /* anyone holding a police job, at any station */
 staff(){return[Jobs.main,Jobs.side].some(j=>j&&['police','polrecruit','traffic','detective','polsgt','polinsp','polmgr'].includes(j.id))},
 visit(b){const S=this.S(),i=this.bi(b);S.seen[i]=1},
 meet(){const S=this.S();S.met=1;S.enc++},
 /* ---------- front desk: added to the existing police desk menu ---------- */
 deskExtra(o,back){return[['Report an incident',()=>this.reportNode(back)],['Ask about investigations',()=>this.casesNode(back,false)],['Public services',()=>this.servicesNode(back)]]},
 reportNode(back){const kinds=[['theft','Something was stolen'],['disturb','A disturbance'],['suspect','Someone suspicious'],['crash','A traffic collision']];
  return N('"What would you like to report?"',...kinds.map(([k,n])=>[n,()=>{const r=this.report(k,null,'desk');return N('"'+r+'"',['OK',()=>null])}]),['Back',back])},
 /* a report from the desk or the phone: it becomes a dispatch call, and sometimes a case */
 report(k,at,how){const S=this.S(),now=this.now();if(now-S.repT<2)return'We have your earlier report. Officers are still on it.';
  if(PD.heat>0)return'Sit tight. I think we need to talk about you first.';
  S.repT=now;let p=at;if(!p){const crim=NPC.act.find(d=>d.type==='crim'&&d.mode!=='down');p=crim?[crim.x,crim.y]:(Jobs.spotNear(Pl.x,Pl.y,120,320,t=>t===T.WALK||t===T.CONC)||[Pl.x,Pl.y+120])}
  const what={theft:'Reported theft',disturb:'Reported disturbance',suspect:'Suspicious person',crash:'Traffic collision'}[k];
  Ops.call(what,p[0],p[1],'you');if(k!=='crash')this.openCase(what+' in '+this.area(p[0],p[1]),p[0],p[1],k,0);this.std(3,'Reported an incident');
  return'Thank you. I have logged it and sent a unit to '+this.area(p[0],p[1])+'.'},
 servicesNode(back){const b=()=>this.servicesNode(back),S=this.S();
  return N('"Public services. What do you need?"',
   ['Clearance certificate ($'+Math.round(20*Eco.ci())+')',()=>{const fee=Math.round(20*Eco.ci()),owe=Legal.owed(),bad=PD.heat>0||Legal.warrant()||owe>0;
     if(bad)return N('"I cannot issue one: '+(owe?'you owe '+mny(owe)+' in fines':'there is an open police matter')+'."',['Back',b]);
     if(S.certDay===Ev.day)return N('"You already had one today."',['Back',b]);if(PD.money<fee)return N('"It is $'+fee+'."',['Back',b]);Eco.spend(fee,'Police: clearance certificate');S.certDay=Ev.day;this.std(2,'Public services');
     return N('POLICE CLEARANCE CERTIFICATE\n'+PD.name+'\nRecord: '+Record.label()+'\nOutstanding fines: none\nIssued day '+(Ev.day+1),['Thanks',()=>null])}],
   ['My standing with the police',()=>N('"'+this.attitudeTxt()+'"\nStanding: '+Math.round(S.std)+' (from -100 to 100)',['Back',b])],
   ['Nearest police premises',()=>N(this.near().slice(0,4).map(x=>bName(x)+' · '+this.def(x).kind+' · '+this.dist(x)+' tiles').join('\n'),['Back',b])],
   ['Back',back])},
 /* what the public may know about a case: never who is suspected */
 caseTxt(c,detail){return'#'+c.id+' · '+c.title+'\nOpened day '+(Math.floor(c.t0/24)+1)+' · '+(c.status==='open'?'Open':'Closed')+(c.det?' · '+c.det:'')+(detail&&c.clues.length?'\n'+c.clues.map(x=>'• '+x).join('\n'):'')},
 casesNode(back,detail){const L=this.S().inv,again=()=>this.casesNode(back,detail);
  return N(L.length?'Investigations on the board:':'"Nothing open that I can talk about."',...L.slice(0,6).map(c=>[(c.status==='open'?'':'(closed) ')+c.title,()=>{const S=this.S(),ch=[];
    if(c.status==='open'&&!c.you&&!S.stmt[c.id])ch.push(['Give a witness statement',()=>{S.stmt[c.id]=1;c.clues.push('A member of the public gave a statement.');c.dur=Math.max(2,c.dur-6);this.std(4,'Witness statement');return N('"Thank you. That helps more than you think."',['OK',()=>null])}]);
    ch.push(['Back',again]);return N(this.caseTxt(c,detail)+(c.you?'\n\n"We cannot discuss that one."':''),...ch)}]),['Back',back])},
 openCase(title,x,y,kind,you){const S=this.S();if(S.inv.some(c=>c.status==='open'&&c.title===title))return null;
  const det=pickA(['Det. Okafor','Det. Lindqvist','Det. Reyes','Det. Hale','Insp. Farrow']);
  const c={id:++S.seq,title,x:Math.round(x),y:Math.round(y),kind,you:you?1:0,det,t0:this.now(),dur:14+Math.random()*30,status:'open',clues:[],stage:0};
  S.inv.unshift(c);if(S.inv.length>10)S.inv.pop();return c},
 /* ---------- ranked officers inside ---------- */
 /* walkable bands for each kind of premises: [x0, x1, y] */
 zones(b){const t=b.pol,H_=Int.H,z={};
  if(b.leg==='police'){z.low=[22,200,122];z.det=[182,268,78];z.exit=[[70,122],[70,H_-22],[Int.W/2,H_-6]];
   if(t==='hq'){z.brief=[300,368,192];z.admin=[294,336,94]}else z.admin=[294,352,94]}
  else if(t==='local'){z.low=[20,Int.W-24,124];z.det=[132,252,90];z.exit=[[Int.W/2,124],[Int.W/2,H_-6]]}
  else if(t==='outpost'){z.low=[20,Int.W-24,104];z.det=[24,Int.W-30,78];z.exit=[[Int.W/2,104],[Int.W/2,H_-6]]}
  else{z.low=[20,Int.W-24,126];z.det=[20,Int.W-30,84];z.exit=[[Int.W/2,126],[Int.W/2,H_-6]]}
  return z},
 roster(b){const t=b.pol,night=Env.t<7||Env.t>=21;
  /* [rank, duty, zone, fixed x, fixed y] */
  if(t==='hq')return[[7,'commissioner','own',378,76],[6,'supervisor','admin'],[5,'detective','det'],[3,'supervisor','low'],[3,'dispatch','own',318,76],[2,'traffic','brief'],[1,'patrol','low'],...(night?[]:[[1,'patrol','brief'],[0,'patrol','brief'],[4,'detective','det']])];
  if(t==='district')return[[4,'supervisor','admin'],[3,'dispatch','low'],[2,'detective','det'],[1,'patrol','low'],...(night?[]:[[1,'traffic','low'],[0,'patrol','low']])];
  if(t==='local')return[[3,'supervisor','low'],[1,'station','own',52,138],...(night?[]:[[2,'patrol','low'],[1,'patrol','det']])];
  if(t==='outpost')return[[2,'station','own',44,128],...(night?[]:[[0,'patrol','low']])];
  return[[5,'supervisor','det'],[4,'detective','det'],[3,'detective','low'],[1,'station','own',56,138],...(night?[]:[[2,'detective','det']])]},
 look(i,rank,duty){const sc=duty==='detective'?['#5a4a3a','#3a3f4a','#4a3a44'][i%3]:duty==='traffic'?'#c8d828':rank>=6?'#1a2038':'#26407a';return Food.look(i,{sc,pc:'#1a2540'})},
 addActor(o){const a=Object.assign({path:[],t:1+Math.random()*4,say:null,hush:0,brk:0},o);a.d.id=a.i;a.home={x:a.x,y:a.y};this.actors.push(a);return a},
 populate(b){this.actors=[];if(!b.pol)return;this.visit(b);const Z=this.zones(b),h=Math.floor(hash(b.x,b.y,1600)*900);
  this.roster(b).forEach(([rank,duty,zone,fx,fy],i)=>{const z=Z[zone],x=z?z[0]+(z[1]-z[0])*((i*.37+.1)%1):fx,y=z?z[2]:fy,n=h+i*11;
   this.addActor({role:'officer',rank,duty,zone,x,y,i:n,d:this.look(n,rank,duty),name:PNAMES[(h+i*5)%PNAMES.length],pers:PPERS[(h+i*3)%4]})});
  /* people in the holding cells and anyone waiting to be seen */
  const held=this.S().held.filter(x=>x.bi===this.bi(b)&&x.until>this.now());
  if(b.leg==='police'||b.pol==='local')held.slice(0,2).forEach((p,i)=>{const x=b.leg==='police'?30+i*48:30,y=b.leg==='police'?78:64+i*14;this.addActor({role:'held',p,x,y,i:700+i,d:Food.look(p.look,{sc:'#8a6a5a'}),name:p.name})});
  const W_=Int.o.filter(o=>o.k==='chair'&&o.y>Int.H-60);if(W_.length&&Env.t>=8&&Env.t<21&&hash(b.x,b.y,1601+Ev.day)<.7){const c=W_[(h+Ev.day)%W_.length];this.addActor({role:'visitor',x:c.x+4,y:c.y+8,i:800,seat:1,d:Food.look(h+77),name:'Visitor'})}},
 line(a){if(a.role==='held')return pickA(['I want a phone call.','It was a misunderstanding.','How long do they keep you?']);if(a.role==='visitor')return pickA(['I am here about my bike.','I have been waiting a while.','Just dropping off a form.']);
  const g=a.rank>=6?3:a.rank>=4?2:a.rank===3?1:0;return pickA(PSAY[g][a.pers])},
 talk(a){const b=Int.b,back=()=>this.talk(a),S=this.S(),att=this.attitude();this.visit(b);this.meet0();
  const title=PRANK[a.rank]+' '+a.name;
  let hello=att<=-30?pickA(['I know your face. Keep it short.','You again. What is it?']):att>=30?pickA(['Good to see you. You have been a real help.','Our favourite neighbour.']):this.line(a);
  if(PD.heat>0)return panel(title,'"You have some nerve walking up to me right now."',[['Hand yourself in',()=>{setTimeout(()=>{const n=arrestNode(this.actorNpc(a));if(n)Dlg.open(this.actorNpc(a),n)},0)}],['Back away',()=>{}]]);
  const ch=[];
  if(a.duty==='detective'||a.rank>=4)ch.push(['Ask about open cases',()=>this.casesNode(back,true)]);
  if(a.duty==='traffic')ch.push(['Road safety and fines',()=>N('"Speeding, red lights, leaving a car in the road: each one is a ticket. Pay within three days or it grows."',['Back',back])]);
  if(a.duty==='dispatch')ch.push(['What is coming in?',()=>N(S.calls.length?S.calls.slice(0,5).map(c=>c.what+' · '+c.area+' · '+c.st).join('\n'):'"Radio is quiet."',['Back',back])]);
  if(a.rank===7)ch.push(['How is the city doing?',()=>N('"Open investigations: '+S.inv.filter(c=>c.status==='open').length+'. Calls on the log: '+S.calls.length+'. '+(S.boost?'We have extra patrols in '+World.sites[S.boost.site].n+'.':'No district is causing me sleepless nights.')+'"',['Back',back])]);
  if(a.rank===3)ch.push(['Who is on duty?',()=>N(this.actors.filter(x=>x.role==='officer').map(x=>PRANK[x.rank]+' '+x.name).join('\n'),['Back',back])]);
  ch.push(['About working here',()=>Career.bossNode(b)],['Goodbye',()=>null]);
  Med.show(title,N('"'+hello+'"',...ch))},
 actorNpc(a){return{id:a.i,name:a.name,type:'police',cash:0,lik:0,mode:'norm',x:Pl.x,y:Pl.y,cool:0,mem:{met:0},fr:[],fam:[],col:[],seen:{}}},
 tickInside(dt){const b=Pl.in;if(!b||!b.pol){this.actors=[];return}const Z=this.zones(b);if(this.staff())for(const o of Int.o)if(o.k==='sdoor')o.open=true;
  for(const a of this.actors){if(a.say&&(a.say[1]-=dt)<=0)a.say=null;const d=a.d;a.hush-=dt;
   if(a.path.length){const p=a.path[0],dx=p.x-a.x,dy=p.y-a.y,L=Math.hypot(dx,dy),st=28*dt;if(L<=st){a.x=p.x;a.y=p.y;a.path.shift()}else{a.x+=dx/L*st;a.y+=dy/L*st;d.face=NPC.fdir(dx,dy)}d.vx=a.path.length?28:0;d.anim+=dt;continue}
   d.vx=0;if(!a.wasFace)d.face='d';
   if(a.gone){if((a.gone-=dt)<=0){/* back on shift, through the front door */a.gone=0;const e=Z.exit;a.x=e[e.length-1][0];a.y=e[e.length-1][1];const z=Z[a.zone];a.path=e.slice(0,-1).reverse().map(p=>({x:p[0],y:p[1]})).concat({x:z[0]+Math.random()*(z[1]-z[0]),y:z[2]});a.say=[pickA(['Back on shift.','Anything happen?','Traffic was a nightmare.']),2.2]}continue}
   if(a.out){a.out=0;a.gone=15+Math.random()*30;continue}
   if(!a.say&&a.hush<=0&&Math.hypot(Pl.x-a.x,Pl.y-a.y)<28&&Math.random()<dt*.5){a.say=[this.line(a),2.8];a.hush=20}
   if(a.role!=='officer'||a.zone==='own'||(a.t-=dt)>0)continue;a.t=5+Math.random()*8;const z=Z[a.zone];if(!z)continue;const r=Math.random();
   if(r<.08&&(a.zone==='low'||a.zone==='brief')&&a.duty!=='supervisor'){a.out=1;a.say=['Heading out on patrol.',2.2];const e=Z.exit.map(p=>({x:p[0],y:p[1]}));a.path=a.zone==='brief'?[{x:a.x,y:a.y},...e]:e;if(a.zone==='brief'){a.out=0;a.path=[{x:z[0],y:z[2]}];a.say=['Briefing in five.',2.2]}}
   else if(r<.2){a.say=['☕ Five minutes.',3];a.t=9}
   else{const mate=this.actors.find(x=>x!==a&&x.role==='officer'&&x.zone===a.zone&&!x.path.length&&!x.gone);
    if(mate&&r<.45){a.path=[{x:Math.max(z[0],Math.min(z[1],mate.x+13)),y:z[2]}];const c=pickA(a.duty==='detective'?PCHATD:PCHAT);a.say=[c[0],2.8];setTimeout(()=>{if(Pl.in===b)mate.say=[c[1],2.8]},2900)}
    else a.path=[{x:z[0]+Math.random()*(z[1]-z[0]),y:z[2]}]}}
 },
 /* ---------- city setup ---------- */
 /* some cities generate without a courthouse: one is then fitted into a large house that nothing else is using */
 court(){const all=World.blds;if(all.some(b=>b.leg==='court'))return null;let reserved=[];try{reserved=SQ.reserved().concat(SQD.map(q=>(SQ.home(q)||{}).bi))}catch(e){}
  const mine=b=>(typeof PRS!=='undefined'&&PRS.S&&PRS.S.own[all.indexOf(b)])||(Housing.S&&Housing.S.home&&Housing.S.home.b===b);
  const L=all.filter(b=>['House','Apartments','Cabin','Office'].includes(b.n)&&b.w>=5&&b.dc!=null&&b.dx!=null&&!b.biz&&!b.ab&&!b.list&&!b.hq&&!b.fac&&!b.sec&&!b.leg&&!b.pol&&!b.own&&!b.kp&&!b.agency&&!b.work&&!b.med&&!(b.jobs&&b.jobs.length)&&!reserved.includes(all.indexOf(b))&&!mine(b)).sort((a,c)=>c.w*c.h-a.w*a.h||hash(a.x,a.y,1603)-hash(c.x,c.y,1603));
  const road=b=>{for(let dy=-6;dy<=6;dy++)for(let dx=-6;dx<=6;dx++)if(Traf.road(b.x+b.dc+dx,b.y+b.h+dy))return true;return false},b=L.find(road)||L[0];if(!b)return null;
  Object.assign(b,{leg:'court',courtAdd:1,hn:World.sites[b.site].n+' Courthouse',s:1,sgn:'COURT',lock:0,hrs:[8,18],closed:0,jobs:null,res:[],awn:1,roof:'#5a4a3a',wall:'#e4dccc'});return b},
 gen(){this.bld=[];const all=World.blds,ok=b=>b.dc!=null&&b.dx!=null;this.court();
  const old=all.filter(b=>b.leg==='police'&&ok(b)).sort((a,c)=>c.w*c.h-a.w*a.h||Math.hypot(a.dx-World.spawn.x,a.dy-World.spawn.y)-Math.hypot(c.dx-World.spawn.x,c.dy-World.spawn.y));
  old.forEach((b,i)=>{b.pol=i?'district':'hq';if(!i)b.hn='Mossgate Police Headquarters';else b.hn=World.sites[b.site].n+' District Police Station';this.bld.push(b)});
  let reserved=[];try{reserved=SQ.reserved().concat(SQD.map(q=>(SQ.home(q)||{}).bi))}catch(e){}
  const free=all.filter(b=>['House','Apartments','Cabin'].includes(b.n)&&b.w>=5&&ok(b)&&!b.biz&&!b.ab&&!b.list&&!b.hq&&!b.fac&&!b.sec&&!b.leg&&!b.own&&!b.kp&&!b.agency&&!b.work&&!b.med&&!(b.jobs&&b.jobs.length)&&!reserved.includes(all.indexOf(b)));
  const C=free.sort((a,b)=>hash(a.x,a.y,1602)-hash(b.x,b.y,1602));
  const onRoad=b=>{const tx=b.x+b.dc,ty=b.y+b.h;for(let dy=-6;dy<=6;dy++)for(let dx=-6;dx<=6;dx++)if(Traf.road(tx+dx,ty+dy))return true;return false},byRoad=C.filter(onRoad);
  const want=PNEW.slice();for(let i=old.length;i<3;i++)want.unshift(['district',null]);
  for(const[t,n]of want){const pool=byRoad.filter(c=>!c.pol),L=pool.length?pool:C.filter(c=>!c.pol),far=g=>L.find(c=>!this.bld.concat(Med.fac).some(u=>Math.hypot(u.x-c.x,u.y-c.y)<g));
   const b=far(30)||far(16)||far(8)||L[0];if(!b)continue;const F=PSTN[t];
   b.pol=t;b.hn=n||World.sites[b.site].n+' District Police Station';b.lock=0;b.hrs=[0,24];b.awn=1;b.roof=F.roof||'#2a3a5a';b.wall=F.wall||'#d8dee8';b.res=[];
   b.jobs=t==='invest'?['detective','polinsp']:t==='outpost'?['polrecruit','police']:t==='district'?['polrecruit','police','traffic','polsgt']:['polrecruit','police','traffic'];this.bld.push(b)}
  /* the higher posts live at headquarters */
  for(const b of old)b.jobs=b.pol==='hq'?['police','polrecruit','traffic','detective','polsgt','polinsp','polmgr']:['police','polrecruit','traffic','detective','polsgt'];
  this.lots();this.props()},
 /* a car park with police vehicles beside each premises that has open ground for one */
 lots(){const taken=Med.fac.map(b=>b.lot).filter(Boolean);for(const b of this.bld){const cols=b.pol==='hq'||b.pol==='district'?6:4;const l=Med.lotSpot(b,taken,cols)||Med.lotSpot(b,taken,4);b.plot=l||null;if(l)taken.push(l)}},
 props(){for(const o of Dyn.list.filter(o=>o.k==='plot'||o.k==='pparked'||o.k==='pguard'))Dyn.remove(o);
  for(const b of this.bld){const l=b.plot;if(l){for(let x=0;x<l.w;x+=32){const o=Dyn.add({k:'plot',x:l.x+x+16,y:l.y+l.h/2,l,i:x/32});o.key=l.y-1}
     const kinds={hq:['Police SUV','Police Van','Response Truck'],district:['Police Cruiser','Traffic Patrol Car'],local:['Police Cruiser'],outpost:['Police SUV'],invest:['Detective Sedan']}[b.pol];
     const bays=[[24,22],[l.w-24,22],[24,46],[l.w-24,46]];kinds.forEach((n,i)=>{if(l.w<96&&i%2)return;const p=bays[i];const x=l.x+p[0],y=l.y+p[1];Dyn.add({k:'pparked',x,y,n},{x:x-14,y:y-8,w:28,h:9})})}
   if(b.pol==='hq'||b.pol==='district'){const x=b.dx-16,y=b.dy+4;Dyn.add({k:'pguard',x,y,b,i:this.bi(b)%900,d:Food.look(this.bi(b)%900,{sc:'#26407a',pc:'#1a2540'}),name:PNAMES[this.bi(b)%PNAMES.length]})}}},
 afterLoad1(){this.actors=[];
  /* a house that became police premises but that this save already lives in or owns goes back to being a house */
  for(const b of this.bld.slice()){if(b.leg==='police')continue;const i=this.bi(b);if((typeof PRS!=='undefined'&&PRS.S&&PRS.S.own[i])||(Housing.S.home&&Housing.S.home.b===b)){delete b.pol;delete b.hn;b.jobs=null;this.bld.splice(this.bld.indexOf(b),1)}}
  const c=World.blds.find(b=>b.courtAdd&&b.leg==='court');if(c&&((typeof PRS!=='undefined'&&PRS.S&&PRS.S.own[this.bi(c)])||(Housing.S.home&&Housing.S.home.b===c))){for(const k of['leg','courtAdd','hn','s','sgn'])delete c[k];this.court()}
  this.props();if(Pl.in)this.populate(Pl.in)}};
/* ---------- the existing desk, now with public services ---------- */
{const od=Legal.nDesk;Legal.nDesk=function(o){const n=od.apply(this,arguments);const back=()=>this.nDesk(o);Police.meet0();if(PD.heat<=0){const i=n.c.findIndex(c=>c[0]==='Report a crime');if(i>=0)n.c.splice(i,1);n.c.splice(n.c.length-1,0,...Police.deskExtra(o,back))}return n}}
{const a=Legal.atDesk;Legal.atDesk=function(){return a.apply(this,arguments)||!!(Pl.in&&Pl.in.pol)}}
/* ---------- police careers on the existing career system ---------- */
{
 AJ('polrecruit','pub','🎓','Police Recruit','Police station or office',10,8,[6,22],['Recruit','Recruit','Senior Recruit','Probationer','Probationary Constable'],'Learn the job: drills, filing and shadowing patrols.',[W_('File the daybook','cab'),Qd('c','Sit a training exercise','desk',[['Before you detain someone you need','A lawful reason','A hunch','A quiet street'],['Your radio call should be','Short and clear','As long as possible','In rhyme']]),V_('Shadow a patrol','street',[['Your partner is talking to a shopkeeper. You','Watch and take notes','Wander off','Interrupt']])],{req:{cert:'police',clean:1}});
 AJ('traffic','pub','🚦','Traffic Officer','Police station',16,12,[5,23],['Traffic Officer','Senior Traffic Officer','Traffic Sergeant','Traffic Inspector','Head of Traffic'],'Keep the roads moving and write tickets where they are earned.',[V_('Monitor a junction','street',[['A driver runs a red light. You','Signal them over and explain the ticket','Chase on foot through traffic','Shrug'],['The lights have failed. You','Direct traffic from a safe spot','Go for lunch','Stand in the fast lane']]),Qd('c','Log a collision report','desk',[['Two drivers disagree.','Record both accounts','Pick the nicer car','Flip a coin']]),W_('Check the speed equipment','cab')],{req:{cert:'police',rep:10,clean:1,any:{police:2,polrecruit:3}}});
 AJ('detective','pub','🕵️','Detective','Police station or investigations office',22,15,[7,23],['Detective Constable','Detective','Detective Sergeant','Detective Inspector','Head of Investigations'],'Follow evidence, speak to witnesses and build cases.',[V_('Question a witness','street',[['The witness is nervous. You','Ask open questions and give them time','Tell them what they saw','Raise your voice']]),F_('Log evidence','cab','desk','Evidence bag'),Qd('c','Review a case file','desk',[['Two statements clash. You','Check them against other evidence','Delete one','Pick the shorter one']])],{req:{cert:'police',rep:20,clean:1,any:{police:3}}});
 AJ('polsgt','pub','🎖️','Police Sergeant','Police station',24,15,[0,24],['Acting Sergeant','Sergeant','Senior Sergeant','Station Sergeant','Custody Commander'],'Run a watch: brief officers, check custody and sign off reports.',[W_('Brief the watch','table'),Qd('q','Assign a call','desk',[['Two calls at once: a lost dog and a break-in. You','Send the nearest unit to the break-in','Send everyone to the dog','Let them sort it out']]),F_('Check custody records','cab','desk','Custody log')],{req:{cert:'police',rep:25,clean:1,any:{police:3,traffic:3,detective:3}}});
 AJ('polinsp','pub','⭐','Police Inspector','Headquarters',30,18,[7,21],['Acting Inspector','Inspector','Chief Inspector','Superintendent','Chief Superintendent'],'Oversee stations, investigations and difficult decisions.',[T_('Review station performance','desk',3),Qd('q','Decide a resource request','desk',[['A district reports more break-ins. You','Add patrols and review the figures','Ignore it','Send one officer on a bicycle once']]),W_('Chair a case conference','table',3)],{req:{cert:'police',rep:35,clean:1,any:{polsgt:2,detective:4}}});
 AJ('polmgr','pub','🏛️','Senior Police Manager','Headquarters',40,22,[8,19],['Deputy Commander','Commander','Assistant Commissioner','Deputy Commissioner','Commissioner'],'Budgets, policy and the reputation of the whole force.',[T_('Set the force budget','desk',3),Qd('q','Answer the press','desk',[['A patrol made a mistake. You','State the facts and what will change','Deny everything','Blame the public']]),W_('Meet district leaders','table',3)],{req:{cert:'police',rep:50,clean:1,any:{polinsp:3}}});
 for(const id of['polrecruit','traffic','detective','polsgt','polinsp','polmgr'])JT[id]=JT.officeasst}
/* ---------- interiors ---------- */
const pSign=(P,x,y,w,t,c)=>P('msign',x,y,w,8,{ns:1,t,c:c||'#2a4a8a'});
{const op=LAY.police;LAY.police=function(L){op.apply(this,arguments);const{P,wall,W:W_,H,b}=L,t=b.pol;if(!t)return;
 pSign(P,88,H-18,64,'POLICE DESK');pSign(P,184,21,88,'DETECTIVES');pSign(P,116,21,52,'EVIDENCE','#a02a2a');pSign(P,14,21,86,'HOLDING','#a02a2a');pSign(P,222,118,52,'INTERVIEW');P('pboard',58,112,56,10,{ns:1});pSign(P,66,101,40,'CASES');
 if(t==='hq'||t==='district'){wall(280,108,28,4);wall(332,108,W_-340,4);wall(284,36,4,72);P('sdoor',308,106,24,6,{});
  if(t==='hq'){wall(344,36,4,44);P('desk',294,46,28,12,{pc:1});P('pradio',326,40,14,18);pSign(P,290,21,52,'DISPATCH');P('desk',364,46,32,14,{pc:1});P('cab',W_-24,36,14,20);P('plant',350,86,8,14);pSign(P,350,21,58,'COMMISSIONER','#6a2a2a');
    P('pboard',346,112,52,10,{ns:1});P('table',326,132,44,14,{});for(let r=0;r<2;r++)for(let c=0;c<5;c++)P('chair',300+c*20,156+r*16,8,8);pSign(P,344,101,34,'BRIEF')}
  else{P('desk',294,46,28,12,{pc:1});P('desk',330,46,24,12,{pc:1});P('cab',292,70,14,20);pSign(P,292,21,66,'ADMIN');P('pboard',340,112,22,10,{ns:1});P('table',306,136,40,14,{});for(let c=0;c<3;c++)P('chair',304+c*18,160,8,8)}}}}
function lPol(L){const{P,wall,W:W_,H,b}=L,t=b.pol,mid=Math.round(W_/2);
 if(t==='local'){wall(8,100,mid-20,4);wall(mid+4,100,W_-mid-12,4);P('sdoor',mid-12,99,16,6,{});wall(52,36,4,66);P('bars',8,92,44,4,{});P('cbed',14,40,16,26,{});pSign(P,10,21,44,'CELL','#a02a2a');
  wall(112,36,4,38);P('evbox',62,40,16,14,{});P('evbox',84,40,16,14,{});P('cab',62,66,14,20);pSign(P,60,21,48,'EVIDENCE','#a02a2a');
  P('desk',140,46,28,12,{pc:1});P('desk',184,46,28,12,{pc:1});P('table',228,60,30,12,{intv:1});P('chair',230,74,8,8);P('chair',250,74,8,8);pSign(P,150,21,54,'OFFICERS');pSign(P,222,21,42,'INTERVIEW');
  P('pdesk',24,H-44,64,10,{});pSign(P,30,H-18,50,'RECEPTION');P('pboard',24,108,56,10,{ns:1});for(let i=0;i<4;i++)P('chair',mid+30+i*16,H-30,8,8);P('plant',W_-22,108,8,14)}
 else if(t==='outpost'){P('desk',24,46,28,12,{pc:1});P('pradio',62,40,14,18);P('cab',86,36,14,20);P('evbox',110,42,16,14,{});P('table',146,48,34,12,{intv:1});pSign(P,18,21,60,'DUTY ROOM');pSign(P,108,21,40,'STORE','#a02a2a');
  P('pdesk',22,H-44,52,10,{});pSign(P,24,H-18,48,'ENQUIRIES');P('pboard',24,88,48,10,{ns:1});for(let i=0;i<3;i++)P('chair',mid+26+i*16,H-30,8,8);P('cooler',W_-22,H-30,12,14)}
 else{wall(188,36,4,58);P('pboard',20,34,84,14,{ns:1});P('desk',24,58,30,12,{pc:1});P('desk',76,58,30,12,{pc:1});P('desk',128,58,30,12,{pc:1});P('cab',166,36,14,20);pSign(P,30,21,90,'INVESTIGATIONS','#4a2a6a');
  P('table',212,48,34,14,{intv:1});P('chair',214,64,8,8);P('chair',238,64,8,8);P('evbox',258,38,16,14,{});P('evbox',258,58,16,14,{});pSign(P,202,21,66,'INTERVIEW · EVIDENCE','#a02a2a');
  P('pdesk',24,H-44,72,10,{});pSign(P,32,H-18,50,'RECEPTION');for(let i=0;i<4;i++)P('chair',mid+30+i*16,H-30,8,8);P('plant',W_-22,108,8,14);P('lamp',mid+30,108,6,12)}}
{const og=Int.gen;Int.gen=function(b){let r;if(b.pol&&b.leg==='police'){const keep=LSZ.police;LSZ.police=PSTN[b.pol].size;try{r=og.apply(this,arguments)}finally{LSZ.police=keep}}
  else if(b.pol&&!b.leg){const k='pol_'+b.pol,F=PSTN[b.pol];LSZ[k]=F.size;LFL[k]=F.floor;LAY[k]=lPol;b.leg=k;try{r=og.apply(this,arguments)}finally{delete b.leg}}else r=og.apply(this,arguments);try{Police.populate(b)}catch(e){console.warn('police room',e)}return r}}
Object.assign(IO,{
 pboard:(g,o,t)=>{BX(g,o,'#b8935a','#5a3f22');const L=(PLS.S&&PLS.S.inv)||[];for(let i=0;i<Math.min(6,L.length);i++){const x=o.x+3+i*((o.w-8)/6|0);Q(g,L[i].status==='open'?'#f4f0e0':'#a8b0a0',x,o.y+2,6,o.h-4);Q(g,L[i].status==='open'?'#d22':'#2a7a4a',x+2,o.y+1,2,2)}if(L.length>1){g.strokeStyle='#c22';g.beginPath();g.moveTo(o.x+6,o.y+3);g.lineTo(o.x+3+Math.min(5,L.length-1)*((o.w-8)/6|0)+3,o.y+o.h-3);g.stroke()}},
 pradio:(g,o,t)=>{BX(g,o,'#3a4450','#1e242c');Q(g,'#0c1c10',o.x+2,o.y+2,o.w-4,6);for(let i=0;i<o.w-6;i+=3)Q(g,'#4ae06a',o.x+3+i,o.y+5-((t*7+i)%3|0),2,1);Q(g,(t*3|0)%4?'#633':'#f44',o.x+3,o.y+11,3,3);Q(g,'#888',o.x+o.w-3,o.y-5,1,5)},
 pact:(g,o,t)=>{const a=o.a,d=a.d;d.x=a.x;d.y=a.y;if(a.seat&&!a.path.length)fSeated(g,a.x,a.y,()=>DR.npc(g,d,t));else DR.npc(g,d,t);if(a.role==='officer')pBadge(g,a.x,a.y,a.rank,a.duty,d);if(a.say)fBubble(g,a.x,a.y-25,a.say[0])}});
/* rank insignia over the existing person sprite: cap band and shoulder marks */
function pBadge(g,x,y,rank,duty,d){x=Math.round(x);y=Math.round(y)-((d&&d.tall)|0);
 if(duty!=='detective'){Q(g,rank>=6?'#0e1428':'#1b2b55',x-4,y-19,8,3);Q(g,rank>=4?'#ffd23f':duty==='traffic'?'#fff':'#9fb4e0',x-4,y-17,8,1);Q(g,'#ffd23f',x-1,y-19,2,1)}
 if(duty==='traffic'){Q(g,'#d8e828',x-4,y-11,8,7);Q(g,'#f4f4f4',x-4,y-7,8,1)}
 else if(duty==='detective'){Q(g,'#e8c14a',x+1,y-9,2,2);return}else Q(g,'#e8c14a',x-2,y-9,1,2);
 const n=rank<=1?0:rank===2?1:rank===3?3:rank===4?2:3;for(let i=0;i<n;i++){const c=rank>=4?'#ffd23f':'#dfe6f0';Q(g,c,x-6,y-10+i*2,2,1);Q(g,c,x+4,y-10+i*2,2,1)}
 if(rank===7){Q(g,'#ffd23f',x-3,y-20,6,1)}}
{const extra=()=>Police.actors.filter(a=>!a.gone).map(a=>({k:'pact',x:a.x-6,y:a.y-14,w:12,h:14,ns:1,a}));
 const od=Int.draw;Int.draw=function(t){const n=this.o.length;this.o.push(...extra());try{return od.apply(this,arguments)}finally{this.o.length=n}};
 const os=Int.scan;Int.scan=function(){const n=this.o.length;this.o.push(...extra().filter(o=>!o.a.path.length));try{return os.apply(this,arguments)}finally{this.o.length=n}}}
IA.pact=o=>{const a=o.a;if(a.role!=='officer')return{n:a.role==='held'?'Detained: '+a.name:'Visitor',a:[E_('Talk',()=>panel(a.name,'"'+Police.line(a)+'"'+(a.role==='held'?'\n\nHeld for: '+a.p.why+'. Awaiting processing.':''),[['Goodbye',()=>{}]]))]};
 return{n:a.name+' · '+PRANK[a.rank],a:[E_('Talk',()=>Police.talk(a))]}};
IA.pboard=o=>({n:'Investigation Board',a:[E_('Read the board',()=>{const L=Police.S().inv;panel('Investigation board',L.length?L.slice(0,5).map(c=>Police.caseTxt(c,false)).join('\n\n'):'No ongoing cases pinned up.',[['Close',()=>{}]])})]});
IA.pradio=o=>({n:'Dispatch Radio',a:[E_('Listen',()=>{const L=Police.S().calls;panel('Dispatch radio',L.length?L.slice(0,6).map(c=>'"'+c.what+', '+c.area+'." '+c.st).join('\n'):'Static. A quiet moment.',[['Close',()=>{}]])})]});
/* ---------- outside ---------- */
DR.pparked=(g,o,t)=>{const x=Math.round(o.x),y=Math.round(o.y),ty=VT.find(v=>v.n===o.n);if(!ty)return;Q(g,'rgba(255,255,255,.55)',x-19,y-11,1,13);Q(g,'rgba(255,255,255,.55)',x+18,y-11,1,13);Veh.spr(g,x,y,1,0,ty,null,1,t,null)};
DR.plot=(g,o)=>{DR.mlot(g,o);if(o.i===(o.l.w/32>>1)){const x=o.l.x+o.i*32,y=o.l.y;Q(g,'#1a2a5a',x-9,y+3,19,11);g.fillStyle='#fff';g.font='bold 6px monospace';g.textAlign='center';g.fillText('POL',x+.5,y+11);g.textAlign='left'}};
DR.pguard=(g,o,t)=>{const d=o.d;d.x=o.x;d.y=o.y;d.face=Math.sin(t*.4+o.i)>.5?'l':Math.sin(t*.4+o.i)<-.5?'r':'d';DR.npc(g,d,t);pBadge(g,o.x,o.y,1,'station',d);if(o.say&&o.say[1]>t)fBubble(g,o.x,o.y-25,o.say[0])};
AC.pparked=o=>({n:o.n,a:[Ops.canDrive()?E_('Sign out and drive',()=>Ops.signOut(o)):E_('Look',()=>toast(o.n+' – Mossgate Police. Officers only.'))]});
AC.pguard=o=>({n:'Officer '+o.name,a:[E_('Talk',()=>{Police.meet0();if(PD.heat>0){const d=Police.actorNpc({i:o.i,name:o.name});return Dlg.open(d,arrestNode(d))}
  panel('Officer '+o.name,'"'+pickA(PSAY[0][pickA(PPERS)])+'"\n\n'+Police.attitudeTxt(),[['Where can I report something?',()=>{toast('Front desk, straight inside.')}],['Goodbye',()=>{}]])})]});
Police.meet0=function(){if(!this.S().met)this.meet()};
/* premises shapes on top of the building: blue lamp, mast, crest */
const pShape=(g,o,t)=>{const x=o.x*TS,y=o.y*TS,w=o.w*TS,dx=x+o.dc*TS,wy=y+(o.h-2)*TS,F=PSTN[o.pol];
 /* chequered band under the roof */for(let i=0;i<w;i+=6){Q(g,i%12?'#e8ecf4':'#1f3a9a',x+i,wy,Math.min(6,w-i),3);Q(g,i%12?'#1f3a9a':'#e8ecf4',x+i,wy+3,Math.min(6,w-i),3)}
 if(o.pol==='hq'){const tw=Math.round(w*.4),tx=x+Math.round((w-tw)/2);Q(g,'rgba(0,0,0,.25)',tx+4,y-22,tw,34);Q(g,'#c8d0dc',tx,y-26,tw,36);Q(g,'#1f2a4a',tx-2,y-32,tw+4,7);for(let i=tx+4;i<tx+tw-8;i+=11){Q(g,'#2a2f3a',i,y-20,8,8);Q(g,Env.night>.4?'#ffe9a0':'#9fd3f0',i+1,y-19,6,6)}
  g.fillStyle='#e8c14a';g.beginPath();g.arc(tx+tw/2,y-38,6,0,7);g.fill();Q(g,'#1f3a9a',tx+tw/2-2,y-40,4,4);Q(g,'#888',x+w-10,y-24,1,26);Q(g,'#1f3a9a',x+w-9,y-24,9,5)}
 else if(o.pol==='district'){const mx=x+w-16;Q(g,'#6a7078',mx,y-26,2,34);for(let i=0;i<3;i++)Q(g,'#9aa0a8',mx-4+i,y-24+i*8,10-i*2,1);Q(g,(t*2|0)%2?'#f44':'#622',mx-1,y-29,4,4)}
 else if(o.pol==='outpost'){Q(g,'#6a7078',x+8,y-18,2,24);Q(g,'#c8d0d8',x+3,y-22,12,4);for(let i=0;i<4;i++)Q(g,'#8a7a50',x+w-30+i*7,wy+28,6,4)}
 else if(o.pol==='invest'){Q(g,'#2a2438',x+6,y-10,w-12,4);g.strokeStyle='#e8c14a';g.lineWidth=2;g.beginPath();g.arc(x+w-18,y-14,6,0,7);g.moveTo(x+w-14,y-10);g.lineTo(x+w-8,y-4);g.stroke();g.lineWidth=1}
 else{Q(g,'#1f3a9a',x+w/2-10,y-10,20,10);Q(g,'#e8c14a',x+w/2-3,y-8,6,6)}
 /* the blue lamp by the door */Q(g,'#333',dx-7,wy+10,2,8);Q(g,'#2a6aff',dx-9,wy+5,6,6);if(Env.night>.3)Q(g,'rgba(70,130,255,.3)',dx-14,wy,16,16)};
{const ob=DR.b;DR.b=function(g,o,t){const F=o.pol&&PSTN[o.pol],s=o.s;if(F)o.s=0;ob.apply(this,arguments);if(!F)return;o.s=s;pShape(g,o,t);const p=roofSign(g,o,o.hn,F.col);if(p){const x=Math.round(p.x),y=Math.round(p.y)-16;Q(g,'#e8c14a',x-5,y,10,8);Q(g,'#e8c14a',x-3,y+8,6,2);Q(g,'#1f3a9a',x-2,y+2,4,4)}}}
/* ---------- map ---------- */
{const i=UIP.LEG.findIndex(l=>l[0]==='police');UIP.LEG.splice(i<0?UIP.LEG.length:i+1,0,['ptraffic','Traffic police','#b8e020'])}
{const om=UIP.mapOpen;UIP.mapOpen=function(){om.apply(this,arguments);const M=UIP.M;M.st=M.st.filter(m=>!(m.k==='police'&&Police.bld.some(b=>Math.abs(b.x+b.w/2-m.x)<.1&&Math.abs(b.y+b.h/2-m.y)<.1)));
 for(const b of Police.bld)M.st.push({k:'police',pol:1,b,x:b.dx/TS,y:b.dy/TS,n:bName(b)+' · '+PSTN[b.pol].kind});
 for(const p of Ops.posts())M.st.push({k:'ptraffic',pol:1,px:p.x,py:p.y,x:p.x/TS,y:p.y/TS,n:'Traffic police post'})}}
{const c=$('bm');let at=null;c.addEventListener('mousedown',e=>{at=[e.clientX,e.clientY]});c.addEventListener('mouseup',e=>{const h=UIP.M.mx!==undefined&&at&&Math.hypot(e.clientX-at[0],e.clientY-at[1])<4;at=null;if(!h)return;
  const s=640/W*UIP.M.z,m=UIP.M.st.find(m=>m.pol&&!UIP.M.hid[m.k]&&Math.hypot(320+(m.x-UIP.M.cx)*s-UIP.M.mx,320+(m.y-UIP.M.cy)*s-UIP.M.my)<10);if(!m)return;Housing.wp=m.b?[m.b.dx,m.b.dy]:[m.px,m.py];toast('📍 Waypoint to '+m.n+'.')})}
/* ---------- achievements ---------- */
{if(!ACH_CATS.some(c=>c[0]==='law'))ACH_CATS.splice(ACH_CATS.length-1,0,['law','🚓','Law & Order']);
 const add=()=>{const S=()=>Police.S(),A=(id,tier,n,d,prog,rw)=>{if(!Ach.list.some(a=>a.id===id))Ach.list.push({id,cat:'law',tier,n,d,prog,rw,secret:false})};
  A('pl_first',0,'First Encounter','Deal with the police for the first time',()=>[S().met,1],{cash:50});
  A('pl_lawful',1,'Law Abiding','Go three days without being wanted',()=>[S().cleanT==null?0:Math.max(0,Math.min(72,Math.floor(Police.now()-S().cleanT))),72],{cash:200});
  A('pl_clean',1,'Clean Record','Pay off every outstanding fine',()=>[S().cleared,1],{cash:100});
  A('pl_watch',2,'City Watch','Visit five police stations or offices',()=>[Math.min(5,Object.keys(S().seen).length),5],{cash:250});
  A('pl_known',2,'Known Around Town','Experience three different levels of police attention',()=>[Math.min(3,Object.keys(S().lv).length),3],{cash:250})};
 const ob=Ach.build;Ach.build=function(){const r=ob.apply(this,arguments);add();return r};if(Ach.list)add()}
/* police premises are not homes, not job-duty houses */
{const oi=Prop.isHome;Prop.isHome=function(b){return!(b&&(b.pol||b.courtAdd))&&oi.apply(this,arguments)}}
{const oh=PLACE.house;PLACE.house=b=>!b.pol&&!b.courtAdd&&oh(b)}
