'use strict';
/* ===== CHARACTER MISSIONS: 5 personal missions with people from the story (ids 31-35), built on the side quest engine =====
   They unlock when the main story is complete (free roam), show in the Missions screen under "Characters" and in the tracker, and are saved with
   the side quest state (SQ.S). The definitions live here and are never saved. Choices move a relationship score per character (SQ.S.f.rel, shown in
   the journal) and are remembered (SQ.S.f['o<id>']), so the characters greet you differently afterwards.
   31 Maya (the real Maya, in free roam), 32 Det. Lena Park, 33 Noah Reyes, 34 Adrian Cross, 35 Gus (the betrayer from missions 26 and 49). */
{
const HOMES=['House','Cabin','Apartments','Farmhouse'],house=b=>HOMES.includes(b.n),isShop=b=>b.kp&&b.biz&&['grocery','hardware','clothing','repair','petrol','restaurant'].includes(b.biz),ware=b=>b.n==='Warehouse'||b.n==='Factory'||b.n==='Barn',office=b=>b.n==='Office',anyB=b=>!b.hq;
const cv=nodes=>Story.convo(nodes,'n0',null),dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const spend=(n,why)=>{try{return Eco.spend(n,why)}catch(e){return false}};
const Q=d=>{d.use=d.use||USE;SQD.push(d);SQD.sort((a,b)=>a.id-b.id)};
const bp=(pred,salt,ex)=>{let b=SQ.bpick(pred,salt,ex);if(b<0)b=SQ.bpick(anyB,salt+40,ex);return b};
const hqI=f=>{try{return World.blds.indexOf(Fac.F[f].hq)}catch(e){return-1}};
const fa=(f,d,w)=>{try{Fac.add(f,d,w);Fac.flush()}catch(e){}};
const prep=d=>{PD.rep=Math.max(-100,Math.min(100,PD.rep+d))};
const F_=()=>(Story.S&&Story.S.f)||{},C2=()=>F_().ch2||{},C3=()=>F_().ch3||{},C4=()=>F_().ch4||{},C5=()=>F_().ch5||{};
/* ---- relationships: -10 to +10 per character, kept in SQ.S.f.rel ---- */
const rel=(k,d)=>{const f=SQ.S.f;f.rel=f.rel||{};f.rel[k]=Math.max(-10,Math.min(10,(f.rel[k]||0)+d))};
const rv=k=>(SQ.S.f.rel||{})[k]||0;
const rlab=v=>v>=6?'Close':v>=3?'Trusting':v>=1?'Friendly':v===0?'Acquaintance':v>-3?'Strained':'Estranged';
SQ.relHtml=function(){const f=(this.S&&this.S.f.rel)||{},rows=[['maya','Maya'],['lena','Det. Lena Park'],['noah','Noah Reyes'],['cross','Adrian Cross'],['gus','Gus']];
 return'<h3>Relationships</h3><div class="cg"><div class="card mc">'+rows.map(([k,n])=>'<div class="row"><span style="flex:0 0 150px">'+n+'</span><b>'+rlab(f[k]||0)+'</b></div>').join('')+'</div></div>'};
/* ---- shared quest helpers ---- */
const G=id=>id===31?'maya':'sq'+id+'_giver';
const put=(id,key,name,bi,j)=>{SQ.put('sq'+id+'_'+key,name,bi,j||0);SQ.mark('sq'+id+'_'+key,0)};
const only=(id,key)=>{const M=SQ.S.m;for(const k in(M.reg||{}))SQ.mark(k,key&&k==='sq'+id+'_'+key?1:0);SQ.mark(G(id),key==='giver'?1:0)};
const nk=(id,key)=>key==='giver'?G(id):'sq'+id+'_'+key;
const step=(id,key,label,flag,t,h)=>({t,h,tgt:()=>SQ.tgtN(nk(id,key),label),on:M=>only(id,key),ok:M=>!!M[flag]});
const hear=(id,who)=>({t:'Hear what '+who+' needs',h:'Press E on '+who,tgt:()=>SQ.tgtN(G(id),who),ok:M=>!!M.hear});
const back=(id,who,t)=>({t:t||'Go back to '+who,h:'Press E on '+who,tgt:()=>SQ.tgtN(G(id),who),on:M=>only(id,'giver'),ok:M=>!!M.told});
const look=(id,t,h,flags)=>({t,h,pg:M=>flags.filter(f=>M[f]).length+'/'+flags.length,tgt:()=>{const a=[];(SQ.S.m.props||[]).forEach(p=>{if(!p.done&&flags.includes(p.fl))a.push(...SQ.tgtB(p.bi,p.name))});return a},on:M=>only(id,null),ok:M=>flags.every(f=>M[f])});
const USE=(p,M)=>{if(p.fl)M[p.fl]=1;return{t:p.name,x:p.tx}};
const prop=(id,bi,name,label,tx,fl)=>({id,bi,name,label,tx,fl});
const INFO=(flag,text,btn,after)=>c=>{const M=c.M;if(M[flag])return wd(after||'"That is everything I know."',lv);return cv({n0:[typeof text==='function'?text(M):text,[[btn||'Thank you','done',()=>{M[flag]=1}]]]})};
const done=(M,out,$,f,rp,r)=>{M.out=out;M.rw={$,f:f||[]};if(rp)M.rw.rep=rp;if(r)for(const k in r)rel(k,r[k]);M.told=1};
const fin=id=>M=>{try{SQ.S.f['o'+id]=M.out||''}catch(e){}};
const remind=t=>wd(t,lv);

/* ================= 31. MAYA: THE PAST COMES BACK ================= */
const AFT31={truth:'Maya looks up from the account book and smiles, tired but warm.\n"I keep thinking about the guarantee. He gave everything for a boy who never said thank you. I am angry at both of them, and I am glad you told me all of it."',soft:'Maya is quiet for a moment.\n"I know you left something out. I do not know what, and I am not going to push. But I would rather you trusted me with it next time."',papers:'Maya has pinned a copy of the guarantee inside the shop door, where only she sees it.\n"I read it every morning. It reminds me why I do this. Thank you for letting me read it myself."',silent:'Maya keeps her eyes on the shelves.\n"There is something about my father I am missing. I can feel it. I wish you had told me."'};
Q({id:31,chr:'maya',gk:'maya',n:'Maya: The Past Comes Back',cat:'Maya',giver:'Maya',hint:'Finish the story',
 hb:()=>{const b=F_().shop15;return b!=null?b:hqI('hearth')},
 d:'Maya found her father\'s account book with a page torn out and a name beside it. Follow the clues to find out what he never told her.',rw:'$120 to $180. How you tell her decides how close you become',reward:{$:140},
 offer:`Maya is sorting boxes in the back room of the shop, sleeves rolled.\n"I found my father's account book. A page is torn out, and in the margin he wrote a name: 'W. Esler'. He never mentioned an Esler. I think he kept something from me, and I think it is connected to the company. Will you help me find out what?"`,
 end:r=>({truth:'You told Maya everything. It hurt her, and it brought you closer.',soft:'You told Maya part of it. She knows there is more.',papers:'You let Maya read the papers herself. She took it in her own way.',silent:'You kept the truth from Maya. She does not know what she is missing.'}[r&&r.out]||'Maya knows more about her past.'),
 start(M){const shop=F_().shop15!=null?F_().shop15:hqI('hearth'),nt=bp(office,3101),hw=bp(house,3102,[nt]);M.props=[prop('q_drw',shop,'Locked drawer','Open the drawer',`Inside, a receipt: "Esler, W., 14 Larch Street, ledger copy held at Marlowe & Pike Notaries." Beside it a faded photograph of a boy of sixteen in a stock apron. On the back, in the father's careful hand: "A. on his first day. Good worker. Hungry."`,'d1'),
  prop('q_arch',nt,'Notary archive','Search the archive',`A signed guarantee: "I, Karl Hartmann, guarantee the debts of Cross & Co. Repairs up to $40,000." Signed Karl Hartmann and Adrian Cross. Stapled behind it, a bank notice: the debt was called in twenty-two years ago and paid in full from the Hartmann family's savings.`,'d2')];
  put(31,'walt','Walt Esler',hw,0)},
 steps:[hear(31,'Maya'),
  look(31,'Search the locked drawer in the shop','Enter Hartmann & Daughter (E at the door) and press E on the glowing drawer',['d1']),
  step(31,'walt','Walt','w','Find Walt Esler','Press E on Walt at the marked house. He was the shop\'s bookkeeper'),
  look(31,'Find the guarantee at the notary','Go to the marked office (E at the door) and press E on the glowing archive',['d2']),
  back(31,'Maya','Tell Maya what you found')],
 T:{giver:c=>{const M=c.M,k=SQ.S.step;if(!M.hear)return cv({n0:[`${rv('maya')>=3||C3().mayaBond?'"You were there when I opened the shop. I would not ask anybody else."':'"I would not ask unless it mattered."'}\n"Start with the drawer in the back room. There is a lock I never opened. Then find Walt Esler. If my father hid something, I want to know what."`,[['I will help you find it','done',()=>{M.hear=1}]]]});
   if(k<4)return remind('"The drawer, then Walt Esler, then whatever the paper trail says."');
   return cv({n0:['You lay the papers on the counter. Maya reads the top page twice and sits down on an upturned crate.\n"Cross. My father guaranteed a loan for Adrian Cross. And it cost us everything."',[['Tell her everything: the loan, the savings, why he hid it','a'],['Tell her about Cross, but not what it cost her','b'],['Hand her the papers and let her read them herself','c'],['Say nothing. Some things should stay buried','d']]],
    a:['She listens to every word, her hands pressed together.\n"My college money. He said it was bad luck." She laughs once, unsteadily. "He should have trusted me. But I understand why he did not."',[['Stay with her','done',()=>{done(M,'truth',140,[],3,{maya:3})}]]],
    b:['She nods slowly.\n"That is a lot to take in. Thank you." Her eyes narrow slightly, as if she heard what was left out.',[['Leave it there','done',()=>{done(M,'soft',120,[],1,{maya:-1})}]]],
    c:['She reads in silence while the kettle boils. When she looks up her eyes are red.\n"Give me a minute. I want to understand it my own way."',[['Give her space','done',()=>{done(M,'papers',160,[],3,{maya:2})}]]],
    d:['She studies your face.\n"Something about this does not fit. But fine. I will leave it."',[['Walk away','done',()=>{done(M,'silent',180,[],-2,{maya:-4})}]]]})},
  walt:INFO('w',`Walt peers over his glasses, then sighs.\n"I kept Karl's books for twenty years. He guaranteed a loan for a boy named Adrian, who grew up in his shop. The boy's repair business folded and the bank called the guarantee. Karl's savings, the money for his daughter's studies, gone in a week. He made me swear never to tell her."\nHe presses a card into your hand. "The proof is at Marlowe and Pike, the notaries. I hope you are kinder with it than I was."`,'Thank you, Walt','"I have said all I can."')},
 after:(c,o)=>wd(AFT31[o]||'"Thank you."',lv),
 fin:fin(31)});

/* ================= 32. DETECTIVE LENA PARK: THE LINE BETWEEN ================= */
Q({id:32,chr:'lena',n:'Lena Park: The Line Between',cat:'Det. Lena Park',giver:'Det. Lena Park',hint:'Finish the story',
 hb:()=>hqI('police'),
 d:'Lena has been offered a promotion that comes with a quiet request. Find out who is behind it and whether it is tied to corruption, then decide what to do with the evidence.',rw:'$250 to $400. Her career, her trust and the department all depend on your choice',reward:{$:300,f:[['police',2]]},
 offer:`Lena Park is on the station steps, a folded letter in her hand and no smile.\n"I have been offered Lieutenant. Deputy Chief Ames signed the letter himself. The condition is that I reclassify the Docklands fire file as 'accidental' and close it. I did not ask for the promotion. I want to know why they are paying for my silence. Will you help me find out?"`,
 end:r=>({expose:'You took the evidence to Internal Affairs. Lena kept her badge and lost the promotion.',protect:'You burned the evidence. Lena has her promotion, and she knows how she got it.',hers:r&&r.lena==='exposed'?'You gave Lena the evidence and she took it to Internal Affairs herself. It cost her the promotion and none of her self-respect.':'You gave Lena the evidence. She read it, folded it away, and accepted the promotion. She is not proud.'}[r&&r.out]||'The offer is settled.'),
 start(M){const bf=bp(ware,3201),bl=bp(isShop,3202,[bf]),bi=bp(house,3203,[bf,bl]),br=bp(b=>b.biz==='restaurant'||isShop(b),3204,[bf,bl,bi]);
  M.props=[prop('q_file',bf,'Sealed case file','Open the case file',`The Docklands fire file. Photographs of burn patterns that fit an accelerant, an unsigned fire marshal's page, and a note in a clerk's hand: "Reclassify per D.C. Ames."`,'f1'),prop('q_led',bl,'Payment ledger','Read the ledger',`A shell company, "Larkfield Partners", paying a monthly sum to "W.A.". Beside the entries, the date of every fire in the Docklands district.`,'f2')];
  put(32,'irene','Clerk Irene Doyle',bi,0);put(32,'ruiz','Sgt. Tobias Ruiz',br,1)},
 steps:[hear(32,'Lena'),
  step(32,'irene','Irene','i','Talk to the clerk who typed the order','Press E on Irene at the marked house'),
  look(32,'Find the evidence','Enter the marked warehouse and shop (E at the door) and press E on the glowing spots',['f1','f2']),
  step(32,'ruiz','Sgt. Ruiz','r','Confront Sgt. Ruiz, who lost the evidence','Press E on Sgt. Ruiz at the marked place'),
  back(32,'Lena','Decide what to do with the evidence')],
 T:{giver:c=>{const M=c.M,k=SQ.S.step;if(!M.hear)return cv({n0:[`${rv('lena')>=3?'"You and I have been through worse. ':'"'}Start with the clerk who typed the reclassification order. Then the fire file itself, and the money. I cannot be seen doing this."`,[['I will look into it','done',()=>{M.hear=1}]]]});
   if(k<4)return remind('"The clerk, the file and the ledger, then Sergeant Ruiz. Quietly."');
   return cv({n0:['Lena reads every page twice.\n"Ames. Of course it is Ames. If I sign the paper I am a Lieutenant, and part of this. What do I do?"',[['Take it to Captain Okoye in Internal Affairs','a'],['Burn it. Take the promotion. Nobody gets hurt','b'],['Give her the evidence and let her choose','c']]],
    a:['"It will cost me the promotion." She breathes out. "I never wanted it that way. Do it."',[['Hand it to Okoye','done',()=>{done(M,'expose',250,[['police',6]],4,{lena:4})}]]],
    b:['She stares at you for a long moment.\n"You would burn it for me? I did not ask for that."\nShe does not say no.',[['Light the match','done',()=>{done(M,'protect',400,[['police',-4]],-5,{lena:-3});fa('police',2,'Covered a corruption file')}]]],
    c:['Lena holds the folder against her chest.\n"All right. Give me tonight."',[['Leave her to it','done',()=>{const ex=rv('lena')>=1||!!C4().lenaBond;M.lena=ex?'exposed':'accepted';done(M,'hers',300,ex?[['police',6]]:[['police',-2]],3,{lena:ex?5:1})}]]]})},
  irene:INFO('i',`Irene taps a stack of forms.\n"Deputy Chief Ames dictated it himself. 'Reclassify the Docklands fire as accidental.' He said it would 'clear the way' for a certain detective. I typed it, and I have not slept properly since."`,'Thank you, Irene','"Please keep my name out of it."'),
  ruiz:c=>{const M=c.M;if(M.r)return remind('"I told you everything."');return cv({n0:['Sergeant Ruiz stands very straight and avoids your eyes.\n"What do you want?"',[['"I know who paid you."','a'],['"You lost that file on purpose."','b']]],
    a:['His shoulders drop.\n"Ames. Ten thousand a month to lose the file. I have a mortgage and a sick mother. I am not proud."',[['Listen','done',()=>{M.r=1}]]],
    b:['He swallows.\n"Yes. I was told it was an order. I was told nobody would ask."',[['Listen','done',()=>{M.r=1}]]]})}},
 after:(c,o)=>wd(({expose:'Lena nods as you pass.\n"Okoye\'s team has Ames in an interview room. I am still a Detective. I can live with that."',protect:'Lena\'s Lieutenant bars are new on her shoulders and she does not look at them.\n"I know what you did. I wish you had asked me."',hers:(SQ.S.f.o32==='hers'&&rv('lena')>=4)?'"I took it to Okoye myself. It was the right thing. Thank you for trusting me with it."':'"I took the promotion. Some days I think I made the right call. Other days I do not."'})[o]||'"Thank you."',lv),
 fin:fin(32)});

/* ================= 33. NOAH: THE FINAL STORY ================= */
Q({id:33,chr:'noah',n:'Noah: The Final Story',cat:'Noah Reyes',giver:'Noah Reyes',hint:'Finish the story',
 hb:()=>bp(office,3303),
 d:'Noah has documents about a major story, but the source who gave them to him has vanished. Find her, check what she gave him, and decide whether the story should be published.',rw:'$200 to $320. Publishing, delaying or burying it changes how Noah and the city treat you',reward:{$:240},
 offer:()=>`Noah Reyes is hunched over a laptop on a crate outside the newsroom, three coffee cups lined up beside him.\n"${C5().noah==='cut'?'I know you have no reason to trust me. ':''}I have documents showing the Vane Trust is using the Lantern land swap to push three hundred residents out of their homes. My source, a clerk at the land registry named Pia, handed them to me last week and then vanished. I need to know if it is true, and where she is. Will you help?"`,
 end:r=>({publish:'You published the whole story. The city erupted, and Pia\'s name was in it.',careful:'You published carefully, with Pia\'s identity protected. It hit harder in the end.',spike:'You buried the story. Pia is safe, and so is the Trust.'}[r&&r.out]||'The story is settled.'),
 start(M){const bf=bp(house,3301),bg=bp(isShop,3302,[bf]),bh=bp(b=>b.n==='Cabin'||b.n==='Farmhouse'||house(b),3303,[bf,bg]),br=bp(office,3304,[bf,bg,bh]);
  M.props=[prop('q_desk',bf,'Cleared desk','Search the desk',`Papers swept off in a hurry. Taped under a drawer: a registry pass and a note in a neat hand, "If I vanish, check Larkfield Partners. They are the Vane Trust."`,'n1'),prop('q_reg',br,'Registry ledger','Check the registry ledger',`A land-swap register. Three hundred and twelve homes on the Lantern site transferred to "Larkfield Partners" in one afternoon, authorised by an official whose signature matches the one on Pia's documents.`,'n2')];
  put(33,'ben','Ben Aldous',bg,0);put(33,'pia','Pia Lindqvist',bh,1)},
 steps:[hear(33,'Noah'),
  look(33,'Search Pia\'s flat','Go to the marked house (E at the door) and press E on the glowing desk',['n1']),
  step(33,'ben','Ben','b','Ask Pia\'s friend where she went','Press E on Ben at the marked shop'),
  step(33,'pia','Pia','p','Find Pia and hear her out','Press E on Pia at the marked place'),
  look(33,'Verify her documents at the registry','Go to the marked office (E at the door) and press E on the glowing ledger',['n2']),
  back(33,'Noah','Decide whether the story runs')],
 T:{giver:c=>{const M=c.M,k=SQ.S.step;if(!M.hear)return cv({n0:['"Start at Pia\'s flat. Someone has been through it already, but she might have left something. Then her friend Ben. Then Pia herself. If it is real, I want to run it. If it is not, I do not want to end up like the last time."',[['I will find her','done',()=>{M.hear=1}]]]});
   if(k<5)return remind('"Her flat, Ben, Pia, then the registry. In that order."');
   return cv({n0:['Noah listens without taking notes, which is how you know he is serious.\n"It checks out. All of it. So. Do I run it?"',[['Publish it all, names and everything','a'],['Publish it, but protect Pia and wait for a second source','b'],['Kill the story. It is not worth what it would cost','c']]],
    a:['He grins, then it fades.\n"It will blow the Trust open. Pia will be named. She knows the risk."',[['Run it','done',()=>{done(M,'publish',320,[['hearth',4],['watch',3],['halcyon',-4]],4,{noah:2});toast('Pia: "I would have liked a warning."')}]]],
    b:['He nods slowly.\n"Slower. Harder to ignore. Pia stays safe." He types a note to himself.',[['Hold it for now','done',()=>{done(M,'careful',280,[['police',3],['hearth',3]],5,{noah:4})}]]],
    c:['He stares at you.\n"The one story that could have mattered. And you want me to bin it?"',[['Burn the notes','done',()=>{done(M,'spike',200,[['halcyon',2]],-3,{noah:-3})}]]]})},
  ben:INFO('b',`Ben wipes the counter, not looking at you.\n"She came here on Monday. Hands shaking, asked for cash and a bus map. She said she was going to her aunt's old cabin, the one past the farms. She made me promise not to tell. I think she is in real danger."`,'Thank you, Ben','"I have said too much already."'),
  pia:INFO('p',`Pia sits on the edge of an old bunk, a thermos in both hands.\n"The documents are real. The Trust is moving families out for the Lantern project, quietly, one afternoon at a time. I copied the register. I was scared, so I ran. If Noah prints it, they will come for me."\nShe looks up. "But if nobody prints it, they will do the same to the next three hundred."`,'I understand','"I do not know what to do."')},
 after:(c,o)=>wd(({publish:'Noah is on a call and barely glances up.\n"Three resignations and a council inquiry. I should be happy. Pia will not speak to me, though."',careful:'Noah grins.\n"The second source came through. Front page on Sunday. You were right to wait."',spike:'Noah\'s voice is flat.\n"I see you. I will keep looking at this story, with or without you."'})[o]||'"Thank you."',lv),
 fin:fin(33)});

/* ================= 34. ADRIAN CROSS: A MAN'S AMBITION ================= */
Q({id:34,chr:'cross',n:'Adrian Cross: A Man\'s Ambition',cat:'Adrian Cross',giver:'Adrian Cross',hint:'Finish the story',
 hb:()=>hqI('police'),
 d:'Adrian Cross wants someone to hear how he came to be who he is. Check what the people from his past say, then decide what you think of it.',rw:'$150 to $220. Cross\'s view of you depends on what you say',reward:{$:180},
 offer:()=>({arrested:`Adrian Cross is on the bench outside the station, a guard beside him, his good suit creased.\n"I am allowed ten minutes with a visitor before transfer. You are the only person who has not lied to me in a month. People will say whatever suits them about how I got here. Go and find out what is true. Then come back and tell me what you think."`,testified:`Adrian Cross sits on the station steps under protection, wearing a cheap jacket.\n"I have said what I have to say in court. But there is a version of my life nobody has asked me about. Go and hear it from people who were there. Then come back and tell me what you think."`,scapegoat:`Adrian Cross waits outside the station, hands in his pockets, looking at something that is not there.\n"Vane left me holding everything. I have nothing left but my own story. Hear it from the people who knew me. Then tell me what you think."`}[C5().crossFate]||`Adrian Cross waits outside the station, collar up against the rain.\n"I am told I am a villain, and I have stopped arguing. But nobody has asked how it began. Go and hear it from those who were there. Then tell me what you think."`),
 end:r=>({unmoved:'You told Cross it did not excuse him. He seemed almost relieved to hear it.',pity:'You told Cross you understood. He took it as an insult.',accuse:'You put Strand\'s account to Cross. The mask slipped for a moment.',hartmann:'You asked about Karl Hartmann. Cross told you more than he meant to, and it excused nothing.'}[r&&r.out]||'You heard Cross out.'),
 start(M){const bh=bp(house,3401),bw=bp(ware,3402,[bh]),bo=bp(office,3403,[bh,bw]);
  M.props=[prop('q_crate',bw,'Cross & Co. crates','Open the old crates',`Water-damaged crates stencilled "CROSS & CO. REPAIRS". A bundle of unpaid invoices, a bank letter calling in a guarantee, and a handwritten note: "Never be the one who needs a favour again."`,'x1')];
  put(34,'odessa','Mrs. Odessa Pruitt',bh,0);put(34,'strand','Ewan Strand',bo,1)},
 steps:[hear(34,'Cross'),
  step(34,'odessa','Mrs. Pruitt','o','Talk to the woman who knew him as a boy','Press E on Mrs. Pruitt at the marked house'),
  look(34,'Search the remains of his first business','Go to the marked warehouse (E at the door) and press E on the glowing crates',['x1']),
  step(34,'strand','Strand','s','Talk to his old business partner','Press E on Ewan Strand at the marked office'),
  back(34,'Cross','Tell Cross what you think')],
 T:{giver:c=>{const M=c.M,k=SQ.S.step;if(!M.hear)return cv({n0:[{arrested:'"Mrs. Pruitt knew me as a boy. My first business was in a warehouse, and Ewan Strand was my partner. They will give you three different men. I want to know which one you believe."',testified:'"Mrs. Pruitt was my neighbour. Strand was my partner. There is a warehouse with my first crates in it. Go and see."',scapegoat:'"My old neighbour, my old partner and my old warehouse. That is where it started. Go."'}[C5().crossFate]||'"My old neighbour, my old partner and my old warehouse. That is where it started. Go and see."',[['I will hear them out','done',()=>{M.hear=1}]]]});
   if(k<4)return remind('"Mrs. Pruitt, the warehouse, then Strand. Hear all of it."');
   const hart=SQ.S.done.includes(31);return cv({n0:['Cross listens with his jaw set.\n"So. You have heard the people who knew me. What do you make of it?"',[['It does not excuse what you did','a'],['I understand why you became this','b'],['Strand says you stole his designs and had him blacklisted','c'],...(hart?[['Tell me about Karl Hartmann','d']]:[])]],
    a:['A flicker, almost relief.\n"Good. Nothing excuses it. That is why I never apologised."',[['Leave','done',()=>{done(M,'unmoved',220,[['police',1]],2,{cross:2})}]]],
    b:['His face closes like a door.\n"Do not mistake understanding for forgiveness. Pity me and I will remember it."',[['Leave','done',()=>{done(M,'pity',150,[],0,{cross:-2})}]]],
    c:['The mask slips for a moment.\n"Ewan could not run a bake sale. I did what I had to. If you want to call it theft, call it theft."',[['Leave','done',()=>{done(M,'accuse',180,[],2,{cross:-1})}]]],
    d:['Cross is silent for a long time.\n"Karl guaranteed my first loan. When it collapsed I asked him for a second, because my mother was dying. He said no. He was right to say no. I never forgave him for being right."\nHe lifts his eyes. "That is not an excuse. It is only what happened."',[['Leave','done',()=>{done(M,'hartmann',200,[],3,{cross:1})}]]]})},
  odessa:INFO('o',`Mrs. Pruitt folds her arms in the doorway.\n"Adrian? His mother cleaned offices at night and he ran errands for Karl Hartmann's shop from the age of fourteen. Quick, sharp, never said thank you. He swore he would never be poor again. I believed him. I did not like what that did to him."`,'Thank you','"I have said what I remember."'),
  strand:INFO('s',`Strand sits very still behind a bare desk.\n"Adrian was the best salesman I ever met. We built Cross and Company from nothing. When the bank got nervous he went to a rival investor, signed a deal behind my back and took the designs. I was blacklisted from every supplier in the city by the following week. He did not so much as look at me."`,'I hear you','"That is all of it."')},
 after:(c,o)=>wd(({unmoved:'Cross barely turns his head.\n"You are the only one who does not flatter me. Do not lose that."',pity:'Cross does not look at you.\n"I do not need pity. Go and be kind to someone else."',accuse:'Cross\'s voice is cold.\n"Strand has a long memory. So do I."',hartmann:'Cross meets your eyes for a moment.\n"I said more than I meant to. Do not think it changes anything."'})[o]||'"We have spoken."',lv),
 fin:fin(34)});

/* ================= 35. THE BETRAYER: ONE LAST CHANCE ================= */
Q({id:35,chr:'gus',n:'The Betrayer: One Last Chance',cat:'Gus',giver:'Gus',hint:'Finish the story',
 hb:()=>bp(b=>b.biz==='restaurant'||isShop(b),3501),
 d:'Gus, who sold you out to Meridian, says he has changed and has information that matters. Work out whether he is telling the truth, then decide what to do with him.',rw:'$100 to $300. Trusting him, turning him away or giving him one test all have a price',reward:{$:200},
 offer:()=>{const t=C4().gusTrust,sp=C3().gusSpy;return`Gus is waiting at a corner table, hat in his hands, a coffee going cold.\n"${sp?'I know I sold you out once, and you let me back in. ':'I know I let you down. '}${t==='refuse'?'You told me to stay away, and I did. ':t==='trust'?'You trusted me at the end, and I have not forgotten it. ':''}I have changed. I have a name for you, and a locker with proof. Will you let me show you?"`},
 end:r=>({redeemed:'You trusted Gus and he kept his word.',burned:'You trusted Gus and he betrayed you again.',wronged:'You turned Gus away. He was telling the truth.',saved:'You turned Gus away, and you were right to.',proved:'You gave Gus one more chance and he proved himself.',contained:'You gave Gus one more chance. He failed, but you were ready for it.'}[r&&r.out]||'You decided about Gus.'),
 start(M){const hon=((Story.seedN()+35)%3)!==0;M.h=hon;const bl=bp(ware,3502),bm=bp(isShop,3503,[bl]);
  M.props=[prop('q_lock',bl,'Locker 14','Open the locker',hon?`Inside: a second ledger in Keller's handwriting, with payments to three city officials still unaccounted for. Gus's name is nowhere in it, apart from a note: "G. quit. Do not trust him."`:`Inside: nothing but old newspaper cuttings, a few pawn tickets and a note on top, in Gus's handwriting: "Nothing here. But they will believe you."`,'g1')];put(35,'mina','Mina Castellan',bm,0)},
 steps:[hear(35,'Gus'),
  look(35,'Check the locker Gus told you about','Go to the marked warehouse (E at the door) and press E on the glowing locker',['g1']),
  step(35,'mina','Mina','m','Ask the café owner about Gus','Press E on Mina at the marked shop. Gus says he has been working for her'),
  back(35,'Gus','Decide what to do about Gus')],
 T:{giver:c=>{const M=c.M,k=SQ.S.step;if(!M.hear)return cv({n0:['"Locker 14 in the warehouse on your map. Then Mina Castellan, who has let me work in her café for six weeks. Check it all. I would not believe me either."',[['I will check','done',()=>{M.hear=1}]]]});
   if(k<3)return remind('"The locker, then Mina. Take your time."');
   const hon=!!M.h;return cv({n0:['Gus watches your face.\n"Well. What did you find? And what do we do now?"',[['I trust you. Take the key to Locker 14 and finish it','a'],['No. I am done with you','b'],['One last chance. A small test first','c']]],
    a:[hon?'Gus\'s eyes fill.\n"You will not regret this. I swear."':'His smile does not reach his eyes.\n"You will not regret this."',[['Give him the key','done',()=>{if(hon)done(M,'redeemed',300,[],6,{gus:4});else{done(M,'burned',100,[],-4,{gus:-4});Eco.q(-150,'Gus took the money')}}]]],
    b:[hon?'He nods, very slowly.\n"I deserve that. Goodbye."':'He shrugs.\n"Suit yourself."',[['Walk away','done',()=>{if(hon)done(M,'wronged',100,[],-2,{gus:-3});else done(M,'saved',160,[],3,{gus:-1})}]]],
    c:['"A test. Fine." He sets his hat on the table.\n"Tell me where and when."',[['Set the test','done',()=>{if(hon)done(M,'proved',220,[],4,{gus:3});else done(M,'contained',140,[],2,{gus:-1})}]]]})},
  mina:INFO('m',M=>M.h?`Mina laughs softly.\n"Gus? He has been here every morning for six weeks. He gives every cent of his tips to the till and he cried when my cat died. Whatever he did before, he is trying."`:`Mina lowers her voice.\n"He has been late all week. Two men in grey coats came on Tuesday and he took an envelope from them. I did not say anything. I did not want to be wrong."`,'Thank you, Mina','"I do not want to be involved."')},
 after:(c,o)=>wd(({redeemed:'Gus lifts his cup at you.\n"Six weeks sober, one week trusted. I will not waste it."',burned:'Gus will not look at you. The café owner shakes her head.',wronged:'Gus is gone. Mina tells you quietly that he left town the same night.',saved:'Gus is nowhere to be found. You hear he has taken a boat out of the city.',proved:'Gus gives you a small nod across the room.\n"Still here. Still trying."',contained:'Gus is sitting alone, sullen.\n"You knew. You always knew."'})[o]||'"..."',lv),
 fin:fin(35)});

/* ===== Maya is the real story character: in free roam she offers, runs and remembers mission 31 herself ===== */
{const om=Story.T.maya;Story.T.maya=function(d,m,M,S){const self=this,args=arguments;
  try{if(SQ.S&&SQ.S.act===31||(!m&&S&&S.f&&S.f.ch5&&S.f.ch5.free)){const q=SQ.def(31),a=SQ.S.act;
   if(q&&(a===31||(!a&&!SQ.S.done.includes(31)&&SQ.unlocked(q)))){const r=SQ.talkTo('sq31_giver');if(r)return r}
   if(q&&SQ.S.done.includes(31)){const f=SQ.S.f,n=f.m31g||0;if(n<2){f.m31g=n+1;return Story.convo({n0:[AFT31[f.o31]||'"Hello again."',[['Anything new?',go=>om.apply(self,args)],['Leave','done']]]},'n0',null)}}}}catch(e){console.warn('maya 31',e)}
  return om.apply(this,arguments)}}

/* ===== register the dialogue handlers for the people in these missions ===== */
for(const q of SQD){if(!q.chr)continue;const keys=['giver'].concat(Object.keys(q.T||{}).filter(k=>k!=='giver'));for(const k of keys){const key='sq'+q.id+'_'+k;Story.T[key]=function(){return SQ.talkTo(key)}}}
}
