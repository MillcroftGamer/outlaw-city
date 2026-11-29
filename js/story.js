'use strict';
/* ===== STORY MISSIONS: "The Ledger". Act 1 (missions 1-13) lives here. =====
   One engine: each mission is a list of steps; every step has an objective text, an optional map/world marker, and a
   completion check that is polled a few times a second, so missions cannot get stuck on a missed event. */
ITEMS.vane_page={n:'Torn Page',i:'📄',c:'#d9c9a0',type:'misc',max:1,d:'A torn page marked with a gold crest and the name Vane.'};
ITEMS.crest_ring={n:'Crest Ring',i:'💍',c:'#d4af37',type:'misc',max:1,d:'A heavy gold ring stamped with a crest.'};
ITEMS.crest_letter={n:'Crest Letter',i:'✉️',c:'#e6dcc0',type:'misc',max:1,d:'A sealed letter taken from a strongbox.'};
const plx=()=>Pl.in?Pl.ox:Pl.x,ply=()=>Pl.in?Pl.oy:Pl.y;
const bdoor=b=>[(b.x+b.dc)*TS+8,(b.y+b.h)*TS+8];
const Story={S:null,tmp:{},acc:0,
 reset(){this.S={on:0,cur:0,step:0,pend:0,done:[],m:{},f:{},npc:{},pos:{},act1:0,act2:0,begun:null};this.tmp={}},
 begin(){this.reset();this.S.on=1;this.start(0)},
 cur(){return this.S&&this.S.on?this.ML[this.S.cur]:null},
 stp(){const m=this.cur();return m?m.steps[this.S.step]:null},
 total(){return this.ML.length},
 actOf(m){return m.act||Math.ceil(m.id/13)},
 /* ---- helpers ---- */
 bld(i){return World.blds[i]},
 nearest(pred){let best=null,bd=1e9;const px=plx(),py=ply();for(const b of World.blds){if(b.ab||b.leg||b.dc==null||!pred(b))continue;const[x,y]=bdoor(b),q=Math.hypot(x-px,y-py);if(q<bd){bd=q;best=b}}return best},
 seedN(){let a=7;for(const c of String(World.seed))a=(Math.imul(a,31)+c.charCodeAt(0))|0;return a},
 tgtOf(b,l){if(!b)return[];const[x,y]=bdoor(b);return[[x,y,l||bName(b)]]},
 give(id,n){return addItem(id,n||1)},
 take(id){const i=PD.inv.findIndex(s=>s&&s.id===id);if(i<0)return false;if(--PD.inv[i].n<=0)PD.inv[i]=null;invChanged();return true},
 /* ---- story NPCs: ordinary townspeople who hold still where the mission needs them ---- */
 pickNpc(key,x,y,name,site){const used=new Set(Object.values(this.S.npc));let best=null,bd=1e9;for(const d of NPC.all){if(d.type!=='civ'||used.has(d.id)||d.fixed)continue;const q=(site!=null&&d.site!==site?9e5:0)+(d.id*7919%97);if(q<bd){bd=q;best=d}}
  if(!best)return null;this.S.npc[key]=best.id;this.S.pos[key]={x,y};best.name=name;best.story=key;best.fixed=1;best.qmark=1;return best},
 npcOf(key){const i=this.S.npc[key];return i==null?null:NPC.all[i]},
 keep(){for(const k in this.S.npc){const d=NPC.all[this.S.npc[k]],p=this.S.pos[k];if(!d||!p)continue;d.story=k;d.fixed=1;
   if(!d.on&&Math.hypot(p.x-plx(),p.y-ply())<460&&!Pl.in)NPC.on(d,p.x,p.y);
   if(d.on&&(d.mode==='norm'||d.mode==='talk')&&Math.hypot(d.x-p.x,d.y-p.y)>40&&d.mode==='norm'){d.x=p.x;d.y=p.y}}},
 release(key){const d=this.npcOf(key);if(d){d.fixed=0;d.qmark=0;d.em=null}},
 spot(r0,r1){const n=this.seedN(),cx=plx(),cy=ply();for(let k=0;k<80;k++){const a=hash(k,3,n)*6.283,r=r0+hash(k,5,n)*(r1-r0),x=cx+Math.cos(a)*r,y=cy+Math.sin(a)*r,tx=x/TS|0,ty=y/TS|0;if(tx<2||ty<2||tx>=W-2||ty>=H-2)continue;try{if(NPC.ps(tx,ty)===1){const t=World.tiles[ty*W+tx];if(t===T.WALK||t===T.DIRT||t===T.CONC||t===T.GRASS)return{x:tx*TS+8,y:ty*TS+8}}}catch(e){}}return{x:cx+90,y:cy}},
 /* ---- flow ---- */
 start(i){const S=this.S;S.cur=i;S.step=0;S.m={};S.pend=0;S.begun=i;const m=this.ML[i];if(!m)return;try{m.start&&m.start(S.m)}catch(e){console.warn('mission start',e)}
  toast('NEW MISSION: '+m.n);const st=m.steps[0];if(st&&st.on)try{st.on(S.m)}catch(e){}this.hud(true)},
 adv(){const S=this.S,m=this.cur();S.step++;if(S.step>=m.steps.length){this.finish(m);return}const st=m.steps[S.step];if(st.on)try{st.on(S.m)}catch(e){console.warn(e)}toast('OBJECTIVE: '+this.txt(st));this.hud(true)},
 txt(st){return typeof st.t==='function'?st.t(this.S.m):st.t},
 finish(m){const S=this.S,r=m.reward||{},t=[];S.done.push(m.id);
  if(r.$){Eco.q(r.$,'Mission: '+m.n);t.push('$'+r.$)}if(r.rep){PD.rep=Math.min(100,PD.rep+r.rep);t.push('+'+r.rep+' reputation')}
  for(const[id,n]of(r.items||[])){if(this.give(id,n))t.push(ITEMS[id].n+(n>1?' ×'+n:''))}
  try{m.fin&&m.fin(S.m)}catch(e){}
  S.cur++;S.step=0;S.m={};const last=S.cur>=this.ML.length;if(m.id===13)S.act1=1;if(m.id===26)S.act2=1;S.pend=last?0:1;
  const act=m.id===13?'\n\n★ ACT 1 COMPLETE: "Nobody" ★\nYou are no longer a nobody. Act 2, "Making Rent", starts next.':m.id===26?'\n\n★ ACT 2 COMPLETE: "Making Rent" ★\nYou hold the first clue to where Vane hid the Ledger. Act 3 is coming soon.':'';
  this.hud(true);
  panel('MISSION COMPLETE: '+m.n,m.end+(t.length?'\n\nReward: '+t.join(', '):'')+act)},
 back(i){const S=this.S,m=this.cur();if(!m)return;S.step=i;const st=m.steps[i];if(st&&st.on)try{st.on(S.m)}catch(e){}this.hud(true)},
 update(dt){const S=this.S;if(!S||!S.on)return;this.acc+=dt;if(this.acc<.25)return;const d=this.acc;this.acc=0;
  if(S.pend){this.start(S.cur);return}
  if(S.begun==null&&S.cur>=13&&this.ML[S.cur]&&S.step===0){this.start(S.cur);return}
  const m=this.cur();if(!m){this.hud();return}
  S.m.t=(S.m.t||0)+d;if(Pl.veh)S.m.drv=(S.m.drv||0)+d;
  this.keep();const st=m.steps[S.step];let guard=0;
  if(st){let ok=false;try{ok=st.ok(S.m)}catch(e){console.warn('step',e)}if(ok)this.adv()}
  this.hud()},
 ev(type,d){const m=this.cur();if(m&&m.ev)try{m.ev(type,d,this.S.m)}catch(e){console.warn(e)}},
 targets(){const st=this.stp();if(!st||!st.tgt||Pl.in)return[];try{return st.tgt(this.S.m)||[]}catch(e){return[]}},
 /* ---- HUD tracker ---- */
 hud(force){let h='';const S=this.S,m=this.cur();
  if(S&&S.on&&m){const st=this.stp();let pg='';try{pg=st&&st.pg?st.pg(S.m):''}catch(e){}let ds='';const tg=this.targets()[0];if(tg){const q=Math.hypot(tg[0]-plx(),tg[1]-ply())/TS|0;ds='<span class="qd">'+q+' tiles away</span>'}
   h='<div class="qh">STORY · ACT '+this.actOf(m)+' · '+((m.id-1)%13+1)+'/13</div><b>'+m.n+'</b><div>'+(st?esc(this.txt(st)):'')+(pg?' <i>('+pg+')</i>':'')+'</div>'+ds}
  if(h!==this._h||force){this._h=h;try{const e=document.getElementById('qtrk');if(e){e.innerHTML=h;e.style.display=h?'block':'none'}}catch(e){}}},
 html(){const S=this.S;if(!S||!S.on)return'';const m=this.cur(),st=this.stp();let h='<h3>Story: The Ledger</h3><div class="cg">';
  const AN=['Nobody','Making Rent'],ca=m?this.actOf(m):(S.act2?2:1);for(let a=1;a<=2;a++){if(a!==ca)continue;const L=this.ML.filter(q=>this.actOf(q)===a),dn=L.filter(q=>S.done.includes(q.id)).length;
   h+='<div class="card mc"><b>Act '+a+': '+AN[a-1]+'</b><div class="bar"><i style="width:'+(dn/L.length*100)+'%;background:#f4b942"></i></div><div class="row"><span>Missions</span><b>'+dn+' / '+L.length+'</b></div></div>'}
  if(m){h+='<div class="card mc"><b>★ '+esc(m.n)+'</b><span class="sm" style="text-align:left;max-width:none">'+esc(m.d)+'</span><div class="row"><span>Objective</span><b>'+esc(st?this.txt(st):'')+'</b></div></div>'}
  else if(S.act2)h+='<div class="card mc"><b>Act 2 complete</b><span class="sm" style="text-align:left;max-width:none">Act 3 is coming soon.</span></div>';
  h+='</div>';const dl=S.done.filter(id=>{const x=this.ML.find(q=>q.id===id);return x&&this.actOf(x)===ca});if(dl.length)h+='<div>'+dl.map(id=>{const x=this.ML.find(q=>q.id===id);return'<span class="pill">✔ '+esc(x?x.n:id)+'</span>'}).join('')+'</div>';return h},
 afterLoad(){this.acc=0;this._h=null;if(this.S&&this.S.on){this.keep();this.hud(true)}},
 /* ---- dialogue hooks ---- */
 talk(d){const S=this.S;if(!S||!S.on||!d.story)return null;const m=this.cur(),b=['Leave',()=>null];
  if(d.story==='drifter'){if(m&&m.id===4&&!S.m.talked)return N('(He is slumped against the wall, breathing hard. His coat is torn and his hands are shaking.)\n"You... you are new here. I can tell. Listen close."',
    ['Lean in',()=>N('"Cornelius Vane hid something in this city. A book. A Ledger of every debt and secret. They killed my friends for it, and now they are coming for me."\n\nHe presses a torn page and a heavy ring into your hand.\n"Find the people who knew his name. Do not trust anyone with a crest on their door."',
      ['Take the page and the ring',()=>{this.give('vane_page');this.give('crest_ring');S.m.talked=1;return N('He closes his eyes, then staggers to his feet. "Go. Please." He limps off into the crowd.',['...',()=>{this.release('drifter');return null}])}])],['Walk away',()=>null]);
    return N('(He waves you away weakly.) "Go on. Nothing more to tell you."',b)}
  if(d.story==='nell'){const M=S.m,ok=['OK',()=>null];
   if(!(m&&m.id===12))return N('"The pier is quiet today. Come back if you need anything."',b);
   if(!M.met){const intro=()=>{const t1='"He ran pages for Vane. Three drops across the city. Somebody sold his route to the factions and they came for him."\nShe wipes her hands. "I will tell you where the pages went. But I need something first. Fish. Three of them. The market stall owes me and I am out of stock. You fish, do you?"';
     return N(t1,['I can try',()=>{M.met=1;let rod=PD.inv.some(s=>s&&s.id==='rod');if(!rod)rod=this.give('rod');return N(rod?'"Take my old rod. Use the fishing spots at the end of the pier (press E). Bring me three fish."':'"Bring me three fish."',ok)}],['Not now',()=>null])};
    return N('A woman mending a net looks up at you. Her eyes go straight to the crest ring... then away.\n"You knew Hale? The man in the alley? I am Nell. He was my brother-in-law."',['Tell her what happened',intro],b)}
   if(!M.paid){const have=this.fishCount();if(have<3)return N('"Three fish, remember. You have '+have+' so far. The fishing spots are at the end of the pier."',b);
    return N('"Three fish! Look at them. You have done better than the market."',['Hand over three fish',()=>{this.takeFish(3);M.paid=1;return N('Nell nods slowly.\n"Hale\'s last drop was a hidden strongbox in a locked storeroom, and the letter inside leads to people with real power. There will be those who want you dead for holding it. Choose your friends carefully."',ok)}])}
   return N('"Go on. We will talk again soon."',b)}
  return null},
 fishCount(){if(this.S.m.fb)return PD.inv.reduce((a,s)=>a+(s&&ITEMS[s.id]&&ITEMS[s.id].type==='food'?s.n:0),0);return Docks.bucket().length},
 takeFish(n){if(this.S.m.fb){let k=n;for(let i=0;i<PD.inv.length&&k>0;i++){const s=PD.inv[i];if(s&&ITEMS[s.id].type==='food'){const t=Math.min(k,s.n);s.n-=t;k-=t;if(s.n<=0)PD.inv[i]=null}}invChanged()}else Docks.bucket().splice(0,n)},
 ask(d,n){const S=this.S;if(!S||!S.on||d.story)return;const m=this.cur();if(!m)return;const at=n.c.length-1;
  if(m.id===5&&S.step===0){const M=S.m;M.ppl=M.ppl||{};const L=['"Vane? Cornelius Vane? He used to run this whole city. Nobody says his name now."','"Keep your voice down. Some people do not like that name. Try asking at the shops. Shopkeepers hear everything."','"I heard he left a book behind. Everyone has been hunting for it ever since."','"Vane? Before my time. My grandfather talked about him like he was a ghost."','"I would not ask about him if I were you. The wrong people are listening."','"There was a courier named Hale who worked for him. Last I heard, he was running scared."'];
   const was=M.ppl[d.id]!=null;n.c.splice(at,0,[was?'Ask about Vane (already asked)':'Ask about Vane',()=>{const again=M.ppl[d.id]!=null;if(!again)M.ppl[d.id]=d.site;const k=Object.keys(M.ppl).length;return N(again?'"I already told you what I know."':L[d.id%L.length]+(k>=5?'\n\n(You have heard enough names. Time to find out what that ring is worth.)':''),['Back',()=>topNode(d)])}])}
  if(m.id===6&&S.step===0&&d.type==='shop'&&hasItem('crest_ring')){n.c.splice(at,0,['Show the crest ring',()=>N('The shopkeeper turns the ring over under the lamp. Their face changes.\n"Where did you get this? That is Vane\'s crest. This ring is worth far more than I can pay, and holding it is dangerous."',
     ['Sell it for $150',()=>{this.take('crest_ring');Eco.q(150,'Sale: Crest Ring');S.m.shown=1;S.f.ringSold=1;return N('"Smart. Keep it away from me." They lower their voice.\n"Vane\'s people marked three buildings across this city with that crest, above the doors. Look for them."',['OK',()=>null])}],
     ['Keep it',()=>{S.m.shown=1;return N('"Then guard it with your life." They lower their voice.\n"Vane\'s people marked three buildings across this city with that crest, above the doors. Look for them."',['OK',()=>null])}])])}}};
/* wrap dialogue so story people and story questions appear */
{const ot=topNode;topNode=function(d){let q=null;try{q=Story.talk(d)}catch(e){console.warn(e)}if(q)return q;const n=ot(d);try{Story.ask(d,n)}catch(e){console.warn(e)}return n}}
/* story NPCs hold still, with a ❗ while they are needed */
{const oa=NPC.ai;NPC.ai=function(d,dt,lite){if(d.fixed){d.vx=d.vy=0;if(d.qmark&&d.mode==='norm'){d.em='❗';d.emt=2}return}return oa.apply(this,arguments)}}
/* mission markers use the existing job-target arrows, minimap dots and big-map pins */
{const ot=Jobs.targets;Jobs.targets=function(){const a=ot.call(this);try{for(const t of Story.targets())a.push(t)}catch(e){}return a}}
/* events the missions listen for */
{const ob=Eco.buy;Eco.buy=function(b,id){const r=ob.apply(this,arguments);if(r===true)try{Story.ev('buy',{b,id})}catch(e){}return r}}
{const oe=Jobs.end;Jobs.end=function(why){const sh=this.shift,ok=!!(sh&&sh.done>=Math.min(sh.quota,3));const r=oe.apply(this,arguments);if(ok)try{Story.ev('shift')}catch(e){}return r}}
{const os=Surv.sleep;Surv.sleep=function(h,home,nap){if(!nap&&h>=3)try{Story.ev('sleep')}catch(e){}return os.apply(this,arguments)};const orr=Surv.rest;Surv.rest=function(h,en){if(h>=4)try{Story.ev('sleep')}catch(e){}return orr.apply(this,arguments)}}
/* the strongbox in the storeroom (mission 9) */
IO.qbox=(g,o,t)=>{BX(g,o,'#4c4c58','#2a2a32');Q(g,'#d4af37',o.x+o.w/2-3,o.y+3,6,3);if(!Story.S||!Story.S.m||!Story.S.m.box)Q(g,'rgba(255,220,120,'+(.25+.2*Math.sin(t*4))+')',o.x-1,o.y-1,o.w+2,o.h+2)};
IA.qbox=o=>(Story.S&&Story.S.on&&Story.S.m&&!Story.S.m.box)?{n:'Strongbox',a:[E_('Force it open',()=>Story.openBox())]}:null;
Story.openBox=function(){const M=this.S.m;if(M.box)return;M.box=1;this.give(M.bitem||'crest_letter');toast(M.bmsg||'You find a sealed letter inside.')};
{const og=Int.gen;Int.gen=function(b){const r=og.apply(this,arguments);try{const S=Story.S;if(S&&S.on&&S.m&&S.m.bi!=null&&World.blds[S.m.bi]===b&&!S.m.box&&!this.o.some(o=>o.k==='qbox')){const f=this.free(16,12);if(f){const o={k:'qbox',x:f[0],y:f[1],w:16,h:12,s:0};this.o.push(o);this.sol.push({x:f[0],y:f[1],w:16,h:12,o})}}}catch(e){}return r}}

/* ===================== ACT 1: NOBODY ===================== */
Story.crestPick=function(M){const n=this.seedN(),px=plx(),py=ply(),kinds=['Warehouse','Factory','Church','Office','Barn'],c=[];
 for(const b of World.blds){if(b.ab||b.leg||b.dc==null||b.biz||b.hq||b.own||!kinds.includes(b.n))continue;const[x,y]=bdoor(b);c.push({b,q:Math.hypot(x-px,y-py)/TS+hash(b.x,b.y,n)*25})}
 c.sort((a,b)=>a.q-b.q);const out=[],sites=new Set();for(const o of c){if(out.length>=3)break;if(sites.has(o.b.site))continue;sites.add(o.b.site);out.push(World.blds.indexOf(o.b))}
 for(const o of c){if(out.length>=3)break;const i=World.blds.indexOf(o.b);if(!out.includes(i))out.push(i)}return out};
Story.vaultPick=function(M){const px=plx(),py=ply();let best=null,bd=1e9;for(const b of World.blds){if(b.ab||b.leg||b.dc==null||b.biz||b.hq||b.own||!['Warehouse','Factory','Barn','Office'].includes(b.n))continue;const i=World.blds.indexOf(b);if((M.crest||[]).includes(i))continue;const[x,y]=bdoor(b),q=Math.hypot(x-px,y-py);if(q<bd&&q>200){bd=q;best=b}}return best};
Story.facList=function(){const pref=['velvet','ironclad','halcyon'],ok=id=>Fac.F&&Fac.F[id]&&Fac.F[id].hq,L=pref.filter(ok);for(const id of Object.keys(Fac.F||{})){if(L.length>=3)break;if(!L.includes(id)&&ok(id))L.push(id)}return L};
Story.offers=function(){const L=this.facList(),T={velvet:'A handwritten invitation to dinner. "We hear you carry something interesting. Come and eat with us." (Velvet Syndicate)',ironclad:'A crisp business card. "We keep people safe. We also keep records." (Ironclad Security)',halcyon:'A signed contract with a bonus. "A person with your talents should be on our payroll." (Halcyon Trading Co.)'};
 if(!L.length){this.S.f.first='none';return}
 panel('Three Offers','Word has spread that you are carrying Vane\'s crest. Three notes arrive at once.\n\n'+L.map(id=>'• '+(T[id]||(Fac.F[id].d.n+': a note slipped under your door.'))).join('\n\n')+'\n\nWho do you meet first?',L.map(id=>[Fac.F[id].d.n,()=>{this.S.f.first=id;return null}]))};
const _np=()=>{const p=Story.S.pos.nell;return p?[[p.x,p.y,'Nell']]:[]},_dp=()=>{const p=Story.S.pos.drifter;return p?[[p.x,p.y,'Wounded stranger']]:[]};
Story.A1=[
{id:1,n:'Off the Bus',d:'You arrive in Outlaw City with $30 and a bat. Get something to eat first.',
 steps:[{t:'Buy something to eat from a grocery or restaurant',tgt:()=>Story.tgtOf(Story.nearest(b=>b.biz==='grocery'||b.biz==='restaurant'),'Food'),ok:M=>!!M.ate}],
 ev(t,d,M){if(t==='buy'&&ITEMS[d.id]&&ITEMS[d.id].type==='food')M.ate=1},
 reward:{$:25},end:'A full stomach. The city feels a little less hostile. Now you need money.'},
{id:2,n:'First Pay',d:'Nobody gives money away here. Get a job and finish a full shift.',
 steps:[{t:'Get a job (ask a shop or business about work, or use a job board)',ok:M=>!!(Jobs.shift||Jobs.main||Jobs.side)},
  {t:'Finish a shift: complete at least three tasks, then end it',ok:M=>!!M.shift}],
 ev(t,d,M){if(t==='shift')M.shift=1},
 reward:{$:40,rep:1},end:'Your first honest pay in Outlaw City. It is not much, but it is yours.'},
{id:3,n:'A Roof Tonight',d:'You cannot keep going without sleep. Find somewhere to rest.',
 steps:[{t:'Sleep for the night: a bed in a home or clinic, or a tent (4h rest)',ok:M=>!!M.slept}],
 ev(t,d,M){if(t==='sleep')M.slept=1},
 reward:{$:20},end:'You wake up stiff but alive. Somewhere out there, a man is bleeding in an alley.'},
{id:4,n:"The Stranger's Note",d:'A wounded stranger is calling for help in an alley nearby.',
 start(M){const p=Story.spot(260,520);Story.S.pos.drifter=p;Story.pickNpc('drifter',p.x,p.y,'Hale')},
 steps:[{t:'Find the wounded stranger (look for the ❗)',tgt:_dp,ok:M=>{const p=Story.S.pos.drifter;return !!p&&Math.hypot(p.x-plx(),p.y-ply())<90}},
  {t:'Talk to him (press E)',tgt:_dp,ok:M=>!!M.talked}],
 reward:{rep:2},end:'He gave you a torn page and a ring, and a name: Cornelius Vane. Someone wanted him dead for it.'},
{id:5,n:'Ask Around',d:'Find out who Vane was. Ask people in different parts of the city.',
 steps:[{t:'Ask five different people about Vane, in at least three districts (talk, then "Ask about Vane")',pg:M=>{const v=Object.values(M.ppl||{});return v.length+'/5 people, '+new Set(v).size+'/3 districts'},ok:M=>{const v=Object.values(M.ppl||{});return v.length>=5&&new Set(v).size>=3}}],
 reward:{$:50},end:'Everyone knows the name. Nobody wants to say it twice. One thing is clear: the ring is the key.'},
{id:6,n:'Pawn It',d:'Find out what the crest ring is really worth. A shopkeeper might know.',
 steps:[{t:'Show the crest ring to a shopkeeper (talk to one inside a shop)',tgt:()=>Story.tgtOf(Story.nearest(b=>b.biz&&b.biz!=='dealer'&&b.biz!=='bank'&&b.kp),'Shop'),ok:M=>!!M.shown}],
 reward:{$:30},end:'Vane\'s people marked three buildings with that crest. Now you know what to look for.'},
{id:7,n:'Cheap Wheels',d:'The crest buildings are spread across the city. You need a vehicle.',
 steps:[{t:'Get wheels: buy a vehicle at a dealership, or drive any car for 20 seconds',tgt:()=>Story.tgtOf(Story.nearest(b=>b.biz==='dealer'),'Dealership'),pg:M=>Math.min(20,M.drv|0)+'/20 s',ok:M=>!!(PD.cars&&PD.cars.length>0)||(M.drv||0)>=20}],
 reward:{$:50},end:'Four wheels make the trail a lot shorter.'},
{id:8,n:'The Crest Trail',d:'Three buildings were marked with Vane\'s crest. Find them.',
 start(M){M.crest=Story.crestPick(M);M.found={};Story.tmp.crest=M.crest.slice()},
 steps:[{t:'Find the three crest buildings (stand near each door)',pg:M=>Object.keys(M.found||{}).length+'/'+Math.min(3,(M.crest||[]).length),
  tgt:()=>{const M=Story.S.m,a=[];(M.crest||[]).forEach(i=>{if(!(M.found||{})[i]){const b=World.blds[i];if(b){const[x,y]=bdoor(b);a.push([x,y,'Crest building'])}}});return a},
  ok:M=>{const px=plx(),py=ply();for(const i of(M.crest||[])){if(M.found[i])continue;const b=World.blds[i];if(!b)continue;const[x,y]=bdoor(b);if(Math.hypot(x-px,y-py)<52){M.found[i]=1;toast('Crest found: '+bName(b))}}return Object.keys(M.found).length>=Math.min(3,(M.crest||[]).length)}}],
 reward:{$:80,items:[['crowbar',1]]},end:'Three crests, three dead ends, and one clear message: someone hid something behind a locked door. A crowbar was left for you.'},
{id:9,n:'Locked Door',d:'One crest building has a locked storeroom. Get in, take what is inside, and leave unseen.',
 start(M){M.crest=Story.tmp.crest||[];const b=Story.vaultPick(M);if(b){b.lock=1;M.bi=World.blds.indexOf(b)}},
 steps:[{t:'Break into the locked storeroom (crowbar or key)',tgt:()=>Story.tgtOf(Story.bld(Story.S.m.bi),'Storeroom'),ok:M=>M.bi!=null?Pl.in===World.blds[M.bi]:true},
  {t:'Force open the strongbox inside (press E)',ok:M=>!!M.box||M.bi==null},
  {t:'Get out without being caught',ok:M=>{if(PD.heat>0)M.seen=1;return !Pl.in}}],
 fin(M){if(!M.seen){Eco.q(40,'Mission bonus: unseen');toast('Bonus $40 for staying unseen')}},
 reward:{$:100},end:'A sealed letter with the crest on it. Whoever Vane was, he was careful. And somebody is already looking for you.'},
{id:10,n:'First Heat',d:'A neighbour spotted you leaving the storeroom. The police are looking for you.',
 start(M){PD.heat=Math.max(PD.heat,2);NPC.lastCrime=NPC.clock;try{NPC.report(plx(),ply())}catch(e){}PD.heat=Math.max(PD.heat,2)},
 steps:[{t:'Lose the police: hide until your wanted level drops, or pay the fine if they catch you',ok:M=>(M.t||0)>4&&PD.heat<=0}],
 reward:{$:40,rep:1},end:'You walk away with a clean record, this time. The letter says: keep your money safe.'},
{id:11,n:'Mind Your Money',d:'Vane\'s people only deal with those who have standing. Prove you can hold on to money.',
 steps:[{t:'Save $500 in a bank account (deposit at a bank or ATM)',tgt:()=>Story.tgtOf(Story.nearest(b=>b.biz==='bank'),'Bank'),pg:M=>'$'+(PD.bank|0)+' / $500',ok:M=>PD.bank>=500}],
 reward:{$:100},end:'A healthy balance opens doors. The next lead is at the docks: someone who knew the drifter.'},
{id:12,n:"The Stranger's Friend",d:'Hale had family at the docks. Help her, and she will tell you what she knows.',
 start(M){const dk=Docks.list.length?Docks.near(plx(),ply()):null;let p;if(dk&&dk.tb&&dk.tb.x!=null)p={x:dk.tb.x+24,y:dk.tb.y};else{p=Story.spot(220,460);M.fb=1}Story.S.pos.nell=p;Story.pickNpc('nell',p.x,p.y,'Nell Brennan')},
 steps:[{t:()=>Story.S.m.fb?'Find Nell (look for the ❗)':'Find Nell at the fishing docks (look for the ❗)',tgt:_np,ok:M=>!!M.met},
  {t:()=>Story.S.m.fb?'Bring Nell three food items':'Catch three fish at the end of the pier and bring them to Nell',pg:M=>Math.min(3,Story.fishCount())+'/3',tgt:_np,ok:M=>Story.fishCount()>=3},
  {t:'Give Nell the fish (talk to her)',tgt:_np,ok:M=>!!M.paid}],
 fin(M){Story.release('nell')},
 reward:{$:120,rep:3},end:'Nell gave you Hale\'s last secret. You have two pieces now, and a lot of people want the third.'},
{id:13,n:'Fork in the Road',d:'Three factions have noticed you. Choose who to meet first.',
 steps:[{t:'Read the three offers and choose who to meet first',on:M=>{Story.offers()},ok:M=>{const S=Story.S;if(S.f.first)return true;if((M.t||0)>6){M.t=0;Story.offers()}return false}},
  {t:()=>{const f=Fac.F&&Fac.F[Story.S.f.first];return f?'Go to the '+f.d.n+' headquarters':'Walk away'},tgt:()=>{const f=Fac.F&&Fac.F[Story.S.f.first];return f&&f.hq?Story.tgtOf(f.hq,f.d.n+' HQ'):[]},
   ok:M=>{const f=Fac.F&&Fac.F[Story.S.f.first];if(!f||!f.hq)return true;if(Pl.in===f.hq)return true;const[x,y]=bdoor(f.hq);return Math.hypot(x-plx(),y-ply())<40}}],
 fin(M){try{const id=Story.S.f.first;if(id&&Fac.F[id])Fac.add(id,6,'Mission: Fork in the Road',true)}catch(e){}},
 reward:{$:150,rep:2},end:'They were waiting for you. The war for the Ledger has begun, and you are in it.'}];
Story.ML=Story.A1;
/* run the missions while the game is being played */
{const ou=Legal.update;Legal.update=function(dt){try{Story.update(dt)}catch(e){console.warn('story',e)}return ou.apply(this,arguments)}}
