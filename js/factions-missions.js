'use strict';
/* ===== FACTION MISSIONS: one small reusable framework (legs: visit / stay / give / hunt) + faction job definitions =====
   The later general mission system can register its jobs with FM.add(...) and reuse the same legs, choices and rewards. */
const FH={
 hq(id){return Fac.F[id].hq},ld(id){return Fac.F[id].ld.name},sym(id){return Fac.F[id].d.sym},fn(id){return Fac.F[id].d.n},
 L(b,l,o){return Object.assign({b,l},o||{})},
 cnt(id){let n=0;for(const s of PD.inv)if(s&&s.id===id)n+=s.n;return n},
 dist(b){return Math.hypot(b.dx-Pl.x,b.dy-Pl.y)},
 byD(a){return a.slice().sort((p,q)=>FH.dist(p)-FH.dist(q))},
 shops(fid,n){let L=World.blds.filter(b=>b.fac===fid&&b.biz&&!b.hq&&!b.ab&&b.dx!=null);
  const ok=b=>b.biz&&b.biz!=='bank'&&!b.hq&&!b.ab&&b.dx!=null&&!L.includes(b);
  if(L.length<n){const d=World.blds.filter(b=>ok(b)&&Fac.domAt(b.dx,b.dy)&&Fac.domAt(b.dx,b.dy).id===fid);L=L.concat(d)}
  if(L.length<n)L=L.concat(World.blds.filter(ok));return FH.byD(L).slice(0,n)},
 pts(fid,n){const S=World.sites,ss=[];for(let i=0;i<S.length;i++)if(Fac.inf[i][fid])ss.push(i);if(!ss.length)return null;
  ss.sort((a,b)=>Math.hypot(S[a].x*TS-Pl.x,S[a].y*TS-Pl.y)-Math.hypot(S[b].x*TS-Pl.x,S[b].y*TS-Pl.y));const out=[];
  for(let k=0;k<n;k++){const s=S[ss[k%ss.length]],j=k>=ss.length?70:30,p=NPC.nearPass(s.x*TS+(NPC.rn()*j*2-j),s.y*TS+(NPC.rn()*j*2-j),10);if(p)out.push(p)}return out.length>=n?out:null},
 P(p,l,o){return Object.assign({x:p[0],y:p[1],l},o||{})},
 hunt(fid){let best=null,bd=1e12;for(const d of NPC.all){if(d.fac!==fid||d.type!=='crim'||d.mode==='down'||!d.roam)continue;const x=d.on?d.x:(d.lx!=null?d.lx:Pl.x),y=d.on?d.y:(d.ly!=null?d.ly:Pl.y),q=Math.hypot(x-Pl.x,y-Pl.y);if(q<bd){bd=q;best=d}}if(best)best.hunt=1;return best},
 huntAny(ids){for(const id of ids){const t=FH.hunt(id);if(t)return t}return null},
 house(fid){const L=World.blds.filter(b=>['House','Apartments'].includes(b.n)&&!b.ab&&b.dx!=null&&Fac.domAt(b.dx,b.dy)&&Fac.domAt(b.dx,b.dy).id===fid);return L.length?FH.byD(L)[0]:FH.byD(World.blds.filter(b=>b.n==='House'&&!b.ab&&b.dx!=null))[0]},
 hl(t){return FH.L? {npc:t,l:'Take down '+t.name+' ('+FH.sym(t.fac)+')'}:null}};
const FM={defs:{},
 add(o){o.cash=o.cash||0;o.rep=o.rep||0;o.min=o.min==null?-100:o.min;o.rk=o.rk||0;o.pts=o.pts||1;this.defs[o.id]=o;return o},
 D(id,f,t,d,o){return this.add(Object.assign({id,f,t,d},o))},
 /* ---------- availability ---------- */
 why(def){const S=Fac.S,mb=S.mem[def.f];if(S.act.some(m=>m.id===def.id))return'Already in progress';
  if(def.blockFlag&&S.flags[def.blockFlag])return'They are angry about what you did';if(S.flags[def.f+'Burned'])return'They no longer trust you';
  if(def.needFlag&&!S.flags[def.needFlag])return'Unlocks after an important decision';if(def.after&&!(S.done[def.after]>0))return'Finish "'+this.defs[def.after].t+'" first';
  if(Fac.rep(def.f)<def.min)return'Needs reputation '+def.min+' ('+Math.round(Fac.rep(def.f))+')';if(def.rk>0&&(!mb||mb.rank<def.rk))return'Members only: rank '+Fac.F[def.f].d.ranks[def.rk];
  if((S.cd[def.id]||0)>Ev.day)return'Available again in '+(S.cd[def.id]-Ev.day)+' day(s)';
  if(def.night&&!(Env.t>=19||Env.t<5))return'Only after dark';if(def.day&&!(Env.t>=8&&Env.t<18))return'Only in daylight';if(def.can&&!def.can())return'Not right now';return''},
 avail(fid){const S=Fac.S,L=[];for(const k in this.defs){const d=this.defs[k];if(d.f===fid&&!this.why(d))L.push(d)}for(const o of S.offers)if(o.f===fid&&!this.why(o))L.push(o);return L},
 locked(fid){const L=[];for(const k in this.defs){const d=this.defs[k];if(d.f!==fid)continue;const w=this.why(d);if(w&&w!=='Already in progress')L.push([d,w])}return L},
 rwd(def){const mb=Fac.S.mem[def.f];return Math.round(def.cash*(1+(mb?.15*mb.rank:0))*((Fac.S.done[def.id]>0)?.5:1))},
 accept(def){const S=Fac.S;if(S.act.length>=3){toast('You already have three jobs running.');return false}const legs=def.mk();if(!legs||!legs.length){toast('They cannot give you a job right now.');return false}
  const m={id:def.id,def,f:def.f,legs,i:0,exp:Ev.day+3,hint:''};S.act.push(m);S.offers=S.offers.filter(o=>o!==def);toast(FH.sym(def.f)+' Job accepted: '+def.t);return true},
 abandon(m){const S=Fac.S;S.act=S.act.filter(x=>x!==m);Fac.add(m.f,-3,'You abandoned '+m.def.t,true);toast('Job abandoned: '+m.def.t)},
 fail(m,why){const S=Fac.S;S.act=S.act.filter(x=>x!==m);Fac.add(m.f,-3,'You failed '+m.def.t,true);toast('Job failed: '+m.def.t+' – '+why)},
 /* ---------- running ---------- */
 pos(g){if(g.npc){const d=g.npc;return[d.on?d.x:(d.lx!=null?d.lx:Pl.x),d.on?d.y:(d.ly!=null?d.ly:Pl.y)]}return g.b?[g.b.dx,g.b.dy]:[g.x,g.y]},
 targets(){const S=Fac.S,L=[];if(!S)return L;for(const m of S.act){const g=m.legs[m.i];if(!g)continue;const p=this.pos(g);L.push([p[0],p[1],g.l])}if(Fac.wp)L.push([Fac.wp[0],Fac.wp[1],'Faction HQ']);return L},
 legDone(m,g,dt){if(g.npc)return g.npc.mode==='down';const p=this.pos(g);m.hint='';
  if(g.veh&&!Pl.veh){m.hint='You need a vehicle for this leg';return false}
  const r=g.stay?(g.r||80):(g.r||30),near=(g.b&&Pl.in===g.b)||(!Pl.in&&Math.hypot(Pl.x-p[0],Pl.y-p[1])<r);if(!near)return false;
  if(g.stay){if(g.night&&!(Env.t>=19||Env.t<5)){m.hint='Wait until after dark (7pm)';if(!g.w){g.w=1;toast('This job only counts after dark (7pm to 5am). Wait nearby.')}return false}if(g.day&&!(Env.t>=8&&Env.t<18)){m.hint='Only counts in daylight (8am-6pm)';if(!g.w){g.w=1;toast('This job only counts in daylight (8am to 6pm). Wait nearby.')}return false}g.t=(g.t||0)+dt;m.hint=Math.min(100,g.t/g.stay*100|0)+'%';return g.t>=g.stay}
  if(g.give){const gv=g.give;for(const id in gv){const have=id==='$'?PD.money:FH.cnt(id);if(have<gv[id]){m.hint='Missing: '+(id==='$'?'$'+gv[id]:gv[id]+' '+ITEMS[id].n);return false}}
   for(const id in gv){if(id==='$')Eco.q(-gv[id],'Faction: donation');else{let n=gv[id];for(let k=0;k<PD.inv.length&&n>0;k++){const s=PD.inv[k];if(s&&s.id===id){const t=Math.min(n,s.n);s.n-=t;n-=t;if(s.n<=0)PD.inv[k]=null}}invChanged()}}return true}
  return true},
 tick(dt){const S=Fac.S;if(!S)return;for(const m of S.act.slice()){const g=m.legs[m.i];if(!g)continue;if(this.legDone(m,g,dt)){if(g.say)toast(g.say);m.i++;if(m.i>=m.legs.length)this.finish(m)}}},
 fx(list,quiet){for(const x of list||[])Fac.add(x[0],x[1],null,quiet!==false)},
 applyFlags(f){if(!f)return;for(const k of[].concat(f))Fac.S.flags[k]=1},
 finish(m){const S=Fac.S,d=m.def;S.act=S.act.filter(x=>x!==m);const first=!(S.done[d.id]>0);
  const done=(o)=>{const base=!o||o.base!==false,cash=base?this.rwd(d):0+(o&&o.cash||0),repV=base?d.rep*(first?1:.6):0;
   if(base&&this.rwd(d)>0)Eco.q(this.rwd(d),'Faction job: '+d.t);if(o&&o.cash)Eco.q(o.cash,'Faction job bonus: '+d.t);
   if(repV)Fac.add(d.f,repV,'Completed '+d.t);if(base)this.fx(d.fx);if(o){this.fx(o.fx);for(const r of o.rel||[])Fac.relAdd(r[0],r[1],r[2]);this.applyFlags(o.flag);if(o.mem)Fac.note(d.f,o.mem,0)}
   else for(const r of d.rel||[])Fac.relAdd(r[0],r[1],r[2]);
   S.done[d.id]=(S.done[d.id]||0)+1;S.ms[d.f]=(S.ms[d.f]||0)+1;S.cd[d.id]=Ev.day+2;Fac.pts(d.f,d.pts);if(d.flag&&!o)this.applyFlags(d.flag);S.offers=S.offers.filter(x=>x!==d);
   return cash};
  if(d.ch){panel(FH.sym(d.f)+' '+d.t+' – your call',d.chq||'It is up to you now. What do you do?',d.ch.map(o=>[o.t,()=>{done(o);return N(o.msg||'Done. The word will get around.',['OK',()=>null])}]));return}
  const c=done(null);toast('✔ '+d.t+' complete'+(c>0?'  +$'+c:''))},
 trackText(){const S=Fac.S;if(!S||!S.act.length)return'';return S.act.map(m=>{const g=m.legs[m.i];return FH.sym(m.f)+' '+m.def.t+' '+(m.i+1)+'/'+m.legs.length+': '+(g?g.l:'')+(m.hint?' ['+m.hint+']':'')}).join('\n')},
 /* ---------- dialogue ---------- */
 offerNode(def,d,back){const rw=this.rwd(def);return N(def.t+'\n\n'+def.d+'\n\nPays $'+rw+' and +'+def.rep+' standing with the '+FH.fn(def.f)+(def.fx&&def.fx.length?'.\nOthers will notice: '+def.fx.map(x=>FH.sym(x[0])+(x[1]>0?'+':'')+x[1]).join(' '):'')+(def.ch?'\n(You will have a choice to make at the end.)':''),
   ['Accept',()=>{const r=this.accept(def);return N(r?'"Good. Do not let me down."':'Come back later; I have nothing right now.',['OK',()=>null])}],['Not interested',()=>N('"Suit yourself. The offer may not last."',back)],['Back',()=>this.workNode(d,back)])},
 workNode(d,back){const fid=d.fac,S=Fac.S;if(S.act.length>=3)return N('You are already juggling three jobs. Finish or drop one first (G menu).',back);
  const A=this.avail(fid),c=[],L=this.locked(fid).slice(0,3);
  A.slice(0,4).forEach(def=>c.push([def.t+'  ($'+this.rwd(def)+')',()=>this.offerNode(def,d,back)]));
  let t=A.length?'"I have something, if you are willing."':'"Nothing for you right now."';if(L.length)t+='\n\nLater: '+L.map(x=>x[0].t+' ('+x[1]+')').join('; ');c.push(back);return N(t,...c)}};
Fac.dlg=function(d,c,back){if(!this.on||!d.fac)return;const f=this.F[d.fac],S=this.S,fid=d.fac,dd=f.d,l=this.lv(this.eff(fid));
 c.push(['About the '+dd.n,()=>N(this.about(d),back)]);
 if(l>=2||d.leader){const log=S.log.filter(x=>x.f===fid).slice(0,3);if(log.length||(f.mood&&f.mood.until>=Ev.day))c.push(['What is happening lately?',()=>N((f.mood&&f.mood.until>=Ev.day?f.mood.t+'\n':'')+log.map(x=>'Day '+(x.d+1)+': '+x.t).join('\n'),back)])}
 if(d.leader){
  if(S.flags[fid+'Burned']){c.push(['Ask for work',()=>N('"You talked to the cops. We have nothing for you."',back)]);return}
  c.push(['Ask for work',()=>FM.workNode(d,back)]);
  if(fid==='kings'&&S.flags.skimmed)c.push(['Pay back the cargo ($200)',()=>{if(PD.money<200)return N('(You do not have $200 in cash.)',back);Eco.q(-200,'Faction: paid back the Kings');delete S.flags.skimmed;this.add('kings',12,'You paid back the skimmed cargo',true);return N('"Fine. Slate\'s clean. Do not try it again."',back)}]);
  const mb=S.mem[fid];
  if(mb){c.push(['Ask about promotion',()=>{const PT=[0,3,8,15],RP=[0,25,45,65];return N('You are a '+dd.ranks[mb.rank]+' of the '+dd.n+' ('+mb.pts+' points).'+(mb.rank<3?'\nNext rank, '+dd.ranks[mb.rank+1]+': '+PT[mb.rank+1]+' points and reputation '+RP[mb.rank+1]+' (you have '+Math.round(this.rep(fid))+').':'\nYou have reached the top.')+'\nPerks: $'+dd.pay[mb.rank]+' daily stipend, '+(mb.rank*4)+'% discount at our shops'+(mb.rank>=1?', member-only jobs.':'.'),back)}]);
   c.push(['Leave the '+dd.n,()=>N('"You walk away from us, you walk alone. Sure?"',['Yes, I am leaving',()=>{this.leave(fid);return N('"Then go."',['OK',()=>null])}],['No, I will stay',()=>null])])}
  else{const w=this.canJoin(fid);c.push([w?'Ask about joining':'Join the '+dd.n,()=>w?N('"Not yet. '+w+'"',back):N('"You want in? Membership means a rank, a stipend and enemies. There will be no going back without a price."',['Join as '+dd.ranks[0],()=>{this.join(fid);return N('"Welcome, '+dd.ranks[0]+'."',['OK',()=>null])}],['Not now',()=>N('"Take your time. The offer stands."',back)])])}
 }else if(l===4){c.push(['Ask for a favour',()=>{if(S.gives[fid]===Ev.day)return N('"I already helped you today. Give me time."',back);S.gives[fid]=Ev.day;if(NPC.rn()<.5){addItem('medkit',1);return N('"Take this. Stay safe."\n(You received a Medkit.)',back)}Eco.q(40,'Favour: '+dd.n);return N('"Here, for your trouble."\n(You received $40.)',back)}])}};
/* ---------- the jobs ---------- */
(()=>{const D=(...a)=>FM.D(...a),L=FH.L,hq=FH.hq,ld=FH.ld;
D('k1','kings','Corner Tax','Collect the Kings\' "toll" from three shops and bring the envelopes back.',{min:-15,cash:70,rep:8,fx:[['halcyon',-2],['watch',-3]],mk:()=>{const s=FH.shops('kings',3);if(s.length<3)return null;return[...s.map(b=>L(b,'Collect the toll at '+bName(b),{say:'The owner hands over an envelope, eyes down.'})),L(hq('kings'),'Bring the toll to '+ld('kings'),{say:'"Good. The Crown is pleased."'})]}});
D('k2','kings','Teach Them Respect','A Velvet Syndicate thug has been shaking down our corners. Find him and put him on the pavement.',{after:'k1',min:10,cash:110,rep:10,fx:[['velvet',-8]],blockFlag:'skimmed',mk:()=>{const t=FH.hunt('velvet');if(!t)return null;return[{npc:t,l:'Take down '+t.name+' (Velvet)',say:'He is down. Message delivered.'},L(hq('kings'),'Report to '+ld('kings'))]}});
D('k3','kings','Cargo Run','Collect a crate from our HQ and drive it to the Undertow Exchange. Do not open it.',{after:'k2',min:20,cash:150,rep:6,fx:[['undertow',6]],blockFlag:'skimmed',chq:'The crate is at the Exchange. Nobody is watching. What do you do?',
 mk:()=>[L(hq('kings'),'Collect the crate from the Kings',{say:'They load the crate. "Straight there."'}),L(hq('undertow'),'Drive the crate to the Undertow Exchange',{veh:1})],
 ch:[{t:'Deliver it as agreed',msg:'The Broker nods. "Good. Pleasure."'},{t:'Skim some of it for yourself (+$120)',base:false,cash:120,fx:[['kings',-18],['undertow',-10]],flag:'skimmed',mem:'You skimmed the Kings\' cargo',msg:'You pocket some of it. Somebody is going to notice.'}]});
D('k4','kings','Hold the Corner','Stand on the contested corner after dark so nobody takes it from us.',{after:'k3',min:35,rk:1,cash:180,rep:10,night:1,blockFlag:'skimmed',mk:()=>{const p=FH.pts('kings',1);if(!p)return null;return[FH.P(p[0],'Hold the corner until the sun is up',{stay:60,r:90,night:1})]}});
D('v1','velvet','Quiet Delivery','A package for our friends at Halcyon. Do not look inside and do not be late.',{min:15,cash:140,rep:8,fx:[['halcyon',3]],mk:()=>[L(hq('velvet'),'Collect the package',{say:'A velvet bag. It is heavier than it looks.'}),L(hq('halcyon'),'Deliver it to Halcyon Trading Co.')]});
D('v2','velvet','The Envelope','A sealed envelope for the police station. It is a "gift". Deliver it, then decide what you owe us.',{after:'v1',min:30,cash:160,rep:8,chq:'You are at the police station with the Syndicate\'s envelope. What do you do?',mk:()=>[L(hq('velvet'),'Take the sealed envelope'),L(hq('police'),'Carry it to the police station')],
 ch:[{t:'Burn it as the Syndicate expects',fx:[['velvet',8]],msg:'The envelope burns. The Duchess will hear you were loyal.'},{t:'Hand it to the Chief (tip off the police)',base:false,cash:60,fx:[['police',15],['velvet',-35]],flag:['tipped','velvetBurned'],rel:[['velvet','police',-6]],mem:'You handed the Syndicate\'s envelope to the police',msg:'The Chief takes the envelope without a word. The Syndicate will not forget this.'}]});
D('v3','velvet','Night at the Tables','Keep an eye on the lounge until closing. Dress sharp, stay quiet.',{after:'v1',min:40,rk:1,cash:180,rep:8,night:1,mk:()=>[L(hq('velvet'),'Stay inside the Velvet lounge until closing',{stay:45,r:110,night:1})]});
D('v4','velvet','Joint Venture','Halcyon and the Syndicate will share a table. Bring the ledger across town.',{needFlag:'negotiated',min:20,cash:200,rep:8,fx:[['halcyon',6]],rel:[['velvet','halcyon',8]],mk:()=>[L(hq('velvet'),'Collect the ledger'),L(hq('halcyon'),'Deliver it to Halcyon Trading Co.')]});
D('u1','undertow','Clean Merchandise','The Exchange needs two medkits. Do not ask who they are for.',{min:0,cash:150,rep:8,mk:()=>[L(hq('undertow'),'Bring 2 Medkits to the Broker',{give:{medkit:2},say:'The Broker counts them twice and says nothing.'})]});
D('u2','undertow','Broker\'s Errand','A truce is being brokered. Carry a message to the Kings, then to the Velvet Syndicate, and report back.',{after:'u1',min:10,cash:170,rep:8,fx:[['kings',3],['velvet',3]],rel:[['kings','velvet',4]],mk:()=>[L(hq('undertow'),'Collect the ledger page'),L(hq('kings'),'Show it to the Ashfall Kings'),L(hq('velvet'),'Show it to the Velvet Syndicate'),L(hq('undertow'),'Return to the Exchange')]});
D('u3','undertow','Price Check','Walk three shops and note their prices for the Exchange\'s ledger.',{min:15,cash:100,rep:8,fx:[['halcyon',-4]],mk:()=>{const s=FH.shops('halcyon',3);if(s.length<3)return null;return[...s.map(b=>L(b,'Note the prices at '+bName(b))),L(hq('undertow'),'Report to the Broker')]}});
D('h1','halcyon','Stock Run','Take a crate of stock from our HQ to one of our shops.',{min:-10,cash:90,rep:8,mk:()=>{const s=FH.shops('halcyon',1);if(!s.length)return null;return[L(hq('halcyon'),'Collect the stock crate'),L(s[0],'Deliver the stock to '+bName(s[0]))]}});
D('h2','halcyon','Shop Inspection','Inspect three of our shops and report back on the standards.',{after:'h1',min:5,cash:110,rep:8,mk:()=>{const s=FH.shops('halcyon',3);if(s.length<3)return null;return[...s.map(b=>L(b,'Inspect '+bName(b))),L(hq('halcyon'),'Report to '+ld('halcyon'))]}});
D('h3','halcyon','Hostile Takeover','The Velvet lounge is hurting our trade. Go and talk to them. How you handle it is up to you.',{after:'h2',min:30,cash:150,rep:8,chq:'You are at the Velvet lounge. How do you handle it?',mk:()=>[L(hq('velvet'),'Visit the Velvet Syndicate lounge')],
 ch:[{t:'Negotiate a fair deal',fx:[['velvet',5],['halcyon',4]],flag:'negotiated',rel:[['halcyon','velvet',10]],msg:'Both sides shake hands. Business will be calmer for a while.'},{t:'Lean on them (intimidate)',cash:60,fx:[['halcyon',10],['velvet',-12],['watch',-5]],flag:'intim',rel:[['halcyon','velvet',-8]],mem:'You intimidated the Velvet Syndicate for Halcyon',msg:'They fold, for now. They will not forget.'},{t:'Walk away',base:false,fx:[['halcyon',-4]],msg:'You leave without a word. Halcyon will be disappointed.'}]});
D('h4','halcyon','Grand Opening','Help staff the stall at our grand opening, in daylight.',{needFlag:'negotiated',min:20,cash:170,rep:8,day:1,mk:()=>[L(hq('halcyon'),'Work the stall during the opening',{stay:40,r:100,day:1})]});
D('i1','ironclad','Perimeter Walk','Walk four checkpoints on the perimeter and check the gates.',{min:-10,cash:85,rep:8,mk:()=>{const p=FH.pts('ironclad',4);if(!p)return null;return[...p.map((q,i)=>FH.P(q,'Checkpoint '+(i+1)+' of 4')),L(hq('ironclad'),'Sign off at HQ')]}});
D('i2','ironclad','Night Watch','Guard the HQ gate overnight. Alert the Captain if anything moves.',{after:'i1',min:10,cash:120,rep:8,fx:[['police',3]],night:1,mk:()=>[L(hq('ironclad'),'Guard the gate until dawn',{stay:60,r:100,night:1})]});
D('i3','ironclad','Detain a Thug','Kings enforcers keep testing our fences. Take one down.',{after:'i1',min:25,cash:150,rep:12,fx:[['kings',-10]],mk:()=>{const t=FH.hunt('kings');if(!t)return null;return[{npc:t,l:'Take down '+t.name+' (Ashfall Kings)'},L(hq('ironclad'),'Report to '+ld('ironclad'))]}});
D('p1','police','Be the Eyes','We cannot be everywhere. Check three locations and report what you see.',{min:-10,cash:70,rep:8,mk:()=>{const p=FH.pts('police',3);if(!p)return null;return[...p.map((q,i)=>FH.P(q,'Observe location '+(i+1)+' of 3')),L(hq('police'),'Report to '+ld('police'))]}});
D('p2','police','Evidence Courier','Take an evidence folder from the Neighbourhood Watch to our station.',{after:'p1',min:5,cash:100,rep:6,fx:[['watch',4]],mk:()=>[L(hq('watch'),'Pick up the evidence folder'),L(hq('police'),'Deliver it to Metro Police')]});
D('p3','police','Bring Them In','A known gang member is out on the streets. Find him and take him down for the officers.',{after:'p2',min:30,cash:160,rep:12,can:()=>PD.heat<=0,mk:()=>{const t=FH.huntAny(['velvet','kings','riders']);if(!t)return null;return[{npc:t,l:'Take down '+t.name+' ('+FH.sym(t.fac)+')'},L(hq('police'),'Report to '+ld('police'))]}});
D('p4','police','Witness Protection','You tipped us off, so guard the safe house tonight.',{needFlag:'tipped',min:20,cash:200,rep:15,night:1,mk:()=>[L(hq('police'),'Guard the safe house until dawn',{stay:60,r:100,night:1})]});
D('w1','watch','Block Walk','Walk the three corners and tell neighbours the Watch is out tonight.',{min:-10,cash:60,rep:8,mk:()=>{const p=FH.pts('watch',3);if(!p)return null;return[...p.map((q,i)=>FH.P(q,'Corner '+(i+1)+' of 3')),L(hq('watch'),'Check in at the Watch hall')]}});
D('w2','watch','Meals for the Elderly','Bring meal parcels from Hearth & Hand to a neighbour.',{after:'w1',min:5,cash:70,rep:6,fx:[['hearth',4]],mk:()=>{const h=FH.house('watch');if(!h)return null;return[L(hq('hearth'),'Pick up the meal parcels'),L(h,'Deliver the parcels to the neighbour')]}});
D('w3','watch','Report the Dealers','The Watch has evidence of dealing. Decide what to do with it.',{after:'w2',min:20,cash:90,rep:8,chq:'The Block Captain hands you the evidence. What do you do?',mk:()=>[L(hq('watch'),'Meet the Block Captain')],
 ch:[{t:'Take it to the police',fx:[['police',10],['watch',6],['kings',-10]],flag:'reported',msg:'The police thank you. The gangs will hear about it.'},{t:'Keep it in the neighbourhood',fx:[['watch',8],['kings',-3]],msg:'The Watch will handle it quietly.'}]});
D('c1','hearth','Food Drive','Bring three food items to our pantry. Anything edible helps.',{min:-20,cash:40,rep:10,mk:()=>[L(hq('hearth'),'Bring 3 Food to the pantry',{give:{food:3},say:'"God bless you."'})]});
D('c2','hearth','Clinic Run','The clinic is out of medkits. Bring two.',{after:'c1',min:0,cash:100,rep:12,fx:[['police',2]],mk:()=>[L(hq('hearth'),'Bring 2 Medkits to the clinic',{give:{medkit:2}})]});
D('c3','hearth','Harvest Festival','Help run a stall at the festival, in daylight.',{after:'c1',min:5,cash:80,rep:8,day:1,mk:()=>[L(hq('hearth'),'Help at the festival stall',{stay:45,r:100,day:1})]});
D('r1','riders','Night Ride','Ride three waypoints through our roads and end at the clubhouse. You will need wheels.',{min:-10,cash:110,rep:8,mk:()=>{const p=FH.pts('riders',3);if(!p)return null;return[...p.map((q,i)=>FH.P(q,'Waypoint '+(i+1)+' of 3 (ride)',{veh:1,r:40})),L(hq('riders'),'Back to the clubhouse')]}});
D('r2','riders','Parts Run','We need a repair kit and a fuel can for the next run.',{after:'r1',min:10,cash:150,rep:10,mk:()=>[L(hq('riders'),'Bring a Repair Kit and a Fuel Can',{give:{repair:1,fuelcan:1}})]});
D('r3','riders','Brotherhood Ride','Ride to the Kings clubhouse and back to pay our respects.',{after:'r2',min:25,cash:140,rep:8,fx:[['kings',4]],mk:()=>[L(hq('riders'),'Meet the pack'),L(hq('kings'),'Ride to the Ashfall Kings',{veh:1}),L(hq('riders'),'Ride back to the clubhouse',{veh:1})]});
})();
/* ---------- event offers (new missions created by faction events) ---------- */
FM.offer=function(o){const S=Fac.S;o.id='ev'+(++S.seq);o.ev=1;o.cash=o.cash||0;o.rep=o.rep||0;o.min=o.min==null?-30:o.min;o.rk=0;o.pts=1;o.exp=Ev.day+3;S.offers.push(o);return o};
FM.sideOffer=function(w,l,site){const n=FH.fn(w),sn=World.sites[site].n;FM.offer({f:w,t:'Back the '+n+' in '+sn,d:'The '+FH.fn(l)+' are pushing into '+sn+'. Help us hold it.',cash:110,rep:10,fx:[[l,-8]],
 mk:()=>{const t=FH.hunt(l);const s=World.sites[site],p=NPC.nearPass(s.x*TS,s.y*TS,10);if(t)return[{npc:t,l:'Take down '+t.name+' ('+FH.sym(l)+')'},FH.L(FH.hq(w),'Report back')];if(!p)return null;return[FH.P(p,'Hold '+sn+' for the '+n,{stay:40,r:90}),FH.L(FH.hq(w),'Report back')]}})};
FM.fairOffer=function(id,site){const sn=World.sites[site].n;FM.offer({f:id,t:'Help at the fair',d:'There is a fair in '+sn+'. We need hands to run the stalls.',cash:60,rep:8,day:1,mk:()=>{const s=World.sites[site],p=NPC.nearPass(s.x*TS,s.y*TS,10);if(!p)return null;return[FH.P(p,'Help at the stalls in '+sn,{stay:40,r:90,day:1})]}})};
FM.pledgeOffer=function(id){FM.offer({f:id,t:'Pledge to the new leader',d:'There is a new leader. Show them the colours you wear.',cash:0,rep:10,min:-100,mk:()=>[FH.L(FH.hq(id),'Meet the new leader')]})};
