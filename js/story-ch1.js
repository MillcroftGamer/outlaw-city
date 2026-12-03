'use strict';
/* ===== STORY CHAPTER 1: "A FRESH START" (missions 1-13). Uses the engine in story.js (steps polled ~4x/s, markers, tracker, saves). ===== */
ITEMS.maya_parcel={n:"Maya's Parcel",i:'📦',c:'#c9a46a',type:'misc',max:1,d:'A small wrapped parcel Maya asked you to deliver to her friend Theo.'};

/* ---------- helpers ---------- */
Story.homeB=function(){const h=typeof Housing!=='undefined'&&Housing.S&&Housing.S.home;return h&&!h.cut?h.b:null};
Story.atDoor=function(b,r){if(!b)return false;if(Pl.in===b)return true;const[x,y]=bdoor(b);return Math.hypot(x-plx(),y-ply())<(r||40)};
Story.funds=()=>PD.money+PD.bank;
Story.has=function(k){return !!this.npcOf(k)};
Story.near=function(k,r){const p=this.S.pos[k];return !!p&&Math.hypot(p.x-plx(),p.y-ply())<(r||90)};
Story.pos2=function(key,label){return()=>{const p=Story.S.pos[key];return p&&Story.has(key)?[[p.x,p.y,label]]:[]}};
Story.spotNear=function(x,y,j){let skip=j|0;for(let r=18;r<=90;r+=12)for(let k=0;k<8;k++){const a=k*.785+r*.1,px=x+Math.cos(a)*r,py=y+Math.sin(a)*r,tx=px/TS|0,ty=py/TS|0;if(tx<2||ty<2||tx>=W-2||ty>=H-2)continue;try{if(NPC.ps(tx,ty)===1){const t=World.tiles[ty*W+tx];if(t===T.WALK||t===T.DIRT||t===T.CONC||t===T.GRASS){if(skip-->0)continue;return{x:tx*TS+8,y:ty*TS+8}}}}catch(e){}}return{x:x+(j|0)*14,y:y}};
/* put a named story NPC at a building door (or at a fallback point). Reuses the person if they already exist. */
Story.npcAt=function(key,name,b,fb,j){let p;if(b){const[x,y]=bdoor(b);p=this.spotNear(x,y+4,j)}else p=fb||this.spot(260,520);
 if(this.S.npc[key]!=null){this.S.pos[key]=p;return this.npcOf(key)}this.S.pos[key]=p;return this.pickNpc(key,p.x,p.y,name)};
/* a spot near a building's door that is at least minD px from every spot already used (so people never stand on top of each other) */
Story.spreadAt=function(b,used,minD){const md=minD||46,others=()=>used.concat(Object.values((this.S&&this.S.pos)||{}));if(!b){const q=this.spot(260,520);used.push(q);return q}const[x,y]=bdoor(b);for(let j=0;j<60;j++){const p=this.spotNear(x,y+4,j);if(others().every(q=>Math.hypot(q.x-p.x,q.y-p.y)>=md)){used.push(p);return p}}const p=this.spotNear(x,y+4,0);used.push(p);return p};
/* bring a recurring character to where the next mission needs them (never pops in front of the player) */
Story.placeNear=function(key,name,r0,r1){const d=this.npcOf(key);if(d&&d.on&&Math.hypot(d.x-plx(),d.y-ply())<340){this.S.pos[key]={x:d.x,y:d.y};return d}
 const p=this.spot(r0||360,r1||560);return this.npcAt(key,name,null,p)};
/* n buildings 20-70 tiles away, spread out */
Story.destPick=function(n,avoid){const px=plx(),py=ply(),sd=this.seedN(),c=[];
 for(const b of World.blds){if(b.ab||b.leg||b.dc==null||b.hq||b.fac)continue;const[x,y]=bdoor(b),d=Math.hypot(x-px,y-py)/TS;if(d<20||d>70)continue;c.push({b,x,y,q:hash(b.x,b.y,sd)})}
 c.sort((a,b)=>a.q-b.q);const out=[];for(const o of c){if(out.length>=n)break;if(avoid&&avoid.includes(World.blds.indexOf(o.b)))continue;if(out.every(q=>Math.hypot(q.x-o.x,q.y-o.y)>15*TS))out.push(o)}
 for(const o of c){if(out.length>=n)break;if(!out.includes(o))out.push(o)}return out.map(o=>World.blds.indexOf(o.b))};
/* nearest building matching pred that is not in the used list */
Story.pickB=function(pred,used){const px=plx(),py=ply();let best=null,bd=1e9;for(const b of World.blds){if(b.ab||b.leg||b.dc==null||used.includes(b)||!pred(b))continue;const[x,y]=bdoor(b),q=Math.hypot(x-px,y-py);if(q<bd){bd=q;best=b}}return best};
/* what to do at each of mission 1's landmarks (rebuilt for a mission 1 that was already running) */
Story.lmKinds=function(M){if(!M.lk){M.lk={};for(const i of(M.lm||[])){const b=World.blds[i];M.lk[i]=!b?'enter':(b.biz==='grocery'||b.biz==='restaurant')?'eat':b.list?'home':b.biz==='bank'?'bank':'enter'}}return M.lk};
/* what to do at each stop of Maya's tour (rebuilt for a mission 6 that was already running before the actions were added) */
Story.tourKinds=function(M){if(!M.kd){M.kd={};for(const i of(M.tour||[])){const b=World.blds[i];M.kd[i]=!b?'eat':b.biz==='bank'?'bank':b.biz==='petrol'?'fuel':'eat'}}return M.kd};
/* mission 9: Rosa asks for three of one specific item (never the burgers you start with) */
Story.favItem=function(M){if(!M.item)M.item=['chips','soda','coffee','water'][Story.seedN()%4&3];return M.item};
Story.itemCount=id=>PD.inv.reduce((a,s)=>a+(s&&s.id===id?s.n:0),0);
Story.itemShop=function(id){return Story.pickB(b=>{const B=BIZ[b.biz];return B&&!B.nosell&&B.s.includes(id)&&(b.biz==='grocery'||b.biz==='petrol'||b.biz==='restaurant')},[])||Story.pickB(b=>{const B=BIZ[b.biz];return B&&!B.nosell&&B.s.includes(id)},[])};
/* mission 10: how you react to the street argument (two ways to stop it, three ways to make it worse) */
Story.streetEnd=function(kind){const S=this.S,M=S.m,fa=(id,n)=>{try{if(Fac.F&&Fac.F[id])Fac.add(id,n,'The corner argument',true)}catch(e){}},rep=n=>{PD.rep=Math.max(-100,Math.min(100,PD.rep+n))},fin=txt=>N(txt,['Walk away',()=>{M.out=1;return null}]);S.f.street=kind;
 if(kind==='calm'){rep(1);fa('kings',1);fa('velvet',1);toast('+1 reputation');return fin('You step between them with both hands raised.\n"Everybody breathe. Nobody needs a funeral over a corner."\n\nIt takes a long, tense minute. Then the Kings man spits, the Velvet man shrugs, and both crews drift apart.\n\n"Brave," the bystander says. "Or stupid. Maybe both."\n\n(+1 reputation. Both gangs think a little better of you.)')}
 if(kind==='police'){toast('The argument breaks up');return fin('"Police! Two streets over, and they are coming this way!"\n\nHeads snap round. Nobody wants a patrol here. The Kings man curses, the Velvet man pulls his hood up, and both crews are gone before you can blink.\n\n"Quick thinking," the bystander says. "That works once."\n\n(The argument is over, and nobody holds a grudge.)')}
 if(kind==='egg'){rep(-2);fa('kings',-2);fa('velvet',-2);toast('You made it worse');return fin('"Are you going to let him say that?" you call out, loud enough for both sides to hear.\n\nThe silence lasts half a second. Then the first punch lands, and the whole corner erupts. You get out of the way as shouts and bottles fly.\n\n"What did you DO?" the bystander hisses. Sirens start up a few streets away.\n\n(-2 reputation. Both gangs mark you as someone who stirs up trouble.)')}
 if(kind==='kings'){fa('kings',3);fa('velvet',-3);toast('The Kings like you. Velvet does not.');return fin('"He is right, and you know it," you say, nodding at the Kings man.\n\nThe Kings man grins. "Finally, someone with sense." The Velvet men turn their eyes on you, cold and slow, and the shoving starts again as they back off, swearing.\n\n"You picked a side," the bystander says quietly. "Now it picks you."\n\n(Ashfall Kings +3, Velvet Syndicate -3.)')}
 fa('velvet',3);fa('kings',-3);toast('Velvet likes you. The Kings do not.');return fin('"They have a point," you say, nodding at the Velvet man.\n\nThe Velvet man smiles thinly. "Smart." The Kings men glare at you, and the argument gets uglier as they shoulder away, swearing.\n\n"You picked a side," the bystander says quietly. "Now it picks you."\n\n(Velvet Syndicate +3, Ashfall Kings -3.)')};
Story.foodCount=()=>PD.inv.reduce((a,s)=>a+(s&&ITEMS[s.id]&&ITEMS[s.id].type==='food'?s.n:0),0);
Story.takeFood=function(n){let k=n;for(let i=0;i<PD.inv.length&&k>0;i++){const s=PD.inv[i];if(s&&ITEMS[s.id]&&ITEMS[s.id].type==='food'){const t=Math.min(k,s.n);s.n-=t;k-=t;if(s.n<=0)PD.inv[i]=null}}invChanged()};
Story.cheapLease=function(){let q=1e9;for(const b of World.blds){if(!b.list||b.ab)continue;const r=Housing.rent(b);if(r<q)q=r}return q<1e9?q*2:0};
/* all the markers for a list of building indexes that are not yet visited */
Story.pts=function(arr,vis,label){const a=[];(arr||[]).forEach(i=>{if(!(vis||{})[i]){const b=World.blds[i];if(b){const[x,y]=bdoor(b);a.push([x,y,label||bName(b)])}}});return a};
Story.visit=function(arr,vis,r,msg){const px=plx(),py=ply();for(const i of(arr||[])){if(vis[i])continue;const b=World.blds[i];if(!b)continue;const[x,y]=bdoor(b);if(Math.hypot(x-px,y-py)<(r||52)||Pl.in===b){vis[i]=1;if(msg)toast(msg)}}return(arr||[]).every(i=>vis[i]||!World.blds[i])};

/* ---------- the secret meeting prop inside the warehouse (mission 13) ---------- */
IO.qmeet=(g,o,t)=>{BX(g,o,'#3b302a','#1d1612');Q(g,'rgba(255,200,90,'+(.45+.3*Math.sin(t*3))+')',o.x+2,o.y+o.h-3,o.w-4,2);Q(g,'#caa45a',o.x+o.w/2-1,o.y+4,2,2)};
IA.qmeet=o=>(Story.S&&Story.S.on&&Story.S.m&&Story.S.m.bi!=null&&!Story.S.m.heard)?{n:'Back office door',a:[E_('Listen in',()=>Story.listen())]}:null;
{const og=Int.gen;Int.gen=function(b){const r=og.apply(this,arguments);try{const S=Story.S;if(S&&S.on&&S.m&&S.m.bi!=null&&S.m.kind==='meet'&&World.blds[S.m.bi]===b&&!S.m.heard&&!this.o.some(o=>o.k==='qmeet')){const f=this.free(22,14);if(f){const o={k:'qmeet',x:f[0],y:f[1],w:22,h:14,s:0};this.o.push(o);this.sol.push({x:f[0],y:f[1],w:22,h:14,o})}}}catch(e){}return r}}
Story.listen=function(){const M=this.S.m,ok=(l,n)=>[l,()=>n];
 const f=N('A third voice, older and calm: "By spring there will be no independent shops left in this district. Then the street belongs to us, and the landlords will sell on our terms."\n\n(Someone slides a thick folder across the table. You catch the first page: a list of shop names. Rosa\'s Corner is on it.)',['Keep listening',()=>N('"And the girl who runs packages? The one asking questions?"\n"Handled."\n"Not yet. Find her before she talks to anyone else."\n\nYour stomach drops. They mean Maya.',['...',()=>{M.heard=1;return N('A chair scrapes. Footsteps head for the door.\n\n"Did you hear something?"\n\nGet out. Now.',['Slip away',()=>null])}])]);
 panel('The Back Office','(Behind the thin door, voices. Low and calm. You press close.)\n\n"The Alvarez corner shop signs on Friday. That makes eleven."\n"Eleven out of forty-one. The owners think they are selling to a friendly investor. They have no idea who is behind it."',[['Keep listening',()=>N('"The Ashfall boys and the Velvet people are fighting over the corners we have not cleared yet. Let them. Every fight closes another shop."\n"Convenient."\n"It is not luck. It is planning."',['Lean closer',()=>f])]])};

/* ---------- people: dialogue by NPC key ---------- */
const ok0=['OK',()=>null],lv=['Leave',()=>null];
const wd=(s,...c)=>N(s,...c);
Story.T.maya=function(d,m,M,S){const id=m?m.id:0;
 if(id===6){if(!M.met)return wd('A young woman in a courier jacket looks you up and down and grins.\n"You have the look. Fresh off the bus, a bit lost, trying not to show it. I am Maya. I run packages all over this district, so I know everybody."',
   ['I just moved here',()=>wd('"Thought so. Listen, the city eats people who do not know it. Let me show you the three places that matter: a bank, a fuel stop and somewhere to eat. I have marked them on your map. Go to each one yourself and do one thing there: pay a visit to the bank (deposit or withdraw some money), step into the fuel stop, and buy something where you can eat. Then come back and find me."',['Okay, I will check them out',()=>{M.met=1;S.f.maya=1;Story.mk('maya',0);return null}])],['Not now',()=>null]);
  if(!M.tdone)return wd('"Go on, the marked spots. I will meet you after."',lv);
  if(!M.done)return wd('"See? Not so scary. You know what, you are all right. Come find me whenever you need a friend in this city."',['Thanks, Maya',()=>{M.done=1;return null}]);return wd('"Take care."',lv)}
 if(id===7){if(!M.got)return wd('"Perfect timing. A friend of mine, Theo, is waiting on this parcel and I cannot leave my route. Can you take it to him? He is marked on your map. Do not drop it, do not open it, and do not be late."',
   ['I will take it',()=>{if(!Story.give('maya_parcel'))return wd('"Your pockets are full. Make room first."',lv);M.got=1;Story.mk('maya',0);return wd('"You are a star. He will pay you for the trouble."',ok0)}],['Not right now',()=>null]);
  return wd('"Theo is waiting. The marked spot on your map."',lv)}
 if(id===11){if(!M.here)return wd('"You came! Grab a drink and go talk to people. Lena, Mr. Okoye and Priya are all here. They have been through a lot this year."',lv);
  if(!['lena','okoye','priya'].every(k=>!Story.has(k)||(M.g||{})[k]))return wd('"Talk to the others first. Then come back to me."',lv);if(M.mdone===2)return wd('"Thank you for coming."',lv);
  return wd('"So? What did you hear?" She listens as you tell her. Her smile fades.\n"Shops closing, rents jumping, new buyers nobody has met. That is not an accident. Thank you for coming."',['Go on...',()=>{M.mdone=2;return null}])}
 if(id===12){if(!M.rep&&Object.keys(M.ppl||{}).length>=3)return wd('"You asked around? Tell me everything."',['Share the clues',()=>wd('You tell her about the buyers nobody knows, the offers that expire in 48 hours, and the shops with matching paperwork.\nMaya goes quiet.\n"There is a pattern. I knew it. I just needed someone else to see it too."',['...',()=>{M.rep=1;Story.mk('maya',0);return null}])]);
  return wd('"Ask around the shops. Owners know the most. Ask them about the closures. Come back when you have three answers."',lv)}
 if(id===13){if(!M.lead)return wd('"There is a warehouse on the edge of the district. Every shop that closed had paperwork from a company with a mailbox there. Nobody goes in, but trucks come at night. Marked on your map. Be careful. Look, do not touch. And do not get caught."',['I will check it out',()=>{M.lead=1;Story.mk('maya',0);return null}],['Let me think',()=>null]);
  return wd('"Be careful. Please."',lv)}
 if(!S.f.maya)return wd('"Hey! Have we met?"',lv);
 if(S.act1)return wd('"The warehouse... I keep thinking about what we heard. We are going to need help. Keep your head down."',lv);
 return wd(['"Hey, you. How is the city treating you?"','"Keep at it. You are doing better than most newcomers."','"Come find me if you need anything. I am always on my route."'][(S.done.length)%3],lv)};
Story.T.gus=function(d,m,M,S){const id=m?m.id:0;
 if(id===3){if(!(M.g&&M.g.gus))return wd('An older man with a thermos sits on a crate outside the building. He nods slowly.\n"New face. I am Gus. I have looked after this block thirty years. Rent is due on time and the stairs are not to be left dirty. Anything else, ask."',
   ['Any advice?',()=>wd('"Do not borrow from anyone you cannot look in the eye. Work honest. And keep your bills paid, always. The block is changing. New people, new rules."',['Thanks, Gus',()=>{M.g=M.g||{};M.g.gus=1;Story.mk('gus',0);return null}])],['Just saying hello',()=>{M.g=M.g||{};M.g.gus=1;Story.mk('gus',0);return null}]);
  return wd('"Go and meet the others. Rosa has the corner shop, and Dev is somewhere around."',lv)}
 if(id===8){if(M.paid)return wd('"Good. That is how you stay out of trouble."',lv);
  return wd('"There you are. The building account is overdue by $'+M.bill+', utilities and a late charge. I put the notice on your door. I can give you a few days, but not weeks."',
   Story.funds()>=M.bill?['Pay $'+M.bill+' now',()=>{if(!Housing.pay(M.bill,'Overdue building bill'))return wd('"You are short. Come back when you have it."',lv);M.paid=1;Story.mk('gus',0);return wd('"Receipt. Keep it somewhere safe. And do not let it get this far again."',ok0)}]:['I am a bit short right now',()=>wd('"Then work. Earn it. Come back when you have $'+M.bill+'."',ok0)],lv)}
 return wd(['"Mind the stairs."','"The block is changing, mark my words."','"Keep your bills paid and you will be fine."'][(S.done.length)%3],lv)};
Story.T.rosa=function(d,m,M,S){const id=m?m.id:0;
 if(id===3){if(!(M.g&&M.g.rosa))return wd('A woman in an apron sweeps the step of a small shop. "Rosa Alvarez. Rosa\'s Corner. You are the new one? Good. Come in some time, the coffee is cheap and the gossip is free."',
   ['What is the neighbourhood like?',()=>wd('"Friendly. Used to be, anyway. Lately there are strangers in good suits making offers to shop owners. Offers too good to be true. I told them no. I will keep telling them no."',['Good luck, Rosa',()=>{M.g=M.g||{};M.g.rosa=1;Story.mk('rosa',0);return null}])],['Nice to meet you',()=>{M.g=M.g||{};M.g.rosa=1;Story.mk('rosa',0);return null}]);
  return wd('"Go on, meet the others."',lv)}
 if(id===9){const it=ITEMS[Story.favItem(M)];if(!M.asked)return wd('"Oh! Perfect timing. My supplier did not show and I have a lunch rush. I need three '+it.n+' (the '+it.i+'), and only that. Not whatever you have in your pockets. The grocery sells them. I will pay you more than you spend."',
   ['I will get them',()=>{M.asked=1;return wd('"Bless you. Three '+it.n+', then come straight back. I have marked the shop on your map."',ok0)}],['Sorry, busy',()=>null]);
  if(!M.paid){const n=Story.itemCount(Story.favItem(M));if(n<3)return wd('"Three '+it.n+', remember. You have '+n+'. Burgers and other food will not do. The grocery sells them."',lv);
   return wd('"Is that three '+it.n+'? You are a lifesaver."',['Hand them over',()=>{for(let k=0;k<3;k++)Story.take(Story.favItem(M));M.paid=1;S.f.rosa=1;Story.mk('rosa',0);return wd('Rosa tucks the food away and presses a few bills into your hand.\n"I owe you. Honestly. If anything ever happens around here, tell me first."',ok0)}],lv)}
  return wd('"Thank you again."',lv)}
 if(id===12&&!(M.ppl&&M.ppl[d.id])){return wd('Rosa wipes the counter without looking up.\n"The strangers in suits came back. They offered double. Double! For a shop that earns this little. I said no again. They said, "We will check again on Friday." It did not sound friendly."',['That is worrying',()=>{M.ppl=M.ppl||{};M.ppl[d.id]=2;const k=Object.keys(M.ppl).length;return wd('"Tell Maya, if you see her."'+(k>=3?'\n\n(That is three people. Maya will want to hear this.)':'\n\n('+k+'/3 people asked.)'),ok0)}])}
 if(S.f.rosa)return wd('"Hello, friend. The coffee is on the house."',lv);
 return wd('"Come in some time. The coffee is cheap."',lv)};
Story.T.dev=function(d,m,M,S){const id=m?m.id:0;
 if(id===3){if(!(M.g&&M.g.dev))return wd('A lanky kid in a hoodie lounges against the wall. "Dev. I know everybody who matters. You need work, you ask. Money, you ask. Trouble..." He grins. "...you do not ask me."',
   ['Know anyone called Maya?',()=>wd('"Maya the courier? Everyone knows Maya. She is on her route most days. You will bump into her. She likes people who actually work for a living."',['Good to know',()=>{M.g=M.g||{};M.g.dev=1;Story.mk('dev',0);return null}])],['Cool. See you around',()=>{M.g=M.g||{};M.g.dev=1;Story.mk('dev',0);return null}]);
  return wd('"Done with the intros? Rosa and Gus are around too."',lv)}
 return wd('"Yo. Nothing to report. Quiet day."',lv)};
Story.T.theo=function(d,m,M,S){const id=m?m.id:0;
 if(id===7){if(!M.got)return wd('"Is Maya sending something? I am waiting for a parcel."',lv);if(M.dlv)return wd('"Thanks again."',lv);
  return wd('A man in a work apron looks up from a workbench of tools.\n"You are Maya\'s runner? Is that the parcel?"',['Hand over the parcel',()=>{Story.take('maya_parcel');M.dlv=1;S.f.theo=1;return wd('Theo unwraps a corner and nods.\n"It is all here. Maya never lets me down. Tell her I owe her one. And here, for the trouble."',ok0)}],lv)}
 return wd('"Good to see you. Maya says nice things about you."',lv)};
/* a gathering guest talks to you in a short branching conversation; the last line marks them as met */
const guest=(key,tree)=>function(d,m,M,S){const id=m?m.id:0;
 if(id===11){M.g=M.g||{};if(M.g[key])return wd('"Enjoy the evening."',lv);
  const node=nm=>{const[txt,opts]=tree[nm];const ch=opts.map(([l,to])=>[l,()=>{if(to==='done'){M.g[key]=1;Story.mk(key,0);return null}return node(to)}]);if(nm==='n0')ch.push(['Excuse me for a moment',()=>null]);return wd(txt,...ch)};
  return node('n0')}
 return wd('"Good to see you again."',lv)};
Story.T.lena=guest('lena',{
 n0:['A woman in a flour-dusted apron balances two glasses. "Lena. I run the bakery two streets down. Maya says you are new. You picked a strange time to arrive."',[['Tell me more','n1'],['How long have you been here?','n1b']]],
 n1b:['"Eleven years. I started with a borrowed oven and a sack of flour. Rosa from the corner shop lent me my first month\'s rent, and I paid her back in bread for a year."',[['So what changed?','n1']]],
 n1:['"Two bakeries on this street closed this year. Not for lack of customers. Someone bought the buildings underneath them and doubled the rent. Mine is next."',[['Who is the new landlord?','n2'],['That is awful','n3']]],
 n2:['"Nobody has met them. The letters come from a company with a mailbox address. When I phoned the number, a recorded voice told me my call was important to them. Then it hung up."',[['What will you do?','n3']]],
 n3:['"Keep baking, what else? Maya says we are not alone, and honestly that is the only thing keeping me going. If you hear anything, anything at all, you tell her."',[['I will help where I can','done']]]});
Story.T.okoye=guest('okoye',{
 n0:['An older man in a pressed waistcoat inclines his head. "Okoye, tailor. Forty years on this street. I never thought I would be telling a young person to leave the city."',[['Forty years is a long time','n1'],['Why leave the city?','n1b']]],
 n1b:['"Because my daughter thinks this neighbourhood is no place for an old man any more. She may be right. But I measured half this street for their wedding suits and funeral suits. I do not abandon people."',[['What is going on here?','n1']]],
 n1:['"They send letters now. Polite ones. A "fair offer" for the shop, valid for 48 hours. When I did not answer, my supplier suddenly stopped delivering. A coincidence, they said."',[['What did you do?','n2'],['Who is your supplier?','n3']]],
 n2:['"I wrote back and said no. Three days later my cloth merchant phoned to say his van had broken down. Permanently, it seems. A man with a van does not just stop being a man with a van."',[['That is not a coincidence','n3']]],
 n3:['"Nothing I can prove. But I have kept every letter. Forty years of thread teaches you to keep the evidence. When the time comes, someone will want to read them."',[['Keep them safe','done']]]});
Story.T.priya=guest('priya',{
 n0:['A woman in scrubs sips tea quietly. "Priya. I am a nurse at the clinic. I see this district in the worst moments. And lately, in more of them."',[['What have you seen?','n1'],['That sounds exhausting','n1b']]],
 n1b:['"It is. But somebody has to patch up this part of the city. Tonight is my first night off in nine days, and Maya told me if I did not come, she would drag me here herself."',[['What is wearing everyone down?','n1']]],
 n1:['"Shop owners come in sleepless and afraid. Three of them in the last month said the same thing: a man in a grey coat called them at night. Never gave a name."',[['Did anyone get his name?','n2'],['What did he want?','n3']]],
 n2:['"No. Always a blocked number, always after midnight. One shop owner recorded a call. The voice never says who it is. It only talks about price."',[['What did it say?','n3']]],
 n3:['""We can make this easy or we can do it the other way." Three people, three nights. I told Maya, and she said she had heard it too. That is how we all ended up here tonight."',[['You did the right thing','done']]]});
const riv=(f)=>function(d,m,M,S){const id=m?m.id:0;if(id===10&&!M.out)return wd('The man eyes you coldly.\n"What are you looking at? Keep walking if you know what is good for you."',['Back off slowly',()=>null]);return wd('"We are done here. Move along."',lv)};
Story.T.rk1=riv();Story.T.rk2=riv();Story.T.rv1=riv();Story.T.rv2=riv();

/* ---------- "Ask about the closures" on ordinary townspeople (mission 12) ---------- */
Story.AK.push(function(d,n,at,m,M,S){if(m.id!==12||S.step!==0)return;M.ppl=M.ppl||{};
 const L=['"The shops? Everyone has noticed. Three closed on this street alone since spring."','"Offers come in from a company nobody has met. If you say no, strange things start to happen: deliveries lost, inspectors, rent letters."','"The owner of the print shop sold last week. Said it was the best offer of his life. He would not look me in the eye."','"I heard they all deal with the same lawyer. And the same mailbox address, out by the old warehouse."','"Shop owners do not just close. Somebody is squeezing them. I would not say that too loudly."','"Every closed shop had a visitor in a grey coat the week before. Ask Maya, she has been counting."'];
 const was=M.ppl[d.id]!=null,shop=d.type==='shop';
 /* shown at the TOP of the menu so it cannot be missed or cut off in long shopkeeper menus */
 if(!was&&!(M.hint||(M.hint={}))[d.id]){M.hint[d.id]=1;try{toast('Mission: pick "Ask about the closing shops" (option 1)')}catch(e){}}
 n.c.unshift([was?'Ask about the closing shops (already asked)':'★ Ask about the closing shops',()=>{const again=M.ppl[d.id]!=null;if(!again)M.ppl[d.id]=shop?2:1;const k=Object.keys(M.ppl).length;const txt=d.type==='police'?'"Closures? Business decisions are not a police matter. But if shop owners are being pressured, they should file a report. Few of them do."':L[d.id%L.length];return N(again?'"I already told you what I know."':txt+(k>=3?'\n\n(That is three people. Maya will want to hear this.)':'')+(k<3?'\n\n('+k+'/3 people asked.)':''),['Back',()=>topNode(d)])}]);});

/* ===================== CHAPTER 1 MISSIONS ===================== */
const fadeIn=(t,x)=>setTimeout(()=>{if(state==='play'||state==='dlg')x()},t);
Story.A1=[
{id:1,n:'Welcome to Outlaw City',d:'You step off the bus with a bag, almost no money and no plan. Get your bearings.',
 start(M){const u=[],a=Story.pickB(b=>b.biz==='grocery'||b.biz==='restaurant',u);if(a)u.push(a);const h=Story.pickB(b=>b.list,u);if(h)u.push(h);const c=Story.pickB(b=>b.biz==='bank'||b.biz==='petrol'||b.biz==='clothing'||b.biz==='hardware'||b.biz==='repair',u);if(c)u.push(c);M.lm=u.map(b=>World.blds.indexOf(b));M.vis={};Story.lmKinds(M);
  fadeIn(700,()=>panel('OUTLAW CITY','The bus doors hiss open and the noise hits you: horns, shouting, music from a dozen windows.\n\nYou have a bag, a bat for the rough nights, and $30 in your pocket. No job. No friends. No reputation.\n\nNobody here knows your name yet.',[['Step off the bus',()=>N('Walk around. Press W A S D to move and hold Shift to run. Press E to interact with doors and people.\n\nYour first job is simple: learn the neighbourhood. Look for the markers on your screen edge and your map.',['Let me look around',()=>null])]]))},
 ev(t,d,M){if(!M.lm)return;Story.lmKinds(M);const done=(i,m)=>{if(!M.vis[i]){M.vis[i]=1;toast(m)}};
  if(t==='buy'&&d&&d.b){const i=World.blds.indexOf(d.b);if(M.lk[i]==='eat')done(i,'Good. Now you know where to get food.')}
  if(t==='house'&&d&&d.b){const i=World.blds.indexOf(d.b);if(M.lk[i]==='home')done(i,'That is what a place costs here.')}
  if(t==='bank'){for(const i of M.lm)if(M.lk[i]==='bank'&&Story.atDoor(World.blds[i],170))done(i,'Now you know where the bank is.')}},
 steps:[{t:'Explore the neighbourhood: do one thing at each of the 3 marked places',h:'Move with W A S D (hold Shift to run). Go to each of the 3 yellow markers and do one thing there. Food place: go in (press E at the door), press E on the shopkeeper, click Browse the shop and buy something. House or apartment for rent: stand next to it and press R to look at the rent and price. Bank: deposit or withdraw some money (press J while you are at the bank, or use its ATM). Any other shop: just walk inside (press E at the door). The arrows at the screen edge and the map (M) point to them',pg:M=>Object.keys(M.vis||{}).length+'/'+(M.lm||[]).length,
   tgt:()=>{const M=Story.S.m,a=[];Story.lmKinds(M);(M.lm||[]).forEach(i=>{if(!(M.vis||{})[i]){const b=World.blds[i];if(b){const[x,y]=bdoor(b),k=M.lk[i];a.push([x,y,bName(b)+({eat:' (buy something)',home:' (press R to look)',bank:' (deposit or withdraw)',enter:' (go inside)'}[k]||'')])}}});return a},
   ok:M=>{Story.lmKinds(M);for(const i of(M.lm||[])){if(M.lk[i]==='enter'&&!M.vis[i]&&Pl.in===World.blds[i]){M.vis[i]=1;toast('Good. Now you know this place.')}}return(M.lm||[]).every(i=>M.vis[i]||!World.blds[i])}}],
 reward:{$:25},end:'You know where to eat, where to look for a home, and what is around you. The city feels a bit less scary on foot. Next you need a roof.'},
{id:2,n:'Finding a Place',d:'You cannot sleep on the street. Find a place to rent, and see what living in this city costs. Press J any time to see job options.',
 start(M){const c=Story.cheapLease(),need=c+60;if(c&&Story.funds()<need){const gap=need-Story.funds();Eco.q(gap,'A wire from your family');M.gift=gap;fadeIn(600,()=>panel('A Wire Arrives','Your phone buzzes: a transfer from your family back home.\n\n"Get yourself a proper place. Pay us back when you can." +$'+gap+'.',[['Thank you',()=>N('Tip: press J any time to open the Jobs & Economy screen and see the job options, your rent and your bills.',['Got it',()=>null])]]))}},
 steps:[{t:'Find a home to rent (press J any time to see job options)',h:'Walk to the marked building and stand next to it. Press R (the key for "Rent / buy / my home"; E would just walk you inside). In the menu click Rent, then click Sign the lease. Move-in costs two payments: a deposit (refunded when you move out properly) plus the first month\'s rent. After that, rent is due every 30 days',pg:M=>{const c=Story.cheapLease();return c?'move-in cost from about $'+c+' (deposit + first month)':''},tgt:()=>Story.tgtOf(Story.pickB(b=>b.list&&!b.ab,[]),'House for rent'),ok:M=>!!Story.homeB()},
  {t:'Press J to see available jobs, your rent and your bills',h:'Press J on your keyboard to open the Jobs & Economy screen. Under Available jobs you can see every job, its pay and its working hours. To actually get a job: stand at a workplace (a shop, office, factory...) and press R, click Ask about jobs, then Apply. Or press E at a job board 📋 and pick an ad. The same J screen also shows your rent and bills. Press Esc to close it',ok:M=>!!M.econ||!!(Jobs.main||Jobs.side)}],
 reward:{$:30},end:'Keys in your pocket. Rent comes out of your bank, then cash, every 30 days, plus utilities. Miss it and you are out. Next you need an income: press J any time to see the job options.'},
{id:3,n:'First Impressions',d:'Meet the people who live around you. Neighbours are the best source of news in any city.',
 start(M){M.g={};const h=Story.homeB(),hb=h||Story.pickB(b=>b.list,[]);Story.npcAt('gus','Gus',hb);const sh=Story.pickB(b=>b.biz==='grocery'||b.biz==='restaurant',[hb]);Story.npcAt('rosa','Rosa',sh,Story.spot(200,420));Story.npcAt('dev','Dev',null,Story.spot(260,460));Story.mk('gus',1);Story.mk('rosa',1);Story.mk('dev',1)},
 steps:[{t:'Meet your neighbours: Gus, Rosa and Dev',h:'Walk up to Gus, Rosa and Dev one at a time (each has a ❗ above them and a marker). Stand close and press E to talk. Click the reply buttons in the dialogue box until the conversation ends',pg:M=>Object.keys(M.g||{}).length+'/3',tgt:()=>{const M=Story.S.m,a=[];for(const[k,l]of[['gus','Gus'],['rosa','Rosa'],['dev','Dev']])if(!(M.g||{})[k]&&Story.has(k))a.push(...Story.pos2(k,l)());return a},ok:M=>['gus','rosa','dev'].every(k=>!Story.has(k)||(M.g||{})[k])}],
 fin(M){['gus','rosa','dev'].forEach(k=>Story.mk(k,0))},
 reward:{$:20,rep:1},end:'Gus watches the block, Rosa feeds it and Dev knows everyone. A street starts to feel like a place. They mentioned a courier named Maya.'},
{id:4,n:'Looking for Work',d:'Rent will not pay itself. Visit businesses and find an entry-level job.',
 start(M){M.vis={};M.tg=[];const used=[];for(let k=0;k<3;k++){const b=Story.pickB(x=>x.jobs&&x.jobs.length&&!x.lock&&!x.hq,used);if(b){used.push(b);M.tg.push(World.blds.indexOf(b))}}},
 steps:[{t:'Visit three different workplaces',h:'Walk to the door of each marked workplace (shops, offices, factories, warehouses, petrol stations) and stand next to it. You do not have to go in: many are only open at certain hours, and if the door says closed or locked, just standing at it counts. Go inside (E at the door) if it is open',pg:M=>Object.keys(M.vis||{}).length+'/3',tgt:()=>Story.pts(Story.S.m.tg,Story.S.m.vis),
   ok:M=>{const b=Pl.in;if(b&&b.jobs&&b.jobs.length&&!b.hq){const i=World.blds.indexOf(b);if(i>=0&&!M.vis[i]){M.vis[i]=1;toast('Workplace visited ('+Object.keys(M.vis).length+'/3)')}}Story.visit(M.tg,M.vis,60,'Workplace checked');return Object.keys(M.vis).length>=Math.min(3,Math.max(1,(M.tg||[]).length))}},
  {t:'Get an entry-level job',h:'Stand at a workplace door and press R (Inspect). In the menu click Ask about jobs, then click Apply. Or find a job board 📋 and press E on it to read the ads and pick one. Press J any time to see which jobs exist. An easy job (like shop assistant, cleaner or warehouse) is fine',ok:M=>!!(Jobs.main||Jobs.side||Jobs.shift)}],
 reward:{$:20},end:'You have a job. Work earns an hourly wage plus pay per task, and the wage rises as you gain experience. Time to clock in.'},
{id:5,n:'First Day',d:'Show up and do the work. Do 20 tasks or work for 5 in-game hours. Your first real paycheque starts here.',
 start(M){M.base=Jobs.st.tasks|0;M.hr=0},
 steps:[{t:'Work a shift: do 20 tasks or work 5 in-game hours',h:'Press J, find your job under Current jobs and click Start shift. It only works during the job\'s working hours (shown in the J screen); outside them the game tells you, so wait until the clock reaches them. Then follow the task markers and press E at each task. The mission finishes once you have done 20 tasks OR worked 5 in-game hours (the tracker shows your progress). You can end the shift from the J screen any time; the work still counts',
   pg:M=>{const t=Math.max(0,(Jobs.st.tasks|0)-(M.base||0));return Math.min(20,t)+'/20 tasks · '+Math.min(5,M.hr||0).toFixed(1)+'/5 h'},
   ok:M=>{const sh=Jobs.shift;if(sh){const h=Math.max(0,(Env.t-sh.t0)+(Ev.day-sh.d0)*24);if(h>(M.hr||0))M.hr=h}return Math.max(0,(Jobs.st.tasks|0)-(M.base||0))>=20||(M.hr||0)>=5}}],
 reward:{$:60},end:'Tired feet and a few bills in your pocket. Notice how your cash changed. Press J any time to see your income, rent and spending.'},
{id:6,n:'A New Friend',d:'A courier named Maya has noticed you. She says she can show you around.',
 start(M){Story.placeNear('maya','Maya',320,520);Story.mk('maya',1);const u=[],kd={},bk=Story.pickB(b=>b.biz==='bank',u);if(bk){u.push(bk);kd[World.blds.indexOf(bk)]='bank'}const f=Story.pickB(b=>b.biz==='petrol',u);if(f){u.push(f);kd[World.blds.indexOf(f)]='fuel'}const e=Story.pickB(b=>b.biz==='restaurant'||b.biz==='grocery',u);if(e){u.push(e);kd[World.blds.indexOf(e)]='eat'}M.tour=u.map(b=>World.blds.indexOf(b));M.kd=kd;M.tv={}},
 ev(t,d,M){if(!M.tour)return;Story.tourKinds(M);const done=(i,m)=>{if(!M.tv[i]){M.tv[i]=1;toast(m)}};
  if(t==='buy'&&d&&d.b){const i=World.blds.indexOf(d.b);if(M.kd[i]==='eat')done(i,'Maya: "Good, now you know where to eat."')}
  if(t==='bank'){for(const i of M.tour)if(M.kd[i]==='bank'&&Story.atDoor(World.blds[i],170))done(i,'Maya: "Money in, money out. Every day."')}},
 steps:[{t:'Talk to Maya, the courier who is waving at you',h:'Walk up to Maya (the ❗ marker), press E to talk, then click "I just moved here" and then "Okay, I will check them out". Maya stays here; she does not walk with you',tgt:Story.pos2('maya','Maya'),ok:M=>!!M.met||!Story.has('maya')},
  {t:'Do one thing at each of the 3 places Maya marked',h:'Maya does not come with you. Go to each marked place and do one thing there. Bank: deposit or withdraw some money (press J while you are at the bank, or use its ATM). Fuel stop: just walk inside (press E at the door). Place to eat: buy something (go inside, press E on the shopkeeper, click Browse the shop and buy anything). The arrows at the screen edge and the map (M) point to them. When all three are done, go back to Maya',pg:M=>Object.keys(M.tv||{}).length+'/'+(M.tour||[]).length,tgt:()=>{const M=Story.S.m,a=[];Story.tourKinds(M);(M.tour||[]).forEach(i=>{if(!(M.tv||{})[i]){const b=World.blds[i];if(b){const[x,y]=bdoor(b),k=(M.kd||{})[i];a.push([x,y,bName(b)+(k==='bank'?' (deposit or withdraw)':k==='fuel'?' (go inside)':' (buy something)')])}}});return a},
   ok:M=>{Story.tourKinds(M);for(const i of(M.tour||[])){if((M.kd||{})[i]==='fuel'&&!M.tv[i]&&Pl.in===World.blds[i]){M.tv[i]=1;toast('Maya: "Fuel stops are open late. Good to know."')}}const r=(M.tour||[]).every(i=>M.tv[i]||!World.blds[i]);if(r)M.tdone=1;return r}},
  {t:'Find Maya again and say thanks',h:'Go back to Maya (marker on your map), press E and click "Thanks, Maya"',tgt:Story.pos2('maya','Maya'),on:M=>Story.mk('maya',1),ok:M=>!!M.done||!Story.has('maya')}],
 fin(M){Story.mk('maya',0);Story.S.f.maya=1},
 reward:{$:20,rep:1},end:'Maya knows every shortcut, every shopkeeper and every rumour. You have your first friend in Outlaw City.'},
{id:7,n:'The Delivery',d:'Maya needs a favour: take a parcel across the district to her friend Theo.',
 start(M){Story.placeNear('maya','Maya',320,520);Story.mk('maya',1);const i=Story.destPick(1)[0];M.bi=i;Story.npcAt('theo','Theo',i!=null?World.blds[i]:null,Story.spot(420,640))},
 steps:[{t:'Take the parcel from Maya',h:'Stand next to Maya and press E, then click "I will take it". The parcel appears in your inventory (press I to look)',tgt:Story.pos2('maya','Maya'),ok:M=>!!M.got||!Story.has('maya')},
  {t:'Deliver the parcel to Theo',h:'Carry the parcel to Theo. Follow the arrow at the screen edge or the pin on the map (press M); walk, or drive if you have a car. Stand next to him, press E and click "Hand over the parcel"',tgt:Story.pos2('theo','Theo'),on:M=>{Story.mk('theo',1)},ok:M=>!!M.dlv||!Story.has('theo')}],
 fin(M){Story.mk('theo',0);while(Story.take('maya_parcel')){}},
 reward:{$:80},end:'Delivered, undamaged and on time. Theo pays well, and Maya hears about it before you are even back.'},
{id:8,n:'Unpaid Bills',d:'A notice on your door: your building account is overdue. Earn some extra money and settle it.',
 start(M){const h=Story.homeB();M.bill=Math.max(90,h?Math.round(Housing.util(h)*2+40):90);M.f0=Story.funds();Story.npcAt('gus','Gus',h||Story.pickB(b=>b.list,[]));
  fadeIn(500,()=>panel('Overdue Notice','A yellow notice is taped to your door.\n\n"Building account overdue: $'+M.bill+' (utilities and late charge). Please settle with the caretaker."\n\nMoney is tight. Earn some extra: shifts, deliveries, fishing, odd jobs. Then pay Gus.',[['I will sort it',()=>null]]))},
 steps:[{t:'Earn $150 more',h:'Earn $150 more than you have now. Easiest: press J and click Start shift on your job again, or take another job. Fishing at the docks and selling items also work. Your cash is shown at the bottom left',pg:M=>'+$'+Math.max(0,Story.funds()-M.f0)+' / $150',ok:M=>Story.funds()>=M.f0+150,on:M=>{}},
  {t:'Pay the overdue bill to Gus',h:M=>'Go to Gus (the ❗ marker), press E and click "Pay $'+M.bill+' now". Cash and bank money both count',tgt:Story.pos2('gus','Gus'),on:M=>Story.mk('gus',1),pg:M=>'$'+M.bill,ok:M=>!!M.paid||!Story.has('gus')}],
 fin(M){Story.mk('gus',0)},
 reward:{$:60,rep:1},end:'Paid in full, with a little left. Rent, utilities, food: money flows out as fast as it flows in. Plan ahead, and always keep a cushion.'},
{id:9,n:'A Small Favour',d:'Rosa is short-staffed and short of stock. Help her keep the shop running.',
 start(M){const sh=Story.pickB(b=>b.biz==='grocery'||b.biz==='restaurant',[]);Story.npcAt('rosa','Rosa',sh,Story.spot(200,420));Story.mk('rosa',1);Story.favItem(M)},
 steps:[{t:'Talk to Rosa at her corner shop',h:'Go to Rosa (the ❗ marker), press E and click "I will get them"',tgt:Story.pos2('rosa','Rosa'),ok:M=>!!M.asked||!Story.has('rosa')},
  {t:M=>'Buy 3 '+ITEMS[Story.favItem(M)].n+' for Rosa',h:M=>'Rosa wants three '+ITEMS[Story.favItem(M)].n+' and nothing else (food you already carry does not count). Follow the marker to a shop that sells it, go inside (press E at the door), press E on the shopkeeper, click Browse the shop and buy 3 '+ITEMS[Story.favItem(M)].n+'. Check your inventory with I',pg:M=>Math.min(3,Story.itemCount(Story.favItem(M)))+'/3',
   tgt:()=>{const M=Story.S.m,id=Story.favItem(M),b=Story.itemShop(id);return b?Story.tgtOf(b,bName(b)+' (buy '+ITEMS[id].n+')'):[]},ok:M=>Story.itemCount(Story.favItem(M))>=3||!Story.has('rosa')},
  {t:M=>'Give Rosa the 3 '+ITEMS[Story.favItem(M)].n,h:'Go back to Rosa, press E and click "Hand them over"',tgt:Story.pos2('rosa','Rosa'),on:M=>Story.mk('rosa',1),ok:M=>!!M.paid||!Story.has('rosa')}],
 fin(M){Story.mk('rosa',0)},
 reward:{$:70,rep:1},end:'Rosa hugs you and presses a free coffee into your hand. In this neighbourhood, a favour is worth more than cash.'},
{id:10,n:'Street Trouble',d:'Raised voices on a street corner. Two groups of hard-looking men are about to get into it.',
 start(M){const p=Story.spot(300,520);M.cx=p.x;M.cy=p.y;const R=[['rk1','Kings member',-14,-6],['rk2','Kings member',-14,8],['rv1','Velvet member',14,-6],['rv2','Velvet member',14,8]];for(const[k,n,dx,dy]of R){Story.S.pos[k]={x:p.x+dx,y:p.y+dy};Story.pickNpc(k,p.x+dx,p.y+dy,n)}M.w=0},
 steps:[{t:'Head toward the shouting',h:'Follow the marker to the street corner until you can see the four men shouting. Stay out of arm\'s reach',tgt:()=>[[Story.S.m.cx,Story.S.m.cy,'Commotion']],ok:M=>Math.hypot(M.cx-plx(),M.cy-ply())<150},
  {t:'Watch the argument for 15 seconds',h:'Stay within about 10 tiles of the four men for 15 seconds and watch. Do not attack anyone yet. The tracker shows your progress',pg:M=>Math.min(15,Math.round(M.w||0))+'/15 s',
   ok:M=>{if(Math.hypot(M.cx-plx(),M.cy-ply())<170){M.w=(M.w||0)+.25;const L=[[3,'"You do not tell us where we can stand!"'],[7,'"Your boys started this, not mine!"'],[11,'A bottle shatters on the pavement. Nobody has swung yet.']];for(const[t,m]of L)if(M.w>=t&&!(M.say||{})[t]){(M.say=M.say||{})[t]=1;toast(m)}}return M.w>=15}},
  {t:'Decide: stop the argument or make it worse',h:'Read the scene and click through it. At the end you choose how to react: stop the argument (step between them, or warn them the police are coming), or make it worse (egg them on, or back the Kings or Velvet). Each choice has consequences',on:M=>{panel('Corner Argument','"This is Kings turf! Move your boys or we will move them for you!"\n"Your turf? Funny. Velvet bought the building behind you last week. You are standing on our property."\n\nHands come up. Shoves. But neither side wants to be first to swing.',[['Keep watching',()=>N('"Somebody is stirring this up," a bystander mutters next to you. "Both crews had the same kind of anonymous letter this week. Telling them the other side was moving in."\n\nThe shoving gets harder. Someone reaches into a jacket.',['What do I do?',()=>N('The bystander shrugs.\n"Not my fight. But you are standing right here. Whatever you do next, they will remember it."\n\nWhat do you do?',
     ['Step between them and calm everyone down',()=>Story.streetEnd('calm')],['Shout that the police are two streets away',()=>Story.streetEnd('police')],['Egg them on: "Are you going to let him say that?"',()=>Story.streetEnd('egg')],['Back the Ashfall Kings',()=>Story.streetEnd('kings')],['Back the Velvet Syndicate',()=>Story.streetEnd('velvet')])])]])},ok:M=>!!M.out}],
 fin(M){['rk1','rk2','rv1','rv2'].forEach(k=>Story.drop(k))},
 reward:{$:30},end:'Two gangs, one corner, and an anonymous letter feeding the fire. Whatever you chose, they will remember it. Factions are real here, and somebody is playing them against each other.'},
{id:11,n:'The Invitation',d:'Maya is hosting a small gathering of local shop owners and neighbours. She wants you there.',
 start(M){const b=Story.pickB(x=>x.biz==='restaurant',[])||Story.pickB(x=>x.biz==='grocery',[])||World.blds[Story.destPick(1)[0]];M.vb=World.blds.indexOf(b);M.g={};const u=[];Story.npcAt('lena','Lena',null,Story.spreadAt(b,u));Story.npcAt('okoye','Mr. Okoye',null,Story.spreadAt(b,u));Story.npcAt('priya','Priya',null,Story.spreadAt(b,u));Story.mk('lena',1);Story.mk('okoye',1);Story.mk('priya',1);
  Story.S.pos.maya=Story.spreadAt(b,u);if(!Story.has('maya'))Story.pickNpc('maya',Story.S.pos.maya.x,Story.S.pos.maya.y,'Maya');Story.mk('maya',1)},
 steps:[{t:'Go to the gathering',h:'Walk to the marked building (the gathering is outside it) until you are close',tgt:()=>Story.tgtOf(World.blds[Story.S.m.vb],'Maya\'s gathering'),ok:M=>{const b=World.blds[M.vb];if(!b||Story.atDoor(b,110)){M.here=1;return true}return false}},
  {t:'Mingle with the guests',h:'Press E on Lena, Mr. Okoye and Priya (markers) and click through each conversation',pg:M=>Object.keys(M.g||{}).length+'/3',tgt:()=>{const M=Story.S.m,a=[];for(const[k,l]of[['lena','Lena'],['okoye','Mr. Okoye'],['priya','Priya']])if(!(M.g||{})[k]&&Story.has(k))a.push(...Story.pos2(k,l)());return a},ok:M=>['lena','okoye','priya'].every(k=>!Story.has(k)||(M.g||{})[k])},
  {t:'Talk to Maya about what you heard',h:'Press E on Maya and pick the first option',tgt:Story.pos2('maya','Maya'),on:M=>{M.mdone=M.mdone||0;Story.mk('maya',1)},ok:M=>M.mdone===2||!Story.has('maya')}],
 fin(M){['lena','okoye','priya'].forEach(k=>Story.drop(k));Story.mk('maya',0)},
 reward:{$:40,rep:1},end:'A bakery, a tailor and a nurse, all worried and all saying the same thing: someone is squeezing the neighbourhood. Maya was right.'},
{id:12,n:'Something Suspicious',d:'Shops are closing across the district. Find out what is behind it.',
 start(M){M.ppl={};M.tg=[];const u=[];for(let k=0;k<3;k++){const b=Story.pickB(x=>x.biz&&x.kp,u);if(b){u.push(b);M.tg.push(World.blds.indexOf(b))}}Story.placeNear('maya','Maya',320,520);Story.mk('maya',0)},
 steps:[{t:'Ask three people about the closing shops',h:'Walk up to 3 different people (people on the street, or shopkeepers inside shops) and press E to talk. In each conversation click "Ask about the closing shops". Shopkeepers know the most',pg:M=>Object.keys(M.ppl||{}).length+'/3 people',tgt:()=>Story.pts(Story.S.m.tg,{}),ok:M=>Object.keys(M.ppl||{}).length>=3},
  {t:'Tell Maya what you found',h:'Go back to Maya (marker on your map), press E and click "Share the clues"',tgt:Story.pos2('maya','Maya'),on:M=>Story.mk('maya',1),ok:M=>!!M.rep||!Story.has('maya')}],
 fin(M){Story.mk('maya',0)},
 reward:{$:60},end:'Same buyers, same lawyer, same mailbox out by the old warehouse. Every closure traces back to one source. This is not bad luck.'},
{id:13,n:'The Warehouse',d:'Maya has found where the paperwork leads. Go and see what is really happening.',
 start(M){const b=Story.pickB(x=>x.n==='Warehouse'&&!x.biz&&!x.hq&&!x.own&&Math.hypot(bdoor(x)[0]-plx(),bdoor(x)[1]-ply())>400,[])||Story.pickB(x=>(x.n==='Warehouse'||x.n==='Factory'||x.n==='Office')&&!x.hq&&!x.own,[]);
  M.kind='meet';if(b){M.bi=World.blds.indexOf(b);b.lock=0}else M.nob=1;Story.placeNear('maya','Maya',320,520);Story.mk('maya',1)},
 steps:[{t:'Talk to Maya: she has a lead',h:'Walk up to Maya, press E and click "I will check it out"',tgt:Story.pos2('maya','Maya'),ok:M=>!!M.lead||!Story.has('maya')},
  {t:'Travel to the warehouse',h:'Follow the marker to the warehouse. It is a long way, so driving is faster. Stop at its door',tgt:()=>Story.tgtOf(World.blds[Story.S.m.bi],'Warehouse (the secret meeting)'),on:M=>Story.mk('maya',0),ok:M=>M.nob?true:Story.atDoor(World.blds[M.bi],60)},
  {t:'Go inside the warehouse',h:'Stand at the warehouse door and press E to go inside',ok:M=>M.nob?true:Pl.in===World.blds[M.bi]},
  {t:'Listen in on the meeting',h:'Inside, look for a small door with a glowing strip at the back of the warehouse. Walk up to it, press E and click "Listen in", then click through what you hear. Markers do not show inside buildings',ok:M=>!!M.heard||M.nob,on:M=>{if(M.nob){M.heard=1}}},
  {t:'Get out before they find you!',h:'Get out! Walk back to the door mat where you came in and press E ("Leave building")',ok:M=>!Pl.in}],
 fin(M){Story.S.f.ch1=1;Story.S.f.whBi=M.bi;Story.mk('maya',0)},
 reward:{$:150,rep:2},end:'Forty-one shops. A plan with a timetable. Two gangs being pitted against each other, and Maya next on the list. This was never about a few closing shops. Someone means to take the whole district, and then the city.\n\nYou came here with $30. Now you know too much to leave.'}];
Story.ML=Story.A1;
{const oo=Housing.open;Housing.open=function(b){try{Story.ev('house',{b})}catch(e){}return oo.apply(this,arguments)}}
{const od=Eco.deposit,ow=Eco.withdraw;Eco.deposit=function(n){const r=od.apply(this,arguments);if(r)try{Story.ev('bank')}catch(e){}return r};Eco.withdraw=function(n){const r=ow.apply(this,arguments);if(r)try{Story.ev('bank')}catch(e){}return r}}
/* the game does not run mission checks while a menu is open, so notice the Jobs & Economy screen separately */
Story.econCheck=function(){try{const S=this.S,m=this.cur();if(state==='eco'&&S&&S.on&&m&&m.id===2)S.m.econ=1}catch(e){}};
setInterval(()=>Story.econCheck(),150);
