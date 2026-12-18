'use strict';
/* ===== FACTION MISSIONS: 10 optional jobs from the factions, built on the side quest engine (sidequests.js) =====
   Each one starts with a contact who stands outside the faction's headquarters, shows in the Missions journal under "Faction missions"
   and in the quest tracker, and is saved with the side quest state (SQ.S). The definitions live here and are never saved.
   Standing with the faction matters: a hostile faction will not talk to you, pay is 80% to 140% depending on standing, some options need a
   friendlier standing, and choices move reputation with several factions and the relationships between them (Fac.add / Fac.relAdd).
   After the mission the contact stays outside the HQ and reacts to what you chose (SQ.S.f['o<id>']). */
{
const HOMES=['House','Cabin','Apartments','Farmhouse'],house=b=>HOMES.includes(b.n),isShop=b=>b.kp&&b.biz&&['grocery','hardware','clothing','repair','petrol','restaurant'].includes(b.biz),ware=b=>b.n==='Warehouse'||b.n==='Factory'||b.n==='Barn',anyB=b=>!b.hq;
const cv=nodes=>Story.convo(nodes,'n0',null),n_=id=>Story.itemCount(id),dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const spend=(n,why)=>{try{return Eco.spend(n,why)}catch(e){return false}};
const Q=d=>{d.use=d.use||USE;SQD.push(d);SQD.sort((a,b)=>a.id-b.id)};
const hqI=f=>{try{return World.blds.indexOf(Fac.F[f].hq)}catch(e){return-1}};
const lvl=f=>{try{return Fac.lv(Fac.rep(f))}catch(e){return 2}};
const fa=(f,d,w)=>{try{Fac.add(f,d,w);Fac.flush()}catch(e){}};
const rl=(a,b,d)=>{try{Fac.relAdd(a,b,d)}catch(e){}};
const terr=(f,v)=>{try{Fac.addInf(Fac.F[f].home,v,f)}catch(e){}};
const fn=f=>{try{return Fac.F[f].d.n}catch(e){return f}};
const prep=d=>{PD.rep=Math.max(-100,Math.min(100,PD.rep+d))};
/* a building near a faction's HQ (falls back to any suitable building) */
const near=(f,pred,salt,mn,mx,ex)=>{let b=-1;try{b=SQ.bnear(hqI(f),pred,salt,mn,mx,ex)}catch(e){}if(b<0)b=SQ.bpick(pred,salt,ex);if(b<0)b=SQ.bpick(anyB,salt+40,ex);return b};
const put=(id,key,name,bi,j)=>{SQ.put('sq'+id+'_'+key,name,bi,j||0);SQ.mark('sq'+id+'_'+key,0)};
/* put the quest mark on exactly one person (or on nobody) */
const only=(id,key)=>{const M=SQ.S.m;for(const k in(M.reg||{}))SQ.mark(k,key&&k==='sq'+id+'_'+key?1:0);SQ.mark('sq'+id+'_giver',key==='giver'?1:0)};
const step=(id,key,label,flag,t,h)=>({t,h,tgt:()=>SQ.tgtN('sq'+id+'_'+key,label),on:M=>only(id,key),ok:M=>!!M[flag]});
const hear=(id,who)=>({t:'Hear what '+who+' needs',h:'Press E on '+who+' outside the headquarters',tgt:()=>SQ.tgtN('sq'+id+'_giver',who),ok:M=>!!M.hear});
const back=(id,who,t)=>({t:t||'Report back to '+who,h:'Press E on '+who+' outside the headquarters',tgt:()=>SQ.tgtN('sq'+id+'_giver',who),on:M=>only(id,'giver'),ok:M=>!!M.told});
/* search spots inside buildings: flags[i] is set when prop i is searched */
const look=(id,t,h,flags)=>({t,h,pg:M=>flags.filter(f=>M[f]).length+'/'+flags.length,tgt:()=>{const a=[];(SQ.S.m.props||[]).forEach(p=>{if(!p.done&&flags.includes(p.fl))a.push(...SQ.tgtB(p.bi,p.name))});return a},on:M=>only(id,null),ok:M=>flags.every(f=>M[f])});
const USE=(p,M)=>{if(p.fl)M[p.fl]=1;return{t:p.name,x:p.tx}};
const prop=(id,bi,name,label,tx,fl)=>({id,bi,name,label,tx,fl});
const INFO=(flag,text,btn,after)=>c=>{const M=c.M;if(M[flag])return wd(after||'"That is everything I know."',lv);return cv({n0:[typeof text==='function'?text(M):text,[[btn||'Thank you','done',()=>{M[flag]=1}]]]})};
const tone=f=>['','"Prove yourself first."\n','','"Good to see you again."\n','"You are one of ours now."\n'][lvl(f)]||'';
const remind=(t)=>wd(t,lv);
/* "Fight him" runs the turn-based duel (duel.js); without it the fight counts as lost */
const fight=(name,hp,dmg,win,lose)=>{const go=n=>{if(typeof Duel==='undefined'){lose();return}if(state!=='play'&&n<20){setTimeout(()=>go(n+1),150);return}Duel.start({name,hp,dmg,win,lose,flee:()=>{lose();toast('You back off.')}})};setTimeout(()=>go(0),200)};
/* shared outcome writer: reward overrides, a remembered outcome word and the standing changes */
const done=(M,out,$,f,rep)=>{M.out=out;M.rw={$,f:f||[]};if(rep)M.rw.rep=rep;M.told=1};
const fin=(id)=>M=>{try{SQ.S.f['o'+id]=M.out||''}catch(e){}};

/* ================= 21. TERRITORY DISPUTE (Ashfall Kings) ================= */
Q({id:21,fac:'kings',n:'Territory Dispute',cat:'Ashfall Kings',unlock:13,hint:'Finish Chapter 1 of the story',giver:'Lt. Reyna Cole',
 refuse:'"The Crown does not talk to people who spit on it. Walk."',
 d:'The Kings and the neighbourhood watch both claim the same corner block. Hear both sides, look at the evidence and decide how it ends.',rw:'$80 to $260. Standing with the Kings and the Watch depends on what you decide',reward:{$:150,f:[['kings',2]]},
 offer:`A woman in a studded jacket leans on the wall by the Kings' door, arms folded.\n"There is a corner block the Crown has held for six years. Now some neighbours with armbands say it is theirs. I do not want a war over a corner shop. Go and hear both sides, then tell me what to do. Will you?"`,
 end:r=>({deal:'You brokered a shared deal: a small toll that pays for repairs, and the Watch keeps its patrols. Nobody got everything. Nobody got hurt.',kings:'You sided with the Crown. The Watch backed off the corner and the tolls carry on.',res:'You sided with the residents. The Kings lost the corner, and Lt. Cole is not pleased about it.'}[r&&r.out]||'The corner dispute is settled.'),
 start(M){const b1=near('kings',house,2101,3,26),b2=near('kings',isShop,2102,3,30,[b1]),b3=near('kings',house,2103,3,30,[b1,b2]);M.props=[prop('q_led',b2,'Toll ledger','Read the toll ledger',`Fifteen households pay $10 a week. In the margins: "repairs $40", "bail fund $60", "lookouts $90". More than half of it goes back into the block. The rest goes upstairs.`,'led')];
  put(21,'res','Mrs. Alvarez',b1,1);put(21,'wat','Walter, block volunteer',b3,0);put(21,'shop','Mr. Pham, shopkeeper',b2,2)},
 steps:[hear(21,'Lt. Cole'),
  step(21,'res','Mrs. Alvarez','a','Hear from a resident','Press E on Mrs. Alvarez at the marked house'),
  step(21,'wat','Walter','w','Hear the Watch\'s side','Press E on Walter, the Watch volunteer, at the marked house'),
  step(21,'shop','Mr. Pham','s','Talk to the shopkeeper on the corner','Press E on Mr. Pham at the marked shop'),
  look(21,'Check the shop\'s toll ledger','Enter the shop (E at the door) and press E on the glowing ledger',['led']),
  back(21,'Lt. Cole','Tell Lt. Cole how it should end')],
 T:{giver:c=>{const M=c.M,k=()=>SQ.S.step;if(!M.hear)return cv({n0:[tone('kings')+'"Talk to Mrs. Alvarez, the Watch volunteer and the shopkeeper on the corner. Look at the ledger. Then tell me what the Crown should do."',[['I will hear them out','done',()=>{M.hear=1}]]]});
   if(k()<5)return remind('"Resident, Watch, shopkeeper, ledger. Then come back."');
   return cv({n0:['Lt. Cole listens, arms folded.\n"So. The block. What do you say?"',[['A shared deal: a small toll for repairs, and the Watch keeps patrolling','a'],['The block is the Crown\'s. The Watch backs off','b'],['Leave the residents alone. The tolls stop','c']]],
    a:['She considers it.',[['Make your case',go=>lvl('kings')>=2?go('a1'):go('a0')]]],a0:['"The Crown does not compromise with people it has not decided to trust. Pick a side."',[['Back','n0']]],
    a1:['Slowly, she nods.\n"A small toll for the block\'s own repairs. The Watch walks, our lookouts go home. Fine. Tell them."',[['Shake on it','done',()=>{done(M,'deal',150,[['kings',3],['watch',4]],3);rl('kings','watch',14);terr('kings',4)}]]],
    b:['"Good. That is what I wanted to hear."\nThe Watch is told the same evening, less politely.',[['Leave','done',()=>{done(M,'kings',260,[['kings',8],['watch',-6]],-3);rl('kings','watch',-10);terr('kings',14)}]]],
    c:['Her jaw tightens.\n"The Crown does not like being told no. But you looked at the ledger and you were straight with me."',[['Leave','done',()=>{done(M,'res',80,[['watch',8],['kings',-8],['hearth',2]],4);rl('kings','watch',-6);terr('kings',-10);terr('watch',8)}]]]})},
  res:INFO('a',`Mrs. Alvarez wrings a tea towel.\n"Every Friday a boy in a crown jacket knocks and says it is protection. Ten dollars. He has never threatened me. But I never felt safe, either. The Watch walks past at night and that helps. Then the Kings say they were here first."`,'I will keep that in mind','"Please, just make it stop being a fight."'),
  wat:INFO('w',`Walter folds his armband.\n"We walk this block every evening because the lookouts scare the kids. We do not want a fight. We want the tolls to stop. If they do, we will not call the police on anybody."`,'Understood','"The offer stands."'),
  shop:INFO('s',`Mr. Pham sweeps his doorstep.\n"The Kings fixed my shutters when vandals hit me, and they take a small toll. Honestly? The block is quieter since they arrived. I would not say that out loud on Watch evenings."\nHe nods at the back room. "The ledger is behind the counter. Do not tell them I said so."`,'Thanks','"Please do not tell anyone."')},
 after:(c,o)=>wd(({deal:'Lt. Cole nods as you pass.\n"The corner is quiet. The Watch even waves now. Do not tell anyone I said it was a good idea."',kings:'"The block pays and the Watch stays off. The Crown remembers who earned that."',res:'"I will not pretend I am pleased. The corner is gone. But you were honest, and the Crown values that more than you think."'})[o]||'"The corner is quiet."',lv),
 fin:fin(21)});

/* ================= 22. A KING'S DEBT (Ashfall Kings) ================= */
Q({id:22,fac:'kings',n:'A King\'s Debt',cat:'Ashfall Kings',unlock:13,hint:'Finish Chapter 1 of the story',giver:'Marcus Webb',
 refuse:'"We do not lend to people the Crown does not trust. Or work with them."',
 d:'A man owes the Kings $150 and has stopped answering. Find him and settle it however you see fit: talk, pay, force or look the other way.',rw:'$40 to $220 and standing with the Kings, depending on how you settle it',reward:{$:120,f:[['kings',2]]},
 offer:`A thin man in a pressed shirt is counting something on his fingers outside the Kings' door.\n"Leon Park borrowed a hundred and fifty dollars from the Crown in the spring. Not a cent back. I could send two boys round, but that always costs more than the debt. You, though. You might be able to settle it quietly."`,
 end:r=>({talk:'Leon agreed to a weekly payment plan. The Crown got its money, slowly, and Leon kept his front door.',pay:'You covered part of Leon\'s debt yourself. The Kings were paid, and Leon is more grateful than he can say.',force:'You took what Leon had and made it clear what would follow. The Kings are pleased. Leon will not look at you.',spare:'You told Leon to disappear for a while. The Kings got nothing, and Marcus does not know it was you.'}[r&&r.out]||'The debt is settled.'),
 start(M){const b1=near('kings',house,2201,6,30),b2=near('kings',house,2202,4,30,[b1]);put(22,'neigh','Neighbour Ida',b2,0);put(22,'debt','Leon Park',b1,1)},
 steps:[hear(22,'Marcus Webb'),
  step(22,'neigh','Ida','n','Ask a neighbour about Leon','Press E on Ida at the marked house. She lives near him'),
  step(22,'debt','Leon','res','Find Leon Park and settle the debt','Press E on Leon at the marked house. Talk him round, pay part of it, make him pay, or let him go'),
  back(22,'Marcus Webb','Tell Marcus how it went')],
 T:{giver:c=>{const M=c.M;if(!M.hear)return cv({n0:[tone('kings')+'"Leon Park, house on the marked street. Owes the Crown a hundred and fifty. Find out how things really stand, then settle it. How you settle it is up to you, but the Crown wants to hear about it."',[['I will find him','done',()=>{M.hear=1}]]]});
   if(!M.res)return remind('"Speak to a neighbour, then Leon himself. Settle it."');
   const o=M.res,txt={talk:'"A payment plan? Smart. The Crown gets paid and nobody bleeds."',pay:'"You paid out of your own pocket? Strange way to do business. But the Crown is paid, and I owe you for it."',force:'"Leon looked terrified when my boys went by. Whatever you did, it worked. I did not ask for a hero, only for the money."',spare:'"He left town? Strange. Nobody has seen him. The Crown will want a word with whoever warned him, but I will say you did your best."'}[o];
   return cv({n0:[txt,[['Take the reward','done',()=>{if(o==='talk')done(M,o,140,[['kings',4]],2);else if(o==='pay')done(M,o,100,[['kings',3]],4);else if(o==='force'){done(M,o,220,[['kings',6],['watch',-3]],-4);terr('kings',6)}else{done(M,o,40,[['kings',-5],['hearth',3]],4)}}]]]})},
  neigh:INFO('n',`Ida looks over her fence.\n"Leon? Lost his warehouse job in the spring. His little girl is ill. He borrowed from the Crown for her medicine and has been hiding since. He is a good man. He is just out of options."`,'Thanks, Ida','"He is a good man. Please be kind to him."'),
  debt:c=>{const M=c.M;if(M.res)return remind('"Please. That is all I can do."');
   return cv({n0:[`Leon opens the door a crack, shaking.\n"You are from the Crown. I know. I owe a hundred and fifty. I have forty and a daughter who needs medicine. I cannot do it."`,[['Work something out: weekly payments','a'],['I will cover $80 of it myself','b'],['Hand it over. All of it','c'],['Leave town for a while. I will say I never found you','d'],['Leave','done']]],
    a:['(You make your case.)',[['Convince him',go=>(PD.rep>=5||lvl('kings')>=3)?go('a1'):go('a0')]]],a0:['"I have heard that before. I cannot trust anyone from the Crown."',[['Back','n0']]],
    a1:['He swallows, and nods.\n"Twenty a week. I can do that. Tell them. Thank you."',[['Agree','done',()=>{M.res='talk'}]]],
    b:['(You think about it.)',[['Hand over $80',go=>spend(80,'Settling Leon\'s debt')?go('b1'):go('b0')]]],b0:['You pat your pockets. Not enough.',[['Back','n0']]],b1:['Leon stares at the money.\n"Why would you do this?" He is nearly crying.',[['It is only money','done',()=>{M.res='pay'}]]],
    c:['His face crumples. He steps back, then lifts his fists.\n"You will have to take it."',[['Fight him','done',()=>fight('Leon',32,[6,11],()=>{M.res='force';Eco.q(60,'Leon\'s money');toast('Leon hands over what he has.')},()=>toast('Leon shoves you away and slams the door. Try again.'))]]],
    d:['His eyes widen.\n"My sister has a spare room two towns over. I could be gone by dark."',[['Go. Quickly','done',()=>{M.res='spare'}]]]})}},
 after:(c,o)=>wd(({talk:'Marcus raises a hand.\n"Leon\'s first twenty arrived this morning. Good work."',pay:'"I hear the debt was settled. You are an odd one. I like odd."',force:'"The boys say Leon went quiet whenever they pass. Good. Respect is cheaper than money."',spare:'"Nobody has seen Leon. I have a feeling you know why. I will not ask."'})[o]||'"Leon\'s debt is closed."',lv),
 fin:fin(22)});

/* ================= 23. THE MISSING SHIPMENT (Velvet Syndicate) ================= */
Q({id:23,fac:'velvet',n:'The Missing Shipment',cat:'Velvet Syndicate',unlock:13,hint:'Finish Chapter 1 of the story',giver:'Silas Moreau',
 refuse:'"We do not discuss business with you. Please do not return."',
 d:'A crate of luxury goods vanished between the docks and a Velvet club. Find the culprit, and decide what to do about it.',rw:'$240 to $380. Who you tell, and what you tell them, changes how the Syndicate and its rivals see each other',reward:{$:240,f:[['velvet',3]]},
 offer:`A man in a very good coat is polishing his glasses beside the Syndicate's door.\n"A shipment of wine and watches left the warehouse on Tuesday and never reached the club. Nothing is written down, naturally. I need to know who, and I need it quietly. Can you help?"`,
 end:r=>({truth:'You told the Syndicate the truth about the shipment. The right person is being dealt with, and the Syndicate noticed who was honest.',frame:'You pointed the Syndicate at a rival who had nothing to do with it. It will not hold forever.',cut:'You kept quiet about who took the shipment, and took a cut. The money is warm in your pocket.'}[r&&r.out]||'The shipment is accounted for.'),
 start(M){const cul=(Story.seedN()+23)%3;M.cul=cul;const bw=near('velvet',ware,2301,4,30),bo=near('velvet',isShop,2302,4,30,[bw]),br=near('velvet',b=>b.biz==='restaurant'||isShop(b),2303,4,35,[bw,bo]);
  const who=['Rocco, one of the Syndicate\'s own drivers','a runner from the Undertow Exchange','a Halcyon courier'][cul];
  M.who=who;M.cf=['velvet','undertow','halcyon'][cul];
  M.props=[prop('q_crate',bw,'Empty wine crate',"Examine the crate",`A split crate lid, wine-stained. Stencilled on the side: ${['"V.S. PRIVATE". The Syndicate\'s own mark, on the crate that was meant to be delivered.','a small key symbol burned into the corner: the Exchange.','the Halcyon Trading Co. logo, with a handwritten courier number.'][cul]}`,'c1'),
   prop('q_slip',bw,'Delivery slip',"Read the delivery slip",`A crumpled slip signed for by ${['R. D. (Rocco)','a courier whose signature is just a key drawing','a courier with a Halcyon ID number'][cul]}. Collected Tuesday at 11 pm. Destination crossed out.`,'c2')];
  put(23,'guard','Night guard Pavel',bo,0);put(23,'inf','Informant Tomas',br,1)},
 steps:[hear(23,'Silas'),
  look(23,'Examine the empty crate and the delivery slip','Enter the marked warehouse (E at the door) and press E on the glowing spots',['c1','c2']),
  step(23,'guard','Pavel','g','Talk to the night guard','Press E on Pavel at the marked building'),
  step(23,'inf','Tomas','i','Talk to the informant','Press E on Tomas at the marked building'),
  back(23,'Silas','Tell Silas what you found')],
 T:{giver:c=>{const M=c.M;if(!M.hear)return cv({n0:[tone('velvet')+'"The warehouse is marked on your map. Start with the crate and the slip. Then the night guard, then a man named Tomas who hears everything. Whoever did this will have left a trail."',[['I will find out','done',()=>{M.hear=1}]]]});
   if(SQ.S.step<4)return remind('"Crate and slip, the guard, then Tomas. Quietly."');
   const cf=M.cf,inside=cf==='velvet',rv=cf==='undertow'?'halcyon':'undertow';
   return cv({n0:[`Silas listens without a word as you lay it out. Culprit: ${M.who}.\n"So. What should I do with that?"`,[['Tell him exactly what I found','a'],['Blame a rival. It could not hurt','b'],['Say nothing and ask for a cut from the culprit','c']]],
    a:[inside?'"One of our own." His voice goes flat. "The Syndicate will deal with Rocco. Thank you for the honesty."':'"So it was not one of ours. That is good news and bad news. The Syndicate will make its feelings known to them."',[['Take the reward','done',()=>{done(M,'truth',240,inside?[['velvet',6]]:[['velvet',6],[cf,-5]],3);if(!inside)rl('velvet',cf,-12)}]]],
    b:[`Silas tilts his head.\n"The ${fn(rv)}. Convenient. But the Syndicate does not need proof to hold a grudge."`,[['Take the reward','done',()=>{done(M,'frame',300,[['velvet',2],[rv,-6]],-5);rl('velvet',rv,-14)}]]],
    c:['You find the culprit\'s people before the Syndicate does. An envelope changes hands in an alley.',[['Walk away','done',()=>{done(M,'cut',380,[['velvet',-4],...(inside?[]:[[cf,3]])],-6);if(!inside)rl('velvet',cf,6)}]]]})},
  guard:INFO('g',M=>`Pavel jerks his thumb at the warehouse.\n"Tuesday night. A van, a driver in a hurry. I saw nothing else, and I am not paid to see more."\nHe leans closer. "But I do know the driver's cap. Dark blue, with a ${['Syndicate crest','key stitched into it','Halcyon badge'][M.cul||0]} on it."`,'Thanks, Pavel','"I told you everything."'),
  inf:INFO('i',M=>`Tomas checks the street before he speaks.\n"The crate went to a back room behind the ${['Syndicate club','Exchange dockside','Halcyon yard'][M.cul||0]}. I sold you nothing, remember. Whoever it was, they did not even try to hide it."`,'Understood','"I told you what I know."')},
 after:(c,o)=>wd(({truth:'Silas nods.\n"The Syndicate keeps its word about the honest ones. Thank you."',frame:'"The matter is closed, publicly. Privately, I wonder. I will say nothing."',cut:'"You were never here, and neither was that envelope."'})[o]||'"Thank you."',lv),
 fin:fin(23)});

/* ================= 24. BUSINESS PARTNERS (Velvet Syndicate) ================= */
Q({id:24,fac:'velvet',n:'Business Partners',cat:'Velvet Syndicate',unlock:13,hint:'Finish Chapter 1 of the story',giver:'Adriana Conti',
 refuse:'"The Syndicate does not take meetings with you."',
 d:'The Syndicate wants a deal with another organisation. Negotiate the terms, then get them signed. Every choice changes how the two sides see each other.',rw:'$100 to $320. The deal you strike changes how the factions get along',reward:{$:180,f:[['velvet',3]]},
 offer:`A woman in a silver dress sips coffee outside the Syndicate's door.\n"We want a partnership: shared stock, shared risk. The other side is cautious. I need someone with a clean face to sit across from them and find terms we can both live with. That is you. Shall we?"`,
 end:r=>({fair:'You struck a fair deal. Both organisations signed, and for once nobody felt cheated.',hard:'You pushed hard for the Syndicate. The deal is signed, but the other side will remember the squeeze.',generous:'You gave a lot to the partner. Goodwill is high, profits are modest.',sold:'You sold the terms to a rival. The Syndicate\'s deal collapsed and you walked away with a payment.'}[r&&r.out]||'The deal is done.'),
 start(M){const pf=((Story.seedN()+24)&1)?'halcyon':'undertow';M.pf=pf;M.pn=fn(pf);const hb=hqI(pf);put(24,'rep',pf==='halcyon'?'Priscilla Vance':'Selene "Ledger" Park',hb>=0?hb:near('velvet',anyB,2401,6,40),2);M.s1=0;M.s2=0;M.s3=0;M.sg=0},
 steps:[hear(24,'Adriana'),
  step(24,'rep','the other side','terms','Meet the other side and set the terms','Press E on the representative outside their headquarters (marked). Set the split, the security and the length of the deal'),
  step(24,'giver','Adriana','brought','Take the terms to Adriana','Press E on Adriana'),
  step(24,'rep','the other side','signed','Get the other side to sign','Press E on the representative again. They may want something changed'),
  back(24,'Adriana','Report the signed deal to Adriana')],
 T:{giver:c=>{const M=c.M,k=SQ.S.step;if(!M.hear)return cv({n0:[tone('velvet')+`"The other side is ${M.pn||'a business partner'}. Their representative waits outside their headquarters. Agree the split, the security and how long it lasts. Come back and tell me what they said."`,[['I will go and negotiate','done',()=>{M.hear=1}]]]});
   if(k<2)return remind('"The other side first. Split, security, length."');
   if(k===2){const t=['','Velvet takes the bigger share','an even split','the partner takes the bigger share'][M.s1];return cv({n0:[`Adriana reads your notes.\n"${t}, ${['','Ironclad guards','Syndicate guards','no security'][M.s2]}, ${['','a year\'s exclusivity','a one-off deal','no exclusivity'][M.s3]}."\nShe sets her cup down. "Acceptable. Get it signed."`,[['I will get it signed','done',()=>{M.brought=1}]]]})}
   if(k===3)return remind('"Get the other side to sign. Do not make them wait."');
   const o=M.out2||'fair';return cv({n0:['Adriana runs her thumb along the signed page.\n"It is done. Well done."',[['Take the reward','done',()=>{if(M.sold){done(M,'sold',320,[['velvet',-8]],-6)}else if(M.s1===1)done(M,'hard',260,[['velvet',6]],1);else if(M.s1===3)done(M,'generous',140,[['velvet',3]],3);else done(M,'fair',200,[['velvet',4]],3)}]]]})},
  rep:c=>{const M=c.M,k=SQ.S.step,pf=M.pf,nm=fn(pf);
   if(k===1){if(!M.s1)return cv({n0:[`"I represent ${nm}. We are open to a partnership, but we will not be taken advantage of. First: the split."`,[['Velvet takes the bigger share','done',()=>{M.s1=1}],['An even split','done',()=>{M.s1=2}],['You take the bigger share','done',()=>{M.s1=3}]]]});
     if(!M.s2)return cv({n0:['"Next: security. The warehouses will need guarding."',[['Hire Ironclad guards','done',()=>{M.s2=1;rl('velvet','ironclad',4);rl(pf,'ironclad',4)}],['Syndicate guards','done',()=>{M.s2=2}],['No security at all','done',()=>{M.s2=3}]]]});
     return cv({n0:['"Last: how long does this last?"',[['A year\'s exclusivity','done',()=>{M.s3=1;M.terms=1}],['A one-off deal','done',()=>{M.s3=2;M.terms=1}],['No exclusivity','done',()=>{M.s3=3;M.terms=1}]]]})}
   if(k===3){if(M.s1===1&&!M.eased)return cv({n0:['The representative slides the paper back.\n"The split is too one-sided. We will not sign like this."',[['Lower the Syndicate\'s share (even split)','done',()=>{M.s1=2;M.eased=1;M.signed=1}],['Sweeten it with $100 of your own','p'],['Lean on them (you know things)',go=>(lvl('velvet')>=3||PD.rep<=-5)?go('l1'):go('l0')],['I will think about it','done']]],
      p:['"A sweetener. Hmm. Fine."',[['Pay $100',go=>spend(100,'Sweetener for the deal')?go('p1'):go('p0')]]],p0:['You are short.',[['Back','n0']]],p1:['"Then we have a deal."',[['Sign','done',()=>{M.eased=1;M.signed=1;rl('velvet',pf,3)}]]],
      l0:['"You have nothing to lean on, and we have friends too."',[['Back','n0']]],l1:['They go quiet, then sign with a tight smile.',[['Sign','done',()=>{M.eased=1;M.signed=1;rl('velvet',pf,-10);fa(pf,-3,'Pressured into a deal')}]]]});
     return cv({n0:['"This is acceptable. Sign here."\nThere is another offer on the table: a man in a dark coat who will pay well for a copy.',[['Sign the deal','done',()=>{M.signed=1;rl('velvet',pf,M.s1===2?10:M.s1===3?14:-4);fa(pf,M.s1===3?4:M.s1===2?2:-2,'Deal with the Syndicate')}],['Sell the terms to a rival','done',()=>{M.signed=1;M.sold=1;rl('velvet',pf,-20);fa('velvet',-5,'Leaked a deal');fa('kings',3,'Sold a deal')}]]]})}
   return remind('"We will talk when you have your terms."')}},
 after:(c,o)=>wd(({fair:'"The partnership is running smoothly. Thank you."',hard:'"The partner is sulking, but the contract holds. Good."',generous:'"A generous deal. We shall make our money in time."',sold:'"I know what you did. Leave."'})[o]||'"Thank you."',lv),
 fin:fin(24)});

/* ================= 25. BELOW THE SURFACE (Undertow Exchange) ================= */
Q({id:25,fac:'undertow',n:'Below the Surface',cat:'Undertow Exchange',unlock:13,hint:'Finish Chapter 1 of the story',giver:'Old Bram',
 refuse:'"The Exchange has no business with you."',
 d:'Something odd is happening around the warehouses near the water. Watch, search and ask questions to find what the Exchange is hiding, then choose what to do with the truth.',rw:'$60 to $360. Who you tell decides who loses',reward:{$:200,f:[['undertow',2]]},
 offer:`A stooped man in oilskins leans on a crate by the Exchange's door, watching the water.\n"I have worked these docks forty years. Something is wrong in one of the warehouses and nobody will tell me what. I cannot ask. They would know. You can. Will you look?"`,
 end:r=>({police:'You handed the proof to the police. The warehouse was raided and the Exchange is furious.',hearth:'The hidden medicine went to the clinics. Hearth & Hand is overjoyed. The Exchange will not forgive it.',black:'You blackmailed the Exchange. Their money is in your pocket and their eyes are on your back.',quiet:'You told the Exchange who was asking. You are in its good books, and Old Bram is gone.'}[r&&r.out]||'The truth is out.'),
 start(M){const w1=near('undertow',ware,2501,4,35),b2=near('undertow',b=>b.n==='Office'||isShop(b),2502,4,40,[w1]),b3=near('undertow',house,2503,4,35,[w1,b2]);M.w1=w1;
  const sx=SQ.door(w1);M.sx=sx;M.watch=0;
  M.props=[prop('q_crates',w1,'Sealed crates',"Open a crate",`The lids are stencilled "MACHINE PARTS". Inside, row upon row of boxed antibiotics, insulin and bandages, stamped for the city clinics.`,'c1'),prop('q_hide',w1,'Hidden compartment','Look behind the panel',`A false panel hides a price list: the medicine is being held back and sold on at three times the price to anyone who will pay.`,'c2'),prop('q_roster',b2,'Shift roster','Read the roster',`A night roster with only two names, both crossed out. Beside them: "dock cleared 2 a.m., no police, no questions."`,'c3')];
  put(25,'pia','Dockhand Pia',b3,0)},
 steps:[hear(25,'Old Bram'),
  {t:'Watch the warehouse for a while',h:'Stand near the marked warehouse (outside it) for about 8 seconds and watch who comes and goes',pg:M=>Math.min(100,Math.round((M.watch||0)/8*100))+'%',tgt:()=>SQ.tgtB(SQ.S.m.w1,'Watch this warehouse'),on:M=>only(25,null),ok:M=>{const d=M.sx;if(d&&!Pl.in&&dist([plx(),ply()],d)<130&&dist([plx(),ply()],d)>20)M.watch=(M.watch||0)+(M.d||.25);if(M.watch>=8){toast('Men carry boxes out in the rain, glancing at the street.');return true}return false}},
  look(25,'Search the warehouse and the dock office','Enter each marked building (E at the door) and press E on the glowing spots',['c1','c2','c3']),
  step(25,'pia','Pia','p','Talk to a dockhand','Press E on Pia at the marked house. She worked the night shift'),
  back(25,'Old Bram','Decide what to do with the truth')],
 T:{giver:c=>{const M=c.M;if(!M.hear)return cv({n0:[tone('undertow')+'"The warehouse and the dock office are marked on your map. Watch the warehouse from outside, then search it. Then talk to Pia, a dockhand. Be careful."',[['I will be careful','done',()=>{M.hear=1}]]]});
   if(SQ.S.step<4)return remind('"Watch it, search it, speak to Pia. Quietly."');
   return cv({n0:['Old Bram looks at the water.\n"So. Medicine locked in a warehouse while clinics run dry. What will you do with that?"',[['Give the proof to the police','a'],['Tell Hearth & Hand so the clinics get it','b'],['Blackmail the Exchange with it','c'],['Tell the Exchange who is asking questions','d']]],
    a:['"The police. They will raid it. The Exchange will find out."',[['Do it','done',()=>{done(M,'police',200,[['police',6],['undertow',-10],['hearth',2]],4);rl('police','undertow',-8)}]]],
    b:['"Hearth will send trucks at night. The medicine will reach the clinics."',[['Do it','done',()=>{done(M,'hearth',160,[['hearth',8],['undertow',-8]],5);rl('hearth','undertow',-8)}]]],
    c:['"Dangerous. But the Exchange pays well to keep a secret."',[['Do it','done',()=>{done(M,'black',360,[['undertow',-4],['police',-2]],-5)}]]],
    d:['His face falls.\n"You would sell me? Fine. I will pack tonight."',[['Do it','done',()=>{done(M,'quiet',60,[['undertow',8]],-6)}]]]})},
  pia:INFO('p',`Pia looks over her shoulder.\n"The Exchange holds the medicine until the clinics are desperate, then sells it back at three times the price. People get sick while it sits behind a panel. I only work the shift. I do not know who gives the orders."`,'Thank you, Pia','"I said too much already."')},
 after:(c,o)=>wd(({police:'Bram tips his cap.\n"The warehouse is empty and the Exchange is on the news. I owe you."',hearth:'"The clinics have their medicine. I saw the vans. Thank you."',black:'"I hope the money is worth the looks you will get."',quiet:'"I should not be talking to you."'})[o]||'"Thank you."',lv),
 fin:fin(25)});

/* ================= 26. CLEAN REPUTATION (Halcyon Trading Co.) ================= */
Q({id:26,fac:'halcyon',n:'Clean Reputation',cat:'Halcyon Trading Co.',unlock:13,hint:'Finish Chapter 1 of the story',giver:'Beatrice Hale',
 refuse:'"Our accountants flagged you as a liability. Good day."',
 d:'A leaked memo says Halcyon shaves wages. Find out whether it is true, then decide what happens to the evidence.',rw:'$60 to $300. The facts, and what you do with them, change how the public and Halcyon see each other',reward:{$:180,f:[['halcyon',2]]},
 offer:`A woman in a charcoal suit stands very straight outside Halcyon's door, a folded newspaper in her hand.\n"A memo has been leaked claiming we underpay our staff. The press are circling. I need to know exactly what happened before I decide what to say. Will you investigate, quietly?"`,
 end:r=>({bury:'You buried the evidence. Halcyon is safe, for now, and the workers who were underpaid are not.',fix:'You pushed Halcyon to pay back the missing wages quietly. The scandal faded because the problem was fixed.',publish:'You gave the story to the public. Halcyon took a battering, and the workers were paid.'}[r&&r.out]||'The scandal is over.'),
 start(M){const bs=near('halcyon',isShop,2601,3,30),bh=near('halcyon',house,2602,3,30,[bs]);M.props=[prop('q_pay',bs,'Payroll file','Read the payroll file',`Hourly rates at three Halcyon shops. Next to each: "adjusted -8%" in a manager's hand. The adjustments are not in the workers' contracts.`,'p1'),prop('q_bin',bs,'Shredder bin','Check the bin',`Half-shredded pages. You piece together a memo: "Hold the adjustment until after the audit. Staff will not notice before spring."`,'p2')];put(26,'colin','Colin Reeve',bh,0)},
 steps:[hear(26,'Beatrice'),
  look(26,'Search the shop\'s payroll file and shredder bin','Enter the marked shop (E at the door) and press E on the glowing spots',['p1','p2']),
  step(26,'colin','Colin','c','Talk to the former employee who leaked it','Press E on Colin at the marked house'),
  back(26,'Beatrice','Decide what to do with what you found')],
 T:{giver:c=>{const M=c.M;if(!M.hear)return cv({n0:[tone('halcyon')+'"The memo claims our shop managers cut pay behind the staff\'s backs. Search the marked shop\'s files, then find Colin Reeve, who we think leaked it. Discreetly."',[['I will look into it','done',()=>{M.hear=1}]]]});
   if(SQ.S.step<3)return remind('"The shop\'s files, then Colin. Discreetly."');
   return cv({n0:['You lay out the payroll adjustments and the half-shredded memo. Beatrice goes very still.\n"So it is true. What do I do?"',[['Destroy the evidence. Halcyon cannot survive this','a'],['Pay the staff back, quietly, and fix the policy','b'],['Give it to the press. The public should know','c']]],
    a:['"Burn it. All of it. I am putting you on the pay list for this."',[['Burn it','done',()=>{done(M,'bury',300,[['halcyon',8],['hearth',-5],['watch',-3]],-4)}]]],
    b:['She breathes out.\n"Back pay, a new policy, a quiet apology. It costs us, but nothing leaks."',[['Make it happen','done',()=>{done(M,'fix',150,[['halcyon',3],['hearth',4]],3);rl('halcyon','hearth',6)}]]],
    c:['"If we publish it, we will lose half our shareholders."\nShe sighs. "But you are right."',[['Publish it','done',()=>{done(M,'publish',60,[['halcyon',-8],['hearth',6],['watch',4]],5);rl('halcyon','hearth',8)}]]]})},
  colin:INFO('c',`Colin takes a long breath.\n"I worked in payroll for three years. They cut our pay and told nobody. When I asked, I was let go. So yes, I sent it to the press. I do not want to hurt Halcyon. I want my friends to be paid properly."`,'I will see what I can do','"Please do the right thing."')},
 after:(c,o)=>wd(({bury:'"The scandal is gone. I try not to think about what it cost."',fix:'"Back pay went out on Friday. Nobody wrote about it. That is the best kind of news."',publish:'"The front page was brutal. But the staff are paid, and I sleep better."'})[o]||'"Thank you."',lv),
 fin:fin(26)});

/* ================= 27. HEAVY MACHINERY (Ironclad Security) ================= */
Q({id:27,fac:'ironclad',n:'Heavy Machinery',cat:'Ironclad Security',unlock:13,hint:'Finish Chapter 1 of the story',giver:'Sgt. Mira Holt',
 refuse:'"Stay out of our contracts. Walk away."',
 d:'Heavy equipment vanished from a client\'s site. Find the thieves, recover it, and decide what happens to it.',rw:'$0 to $420. Return it, sell it or give it away: each has a price',reward:{$:200,f:[['ironclad',2]]},
 offer:`A broad woman in a grey jacket checks a clipboard by Ironclad's post.\n"A client\'s generators and a rock drill walked out of a fenced compound last night. Sixty thousand dollars of kit. I cannot spare my own people and I cannot call the police. Find it for me."`,
 end:r=>({ret:'You returned the equipment to Ironclad. The client is happy and the thieves\' crew knows it was you.',sell:'You sold the equipment to the Exchange. Ironclad lost the contract, and you did well.',give:'You gave the equipment to the community. Ironclad is furious and the neighbourhood is delighted.'}[r&&r.out]||'The equipment is dealt with.'),
 start(M){const cf=((Story.seedN()+27)&1)?'riders':'kings';M.cf=cf;const bs=near('ironclad',ware,2701,4,35),bw=near('ironclad',isShop,2702,4,40,[bs]),bt=near(cf,ware,2703,4,35,[bs,bw]);M.bs=bs;
  M.props=[prop('q_trk',bs,'Cut chain and tyre tracks','Look at the compound',`A cut chain, heavy tyre tracks heading east, and a dropped glove with a ${cf==='riders'?'rust-coloured club patch':'crown stitched on the cuff'}.`,'trk'),prop('q_eq',bt,'Stolen equipment','Inspect the equipment',`Under tarpaulins: three generators and a rock drill, still stamped with the client's asset tags.`,'eq')];
  put(27,'night','Watchman Ollie',bw,0);put(27,'thief',cf==='riders'?'Spark, a Rust Rider':'Dre, a Kings runner',bt,1)},
 steps:[hear(27,'Sgt. Holt'),
  look(27,'Examine the compound','Go to the marked compound (E at the door) and press E on the glowing spot',['trk']),
  step(27,'night','Ollie','n','Talk to the night watchman','Press E on Ollie at the marked building'),
  step(27,'thief','the thief','res','Confront the thief','Press E on them at the marked building. Talk, pay or fight'),
  look(27,'Find the equipment and secure it','Enter the thief\'s hideout (E at the door) and press E on the covered equipment',['eq']),
  back(27,'Sgt. Holt','Decide what happens to the equipment')],
 T:{giver:c=>{const M=c.M;if(!M.hear)return cv({n0:[tone('ironclad')+'"Start at the compound. Find who did it, get the kit back. How you do that is your business."',[['I will find it','done',()=>{M.hear=1}]]]});
   if(SQ.S.step<5)return remind('"Compound, witness, thief, kit. That is the order."');
   return cv({n0:['Holt checks the asset tags and nods.\n"That is all of it. Now: what happens to it?"',[['Return it to the client','a'],['Sell it to the Exchange. Nobody will know','b'],['Give it to the community','c']]],
    a:['"Good. The client will be thrilled."',[['Take the reward','done',()=>{done(M,'ret',420,[['ironclad',8],[M.cf,-4]],4)}]]],
    b:['She narrows her eyes.\n"If this comes out we lose the contract. Still, money is money."',[['Make the sale','done',()=>{done(M,'sell',380,[['ironclad',-8],['undertow',4]],-5);rl('ironclad','undertow',-6)}]]],
    c:['"Give it away? The client is paying for it."\nShe shakes her head, then almost smiles. "Fine."',[['Hand it over','done',()=>{done(M,'give',0,[['hearth',8],['ironclad',-4],['watch',3]],6)}]]]})},
  night:INFO('n',M=>`Ollie shuffles his feet.\n"A truck came at two in the morning. Dim headlights, one guy in a ${['hooded jacket','leather vest'][M.cf==='kings'?1:0]}. I saw where it turned: towards the old units. I wish I had said something."`,'Thank you, Ollie','"That is all I saw."'),
  thief:c=>{const M=c.M;if(M.res)return remind('"We are done."');return cv({n0:[`${M.cf==='riders'?'Spark':'Dre'} leans on a stack of pallets, arms folded.\n"What do you want? You are Ironclad's errand runner, are you not?"`,[['Talk him into handing it over','a'],['Buy it back for $120','b'],['Take it by force','c'],['Leave','done']]],
    a:['(You make your case.)',[['Persuade',go=>(PD.rep>=3||lvl(M.cf)>=3||lvl('ironclad')>=3)?go('a1'):go('a0')]]],a0:['"Why would I listen to you?"',[['Back','n0']]],a1:['He sighs.\n"Fine. The kit is behind the shutter. Take it and go."',[['Take it','done',()=>{M.res='talk'}]]],
    b:['"One-twenty. Cash."',[['Pay $120',go=>spend(120,'Buying back the equipment')?go('b1'):go('b0')]]],b0:['You are short.',[['Back','n0']]],b1:['He pockets the cash.\n"Behind the shutter. Pleasure."',[['Take it','done',()=>{M.res='buy'}]]],
    c:['His face hardens.\n"You wish."',[['Fight him','done',()=>fight(M.cf==='riders'?'Spark':'Dre',40,[7,12],()=>{M.res='force';fa(M.cf,-3,'Beat up one of their own');toast('He slumps against the pallets and waves you in.')},()=>toast('He shoves you out. Try again.'))]]]})}},
 after:(c,o)=>wd(({ret:'Holt nods.\n"The client is happy. Ironclad is happy. That is a good week."',sell:'"I would say I did not hear what happened to that equipment. I did not."',give:'"The community kitchen has new generators. I pretend I do not know why."'})[o]||'"Thank you."',lv),
 fin:fin(27)});

/* ================= 28. INTERNAL AFFAIRS (Metro Police) ================= */
Q({id:28,fac:'police',n:'Internal Affairs',cat:'Metro Police',unlock:13,hint:'Finish Chapter 1 of the story',giver:'Insp. Dana Farrow',
 refuse:'"I cannot be seen talking to you. Please move along."',
 d:'An honest investigator suspects an officer of taking bribes. Collect the evidence, then choose who receives it.',rw:'$40 to $350. The right hands matter more than the money',reward:{$:200,f:[['police',3]]},
 offer:`A woman in a plain coat stands near the station steps, a thin file under her arm.\n"I work Internal Affairs. A sergeant in this department is taking money to look away. I cannot move on him without proof, and the people I could ask are not all clean. I need an outsider. Are you willing?"`,
 end:r=>({ia:'You gave the evidence to Internal Affairs. The sergeant was suspended, and the department got a little cleaner.',chief:'You took the evidence to the Chief. It vanished, and so did the sergeant\'s trouble. Farrow does not trust you now.',sell:'You sold the evidence to the Velvet Syndicate. The sergeant is untouchable, and you are a little richer.',press:'You leaked the evidence to the press. The scandal was huge, and the whole department is under suspicion.'}[r&&r.out]||'The evidence is dealt with.'),
 start(M){const bl=near('police',isShop,2801,3,35),bw=near('police',ware,2802,4,40,[bl]),bg=near('police',house,2803,3,35,[bl,bw]);
  M.props=[prop('q_led',bl,'Envelope ledger','Read the ledger',`A cash ledger with fortnightly entries: "S.B. $400, shop on Fifth", "S.B. $600, warehouse unit 4". Initials, dates, amounts: payments to a Sgt. Brody.`,'e1'),prop('q_lock',bw,'Evidence locker','Check the locker',`A seized-goods locker, signed out by Brody and never signed back in: sixty thousand dollars of seized cash, and a missing gun.`,'e2')];put(28,'gwen','Gwen Torres',bg,0)},
 steps:[hear(28,'Insp. Farrow'),
  look(28,'Collect the evidence','Enter the marked shop and warehouse (E at the door) and press E on the glowing spots',['e1','e2']),
  step(28,'gwen','Gwen','g','Take a statement from the witness','Press E on Gwen at the marked house. She saw the payments'),
  back(28,'Insp. Farrow','Choose who receives the evidence')],
 T:{giver:c=>{const M=c.M;if(!M.hear)return cv({n0:[tone('police')+'"Sergeant Brody. The ledger is in the marked shop. The seized goods locker is in the marked warehouse. Then a witness, Gwen Torres. Bring me the whole picture."',[['I will collect it','done',()=>{M.hear=1}]]]});
   if(SQ.S.step<3)return remind('"The ledger, the locker, then Gwen Torres. Quietly."');
   return cv({n0:['Farrow flips through your notes and keeps her face blank.\n"This is solid. Now. Who should get it?"',[['Give it to you: Internal Affairs','a'],['Take it to the Chief','b'],['Sell it to the Velvet Syndicate','c'],['Leak it to the press','d']]],
    a:['"Thank you. I will make sure it goes to the right desk."',[['Hand it over','done',()=>{done(M,'ia',350,[['police',9]],6)}]]],
    b:['"The Chief? Are you certain? Fine. It is your call."',[['Take it to the Chief','done',()=>{done(M,'chief',100,[['police',-2]],-3)}]]],
    c:['"I should arrest you for even suggesting it."\nBut you are already gone.',[['Sell it','done',()=>{done(M,'sell',320,[['police',-8],['velvet',5]],-8)}]]],
    d:['"The press? That will blow the department open."\nShe shrugs. "Maybe it needs to."',[['Leak it','done',()=>{done(M,'press',40,[['police',-3],['watch',4],['hearth',2]],3)}]]]})},
  gwen:INFO('g',`Gwen wrings her hands.\n"I clean the sergeant's office. I saw envelopes every other Friday. He locks the drawer the moment I walk in. I never said anything. Who would believe a cleaner?"`,'I believe you','"I have said all I can."')},
 after:(c,o)=>wd(({ia:'Farrow nods.\n"The sergeant is on leave. It is only the beginning. Thank you."',chief:'She does not look at you.\n"Nothing came of it. I wonder why."',sell:'"I do not talk to people like you."',press:'"The department is in a mess. I think it may be good for us."'})[o]||'"Thank you."',lv),
 fin:fin(28)});

/* ================= 29. PROTECT OUR HOME (Neighbourhood Watch) ================= */
Q({id:29,fac:'watch',n:'Protect Our Home',cat:'Neighbourhood Watch',unlock:13,hint:'Finish Chapter 1 of the story',giver:'Edith Sloane',
 refuse:'"I have nothing to say to someone who troubles my neighbours."',
 d:'A crew is making the neighbourhood feel unsafe. Walk the patrol route, find out who they are and deal with it: peacefully if you can.',rw:'$40 to $200. Standing with the Watch and the community depends on how you handle it',reward:{$:120,f:[['watch',2]]},
 offer:`A woman with a torch and a notebook waves at you from outside the Watch's hall.\n"There is a gang of youths loitering on the corner, a bonfire last week, and a broken window. People are frightened. I do not want anybody hurt. Can you help us look after our home?"`,
 end:r=>({talk:'You talked the crew round. The corner is quiet, and the neighbours are noticing.',hall:'You offered the crew a youth night at the hall. The corner is calmer, and neighbours are volunteering.',police:'You called the police. The crew was moved on, and the neighbours are safer.',fight:'You scared the crew off. The corner is quiet, but the neighbours are uneasy about how.'}[r&&r.out]||'The neighbourhood is safer.'),
 start(M){const sd=Story.seedN(),g=Story.S.pos.sq29_giver||(SQ.home(SQ.def(29))||{}).p||{x:plx(),y:ply()};M.cps=SQ.roadPts(g.x,g.y,3,5,16,2901,true);if(M.cps.length<3)M.cps=SQ.roadPts(g.x,g.y,3,4,22,2902,true);M.cp=0;const bk=near('watch',house,2903,4,30);put(29,'kid','Jory, one of the crew',bk,0)},
 steps:[hear(29,'Edith'),
  {t:'Walk the patrol route',h:'On foot, walk to each of the three marked corners to check the neighbourhood',pg:M=>(M.cp||0)+'/'+(M.cps||[]).length,tgt:()=>{const M=SQ.S.m,c=(M.cps||[])[M.cp||0];return c?[[c[0],c[1],'Patrol corner '+((M.cp||0)+1)]]:[]},on:M=>only(29,null),ok:M=>{const c=(M.cps||[])[M.cp||0];if(!c)return true;if(dist([plx(),ply()],c)<36){M.cp=(M.cp||0)+1;toast('Corner '+M.cp+'/'+M.cps.length+' checked.');if(M.cp>=M.cps.length)return true}return false}},
  step(29,'kid','Jory','res','Find the crew and deal with it','Press E on Jory at the marked house. Talk, offer them a place, call the police or scare them off'),
  back(29,'Edith','Report back to Edith')],
 T:{giver:c=>{const M=c.M;if(!M.hear)return cv({n0:[tone('watch')+'"Walk the three corners first so the crew know somebody is watching. Then talk to Jory, the oldest of them. Please be gentle if you can."',[['I will do what I can','done',()=>{M.hear=1}]]]});
   if(!M.res)return remind('"The corners, then Jory. Please try talking first."');
   const o=M.res;return cv({n0:[{talk:'Edith smiles with relief.\n"They actually listened? You are a miracle worker."',hall:'"A youth night at the hall? What a wonderful idea. I will find volunteers."',police:'"The police were quick. Thank you. I hope the youths do not hold a grudge."',fight:'Edith frowns.\n"You scared them? They are only children. But I admit the corner is quiet."'}[o],[['Take the reward','done',()=>{if(o==='talk'){done(M,o,140,[['watch',5]],4);comm(6)}else if(o==='hall'){done(M,o,100,[['watch',6],['hearth',3]],5);comm(9)}else if(o==='police'){done(M,o,200,[['watch',4],['police',4]],2);comm(2)}else{done(M,o,40,[['watch',-2]],-4);comm(-6)}}]]]})},
  kid:c=>{const M=c.M;if(M.res)return remind('"Whatever."');return cv({n0:['Jory leans on the gatepost, hands in his pockets.\n"You are one of those Watch people. We were just hanging out. There is nowhere else to go."',[['Talk it out. I get it','a'],['Offer them the Watch hall on Fridays ($60)','b'],['Call the police','c'],['Scare them off','d'],['Leave','done']]],
    a:['(You try to connect.)',[['Keep talking',go=>PD.rep>=0?go('a1'):go('a0')]]],a0:['"You do not look like someone who cares."',[['Back','n0']]],a1:['He kicks a stone.\n"Fine. We will stay off the corner. But we want somewhere to go."',[['Agree','done',()=>{M.res='talk'}]]],
    b:['He looks up.\n"The hall? Seriously? We could play music."',[['Pay $60',go=>spend(60,'Youth night at the hall')?go('b1'):go('b0')]]],b0:['You are short.',[['Back','n0']]],b1:['"Friday night. We will be there. Do not tell the others I was nice."',[['Deal','done',()=>{M.res='hall'}]]],
    c:['"You would not."\nYou already have your phone out.',[['Call them','done',()=>{M.res='police';PD.heat=Math.max(0,PD.heat)}]]],
    d:['He backs away, then lifts his hands.\n"You do not want to do that."',[['Fight','done',()=>fight('Jory',30,[6,10],()=>{M.res='fight';toast('Jory and his friends scatter.')},()=>toast('Jory shoves you aside. Try again.'))]]]})}},
 after:(c,o)=>{const cm=(SQ.S.f.comm||0);return wd(({talk:'Edith waves.\n"Neighbours keep thanking me. They know it was you."',hall:'"The youth nights are full. A few of the parents even came."',police:'"The corner is quiet. The neighbours feel safer."',fight:'"I hear whispers about how it was done. People are a little afraid."'})[o]+(cm>=8?'\n"Everyone is talking about how good this neighbourhood feels."':cm<0?'\n"Some neighbours would rather not talk to you."':''),lv)},
 fin:fin(29)});
const comm=d=>{try{SQ.S.f.comm=(SQ.S.f.comm||0)+d}catch(e){}};

/* ================= 30. A BETTER TOMORROW (Hearth & Hand) ================= */
Q({id:30,fac:'hearth',n:'A Better Tomorrow',cat:'Hearth & Hand',unlock:13,hint:'Finish Chapter 1 of the story',giver:'Brother Elias',
 refuse:'"We turn nobody away, but you have given us reasons to stop."',
 d:'Hearth & Hand want a community kitchen and garden. Recruit volunteers, gather supplies, solve the funding gap and help on opening day.',rw:'$50 to $200. The way you fund it changes what it becomes',reward:{$:120,f:[['hearth',3]]},
 offer:`A man in an apron is chalking a sign outside the Collective's door: "A BETTER TOMORROW: community kitchen and garden".\n"We have the building and the will. We need hands, supplies and, if I am honest, money. Would you help us make it real?"`,
 end:r=>({own:'You paid for the project yourself. The kitchen opened on time, and the neighbourhood knows who made it possible.',halcyon:'Halcyon paid, with a banner on every wall. The kitchen opened, and so did a few quiet questions.',kings:'The Kings\' money made it happen. The kitchen is open, and so are a few uneasy questions.',small:'You scaled the project down. A small kitchen opened, and some neighbours are disappointed.'}[r&&r.out]||'The project is open.'),
 start(M){const b1=near('hearth',house,3001,3,30),b2=near('hearth',house,3002,3,35,[b1]),s1=near('hearth',isShop,3003,3,35),s2=near('hearth',isShop,3004,3,40,[s1]);M.hall=hqI('hearth');
  M.props=[prop('q_tin',0,'Donated tins',"Collect the donated tins",`Cartons of tinned vegetables and flour, left by the shopkeeper for the kitchen.`,'s1'),prop('q_tool',0,"Garden tools","Pick up the tools",`A crate of spades, trowels and seed packets from the hardware shop.`,'s2')];M.props[0].bi=s1;M.props[1].bi=s2;
  put(30,'v1','Marisol',b1,0);put(30,'v2','Tobias',b2,0);M.set=0},
 steps:[hear(30,'Brother Elias'),
  step(30,'v1','Marisol','a','Recruit a volunteer: Marisol','Press E on Marisol at the marked house'),
  step(30,'v2','Tobias','b','Recruit a volunteer: Tobias','Press E on Tobias at the marked house'),
  look(30,'Gather supplies','Enter the marked shops (E at the door) and press E on the glowing spots',['s1','s2']),
  {t:'Solve the funding problem with Brother Elias',h:'Press E on Elias. The project needs $300. Pay, find a sponsor, take money from someone, or scale it down',tgt:()=>SQ.tgtN('sq30_giver','Elias'),on:M=>only(30,'giver'),ok:M=>!!M.fd},
  {t:'Help set up at the Hearth hall',h:'Go to the Collective\'s headquarters and stay near it for about 10 seconds while the volunteers set up',pg:M=>Math.min(100,Math.round((M.set||0)/10*100))+'%',tgt:()=>SQ.tgtB(SQ.S.m.hall,'Set up here'),on:M=>only(30,null),ok:M=>{const d=SQ.door(M.hall);if(d&&!Pl.in&&dist([plx(),ply()],d)<110)M.set=(M.set||0)+(M.d||.25);return(M.set||0)>=10}},
  back(30,'Brother Elias','Enjoy opening day with Elias')],
 T:{giver:c=>{const M=c.M,k=SQ.S.step;if(!M.hear)return cv({n0:[tone('hearth')+'"First, two volunteers: Marisol and Tobias, at the marked houses. Then the donated supplies from the two marked shops. Then we need to talk about the money."',[['I will start now','done',()=>{M.hear=1}]]]});
   if(k<4)return remind('"Marisol, Tobias, then the supplies."');
   if(k===4)return cv({n0:['Elias spreads out the figures.\n"The kitchen, the garden and a month of food come to three hundred dollars. We are short. I will not lie to you. What do we do?"',[['I will pay the $300 myself','a'],['Ask Halcyon to sponsor it','b'],['Take money from the Kings','c'],['Scale the project down','d']]],
    a:['(You count your money.)',[['Pay $300',go=>spend(300,'A Better Tomorrow')?go('a1'):go('a0')]]],a0:['You do not have $300.',[['Back','n0']]],a1:['He holds your hand.\n"God bless you. Thank you."',[['Done','done',()=>{M.fd='own';M.out='own'}]]],
    b:['(You phone Halcyon.)',[['Make the call',go=>lvl('halcyon')>=2?go('b1'):go('b0')]]],b0:['"Halcyon does not sponsor people it does not trust."',[['Back','n0']]],b1:['A cheque for three hundred arrives with a branded banner.\n"Do not tell anyone about the banner."',[['Accept it','done',()=>{M.fd='halcyon';M.out='halcyon';fa('halcyon',4,'Sponsored a community project');rl('hearth','halcyon',8)}]]],
    c:['(You ask the Kings.)',[['Ask for the money',go=>lvl('kings')>=2?go('c1'):go('c0')]]],c0:['"The Crown does not give money to people it does not trust."',[['Back','n0']]],c1:['An envelope arrives. Elias looks at it for a long time.\n"Where did this come from?" You tell him. He winces, then nods.\n"The kitchen needs it. We will use it."',[['Accept it','done',()=>{M.fd='kings';M.out='kings';fa('kings',5,'Funded a community project');fa('hearth',-3,'Took gang money');rl('hearth','kings',6)}]]],
    d:['He sighs.\n"A smaller kitchen, a smaller garden. It will still help."',[['Agree','done',()=>{M.fd='small';M.out='small'}]]]});
   if(k<6)return remind('"Go up to the hall and help set up. We open soon."');
   const o=M.fd;return cv({n0:[{own:'Opening day. A queue wraps around the block.\n"Look at that! They are here because of you."',halcyon:'Opening day. The banner flutters in the wind. Families queue and smile for the camera.\n"It is a good day, whatever the banner says."',kings:'Opening day. The queue is long, a few faces are grim.\n"It is a good kitchen. I will pray about the money."',small:'Opening day. A short queue, some disappointed faces.\n"It is a start. We will grow it."'}[o],[['Take the reward','done',()=>{if(o==='own')done(M,o,50,[['hearth',10],['watch',3]],7);else if(o==='halcyon')done(M,o,120,[['hearth',5]],4);else if(o==='kings')done(M,o,200,[['hearth',2]],-1);else done(M,o,80,[['hearth',4]],3)}]]]})},
  v1:INFO('a',`Marisol dries her hands on an apron.\n"A kitchen for the neighbourhood? I would love to help. I can cook for forty. Count me in, Saturdays."`,'Thank you, Marisol','"See you at the opening."'),
  v2:INFO('b',`Tobias grins from behind a hedge he is trimming.\n"A garden? Yes! I have seeds and a barrow. Tell Elias I am in."`,'Thank you, Tobias','"See you at the opening."')},
 after:(c,o)=>wd(({own:'Elias waves from the kitchen door.\n"The kitchen is open every night. Come eat with us."',halcyon:'"The banner is still there. The soup is still free. That is what matters."',kings:'"We feed everybody. Even those who gave the money."',small:'"We grow slowly, but we grow."'})[o]||'"Thank you."',lv),
 fin:fin(30)});

/* ===== register the dialogue handlers for the ten faction contacts ===== */
for(const q of SQD){if(!q.fac)continue;const keys=['giver'].concat(Object.keys(q.T||{}).filter(k=>k!=='giver'));for(const k of keys){const key='sq'+q.id+'_'+k;Story.T[key]=function(){return SQ.talkTo(key)}}}
}
