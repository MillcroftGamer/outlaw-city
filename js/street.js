'use strict';
/* ===== STREET REPUTATION: every district keeps its own opinion of you =====
   Districts are the game's own sites. Each one tracks praise (good), resentment (bad), fear and how familiar your face is.
   The old overall reputation (PD.rep) is untouched and still does what it did; whatever changes it is also heard about in the
   district you are standing in. Crimes, shopping, chats and a few local moments add to that. Saved in SRS.S. */
const SR_LV={Unknown:{c:'#9aa7b8',d:'Most residents do not recognise you.'},Recognised:{c:'#b8d0e8',d:'A few residents have seen your face before.'},
 Known:{c:'#4cc9e8',d:'Plenty of people here know who you are.'},Respected:{c:'#7fd47f',d:'Residents generally think well of you.'},Popular:{c:'#ffd23f',d:'You are welcomed all over the district.'},
 Disliked:{c:'#e0803a',d:'Residents generally think badly of you.'},Hated:{c:'#ef4a3c',d:'This district wants nothing to do with you.'},Feared:{c:'#c27bff',d:'People here are intimidated by you.'}};
/* what kind of community a district is: how fast praise, blame, fear and familiarity stick */
const SR_TEMPER=[
 {n:'Close-knit',d:'News travels fast, good and bad.',g:1.2,b:1.2,f:1,m:1.3},
 {n:'Easy-going',d:'Quick to forgive.',g:1,b:.75,f:.9,m:1},
 {n:'Strict',d:'Does not take kindly to trouble.',g:1,b:1.3,f:1.1,m:1},
 {n:'Hard-bitten',d:'Not easily scared.',g:1,b:.9,f:.6,m:.9},
 {n:'Private',d:'Slow to get to know anyone.',g:.85,b:1,f:1,m:.65},
 {n:'Neighbourly',d:'Remembers a kindness.',g:1.3,b:1,f:1,m:1.1}];
const SR_GREET={
 Recognised:['Have I seen you round here?','You are becoming a regular face.'],
 Known:['Oh, it is you. {n}, is it not?','I have heard your name a few times lately.','You are {n}. People mention you.'],
 Respected:['{n}! Good to see you.','People round here speak well of you, {n}.','Afternoon, {n}. Thanks for looking out for us.'],
 Popular:['{n}! The whole street knows you.','Look who it is! Always welcome here, {n}.','{n}! Come on, you have to stop and say hello.'],
 Disliked:['Oh. You.','I have heard about you, and not much of it good.','Make it quick.'],
 Hated:['You have got a nerve showing up here.','Nobody wants you round here.','After what you have done? Go on.'],
 Feared:['O-oh. Hello. No trouble, please.','I did not see anything. Whatever it is.','Yes? Sorry. What do you need?']};
const SR_GOSSIP={
 Known:[['That is {n}, is it not?','I think so. Seen them about.'],['New face keeps turning up.','{n}. Get used to it.']],
 Respected:[['You know {n}?','Who does not? Decent sort.'],['{n} has been good to this street.','About time somebody was.']],
 Popular:[['{n} is here!','Never a dull day with them about.'],['I would trust {n} with my keys.','Half the district would.']],
 Disliked:[['Is that the one causing bother?','That is them. Keep your bag close.'],['I do not like the look of that one.','You are not alone.']],
 Hated:[['Look who has the cheek to come back.','Somebody should do something.'],['That is {n}. Stay well away.','Do not have to tell me twice.']],
 Feared:[['Careful. That is the one I warned you about.','Keep your eyes down.'],['Cross the road. Now.','Why, who is it?'],['You did not hear it from me, but do not argue with {n}.','Understood.']]};
const SRS={S:null};
Save.ROOTS.push(['SR',()=>SRS]);

const SR={ctx:null,t:0,cur:-1,shout:0,gossip:30,armT:0,parkT:0,lost:null,lostT:25,
 S(){return SRS.S||(SRS.S=this.fresh())},
 fresh(){return{d:{},log:[],pend:[],cap:{},cust:{},once:{},wallet:null,day:-1}},
 /* ---------- districts ---------- */
 at(x,y){return World.region[Math.max(0,Math.min(H-1,y/TS|0))*W+Math.max(0,Math.min(W-1,x/TS|0))]},
 here(){return Pl.in?(Pl.in.site!=null?Pl.in.site:this.at(Pl.ox,Pl.oy)):this.at(Pl.x,Pl.y)},
 /* where a conversation is happening: indoors people's outdoor positions are stale, so go by where you are */
 where(d){return Pl.in?this.here():this.at(d.x,d.y)},
 name(i){const s=World.sites[i];return s?s.n:'somewhere'},
 temper(i){return SR_TEMPER[hash(i,17,5600)*SR_TEMPER.length|0]},
 rec(i){const d=this.S().d;return d[i]||(d[i]={g:0,b:0,f:0,fam:0,off:-9})},
 peek(i){return this.S().d[i]||{g:0,b:0,f:0,fam:0,off:-9}},
 level(i){const r=this.peek(i);
  if(r.b>=55&&r.b>r.g+10)return'Hated';if(r.f>=30&&r.f>r.g&&r.f>=r.b*.7)return'Feared';if(r.b>=20&&r.b>r.g)return'Disliked';
  if(r.g>=60&&r.fam>=50)return'Popular';if(r.g>=30)return'Respected';if(r.fam>=40)return'Known';if(r.fam>=12)return'Recognised';return'Unknown'},
 lv(){return this.level(this.here())},
 isBad(l){return l==='Disliked'||l==='Hated'||l==='Feared'},
 isGood(l){return l==='Respected'||l==='Popular'},
 near(i,n){const s=World.sites[i];return World.sites.map((q,j)=>[Math.hypot(q.x-s.x,q.y-s.y),j]).filter(a=>a[1]!==i).sort((a,b)=>a[0]-b[0]).slice(0,n).map(a=>a[1])},
 /* ---------- the one place a district's opinion changes ---------- */
 change(i,v,why,o){o=o||{};const S=this.S(),T=this.temper(i);if(i==null||!World.sites[i])return false;
  let g=v.g||0,b=v.b||0,f=v.f||0,fam=v.fam||0;
  if(o.cap){const k=i+'|'+o.cap,c=S.cap[k]&&S.cap[k].d===Ev.day?S.cap[k]:(S.cap[k]={d:Ev.day,n:0}),want=Math.abs(g)+Math.abs(b)+Math.abs(f)+Math.abs(fam),room=Math.max(0,(o.max||8)-c.n);
   if(want<=0||room<=0)return false;const m=Math.min(1,room/want);g*=m;b*=m;f*=m;fam*=m;c.n+=want*m;
   /* and however you go about it, a district only takes in so much praise from everyday things in one day */
   if(g>0){const k2=i+'|praise',p=S.cap[k2]&&S.cap[k2].d===Ev.day?S.cap[k2]:(S.cap[k2]={d:Ev.day,n:0}),left=Math.max(0,10-p.n);g=Math.min(g,left);p.n+=g}}
  const before=this.level(i),r=this.rec(i),was={g:r.g,b:r.b,f:r.f};
  if(!o.spread){g*=T.g;b*=T.b;f*=T.f}
  /* the higher the praise, the harder it is to earn more */
  if(g>0){g*=1-r.g/140;r.b-=g*.6;r.f-=g*.3}
  if(b>0||f>0){r.g-=(b+f*.5)*.6;r.off=Ev.day}
  r.g=Math.max(0,Math.min(100,r.g+g));r.b=Math.max(0,Math.min(100,r.b+b));r.f=Math.max(0,Math.min(100,r.f+f));
  r.fam=Math.max(0,Math.min(100,r.fam+(fam+(Math.abs(g)+b+f)*1.2)*T.m));
  const dg=r.g-was.g,db=r.b-was.b,df=r.f-was.f;
  if(why&&(Math.abs(dg)>=.5||Math.abs(db)>=.5||Math.abs(df)>=.5)){const e=S.log.find(e=>e.i===i&&e.why===why&&e.d===Ev.day);
   if(e){e.g+=dg;e.b+=db;e.f+=df;S.log.splice(S.log.indexOf(e),1);S.log.unshift(e)}else S.log.unshift({d:Ev.day,i,why,g:dg,b:db,f:df});if(S.log.length>60)S.log.length=60}
  const after=this.level(i);if(before!==after&&!o.quiet)toast('🏙 '+this.name(i)+': you are now '+after+'.');return true},
 /* a deed: felt here now; a serious one is talked about next door the following day */
 deed(v,why,o){const i=(o&&o.site!=null)?o.site:this.here(),ok=this.change(i,v,why,o),size=Math.max(v.g||0,v.b||0,v.f||0);
  if(ok&&size>=8){const S=this.S(),k=size>=25?.5:.35;for(const j of this.near(i,size>=25?6:3))S.pend.push({day:Ev.day+1,i:j,g:(v.g||0)*k,b:(v.b||0)*k,f:(v.f||0)*k,why:'Word spread from '+this.name(i)});if(S.pend.length>120)S.pend.splice(0,S.pend.length-120)}
  return ok},
 /* ---------- the old overall reputation changed: say why, and tell the neighbours ---------- */
 overall(d){const c=this.ctx||'',pos=d>0,n=Math.abs(d);let why,cap=null,max=10,fear=false;
  const is=re=>re.test(c);
  if(c==='hurt'){why='Attacked someone in the street';fear=true}
  else if(is(/^Give \$/)){why='Gave a resident some money';cap='gift';max=6}
  else if(is(/Apologi/)){why='Apologised to someone';cap='sorry';max=4}
  else if(is(/parcels/)){why='Helped carry parcels';cap='parcel';max=8}
  else if(is(/odd jobs/)){why='Did an odd job for a neighbour';cap='odd';max=6}
  else if(is(/Insult/)){why='Insulted a resident';cap='insult';max=12}
  else if(is(/^Pay the fine/))return;/* paying up settles things with the police, it does not impress the neighbours */
  else if(is(/Resist|Mind your own/)){why='Gave the police trouble';fear=true}
  else if(is(/Litter/i)){why='Cleaned up litter';cap='litter';max=8}
  else if(is(/Argument/i)){why='Broke up an argument';cap='argue';max=8}
  else if(is(/pry|crowbar|break in|Unlock/i)&&!pos){why='Broke into a property'}
  else if(c){const t=c.length>44?c.slice(0,42)+'…':c;why=(pos?'Helped out: ':'Caused trouble: ')+t;if(pos){cap=c;max=12}}
  else why=pos?'Word got round about something good you did':'Word got round about trouble you caused';
  const a=n*2;this.deed(pos?{g:a}:fear?{b:a*.5,f:a*.8}:{b:a},why,cap?{cap,max}:undefined)},
 /* ---------- new sources ---------- */
 witnessed(x,y,r,skip){return NPC.act.some(q=>q.on&&q.id!==skip&&q.type!=='crim'&&q.mode!=='down'&&Math.hypot(q.x-x,q.y-y)<r)},
 crime(k,vic){const T={cartheft:[{b:6,f:1},'Stole a car in front of people'],hitrun:[{b:6,f:6},'Ran someone over and drove off'],reckless:[{b:3,f:1},'Drove dangerously'],firearm:[{b:3,f:6},'Waved a firearm about'],murder:[{b:18,f:25},'Killed someone'],copkill:[{b:18,f:22},'Killed a police officer']}[k];
  if(!T||(k!=='murder'&&k!=='copkill'&&!this.witnessed(Pl.x,Pl.y,220,vic)))return;this.deed(T[0],T[1],k==='reckless'?{cap:'reckless',max:12}:undefined)},
 act(k){if(!this.witnessed(Pl.x,Pl.y,260))return;
  if(k==='smash')this.deed({b:3,f:1},'Smashed up property',{cap:'smash',max:16});
  else if(k==='shot'&&Date.now()>(this.shotT||0)){this.shotT=Date.now()+20000;this.deed({b:3,f:5},'Fired a weapon in the neighbourhood',{cap:'shot',max:32})}},
 /* buying from a local business: once a day each, and only so much per district */
 shopped(key,spent){if(spent<3)return;const S=this.S(),i=this.here(),c=S.cust[key]||(S.cust[key]={n:0,d:-9});if(c.d===Ev.day)return;c.d=Ev.day;c.n++;
  this.deed({g:1,fam:2},'Supported a local business',{cap:'shop',max:10});if(c.n===5)toast('🏙 The staff here know you as a regular now.')},
 bkey(b){const i=World.blds.indexOf(b);return i>=0?'b'+i:'s'+(b.n||b.biz)},
 familiar(b){const c=this.S().cust[this.bkey(b)];return!!c&&c.n>=5},
 /* ---------- businesses ---------- */
 cares(b){return b&&b.x!=null&&hash(b.x,b.y,5501)<.65},
 siteOf(b){return b.site!=null?b.site:this.here()},
 priceMul(b){if(!b||b.own)return 1;let m=1;if(this.cares(b)){const l=this.level(this.siteOf(b));m=l==='Respected'?.95:l==='Popular'?.9:l==='Disliked'?1.08:l==='Hated'?1.18:1}
  if(b.x!=null&&this.familiar(b)&&!this.isBad(this.level(this.siteOf(b))))m*=.97;return m},
 refuses(b){return!!b&&!b.own&&this.cares(b)&&!['medical','petrol','grocery','bank','vend','market'].includes(b.biz)&&hash(b.x,b.y,5502)<.55&&this.level(this.siteOf(b))==='Hated'},
 shopWord(b){const l=this.level(this.siteOf(b)),c=this.cares(b);if(this.familiar(b)&&!this.isBad(l))return'“Good to see a regular.” A little off for you.';if(!c)return'';
  return{Respected:'“I have heard good things.” Small discount.',Popular:'“For you? Best price in town.” Discount.',Disliked:'The keeper watches you closely. Prices are up.',Hated:'“Pay extra or walk.” Prices are well up.',Feared:'The keeper keeps their hands where you can see them.'}[l]||''},
 /* ---------- what people say ---------- */
 pname(){return String(PD.name||'friend').split(' ')[0]},
 fill(s){return s.replace(/\{n\}/g,this.pname())},
 pick(a,seed){return a[(hash(seed,Ev.day,5510)*a.length)|0]},
 greetLine(d){const l=this.level(this.where(d));if(!SR_GREET[l])return'';let s=this.fill(this.pick(SR_GREET[l],d.id));
  if(this.isGood(l)&&d.id%3===0){const t=typeof COLS!=='undefined'&&COLS.S&&COLS.S.title,n=Object.keys(Jobs.ach).length;
   if(t)s+=' '+t+', they call you now, right?';else if(n>=5)s+=' Heard you have been making a name for yourself.'}
  return s},
 /* a person the story or a job needs is never turned away or scared off */
 plain(d){return d.type==='civ'&&!d.story&&!d.qmark&&!d.fac&&!d.vendor&&!d.elec&&!d.leader&&!(d.mem&&d.mem.hit)},
 bubble(a,b,lines){if(typeof Talk==='undefined'||a.tkc||b.tkc||Talk.conv.length>=2)return false;const c={a,b,lines:lines.map(s=>this.fill(s)),i:0,t:2.8};Talk.conv.push(c);a.tkc=b.tkc=1;Talk.hold(c);return true},
 refusal(d){const l=this.level(this.where(d)),S=this.S(),k='amends|'+d.id;if(!this.plain(d))return null;
  const amends=(label,cost,text)=>[label,()=>{if(PD.money<cost)return N('(You do not have enough cash.)',['Leave',()=>null]);if(cost){Eco.q(-cost,'Social: amends');d.cash+=cost}if(S.once[k]!==Ev.day){S.once[k]=Ev.day;this.deed({g:3},'Made amends with a resident',{cap:'amends',max:9})}d.lik=Math.min(100,d.lik+10);return N(text,['OK',()=>null])}];
  if(l==='Hated'&&['aggressive','suspicious','brave'].includes(d.pers)&&S.once[k]!==Ev.day)return N('"I have nothing to say to you. Not after what I have heard."',amends('Try to make amends ($20)',20,'"Hmph. It is a start. Do not think it fixes everything."'),['Leave',()=>null]);
  if(l==='Feared'&&['nervous','shy'].includes(d.pers)&&S.once[k]!==Ev.day)return N('"P-please. I do not want any trouble."',amends('Calmly reassure them',0,'"...Alright. You are not what I expected."'),['Back off',()=>null]);
  return null},
 /* extra choices when you talk to someone */
 options(d,n){const S=this.S(),i=this.where(d),l=this.level(i),at=n.c.length-1,add=c=>n.c.splice(Math.max(0,n.c.length-1),0,c),back=['Back',()=>topNode(d)],w=S.wallet;
  if(w&&d.id===w.owner)n.c.unshift(['Give back the lost wallet',()=>{S.wallet=null;d.lik=Math.min(100,d.lik+40);this.deed({g:8,fam:4},'Returned a lost wallet',{site:w.i,cap:'wallet',max:12});Eco.q(10,'Social: wallet reward');return N('"My wallet! With everything still in it? Here, take $10. People like you are why I still like this place."',['OK',()=>null])}]);
  if(d.type==='police'){if(w)add(['Hand in a lost wallet',()=>{S.wallet=null;this.deed({g:4},'Handed a lost wallet to the police',{site:w.i,cap:'wallet',max:12});return N('"Good of you. We will get it back to them."',['OK',()=>null])}]);return}
  if(this.plain(d)&&this.isGood(l)&&S.once['inv|'+i]!==Ev.day&&d.id%2===0)add(['Anything going on round here?',()=>N('"A few of us are getting together for a bite this afternoon. You should come, '+this.pname()+'."',['Join them (1 hour)',()=>{if(S.once['inv|'+i]===Ev.day)return null;S.once['inv|'+i]=Ev.day;if(Env.t<22)Env.t+=1;PD.st=PD.smax;PD.hp=Math.min(PD.max,PD.hp+10);try{Surv.feed(20,15)}catch(e){}this.deed({g:3,fam:5},'Joined a neighbourhood get-together',{cap:'invite',max:6});d.lik=Math.min(100,d.lik+8);return N('You spend an easy hour with the neighbours. Someone insists you take seconds.',['Thanks, everyone',()=>null])}],['Not today',()=>topNode(d)],back)]);
  const b=d.work;if(b&&b.biz&&b.biz!=='bank'&&b.kp===d&&(l==='Popular'||(l==='Respected'&&this.familiar(b))))add(['Anything for a friendly face?',()=>{const k='perk|'+i;if(S.once[k]===Ev.day)return N('"Already looked after you lot round here today. Come back tomorrow."',back);const id=b.biz==='medical'?'water':'coffee';if(!addItem(id,1))return N('"Your hands are full. Make some room first."',back);S.once[k]=Ev.day;return N('"On the house. Do not tell everyone." You got a '+ITEMS[id].n+'.',back)}])},
 /* ---------- time passing ---------- */
 newDay(){const S=this.S(),days=S.day<0?0:Math.min(30,Ev.day-S.day);S.day=Ev.day;if(days<=0)return;
  for(const p of S.pend.filter(p=>p.day<=Ev.day))this.change(p.i,{g:p.g,b:p.b,f:p.f},p.why,{spread:1,quiet:1});S.pend=S.pend.filter(p=>p.day>Ev.day);
  /* bad blood and fear fade if you stay out of trouble */
  for(const i in S.d){const r=S.d[i],f=Math.min(r.f,3*days),b=Ev.day-r.off>2?Math.min(r.b,days):0,before=this.level(+i);r.f-=f;r.b-=b;
   if(f>=.5||b>=.5)S.log.unshift({d:Ev.day,i:+i,why:'Time passed and memories are fading',g:0,b:-b,f:-f});const a=this.level(+i);if(a!==before)toast('🏙 '+this.name(+i)+': you are now '+a+'.')}
  if(S.log.length>60)S.log.length=60;S.cap={};for(const k in S.once)if(S.once[k]<Ev.day-1)delete S.once[k]},
 tick(dt){const S=this.S();if(Ev.day!==S.day)this.newDay();
  if(Pl.in||Pl.veh){this.parkT=0;return}
  const i=this.here(),l=this.level(i);
  if(i!==this.cur){const first=this.cur<0;this.cur=i;if(!first&&l!=='Unknown'&&S.once['enter|'+i]!==Ev.day){S.once['enter|'+i]=Ev.day;toast('🏙 '+this.name(i)+': '+l+'. '+SR_LV[l].d)}}
  /* faces get familiar just by being about */
  this.t+=dt;if(this.t>=45){this.t=0;const t=World.sites[i].t;if(t!==2&&this.witnessed(Pl.x,Pl.y,200))this.change(i,{fam:1},null,{cap:'seen',max:8})}
  /* walking about with a weapon out unsettles people */
  if(NPC.armed()&&NPC.act.some(q=>q.type==='civ'&&q.on&&Math.hypot(q.x-Pl.x,q.y-Pl.y)<55)){this.armT+=dt;if(this.armT>=5){this.armT=-40;this.deed({f:2,b:1},'Walked about with a weapon out',{cap:'brandish',max:9})}}else this.armT=Math.max(0,this.armT-dt);
  /* park events: stay a while and you are part of it */
  let p=null,e=null;try{p=Parks.at(Pl.x,Pl.y,0);e=p&&Parks.event(p)}catch(x){}
  if(e){this.parkT+=dt;const k='park|'+p.id;if(this.parkT>=20&&S.once[k]!==Ev.day){S.once[k]=Ev.day;this.deed({g:3,fam:4},'Joined the '+e.n.toLowerCase()+' at '+p.n,{cap:'event',max:6});toast('🏙 You joined in with the '+e.n.toLowerCase()+'.')}}else this.parkT=0;
  this.walletTick(dt,i);this.chatter(dt,i,l)},
 chatter(dt,i,l){if((this.gossip-=dt)>0)return;this.gossip=6;if(!SR_GOSSIP[l]||PD.heat>0)return;
  const near=NPC.act.filter(d=>d.on&&this.plain(d)&&d.mode==='norm'&&!d.tkc&&!d.park&&Math.abs(d.x-Pl.x)<150&&Math.abs(d.y-Pl.y)<100);if(!near.length)return;
  const a=near[Math.random()*near.length|0],b=near.find(q=>q!==a&&Math.hypot(q.x-a.x,q.y-a.y)<56),script=SR_GOSSIP[l][Math.random()*SR_GOSSIP[l].length|0];
  if(b?this.bubble(a,b,script):this.bubble(a,a,[this.fill(SR_GREET[l][Math.random()*SR_GREET[l].length|0])]))this.gossip=28+Math.random()*20},
 /* ---------- a lost wallet, now and then ---------- */
 walletTick(dt,i){const S=this.S(),L=this.lost;if(L&&(L.done||Math.hypot(L.x-Pl.x,L.y-Pl.y)>700)){L.done=true;this.lost=null}
  if((this.lostT-=dt)>0)return;this.lostT=15;if(this.lost||S.wallet||S.once.wallet===Ev.day)return;const t=World.sites[i].t;if(t===2||t===3||Math.random()>.25)return;
  this.dropWallet(i)},
 dropWallet(i){const owners=NPC.all.filter(d=>d.site===i&&d.type==='civ'&&!d.story&&!d.park&&!d.fac&&d.home&&d.mode!=='down');if(!owners.length)return null;
  const owner=owners[Math.random()*owners.length|0];
  for(let n=0;n<40;n++){const a=Math.random()*7,r=70+Math.random()*90,x=(Pl.x+Math.cos(a)*r)|0,y=(Pl.y+Math.sin(a)*r)|0,tt=World.tileAt(x/TS|0,y/TS|0);
   if(tt===T.ROAD||tt===T.WATER||tt===T.BRIDGE||World.hit(x-6,y-6,12,8)||!los(Pl.x,Pl.y-4,x,y-4,4))continue;
   const o={k:'lostw',x,y,key:y,inter:true,done:false,owner:owner.id,i};World.addDraw(o,x-10,y-14,20,18);this.lost=o;return o}return null},
 takeWallet(o){const S=this.S(),d=NPC.all[o.owner];o.done=true;this.lost=null;S.once.wallet=Ev.day;if(!d)return;const cash=10+(hash(o.owner,Ev.day,5520)*40|0);
  panel('Lost wallet','There is $'+cash+' inside, and a card with the name '+d.name+', who lives round here.',[['Find the owner',()=>{S.wallet={owner:o.owner,i:o.i};toast('👛 '+d.name+' is marked on your map. A police officer would take it too.');return null}],
   ['Keep the cash',()=>{Eco.q(cash,'Crime: kept a lost wallet');this.deed({b:4},'Pocketed a lost wallet',{site:o.i});return null}],['Leave it where it was',()=>{o.done=false;this.lost=o;S.once.wallet=-9;return null}]])},
 /* ---------- police ---------- */
 police(d){const l=this.level(this.at(d.x,d.y)),dist=Math.hypot(Pl.x-d.x,Pl.y-d.y),cl=NPC.clock,S=this.S(),i=this.at(d.x,d.y);if(!this.isBad(l)||PD.heat>0||d.mode!=='norm'||state!=='play'||Pl.in||Pl.veh)return false;
  if(NPC.armed()&&dist<150&&cl>d.cool){d.mode='chase';d.warn=1;d.host=0;d.ft=12;d.goal=null;d.cool=cl;d.em='❓';d.emt=1.5;return true}
  if(dist<110&&!d.srn){d.srn=1;d.em='👀';d.emt=2;d.face=NPC.fdir(Pl.x-d.x,Pl.y-d.y)}
  if((l==='Hated'||l==='Feared')&&dist<34&&S.once['stop|'+i]!==Ev.day&&!(Story.S&&Story.S.m&&Story.S.m.ride)){S.once['stop|'+i]=Ev.day;
   Dlg.open(d,N('Officer '+d.name+': "Hold on. We have had complaints about you round here. You are not under arrest. A word?"',
    ['Hear them out',()=>{this.deed({g:2},'Cooperated with a police check',{cap:'check',max:4});return N('"Keep your nose clean and we will get along."',['OK',()=>null])}],
    ['Walk off',()=>{this.deed({b:3},'Brushed off a police officer',{cap:'check2',max:6});return null}]));return true}
  return false},
 /* ---------- the Street tab on the factions screen ---------- */
 average(){const a=Object.values(this.S().d);if(!a.length)return'No district has an opinion yet';const g=a.filter(r=>r.g>r.b+r.f).length,b=a.filter(r=>r.b+r.f>r.g&&r.b+r.f>=5).length;return a.length+' districts have noticed you · '+g+' lean friendly · '+b+' lean hostile'},
 draw(R){const S=this.S(),here=this.here(),el=(tag,cls,html,p=R)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;p.appendChild(e);return e};
  const sign=v=>(v>0?'+':'−')+Math.abs(v).toFixed(Math.abs(v)<10?1:0),
   chg=e=>[[e.g,'praise',e.g>0?'#5fd18a':'#ef8a4c'],[e.b,'resentment',e.b>0?'#ef5a4c':'#5fd18a'],[e.f,'fear',e.f>0?'#c27bff':'#5fd18a']].filter(a=>Math.abs(a[0])>=.5).map(a=>'<em style="color:'+a[2]+'">'+sign(a[0])+' '+a[1]+'</em>').join(' ');
  const bar=(n,v,c)=>'<div class="srb"><span>'+n+'</span><div><i style="width:'+v+'%;background:'+c+'"></i></div><b>'+Math.round(v)+'</b></div>';
  const card=i=>{const r=this.peek(i),l=this.level(i),T=this.temper(i);el('div','srcard'+(i===here?' here':''),'<b>'+this.name(i)+(i===here?' <small>(you are here)</small>':'')+'</b><strong style="color:'+SR_LV[l].c+'">'+l+'</strong><small>'+RN[World.sites[i].t]+' · '+T.n+': '+T.d+'</small><small>'+SR_LV[l].d+'</small>'+bar('👍 Praise',r.g,'#5fd18a')+bar('👎 Resentment',r.b,'#ef5a4c')+bar('😨 Fear',r.f,'#c27bff')+bar('👁 Familiar',r.fam,'#4cc9e8'),G)};
  el('p','sm','<b>Overall street reputation: '+NPC.repLabel()+'</b><br>'+this.average());
  let G=el('div','srgrid');card(here);for(const i of Object.keys(S.d).map(Number).filter(i=>i!==here).sort((a,b)=>this.peek(b).fam-this.peek(a).fam))card(i);
  el('h3',null,'Recent changes');if(!S.log.length)el('p','sm','Nothing yet. Help out, shop locally or cause trouble and people will notice.');
  for(const e of S.log.slice(0,20))el('div','srlog','<span>Day '+(e.d+1)+' · <b>'+this.name(e.i)+'</b> · '+e.why+'</span><span>'+chg(e)+'</span>');
  const rest=World.sites.map((s,i)=>i).filter(i=>i!==here&&!S.d[i]);el('h3',null,'Unknown to you ('+rest.length+')');el('p','srrest',rest.map(i=>this.name(i)).sort().join(' · '));
  el('p','sm','Praise: Recognised → Known → Respected → Popular. Trouble: Disliked → Hated, or Feared through violence and weapons.')},
};

/* ---------- wiring ---------- */
{let _r=PD.rep;Object.defineProperty(PD,'rep',{enumerable:true,configurable:true,get:()=>_r,set(v){const d=v-_r;_r=v;if(d&&typeof state!=='undefined'&&state!=='load'&&state!=='menu'&&World.sites&&World.sites.length)try{SR.overall(d)}catch(e){console.warn('street',e)}}})}
/* remember what you were doing while it happens, so the change can be explained */
const srDoing=(label,fn)=>{const o=SR.ctx;SR.ctx=label;try{return fn()}finally{SR.ctx=o}};
{const o=Dlg.pick;Dlg.pick=function(i){const q=this.node&&this.node.c[i],d=this.d,label=q&&q[0];const r=srDoing(label,()=>o.apply(this,arguments));
 if(label==='Chat'&&d&&d.type!=='police'&&d.type!=='crim'){const S=SR.S(),k='chat|'+d.id;if(S.once[k]!==Ev.day){S.once[k]=Ev.day;SR.deed({g:.7,fam:2},'Had a friendly chat with residents',{site:SR.where(d),cap:'chat',max:8})}}return r}}
{const o=interact;interact=function(alt){let label='';try{if(cand&&!Pl.veh){const a=acts(cand),q=a&&a.a.find(q=>q[0]===(alt?'R':'E'));if(q)label=a.n+' – '+q[1]}}catch(e){}return srDoing(label,()=>o.apply(this,arguments))}}
{const o=NPC.hurt;NPC.hurt=function(){return srDoing('hurt',()=>o.apply(this,arguments))}}
{const o=Jail.add;Jail.add=function(k,vic){const n=Jail.R().length,r=o.apply(this,arguments);if(Jail.R().length!==n||k==='murder'||k==='copkill')try{SR.crime(k,vic)}catch(e){console.warn('street',e)}return r}}
{const o=NPC.emit;NPC.emit=function(k){const r=o.apply(this,arguments);if(k==='shot')SR.act('shot');return r}}
/* shops */
{const o=Eco.buy;Eco.buy=function(b){const m=PD.money,r=o.apply(this,arguments);if(PD.money<m&&!b.own&&b.biz!=='vend')SR.shopped(SR.bkey(b),m-PD.money);return r}}
{const o=Int.order;Int.order=function(){const b=this.b,m=PD.money,r=o.apply(this,arguments);if(PD.money<m&&b&&!b.own)SR.shopped(SR.bkey(b),m-PD.money);return r}}
{const o=Deals.take;Deals.take=function(t){const m=PD.money,r=o.apply(this,arguments);if(PD.money<m&&t&&!t.own)SR.shopped(t.vid!=null?'v'+t.vid:SR.bkey(t),m-PD.money);return r}}
{const o=Vend.buy;Vend.buy=function(v){const m=PD.money,r=o.apply(this,arguments);if(PD.money<m)SR.shopped('v'+v.vid,m-PD.money);return r}}
{const o=Vend.price;Vend.price=function(v){const p=o.apply(this,arguments),l=SR.level(SR.at(v.x,v.y));return Math.max(1,Math.round(p*(l==='Popular'?.92:l==='Respected'?.96:l==='Hated'?1.12:l==='Disliked'?1.06:1)))}}
{const o=NPC.price;NPC.price=function(b,p){const r=o.apply(this,arguments);return Math.max(1,Math.round(r*SR.priceMul(b)))}}
/* a friendly price must never let you buy and sell back at a profit */
{const o=Eco.sellPrice;Eco.sellPrice=function(b,id){const px=o.apply(this,arguments);return SR.priceMul(b)<1&&BIZ[b.biz]&&BIZ[b.biz].s.includes(id)?Math.min(px,Math.max(1,Math.floor(this.price(b,id)*.9))):px}}
{const o=openShop;openShop=function(b){if(b&&SR.refuses(b)){const d=Dlg.d;if(state==='dlg')Dlg.close(true);if(state!=='play')show('play');toast('🚫 "Not you. I am not serving you." Your name is mud in '+SR.name(SR.siteOf(b))+'.');return}return o.apply(this,arguments)}}
{const o=drawShop;drawShop=function(){o.apply(this,arguments);try{const s=shopO&&!shopO.own&&SR.shopWord(shopO);if(s)$('shopM').textContent+='  ·  '+s}catch(e){}}}
/* helping yourself to a shop's stock while it is open */
{const o=openCont;openCont=function(box){const B=Int.b,was=box.done,r=o.apply(this,arguments);if(!was&&box.done&&box.k!=='fridge'&&B&&B.biz&&!B.own&&!B.ab&&Int.kpOn&&!(typeof worksAt==='function'&&worksAt(B)))SR.deed({b:5},'Helped yourself to a shop\'s stock',{cap:'loot',max:25});return r}}
/* people */
{const o=greeting;greeting=function(d){let r=o(d);try{if(d.type!=='crim'&&!d.story&&!(d.mem&&d.mem.hit)){const s=SR.greetLine(d);if(s)r=s+' '+r.replace("I've heard stories about you... ",'').replace("You're quite the hero around here! ",'')}}catch(e){console.warn('street',e)}return r}}
{const o=topNode;topNode=function(d){try{const no=SR.refusal(d);if(no)return no}catch(e){console.warn('street',e)}const n=o(d);try{if(d.type!=='crim'&&n&&n.c)SR.options(d,n)}catch(e){console.warn('street',e)}return n}}
{const o=NPC.prox;NPC.prox=function(d){try{
  if(d.type==='police'){if(SR.police(d))return}
  else if(d.type!=='crim'&&SR.plain(d)&&PD.heat<=0&&d.mode==='norm'&&!d.tkc&&!d.park){const dist=Math.hypot(Pl.x-d.x,Pl.y-d.y),l=dist<90?SR.level(SR.at(d.x,d.y)):'',cl=this.clock;
   if(dist>130)d.srn=0;
   else if(l==='Feared'&&dist<60&&(d.pers==='nervous'||d.pers==='shy')&&cl>(d.srf||0)){d.srf=cl+30;this.scare(d,Pl.x,Pl.y,'😨');return}
   else if(l&&l!=='Unknown'&&!d.srn&&d.r<(l==='Recognised'?.25:.55)){d.srn=1;d.face=this.fdir(Pl.x-d.x,Pl.y-d.y);d.emt=1.8;
    if(l==='Popular'||l==='Respected'){d.em='👋';if(cl>SR.shout&&(d.pers==='friendly'||d.pers==='helpful'||l==='Popular')){SR.shout=cl+25;SR.bubble(d,d,[SR.pick(['Hey, {n}!','Morning, {n}!','Alright, {n}?','Good to see you, {n}!'],d.id)])}}
    else d.em=l==='Known'||l==='Recognised'?'❗':l==='Feared'?'😟':'😒';return}}
 }catch(e){console.warn('street',e)}return o.apply(this,arguments)}}
/* officers elsewhere respond from further off where you have a bad name; your wanted level itself is unchanged */
{const o=NPC.report;NPC.report=function(x,y){const r=o.apply(this,arguments);try{if(SR.isBad(SR.level(SR.at(x,y))))for(const p of this.act)if(p.type==='police'&&p.mode!=='chase'&&Math.hypot(p.x-x,p.y-y)<1150)this.toward(p,x,y,'❗',20)}catch(e){}return r}}
/* the lost wallet in the world, and on the map while you are carrying it */
DR.lostw=function(g,o,t){if(o.done)return;const x=Math.round(o.x),y=Math.round(o.y),Q=(c,a,b,w,h)=>{g.fillStyle=c;g.fillRect(x+a,y+b,w,h)};Q('rgba(0,0,0,.3)',-4,0,9,2);Q('#111',-5,-6,10,7);Q('#7a4a24',-4,-5,8,5);Q('#5a3418',-4,-3,8,1);Q('#e0b840',1,-3,2,2);if(Math.sin(t*3)>.6)Q('#fff',3,-7,1,1)};
AC.lostw=o=>({n:'Something on the ground',a:[E_('Pick up wallet',()=>SR.takeWallet(o))]});
UIP.LEG.push(['wallet','Wallet owner','#d9a066']);
{const o=UIP.mapDyn;UIP.mapDyn=function(){const r=o.apply(this,arguments),w=SR.S().wallet,d=w&&NPC.all[w.owner];if(d){const p=d.on?d:(d.x?d:d.home&&{x:d.home.dx,y:d.home.dy});if(p)r.push({k:'wallet',x:p.x/TS,y:p.y/TS,n:'Wallet owner: '+d.name})}return r}}
{const o=FUI.draw;FUI.draw=function(){const st=this.tab==='street';o.apply(this,arguments);try{const T=$('fact'),b=document.createElement('button');b.className='bsm';b.textContent=(st?'● ':'')+'🏙 Street';b.onclick=()=>this.go('street');T.appendChild(b);if(st){const R=$('facb');R.innerHTML='';SR.draw(R)}}catch(e){console.warn('street',e)}}}
{const o=NPC.update;NPC.update=function(dt){const r=o.apply(this,arguments);try{if(state==='play')SR.tick(dt)}catch(e){console.warn('street',e)}return r}}
{const o=genWorld;genWorld=function(){SRS.S=SR.fresh();SR.cur=-1;SR.lost=null;SR.ctx=null;SR.t=0;SR.armT=0;SR.parkT=0;SR.shout=0;SR.gossip=30;SR.lostT=25;return o.apply(this,arguments)}}
