'use strict';
{ /* own scope so helper names cannot clash with other scripts */
/* ===== STORY CHAPTER 4: "FIGHTING BACK" (missions 40-52). Same engine as Chapters 1-3; helpers come from story.js, story-ch1..3. ===== */
ITEMS.ch4_crate={n:'Halcyon Crate',i:'📦',c:'#b0883a',type:'misc',max:4,d:'A sealed crate for a Halcyon customer.'};
ITEMS.ch4_vol2={n:'Lantern Plan, Volume 2',i:'📘',c:'#3a5a9a',type:'misc',max:1,d:'The missing second volume of Meridian\'s redevelopment plan.'};
ITEMS.ch4_copy={n:'Evidence Copy',i:'📄',c:'#d8d2bc',type:'misc',max:3,d:'A verified copy of the evidence against Cross, for a trusted contact.'};

/* ---------- helpers ---------- */
const C4=()=>{const f=Story.S.f;return f.ch4||(f.ch4={})};
const C3g=()=>Story.S.f.ch3||{};
const C2g=()=>Story.S.f.ch2||{};
const door=(i,l)=>{const b=World.blds[i];if(!b)return[];const[x,y]=bdoor(b);return[[x,y,l]]};
const faction=(id,n)=>{try{if(Fac.F&&Fac.F[id])Fac.add(id,n,'Chapter 4',true)}catch(e){}};
const frep=id=>{try{return Fac.rep(id)}catch(e){return 0}};
const rep=n=>{PD.rep=Math.max(-100,Math.min(100,PD.rep+n))};
const HOMES=['House','Cabin','Apartments','Farmhouse'];
const isShop=b=>b.kp&&b.biz&&['grocery','hardware','clothing','repair','petrol','restaurant'].includes(b.biz);
const props=(bi,list)=>bi>=0?list.map(([id,name,label])=>({id,bi,name,label})):[];
Object.assign(IO.qpsty,{tbl:'desk',wmap:'papers',sup:'box',sgn:'desk',crl:'papers',env:'papers',fol:'case',apl:'cabinet',cal2:'desk',pay:'papers',sto1:'locker',sto2:'box',gsk:'locker',prs:'papers',pst:'desk'});
/* a story building is never closed or locked: the story must always be able to get you in */
const openUp=b=>{if(b&&(b.lock||b.closed||b.pwr||(b.hrs&&!NPC.open(b)))){b.lock=0;b.closed=0;b.pwr=0;b.hrs=[0,24]}};
const hqB=()=>{const C=C4();let b=World.blds[C.hq];if(!b){const f=Story.S.f.shop15;b=World.blds[f]||Story.far(isShop,10,60);C.hq=Story.bIdx(b)}openUp(b);return b};
const office2=ex=>Story.office(14,75,[hqB(),World.blds[C3g().hq]].concat(ex||[]).filter(Boolean));
const place=(key,name,b,used)=>Story.npcAt(key,name,null,Story.spreadAt(b,used));
const at=(i)=>World.blds[i];
const H4=(key,fn,fallback)=>{const o=Story.T[key];Story.T[key]=function(d,m,M,S){const id=m?m.id:0;if(id>=40&&id<=52){const r=fn.call(this,id,d,m,M,S,C4());if(r)return r}return o?o.apply(this,arguments):wd(fallback||'"Hello."',lv)}};
const cv=(nodes,done)=>Story.convo(nodes,'n0',done);
const hqPlace=(keys,names)=>{const b=hqB(),u=[];keys.forEach((k,i)=>{place(k,names[i],b,u)})};
const nameOf=k=>({maya:'Maya',noah:'Noah Reyes',park:'Det. Lena Park',whit:'Gareth Whitcombe',imani:'Imani Okafor',rosa:'Rosa',gus:'Gus',ellis:'Ellis Rourke'}[k]||k);

/* ===================== dialogue ===================== */
/* ---- Maya ---- */
H4('maya',(id,d,m,M,S,C)=>{const c3=C3g(),c2=C2g();
 if(id===40){
  if(!(M.tN&&M.tL))return wd('"Talk to Noah and Lena first. I want you to hear what they have to say."',lv);
  if(M.dec)return wd('"Then it is decided. Let us get started."',lv);
  return cv({n0:['Maya has not slept. A mug of tea sits cold beside her.\n"The safe house is gone. Someone was watching it, and by dawn the door had been kicked in. Noah\'s office burned. Lena has no badge. And Cross gave you until tomorrow."\nShe looks at each of you.\n"So. We can run, or we can finish this. How do we do it?"',[['Fight openly. Build an alliance and let the city see it','a'],['Fight quietly. Collect proof until nobody can deny it','b'],['Both. Allies first, then the proof','c']]],
   a:['"Loud. Visible. I like it." She nods slowly.\n"Cross has always counted on people being afraid and alone. If the factions, the shopkeepers and the neighbours stand together, he cannot buy all of them."',[['Then we need a place to meet','done',()=>{C.plan='open'}]]],
   b:['"Careful. That is how my father would have done it." She almost smiles.\n"Evidence that cannot be argued with. Then we release it all at once."',[['Then we need a place to meet','done',()=>{C.plan='quiet'}]]],
   c:['"Ambitious." She raises an eyebrow.\n"Allies first, proof second, then both at once. It is the hardest way. It is also the only way that wins."',[['Then we need a place to meet','done',()=>{C.plan='both'}]]]},()=>{M.dec=1;Story.mk('maya',0)})}
 if(id===41){
  if(!M.m1)return cv({n0:['Maya is waiting at the door of the old shop, a ring of keys in her hand.\n"Hartmann & Daughter. It has been dark for fourteen months. I never had the courage to open it. But it is quiet, it is mine, and Cross\'s people do not look twice at a dead shop."',[['It is perfect','n1'],['Is it safe?','n2']]],
    n1:['"Dad would hate how I am using it. And he would love it." She hands you a key.\n"Look inside. There is a table, a wall for maps, boxes of supplies. Help me set it up."',[['Let us make it a base','done']]],
    n2:['"No place is. But nobody is watching a closed shop, and there are two exits." She gives you a key.\n"Help me set it up."',[['Let us make it a base','done']]]},()=>{M.m1=1});
  return wd((M.pf||0)>=3?'"Noah and Lena are on their way."':'"The table, the map and the boxes. Three things and we have a base."',lv)}
 if(id===42){
  if(!M.br)return cv({n0:['Maya has pinned a handwritten list to the wall.\n"People who owe us nothing, and who might help anyway. Rosa. Walt Brennan. Kit, who runs deliveries. Tess, who has a sick child and a lot of neighbours. Go and ask. Some will say yes. Some will not. Do not push."',[['I will ask each of them','done']]]},()=>{M.br=1;Story.mk('maya',0)});
  return wd('"Rosa, Walt, Kit and Tess. They are on your map."',lv)}
 if(id===43){
  if(!(M.mA&&M.mB))return wd('"Listen to both of them first. Then tell me what you think."',lv);
  if(M.stance)return wd('"We will see if it works."',lv);
  return cv({n0:['Whitcombe wants contracts, and Imani wants guarantees. Neither trusts the other, and both are looking at you.\nMaya leans in and murmurs, "They are waiting for you to say something. What do you want to do?"',[['Back Halcyon: jobs and money first','a'],['Back Hearth: people first','b'],['Make both compromise','c']]],
   a:['You tell them jobs come first. Whitcombe nods, satisfied. Imani\'s jaw tightens.\n"Remember this," she says quietly.',[['It is the practical choice','done',()=>{C.stance='hal';faction('halcyon',3);faction('hearth',-3)}]]],
   b:['You tell them people come first. Imani smiles. Whitcombe stares at the table.\n"Idealists," he mutters.',[['It is the right choice','done',()=>{C.stance='hearth';faction('hearth',3);faction('halcyon',-3)}]]],
   c:['You tell them neither wins unless both give something up. For a moment, nobody speaks. Then Whitcombe laughs, short and dry.\n"Fine. Name your terms."',[['Let us find them','done',()=>{C.stance='both';faction('hearth',1);faction('halcyon',1)}]]]},()=>{M.stance=1;Story.mk('maya',0)})}
 if(id===49){
  if(!M.gusDone)return wd('"Talk to Gus. Hear him out. Then come back."',lv);
  if(M.rep)return wd('"We will see how it plays out."',lv);
  const g=C.gusTrust;
  return cv({n0:['Maya listens with her arms crossed.\n'+(g==='trust'?'"You trusted him. After everything." She shakes her head. "I hope you are right."':g==='verify'?'"Trust but verify. That is the only way I could do it." She nods, grudgingly.':'"You did not trust him. Good. I could not have either." She pauses. "But we still used what he gave us."'),[['What matters is that it is true','done']]]},()=>{M.rep=1;Story.mk('maya',0)})}
 if(id===50){
  if(!M.intro)return cv({n0:['Maya shoves a phone at you. A headline fills the screen: LOCAL NEWCOMER LINKED TO WAREHOUSE ARSON.\n"They are saying you burned Noah\'s office. They are saying you paid witnesses. There are posters on three streets. Cross has stopped threatening and started lying."',[['Who is saying it?','n1']]],
   n1:['"A man named Dale Mercer, who claims he was your accomplice. People who loved you last week are looking at you strangely." She hands you a list.\n"Talk to the neighbours. See how bad it is. Then find where this came from."',[['I will find the source','done',()=>{rep(-8);toast('Your reputation drops: people believe the rumours.')}]]]},()=>{M.intro=1;Story.mk('maya',0)});
  return wd('"Find where this came from. Then we hit back."',lv)}
 if(id===52){
  if(M.mR)return wd('"We have a plan. Let us hold on to it."',lv);
  return cv({n0:['The shop is full. Maya stands by the wall map with a marker in her hand.\n"Everyone has a part. Noah publishes, Lena opens the case, the faction leaders hold the district, and I am going to get my neighbours out of the way. That leaves the last piece."',[['What is the last piece?','n1']]],
   n1:['"Cross. The man himself. We can expose him, or we can face him. If we only expose him, he disappears and rebuilds somewhere else. If we face him, we risk everything." She looks at you.\n"I will follow your lead. What is the plan?"',[['We expose him publicly. At the council vote','a'],['We face him in person. Alone, if we must','b'],['We protect the people first. Then we go after him','c']]],
   a:['"The council vote. Maximum audience. Maximum risk." She writes it on the map.\n"Then we get everyone to the council chamber, with the evidence in their hands."',[['Make it happen','done',()=>{C.finalPlan='council'}]]],
   b:['"Facing him." Her voice is quiet. "That is what I would want, if I am honest. But promise me you will not go alone."',[['I will not go alone','done',()=>{C.finalPlan='face'}]]],
   c:['"People first." She smiles for the first time in a week.\n"That is why I like working with you. Evacuations, shelter, food. The rest follows."',[['Then let us start there','done',()=>{C.finalPlan='protect'}]]]},()=>{M.mR=1;Story.mk('maya',0)})}
 return null});

/* ---- Noah ---- */
H4('noah',(id,d,m,M,S,C)=>{const c3=C3g();
 if(id===40){if(M.tN)return wd('"I am okay. Talk to Maya. She has been waiting."',lv);
  return cv({n0:['Noah is sitting on an overturned crate with a scorched laptop on his knees. His eyebrows are singed.\n"The office is gone. Three years of notes, two printers and a very good coffee machine. But I carried this out." He pats the laptop. "Everything we collected is on here."',[['Are you hurt?','n1']]],
   n1:['"Smoke. Ego. Nothing a few days will not fix." He lowers his voice.\n"The paper pulled the story. My editor will not return my calls. But I know a few people who still answer. If we can get the evidence to them, it will not matter what the paper does."'+(c3.noah===2?'\n"And I have not told anyone your name, as promised."':''),[['We will find a way','done',()=>{M.tN=1;Story.mk('noah',0)}]]]},()=>{})}
 if(id===41){if(M.tN)return wd('"This will do nicely."',lv);
  return cv({n0:['Noah walks around the shop, running a finger along a dusty shelf.\n"A closed shop. Nobody watches closed shops. I love it." He sets the laptop on the table.\n"Give me a week and a decent connection and I will turn this into a newsroom."',[['Welcome to the team','done']]]},()=>{M.tN=1;Story.mk('noah',0)})}
 if(id===45){if(M.nRead)return wd('"Volume two. We are getting closer."',lv);
  if(!M.fol)return wd('"Find that missing volume. It is the key to everything."',lv);
  return cv({n0:['Noah turns the pages without a word. A long silence.\n"Phase Two. The vote is rigged. Cross has the planning committee in his pocket, and one name appears over and over: Voss."',[['Councillor Voss?','n1']]],
   n1:['"Margaret Voss. Chair of the planning committee. She approves, he builds, and then they both pretend it was a coincidence." He closes the volume.\n"Find out how deep this goes."',[['I will find out','done']]]},()=>{M.nRead=1;Story.mk('noah',0)})}
 if(id===50){if(M.nTalk)return wd('"The rebuttal is going out. Thank you."',lv);
  if(!M.pf||M.pf<2||!M.mer)return wd('"Find the source of the smear first. Then we respond."',lv);
  return cv({n0:['Noah listens to the recording of Mercer\'s confession twice.\n"He was paid. Fifteen hundred, in cash. This is gold." He types furiously.\n"I will run a rebuttal tonight. And we need someone people trust to stand beside you."',[['Let us fix this','done']]]},()=>{M.nTalk=1;Story.mk('noah',0)})}
 if(id===51){
  if(!M.brief)return cv({n0:['Noah has put every document on the table in order, like cards in a game he intends to win.\n"This is it. Before I publish a single word, it all has to be verified. I will not print anything that can be torn down in an afternoon. Lena, Dana and Ellis each hold a piece. Get their confirmation."',[['I will bring you their word','done']]]},()=>{M.brief=1;Story.mk('noah',0)});
  if(S.step>=5&&!M.fin)return cv({n0:['Noah is staring at his phone.\n"Four thousand shares in an hour. The council has called an emergency session. Cross\'s lawyers are on the phone. Half of the district is thanking us and the other half is furious."',[['Which half is bigger?','n1']]],
    n1:['"We will know by tomorrow." He looks tired, and happy, and scared.\n"Whatever happens, this is the first time anyone has stopped Adrian Cross in public."',[['It is only the start','done']]]},()=>{M.fin=1;Story.mk('noah',0)});
  if(S.step===3&&M.sent&&!M.pub)return cv({n0:['Noah holds up three copies of the story, signed and verified.\n"Lena confirmed. Dana confirmed. Ellis confirmed. Three trusted contacts have their copies. There is one button left."',[['Press it','done']]]},()=>{M.pub=1;Story.mk('noah',0)});
  return wd(M.fin?'"Now we wait."':'"Keep going."',lv)}
 if(id===52){if(M.mN)return wd('"I will publish at dawn."',lv);
  return cv({n0:['Noah is typing at the table, fingers flying.\n"My part is simple. I publish. Everything we have, every name, every document. I will not stop, no matter who calls."',[['Whatever happens, do not stop','done']]]},()=>{M.mN=1;Story.mk('noah',0)})}
 return null},'"Keep your head down."');

/* ---- Lena ---- */
H4('park',(id,d,m,M,S,C)=>{const c2=C2g(),trust=c2.lena==='trust';
 if(id===40){if(M.tL)return wd('"Talk to Maya. She will want to hear from all of us."',lv);
  return cv({n0:['Lena is in a plain jacket with no badge on the lapel. She looks smaller without it.\n"Suspended. Pending an inquiry, which means nothing will happen to anyone but me." She almost smiles.\n"They will not let me near the case. But they cannot stop me from helping you."',[['What do you still have?','n1']]],
   n1:['"Friends. Notes. A key to my old locker that nobody remembered to take." She taps her pocket.\n"And one name I trust: Captain Okoye in internal affairs. She does not like Cross. She does not like corruption. She is not on anyone\'s payroll."'+(trust?'\n"You trusted me with everything. I will not forget that."':''),[['Thank you, Lena','done',()=>{M.tL=1;Story.mk('park',0)}]]]},()=>{})}
 if(id===41){if(M.tL)return wd('"Good place. I will keep my head down."',lv);
  return cv({n0:['Lena looks around the shop with a policeman\'s eyes: exits, windows, sightlines.\n"Two doors, one alley, a window that opens onto the roof. Not bad."',[['It is yours too','done']]]},()=>{M.tL=1;Story.mk('park',0)})}
 if(id===48){
  if(!M.brief)return cv({n0:['Lena spreads photocopies across the planning table.\n"Dunmore. Money in, patrols out. I can prove half of it with what we have. I need Captain Okoye to see it, and I need one more proof: Dunmore keeps a storage unit nobody has searched."'+(C.plan==='quiet'?'\n"You wanted proof. This is the best way to get it."':''),[['I will take the evidence to Okoye','n1']]],
   n1:['"She is at the station. Do not go through the front desk, ask for her by name. And remember: Dunmore is one man. Most of the people in that building are trying to do the right thing."',[['I will remember','done']]]},()=>{M.brief=1;Story.mk('park',0)});
  if(M.sto&&!M.rep)return cv({n0:['Lena reads the papers from the storage unit in silence, then folds them with great care.\n"This is the proof. Payment receipts, a burner phone, a list of cases he delayed." Her voice is steady, but her eyes are not.\n"Thank you. Okoye will open a formal inquiry tomorrow."',[['What happens to Dunmore?','n1']]],
   n1:['"He gets what is coming to him. Properly, with a lawyer and a record." She looks at you.\n"And if this works, I get my badge back."',[['You earned it','done',()=>{C.lenaBond=1;faction('police',2);rep(1)}]]]},()=>{M.rep=1;Story.mk('park',0)});
  return wd('"Okoye first. Then the storage unit."',lv)}
 if(id===51){if(!M.brief)return null;if(M.vLena)return wd('"It all checks out. Print it."',lv);
  return cv({n0:['Lena goes through the file line by line, a pencil behind her ear.\n"Every date, every signature, every payment. I cross-checked the receipts against the case files myself."',[['Can you confirm it?','n1']]],
   n1:['"I confirm it. Chain of custody, intact. Tell Noah I will stand behind every page."',[['Thank you, Lena','done',()=>{M.vLena=1;Story.mk('park',0)}]]]},()=>{})}
 if(id===52){if(M.mL)return wd('"I will have warrants ready."',lv);
  return cv({n0:['Lena has her old notebook open on the table.\n"My part: Okoye\'s inquiry. If we expose Dunmore and Voss on the same day, Cross loses his protection in one move. I can have warrants drawn up by morning, if the evidence holds."',[['It will hold','done']]]},()=>{M.mL=1;Story.mk('park',0)})}
 return null},'"My door is open."');

/* ---- the rival leaders: Whitcombe (Halcyon) and Imani (Hearth) ---- */
/* persuading a faction leader to come to the meeting: four ways to try, each with its own rule. After two failures the third try always works, so nobody gets stuck. Then, at the headquarters, each leader states what they want. */
const leader=(key,fid,sideKey,pitch,yesTxt)=>H4(key,(id,d,m,M,S,C)=>{
 if(id!==43)return null;const tag='att_'+key,fk='f_'+key;
 if(M.hqPhase){ /* the meeting itself */
  const flag=key==='whit'?'mA':'mB';if(M[flag])return wd('"I have said my piece."',lv);
  return key==='whit'?cv({n0:['Gareth Whitcombe has taken the best chair and is already tapping a pen on the table.\n"Let me be plain. Halcyon builds. We have eleven hundred people on payroll who cannot eat promises. If Cross falls, someone still has to build this district. I will help you, but I want contracts, and I want a guarantee that Hearth will not put a picket line in front of every loading dock."',[['What about the families who are evicted?','n1']]],
    n1:['"Evictions are Meridian\'s business, not ours. We hire the people who are left." He shrugs.\n"I am not heartless. I am practical."',[['Understood','done']]]},()=>{M[flag]=1;Story.mk('whit',0)}):
   cv({n0:['Imani Okafor sits at the end of the table with her hands folded.\n"I will not help anyone who treats the district like a contract. Hearth wants three things: no more forced evictions, a seat at every planning table, and a promise that nobody who stays in the district is left behind. Halcyon can build. But not over our heads."',[['That sounds fair to me','n1'],['Can you work with Halcyon?','n2']]],
    n1:['"Fair is rare. Thank you." She glances at Whitcombe. "I will believe it when it is written down."',[['It will be','done']]],
    n2:['"If they keep their word, yes. If not, we will be on every street corner before they pour a foundation."',[['I will keep both of you honest','done']]]},()=>{M[flag]=1;Story.mk('imani',0)})}
 if(M[tag])return wd('"I will be there."',lv);
 const low=frep(fid)<-10,fav=C2g().rival===sideKey,fails=M[fk]||0,sure=fails>=2;
 const ok=()=>{M[tag]=1;faction(fid,1);Story.mk(key,0)};
 const pay=()=>{if(sure||Eco.spend(100,'Donation to '+(key==='whit'?'Halcyon':'Hearth')))return true;return false};
 return cv({n0:[pitch+(low?'\n(Your standing with them is low.)':fav?'\n(You helped them before. It counts.)':''),[['Appeal to their interests','a'],['Remind them what you did for them','b'],['Offer a $100 donation','c'],['Be honest: we need you','d']]],
  a:['You lay out what they gain if Cross falls. They nod slowly, listening.',[['Continue',go=>(frep(fid)>=0||sure)?go('yes'):(M[fk]=(M[fk]||0)+1,go('no'))]]],
  b:['You remind them of what you did for them before.',[['Continue',go=>(fav||sure)?go('yes'):(M[fk]=(M[fk]||0)+1,go('no'))]]],
  c:['You hold out the money. They look at it for a long moment.',[['Continue',go=>pay()?go('yes'):(M[fk]=(M[fk]||0)+1,go('no'))]]],
  d:['You tell them the truth: you cannot do this without them.',[['Continue',go=>(frep(fid)>=-20||sure)?go('yes'):(M[fk]=(M[fk]||0)+1,go('no'))]]],
  yes:[yesTxt,[['Thank you','done',ok]]],
  no:['They shake their head.\n"Not convincing. Come back with a better reason."',[['I will try again','done']]]},()=>{})},'"Business is business."');
leader('whit','halcyon','hal','Gareth Whitcombe is waiting in his office, in the same sharp suit.\n"I hear you want a meeting. With them. With the Hearth people." He says the word like it tastes bad. "Why would I sit in a room with people who put placards in front of my loading docks?"','He studies you for a long moment.\n"Fine. I will come. But do not make me regret it."');
leader('imani','hearth','hearth','Imani Okafor is stacking cups behind a trestle table.\n"You want me to sit down with Halcyon? The same people who send their lawyers to evict people we feed?" She shakes her head. "Why would I do that?"','She sets down the cup and studies your face.\n"All right. I will come. But if they treat this as a game, I am walking out."');

/* ---- faction tasks and the pact (mission 44) ---- */
H4('whit',(id,d,m,M,S,C)=>{if(id!==44)return null;const need=frep('halcyon')<0?4:2;
 if(M.pact)return wd('"Pleasure doing business."',lv);
 if(M.hOK&&M.iOK)return pactConvo(M,C);
 if(!M.hTask)return cv({n0:['Whitcombe taps a stack of crates.\n"Trust, in my line of work, is delivered. I have '+need+' crates for '+need+' customers who are waiting. '+(need>2?'Your name does not carry much weight with me, so double the order.':'')+' Deliver them and I will believe you."',[['I will deliver them','done',()=>{M.hTask=1;M.hNeed=need;Story.give('ch4_crate',need);const u=[],t=[];for(let k=0;k<need;k++){const q=Story.pickB(x=>isShop(x)&&!u.includes(x),u);if(q){u.push(q);t.push(Story.bIdx(q))}}M.hTour=t;M.hVis={}}]]]},()=>{});
 if(!M.hDone)return wd('"The crates, remember. '+(M.hNeed||need)+' customers are waiting."',lv);
 return cv({n0:['"Every crate delivered, every customer happy. You are reliable. That is rarer than you think."',[['Will you join us?','done',()=>{M.hOK=1;faction('halcyon',2);Story.mk('whit',0)}]]]},()=>{});},'"Business."');
H4('imani',(id,d,m,M,S,C)=>{if(id!==44)return null;const need=frep('hearth')<0?4:2;
 if(M.pact)return wd('"We will keep our word."',lv);
 if(M.hOK&&M.iOK)return pactConvo(M,C);
 if(!M.iTask)return cv({n0:['Imani gestures at the long trestle table.\n"The community kitchen runs on goodwill. Today we are short of water. Bring me '+need+' bottles of Water. '+(need>2?'I know that is a lot, but trust has to be earned.':'')+' Then I will know you mean what you say."',[['I will bring the water','done',()=>{M.iTask=1;M.iNeed=need}]]]},()=>{});
 if(!M.iDone){if(Story.itemCount('water')<(M.iNeed||need))return wd('"Water, please. '+(M.iNeed||need)+' bottles. Pharmacies, groceries and petrol stations sell it."',lv);
  return cv({n0:['You hand over the water. Imani checks each bottle, then smiles.\n"Thank you. People will drink tonight because of you."',[['Will you join us?','done',()=>{for(let k=0;k<(M.iNeed||need);k++)Story.take('water');M.iDone=1;M.iOK=1;faction('hearth',2);Story.mk('imani',0)}]]]},()=>{})}
 return wd('"We will see you at the shop."',lv)},'"Hello."');
/* the pact itself: Maya, Whitcombe or Imani can run it, whoever you reach first, so it can never get stuck on one person */
const sealPact=(M,C)=>{M.pact=1;C.alliance=1;faction('halcyon',2);faction('hearth',2);rep(2);for(const k of['maya','whit','imani'])Story.mk(k,0)};
const pactConvo=(M,C)=>{const st=C.stance;
 return cv({n0:['Whitcombe and Imani sit at opposite ends of the planning table, a clear space of wood between them.\n'+(st==='hal'?'"Halcyon has the lead on construction," you say, and Imani looks at the ceiling.':st==='hearth'?'"Hearth has the final say on who stays," you say, and Whitcombe grimaces.':'"Neither side gets everything," you say, and both of them nod, reluctantly.')+'\nA single page lies on the table.\n"One page. No evictions without a hearing. No contracts without a public bid. Both of you sign, or neither does."',[['Whitcombe signs first','a'],['Imani signs first','b']]],
  a:['Whitcombe signs with a flourish. Imani reads the page twice before she adds her name.\n"Do not make me regret this," she says.',[['Thank you both','done',()=>sealPact(M,C)]]],
  b:['Imani signs in a clear, steady hand. Whitcombe looks at the page for a long time, then adds his own name.\n"If this goes wrong, it was your idea."',[['Thank you both','done',()=>sealPact(M,C)]]]},()=>{})};
H4('maya',(id,d,m,M,S,C)=>{if(id!==44)return null;
 if(M.pact)return wd('"It is done. They are with us."',lv);
 if(!(M.hOK&&M.iOK))return wd('"Whitcombe first, then Imani. Then we sign."',lv);
 return pactConvo(M,C)},'"Hello."');

/* ---- old contacts (mission 42) ---- */
const contact=(key,name,intro,yesTxt,noTxt,rule)=>H4(key,(id,d,m,M,S,C)=>{if(id!==42)return null;const tag='c_'+key;if(M[tag])return wd(C[key]==='yes'?'"Count me in."':'"I am sorry. I cannot."',lv);
 const mark=y=>()=>{M[tag]=1;C[key]=y?'yes':'no';if(y)C.allies=(C.allies|0)+1;Story.mk(key,0)};
 return cv({n0:[intro,[['Ask them straight','a'],['Remind them what you did for them','b'],['Offer $50','c']]],
  a:['You make your case plainly, and wait.',[['Continue',go=>rule.a?go('yes'):go('no')]]],
  b:['You remind them of what you did for them.',[['Continue',go=>rule.b?go('yes'):go('no')]]],
  c:['You hold out $50.',[['Continue',go=>Eco.spend(50,'Paid a contact: '+name)?go('yes'):go('broke')]]],
  yes:[yesTxt,[['Thank you','done',mark(true)]]],
  no:[noTxt,[['I understand','done',mark(false)]]],
  broke:['You reach for your wallet and find it too light.\n'+noTxt,[['I understand','done',mark(false)]]]},()=>{})},'"Hello."');
{const c3=()=>C3g(),c2=()=>C2g();
 contact('rosa','Rosa','Rosa looks up from her stall.\n"The ones with the posters and the speeches? Or the ones who actually do something?" She wipes her hands.\n"Ask."','"Free food for your base, and the back room if you need it. I owe you more than that."','"I cannot. Too many people depend on this stall."',{get a(){return true},get b(){return true}});
 contact('walt','Walt Brennan','Walt is leaning on a dead truck, chewing on nothing.\n"Meridian ran me out of a job I did for thirty years. You want my help? Give me a reason that is not a speech."','"Trucks, tools, and my back. Probably in that order. I am in."','"I am too old to start over. Find someone younger."',{get a(){return c2().bold!==1},get b(){return !!c2().truth}});
 contact('kit','Kit','Kit is balancing a stack of parcels on one hip.\n"I deliver to half the district. I hear things. But I have been burned by people who say they are going to fix stuff and then vanish."','"Fine. I will be your eyes on the street. You will not get a better runner."','"No. Last time I helped someone, I got a beating. I will pass."',{get a(){return c3().crowd==='protest'},get b(){return c3().crowd!=='out'}});
 contact('tess','Tess','Tess is carrying her child on one hip, a bag of groceries on the other.\n"Everyone who comes here wants something. What do you want?"','"A place for the neighbours to stay if it comes to that. And a pair of hands. Count me in."','"I have a sick child and no time. I am sorry."',{get a(){return c3().wit!=='pressed'},get b(){return c3().wit!=='pressed'||!!c2().truth}})};

/* ---- the missing file (mission 45): Priya ---- */
H4('priya',(id,d,m,M,S,C)=>{if(id!==45)return null;if(M.priya)return wd('"Find it before they do."',lv);
 return cv({n0:['Priya Raman is sitting on a bench with her lanyard in her pocket instead of round her neck.\n"I took a risk coming to find you. Volume Two of the Lantern Plan is gone from the archive. Someone signed it out three days ago, and the name on the sheet is not a real person."',[['Where was it last seen?','n1']]],
  n1:['"The archive office on the second floor. After that it went in a courier\'s bag. I do not know where. Check the sign-out sheet and the courier log." She hugs herself.\n"Please be quick. If Cross finds out I told you, I am finished."',[['I will find it','done']]]},()=>{M.priya=1;Story.mk('priya',0)})},'"Hello."');

/* ---- inside information (mission 46) ---- */
H4('clerk',(id,d,m,M,S,C)=>{if(id!==46)return null;if(M.clerk)return wd('"I did not tell you anything."',lv);
 return cv({n0:['The clerk lowers her voice to a whisper.\n"Every planning approval for Lantern goes through one desk. Councillor Voss. She signs, and it happens."',[['Who stamps them?','n1']]],
  n1:['"A building inspector named Bram Feld. He does as he is told. If you want to know how far it goes, ask him. And please, do not say my name."',[['Thank you','done']]]},()=>{M.clerk=1;Story.mk('clerk',0);Story.mk('insp',1)})},'"We are closed."');
H4('insp',(id,d,m,M,S,C)=>{if(id!==46||!M.clerk)return null;if(M.insp)return wd('"I have said too much."',lv);
 return cv({n0:['Bram Feld is a thin man with ink on his fingers, sweating through his shirt.\n"I stamp. That is what I do. I stamp what is put in front of me, and it has always been signed already. You think I like it?"',[['Who signs?','n1']]],
  n1:['"Voss. Councillor Margaret Voss. Three weeks before the vote she approved the whole Lantern plan, and the documents were backdated to look like a normal review. I kept copies. They are at the council office, in the approvals ledger."',[['Thank you, Bram','done']]]},()=>{M.insp=1;Story.mk('insp',0)})},'"Please go away."');
H4('voss',(id,d,m,M,S,C)=>{if(id!==46||!M.pf||M.pf<3)return null;if(M.vossDone)return wd('"We have nothing more to discuss."',lv);
 return cv({n0:['Councillor Margaret Voss is straightening a stack of papers that do not need straightening.\n"I do not know what you think you have found. The planning committee follows procedure. There is nothing improper."',[['I have your approval ledger','n1'],['I have the payment slip','n1']]],
  n1:['Her hand stops. She sits down very slowly.\n"What do you want?"',[['Resign, and testify against Cross','a'],['Vote no on Thursday and stay quiet','b'],['Nothing yet. I wanted you to know','c']]],
  a:['"You are asking me to end my career." Her voice is flat.\n"I will think about it. That is the most I can promise."',[['Think quickly','done',()=>{C.voss='resign'}]]],
  b:['"Vote no." She says it as if tasting it.\n"If I do, Cross will bury me. If I do not, you will bury me. I will let you know."',[['Do the right thing','done',()=>{C.voss='vote'}]]],
  c:['Her eyes narrow.\n"That is almost worse. You are letting me worry." She sets her jaw.\n"Fine. But do not expect me to be grateful."',[['I do not','done',()=>{C.voss='hold'}]]]},()=>{M.vossDone=1;Story.mk('voss',0)})},'"I have no time."');

/* nearest vehicle (parked, stolen or owned) to a point */
Story.vehNear=function(x,y,r){let best=null,bd=r||130;const chk=c=>{if(!c||c===Pl.veh)return;const q=Math.hypot(c.x-x,c.y-y);if(q<bd){bd=q;best=c}};try{for(const c of(Traf&&Traf.l||[]))if(c.k==='tcar'||c.k==='car')chk(c);for(const c of(typeof Own!=='undefined'&&Own.list?Own.list():[]))if(c.loc==='world')chk(c)}catch(e){}return best};
/* ---- the witness (mission 47) ---- */
H4('ellis',(id,d,m,M,S,C)=>{if(id===51&&M.brief){if(M.vEllis)return wd('"Print it. All of it."',lv);return cv({n0:['Ellis reads the page with his testimony. His hands are steady this time.\n"That is exactly what I said. Every word."',[['Will you put your name to it?','n1']]],n1:['"I will. If I am going to fall, I will fall telling the truth."',[['Thank you, Ellis','done',()=>{M.vEllis=1;Story.mk('ellis',0)}]]]},()=>{})}
 if(id!==47)return null;
 if(!M.agree)return cv({n0:['Ellis Rourke is feeding chickens when he sees you. He does not run this time.\n'+(C3g().wit==='pressed'?'"You again. The one who threatened me." He looks at the ground.\n"But I have thought about it."':'"I heard about the fire. About the story. About Noah\'s office." He swallows.\n"I have been hiding long enough."')+'\n"I will testify. In person, on the record. But not here. Somewhere safe. Somewhere Cross\'s people will not see."',[['Walk with me to the headquarters. I will keep you safe','done']]]},()=>{M.agree=1;Story.mk('ellis',0)});
 if(M.follow&&!M.test){
  if(M.ride)return wd('"I am in the car. Get in and drive. Quickly."',lv);
  if(Story.vehNear(d.x,d.y,140))return cv({n0:['Ellis glances at the vehicle parked close by.\n"We could drive. Faster than walking, and harder for them to catch us."',[['Get in the car','done',()=>{M.ride=1;M.drove=0;M.rideT=M.t||0;toast('Ellis gets into the car. Get into the driver\'s seat and drive to the headquarters.')}],['I will walk you there','done']]]},()=>{});
  return wd('"Keep moving. Do not look back. If you can find a car, I would rather ride."',lv)}
 if(M.arrived&&!M.test)return cv({n0:['Ellis sits at the planning table with his hands on his knees. Maya brings him tea.\n"I signed off on the books for forty-one buildings. I knew it was wrong. I told myself it was just paperwork."',[['Tell us everything','n1']]],
  n1:['"Cross never told me anything directly. Everything came through Voss. Every payment, every instruction. I kept copies, and I will swear to every one of them." He takes a breath.\n"I want my name on this. If I am going to fall, I want to fall telling the truth."',[['Thank you, Ellis','done']]]},()=>{M.test=1;Story.mk('ellis',0)});
 return wd('"Please. Let us go."',lv)},'"Go away."');

/* ---- the police deal (mission 48): Okoye ---- */
H4('okoye',(id,d,m,M,S,C)=>{if(id!==48||!M.brief)return null;if(M.okoye)return wd('"I will open the inquiry tomorrow."',lv);
 return cv({n0:['Captain Okoye is a broad, quiet woman with a notepad she never seems to need.\n"Detective Park sent you. Good. I have been waiting for someone brave enough to bring me this."\nShe flips through the copies without expression.',[['Is the whole department in on it?','n1']]],
  n1:['"No." She says it flatly. "Dunmore is a bad apple, and I have been watching him for months. Four hundred officers in this city, and perhaps three of them are for sale. The rest are trying to keep people safe, and they are exhausted."\nShe closes the folder.\n"I need one more piece. Dunmore\'s storage unit. Get it, and I can act."',[['I will get it','done',()=>{faction('police',1)}]]]},()=>{M.okoye=1;Story.mk('okoye',0)})},'"Move along."');

/* ---- the betrayer returns (mission 49): Gus ---- */
H4('gus',(id,d,m,M,S,C)=>{if(id!==49)return null;
 if(M.gusDone)return wd('"I hope it helps."',lv);
 const g=C2g().gus,spy=!!C3g().gusSpy;
 return cv({n0:['Gus is sitting at the back of the room, hat in his hands, a coffee going cold.\n'+(g==='angry'?'"I did not think you would come." He does not meet your eyes.':g==='turn'?'"You gave me a way out. I took it, and I have been feeding them nonsense ever since."':'"I told you I would make it right."')+(spy?'\n"I kept calling the number, like I promised. And last week, they gave me something."':'\n"I have something. I am not sure it is enough to make up for what I did."')+'\n"Cross\'s courier schedule. Where his private papers move, and when. It is all in a locker at the bus depot. I have the key."',[['Why are you telling me?','n1'],['Why should I trust you?','n2']]],
  n1:['"Because I watched what they did to Maya. Because I am tired of being a coward." He turns his hat over and over.\n"I cannot undo what I did. But I can do this."',[['Decide','dec']]],
  n2:['"You should not. I would not." He almost laughs.\n"But the schedule is real. You can check it yourself."',[['Decide','dec']]],
  dec:['Gus holds out a small brass key. His hand shakes.',[['I trust you. Thank you','a',()=>{C.gusTrust='trust';rep(0)}],['I will check it first. Then I will decide','b',()=>{C.gusTrust='verify'}],['I do not trust you. But I will take the key','c',()=>{C.gusTrust='refuse'}]]],
  a:['Gus closes his eyes for a second.\n"Thank you. You will not regret it. I swear."',[['Where is the locker?','done']]],
  b:['"Fair." Gus nods. "That is all I can ask."',[['Where is the locker?','done']]],
  c:['"That is fair too." He lays the key in your palm.\n"I will be here if you change your mind."',[['Where is the locker?','done']]]},()=>{M.gusDone=1;Story.mk('gus',0)})},'"Hello."');

/* ---- cross strikes back (mission 50) ---- */
for(const k of['r1','r2','r3'])H4(k,(id,d,m,M,S,C)=>{if(id!==50||!M.intro)return null;const tag='t_'+k;if(M[tag])return wd('"I do not know what to think."',lv);
 const L={r1:'A shopkeeper turns his sign to CLOSED when he sees you.\n"They say you set that fire. They say you took money. I do not know what is true any more."',r2:'A woman holding a toddler crosses to the other side of the street. Then she crosses back.\n"I am sorry. Someone told me you were dangerous. But you helped Tess\'s boy, did you not?"',r3:'A boy who sells newspapers leans against a wall.\n"There are posters of you on Fifth. I think they are lying. But a lot of people believe them."'}[k];
 return cv({n0:[L,[['I did not do it. I will prove it','done']]]},()=>{M[tag]=1;M.heard=(M.heard||0)+1;Story.mk(k,0)})},'"Hello."');
H4('mercer',(id,d,m,M,S,C)=>{if(id!==50)return null;if(M.mer)return wd('"I want out of this."',lv);if((M.pf||0)<2)return wd('"I have nothing to say to you."',lv);
 return cv({n0:['Dale Mercer is a puffy man in an ill-fitting shirt who cannot look at you.\n"You are the one from the posters." He tries to laugh and does not manage it.\n"I do not know you. I never did."',[['I have the payment slip. $1,500, in cash','n1']]],
  n1:['His face drains.\n"Fifteen hundred. A man in a good coat. He said all I had to do was repeat a story, and nobody would ever check." He sits on a crate.\n"I have a daughter. I needed the money."',[['Tell it again, on the record','n2']]],
  n2:['He pulls out a phone with shaking hands. You press record. He tells the whole story: who paid him, what he was told to say, and that none of it was true.\n"Please. Make them stop."',[['I will make them stop','done',()=>{Story.give('ch4_copy',1)}]]]},()=>{M.mer=1;Story.mk('mercer',0)})},'"Go away."');

/* ---- the public leak (mission 51) ---- */
H4('dana',(id,d,m,M,S,C)=>{if(id!==51||!M.brief)return null;if(M.vDana)return wd('"It is all true. Print it."',lv);
 return cv({n0:['Dana puts her notebook on the counter beside the laundry.\n"Noah wants me to confirm it. Fine." She turns to the pages she marked.\n"These are the payments, these are the names. I wrote them down the day I quit. Every word is mine."',[['Thank you, Dana','done']]]},()=>{M.vDana=1;Story.mk('dana',0)})},'"Not here."');
H4('okoye',(id,d,m,M,S,C)=>{if(id!==51)return null;if(!M.news)return wd('"Not yet."',lv);if(M.rOk)return wd('"We will see what the evidence says."',lv);
 return cv({n0:['Okoye is standing in the doorway of the station with a stack of reporters behind her.\n"The inquiry is public as of this morning. Dunmore has been suspended and I have asked the council to delay the vote. The evidence holds. Thank you."',[['Thank you, Captain','done']]]},()=>{M.rOk=1;M.react=(M.react||0)+1;Story.mk('okoye',0)})},'"Move along."');
H4('res',(id,d,m,M,S,C)=>{if(id!==51||!M.news)return null;if(M.rRes)return wd('"God bless you."',lv);
 return cv({n0:['Mr. Abel is standing on his step with the newspaper in both hands.\n"They are saying it is true. All of it. I did not sleep last night. Then I read this and I cried." He folds the paper carefully.\n"I thought nobody was coming."',[['People are coming','done']]]},()=>{M.rRes=1;M.react=(M.react||0)+1;Story.mk('res',0)})},'"Hello."');
H4('rosa',(id,d,m,M,S,C)=>{if(id===42)return null;if(id===51&&M.news){if(M.rRosa)return wd('"Eat. You look tired."',lv);return cv({n0:['Rosa has a copy of the paper taped to her stall.\n"Half my customers are cheering, and the other half are asking if the rent will go up. And one man said he will stop buying from me because I am \'political\'." She laughs.\n"I am a woman who sells bread. I am political now."',[['I am sorry','done']]]},()=>{M.rRosa=1;M.react=(M.react||0)+1;Story.mk('rosa',0)})}
 if(id===52){if(M.mRo)return wd('"I will have the shelter ready."',lv);return cv({n0:['Rosa is already packing boxes into a trolley.\n"My part is food and blankets. If the neighbours need somewhere to sleep, I am not letting anyone go cold."',[['Thank you, Rosa','done']]]},()=>{M.mRo=1;Story.mk('rosa',0)})}
 return null},'"Hello."');

/* ---- the final plan (mission 52): roles for the leaders and Gus ---- */
H4('whit',(id,d,m,M,S,C)=>{if(id!==52)return null;if(M.mW)return wd('"My trucks will be ready."',lv);
 return cv({n0:['Whitcombe is checking his watch with practised impatience.\n"My part: logistics. Trucks, drivers, evacuation routes. I will have the district moved by the time the council vote begins, if anyone wants to leave."'+(C.alliance?'':'\nHe pauses. "Provided the Hearth people do not make a scene."'),[['Thank you, Gareth','done']]]},()=>{M.mW=1;Story.mk('whit',0)})},'"Business."');
H4('imani',(id,d,m,M,S,C)=>{if(id!==52)return null;if(M.mI)return wd('"We will be there."',lv);
 return cv({n0:['Imani is writing names on a clipboard.\n"My part: people. Four hundred of them will be at the council chamber by noon, with signs and with their voices. Peaceful. Loud. Hard to ignore."',[['Thank you, Imani','done']]]},()=>{M.mI=1;Story.mk('imani',0)})},'"Hello."');
H4('gus',(id,d,m,M,S,C)=>{if(id!==52)return null;if(M.mG)return wd('"I will do what you asked."',lv);const g=C.gusTrust;
 return cv({n0:[g==='refuse'?'Gus is standing at the back of the room, uninvited, ready to leave.\n"I know you do not trust me. But if you want me gone, say so."':'Gus is holding his hat, shuffling near the door.\n"I have a part, if you want me to have one."',[['Stay by the door. Watch for Cross\'s people','a'],['Go. We do not need you','b']]],
   a:['"I can do that." He straightens.',[['Thank you','done',()=>{C.gusRole='guard'}]]],
   b:['He nods and puts on his hat.\n"I understand. Good luck."',[['Goodbye, Gus','done',()=>{C.gusRole='out'}]]]},()=>{M.mG=1;Story.mk('gus',0)})},'"Hello."');

/* ---- Cross, at the very end of the chapter ---- */
H4('cross',(id,d,m,M,S,C)=>{if(id!==52)return null;if(M.cr)return wd('"Midnight."',lv);
 return cv({n0:['The door opens without a knock, and the shop goes completely silent.\nAdrian Cross walks in alone, in the same charcoal suit, no guards, no folder. He looks at the map, the table, the faces.\n"What a charming little operation."',[['You should not be here','n1']]],
  n1:['"I came to say one thing." He lays a single card on the planning table. A plain white card.\n"The council vote has moved. Midnight tonight, at the Lantern site, in a room I built. Everyone who matters will be there. Come, and bring everything you have, and I will listen. Do not come, and I will finish this my way."\nHe turns at the door.\n"I do admire how far you got. Truly."',[['Midnight','done']]]},()=>{M.cr=1;Story.mk('cross',0)})},'"..."');

/* ===================== the chapter ===================== */
Story.A4=[
{id:40,n:'Starting Over',d:'The safe house is gone, the newspaper office is ash and Cross has given you until tomorrow. Your allies are waiting.',
 start(M){const S=Story.S;S.f.ch4=S.f.ch4||{};const rv=Story.spot(260,420);M.rv=rv;S.pos.rv=rv;const u=[rv];Story.npcAt('maya','Maya',null,Story.nearSq(rv,u,0),0);Story.npcAt('noah','Noah Reyes',null,Story.nearSq(rv,u,3),0);Story.npcAt('park','Det. Lena Park',null,Story.nearSq(rv,u,6),0);Story.mk('maya',0);Story.mk('noah',1);Story.mk('park',1)},
 steps:[{t:'Go to the meeting spot Maya sent you',h:'Follow the marker. Maya, Noah and Lena are waiting there',tgt:()=>{const r=Story.S.m.rv;return r?[[r.x,r.y,'Meeting spot']]:[]},ok:M=>Math.hypot(M.rv.x-plx(),M.rv.y-ply())<130},
  {t:'Talk to Noah and Lena',h:'Press E on Noah and on Lena (marked with ❗). Hear what happened to them',pg:M=>((M.tN?1:0)+(M.tL?1:0))+'/2',tgt:()=>{const a=[],M=Story.S.m,P=Story.S.pos;if(!M.tN&&Story.has('noah')&&P.noah)a.push([P.noah.x,P.noah.y,'Noah']);if(!M.tL&&Story.has('park')&&P.park)a.push([P.park.x,P.park.y,'Lena']);return a},ok:M=>(!!M.tN||!Story.has('noah'))&&(!!M.tL||!Story.has('park'))},
  {t:'Talk to Maya and decide what to do next',h:'Press E on Maya. Choose how you will fight Cross: openly, quietly or both',tgt:Story.pos2('maya','Maya'),on:M=>Story.mk('maya',1),ok:M=>!!M.dec||!Story.has('maya')}],
 fin(M){Story.mk('maya',0);Story.mk('noah',0);Story.mk('park',0)},
 reward:{$:100,rep:1},end:'The safe house is gone, but the people are not. Maya, Noah and Lena are still standing, and you have chosen how to fight. Cross wants you scared and alone. For the first time since you arrived in this city, you are neither.'},
{id:41,n:'New Headquarters',d:'You need somewhere to meet, plan and keep the evidence safe. Maya has an idea.',
 start(M){const b=hqB();M.bi=Story.bIdx(b);if(b)b.lock=0;M.props=props(M.bi,[['tbl','Planning table','Set up the planning table'],['wmap','Wall map','Pin up the city map'],['sup','Supply boxes','Unpack the supplies']]);Story.npcAt('maya','Maya',null,Story.spreadAt(b,[]),0);Story.mk('maya',1);Story.mk('noah',0);Story.mk('park',0)},
 use(p,M){if(p.id==='tbl')return{t:'Planning Table',x:'A solid wooden table with a hundred years of coffee rings. You sweep the dust off and spread out the first documents. It already feels like a command post.'};
  if(p.id==='wmap')return{t:'Wall Map',x:'A big paper map of the city. You pin it to the wall and mark Meridian\'s forty-one buildings in red. The Lantern outline looks like a bruise on the east side.'};
  return{t:'Supply Boxes',x:'Old radios, spare batteries, a first-aid kit and a half-finished sign: HARTMANN & DAUGHTER, EST. 1991. Maya\'s father kept everything. You set the first-aid kit on the shelf.'}},
 steps:[{t:"Go to Maya's family shop: she has the keys",h:'Follow the marker to the old shop. Maya is waiting at the door',tgt:Story.pos2('maya','Maya'),ok:M=>Story.near('maya',100)||!Story.has('maya')},
  {t:'Talk to Maya about using the shop',h:'Press E on Maya (the ❗)',tgt:Story.pos2('maya','Maya'),ok:M=>!!M.m1||!Story.has('maya')},
  {t:'Set up the headquarters',h:'Go inside (E at the door). Press E on the glowing planning table, wall map and supply boxes',pg:M=>Math.min(3,M.pf||0)+'/3',tgt:()=>door(Story.S.m.bi,'New headquarters'),ok:M=>!(M.props||[]).length||(M.pf||0)>=3},
  {t:'Welcome Noah and Lena to the headquarters',h:'Noah and Lena arrive at the door. Press E on each of them (you can talk to them inside, too)',pg:M=>((M.tN?1:0)+(M.tL?1:0))+'/2',tgt:()=>{const a=[],M=Story.S.m,P=Story.S.pos;if(!M.tN&&Story.has('noah')&&P.noah)a.push([P.noah.x,P.noah.y,'Noah']);if(!M.tL&&Story.has('park')&&P.park)a.push([P.park.x,P.park.y,'Lena']);return a},on:M=>{const b=hqB(),u=[Story.S.pos.maya].filter(Boolean);Story.npcAt('noah','Noah Reyes',null,Story.spreadAt(b,u),0);Story.npcAt('park','Det. Lena Park',null,Story.spreadAt(b,u),0);Story.mk('noah',1);Story.mk('park',1);Story.mk('maya',0)},ok:M=>(!!M.tN||!Story.has('noah'))&&(!!M.tL||!Story.has('park'))}],
 fin(M){const b=hqB();if(b){b.hn='Hartmann & Daughter (HQ)';b.lock=0}C4().hqDone=1;for(const k of['maya','noah','park'])Story.mk(k,0)},
 reward:{$:80,rep:1},end:'A dead shop with a dusty sign is now the headquarters of everyone who will not let Cross win. It has a table, a map, a lot of tea and a family\'s memory on every shelf. It is yours as long as you need it.'},
{id:42,n:'Old Contacts',d:'You cannot do this alone. Time to ask the people you have met along the way. Some will say yes. Some will not.',
 start(M){const u=[],t=[];for(let k=0;k<4;k++){const q=Story.pickB(x=>isShop(x)&&!u.includes(x),u);if(q){u.push(q);t.push(Story.bIdx(q))}}M.cb=t;const us=[];['rosa','walt','kit','tess'].forEach((k,i)=>{const b=World.blds[t[i]];place(k,['Rosa','Walt Brennan','Kit','Tess'][i],b,us);Story.mk(k,0)});Story.npcAt('maya','Maya',null,Story.spreadAt(hqB(),[]),0);Story.mk('maya',1);C4().allies=0},
 steps:[{t:"Hear Maya's list of people to ask",h:'Press E on Maya at the headquarters (the ❗)',tgt:Story.pos2('maya','Maya'),ok:M=>!!M.br||!Story.has('maya')},
  {t:'Ask Rosa, Walt, Kit and Tess for help',h:'Visit the four marked people. Press E on each: ask them straight, remind them of what you did for them, or offer $50. Some will refuse',pg:M=>['rosa','walt','kit','tess'].filter(k=>M['c_'+k]).length+'/4',on:M=>['rosa','walt','kit','tess'].forEach(k=>Story.mk(k,1)),tgt:()=>{const a=[],M=Story.S.m,P=Story.S.pos,L={rosa:'Rosa',walt:'Walt',kit:'Kit',tess:'Tess'};for(const k of['rosa','walt','kit','tess'])if(!M['c_'+k]&&P[k]&&Story.has(k))a.push([P[k].x,P[k].y,L[k]]);return a},ok:M=>['rosa','walt','kit','tess'].every(k=>M['c_'+k]||!Story.has(k))}],
 fin(M){for(const k of['rosa','walt','kit','tess'])Story.drop(k);Story.mk('maya',0)},
 reward:{$:100,rep:1},end:'You asked four people for help. Not all of them said yes, and that is fine. The ones who did will remember who asked, and the ones who did not may yet change their minds.'},
{id:43,n:'The Faction Leaders',d:'Halcyon and Hearth want opposite things. You need them in one room.',
 start(M){const H=Fac.F&&Fac.F.halcyon,I=Fac.F&&Fac.F.hearth,hb=(H&&H.hq)||Story.office(10,60),ib=(I&&I.hq)||Story.far(isShop,10,60,[hb]);M.hb=Story.bIdx(hb);M.ib=Story.bIdx(ib);const u=[];place('whit','Gareth Whitcombe',hb,u);place('imani','Imani Okafor',ib,u);Story.mk('whit',1);Story.mk('imani',0);Story.mk('maya',0)},
 steps:[{t:'Persuade Gareth Whitcombe (Halcyon) to attend a meeting',h:'Go to the marked office and press E on Whitcombe. Choose how to persuade him. If one way does not work, try another',tgt:Story.pos2('whit','Whitcombe'),ok:M=>!!M.att_whit||!Story.has('whit')},
  {t:'Persuade Imani Okafor (Hearth) to attend',h:'Go to the marked place and press E on Imani. Choose how to persuade her',tgt:Story.pos2('imani','Imani'),on:M=>{Story.mk('imani',1);Story.mk('whit',0)},ok:M=>!!M.att_imani||!Story.has('imani')},
  {t:'Go back to the headquarters: the meeting is about to start',h:'Walk to the headquarters. Both leaders will be waiting at the door',tgt:()=>door(C4().hq,'Headquarters'),on:M=>{Story.mk('imani',0);const b=hqB(),u=[];place('whit','Gareth Whitcombe',b,u);place('imani','Imani Okafor',b,u);Story.npcAt('maya','Maya',null,Story.spreadAt(b,u),0);M.hqPhase=1},ok:M=>Story.atDoor(hqB(),110)||!Story.has('whit')},
  {t:'Hear what Whitcombe and Imani want',h:'Press E on Whitcombe and on Imani (marked with ❗). Listen to both sides',pg:M=>((M.mA?1:0)+(M.mB?1:0))+'/2',tgt:()=>{const a=[],M=Story.S.m,P=Story.S.pos;if(!M.mA&&P.whit&&Story.has('whit'))a.push([P.whit.x,P.whit.y,'Whitcombe']);if(!M.mB&&P.imani&&Story.has('imani'))a.push([P.imani.x,P.imani.y,'Imani']);return a},on:M=>{Story.mk('whit',1);Story.mk('imani',1)},ok:M=>(!!M.mA||!Story.has('whit'))&&(!!M.mB||!Story.has('imani'))},
  {t:'Decide where you stand: talk to Maya',h:'Press E on Maya. Choose: back Halcyon, back Hearth, or make both compromise',tgt:Story.pos2('maya','Maya'),on:M=>{Story.mk('whit',0);Story.mk('imani',0);Story.mk('maya',1)},ok:M=>!!M.stance||!Story.has('maya')}],
 fin(M){Story.mk('whit',0);Story.mk('imani',0);Story.mk('maya',0)},
 reward:{$:120,rep:1},end:'It took a donation, a favour or an honest speech to get them into one room, and then a very uncomfortable hour to keep them there. Whitcombe wants contracts, and Imani wants guarantees. Neither will forget which side you leaned toward.'},
{id:44,n:'An Unlikely Alliance',d:'Both leaders are willing to listen. Now prove that you can be trusted by both.',
 start(M){const H=Fac.F&&Fac.F.halcyon,I=Fac.F&&Fac.F.hearth,hb=(H&&H.hq)||Story.office(10,60),ib=(I&&I.hq)||Story.far(isShop,10,60,[hb]);M.hb=Story.bIdx(hb);M.ib=Story.bIdx(ib);const u=[];place('whit','Gareth Whitcombe',hb,u);place('imani','Imani Okafor',ib,u);Story.mk('whit',1);Story.mk('imani',0);Story.mk('maya',0);M.hVis={}},
 steps:[{t:"Take on Halcyon's delivery test",h:'Press E on Whitcombe at his office and accept his crates. The harder you have made it with Halcyon, the more crates he asks for',tgt:Story.pos2('whit','Whitcombe'),ok:M=>!!M.hTask||!Story.has('whit')},
  {t:'Deliver the Halcyon crates',h:'Walk to each marked shop. Each crate is delivered when you arrive',pg:M=>Object.keys(M.hVis||{}).length+'/'+((M.hTour||[]).length),tgt:()=>Story.pts(Story.S.m.hTour,Story.S.m.hVis,'Deliver crate'),ok:M=>{if(!M.hTask)return true;const r=Story.visit(M.hTour,M.hVis,52,'Crate delivered. The owner signs without a word.');if(r){while(Story.take('ch4_crate')){}M.hDone=1}return r||!(M.hTour||[]).length}},
  {t:"Report back to Whitcombe",h:'Return to Whitcombe and press E',tgt:Story.pos2('whit','Whitcombe'),on:M=>Story.mk('whit',1),ok:M=>!!M.hOK||!Story.has('whit')},
  {t:"Take on Hearth's kitchen test",h:'Go to Imani and press E. She needs bottles of Water for the community kitchen',tgt:Story.pos2('imani','Imani'),on:M=>{Story.mk('whit',0);Story.mk('imani',1)},ok:M=>!!M.iTask||!Story.has('imani')},
  {t:'Bring Imani the Water',h:'Buy Water (pharmacies, groceries and petrol stations sell it), then press E on Imani and hand it over',pg:M=>Math.min(M.iNeed||2,Story.itemCount('water'))+'/'+(M.iNeed||2),tgt:Story.pos2('imani','Imani'),ok:M=>!!M.iOK||!Story.has('imani')},
  {t:'Sign the pact at the headquarters',h:'Go to the headquarters. Whitcombe, Imani and Maya are there. Press E on any of them (marked ❗, also inside the shop) to put the pact in front of the leaders',tgt:()=>door(C4().hq,'Headquarters'),on:M=>{const b=hqB(),u=[];place('whit','Gareth Whitcombe',b,u);place('imani','Imani Okafor',b,u);Story.npcAt('maya','Maya',null,Story.spreadAt(b,u),0);for(const k of['maya','whit','imani'])Story.mk(k,1);M.t6=M.t||0},ok:M=>{if(M.pact)return true;/* safety net: if nobody can be reached for a while, the leaders sign by themselves once you are at the headquarters */if((M.t||0)-(M.t6||0)>120&&Story.atDoor(hqB(),160)&&!Pl.in){sealPact(M,C4());toast('Whitcombe and Imani sign the pact on their own.');return true}return false}}],
 fin(M){Story.mk('whit',0);Story.mk('imani',0);Story.mk('maya',0);while(Story.take('ch4_crate')){}},
 reward:{$:160,rep:2},end:'One page, two signatures and a very long silence. Halcyon builds and Hearth feeds, and for the first time in years they are on the same side of a table. It is fragile, and it is temporary, and it is enough.'},
{id:45,n:'The Missing File',d:'Volume Two of the Lantern Plan has vanished from Meridian\'s archive. Whoever has it holds the key to the whole project.',
 start(M){const u=[];place('priya','Priya Raman',Story.far(b=>!b.hq&&!b.leg&&HOMES.includes(b.n),10,50),u);Story.mk('priya',1);const o=office2();M.ob=Story.bIdx(o);M.props=props(M.ob,[['sgn','Sign-out sheet','Read the sign-out sheet'],['crl','Courier log','Read the courier log'],['env','Torn envelope','Check the torn envelope']]);
  const w=Story.far(b=>(b.n==='Warehouse'||b.n==='Factory')&&!b.hq,20,70,[o])||Story.far(b=>!b.biz&&!b.hq&&!HOMES.includes(b.n),20,70,[o]);M.wb=Story.bIdx(w);M.fol=0;Story.npcAt('noah','Noah Reyes',null,Story.spreadAt(hqB(),[]),0);Story.mk('noah',0)},
 use(p,M){if(p.id==='sgn')return{t:'Sign-out Sheet',x:'The line for Volume Two reads: "Signed out by M. Courier. Return date: none." The signature is a scribble. The time stamp is 11:40 p.m., after the archive closes.'};
  if(p.id==='crl')return{t:'Courier Log',x:'Last Thursday, 11:50 p.m.: one package, "confidential", delivered to the warehouse at the end of Dock Road. Receipt not required. Beside it, in pencil: "Hold until the vote."'};
  if(p.id==='fol'){M.fol=1;return{t:'Hidden Folder',x:'Wrapped in oilcloth and wedged behind a pipe: a thick blue folder stamped LANTERN PLAN, VOLUME TWO. CONFIDENTIAL. You hold it a moment. Whoever hid this did not want it found, and wanted it close.'}}
  return{t:'Torn Envelope',x:'Half a delivery slip. You can read "...ouse, Bay 3" and a postal code. Someone has scrawled across it: "NOT TO BE OPENED BY ANYONE BUT A.C."'}},
 steps:[{t:'Meet Priya, who has a warning',h:'Press E on Priya (the ❗) and ask where the file was last seen',tgt:Story.pos2('priya','Priya'),ok:M=>!!M.priya||!Story.has('priya')},
  {t:'Search the archive office for clues',h:'Go to the marked office, enter (E at the door) and press E on the glowing sign-out sheet, courier log and envelope',pg:M=>Math.min(3,M.pf||0)+'/3',tgt:()=>door(Story.S.m.ob,'Archive office'),ok:M=>!(M.props||[]).length||(M.pf||0)>=3},
  {t:'Find where the courier hid the file',h:'The clues point to a warehouse. Go to the marked building, enter and press E on the hidden folder',tgt:()=>door(Story.S.m.wb,'Warehouse (the courier drop)'),on:M=>{const wb=World.blds[M.wb];if(wb)wb.lock=0;M.props=(M.props||[]).concat(props(M.wb,[['fol','Hidden folder','Open the hidden folder']]));M.pf=Math.min(M.pf||0,3)},ok:M=>{if(!World.blds[M.wb])return true;return !!M.fol}},
  {t:'Take Volume Two to Noah at the headquarters',h:'Go to the headquarters and press E on Noah. He needs to read it',tgt:Story.pos2('noah','Noah'),on:M=>{Story.give('ch4_vol2',1);const b=hqB(),u=[];Story.npcAt('noah','Noah Reyes',null,Story.spreadAt(b,u),0);Story.mk('noah',1)},ok:M=>!!M.nRead||!Story.has('noah')}],
 fin(M){Story.mk('noah',0);Story.drop('priya')},
 reward:{$:120,rep:2},end:'A folder in a dead warehouse, with half a delivery slip as the only map. Volume Two names the planning chair who ensures every Lantern permit goes through: Councillor Margaret Voss. The conspiracy has a government address.'},
{id:46,n:'Inside Information',d:'Someone in the council is approving everything Cross builds. It is time to find out who.',
 start(M){const u=[];const ho=Story.far(b=>b.n==='Office'&&!b.hq,12,60)||Story.office(12,60);M.hb=Story.bIdx(ho);place('clerk','Housing clerk',ho,u);Story.mk('clerk',1);const ib=Story.far(b=>!b.hq&&!b.leg&&isShop(b),10,60,[ho]);place('insp','Bram Feld',ib,u);Story.mk('insp',0);const co=Story.office(16,70,[ho,hqB()].filter(Boolean));M.cb=Story.bIdx(co);M.props=props(M.cb,[['apl','Approvals ledger','Open the approvals ledger'],['cal2','Voss\'s calendar','Read the councillor\'s calendar'],['pay','Payment slip','Pick up the payment slip']]);place('voss','Councillor Voss',co,u);Story.mk('voss',0)},
 use(p,M){if(p.id==='apl')return{t:'Approvals Ledger',x:'Every Lantern permit, in order. Each approval is dated three weeks before the vote, in a different pen from the surrounding entries. Beside each one, the same initials: M.V.'};
  if(p.id==='cal2')return{t:"Councillor Voss's Calendar",x:'A lunch with A. Cross the Tuesday before every major vote. Then, in red: "Phase Two: do not delay." The entry for next Thursday reads: "Vote. Make it look close."'};
  return{t:'Payment Slip',x:'A transfer for $40,000 from Meridian Holdings to a consultancy owned by M. Voss. The reference line says "Planning advice." The date is the day after the approval.'}},
 steps:[{t:'Ask the housing clerk who approves Lantern',h:'Go to the housing office and press E on the clerk (the ❗)',tgt:Story.pos2('clerk','Housing clerk'),ok:M=>!!M.clerk||!Story.has('clerk')},
  {t:'Find the inspector who stamps the approvals',h:'The clerk named a building inspector. Follow the marker and press E on Bram Feld',tgt:Story.pos2('insp','Bram Feld'),on:M=>Story.mk('insp',1),ok:M=>!!M.insp||!Story.has('insp')},
  {t:"Search the council office for proof",h:'Go to the marked office, enter and press E on the glowing ledger, calendar and payment slip',pg:M=>Math.min(3,M.pf||0)+'/3',tgt:()=>door(Story.S.m.cb,'Council office'),ok:M=>!(M.props||[]).length||(M.pf||0)>=3},
  {t:'Confront Councillor Voss',h:'Press E on Voss outside the council office. Decide what you want from her: resignation, her vote, or nothing yet',tgt:Story.pos2('voss','Councillor Voss'),on:M=>Story.mk('voss',1),ok:M=>!!M.vossDone||!Story.has('voss')}],
 fin(M){Story.drop('clerk');Story.drop('insp');Story.drop('voss')},
 reward:{$:140,rep:2},end:'She signs, he stamps, Cross builds. Voss approved the entire Lantern plan three weeks before the vote, and took forty thousand dollars for her "advice". The woman who is supposed to protect the city is the one who sold it.'},
{id:47,n:'The Witness',d:'Ellis Rourke is ready to testify. Getting him to the headquarters alive is another matter.',
 start(M){const fm=Story.far(b=>b.n==='Farmhouse'||b.n==='Cabin',25,90)||Story.far(b=>!b.biz&&!b.hq,25,90);M.eb=Story.bIdx(fm);Story.npcAt('ellis','Ellis Rourke',null,Story.spreadAt(fm,[]),0);Story.mk('ellis',1);M.aids=[];M.gm=0},
 steps:[{t:'Go to Ellis and ask him to testify',h:'Follow the marker to the farmhouse and press E on Ellis',tgt:Story.pos2('ellis','Ellis'),ok:M=>!!M.agree||!Story.has('ellis')},
  {t:'Get Ellis to the headquarters in a vehicle, and keep him safe',h:'You need a vehicle: buy one or steal one. Drive it next to Ellis, get out, press E on Ellis and choose "Get in the car", then get into the driver\'s seat and drive to the headquarters. When you get out, Ellis gets out too. Men sent by Cross will try to stop you. (If you cannot get a vehicle you can walk him there: he follows you on foot.) Ellis cannot be killed',tgt:()=>door(C4().hq,'Headquarters'),
   on:M=>{Story.mk('ellis',0);M.follow=1;const p=Story.S.pos.ellis,hb=hqB(),d=bdoor(hb);M.d0=p?Math.hypot(p.x-d[0],p.y-d[1]):600;M.gT=0},
   ok:M=>{const S=Story.S,p=S.pos.ellis,d=Story.npcOf('ellis');if(!p||!d)return true;const px=plx(),py=ply();
    if(M.ride){/* Ellis is a passenger: he moves with the vehicle you drive, and gets out when you do */
     if(Pl.veh){M.drove=1;p.x=Pl.veh.x;p.y=Pl.veh.y}
     else if(M.drove||((M.t||0)-(M.rideT||0)>90)){const q=Story.spotNear(px,py,2);p.x=q.x;p.y=q.y;M.ride=0;M.drove=0;try{NPC.on(d,q.x,q.y)}catch(e){}toast('Ellis gets out of the car.')}}
    const dd=Math.hypot(px-p.x,py-p.y);
    if(!M.ride&&!Pl.veh&&dd>34){const k=Math.min(dd-28,42)/dd;p.x+=(px-p.x)*k;p.y+=(py-p.y)*k}
    const hb=hqB(),[hx,hy]=bdoor(hb),toH=Math.hypot(px-hx,py-hy);
    if(!M.gm&&M.d0&&toH<M.d0*.55&&toH>180){M.gm=1;M.gT=M.t||0;const sp=Story.spot(170,230);for(let i=0;i<2;i++){const k='g'+i,q={x:sp.x+(i?16:-16),y:sp.y};S.pos[k]=q;const g=Story.pickNpc(k,q.x,q.y,['Cross\'s man','Cross\'s driver'][i]);if(g){g.max=30;g.hp=30;g.qmark=0;M.aids.push(g.id);Story.spawnAt(g,q.x,q.y);try{NPC.hostile(g);g.ft=40;g.hurtT=NPC.clock+16;g.seenT=NPC.clock+20}catch(e){}Story.drop(k)}}toast('Cross\'s men have found you! Keep Ellis close!')}
    if(M.gm&&(M.t||0)-(M.gT||0)<35)for(const g of(M.aids||[]).map(i=>NPC.all[i]).filter(Boolean))if(g.mode!=='chase'&&g.mode!=='down'&&g.hp>0&&Math.hypot(g.x-px,g.y-py)<260){try{NPC.hostile(g);g.ft=40;g.hurtT=NPC.clock+16;g.seenT=NPC.clock+20}catch(e){}}
    if(Pl.veh&&!M.vh&&!M.ride){M.vh=1;toast('Ellis is not in the car. Park next to him, get out, and press E on him to put him in.')}
    return !M.ride&&toH<80&&dd<120}},
  {t:"Hear Ellis's testimony",h:'Press E on Ellis at the headquarters. He is ready to talk',tgt:Story.pos2('ellis','Ellis'),on:M=>{M.arrived=1;M.follow=0;Story.mk('ellis',1);for(const g of(M.aids||[]).map(i=>NPC.all[i]).filter(Boolean))try{g.mode='norm';g.host=0}catch(e){}},ok:M=>!!M.test||!Story.has('ellis')}],
 fin(M){Story.mk('ellis',0);for(let i=0;i<2;i++)Story.drop('g'+i)},
 reward:{$:160,rep:2},end:'Ellis made it, shaken but upright. He sat at your table and told the whole story: forty-one books he should never have signed, and the one councillor who made sure nobody asked questions. The first witness in this fight is on the record.'},
{id:48,n:'The Police Deal',d:'Lena has the name, Okoye has the authority. The last missing piece is in Dunmore\'s storage unit.',
 start(M){const b=hqB(),u=[];Story.npcAt('park','Det. Lena Park',null,Story.spreadAt(b,u),0);Story.mk('park',1);const st=World.blds.find(x=>x.leg==='police'&&x.dc!=null);M.sb=Story.bIdx(st);Story.npcAt('okoye','Captain Okoye',null,Story.spreadAt(st,[]),0);Story.mk('okoye',0);
  const s=Story.far(x=>!x.hq&&!x.leg&&!x.biz&&!HOMES.includes(x.n),16,70)||Story.far(x=>!x.hq&&!x.leg,16,70);M.ub=Story.bIdx(s);M.props=props(M.ub,[['sto1','Storage locker','Open the storage locker'],['sto2','Burner phone box','Open the burner phone box']])},
 use(p,M){if(p.id==='sto1'){return{t:'Storage Locker',x:'Stacks of cash in envelopes, each labelled with a month. A ledger in a familiar hand. At the bottom: a list of seven cases Dunmore "lost", every one against a Meridian tenant.'}}
  M.sto=1;return{t:'Burner Phone Box',x:'A cheap phone with one number in the contacts: "AC". The messages are brief. "Patrol south tonight?" "Done." "Hollis?" "Handled." Your stomach turns.'}},
 steps:[{t:'Talk to Lena about the evidence',h:'Press E on Lena at the headquarters (the ❗) and go through what you have',tgt:Story.pos2('park','Detective Park'),ok:M=>!!M.brief||!Story.has('park')},
  {t:'Take the evidence to Captain Okoye',h:'Go to the police station and press E on Okoye. She is an honest officer: ask her what she thinks',tgt:Story.pos2('okoye','Captain Okoye'),on:M=>{Story.mk('park',0);Story.mk('okoye',1)},ok:M=>!!M.okoye||!Story.has('okoye')},
  {t:"Search Dunmore's storage unit",h:'Go to the marked building, enter and press E on the glowing locker and the burner phone box',pg:M=>Math.min(2,M.pf||0)+'/2',tgt:()=>door(Story.S.m.ub,"Dunmore's storage"),on:M=>Story.mk('okoye',0),ok:M=>!(M.props||[]).length||(M.pf||0)>=2},
  {t:'Show Lena what you found',h:'Return to Lena at the headquarters and press E',tgt:Story.pos2('park','Detective Park'),on:M=>{M.sto=1;const b=hqB(),u=[];Story.npcAt('park','Det. Lena Park',null,Story.spreadAt(b,u),0);Story.mk('park',1)},ok:M=>!!M.rep||!Story.has('park')}],
 fin(M){Story.mk('park',0);Story.drop('okoye')},
 reward:{$:160,rep:2},end:'Dunmore kept cash, receipts and a phone with one number in it. Captain Okoye will open a formal inquiry, and Lena will get her badge back. Most of the people in that building never took a dollar from Cross. The ones who did are about to find out what that costs.'},
{id:49,n:'The Betrayer Returns',d:'Gus says he has something that could end Cross. The question is whether you can believe him.',
 start(M){const sp=Story.spot(260,420);Story.S.pos.gsp=sp;M.gs=sp;Story.npcAt('gus','Gus',null,sp,0);Story.mk('gus',1);const dp=Story.far(x=>x.biz==='petrol'||x.n==='Warehouse'||x.n==='Factory',15,65)||Story.far(x=>!x.hq&&!x.leg,15,65);M.db=Story.bIdx(dp);M.props=props(M.db,[['gsk','Locker 9','Open locker 9']])},
 use(p,M){M.tip=1;return{t:'Locker 9',x:'Inside, in a plastic folder: Cross\'s private courier schedule. Every move of his personal papers for the next month, with times and places. And a handwritten note in a shaky hand: "Meridian\'s real accounts are on the third floor of the Lantern site. G."'}},
 steps:[{t:'Meet Gus: he asked to see you',h:'Follow the marker and press E on Gus. Hear what he has to say and decide whether to trust him',tgt:Story.pos2('gus','Gus'),ok:M=>!!M.gusDone||!Story.has('gus')},
  {t:"Check Gus's tip: open locker 9 at the marked depot",h:'Go to the marked building, enter and press E on the glowing locker. His key opens it',tgt:()=>door(Story.S.m.db,'Locker 9'),on:M=>{Story.mk('gus',0);const db=World.blds[M.db];if(db)db.lock=0},ok:M=>!(M.props||[]).length||(M.pf||0)>=1},
  {t:'Tell Maya what you found',h:'Go to Maya at the headquarters and press E',tgt:Story.pos2('maya','Maya'),on:M=>{const b=hqB();Story.npcAt('maya','Maya',null,Story.spreadAt(b,[]),0);Story.mk('maya',1)},ok:M=>!!M.rep||!Story.has('maya')}],
 fin(M){Story.mk('maya',0);Story.mk('gus',0);C4().gusTipDone=1},
 reward:{$:130,rep:1},end:'Gus gave you a key, a schedule and a name for the last piece: the real accounts, three floors up in a building that has not been finished yet. You decided how much to believe him. Whatever you chose, he will remember it.'},
{id:50,n:'Cross Strikes Back',d:'Cross has stopped threatening and started lying. Posters, headlines and a man who says he worked for you.',
 start(M){Story.npcAt('maya','Maya',null,Story.spreadAt(hqB(),[]),0);Story.mk('maya',1);const u=[];['r1','r2','r3'].forEach((k,i)=>{const b=Story.far(x=>!x.hq&&!x.leg&&(isShop(x)||HOMES.includes(x.n)),8,55,[]);place(k,['Shopkeeper','Mother','Newspaper boy'][i],b,u);Story.mk(k,0)});
  const o=Story.office(14,70,[hqB()].filter(Boolean));M.ob=Story.bIdx(o);M.props=props(M.ob,[['prs','Press release draft','Read the press release draft'],['pst','Payment slip','Check the desk drawer']]);
  const mb=Story.far(x=>!x.hq&&!x.leg&&!HOMES.includes(x.n),12,60,[o])||Story.far(x=>!x.leg,12,60);M.mb=Story.bIdx(mb);Story.npcAt('mercer','Dale Mercer',null,Story.spreadAt(mb,u),0);Story.mk('mercer',0);M.heard=0;M.mer=0},
 use(p,M){if(p.id==='prs')return{t:'Press Release Draft',x:'A statement from "concerned residents": the newcomer arrived with no history, burned Noah\'s office and paid witnesses to lie. At the bottom, a note: "Release after Mercer is placed. Meridian Media to amplify."'};
  return{t:'Payment Slip',x:'A cash payment of $1,500 to D. Mercer, authorised by "Meridian Media Relations". The memo line says: "Testimonial: standard rate." It was paid the day before the posters went up.'}},
 steps:[{t:'Hear what Maya has found',h:'Press E on Maya at the headquarters (the ❗)',tgt:Story.pos2('maya','Maya'),ok:M=>!!M.intro||!Story.has('maya')},
  {t:'Talk to three neighbours who have heard the rumours',h:'Visit the three marked people and press E on each. See how people are reacting',pg:M=>Math.min(3,M.heard||0)+'/3',on:M=>['r1','r2','r3'].forEach(k=>Story.mk(k,1)),tgt:()=>{const a=[],M=Story.S.m,P=Story.S.pos,L={r1:'Shopkeeper',r2:'Mother',r3:'Newspaper boy'};for(const k of['r1','r2','r3'])if(!M['t_'+k]&&P[k]&&Story.has(k))a.push([P[k].x,P[k].y,L[k]]);return a},ok:M=>['r1','r2','r3'].every(k=>M['t_'+k]||!Story.has(k))},
  {t:"Find where the smear came from: search Meridian's press office",h:'Go to the marked office, enter and press E on the glowing press release draft and the payment slip',pg:M=>Math.min(2,M.pf||0)+'/2',tgt:()=>door(Story.S.m.ob,'Meridian Media'),ok:M=>!(M.props||[]).length||(M.pf||0)>=2},
  {t:'Confront Dale Mercer',h:'Follow the marker and press E on Mercer. Show him the payment slip and make him tell the truth',tgt:Story.pos2('mercer','Dale Mercer'),on:M=>Story.mk('mercer',1),ok:M=>!!M.mer||!Story.has('mercer')},
  {t:'Take the recording to Noah',h:'Go to Noah at the headquarters and press E',tgt:Story.pos2('noah','Noah'),on:M=>{const b=hqB();Story.npcAt('noah','Noah Reyes',null,Story.spreadAt(b,[]),0);Story.mk('noah',1)},ok:M=>!!M.nTalk||!Story.has('noah')}],
 fin(M){for(const k of['r1','r2','r3','mercer'])Story.drop(k);Story.mk('noah',0);rep(8);toast('Your reputation recovers: the truth is out.')},
 reward:{$:150,rep:2},end:'The smear was a payment slip and a man who needed money. Noah runs the rebuttal at dawn, with Mercer\'s confession in his own words. Cross tried to turn the district against you, and instead showed everyone how far he is willing to go.'},
{id:51,n:'The Public Leak',d:'Noah is ready to publish. Everything has to be verified, delivered and out before Cross can stop it.',
 start(M){const b=hqB();Story.npcAt('noah','Noah Reyes',null,Story.spreadAt(b,[]),0);Story.mk('noah',1);const u=[];const st=World.blds.find(x=>x.leg==='police'&&x.dc!=null);Story.npcAt('park','Det. Lena Park',null,Story.spreadAt(st,u),0);Story.mk('park',0);
  const lb=Story.far(x=>isShop(x)&&!x.hq,10,60);place('dana','Dana Pryce',lb,u);Story.mk('dana',0);const fm=Story.far(x=>x.n==='Farmhouse'||x.n==='Cabin',25,90)||Story.far(x=>!x.biz&&!x.hq,25,90);Story.npcAt('ellis','Ellis Rourke',null,Story.spreadAt(fm,u),0);Story.mk('ellis',0);
  const dl=[];for(let k=0;k<3;k++){const q=Story.pickB(x=>isShop(x)&&!x.hq&&!dl.includes(x),dl);if(q)dl.push(q)}M.cp=dl.map(x=>Story.bIdx(x));M.cv={};
  const ho=Story.far(x=>HOMES.includes(x.n)&&!x.hq,8,50);place('res','Mr. Abel',ho,u);Story.mk('res',0);Story.npcAt('rosa','Rosa',null,Story.spreadAt(Story.far(isShop,8,55),u),0);Story.mk('rosa',0);M.react=0},
 steps:[{t:"Hear Noah's plan for the release",h:'Press E on Noah at the headquarters (the ❗)',tgt:Story.pos2('noah','Noah'),ok:M=>!!M.brief||!Story.has('noah')},
  {t:'Get Lena, Dana and Ellis to confirm their evidence',h:'Visit Lena (police station), Dana (laundrette) and Ellis (farmhouse) and press E on each',pg:M=>((M.vLena?1:0)+(M.vDana?1:0)+(M.vEllis?1:0))+'/3',on:M=>{Story.mk('noah',0);Story.mk('park',1);Story.mk('dana',1);Story.mk('ellis',1)},tgt:()=>{const a=[],M=Story.S.m,P=Story.S.pos;if(!M.vLena&&P.park&&Story.has('park'))a.push([P.park.x,P.park.y,'Lena']);if(!M.vDana&&P.dana&&Story.has('dana'))a.push([P.dana.x,P.dana.y,'Dana']);if(!M.vEllis&&P.ellis&&Story.has('ellis'))a.push([P.ellis.x,P.ellis.y,'Ellis']);return a},ok:M=>(!!M.vLena||!Story.has('park'))&&(!!M.vDana||!Story.has('dana'))&&(!!M.vEllis||!Story.has('ellis'))},
  {t:'Deliver the verified copies to three trusted contacts',h:'Walk to each of the three marked buildings. A copy is left at each as you arrive',pg:M=>Object.keys(M.cv||{}).length+'/'+((M.cp||[]).length),tgt:()=>Story.pts(Story.S.m.cp,Story.S.m.cv,'Leave copy'),on:M=>{Story.give('ch4_copy',Math.min(3,(M.cp||[]).length||3))},ok:M=>{const r=Story.visit(M.cp,M.cv,52,'A verified copy is left in safe hands.');if(r){while(Story.take('ch4_copy')){}M.sent=1}return r||!(M.cp||[]).length}},
  {t:'Go back to Noah: he is about to publish',h:'Go to Noah at the headquarters and press E. He will release the story',tgt:Story.pos2('noah','Noah'),on:M=>{const b=hqB();Story.npcAt('noah','Noah Reyes',null,Story.spreadAt(b,[]),0);Story.mk('noah',1)},ok:M=>!!M.pub||!Story.has('noah')},
  {t:'See how the city reacts to the story',h:'THE STORY IS OUT. Visit Captain Okoye, Mr. Abel and Rosa (marked on the map) and hear how they are taking it',pg:M=>Math.min(3,M.react||0)+'/3',on:M=>{M.news=1;toast('📰 BREAKING NEWS: "THE LANTERN FILES" has been published.');panel('BREAKING NEWS','The Metro Ledger and four other outlets have published the same story at the same moment: forged approvals, a bribed councillor, a corrupt sergeant, forty-one buildings. Residents, shopkeepers and the council are all reacting. People will remember who stood with you.',[['Go and see for yourself',()=>null]]);Story.mk('noah',0);const st=World.blds.find(x=>x.leg==='police'&&x.dc!=null);Story.npcAt('okoye','Captain Okoye',null,Story.spreadAt(st,[]),0);Story.mk('okoye',1);Story.mk('res',1);Story.mk('rosa',1)},tgt:()=>{const a=[],M=Story.S.m,P=Story.S.pos;if(!M.rOk&&P.okoye&&Story.has('okoye'))a.push([P.okoye.x,P.okoye.y,'Okoye']);if(!M.rRes&&P.res&&Story.has('res'))a.push([P.res.x,P.res.y,'Mr. Abel']);if(!M.rRosa&&P.rosa&&Story.has('rosa'))a.push([P.rosa.x,P.rosa.y,'Rosa']);return a},ok:M=>(!!M.rOk||!Story.has('okoye'))&&(!!M.rRes||!Story.has('res'))&&(!!M.rRosa||!Story.has('rosa'))},
  {t:'Check in with Noah',h:'Return to Noah at the headquarters and press E',tgt:Story.pos2('noah','Noah'),on:M=>{const b=hqB();Story.npcAt('noah','Noah Reyes',null,Story.spreadAt(b,[]),0);Story.mk('noah',1)},ok:M=>!!M.fin||!Story.has('noah')}],
 fin(M){for(const k of['park','dana','ellis','okoye','res','rosa','noah'])if(k!=='park')Story.drop(k);Story.mk('park',0);C4().leak=1;while(Story.take('ch4_copy')){}},
 reward:{$:200,rep:3},end:'The Lantern Files hit the front page at dawn. Half the district is cheering, the other half is in shock, the council has called an emergency session and Cross has gone silent. The first rule of fighting Adrian Cross is that he will not stay silent for long.'},
{id:52,n:'The Final Plan',d:'Everyone is at the headquarters. The vote is tomorrow, the story is out, and one last decision remains.',
 start(M){const b=hqB(),u=[];place('maya','Maya',b,u);place('noah','Noah Reyes',b,u);place('park','Det. Lena Park',b,u);place('whit','Gareth Whitcombe',b,u);place('imani','Imani Okafor',b,u);place('rosa','Rosa',b,u);place('gus','Gus',b,u);
  for(const k of['maya','noah','park','whit','imani','rosa','gus'])Story.mk(k,0);M.keys=['maya','noah','park','whit','imani','rosa','gus'].filter(k=>Story.has(k))},
 steps:[{t:'Gather everyone at the headquarters',h:'Go to the headquarters. Everyone who helped is there',tgt:()=>door(C4().hq,'Headquarters'),ok:M=>Story.atDoor(hqB(),110)},
  {t:'Give everyone their role: talk to the whole team',h:'Press E on each person marked with ❗ (you can talk to them inside the shop, too) and hear their part in the plan',pg:M=>['mN','mL','mW','mI','mRo','mG'].filter(f=>M[f]).length+'/'+Math.max(1,['noah','park','whit','imani','rosa','gus'].filter(k=>Story.has(k)).length),on:M=>{for(const k of['noah','park','whit','imani','rosa','gus'])Story.mk(k,1)},tgt:()=>{const a=[],M=Story.S.m,P=Story.S.pos,L={noah:['mN','Noah'],park:['mL','Lena'],whit:['mW','Whitcombe'],imani:['mI','Imani'],rosa:['mRo','Rosa'],gus:['mG','Gus']};for(const k in L)if(!M[L[k][0]]&&P[k]&&Story.has(k))a.push([P[k].x,P[k].y,L[k][1]]);return a},ok:M=>[['noah','mN'],['park','mL'],['whit','mW'],['imani','mI'],['rosa','mRo'],['gus','mG']].every(([k,f])=>M[f]||!Story.has(k))},
  {t:'Decide the final plan with Maya',h:'Press E on Maya. Decide how you will end Cross: expose him at the council, face him in person, or protect the people first',tgt:Story.pos2('maya','Maya'),on:M=>{for(const k of['noah','park','whit','imani','rosa','gus'])Story.mk(k,0);Story.mk('maya',1)},ok:M=>!!M.mR||!Story.has('maya')},
  {t:'Cross has walked in. Hear what he has to say',h:'Press E on Adrian Cross, who has just appeared at the door',tgt:Story.pos2('cross','Adrian Cross'),on:M=>{Story.mk('maya',0);const b=hqB();Story.npcAt('cross','Adrian Cross',null,Story.spreadAt(b,Object.values(Story.S.pos)),0);Story.mk('cross',1)},ok:M=>!!M.cr||!Story.has('cross')}],
 fin(M){for(const k of['maya','noah','park','whit','imani','rosa','gus','cross'])if(k!=='maya')Story.drop(k);Story.mk('maya',0);const S=Story.S;S.f.ch4done=1},
 reward:{$:250,rep:3},end:'The plan is made and everyone has a part. Then Cross walked in alone, laid a white card on your planning table and told you where he will be at midnight: the council vote, moved up, in a room he built. He is not running. He is inviting you.\n\nTonight you decide how this ends.'}];

Story.ML=Story.A1.concat(Story.A2,Story.A3,Story.A4);
/* the buildings with search spots must never be locked */
for(const m of Story.A4)for(const st of m.steps){const o=st.ok;st.ok=function(M){try{for(const p of(M.props||[]))openUp(World.blds[p.bi]);openUp(World.blds[C4().hq])}catch(e){}return o.apply(this,arguments)}}
}
