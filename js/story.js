'use strict';
/* ===== STORY MISSIONS: "The Ledger". Act 1 (missions 1-13) lives here. =====
   One engine: each mission is a list of steps; every step has an objective text, an optional map/world marker, and a
   completion check that is polled a few times a second, so missions cannot get stuck on a missed event. */
const plx=()=>Pl.in?Pl.ox:Pl.x,ply=()=>Pl.in?Pl.oy:Pl.y;
const bdoor=b=>[(b.x+b.dc)*TS+8,(b.y+b.h)*TS+8];
const Story={S:null,tmp:{},acc:0,
 reset(){this.S={on:0,cur:0,step:0,pend:0,done:[],m:{},f:{},npc:{},pos:{},act1:0,act2:0,act3:0,act4:0,act5:0,begun:null};this.tmp={}},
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
 keep(){for(const k in this.S.npc){const d=NPC.all[this.S.npc[k]],p=this.S.pos[k];if(!d||!p)continue;d.story=k;d.fixed=1;if((this.S.m&&this.S.m.hideKey===k)||(typeof SQ!=='undefined'&&SQ.S&&SQ.S.m&&SQ.S.m.hideKey===k)){/* waiting indoors: not on the street, only found by going inside */if(d.on){try{NPC.off(d)}catch(e){}}continue}if(k==='ellis'&&this.S.m&&this.S.m.ride){/* Ellis is riding in a vehicle: he is out of sight until he gets out */if(d.on){try{NPC.off(d)}catch(e){}}continue}if(this.prot(d)){if(d.hp<=0||(d.mode==='down'&&d.hp<=1)){d.hp=d.max||60;if(d.mode==='down'){d.mode='norm';d.goal=null;d.path=null}}else if(d.max&&d.hp<d.max)d.hp=Math.min(d.max,d.hp+.5)}/* main characters cannot die: a killed one gets back up */
   if(!d.on&&Math.hypot(p.x-plx(),p.y-ply())<460&&!Pl.in){if(!NPC.on(d,p.x,p.y)){/* no free ground right at the saved spot (shop front, trees, a parked car): stand at the nearest spot that works and remember it */for(let j=1;j<=14;j++){const q=this.spotNear(p.x,p.y,j);if(NPC.on(d,q.x,q.y)){this.S.pos[k]={x:q.x,y:q.y};break}}}}
   if(d.on&&d.mode!=='down'&&d.mode!=='talk'&&Math.hypot(d.x-p.x,d.y-p.y)>40){d.x=p.x;d.y=p.y;d.mode='norm';d.goal=null;d.path=null}}},
 release(key){const d=this.npcOf(key);if(d){d.fixed=0;d.qmark=0;d.em=null}},
 spot(r0,r1){const n=this.seedN(),cx=plx(),cy=ply();for(let k=0;k<80;k++){const a=hash(k,3,n)*6.283,r=r0+hash(k,5,n)*(r1-r0),x=cx+Math.cos(a)*r,y=cy+Math.sin(a)*r,tx=x/TS|0,ty=y/TS|0;if(tx<2||ty<2||tx>=W-2||ty>=H-2)continue;try{if(NPC.ps(tx,ty)===1){const t=World.tiles[ty*W+tx];if(t===T.WALK||t===T.DIRT||t===T.CONC||t===T.GRASS)return{x:tx*TS+8,y:ty*TS+8}}}catch(e){}}return{x:cx+90,y:cy}},
 /* ---- flow ---- */
 start(i){const S=this.S;S.cur=i;S.step=0;S.m={};S.pend=0;S.begun=i;const m=this.ML[i];if(!m)return;try{m.start&&m.start(S.m)}catch(e){console.warn('mission start',e)}
  toast('NEW MISSION: '+m.n);const st=m.steps[0];if(st&&st.on)try{st.on(S.m)}catch(e){}this.hud(true)},
 adv(){const S=this.S,m=this.cur();S.step++;if(S.step>=m.steps.length){this.finish(m);return}const st=m.steps[S.step];if(st.on)try{st.on(S.m)}catch(e){console.warn(e)}toast('OBJECTIVE: '+this.txt(st));this.hud(true)},
 how(st){const h=st&&st.h;return typeof h==='function'?h(this.S.m):(h||'')},
 txt(st){return typeof st.t==='function'?st.t(this.S.m):st.t},
 finish(m){const S=this.S,r=m.reward||{},t=[];S.done.push(m.id);
  if(r.$){Eco.q(r.$,'Mission: '+m.n);t.push('$'+r.$)}if(r.rep){PD.rep=Math.min(100,PD.rep+r.rep);t.push('+'+r.rep+' reputation')}
  for(const[id,n]of(r.items||[])){if(this.give(id,n))t.push(ITEMS[id].n+(n>1?' ×'+n:''))}
  try{m.fin&&m.fin(S.m)}catch(e){}
  S.cur++;S.step=0;S.m={};const last=S.cur>=this.ML.length;if(m.id===13)S.act1=1;if(m.id===26)S.act2=1;if(m.id===39)S.act3=1;if(m.id===52)S.act4=1;if(m.id===65)S.act5=1;S.pend=last?0:1;
  const act=m.id===13?'\n\n★ CHAPTER 1 COMPLETE: "A Fresh Start" ★\nChapter 2, "Getting Involved", begins next.':m.id===26?'\n\n★ CHAPTER 2 COMPLETE: "Getting Involved" ★\nChapter 3, "The City\'s Dark Side", begins next.':m.id===39?'\n\n★ CHAPTER 3 COMPLETE: "The City\'s Dark Side" ★\nChapter 4, "Fighting Back", begins next.':m.id===52?'\n\n★ CHAPTER 4 COMPLETE: "Fighting Back" ★\nChapter 5, "The Final Stand", begins next.':m.id===65?'\n\n★ OUTLAW CITY: THE STORY IS COMPLETE ★\nFree roam is unlocked.':'';
  this.hud(true);
  panel('MISSION COMPLETE: '+m.n,m.end+(t.length?'\n\nReward: '+t.join(', '):'')+act)},
 back(i){const S=this.S,m=this.cur();if(!m)return;S.step=i;const st=m.steps[i];if(st&&st.on)try{st.on(S.m)}catch(e){}this.hud(true)},
 update(dt){const S=this.S;if(!S||!S.on)return;this.acc+=dt;if(this.acc<.25)return;const d=this.acc;this.acc=0;
  if(S.pend){this.start(S.cur);return}
  if(S.begun!==S.cur&&S.cur>=13&&this.ML[S.cur]&&S.step===0){this.start(S.cur);return}
  const m=this.cur();if(!m){this.keep();this.hud();return}
  S.m.t=(S.m.t||0)+d;if(Pl.veh)S.m.drv=(S.m.drv||0)+d;
  this.keep();const st=m.steps[S.step];let guard=0;
  if(st){let ok=false;try{ok=st.ok(S.m)}catch(e){console.warn('step',e)}if(ok)this.adv()}
  this.hud()},
 ev(type,d){const m=this.cur();if(m&&m.ev)try{m.ev(type,d,this.S.m)}catch(e){console.warn(e)}},
 targets(){const st=this.stp();if(!st||!st.tgt||Pl.in)return[];try{return st.tgt(this.S.m)||[]}catch(e){return[]}},
 /* ---- HUD tracker ---- */
 hud(force){let h='';const S=this.S,m=this.cur();
  if(S&&S.on&&m){const st=this.stp();let pg='';try{pg=st&&st.pg?st.pg(S.m):''}catch(e){}let ds='';const tg=this.targets()[0];if(tg){const q=Math.hypot(tg[0]-plx(),tg[1]-ply())/TS|0;ds='<span class="qd">'+q+' tiles away</span>'}
   h='<div class="qh">STORY · CHAPTER '+this.actOf(m)+' · '+((m.id-1)%13+1)+'/13</div><b>'+m.n+'</b><div>'+(st?esc(this.txt(st)):'')+(pg?' <i>('+pg+')</i>':'')+'</div>'+ds+(this.how(st)?'<details class="qhow"'+(this.openHow?' open':'')+'><summary>How to finish this</summary><div>'+esc(this.how(st))+'</div></details>':'')}
  if(h!==this._h||force){this._h=h;try{const e=document.getElementById('qtrk');if(e){e.innerHTML=h;e.style.display=h?'block':'none';const dd=e.querySelector('details.qhow');if(dd)dd.ontoggle=()=>{Story.openHow=dd.open}}}catch(e){}}},
 html(){const S=this.S;if(!S||!S.on||!this.ML.length)return'';const m=this.cur(),st=this.stp();let h='<h3>Story: The Ledger</h3><div class="cg">';
  const AN=['A Fresh Start','Getting Involved',"The City's Dark Side",'Fighting Back','The Final Stand'],ca=m?this.actOf(m):(S.act5?5:S.act4?4:S.act3?3:S.act2?2:1);for(let a=1;a<=5;a++){if(a!==ca)continue;const L=this.ML.filter(q=>this.actOf(q)===a),dn=L.filter(q=>S.done.includes(q.id)).length;
   h+='<div class="card mc"><b>Chapter '+a+': '+AN[a-1]+'</b><div class="bar"><i style="width:'+(dn/L.length*100)+'%;background:#f4b942"></i></div><div class="row"><span>Missions</span><b>'+dn+' / '+L.length+'</b></div></div>'}
  if(m){h+='<div class="card mc"><b>★ '+esc(m.n)+'</b><span class="sm" style="text-align:left;max-width:none">'+esc(m.d)+'</span><div class="row"><span>Objective</span><b>'+esc(st?this.txt(st):'')+'</b></div>'+(this.how(st)?'<span class="sm" style="text-align:left;max-width:none"><b>How to finish:</b> '+esc(this.how(st))+'</span>':'')+'</div>'}
  else if(S.act5)h+='<div class="card mc"><b>★ THE STORY IS COMPLETE ★</b><span class="sm" style="text-align:left;max-width:none">Free roam is unlocked: the whole city is open to you.</span></div>'+(this.endCard?this.endCard():'');else if(S.act4)h+='<div class="card mc"><b>Chapter 4 complete</b><span class="sm" style="text-align:left;max-width:none">Chapter 5 is loading...</span></div>';else if(S.act3)h+='<div class="card mc"><b>Chapter 3 complete</b><span class="sm" style="text-align:left;max-width:none">Chapter 4 is loading...</span></div>';else if(S.act2)h+='<div class="card mc"><b>Chapter 2 complete</b><span class="sm" style="text-align:left;max-width:none">Chapter 3 is loading...</span></div>';else if(S.act1)h+='<div class="card mc"><b>Chapter 1 complete</b><span class="sm" style="text-align:left;max-width:none">Chapter 2 is loading...</span></div>';
  h+='</div>';const dl=S.done.filter(id=>{const x=this.ML.find(q=>q.id===id);return x&&this.actOf(x)===ca});if(dl.length)h+='<div>'+dl.map(id=>{const x=this.ML.find(q=>q.id===id);return'<button class="pill" data-rv="'+id+'" style="cursor:pointer;background:none;color:inherit">✔ '+esc(x?x.n:id)+'</button>'}).join('')+'</div><p class="sm" style="text-align:left">Click a finished mission to review it.</p>';return h},
 /* settings > Story > Mission select (testing aid): any mission in any chapter. Earlier missions count as done, this one and later ones as not done. */
 jump(i){const m=this.ML[i];if(!m)return;if(!this.S||!this.S.on){this.reset();this.S.on=1}const S=this.S,keep=['maya','gus','rosa','dev','theo'];
  for(const k of Object.keys(S.npc))if(!keep.includes(k))this.drop(k);else this.mk(k,0);
  /* Maya goes missing at the end of Chapter 2: bring her back when jumping to anything earlier */
  if(S.f){delete S.f.mayaMissing;if(S.pos&&S.pos.maya&&S.pos.maya.x>(W-8)*TS)S.pos.maya=this.spot(320,520)}
  S.done=this.ML.slice(0,i).map(q=>q.id);S.act1=i>=13?1:0;S.act2=i>=26?1:0;S.act3=i>=39?1:0;S.act4=i>=52?1:0;S.act5=0;if(i>=13&&S.f)S.f.ch1=1;S.pend=0;this.start(i);this.hud(true)},
 review(id){const m=this.ML.find(q=>q.id===id);if(m)panel('Chapter '+this.actOf(m)+' · '+m.id+'. '+m.n,m.d+'\n\n'+m.end)},
 afterLoad(){this.acc=0;this._h=null;if(this.S&&this.S.on){this.keep();/* the ❗ marks are not saved: put them back on whoever the current objective points at */try{const st=this.stp(),tg=(st&&st.tgt?st.tgt(this.S.m):[])||[];for(const k in this.S.npc){const d=this.npcOf(k),p=this.S.pos[k];if(d&&p&&!d.qmark&&tg.some(t=>Math.hypot(t[0]-p.x,t[1]-p.y)<40))d.qmark=1}}catch(e){}this.hud(true)}},
 /* ---- dialogue hooks: chapter files register handlers in Story.T (by NPC key) and Story.AK (extra questions) ---- */
 talk(d){const S=this.S;if(!S||!S.on||!d.story)return null;const h=this.T[d.story];return h?h.call(this,d,this.cur(),S.m,S):null},
 ask(d,n){const S=this.S;if(!S||!S.on||d.story)return;const m=this.cur();if(!m)return;const at=n.c.length-1;for(const h of this.AK){if(typeof h!=='function')continue;try{h.call(this,d,n,at,m,S.m,S)}catch(e){console.warn(e)}}},
 T:{},AK:[],
 /* a temporary story NPC goes back to being an ordinary townsperson */
 drop(key){this.release(key);if(this.S){delete this.S.npc[key];delete this.S.pos[key]}},
 mk(key,on){const d=this.npcOf(key);if(d){d.qmark=on?1:0;if(!on)d.em=null}}};
/* wrap dialogue so story people and story questions appear */
{const ot=topNode;topNode=function(d){let q=null;try{q=Story.talk(d)}catch(e){console.warn(e)}if(q)return q;const n=ot(d);try{Story.ask(d,n)}catch(e){console.warn(e)}return n}}
/* main characters (Maya, Gus, Rosa, Cross, Noah and the other recurring people) cannot be killed: a hit that would kill them leaves them at 1 HP, and one who is already down gets back up */
const STORY_PROT=['vane','keller','okoye','maya','gus','rosa','dev','theo','park','cross','noah','priya','dana','ellis','whit','imani','nia','dolan','joel','walt','clerk','vale','pike','kerr','sable','ibarra','tess','jun','kit','res','loc1','loc2'];
Story.prot=function(d){return !!(d&&d.story&&(STORY_PROT.includes(d.story)||/^sq\d+_(?!thief)/.test(d.story)))};
{const oh=NPC.hurt;NPC.hurt=function(d,dmg,o){if(Story.prot(d)&&d.hp-dmg<=0)dmg=Math.max(0,d.hp-1);return oh.call(this,d,dmg,o)}}
/* story NPCs hold still, with a ❗ while they are needed */
{const oa=NPC.ai;NPC.ai=function(d,dt,lite){if(d.fixed){d.vx=d.vy=0;if(d.mode==='down')return oa.apply(this,arguments);/* knocked out: let the normal recovery run */if(d.mode!=='norm'&&d.mode!=='talk'){d.mode='norm';d.goal=null;d.path=null}if(d.qmark&&d.mode==='norm'){d.em='❗';d.emt=2}return}return oa.apply(this,arguments)}}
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

/* story buildings (the headquarters and any building with a search spot in the current mission) are never closed or locked. Called by the door itself, so a random "closed for the day" event cannot lock you out. */
Story.openUp=function(b){try{const S=this.S;if(!S||!b)return;const i=World.blds.indexOf(b),m=S.m||{},sm=(typeof SQ!=='undefined'&&SQ.S&&SQ.S.act&&SQ.S.m)||{},ids=[S.f&&S.f.ch4&&S.f.ch4.hq].concat((m.props||[]).map(p=>p.bi),(sm.props||[]).filter(p=>!p.done).map(p=>p.bi));const hq=b.hn==='Hartmann & Daughter (HQ)';if(i<0||(!hq&&!ids.includes(i)))return;if(b.lock||b.closed||b.pwr||(b.hrs&&!NPC.open(b))){b.lock=0;b.closed=0;b.pwr=0;b.hrs=[0,24];if(hq)toast('🔑 You let yourself into the headquarters.')}}catch(e){}};
/* a story character who is waiting at a building's door also shows up just inside it, so you can talk to them without having to step back outside */
IO.qnpc=(g,o,t)=>{const x=o.x,y=o.y,c=['#4a6fa5','#a5524a','#4f8a5b','#8a6fb0','#b08a3c'][(o.key||'').length%5],b=Math.abs(Math.sin(t*3))*3;
 Q(g,'rgba(0,0,0,.25)',x,y+11,10,3);Q(g,'#2b2f3a',x+1,y+7,3,5);Q(g,'#2b2f3a',x+6,y+7,3,5);Q(g,c,x,y,10,8);Q(g,'#e0b890',x+2,y-5,6,5);Q(g,'#3a2a1a',x+2,y-6,6,2);
 Q(g,'#ffd23f',x+3,y-18-b,4,6);Q(g,'#ffd23f',x+4,y-10-b,2,2)};
IA.qnpc=o=>{const S=Story.S,d=S&&S.on?Story.npcOf(o.key):null;if(!d||!d.qmark||d.mode==='down')return null;return{n:d.name||'Someone',a:[E_('Talk to '+(d.name||'them'),()=>Dlg.open(d,topNode(d)))]}};
{const og=Int.gen;Int.gen=function(b){const r=og.apply(this,arguments);try{const S=Story.S;if(S&&S.on&&b&&b.dc!=null&&!this.o.some(o=>o.k==='qnpc')){const[dx,dy]=bdoor(b);let n=0;
  for(const key in S.npc){const p=S.pos[key],d=Story.npcOf(key);if(!p||!d||!d.qmark||d.mode==='down'||Math.hypot(p.x-dx,p.y-dy)>90)continue;
   const sx=[26,-30,56,-60,86][n%5];let x=this.W/2+sx,y=this.H-44;const clash=(x,y)=>this.hit(x,y-6,10,18)||this.o.some(q=>x<q.x+q.w+4&&x+10>q.x-4&&y-6<q.y+q.h+4&&y+12>q.y-4);if(clash(x,y)){let f=null;for(let k=0;k<60&&!f;k++){const c=this.free(10,12);if(c&&!clash(c[0],c[1]))f=c}if(f){x=f[0];y=f[1]}}
   const o={k:'qnpc',x,y,w:10,h:12,s:0,key};this.o.push(o);n++}}}catch(e){}return r}}

/* ===================== ACT 1: NOBODY ===================== */
Story.A1=[]; /* chapter 1 lives in js/story-ch1.js */
Story.ML=Story.A1;
/* run the missions while the game is being played */
{const ou=Legal.update;Legal.update=function(dt){try{Story.update(dt)}catch(e){console.warn('story',e)}return ou.apply(this,arguments)}}
/* after a mission jump (Settings > Story), if you were dropped in water, move you to the nearest dry ground */
const outOfWater=()=>{if(Pl.in||Pl.veh||!World.hit(Pl.x-5,Pl.y-5,10,5))return;const cx=Pl.x/TS|0,cy=Pl.y/TS|0;
 for(let r=1;r<=40;r++)for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue;const tx=cx+dx,ty=cy+dy;if(tx<2||ty<2||tx>=W-2||ty>=H-2)continue;const x=tx*TS+TS/2,y=ty*TS+TS/2;
  if(!World.hit(x-5,y-5,10,5)&&!NPC.blocks(x,y)){Pl.x=x;Pl.y=y;Pl.vx=Pl.vy=0;try{Cam.snap=true}catch(e){}return}}};
{const oj=Story.jump;Story.jump=function(){const r=oj.apply(this,arguments);try{outOfWater();setTimeout(outOfWater,700)}catch(e){}return r}}
