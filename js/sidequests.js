'use strict';
/* ===== SIDE QUESTS: 20 optional quests, separate from the 65 story missions =====
   They reuse the story engine's people (Story.npcAt / Story.T / Story.convo), the world-object system (Dyn), owned vehicles (Own),
   the interior search spots and the Missions screen. Only SQ.S is saved; the quest definitions live in SQD (never saved).
   Rule for this file: never add plain data (arrays / objects / numbers) to the SQ object itself, because loading an older save
   would delete it. Put data in SQ.S or in module-level constants. */
const SQD=[];
const SQ={S:null,tmp:{},acc:0,_h:null,
 reset(){this.S={act:null,step:0,m:{},done:[],seen:[],f:{}};this.tmp={}},
 def(id){return SQD.find(q=>q.id===id)},
 cur(){return this.S&&this.S.act?this.def(this.S.act):null},
 stp(){const q=this.cur();return q?q.steps[this.S.step]:null},
 /* a quest unlocks when a main-story mission is done (or always, or in free roam) */
 unlocked(q){const S=Story.S;if(!S)return false;if(q.chr)return !!(S.act5||(S.f&&(S.f.freeRoam||(S.f.ch5&&S.f.ch5.free))));if(q.fac&&!(typeof Fac!=='undefined'&&Fac.F&&Fac.F[q.fac]&&Fac.F[q.fac].hq))return false;if(S.f&&S.f.freeRoam)return true;return !q.unlock||S.done.includes(q.unlock)},
 /* ---------- places ---------- */
 reserved(){const f=(Story.S&&Story.S.f)||{},a=[],c4=f.ch4||{},c5=f.ch5||{},c3=f.ch3||{};for(const v of[c4.hq,c5.hall,c5.site,c5.vane,c3.hq,f.shop15])if(v!=null&&v>=0)a.push(v);return a},
 /* a building chosen only by the world seed, so it is the same every time the game is loaded */
 bpick(pred,salt,ex,leg){let best=-1,bq=1e9;const rs=this.reserved(),sd=Story.seedN();World.blds.forEach((b,i)=>{if(b.ab||b.dc==null||b.hq||(b.leg&&!leg)||rs.includes(i)||(ex&&ex.includes(i))||!pred(b))return;const q=hash(b.x,b.y,sd+salt);if(q<bq){bq=q;best=i}});return best},
 /* like bpick but only buildings between mn and mx tiles from building a */
 bnear(a,pred,salt,mn,mx,ex){const A=World.blds[a];if(!A)return this.bpick(pred,salt,ex);const[ax,ay]=bdoor(A);let best=-1,bq=1e9;const rs=this.reserved(),sd=Story.seedN();World.blds.forEach((b,i)=>{if(i===a||b.ab||b.dc==null||b.hq||b.leg||rs.includes(i)||(ex&&ex.includes(i))||!pred(b))return;const[x,y]=bdoor(b),d=Math.hypot(x-ax,y-ay)/TS;if(d<mn||d>mx)return;const q=hash(b.x,b.y,sd+salt);if(q<bq){bq=q;best=i}});return best>=0?best:this.bpick(pred,salt,(ex||[]).concat([a]))},
 door(i){const b=World.blds[i];return b?bdoor(b):null},
 tgtB(i,l){const d=this.door(i);return d?[[d[0],d[1],l]]:[]},
 at(i,r){const b=World.blds[i];return !b||Story.atDoor(b,r||80)},
 /* the arrow for a person: where they are, or for a quest giver whose body is not in the world right now, where they always stand */
 tgtN(k,l){const p=Story.S.pos[k];if(p)return[[p.x,p.y,l]];const m=/^sq(\d+)_giver$/.exec(k);if(m){const q=this.def(+m[1]),h=q&&this.home(q);if(h)return[[h.p.x,h.p.y,l]]}return[]},
 spotAt(i,j){const d=this.door(i);return d?Story.spotNear(d[0],d[1]+4,j|0):Story.spot(260,420)},
 /* the place where a quest giver stands (always the same for a given world) */
 home(q){if(q.chr){try{const bi=q.hb?q.hb():-1;if(bi>=0)return{bi,p:this.spotAt(bi,1+(q.id%3))}}catch(e){}return null}if(q.fac){try{const f=Fac.F[q.fac],hi=f&&World.blds.indexOf(f.hq);if(hi>=0)return{bi:hi,p:this.spotAt(hi,1+(q.id%3))}}catch(e){}return null}const bi=this.bpick(q.hp,q.id*7+3);return bi>=0?{bi,p:this.spotAt(bi,0)}:null},
 /* walkable or drivable points around a centre, used for race checkpoints and sprints */
 roadPts(cx,cy,n,rmin,rmax,salt,walk){const a=[],sd=Story.seedN();for(let k=0;k<500&&a.length<n;k++){const ang=hash(k,salt,sd)*6.283,r=rmin+hash(k,salt+1,sd)*(rmax-rmin),tx=Math.round((cx+Math.cos(ang)*r*TS)/TS),ty=Math.round((cy+Math.sin(ang)*r*TS)/TS);if(tx<3||ty<3||tx>=W-3||ty>=H-3)continue;let ok=false;try{ok=walk?NPC.ps(tx,ty)===1:Traf.road(tx,ty)}catch(e){}if(!ok)continue;const x=tx*TS+8,y=ty*TS+8;if(a.every(p=>Math.hypot(p[0]-x,p[1]-y)>5*TS))a.push([x,y])}
  a.sort((p,q)=>Math.atan2(p[1]-cy,p[0]-cx)-Math.atan2(q[1]-cy,q[0]-cx));return a},
 roadNear(x,y){for(let r=1;r<18;r++)for(let k=0;k<12;k++){const tx=Math.round(x/TS+Math.cos(k*.52)*r),ty=Math.round(y/TS+Math.sin(k*.52)*r);try{if(Traf.road(tx,ty))return[tx*TS+8,ty*TS+8]}catch(e){}}return[x+30,y]},
 /* ---------- people (re-created automatically if they ever go missing) ---------- */
 put(key,name,bi,j){const M=this.S.m;(M.reg||(M.reg={}))[key]=[name,bi,j|0];this.placeReg(key)},
 putAt(key,name,x,y){const M=this.S.m;(M.reg||(M.reg={}))[key]=[name,-1,0,x,y];this.placeReg(key)},
 placeReg(key){const r=(this.S.m.reg||{})[key];if(!r)return;const p=r[1]>=0?this.spotAt(r[1],r[2]):{x:r[3],y:r[4]};return Story.npcAt(key,r[0],null,p,0)},
 mark(key,on){const M=this.S.m;(M.mk||(M.mk={}))[key]=on?1:0;Story.mk(key,on)},
 keepReg(){const M=this.S.m,reg=M.reg||{};/* a lent vehicle that went missing is brought back where it was last seen */{const c0=this.car();if(c0){M.lx=c0.x;M.ly=c0.y}else if(M.cv){const c=this.loaner(M.cv[0],M.lx||plx(),M.ly||ply(),M.cv[1]);if(M.cv[2])c.hp=M.cv[2];toast('The quest vehicle was brought back.')}}for(const k in reg){if(!Story.npcOf(k)||!Story.S.pos[k])this.placeReg(k);const d=Story.npcOf(k);if(d&&d.qmark!==((M.mk||{})[k]?1:0))Story.mk(k,(M.mk||{})[k]?1:0)}},
 /* an escorted person follows you on foot (a few steps behind), like the witness in Chapter 4 */
 follow(key){const p=Story.S.pos[key];if(!p||Pl.veh)return;const px=plx(),py=ply(),dd=Math.hypot(px-p.x,py-p.y);if(dd>34){const k=Math.min(dd-28,42)/dd;p.x+=(px-p.x)*k;p.y+=(py-p.y)*k}},
 /* ---------- vehicles lent for a quest ---------- */
 loaner(vt,x,y,name){const c=Own.mk(vt);c.sq=1;c.name=name||c.name;c.hp=Math.max(c.hp,60);Own.list().push(c);const r=this.roadNear(x,y);Own.place(c,r[0],r[1]);this.S.m.cid=c.id;return c},
 car(){const M=this.S&&this.S.m;return M&&M.cid?Own.get(M.cid):null},
 inCar(){const c=this.car();return !!c&&Pl.veh===c},
 dropCars(){const L=Own.list();for(const c of L.filter(q=>q.sq)){if(Pl.veh===c){try{Pl.veh.spd=0;Veh.exit()}catch(e){}if(Pl.veh===c){c.drv=false;Pl.veh=null}}try{Dyn.remove(c)}catch(e){}}PD.cars=L.filter(q=>!q.sq);const S=this.S;if(S&&S.m)delete S.m.cid},
 /* checkpoints: M.rc keeps the race. Returns true when every checkpoint is done in time. */
 raceTick(M,cps,limit,needVeh,label,home,bonus){const r=M.rc||(M.rc={i:0,t:0,go:0});const veh=!!Pl.veh;if(needVeh&&!this.inCar()){r.go=0;r.i=0;return false}if(!needVeh&&veh){r.go=0;r.i=0;return false}
  if(!r.go){r.go=1;r.t=0;r.i=0;r.b=0;toast('🏁 '+(label||'GO')+'! '+cps.length+' checkpoints, '+limit+' seconds')}
  r.t+=M.d||.25;const c=cps[r.i];if(c&&Math.hypot(plx()-c[0],ply()-c[1])<36){r.i++;toast('Checkpoint '+r.i+'/'+cps.length);if(r.i>=cps.length){M.time=Math.round(r.t);return true}if(bonus){r.b=(r.b||0)+bonus;toast('⏱ +'+bonus+' seconds')}}
  if(r.t>limit+(r.b||0)){toast('⏱ Out of time. Restarting from the start line...');r.go=0;r.i=0;/* lost: the car and you go back to where Sly started you */if(home&&Pl.veh&&home.x!=null){const v=Pl.veh;v.x=home.x;v.y=home.y;v.ang=0;v.spd=0;Pl.x=home.x;Pl.y=home.y;Pl.vx=Pl.vy=0;try{Cam.snap=true}catch(e){}}}return false},
 /* ---------- search spots inside buildings ---------- */
 useProp(p){const M=this.S.m,q=this.cur();if(!q||p.done)return;let r=null;try{r=q.use?q.use(p,M):null}catch(e){console.warn(e)}if(r===false)return;p.done=1;M.pf=(M.pf||0)+1;if(r&&r.t)panel(r.t,r.x,[['OK',()=>null]]);else toast(p.name+': done')},
 /* ---------- the quest flow ---------- */
 start(id){const q=this.def(id),S=this.S;if(!q||S.act)return;S.act=id;S.step=0;S.m={reg:{},mk:{},t:0};try{q.start&&q.start(S.m)}catch(e){console.warn('side quest start',e)}if(!q.noFirst)this.mark('sq'+id+'_giver',1);toast((q.fac?'FACTION MISSION ACCEPTED: ':q.chr?'CHARACTER MISSION ACCEPTED: ':'SIDE QUEST ACCEPTED: ')+q.n);const st=q.steps[0];if(st&&st.on)try{st.on(S.m)}catch(e){}this.hud(true)},
 adv(){const S=this.S,q=this.cur();S.step++;if(S.step>=q.steps.length){this.finish(q);return}const st=q.steps[S.step];if(st.on)try{st.on(S.m)}catch(e){console.warn(e)}toast((q.fac||q.chr?'OBJECTIVE: ':'SIDE OBJECTIVE: ')+this.txt(st));this.hud(true)},
 txt(st){return typeof st.t==='function'?st.t(this.S.m):st.t},
 how(st){const h=st&&st.h;return typeof h==='function'?h(this.S.m):(h||'')},
 clean(id){const q=this.def(id);try{for(const k of Object.keys(Story.S.npc))if(k.startsWith('sq'+id+'_')&&!k.endsWith('_giver'))Story.drop(k);const gk='sq'+id+'_giver';Story.mk(gk,0)}catch(e){}this.dropCars();if(q&&q.items)for(const it of q.items)while(Story.take(it)){}if(this.tmp)this.tmp.pts=null},
 finish(q){const S=this.S,r=Object.assign({},q.reward,S.m.rw||{}),t=[];if(q.fac&&r.$){try{const k=[0,.8,1,1.2,1.4][Fac.lv(Fac.rep(q.fac))];r.$=Math.round(r.$*k)}catch(e){}}if(r.$){Eco.q(r.$,'Side quest: '+q.n);t.push('$'+r.$)}if(r.rep){PD.rep=Math.max(-100,Math.min(100,PD.rep+r.rep));t.push((r.rep>0?'+':'')+r.rep+' reputation')}
  for(const[id,n]of(r.items||[])){if(Story.give(id,n))t.push(ITEMS[id].n+(n>1?' ×'+n:''))}
  /* faction standing: [[faction,change],...] */try{for(const[fid,dl]of(r.f||[])){Fac.add(fid,dl,'Faction mission: '+q.n);t.push(Fac.F[fid].d.sym+' '+(dl>0?'+':'')+dl)}Fac.flush()}catch(e){}
  try{q.fin&&q.fin(S.m)}catch(e){console.warn(e)}
  const rm=S.m;S.done.push(q.id);S.act=null;S.step=0;S.m={reg:{},mk:{}};this.clean(q.id);
  try{const gk='sq'+q.id+'_giver',d=Story.npcOf(gk);if(!(q.fac||q.chr)){Story.drop(gk);if(d)d.story=null}else if(d)Story.mk(gk,0);if(q.gk)Story.mk(q.gk,0)}catch(e){}
  const kd=x=>x.fac?'f':x.chr?'c':'s',nsq=SQD.filter(x=>kd(x)==='s'&&S.done.includes(x.id)).length,nfq=SQD.filter(x=>kd(x)===kd(q)&&S.done.includes(x.id)).length;
  this.hud(true);toast((q.fac?'✔ FACTION MISSION COMPLETE: ':q.chr?'✔ CHARACTER MISSION COMPLETE: ':'✔ SIDE QUEST COMPLETE: ')+q.n);panel((q.fac?'FACTION MISSION COMPLETE: ':q.chr?'CHARACTER MISSION COMPLETE: ':'SIDE QUEST COMPLETE: ')+q.n,(typeof q.end==='function'?q.end(rm):q.end)+(t.length?'\n\nReward: '+t.join(', '):'')+'\n\n('+(q.fac?nfq+' / '+SQD.filter(x=>x.fac).length+' faction missions':q.chr?nfq+' / '+SQD.filter(x=>x.chr).length+' character missions':nsq+' / '+SQD.filter(x=>!x.fac&&!x.chr).length+' side quests')+' completed)')},
 /* testing aid (Settings > Story > Side quest select): start any quest at once, even a locked or finished one, and stand next to the person who gives it */
 jump(id){const q=this.def(id),S=this.S;if(!q)return;if(S.act)this.abandon();S.done=S.done.filter(x=>x!==id);if(!S.seen.includes(id))S.seen.push(id);if(Pl.veh){/* a car puts you back where it is every frame: get out first */try{Pl.veh.spd=0;Veh.exit()}catch(e){}if(Pl.veh){try{Pl.veh.drv=false}catch(e){}Pl.veh=null}}Pl.sit=null;if(Pl.in){try{Int.exit()}catch(e){}}const h=this.home(q);if(h){Pl.x=h.p.x+60;Pl.y=h.p.y;Pl.vx=Pl.vy=0;try{Cam.snap=true}catch(e){}if(!q.gk)Story.npcAt('sq'+id+'_giver',q.giver,null,h.p,0)}this.start(id)},
 abandon(){const S=this.S,q=this.cur();if(!q)return;S.act=null;S.step=0;S.m={reg:{},mk:{}};this.clean(q.id);this.hud(true);toast('Side quest abandoned: '+q.n+'. You can start it again from the person who gave it to you.')},
 /* ---------- every few ticks ---------- */
 update(dt){const S=this.S;if(!S||!Story.S||!Story.S.on||state!=='play')return;this.acc+=dt;if(this.acc<.25)return;const d=this.acc;this.acc=0;
  this.news();this.givers();const q=this.cur();if(!q){this.sync();this.hud();return}
  const M=S.m;M.d=d;M.t=(M.t||0)+d;this.keepReg();const st=q.steps[S.step];
  if(st){let ok=false;try{ok=st.ok(M)}catch(e){console.warn('side quest step',e)}if(ok){this.adv();return}}
  this.sync();this.hud()},
 /* "a new side quest is available" once per quest */
 news(){const S=this.S;for(const q of SQD)if(!S.seen.includes(q.id)&&this.unlocked(q)){S.seen.push(q.id);const h=this.home(q);toast((q.fac?'✦ New faction mission available: ':q.chr?'✦ New character mission available: ':'✦ New side quest available: ')+q.n+(q.gk?' (talk to '+q.giver+')':h?' (talk to '+q.giver+(q.fac||q.chr?' at ':' near ')+bName(World.blds[h.bi])+')':''))}},
 /* the quest givers stand where they always stand; a missing person is put back when you are close */
 givers(){const S=this.S,px=plx(),py=ply();for(const q of SQD){if(q.gk){/* the contact is a story character who is already in the world */const d0=Story.npcOf(q.gk);if(d0)Story.mk(q.gk,S.act===q.id?((S.m.mk||{})[q.gk]?1:0):(S.done.includes(q.id)||S.act||!this.unlocked(q)?0:1));continue}if(S.act!==q.id&&((S.done.includes(q.id)&&!(q.fac||q.chr))||!this.unlocked(q)))continue;const key='sq'+q.id+'_giver',h=this.home(q);if(!h)continue;let d=Story.npcOf(key);
   if(!d){if(Math.hypot(h.p.x-px,h.p.y-py)<520){const crowd=Object.keys(Story.S.pos).some(k=>k!==key&&Story.S.pos[k]&&Math.hypot(Story.S.pos[k].x-h.p.x,Story.S.pos[k].y-h.p.y)<44);if(!crowd)Story.npcAt(key,q.giver,null,h.p,0)}}
   else{const p=Story.S.pos[key];if(!p||Math.hypot(p.x-h.p.x,p.y-h.p.y)>6)Story.S.pos[key]={x:h.p.x,y:h.p.y};d.story=key}
   if(Story.npcOf(key))Story.mk(key,S.act===q.id?((S.m.mk||{})[key]?1:0):(S.done.includes(q.id)?0:!S.act?1:0))}},
 /* glowing spots in the world for the current step (photo spots, chores, pick-ups...) */
 sync(){const st=this.stp(),want=(st&&st.pts?(()=>{try{return st.pts(this.S.m)||[]}catch(e){return[]}})():[]);const have=Dyn.list.filter(o=>o.sqp);
  for(const o of have)if(!want.some(w=>w.id===o.id)){Dyn.remove(o)}
  for(const w of want){let o=have.find(q=>q.id===w.id&&Dyn.list.includes(q));if(o){o.x=w.x;o.y=w.y;o.label=w.label||o.label;o.kind=w.kind||'sqp'}else{Dyn.add({k:w.kind||'sqp',sqp:1,id:w.id,x:w.x,y:w.y,label:w.label||'Use',name:w.name||'Quest spot',ic:w.ic||'✦'})}}},
 point(o){const st=this.stp(),M=this.S.m;if(!st||!st.hit)return;let r=null;try{r=st.hit(o.id,M,o)}catch(e){console.warn(e)}if(r!==false&&!o.keep){o.done=1;Dyn.remove(o);M.hits=(M.hits||{});M.hits[o.id]=1}},
 /* ---------- markers, tracker and journal ---------- */
 targets(){if(Pl.in||(typeof Cfg!=='undefined'&&Cfg.sqMarkers===false))return[];const S=this.S;if(!S)return[];const st=this.stp();if(st&&st.tgt){try{return(st.tgt(S.m)||[]).map(t=>[t[0],t[1],'✦ '+(t[2]||'Quest')])}catch(e){return[]}}
  if(!S.act&&S.f.track){const q=this.def(S.f.track);if(q&&!S.done.includes(q.id)&&this.unlocked(q)){const h=this.home(q);if(h)return[[h.p.x,h.p.y,'✦ '+q.giver]]}}return[]},
 hud(force){const e=document.getElementById('sqtrk');if(!e)return;let h='';const q=this.cur(),S=this.S;
  if(q&&S){const st=this.stp();let pg='';try{pg=st&&st.pg?st.pg(S.m):''}catch(e2){}let ds='';const tg=this.targets()[0];if(tg){const n=Math.hypot(tg[0]-plx(),tg[1]-ply())/TS|0;ds='<span class="qd">'+n+' tiles away</span>'}
   h='<div class="qh">'+(q.fac?'FACTION MISSION':q.chr?'CHARACTER MISSION':'SIDE QUEST')+' · '+esc(q.cat)+'</div><b>'+esc(q.n)+'</b><div>'+(st?esc(this.txt(st)):'')+(pg?' <i>('+esc(pg)+')</i>':'')+'</div>'+ds+(this.how(st)?'<details class="qhow"><summary>How to finish this</summary><div>'+esc(this.how(st))+'</div></details>':'')}
  if(h!==this._h||force){this._h=h;e.innerHTML=h;e.style.display=h?'block':'none'}
  if(h){const qt=document.getElementById('qtrk');if(qt&&qt.style.display!=='none'&&getComputedStyle(qt).position==='absolute')e.style.top=(qt.offsetTop+qt.offsetHeight+8)+'px';else e.style.top=''}},
 where(q){const h=this.home(q);if(!h)return'somewhere in the city';const[x,y]=bdoor(World.blds[h.bi]),d=Math.hypot(x-plx(),y-ply())/TS|0;return bName(World.blds[h.bi])+' · about '+d+' tiles away'},
 html(which){const S=this.S;if(!S)return'';const cur=this.cur(),A=SQD.filter(q=>!q.fac&&!q.chr),F=SQD.filter(q=>q.fac),C=SQD.filter(q=>q.chr),sm='class="sm" style="text-align:left;max-width:none"';
  const card=q=>'<div class="card mc"><b>'+esc(q.n)+' <span class="sm">· '+esc(q.cat)+'</span></b><span '+sm+'>'+esc(q.d)+'</span><div class="row"><span>Find</span><b>'+esc(q.giver)+'</b></div><span '+sm+'>'+esc(this.where(q))+'</span><div class="row"><span>Reward</span><b>'+esc(q.rw||'')+'</b></div><button class="pill" data-sqt="'+q.id+'" style="cursor:pointer;background:none;color:inherit">'+(S.f.track===q.id?'✔ Tracked on the map: click to stop':'Track on the map')+'</button></div>';
  const part=(L,title,intro)=>{let h='<h3>'+title+' <span class="sm" style="font-weight:400">('+L.filter(q=>S.done.includes(q.id)).length+' / '+L.length+' completed)</span></h3><p '+sm+'>'+intro+'</p>';
   const av=L.filter(q=>!S.done.includes(q.id)&&(!cur||cur.id!==q.id)&&this.unlocked(q)),lk=L.filter(q=>!S.done.includes(q.id)&&!this.unlocked(q)),dn=L.filter(q=>S.done.includes(q.id));
   if(av.length)h+='<h3>Available ('+av.length+')</h3><div class="cg">'+av.map(card).join('')+'</div>';
   if(lk.length)h+='<h3>Locked ('+lk.length+')</h3><div>'+lk.map(q=>'<span class="pill lk" title="'+esc(q.hint||'')+'">🔒 '+esc(q.n)+' · '+esc(q.hint||'')+'</span>').join(' ')+'</div>';
   if(dn.length)h+='<h3>Completed ('+dn.length+')</h3><div>'+dn.map(q=>'<span class="pill">✔ '+esc(q.n)+'</span>').join(' ')+'</div>';return h};
  let h='';
  if(cur&&(!which||which===(cur.fac?'fac':cur.chr?'chr':'side'))){const st=this.stp();h+='<h3>Active '+(cur.fac?'faction mission':cur.chr?'character mission':'side quest')+'</h3><div class="card mc" style="border-left:3px solid #4cc2c4"><b>✦ '+esc(cur.n)+' <span class="sm">· '+esc(cur.cat)+'</span></b><span '+sm+'>'+esc(cur.d)+'</span><div class="row"><span>Objective</span><b>'+esc(st?this.txt(st):'')+'</b></div>'+(this.how(st)?'<span '+sm+'><b>How to finish:</b> '+esc(this.how(st))+'</span>':'')+'<button class="pill" data-sqa="1" style="cursor:pointer;background:none;color:inherit">Abandon this '+(cur.fac||cur.chr?'mission':'quest')+'</button></div>'}
  if(!which||which==='side')h+=part(A,'Side quests','Optional. They never block the story. Talk to a person with a ❗ to start one. Only one side quest or faction mission can be active at a time.');
  if(F.length&&(!which||which==='fac'))h+=part(F,'Faction missions','Optional jobs from the factions. Talk to the contact standing outside the faction headquarters. Your standing with a faction changes how they treat you, and some choices change how the factions treat each other.');
  if(C.length&&(!which||which==='chr')){h+=(this.relHtml?this.relHtml():'')+part(C,'Character missions','Personal missions with the people you met during the story. They unlock once the story is complete. What you choose changes how each of them sees you, and they remember.')}
  return h},
 bind(B){B.querySelectorAll('[data-sqt]').forEach(b=>b.onclick=()=>{const id=+b.dataset.sqt;SQ.S.f.track=SQ.S.f.track===id?null:id;UIP.missions()});B.querySelectorAll('[data-sqa]').forEach(b=>b.onclick=()=>UIP.confirm('Abandon this mission?','You can start it again later from the person who gave it to you.',()=>{SQ.abandon();UIP.missions()},'Abandon'))},
 /* ---------- talking ---------- */
 talkTo(key){const id=parseInt(key.slice(2)),q=this.def(id);if(!q)return null;const nm=key.split('_')[1],S=this.S;if(!S)return null;
  const c={M:S.m,q,S,act:S.act===id,done:S.done.includes(id)};
  if(nm==='giver'){if(c.done){if(q.after){let r=null;try{r=q.after(c,S.f['o'+q.id])}catch(e){}if(r)return r}return wd('"Thank you again. You really helped."',lv)}if(q.fac&&!c.act){try{if(Fac.lv(Fac.rep(q.fac))===0)return wd(q.refuse||'"We do not deal with you. Walk away."',lv)}catch(e){}}if(!c.act){if(S.act)return wd('"Looks like you are busy with another favour. Come back when you are finished."',lv);if(!this.unlocked(q))return wd('"Not now. Maybe later."',lv);
    return Story.convo({n0:[typeof q.offer==='function'?q.offer():q.offer,[['I will help','done',()=>SQ.start(id)],['Not right now','no']]],no:['"No pressure. The offer stands."',[['Leave','done']]]},'n0',null)}}
  if(!c.act&&nm!=='giver')return wd('"Hello."',lv);const f=q.T&&q.T[nm];if(!f)return wd('"Hello."',lv);let r=null;try{r=f(c)}catch(e){console.warn(e)}return r||wd('"Hello."',lv)}};

/* ===== wiring: tracker, markers, world objects, interior search spots, save ===== */
{const os=Story.reset;Story.reset=function(){os.apply(this,arguments);SQ.reset()}}
if(!SQ.S)SQ.reset();
{const ou=Legal.update;Legal.update=function(dt){try{SQ.update(dt)}catch(e){console.warn('side quest',e)}return ou.apply(this,arguments)}}
{const ot=Jobs.targets;Jobs.targets=function(){const a=ot.call(this);try{for(const t of SQ.targets())a.push(t)}catch(e){}return a}}
{const oa=Story.afterLoad;Story.afterLoad=function(){const r=oa.apply(this,arguments);try{SQ._h=null;SQ.acc=0;SQ.hud(true)}catch(e){}return r}}
/* quest spots: a glowing diamond you can press E on */
Object.assign(DR,{sqp:(g,o,t)=>{const x=Math.round(o.x),y=Math.round(o.y),b=Math.abs(Math.sin(t*3))*3;Q(g,'rgba(76,194,196,.30)',x-8,y-2,16,4);Q(g,'#4cc2c4',x-3,y-13-b,6,6);Q(g,'#e8fbfb',x-1,y-12-b,2,2);Q(g,'#4cc2c4',x-1,y-7-b,2,4)},
 sqdog:(g,o,t)=>{const x=Math.round(o.x),y=Math.round(o.y),w=Math.sin(t*8)>0?1:0;Q(g,'rgba(0,0,0,.25)',x-6,y-1,12,2);Q(g,'#a8743a',x-5,y-7,9,4);Q(g,'#a8743a',x+3,y-10,4,4);Q(g,'#5a3a1a',x+6,y-9,2,1);Q(g,'#7a5226',x+3,y-11,2,2);Q(g,'#a8743a',x-7,y-9-w,2,3);Q(g,'#7a5226',x-4,y-3,2,3);Q(g,'#7a5226',x+1,y-3,2,3);Q(g,'#4cc2c4',x+3,y-6,4,1);Q(g,'#fff',x+5,y-9,1,1)}});
Object.assign(AC,{sqp:o=>({n:o.name||'Quest spot',a:[E_(o.label||'Use',()=>SQ.point(o))]}),sqdog:o=>({n:'Biscuit the dog',a:[E_(o.label||'Call the dog',()=>SQ.point(o))]})});
/* search spots inside buildings (same look and priority as the story ones) */
IO.sqprop=(g,o,t)=>IO.qprop(g,o,t);
IA.sqprop=o=>{const M=SQ.S&&SQ.S.act&&SQ.S.m,p=M&&(M.props||[]).find(q=>q.id===o.pid);return p&&!p.done?{n:p.name,a:[E_(p.label,()=>SQ.useProp(p))]}:null};
{const og=Int.gen;Int.gen=function(b){const r=og.apply(this,arguments);try{const M=SQ.S&&SQ.S.act&&SQ.S.m;if(M&&M.props){const bi=World.blds.indexOf(b);for(const p of M.props){if(p.bi!==bi||p.done||this.o.some(o=>o.k==='sqprop'&&o.pid===p.id))continue;let f=null,bq=-1;for(let k=0;k<30;k++){const c=this.free(16,12);if(!c)continue;let q=0;for(const m of[10,16,22])if(!this.hit(c[0]-m,c[1]-m,16+2*m,12+2*m))q++;for(const w of this.o)if(IA[w.k]&&Math.hypot(w.x-c[0],w.y-c[1])<34)q-=2;if(q>bq){bq=q;f=c}}
  if(!f){for(let yy=36;yy<this.H-30&&!f;yy+=14)for(let xx=14;xx<this.W-30&&!f;xx+=18)if(!this.hit(xx,yy,16,12)&&!this.o.some(w=>(w.k==='qprop'||w.k==='sqprop')&&Math.abs(w.x-xx)<20&&Math.abs(w.y-yy)<16))f=[xx,yy];if(!f)f=[16,38]}
  const o={k:'sqprop',x:f[0],y:f[1],w:16,h:12,s:0,pid:p.id};this.o.push(o);this.sol.push({x:f[0],y:f[1],w:16,h:12,o})}}}catch(e){}return r}}
Object.assign(IO.qpsty,{q_box:'box',q_desk:'desk',q_cab:'cabinet',q_crate:'box',q_case:'case',q_papers:'papers',q_safe:'safe',q_lock:'locker'});
ITEMS.sq_pkg={n:'Misplaced Parcel',i:'📦',c:'#b0883a',type:'misc',max:1,d:'A parcel that was left at the wrong place.'};
ITEMS.sq_photo={n:'Old Photograph',i:'🖼️',c:'#d8c9a0',type:'misc',max:1,d:'An old photograph of two friends.'};
ITEMS.sq_camera={n:'Borrowed Camera',i:'📷',c:'#3a3f4a',type:'misc',max:1,d:'Mia\'s camera. Use it at the glowing photo spots.'};
ITEMS.sq_strings={n:'Guitar Strings',i:'🎸',c:'#c9b24a',type:'misc',max:1,d:'A fresh set of guitar strings.'};
ITEMS.sq_letter={n:'Reference Letter',i:'✉️',c:'#e6dcc0',type:'misc',max:1,d:'A letter vouching for a good worker.'};
ITEMS.sq_bag={n:'Recovered Bag',i:'👜',c:'#7a3a3a',type:'misc',max:1,d:'A bag that was stolen from a resident.'};
ITEMS.sq_parcel={n:'Rush Parcel',i:'📦',c:'#8a6a3a',type:'misc',max:1,d:'A timed delivery. Get it there fast.'};
ITEMS.sq_gear={n:'Gearbox Part',i:'⚙️',c:'#7a8a9a',type:'misc',max:1,d:'A hard-to-find gearbox part.'};
ITEMS.sq_belt={n:'Drive Belt',i:'🔧',c:'#3a3a3a',type:'misc',max:1,d:'A drive belt in good condition.'};
ITEMS.sq_plug={n:'Spark Plugs',i:'🔌',c:'#c0c0c0',type:'misc',max:1,d:'A fresh set of spark plugs.'};
ITEMS.sq_flyers={n:'Gig Flyers',i:'📄',c:'#f0e6a0',type:'misc',max:3,d:'Flyers for a gig. Pin them up around town.'};
