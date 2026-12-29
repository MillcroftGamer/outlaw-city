'use strict';
/* ===== NPC + AI SYSTEM ===== */
const NT={civ:{l:'Civilian',w:30,sp:[40,58]},shop:{l:'Shopkeeper',w:35,sp:[36,48]},work:{l:'Worker',w:45,sp:[42,58]},police:{l:'Police Officer',w:60,sp:[48,62]},guard:{l:'Security Guard',w:40,sp:[36,48]},crim:{l:'Criminal',w:0,sp:[50,68]},deliv:{l:'Delivery Worker',w:35,sp:[58,74]},driver:{l:'Driver',w:40,sp:[44,58]},owner:{l:'Business Owner',w:120,sp:[38,50]},medic:{l:'Medical Worker',w:55,sp:[48,64]}};
const PERS=['friendly','shy','aggressive','nervous','brave','lazy','helpful','greedy','suspicious'];
const FN=['Alex','Maria','Jon','Priya','Omar','Lena','Tom','Aisha','Carlos','Mei','Dave','Nina','Sam','Zoe','Ivan','Rosa','Kai','Hana','Leo','Tess','Raj','Ella','Marco','Yuki','Ben','Fatima','Jack','Sara','Luis','Ruth','Liam','Oliver','Ethan','Lucas','Mason','Jackson','Aiden','Henry','Alexander','Daniel','Samuel','Ryan','Caleb','Dylan','Nathan','Adam','Isaac','Sophia','Olivia','Emma','Amelia','Charlotte','Ava','Mia','Isabella','Chloe','Grace','Lily','Emily','Harper','Hannah','Scarlett','Aria','Layla','Ellie','Benjamin','Sebastian','Matthew','James','William','Thomas','Joseph','David','Michael','Christopher','Aaron','Julian','Gabriel','Oscar','Felix','Xavier','Theodore','Jasper','Archie','Finn','Ruby','Evie','Isabelle','Lucy','Sienna','Violet','Alice','Matilda','Freya','Poppy','Zara','Audrey','Sadie','Piper','Bella','Jasmine','Sarah','Abigail','Marcus','Tristan','Dominic','Connor','Blake','Jordan','Tyler','Ashton','Spencer','Willow','Paige','Summer','Eden','Phoebe','Georgia','Tahlia','Mackenzie','Elsie','Imogen'];
const LNM=['Smith','Garcia','Khan','Nguyen','Brown','Rossi','Kim','Silva','Jones','Ali','Novak','Patel','Cohen','Lopez','Wright','Ito','Anderson','Bennett','Mitchell','Parker','Thompson','Cooper','Collins','Richardson','Walker','Robinson','Brooks','Foster','Harris','Campbell','Morgan','Stewart','Phillips','Turner','Murphy','Wilson','Martin','Davis','Taylor','White','Johnson','Clark','Lewis','Hall','Young','Scott','Green','Adams','Baker','Nelson','Carter','Edwards','Morris','Rogers','Reed','Cook','Bailey','Kelly','Price','Ward','Gray','Hughes','Bell','Wood','Cox','Diaz','Barnes','Fisher','Russell','Griffin','Hayes','Myers','Sanders','Patterson','Butler','Simmons','Bryant','Alexander','Jenkins','Perry','Powell','Long','Henderson','Coleman','Flores','Washington','Peterson','Ramirez','Sullivan','Freeman','Hamilton','Graham','Wallace','West','Cole','Hunter','Dixon','Holmes','Chapman','Robertson','Armstrong','Kennedy','Murray','Fletcher'];
const SKN=['#f0c08a','#e0ac75','#c68642','#8d5524','#f5d0b0'],HCL=['#2a1a0e','#3a2616','#6b4423','#b5651d','#d9b46a','#c8c8c8','#111'],SCL=['#4a7fb5','#b54a4a','#4ab56a','#b5a24a','#8a4ab5','#e07a9a','#6a6a6a','#d98a3a','#3aa7a0'],PCL=['#2b3a67','#3a3a3a','#5a4630','#44506b','#6b3a3a','#2f4f3a'];
const GR={friendly:["Hey there! Lovely day, isn't it?",'Well hello! Always nice to see a friendly face.'],shy:['Oh... um, hi.',"H-hello. Sorry, I'm not great at talking."],aggressive:['What do YOU want?',"Make it quick. I'm not in the mood."],nervous:["Y-yes? Please don't cause any trouble...",'Oh! You startled me.'],brave:['Hey. Anything I can do for you?','Stay safe out here, friend.'],lazy:['*yawn* Oh... hi. What\'s up?',"Ugh, I was just about to sit down."],helpful:['Hello! Need directions or a hand?','Good to see you! How can I help?'],greedy:['Hello! Got any spare cash? Heh.',"Money talks, friend. What's on your mind?"],suspicious:['Do I know you? ...What do you want?',"I'm watching you, you know."]};
const CT={friendly:['I love this town. Everyone looks out for each other.','Come by anytime, I always have time to chat.'],shy:["I mostly keep to myself, to be honest.",'Talking to new people is hard for me.'],aggressive:["Don't waste my time with small talk.",'People round here need to learn some respect.'],nervous:["It's not as safe as it used to be, you know.",'I always check twice before I go out.'],brave:["I don't scare easily. Never have.",'Somebody has to stand up when things go wrong.'],lazy:['Honestly I could nap right here.',"Work, work, work... what's the rush?"],helpful:["If you ever need anything, just ask around, people help.","I'm always happy to point folks the right way."],greedy:['Everything has a price. Everything.','I heard the shops mark things up on rainy days.'],suspicious:["Strangers make me nervous. You're not up to anything, are you?",'I saw something odd earlier. Keep your eyes open.']};
const TL={civ:['Prices keep going up, but what can you do?','I just walk around to clear my head.'],shop:['Business has been steady. Come in and browse!','I open at 8 sharp and close at 8 in the evening.'],work:['Long shifts, but the pay is fair.','Break time is the best part of the day.'],police:['We patrol day and night. Keep it clean.','Any trouble, you let us know.'],guard:['I keep an eye on the place. Nothing gets past me.','Quiet so far. Just how I like it.'],crim:['You never saw me, understand?','Keep your head down and your pockets closed.'],deliv:['So many parcels, so little time!',"My boss wants everything yesterday."],driver:['Roads are packed these days.','I know every back street around here.'],owner:['Business is about relationships. Remember that.','Time is money, friend.'],medic:['Look after yourself out there.',"If you're hurt, I can patch you up."]};
const N=(t,...c)=>({t,c}),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const Dlg={d:null,node:null,
 open(d,n){this.d=d;d.pm=d.mode;d.mode='talk';d.goal=null;d.path=null;d.face=NPC.fdir(Pl.x-d.x,Pl.y-d.y);d.mem.met++;this.go(n||topNode(d));show('dlg')},
 go(n){this.node=n;$('dnm').textContent=this.d?this.d.name+' - '+NT[this.d.type].l+' ('+this.d.pers+')'+(typeof Fac!=='undefined'?Fac.tag(this.d):''):(this.title||'');$('dtx').textContent=n.t;const c=$('dch');c.innerHTML='';n.c.forEach((q,i)=>{const b=document.createElement('button');b.textContent=(i+1)+'. '+q[0];b.onclick=()=>this.pick(i);c.appendChild(b)})},
 pick(i){const q=this.node&&this.node.c[i];if(!q)return;const r=q[1]();if(r===0)return;if(r)this.go(r);else this.close()},
 close(keep){if(this.lock&&!keep)return;const d=this.d;this.d=null;if(d){d.mode='norm';d.goal=null;d.path=null;d.wt=1}if(!keep&&state==='dlg')show('play')}};
function greeting(d){const m=d.mem;if(typeof Fac!=='undefined'&&Fac.on&&d.fac&&!m.hit){const g=Fac.greet(d);if(g)return g}if(m.hit)return d.lik<-50?'Get away from me! You attacked me!':"I haven't forgotten what you did...";
 let s=GR[d.pers][d.id%2];if(m.gift)s='Oh, the generous one! '+s;else if(m.met>1)s=(d.lik>20?'Good to see you again, friend! ':'Back again? ')+s;
 if(PD.rep<=-40)s="I've heard stories about you... "+s;else if(PD.rep>=40)s="You're quite the hero around here! "+s;
 if(Env.t>=22||Env.t<5)s+=' Awfully late to be out, though.';return s}
function topNode(d){const m=d.mem,T=d.type,c=[],back=['Back',()=>topNode(d)];
 if(typeof Fac!=='undefined'&&Fac.on&&d.fac){const rf=Fac.refuse(d);if(rf&&!m.hit)return N(rf,['Leave',()=>null])}
 if(d.lik<-50&&T!=='police'){const a=PD.money>=20?[['Apologize ($20)',()=>{Eco.q(-20,'Social: apology');d.lik+=40;m.hit=0;PD.rep=Math.min(100,PD.rep+1);return N("...Fine. I'll let it go this time.",['OK',()=>null])}]]:[];return N(greeting(d),...a,['Leave',()=>null])}
 c.push(['Chat',()=>{d.lik=Math.min(100,d.lik+2);return N(CT[d.pers][d.id%2]+' '+TL[T][(d.id>>1)%2],back,['Goodbye',()=>null])}],['Ask about the area',()=>N(areaText(d),back)]);
 if(typeof Fac!=='undefined'&&Fac.on&&d.fac)Fac.dlg(d,c,back);
 if(d.fam.length+d.col.length+d.fr.length)c.push(['Ask about people they know',()=>N(peopleText(d),back)]);
 if(T==='shop'&&d.work)c.push(['Browse the shop',()=>{if(!NPC.open(d.work))return N("We're closed right now. Come back "+(d.work.hrs?"between "+hrsTxt(d.work):"later")+".",['OK',()=>null]);Dlg.close(true);openShop(d.work);return 0}]);
 if(d.work&&d.work.jobs&&d.work.jobs.length&&!d.work.ab)c.push(['Ask about work',()=>Jobs.workNode(d.work,d,back)]);
 if(T==='medic')c.push(['Get treated'+(PD.rep>=40?' (free)':' ($20)'),()=>treat(d)]);
 if(T==='police')c.push(['Report a crime',()=>PD.heat>0?arrestNode(d):N("Thanks for the tip. We'll look into it.",['OK',()=>null])]);
 if(T==='guard')c.push(['Any trouble around here?',()=>N(PD.heat>0?'Word is the police are looking for someone. Stay out of trouble.':'All quiet as far as I can tell.',back)]);
 if(T==='deliv')c.push(['Help carry parcels (+$10)',()=>{if(NPC.clock-m.help<180)return N("I'm all set for now, thanks!",back);m.help=NPC.clock;Eco.q(10,'Work: odd job');PD.rep=Math.min(100,PD.rep+2);d.lik+=10;return N("You're a lifesaver. Here's $10 for your trouble.",back)}]);
 if(T==='owner')c.push(['Ask for odd jobs',()=>{if(m.job)return N("I've nothing more for you today.",back);m.job=1;Eco.q(25,'Work: odd job');PD.rep=Math.min(100,PD.rep+1);return N('Run these papers over for me... Done? Good. Here is $25.',back)}]);
 c.push(['Give $10',()=>{if(PD.money<10)return N("(You don't have enough cash.)",back);Eco.q(-10,'Social: gift');d.cash+=10;d.lik+=d.pers==='greedy'?30:15;m.gift++;PD.rep=Math.min(100,PD.rep+1);return N(d.pers==='greedy'?"Now we're talking! Thanks!":"That's very kind of you. Thank you!",back)}],
  ['Insult them',()=>{d.lik-=25;m.insult++;PD.rep=Math.max(-100,PD.rep-1);if(d.pers==='aggressive'||d.pers==='brave'){Dlg.close();NPC.hostile(d);return 0}if(d.pers==='nervous'||d.pers==='shy'){Dlg.close();NPC.scare(d,Pl.x,Pl.y,'😢');return 0}return N("Wow. Rude.",back)}],['Goodbye',()=>null]);
 return N(greeting(d),...c)}
function areaText(d){const s=World.sites[World.region[Math.min(H-1,Pl.y/TS|0)*W+Math.min(W-1,Pl.x/TS|0)]],sh=NPC.nearShop();return 'This is '+s.n+', a '+RN[s.t].toLowerCase()+'. '+(sh?'The nearest shop is the '+sh.n+(NPC.open(sh)?'':' (closed right now, it opens 8:00-20:00)')+'. ':'')+(PD.heat>0?'There are police all over the place looking for someone. ':'Police patrol this area regularly. ')+'It is '+Env.label().slice(0,5)+' by my watch.'}
function peopleText(d){const L=[...d.fam.map(p=>['family member',p]),...d.col.map(p=>['colleague',p]),...d.fr.map(p=>['friend',p])],q=L[(d.id+d.mem.met)%L.length],p=q[1];return 'My '+q[0]+' '+p.name+(p.home?' lives in the '+p.home.n.toLowerCase()+' nearby':'')+(p.work?' and works at the '+p.work.n.toLowerCase():'')+'. '+(d.seen[p.id]>1?'We bump into each other all the time. ':'')+(p.pers==='aggressive'?'Bit of a temper, that one.':p.pers==='friendly'?'Lovely person.':'')}
function treat(d){if(PD.hp>=PD.max)return N('You look fine to me!',['OK',()=>null]);const cost=PD.rep>=40?0:20;if(PD.money<cost)return N('Sorry, treatment costs $20.',['OK',()=>null]);Eco.q(-cost,'Medical: treatment');d.cash+=cost;PD.hp=PD.max;return N('There you go, good as new.',['Thanks',()=>null])}
function arrestNode(d){const fine=40*Math.ceil(PD.heat||1),c=[];
 if(PD.money>=fine)c.push(['Pay the fine ($'+fine+')',()=>{Eco.q(-fine,'Fines: police fine');d.cash+=fine;PD.heat=0;PD.rep=Math.min(100,PD.rep+3);return N("Alright. You're free to go. Behave yourself.",['OK',()=>null])}]);
 else c.push([PD.inv.some(s=>s&&ITEMS[s.id].type==='weapon')?'Hand over your weapons':'Cooperate',()=>{NPC.confiscate();PD.heat=0;return N("We'll hold onto those. Stay out of trouble.",['OK',()=>null])}]);
 c.push(['Resist!',()=>{damage(15);if(typeof Jail!=='undefined')Jail.add('resist');PD.heat=Math.min(5,PD.heat+1);PD.rep=Math.max(-100,PD.rep-5);d.cool=NPC.clock+4;return null}],['Run!',()=>NPC.runAway(d,5)]);
 return N("Stop right there! You're wanted for disturbing the peace. That'll be a $"+fine+' fine.',...c)}
function warnNode(d){return N("Hey, put that weapon away. We don't want any trouble here.",['Sorry, officer.',()=>{d.lik+=5;return null}],["Mind your own business.",()=>{d.lik-=20;PD.rep=Math.max(-100,PD.rep-2);PD.heat=Math.max(PD.heat,1);NPC.lastCrime=NPC.clock;return arrestNode(d)}])}
function mugNode(d){return N('Hey you. Nice pockets. Hand over $20 and nobody gets hurt.',['Pay $20',()=>{if(PD.money<20)return N('Pfft, you\'re broke. Get lost.',['OK',()=>null]);Eco.q(-20,'Crime: mugged');d.cash+=20;return N('Smart choice. Scram.',['OK',()=>null])}],['Refuse',()=>{damage(8);d.lik-=10;return N('Wrong answer!',['Ow...',()=>null])}],['Back off',()=>NPC.runAway(d,3)])}
const NPC={all:[],act:[],q:[],clock:0,tm:0,lastCrime:-99,lastRep:-99,told:0,sales:0,chats:0,
 fdir(dx,dy){return Math.abs(dx)>Math.abs(dy)?(dx>0?'r':'l'):(dy>0?'d':'u')},
 open(b){return this.openAt(b,Env.t)},
 openAt(b,h){const r=b&&b.hrs||[8,20];if(b&&b.closed>Ev.day)return false;return r[1]>=24?h>=r[0]:h>=r[0]&&h<r[1]},
 price(b,p){let m=typeof Fac!=='undefined'&&Fac.on?Fac.priceMul(b):1;const k=b.kp;if(k)m*=k.pers==='greedy'?1.25:k.pers==='friendly'?.9:1;if(PD.rep>=40)m*=.9;else if(PD.rep<=-40)m*=1.2;return Math.max(1,Math.round(p*m))},
 repLabel(){const r=PD.rep;return (r<=-60?'Feared':r<=-25?'Notorious':r<25?'Unknown':r<60?'Respected':'Beloved')+' ('+(r>0?'+':'')+Math.round(r)+')'},
 nearShop(){let b=null,bd=1e9;for(const s of this.shops){const q=Math.hypot(s.dx-Pl.x,s.dy-Pl.y);if(q<bd){bd=q;b=s}}return b},
 runAway(d,dm){damage(dm,d);d.cool=this.clock+3;d.pace=1;if(d.type==='crim'){d.mug=1;d.ft=12}return null},
 pace(d){if(d.type==='police')return POLICE_CHASE_SPEED/d.spd;
  return d.pace?(Pl.run?135:PLAYER_WALK_SPEED)*1.025/d.spd:1.4},
 armed(){const it=ITEMS[heldId()];return !!(it&&it.type==='weapon')},
 confiscate(){PD.inv.forEach((s,i)=>{if(s&&ITEMS[s.id].type==='weapon')PD.inv[i]=null});PD.eq.weapon=null;invChanged()},
 init(){this.all=[];this.act=[];this.q=[];this.clock=0;this.tm=0;this.lastCrime=-99;this.lastRep=-99;this.told=0;this.sales=0;this.chats=0;
  this.pc=new Uint8Array(W*H);this.S=new Uint32Array(W*H);this.Dd=new Uint32Array(W*H);this.G=new Float32Array(W*H);this.Pq=new Int32Array(W*H);this.st=0;this.shops=[];
  let sd=0;for(const c of String(World.seed))sd=(sd*31+c.charCodeAt(0))|0;
  const rn=this.rn=()=>{sd|=0;sd=sd+0x6D2B79F5|0;let t=Math.imul(sd^sd>>>15,1|sd);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},pk=a=>a[rn()*a.length|0];
  const by=(o,k,v)=>(o[k]||(o[k]=[])).push(v),homes={},jobs={},shopsBy=this.shopsBy={},resBy={},HN=['House','Cabin','Farmhouse','Apartments'],SN=['Shop','Diner','Store'];
  for(const b of World.blds){b.dx=(b.x+b.dc)*TS+8;b.dy=(b.y+b.h)*TS+8;b.site=World.region[(b.y+(b.h>>1))*W+b.x+(b.w>>1)];b.till=SN.includes(b.n)?150+rn()*200|0:0;b.kp=null;b.res=[];b.ws=[];b.fam=pk(LNM);
   if(HN.includes(b.n))by(homes,b.site,b);else{by(jobs,b.site,b);if(SN.includes(b.n)){by(shopsBy,b.site,b);this.shops.push(b)}}}
  const mk=this.mk=(type,site,home,work)=>{const sp=NT[type].sp,pers=pk(PERS),d={k:'npc',id:this.all.length,type,site,home,work,pers,name:pk(FN)+' '+(home?home.fam:pk(LNM)),sk:pk(SKN),hc:pk(HCL),hs:rn()*5|0,sc:pk(SCL),pc:pk(PCL),tall:rn()*3|0,pat:rn()*3|0,sd:rn()<.5?-1:1,
   spd:(sp[0]+rn()*(sp[1]-sp[0]))*(pers==='lazy'?.8:1),hp:60+rn()*40|0,cash:20+rn()*180|0,fam:[],col:[],fr:[],mem:{met:0,gift:0,hit:0,insult:0,help:-999,job:0},lik:0,seen:{},
   x:0,y:0,vx:0,vy:0,face:'d',anim:rn()*6,mode:'norm',on:false,r:rn(),roam:!home&&!work,inU:0,wt:0,goal:null,path:null,pq:false,pr:0,blk:0,stk:0,sk2:.5,side:0,rt:rn(),lk:1,cc:0,cool:0,cd:0,rp:0,ft:0,ft2:0,eb:-1,pact:null,call:0,em:null,emt:0,key:0,lt:0,near:false,tx:0,ty:0,stop:12,arr:0,host:0,warn:0,mug:0,dt:0,sx:0,sy:0};
   d.max=d.hp;this.all.push(d);return d};
  for(const site in homes)for(const b of homes[site]){const n=b.n==='Apartments'?3+(rn()*3|0):1+(rn()<.55?1:0)+(rn()<.2?1:0);for(let i=0;i<n;i++){const jb=jobs[site];const d=mk('civ',+site,b,b.n==='Farmhouse'?pk(jobs[site]||[b]):(rn()<.65&&jb?pk(jb):null));if(d.work===b)d.work=null;b.res.push(d);by(resBy,site,d);if(d.work)d.work.ws.push(d)}}
  const hm=s=>homes[s]?pk(homes[s]):null;
  for(const b of World.blds){const s=b.site,hs=hm(s);
   if(SN.includes(b.n)){const d=mk('shop',s,hs,b);b.kp=d;b.ws.push(d)}
   else if(b.n==='Factory'||b.n==='Warehouse'){const n=b.n==='Factory'?2:1;for(let i=0;i<n;i++)b.ws.push(mk('work',s,hm(s),b))}
   else if(b.n==='Bank'){b.ws.push(mk('guard',s,hm(s),b));b.ws.push(mk('owner',s,hm(s),b))}
   else if(b.n==='Office'&&rn()<.5)b.ws.push(mk('owner',s,hm(s),b))}
  const Q={civ:[9,5,1,1,2,4],police:[5,3,0,1,2,2],medic:[3,1,0,0,1,1],crim:[5,2,0,0,3,1],deliv:[4,3,0,0,2,1],driver:[4,2,0,1,3,2]};
  World.sites.forEach((st,i)=>{for(const t in Q)for(let k=0;k<Q[t][st.t];k++){const d=mk(t,i,null,null);d.roam=true}});
  for(const b of World.blds){for(const d of b.res){d.fam=b.res.filter(o=>o!==d)}for(const d of b.ws)d.col=b.ws.filter(o=>o!==d).slice(0,3)}
  for(const s in resBy){const L=resBy[s];for(const d of L)for(let i=0;i<2;i++){const o=pk(L);if(o!==d&&!d.fr.includes(o)&&!d.fam.includes(o)){d.fr.push(o);if(o.fr.length<4)o.fr.push(d)}}}},
 /* ----- pathfinding (A* on the tile grid, lazily-cached passability, partial paths for long trips) ----- */
 ps(x,y){if(x<0||y<0||x>=W||y>=H)return 2;const i=y*W+x;let v=this.pc[i];if(!v){v=World.tiles[i]===T.WATER||World.hit(x*TS+4,y*TS+4,8,8)?2:1;this.pc[i]=v}return v},
 nearPass(x,y,R){const cx=x/TS|0,cy=y/TS|0;if(this.ps(cx,cy)===1)return[cx*TS+8,cy*TS+8];for(let r=1;r<=R;r++)for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)if((Math.abs(i)===r||Math.abs(j)===r)&&this.ps(cx+i,cy+j)===1)return[(cx+i)*TS+8,(cy+j)*TS+8];return null},
 astar(d,x0,y0,x1,y1){const sx=x0/TS|0,sy=y0/TS|0;if(this.ps(sx,sy)!==1&&!this.nearPass(x0,y0,2))return null;const g=this.nearPass(x1,y1,3);if(!g)return null;const gx=g[0]/TS|0,gy=g[1]/TS|0,S=this.S,Dd=this.Dd,G=this.G,Pq=this.Pq,st=++this.st,s0=sy*W+sx,goal=gy*W+gx,TC=d.road?[1.5,9,1,1,1.3,1.4,1,1.1,1.8]:[1.5,9,3,1,1.3,1.4,1,1.1,1.8],hd=i=>Math.max(Math.abs((i%W)-gx),Math.abs((i/W|0)-gy));
  const hf=[],hi=[],push=(f,i)=>{let k=hf.length;hf.push(f);hi.push(i);while(k>0){const p=(k-1)>>1;if(hf[p]<=f)break;hf[k]=hf[p];hi[k]=hi[p];k=p}hf[k]=f;hi[k]=i},pop=()=>{const r=hi[0],f=hf.pop(),i=hi.pop(),n=hf.length;if(n){let k=0;for(;;){let c=2*k+1;if(c>=n)break;if(c+1<n&&hf[c+1]<hf[c])c++;if(hf[c]>=f)break;hf[k]=hf[c];hi[k]=hi[c];k=c}hf[k]=f;hi[k]=i}return r};
  G[s0]=0;S[s0]=st;Pq[s0]=-1;push(hd(s0),s0);let n=0,best=s0,bh=hd(s0),found=false;
  while(hf.length&&n<2200){const c=pop();if(Dd[c]===st)continue;Dd[c]=st;if(c===goal){found=true;break}n++;const cx=c%W,cy=c/W|0,h=hd(c);if(h<bh){bh=h;best=c}
   for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const nx=cx+dx,ny=cy+dy;if(this.ps(nx,ny)!==1)continue;if(dx&&dy&&(this.ps(cx+dx,cy)!==1||this.ps(cx,cy+dy)!==1))continue;const ni=ny*W+nx,ng=G[c]+(dx&&dy?1.41:1)*(this.tcost?this.tcost(ni,TC):TC[World.tiles[ni]]);if(S[ni]!==st||ng<G[ni]){S[ni]=st;G[ni]=ng;Pq[ni]=c;push(ng+hd(ni)*1.4,ni)}}}
  const end=found?goal:best;if(end===s0)return null;const p=[];for(let c=end;c!==s0&&c>=0;c=Pq[c])p.push(c);p.reverse();return p},
 goTo(d,x,y){d.gx=x;d.gy=y;d.path=null;d.pi=0;d.pr=0;this.req(d)},
 req(d){if(!d.pq){d.pq=true;this.q.push(d)}},
 procQ(){for(let i=0;i<3&&this.q.length;i++){const d=this.q.shift();d.pq=false;if(!d.on)continue;d.path=this.astar(d,d.x,d.y,d.gx,d.gy);d.pi=0}},
 /* ----- movement ----- */
 move(d,ux,uy,sp,dt,lite){if(lite){d.x+=ux*sp*dt;d.y+=uy*sp*dt;return}
  let tx=ux*sp,ty=uy*sp,sx=0,sy=0;for(const o of this.act){if(o===d||o.mode==='down')continue;const dx=d.x-o.x,dy=d.y-o.y,q=dx*dx+dy*dy;if(q<100&&q>.01){const l=Math.sqrt(q),w=(10-l)/10;sx+=dx/l*w;sy+=dy/l*w}}
  {const dx=d.x-Pl.x,dy=d.y-Pl.y,q=dx*dx+dy*dy;if(q<100&&q>.01){const l=Math.sqrt(q),w=(10-l)/10;sx+=dx/l*w;sy+=dy/l*w}}
  tx+=sx*45;ty+=sy*45;const a=360*dt;d.vx=appr(d.vx,tx,a);d.vy=appr(d.vy,ty,a);
  const nx=d.x+d.vx*dt;if(!World.hit(nx-4,d.y-4,8,4)){d.x=nx;d.blk=0}else{d.vx=0;d.blk++}
  const ny=d.y+d.vy*dt;if(!World.hit(d.x-4,ny-4,8,4))d.y=ny;else{d.vy=0;d.blk++}
  const s=Math.hypot(d.vx,d.vy);d.anim+=dt*s/60;if(s>10){const f=Math.abs(d.vx)>Math.abs(d.vy)*1.2?(d.vx>0?'r':'l'):Math.abs(d.vy)>Math.abs(d.vx)*1.2?(d.vy>0?'d':'u'):d.face;d.face=f}},
 follow(d,dt,m,lite){if(d.pq)return false;let tx,ty,sp=d.spd*m;
  if(d.path&&d.pi<d.path.length){const i=d.path[d.pi];tx=(i%W)*TS+8;ty=(i/W|0)*TS+8;if(Math.hypot(d.x-tx,d.y-ty)<5){d.pi++;return false}}
  else{tx=d.gx;ty=d.gy;const q=Math.hypot(d.x-tx,d.y-ty);if(d.path&&q>14&&d.pr<4){d.pr++;this.req(d);return false}if(q<7)return true}
  let dx=tx-d.x,dy=ty-d.y,l=Math.hypot(dx,dy)||1;if(lite)dt=Math.min(dt,l/sp);
  if(!lite){d.sk2-=dt;if(d.sk2<=0){d.sk2=.5;if(Math.hypot(d.x-d.sx,d.y-d.sy)<2.5){d.stk++;if(d.stk===2){d.side=.7}if(d.stk===5){d.path=null;d.pr=0;this.req(d)}
     if(d.stk>=9&&d.stk<16){d.goal=null;d.path=null;d.wt=2}if(d.stk>=16){const p=this.nearPass(d.x,d.y,4);if(p){d.x=p[0];d.y=p[1]}else this.off(d);d.stk=0}}else d.stk=0;d.sx=d.x;d.sy=d.y}
   if(d.side>0){d.side-=dt;const a=Math.atan2(dy,dx)+d.sd*1.1;dx=Math.cos(a);dy=Math.sin(a);l=1}}
  const ox=d.x,oy=d.y;this.move(d,dx/l,dy/l,sp,dt,lite);if(lite&&World.hit(d.x-4,d.y-4,8,4)){d.x=ox;d.y=oy;if(d.path&&d.pi<d.path.length)d.pi++;else{d.goal=null;d.path=null;d.wt=1}}return false},
 /* ----- scheduling ----- */
 sched(d,h){if(d.roam&&d.type==='civ')return h<6||h>=23?'off':'leisure';switch(d.type){case'police':case'medic':return'patrol';case'crim':return'prowl';case'deliv':return h>=8&&h<18?'deliver':'off';case'driver':return h>=7&&h<19?'drive':'off';case'guard':return'guard';
  case'shop':return d.work&&NPC.openAt(d.work,h)?'work':'home';case'owner':return h>=9&&h<18?'work':h>=18&&h<22?'leisure':'home';
  case'work':return h<7||h>=21?'home':h<8?'commute':h<12||h>=13&&h<17?'yard':h<13?'lunch':h<19?'errand':'leisure';}
  const blk=h/2|0;return h<7||h>=21?'home':h<8?(d.work?'commute':'leisure'):h<12?(d.work?'work':d.eb!==blk&&h>=9?'errand':'leisure'):h<13?'lunch':h<17?(d.work?'work':'leisure'):h<19?(d.eb!==blk?'errand':'leisure'):'leisure'},
 bFor(d,act){if(act==='home'||act==='work')return null;return act==='yard'||act==='stand'||act==='guard'?d.work:(d.home||d.work)},
 on(d,x,y){const p=this.nearPass(x,y,3);if(!p)return false;Object.assign(d,{on:true,x:p[0],y:p[1],vx:0,vy:0,mode:'norm',goal:null,path:null,wt:this.rn()*2,pact:null,blk:0,stk:0,em:null,lt:0});this.act.push(d);return true},
 off(d){const i=this.act.indexOf(d);if(i>=0){this.act[i]=this.act[this.act.length-1];this.act.pop()}d.on=false;d.lx=d.x;d.ly=d.y;d.lt0=this.clock;d.mode='norm';d.goal=null;d.path=null;d.pq=false},
 ring(){for(let k=0;k<10;k++){const a=this.rn()*6.283,r=250+this.rn()*150,x=Pl.x+Math.cos(a)*r,y=Pl.y+Math.sin(a)*r,tx=x/TS|0,ty=y/TS|0;if(this.ps(tx,ty)===1){const t=World.tiles[ty*W+tx];if(t===T.WALK||t===T.ROAD||t===T.DIRT||k>6)return[x,y]}}return null},
 manage(){const h=Env.t,cl=this.clock,cap=30+Math.round(80*Cfg.npc),px=Pl.x,py=Pl.y;
  for(let i=this.act.length-1;i>=0;i--){const d=this.act[i];if(d.mode==='talk')continue;const q=Math.hypot(d.x-px,d.y-py);if(q>580||d.r>=Cfg.npc||(q>260&&this.sched(d,h)==='off'))this.off(d)}
  if(this.act.length>=cap)return;const pt=World.region[Math.min(H-1,py/TS|0)*W+Math.min(W-1,px/TS|0)];let n=0;
  for(const d of this.all){if(d.on||d.r>=Cfg.npc||cl<d.inU||d.mode==='talk')continue;const act=this.sched(d,h);if(act==='off')continue;let sx,sy;
   if(d.roam){if(d.site!==pt||this.rn()>.1)continue;const p=this.ring();if(!p)continue;sx=p[0];sy=p[1]}
   else{const b=this.bFor(d,act);if(!b)continue;if(Math.abs(b.dx-px)>420||Math.abs(b.dy-py)>420)continue;if(d.lx!==undefined&&cl-d.lt0<40){sx=d.lx;sy=d.ly}else{sx=b.dx;sy=b.dy}if(Math.hypot(sx-px,sy-py)>430)continue}
   if(this.on(d,sx,sy)&&(++n>=3||this.act.length>=cap))break}},
 /* ----- routines ----- */
 go(d,b,en,ox,oy){d.gb=b;d.enter=en;this.goTo(d,b.dx+(ox||0),b.dy+(oy||0));d.goal=1},
 wander(d,cx,cy,r,road){const rn=this.rn;let bx=null;for(let k=0;k<12;k++){const x=cx+(rn()*2-1)*r*TS,y=cy+(rn()*2-1)*r*TS,tx=x/TS|0,ty=y/TS|0;if(this.ps(tx,ty)!==1)continue;const t=World.tiles[ty*W+tx],ok=road===1?(t===T.ROAD||t===T.WALK):road===2?true:(t===T.WALK||t===T.DIRT||t===T.CONC||t===T.GRASS);if(ok){bx=[tx*TS+8,ty*TS+8];break}if(!bx)bx=[tx*TS+8,ty*TS+8]}
  d.enter=false;d.gb=null;if(bx){this.goTo(d,bx[0],bx[1]);d.goal=1}else d.wt=3},
 pick(d,act){const H=d.home,Wk=d.work,sh=this.shopsBy[d.site],rn=this.rn,pk=a=>a[rn()*a.length|0];
  switch(act){
   case'commute':case'work':if(Wk){this.go(d,Wk,true);return}break;
   case'home':if(H){this.go(d,H,true);return}break;
   case'yard':if(Wk){this.wander(d,Wk.dx,Wk.dy,6,0);return}break;
   case'stand':case'guard':if(Wk){this.go(d,Wk,false,act==='guard'?(d.id%2?1:-1)*(16+d.id%3*6):(d.id%3-1)*12,6+d.id%2*4);return}break;
   case'errand':case'lunch':if(sh&&this.open(0)){const s=pk(sh);this.go(d,s,true);return}break;
   case'deliver':{const L=this.shopsBy[d.site],q=L&&pk(L);if(q){this.go(d,q,false,0,4);return}break}
   case'patrol':case'drive':this.wander(d,d.x,d.y,act==='drive'?22:18,1);return;
   case'prowl':this.wander(d,d.x,d.y,14,2);return}
  this.wander(d,(H||Wk||d).dx||d.x,(H||Wk||d).dy||d.y,10,0)},
 arrive(d,act){const b=d.gb;d.goal=null;d.path=null;
  if(d.enter&&b){if(act==='errand'||act==='lunch'){this.buy(d,b);d.eb=Env.t/2|0;d.inU=this.clock+8+this.rn()*10}else d.inU=0;this.off(d);return}
  if(act==='deliver'){d.em='📦';d.emt=2;d.wt=2.5;return}
  d.wt=(act==='patrol'?2+this.rn()*4:act==='prowl'?3+this.rn()*8:act==='stand'||act==='guard'?4+this.rn()*5:3+this.rn()*7)},
 buy(d,b){if(!b.biz||!BIZ[b.biz])return;const stk=Eco.stk(b),av=Object.keys(stk).filter(i=>stk[i]>0);if(!av.length){b.lost=(b.lost|0)+1;return}const id=av[this.rn()*av.length|0],p=Eco.price(b,id);if(d.cash>=p){d.cash-=p;b.till=(b.till||0)+p;stk[id]--;Eco.sale(b,p);this.sales++}},
 chat(d){d.cc=this.clock+2;for(const o of this.act){if(o===d||o.mode!=='norm'||o.wt<=0||this.clock<o.cc)continue;if(Math.abs(o.x-d.x)>24||Math.abs(o.y-d.y)>24)continue;const rel=d.fam.includes(o)||d.col.includes(o)||d.fr.includes(o);if(!rel&&this.rn()>.12)continue;
  d.wt=o.wt=3+this.rn()*4;d.face=this.fdir(o.x-d.x,o.y-d.y);o.face=this.fdir(d.x-o.x,d.y-o.y);d.em=o.em=rel?'💬':'…';d.emt=o.emt=2.5;d.cc=o.cc=this.clock+30;d.seen[o.id]=(d.seen[o.id]||0)+1;o.seen[d.id]=(o.seen[d.id]||0)+1;this.chats++;return}},
 /* ----- reactions ----- */
 scare(d,x,y,em){if(d.mode==='down'||d.mode==='talk')return;d.mode='flee';d.tx=x;d.ty=y;d.ft=6+this.rn()*4;d.em=em||'😨';d.emt=1.5;d.goal=null;d.path=null},
 toward(d,x,y,em,ft,stop){if(d.mode==='down'||d.mode==='talk')return;d.mode='inv';d.tx=x;d.ty=y;d.goal=null;d.path=null;d.arr=0;d.ft=ft;d.stop=stop||12;d.em=em;d.emt=1.5},
 look(d,x,y){if(d.mode==='down'||d.mode==='talk')return;d.mode='watch';d.tx=x;d.ty=y;d.ft=4+this.rn()*2;d.goal=null;d.path=null},
 hostile(d){d.mode='chase';d.host=1;d.ft=10;d.cd=this.clock+.6;d.goal=null;d.em='💢';d.emt=1.5},
 emit(k,x,y,r,crime,skip){for(const d of this.act)if(d!==skip){const dd=Math.hypot(d.x-x,d.y-y);if(dd<r)this.react(d,k,x,y,dd,crime)}},
 react(d,k,x,y,dd,crime){if(d.mode==='down'||d.mode==='talk'||d.mode==='chase')return;const T=d.type,p=d.pers,bold=p==='brave'||p==='aggressive';
  if(k==='hurt'){if(T==='medic'&&dd<260)this.toward(d,x,y,'🩺',30);return}
  if(T==='police'){this.toward(d,x,y,'❗',18);if(crime&&dd<220)this.report(x,y);return}
  if(T==='guard'){if(dd<170)this.toward(d,x,y,'❗',10);else this.look(d,x,y);return}
  if(T==='medic'){if(k==='violence')this.toward(d,x,y,'🩺',20);else this.scare(d,x,y,'😨');return}
  if(T==='crim'){this.scare(d,x,y,'💢');return}
  if(k==='shot'){if(p==='brave'&&dd>80)this.toward(d,x,y,'❓',10,60);else this.scare(d,x,y,'😱')}
  else if(bold&&dd>40)this.toward(d,x,y,'❗',8,50);
  else if(p==='suspicious'||p==='helpful'||p==='greedy'||(p==='lazy'&&dd>60)){this.look(d,x,y);d.em='❓';d.emt=2}
  else this.scare(d,x,y,'😨');
  if(crime&&!d.call&&dd<260&&p!=='aggressive'){d.call=this.clock+1+this.rn()*2;d.cx=x;d.cy=y}},
 report(x,y){const c=this.clock;if(c-this.lastRep>5){this.lastRep=c;PD.heat=Math.min(5,PD.heat+1);if(!this.told){this.told=1;toast('Someone called the police!')}}this.lastCrime=c;for(const p of this.act)if(p.type==='police'&&p.mode!=='chase'&&Math.hypot(p.x-x,p.y-y)<800)this.toward(p,x,y,'❗',20)},
 hurt(d,dmg){if(typeof Fac!=='undefined'&&Fac.on&&d.fac&&d.mode!=='down')Fac.hit(d,d.hp-dmg<=0);d.hp-=dmg;d.lik-=35;d.mem.hit++;if(d.type!=='crim'&&!d.call&&d.pers!=='aggressive'){d.call=this.clock+1;d.cx=d.x;d.cy=d.y}if(d.type!=='crim')PD.rep=Math.max(-100,PD.rep-6);d.em='💢';d.emt=1;
  if(d.hp<=0){d.hp=0;d.mode='down';d.dt=45;d.vx=d.vy=0;d.goal=null;this.emit('hurt',d.x,d.y,260,false,d)}
  else if(d.type==='police'){PD.heat=Math.max(PD.heat,2);this.lastCrime=this.clock}else if(d.pers==='aggressive'||d.pers==='brave')this.hostile(d);else this.scare(d,Pl.x,Pl.y,'😱');
  this.emit('violence',d.x,d.y,170,true,d)},
 playerAttack(w){const dv=DIR[Pl.face],dmg=w?w.dmg:4;let best=null,bd=999;
  if(w&&w.id==='pistol'){this.emit('shot',Pl.x,Pl.y,340,true);for(const d of this.act){if(d.mode==='down')continue;const rx=d.x-Pl.x,ry=d.y-6-Pl.y,al=rx*dv[0]+ry*dv[1],lt=Math.abs(rx*dv[1]-ry*dv[0]);if(al>0&&al<110&&lt<8&&al<bd){bd=al;best=d}}}
  else{for(const d of this.act){if(d.mode==='down')continue;const rx=d.x-Pl.x,ry=d.y-6-Pl.y,al=rx*dv[0]+ry*dv[1],lt=Math.abs(rx*dv[1]-ry*dv[0]);if(al>-4&&al<24&&lt<12&&al<bd){bd=al;best=d}}if(!best&&w)this.emit('threat',Pl.x,Pl.y,60,false)}
  if(best)this.hurt(best,dmg)},
 prox(d){const dx=Pl.x-d.x,dy=Pl.y-d.y,dist=Math.hypot(dx,dy),cl=this.clock,T=d.type,p=d.pers;if(dist>150){d.noticed=0;if(dist>320)return}
  if(typeof Stealth!=='undefined'&&Stealth.gate(d))return;
  if(typeof Fac!=='undefined'&&Fac.on&&d.fac&&Fac.prox(d))return;
  const w=this.armed();
  if(T==='police'){if(PD.heat>0&&dist<300&&cl>d.cool){d.mode='chase';d.host=0;d.warn=0;d.ft=30;d.goal=null;d.em='❗';d.emt=1.5}
   else if(w&&dist<110&&cl>d.cool&&PD.heat<=0){d.cool=cl+40;d.mode='chase';d.warn=1;d.host=0;d.ft=12;d.goal=null;d.cool=cl;d.em='❓';d.emt=1.5}return}
  if(T==='crim'){if((Env.t>=19||Env.t<5)&&dist<130&&cl>d.cool&&p!=='shy'&&p!=='nervous'&&PD.money>=20){d.mode='chase';d.mug=1;d.host=0;d.ft=12;d.goal=null;d.em='💢';d.emt=1.5}return}
  if(dist>110)return;
  if(w&&dist<90){if(p==='nervous'||p==='shy'||PD.rep<-40||(p==='lazy'&&dist<50))this.scare(d,Pl.x,Pl.y,'!');else if(p==='brave'||p==='aggressive'||p==='suspicious'){d.face=this.fdir(dx,dy);d.em='❓';d.emt=1.5}}
  else if(d.lik<-40&&dist<80)this.scare(d,Pl.x,Pl.y,'😠');
  else if(dist<(p==='friendly'||p==='helpful'?75:40)&&!d.noticed){d.noticed=1;d.face=this.fdir(dx,dy);const fr=p==='friendly'||p==='helpful';d.em=fr?'👋':p==='suspicious'||p==='aggressive'?'❓':null;d.emt=1.5;if(fr&&d.mode==='norm'&&PD.heat<=0)this.look(d,Pl.x,Pl.y)}
  else if(p==='friendly'&&!w&&PD.heat<=0&&d.mode==='norm'&&dist>60&&cl>(d.acd||0)&&this.rn()<.004){d.acd=cl+90;this.toward(d,Pl.x,Pl.y,'👋',6,30)}},
 arrived(d){if(d.type==='medic'){for(const o of this.act)if(o.mode==='down'&&Math.hypot(o.x-d.x,o.y-d.y)<30){o.dt=.1;o.em='➕';o.emt=2;d.em='➕';d.emt=2;return}if(PD.hp<70&&Math.hypot(Pl.x-d.x,Pl.y-d.y)<34){d.cool=this.clock+20;d.em='🩺';d.emt=4;toast('🩺 A medic has arrived. Press E on them to get treated.')}}},
 special(d,dt,lite){const cl=this.clock,m=d.mode;d.ft-=dt;
  if(lite){if(d.ft<=0){d.mode='norm';d.goal=null}return}
  if(m==='flee'){if(d.ft<=0){d.mode='norm';d.goal=null;d.wt=1;return}const dx=d.x-d.tx,dy=d.y-d.ty,a=Math.atan2(dy,dx)+(d.blk>3?d.sd*1.2:0);this.move(d,Math.cos(a),Math.sin(a),d.spd*(d.pers==='nervous'?2:1.7),dt);return}
  if(m==='watch'){this.move(d,0,0,0,dt);d.face=this.fdir(d.tx-d.x,d.ty-d.y);if(d.ft<=0){d.mode='norm';d.goal=null}return}
  if(m==='inv'){const dist=Math.hypot(d.x-d.tx,d.y-d.ty);
   if(dist<d.stop+4){this.move(d,0,0,0,dt);d.face=this.fdir(d.tx-d.x,d.ty-d.y);if(!d.arr){d.arr=1;d.ft=Math.min(d.ft,2+this.rn()*2);this.arrived(d)}}
   else{if(!d.goal){this.goTo(d,d.tx,d.ty);d.goal=1}this.follow(d,dt,1.25)}
   if(d.ft<=0&&d.mode==='inv'){d.mode='norm';d.goal=null;d.wt=1}return}
  if(m==='chase'){const dx=Pl.x-d.x,dy=Pl.y-d.y,dist=Math.hypot(dx,dy);
   if(d.warn&&!this.armed()){
    d.warn=0;
    /* Only police can turn a cancelled warning into a wanted-level arrest. */
    if(d.type!=='police'&&!d.host&&!d.mug)d.ft=0
   }
   if((!d.host&&!d.warn&&!d.mug&&PD.heat<=0)||dist>450||d.ft<=0){d.pace=0;d.mode='norm';d.goal=null;d.wt=1;d.mug=0;d.warn=0;return}
   if(dist<22){this.move(d,0,0,0,dt);d.face=this.fdir(dx,dy);
    if(d.host){if(cl>d.cd){if(typeof Cmb!=='undefined')damage(Cmb.npcDmg(d),d);else damage(6);d.cd=cl+1.1}}
    else if(cl>d.cool&&!Pl.veh){d.cool=cl+14;if(d.type==='police'&&!d.mug&&!d.warn&&PD.heat>0&&typeof Legal!=='undefined'){const L=Legal.S();L.caught=(L.caught|0)+1;if(L.caught>=10){toast('🚔 Caught 10 times.');d.mug=0;d.warn=0;Dlg.lock=1;Dlg.open(d,N('Officer '+d.name+': "Ten times is enough. You are done running. Turn around and put your hands behind your back. You are under arrest."',['Comply',()=>{Dlg.lock=0;try{Jail.arrCd=0;Jail.add('resist');if(Legal.canArrest())Legal.arrest(d);else PD.heat=Math.max(PD.heat,2)}catch(e){}return null}]));return}}const n=d.mug?mugNode(d):d.warn?warnNode(d):arrestNode(d);d.mug=0;d.warn=0;Dlg.open(d,n)}
    return}
   d.rp-=dt;if(d.rp<=0||!d.goal){d.rp=.8;this.goTo(d,Pl.x,Pl.y);d.goal=1}this.follow(d,dt,this.pace(d))}},
 ai(d,dt,lite){const cl=this.clock;if(d.em&&(d.emt-=dt)<=0)d.em=null;
  if(d.mode==='down'){if((d.dt-=dt)<=0){d.hp=Math.max(25,d.hp*.5|0);d.mode='norm';d.goal=null}return}
  if(d.mode==='talk')return;
  if(d.call&&cl>d.call){d.call=0;d.em='📞';d.emt=2;this.report(d.cx,d.cy)}
  const act=(typeof Fac!=='undefined'&&Fac.on&&Fac.sched(d,Env.t))||this.sched(d,Env.t);
  if(d.pact!==act){const w=a=>a==='work'||a==='yard'||a==='stand'||a==='guard';if(d.pact&&w(d.pact)&&!w(act))d.cash+=NT[d.type].w*Eco.wi();d.pact=act;if(d.mode==='norm'){d.goal=null;d.path=null}}
  if(d.mode!=='norm'){this.special(d,dt,lite);return}
  if(!lite){d.rt-=dt;if(d.rt<=0){d.rt=.45+this.rn()*.2;this.prox(d);if(d.mode!=='norm')return}}
  if(d.wt>0){d.wt-=dt;if(lite)return;this.move(d,0,0,0,dt);d.lk-=dt;if(d.lk<=0){d.lk=1.5+this.rn()*3;if(this.rn()<.35)d.face='udlr'[this.rn()*4|0]}if(cl>d.cc)this.chat(d);return}
  if(act==='off'){d.wt=3;return}
  if(!d.goal){this.pick(d,act);return}
  if(this.follow(d,dt,1,lite))this.arrive(d,act)},
 update(dt){this.clock+=dt;this.procQ();this.tm-=dt;if(this.tm<=0){this.tm=.4;this.manage()}
  for(let i=this.act.length-1;i>=0;i--){const d=this.act[i];if(!d.on)continue;const dx=d.x-Pl.x,dy=d.y-Pl.y,q=dx*dx+dy*dy;d.near=q<3600;d.key=d.y;
   if(q>102400){d.lt+=dt;if(d.lt<.25)continue;const s=Math.min(d.lt,.3);d.lt=0;this.ai(d,s,true)}else{d.lt=0;this.ai(d,dt,false)}}
  if(PD.heat>0&&this.clock-this.lastCrime>20)PD.heat=Math.max(0,PD.heat-dt/12)},
 blocks(nx,ny){for(const d of this.act){if(d.mode==='down')continue;const dx=nx-d.x,dy=ny-d.y;if(Math.abs(dx)<8&&Math.abs(dy)<5){const o=Pl.x-d.x,p=Pl.y-d.y;if(dx*dx+dy*dy<o*o+p*p)return true}}return false},
 visible(x,y,w,h){return this.act.filter(d=>d.x>x&&d.x<x+w&&d.y>y&&d.y<y+h)},
 dots(c,sx,sy){for(const d of this.act){const px=(d.x/TS-sx)*2,py=(d.y/TS-sy)*2;if(px<0||py<0||px>160||py>160)continue;c.fillStyle=d.type==='police'?'#4aa3ff':d.type==='crim'||d.host?'#ff4040':'#cfd4da';c.fillRect(px-1,py-1,2,2)}}};
DR.npc=function(g,d,t){const x=Math.round(d.x),y=Math.round(d.y),T=d.type;
 let sc=d.sc,pc=d.pc,hat=null;
 switch(T){case'police':sc='#26407a';pc='#1a2540';hat='#1b2b55';break;case'guard':sc='#5a5f68';pc='#333a45';hat='#3a3f48';break;case'work':sc='#f08a24';pc='#4a5a73';hat='#f4d03f';break;case'medic':sc='#f2f4f6';pc='#3b7a8a';break;case'crim':sc='#222';pc='#1c1c24';hat='#111';break;case'deliv':sc='#7a4a1f';pc='#3a3a3a';hat='#7a4a1f';break;case'driver':sc='#3a6a8a';pc='#2a2a33';hat='#222';break;case'owner':sc='#2b2b3a';pc='#2b2b3a';break}
 if(d.mode==='down'){/* a body keeps the outfit, hair and hat the person was wearing */
  g.fillStyle='rgba(0,0,0,.3)';g.fillRect(x-7,y-2,14,3);
  g.fillStyle=pc;g.fillRect(x-1,y-5,6,4);g.fillStyle='#1a1a1a';g.fillRect(x+5,y-5,1,4);
  g.fillStyle=sc;g.fillRect(x-6,y-6,7,6);
  if(T==='work'){g.fillStyle='#ffd27a';g.fillRect(x-5,y-6,1,6);g.fillRect(x-1,y-6,1,6)}else if(T==='medic'){g.fillStyle='#d33';g.fillRect(x-4,y-4,3,1);g.fillRect(x-3,y-5,1,3)}else if(T==='police'){g.fillStyle='#f4c542';g.fillRect(x-2,y-5,2,2)}else if(T==='owner'){g.fillStyle='#c33';g.fillRect(x-4,y-4,4,1)}else if(T==='shop'){g.fillStyle='#ece5cf';g.fillRect(x-4,y-5,4,3)}
  else if(d.pat===1){g.fillStyle='rgba(255,255,255,.35)';g.fillRect(x-4,y-6,1,6);g.fillRect(x-2,y-6,1,6)}else if(d.pat===2){g.fillStyle='rgba(0,0,0,.25)';g.fillRect(x-6,y-3,7,2)}
  g.fillStyle=sc;g.fillRect(x-5,y-1,5,1);
  g.fillStyle=d.sk;g.fillRect(x-9,y-6,4,5);
  if(d.hs!==2||hat){g.fillStyle=d.hc;g.fillRect(x-9,y-6,2,5);g.fillRect(x-9,y-7,4,1);if(d.hs===1)g.fillRect(x-8,y-1,3,1)}
  if(hat){g.fillStyle=hat;g.fillRect(x-10,y-7,3,5);g.fillRect(x-8,y-7,3,1)}
  g.fillStyle='#111';g.fillRect(x-7,y-4,1,1);
  if(Math.sin(t*5)>0){g.fillStyle='#fc4';g.fillRect(x-2,y-12,3,1)}return}
 const sp=Math.hypot(d.vx,d.vy),mv=sp>8,ph=mv?Math.sin(d.anim*11):0,s=Math.round(ph*(sp>75?3:2)),f=d.face,bob=mv?(Math.abs(ph)>.8?1:0):(Math.sin(t*2+d.id)>.7?1:0),tl=d.tall;

 const yb=y-tl;g.fillStyle='rgba(0,0,0,.3)';g.fillRect(x-5,y-2,10,3);
 g.fillStyle=pc;g.fillRect(x-3,yb-5,2,5+tl-(s>0?s:0));g.fillRect(x+1,yb-5,2,5+tl-(s<0?-s:0));g.fillStyle='#1a1a1a';g.fillRect(x-3,y-1,2,1);g.fillRect(x+1,y-1,2,1);
 g.fillStyle=sc;g.fillRect(x-4,yb-11-bob,8,7);
 if(T==='work'){g.fillStyle='#ffd27a';g.fillRect(x-3,yb-11-bob,1,7);g.fillRect(x+2,yb-11-bob,1,7)}else if(T==='medic'){g.fillStyle='#d33';g.fillRect(x-1,yb-9-bob,2,4);g.fillRect(x-2,yb-8-bob,4,2)}else if(T==='police'){g.fillStyle='#f4c542';g.fillRect(x+1,yb-10-bob,2,2)}else if(T==='owner'){g.fillStyle='#c33';g.fillRect(x,yb-11-bob,1,5)}else if(T==='shop'){g.fillStyle='#ece5cf';g.fillRect(x-3,yb-8-bob,6,4)}
 else if(d.pat===1){g.fillStyle='rgba(255,255,255,.35)';g.fillRect(x-4,yb-9-bob,8,1);g.fillRect(x-4,yb-6-bob,8,1)}else if(d.pat===2){g.fillStyle='rgba(0,0,0,.25)';g.fillRect(x-4,yb-6-bob,8,2)}
 g.fillStyle=sc;if(f==='l'||f==='r')g.fillRect(x-1+s,yb-10-bob,3,5);else{g.fillRect(x-6,yb-10+s-bob,2,5);g.fillRect(x+4,yb-10-s-bob,2,5);g.fillStyle=d.sk;g.fillRect(x-6,yb-6+s-bob,2,1);g.fillRect(x+4,yb-6-s-bob,2,1)}
 if(T==='deliv'&&d.pact==='deliver'){g.fillStyle='#c9a15a';g.fillRect(x-4,yb-9-bob,8,5);g.fillStyle='#a07838';g.fillRect(x-4,yb-7-bob,8,1)}
 g.fillStyle=d.sk;g.fillRect(x-3,yb-17-bob,6,6);
 if(d.hs!==2||hat){g.fillStyle=d.hc;if(f==='u')g.fillRect(x-3,yb-17-bob,6,5);else{g.fillRect(x-3,yb-17-bob,6,2);if(f==='l')g.fillRect(x+1,yb-17-bob,2,4);if(f==='r')g.fillRect(x-3,yb-17-bob,2,4)}
  if(d.hs===1){g.fillRect(x-4,yb-16-bob,1,5);g.fillRect(x+3,yb-16-bob,1,5)}else if(d.hs===3)g.fillRect(x-3,yb-18-bob,6,1);else if(d.hs===4)g.fillRect(x-1,yb-19-bob,3,2)}
 if(hat){g.fillStyle=hat;g.fillRect(x-4,yb-18-bob,8,3);g.fillRect(f==='l'?x-5:f==='r'?x+3:x-4,yb-16-bob,f==='l'||f==='r'?2:8,1)}
 g.fillStyle='#111';if(f==='d'){g.fillRect(x-2,yb-14-bob,1,1);g.fillRect(x+1,yb-14-bob,1,1)}else if(f!=='u')g.fillRect(f==='l'?x-2:x+1,yb-14-bob,1,1);
 if(T==='crim'&&f==='d'){g.fillStyle='#333';g.fillRect(x-3,yb-13-bob,6,2)}
 let ty=yb-22;if(d.hp<d.max){g.fillStyle='#300';g.fillRect(x-5,ty,10,2);g.fillStyle='#e33';g.fillRect(x-5,ty,10*d.hp/d.max,2);ty-=3}
 g.textAlign='center';if(d.near&&!d.vendor){g.font='5px monospace';g.fillStyle='#000';g.fillText(d.name,x+.5,ty+.5);g.fillStyle='#fff';g.fillText(d.name,x,ty)}
 if(d.fac&&typeof Fac!=='undefined'&&Fac.on){const fc=FD.find(q=>q.id===d.fac);if(fc){g.fillStyle=fc.col;g.fillRect(x-4,yb-9-bob,2,3);g.fillRect(x+2,yb-9-bob,2,3);if(d.leader){g.fillRect(x-1,yb-24-bob,3,2)}}}
 if(d.em){const by=ty-6;g.fillStyle='#fff';g.fillRect(x-6,by-8,12,10);g.fillRect(x-1,by+2,2,2);g.font='7px sans-serif';g.fillStyle='#000';g.fillText(d.em,x,by)}g.textAlign='left'};
