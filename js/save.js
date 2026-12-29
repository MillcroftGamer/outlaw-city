'use strict';
/* ===== SAVE / CONTINUE =====
   The city is rebuilt from its seed, so a save only stores what changed: your character, money, jobs, housing, factions,
   police record, prices, vehicles, and any shop or person you changed. Stored in the browser (localStorage), with
   Export / Import to a file as a backup. NPC crowds and traffic are not saved; they respawn when you load. */
const Save={KEY:'oc_save',GEN:1,mem:null,on:false,err:0,anch:null,base:null,iv:null,
 /* ---- what is saved ---- */
 ROOTS:[['PD',()=>PD],['Eco',()=>Eco,['ui']],['Biz',()=>Biz],['Jobs',()=>Jobs,['mg','ACH']],['Fac',()=>Fac],['Housing',()=>Housing],['Disc',()=>Disc],['Surv',()=>Surv],['Sim',()=>Sim,['blocks','dk','jz','race','req','vr']],['Own',()=>Own],['Transport',()=>Transport,['cop','ride','ov']],['Docks',()=>Docks],['Legal',()=>Legal],['Jail',()=>Jail],['Prison',()=>Prison],['Law',()=>Law],['Cmb',()=>Cmb,['fx','ac','_hud']],['Ev',()=>Ev,['ev','flash']],['Env',()=>Env,['drops','motes','lc','night','dx','dt']],['LB',()=>LB],['Story',()=>Story,['tmp','acc','_h','AK','T','A1','A2','A3','A4','A5','ML']],['SQ',()=>SQ,['tmp','acc','_h']]],
 NK:['hp','max','cash','lik','mem','seen','fr','pers','spd','type','work','home','name'],
 BSKIP:new Set(['inter']),
 ok(v){if(v==null)return true;const t=typeof v;if(t!=='object')return t!=='function'&&t!=='symbol';if(Array.isArray(v)||v instanceof Map||v instanceof Set)return true;const p=Object.getPrototypeOf(v);return p===Object.prototype||p===null},
 /* ---- anchors: world objects that are rebuilt from the seed and referenced by index ---- */
 anchors(){const m=new Map();World.blds.forEach((b,i)=>m.set(b,['b',i]));NPC.all.forEach((d,i)=>m.set(d,['n',i]));World.sites.forEach((s,i)=>m.set(s,['s',i]));return m},
 enc(vals,anch){const S=this,cnt=new Map(),ids=new Map();let n=0;
  const count=v=>{if(v==null||typeof v!=='object'||!S.ok(v)||anch.has(v))return;if(cnt.has(v)){cnt.set(v,cnt.get(v)+1);return}cnt.set(v,1);if(v instanceof Map){v.forEach((x,k)=>{count(k);count(x)})}else if(v instanceof Set){v.forEach(count)}else if(Array.isArray(v)){for(const x of v)count(x)}else for(const k in v)count(v[k])};
  const e=v=>{if(v===null)return null;const t=typeof v;if(t==='number')return isFinite(v)?v:null;if(t==='string'||t==='boolean')return v;if(t!=='object'||!S.ok(v))return undefined;
   const a=anch.get(v);if(a)return{$A:a[0],i:a[1]};
   let id;if(cnt.get(v)>1){if(ids.has(v))return{$r:ids.get(v)};id=++n;ids.set(v,id)}
   if(v instanceof Map){const o={$M:[...v].map(([k,x])=>[e(k),e(x)])};if(id)o.$id=id;return o}
   if(v instanceof Set){const o={$S:[...v].map(e)};if(id)o.$id=id;return o}
   if(Array.isArray(v)){const l=v.map(x=>{const r=e(x);return r===undefined?null:r});return id?{$id:id,$L:l}:l}
   const o={};if(id)o.$id=id;for(const k of Object.keys(v).sort()){const r=e(v[k]);if(r!==undefined)o[k]=r}return o};
  count(vals);return e(vals)},
 dec(d,anch){const ids=new Map(),L=anch,D=v=>{if(v===null||typeof v!=='object')return v;
   if(Array.isArray(v))return v.map(D);
   if(v.$A){return L[v.$A][v.i]}
   if(v.$r!==undefined)return ids.get(v.$r);
   if(v.$L){const a=[];ids.set(v.$id,a);for(const x of v.$L)a.push(D(x));return a}
   if(v.$M){const m=new Map();if(v.$id)ids.set(v.$id,m);for(const[k,x]of v.$M)m.set(D(k),D(x));return m}
   if(v.$S){const s=new Set();if(v.$id)ids.set(v.$id,s);for(const x of v.$S)s.add(D(x));return s}
   const o={};if(v.$id)ids.set(v.$id,o);for(const k in v)if(k!=='$id')o[k]=D(v[k]);return o};
  return D(d)},
 /* merge a decoded value into the live one, keeping live object identity and shared references */
 merge(live,d,map,anchSet){if(d===null||typeof d!=='object')return d;if(anchSet.has(d))return d;if(map.has(d))return map.get(d);
  if(d instanceof Map||d instanceof Set)return d;
  if(Array.isArray(d)){const t=Array.isArray(live)&&!anchSet.has(live)?live:[];map.set(d,t);for(let i=0;i<d.length;i++)t[i]=this.merge(t[i],d[i],map,anchSet);t.length=d.length;return t}
  const t=(live&&typeof live==='object'&&!Array.isArray(live)&&!anchSet.has(live)&&this.ok(live)&&!(live instanceof Map)&&!(live instanceof Set))?live:{};map.set(d,t);
  for(const k in d)t[k]=this.merge(t[k],d[k],map,anchSet);
  for(const k of Object.keys(t))if(!(k in d)&&this.ok(t[k]))delete t[k];return t},
 /* ---- baseline: the freshly generated world, so a save only holds the differences ---- */
 fp(v){if(v===null||typeof v!=='object')return typeof v==='function'?undefined:v;return JSON.stringify(this.enc(v,this.anch))},
 keysOf(o,kind){return kind==='n'?this.NK:Object.keys(o).filter(k=>!this.BSKIP.has(k))},
 baseline(){try{this.anch=this.anchors();const B=new Map();for(const[o,c]of this.anch){const b={};for(const k of this.keysOf(o,c[0])){if(typeof o[k]!=='function')b[k]=this.fp(o[k])}B.set(o,b)}this.base=B;this.cnt=[World.blds.length,NPC.all.length,World.sites.length]}catch(e){this.base=null;console.warn('save baseline',e)}},
 diffs(){const out={b:{},n:{},s:{}};if(!this.base)return out;for(const[o,c]of this.anch){const b=this.base.get(o);if(!b)continue;let ch=null;for(const k of this.keysOf(o,c[0])){const v=o[k];if(typeof v==='function')continue;if(this.fp(v)!==b[k]){(ch||(ch={}))[k]=v===undefined?{__del:1}:v}}if(ch)out[c[0]][c[1]]=ch}return out},
 /* ---- snapshot ---- */
 blocked(){try{if(!this.base||!World.tiles)return 'no world';if(typeof Cell!=='undefined'&&Cell.on)return 'You cannot save while locked in a cell.';if((Jail.on||Legal.cust)&&!Prison.on)return 'You cannot save while being arrested or in court custody.';if(Prison.on&&!Prison.bld())return 'You cannot save right now.'}catch(e){}return null},
 snap(){const A=this.anch,env=Env,pl={x:Pl.x,y:Pl.y,face:Pl.face,light:!!Pl.light};
  if(Pl.in){if(Prison.on&&Prison.inside())pl.pr={x:Pl.x,y:Pl.y,w:Pl.in.leg==='pwork'?1:0};else{pl.x=Pl.ox;pl.y=Pl.oy}}
  else if(Pl.veh){pl.x=Pl.veh.x!=null?Pl.veh.x:Pl.x;pl.y=Pl.veh.y!=null?Pl.veh.y:Pl.y}
  const roots={};for(const[n,f,skip]of this.ROOTS){let o;try{o=f()}catch(e){continue}if(!o)continue;const r={};for(const k of Object.keys(o)){if(skip&&skip.includes(k))continue;r[k]=o[k]}roots[n]=r}
  const df=this.diffs(),npc={clock:NPC.clock,tm:NPC.tm,lastCrime:NPC.lastCrime,lastRep:NPC.lastRep,told:NPC.told,sales:NPC.sales,chats:NPC.chats};
  const body=this.enc({roots,df,npc,pl},A);
  let site='';try{site=World.sites[World.region[Math.min(H-1,pl.y/TS|0)*W+Math.min(W-1,pl.x/TS|0)]].n}catch(e){}
  return{oc:1,gen:this.GEN,seed:World.seed,ts:Date.now(),cnt:this.cnt,meta:{day:Ev.day,t:Env.t,money:PD.money,bank:PD.bank,site,prison:!!Prison.on},body}},
 raw(){try{const s=localStorage.getItem(this.KEY);if(s)return s}catch(e){}return this.mem},
 info(){try{const s=this.raw();if(!s)return null;const o=JSON.parse(s);return(o&&o.oc===1&&o.body)?o:null}catch(e){return null}},
 store(str){this.mem=str;try{localStorage.setItem(this.KEY,str);return true}catch(e){return false}},
 save(auto){const why=this.blocked();if(why){if(!auto&&why!=='no world')toast(''+why);return false}
  try{const str=JSON.stringify(this.snap());const ok=this.store(str);this.err=0;this.lastT=Date.now();if(!auto)toast(ok?'Game saved on this browser. Switching computer or account? Use Export save.':'Saved for this session only (browser storage is blocked). Use Export save to keep it.');else if(!ok&&!this.warned){this.warned=1;toast('Browser storage is blocked, so autosave can only last this session. Use Export save.')}try{this.refresh()}catch(e){}return true}
  catch(e){console.warn('save failed',e);if(!auto||!this.err++)toast('Could not save: '+(e&&e.message||e));return false}},
 /* ---- load ---- */
 apply(o){const A=this.anch,L={b:World.blds,n:NPC.all,s:World.sites};
  if(o.cnt&&(o.cnt[0]!==this.cnt[0]||o.cnt[1]!==this.cnt[1]||o.cnt[2]!==this.cnt[2]))throw new Error('This save was made with a different version of the game world.');
  const d=this.dec(o.body,L),map=new Map(),aset=new Set(A.keys());
  for(const[n,f,skip]of this.ROOTS){const live=(()=>{try{return f()}catch(e){return null}})(),sv=d.roots[n];if(!live||!sv)continue;for(const k in sv){if(skip&&skip.includes(k))continue;live[k]=this.merge(live[k],sv[k],map,aset)}for(const k of Object.keys(live))if(!(k in sv)&&!(skip&&skip.includes(k))&&this.ok(live[k])&&k in live&&typeof live[k]!=='function')delete live[k]}
  for(const c of['b','n','s'])for(const i in d.df[c]){const tg=L[c][i],ch=d.df[c][i];if(!tg)continue;for(const k in ch){if(ch[k]&&ch[k].__del===1)delete tg[k];else tg[k]=this.merge(tg[k],ch[k],map,aset)}}
  Object.assign(NPC,d.npc);const p=d.pl;
  for(const x of NPC.act.slice())NPC.off(x);
  Pl.in=null;Pl.veh=null;Pl.sit=null;Pl.x=p.x;Pl.y=p.y;Pl.face=p.face||'d';Pl.light=!!p.light;Pl.vx=Pl.vy=0;
  for(const c of Own.list()){if(c.loc==='world'){const a=c.ang||0,x=c.x,y=c.y;try{Own.place(c,x,y);c.ang=a}catch(e){c.loc='garage'}}}
  try{if(World.hit(Pl.x-5,Pl.y-5,10,5)){const q=NPC.nearPass(Pl.x,Pl.y,4);if(q){Pl.x=q[0];Pl.y=q[1]}}}catch(e){}
  PD.sel=PD.sel==null?-1:PD.sel;try{invChanged()}catch(e){}
  if(p.pr&&Prison.on&&Prison.bld()){const b=Prison.bld();Int.enter(b);if(p.pr.w){Prison.goto('work')}else{Pl.x=p.pr.x;Pl.y=p.pr.y}Prison.s0='';try{Prison.sync()}catch(e){}}
  try{Story.afterLoad()}catch(e){console.warn(e)}Cam.snap=true;Pl.noHit=2},
 continue(){const o=this.info();if(!o){toast('No saved game found. Start a New Game first.');return}
  if(o.gen!==this.GEN){toast('That save is from an older version of the game and cannot be loaded.');return}
  show('load');setTimeout(()=>{try{genWorld(String(o.seed));this.apply(o);Eco.baseline&&0;this.on=true;this.lastT=Date.now();show('play');toast('Welcome back'+(o.meta.site?' to '+o.meta.site:'')+'. Day '+o.meta.day)}catch(e){console.warn('load failed',e);show('menu');setTimeout(()=>toast('Could not load the save: '+(e&&e.message||e)),50)}},40)},
 newGame(){const go=()=>{this.on=true;startGame()},o=this.info();if(o&&typeof UIP!=='undefined')UIP.confirm('⚠ Start a new game?','Warning: this will OVERRIDE your saved game ('+(o.meta?'Day '+o.meta.day+', $'+o.meta.money+(o.meta.site?', '+o.meta.site:''):'')+'). It cannot be undone. Use Export save first if you want to keep it.',go,'Override & Start New');else go()},
 /* ---- export / import ---- */
 exp(){const s=this.raw();if(!s){toast('Nothing to export yet. Save first.');return}try{const o=JSON.parse(s),b=new Blob([s],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='outlaw-city-save-day'+(o.meta&&o.meta.day||0)+'.json';document.body.appendChild(a);a.click();setTimeout(()=>{try{URL.revokeObjectURL(a.href);a.remove()}catch(e){}},800);toast('Save file downloaded')}catch(e){toast('Could not export: '+e.message)}},
 imp(){let i=document.getElementById('saveFile');if(!i){i=document.createElement('input');i.type='file';i.id='saveFile';i.accept='.json,application/json,.txt';i.style.display='none';document.body.appendChild(i)}
  i.onchange=()=>{const f=i.files&&i.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{try{const o=JSON.parse(String(r.result));if(!o||o.oc!==1||!o.body||!o.seed)throw 0;if(o.gen!==Save.GEN)throw new Error('That save is from a different version of the game.');Save.store(String(r.result));Save.refresh();toast('Save imported. Press Continue to load it.')}catch(e){toast(e&&e.message?e.message:'That file is not an Outlaw City save.')}i.value=''};r.readAsText(f)};i.click()},
 ago(t){const s=(Date.now()-t)/1000;return s<60?'just now':s<3600?(s/60|0)+' min ago':s<86400?(s/3600|0)+' h ago':(s/86400|0)+' days ago'},
 refresh(){try{const o=this.info(),b=document.getElementById('bCont'),t=document.getElementById('contInfo');const has=!!o&&o.gen===this.GEN;if(b){b.style.display='';b.classList.toggle('off',!has);b.title=has?'':'No saved game yet'}if(t)t.textContent=o?(o.gen===this.GEN?'Saved game: Day '+o.meta.day+' · $'+o.meta.money+(o.meta.site?' · '+o.meta.site:'')+' · '+this.ago(o.ts):'Saved game is from an older version'):'No saved game yet'}catch(e){}},
 init(){try{const c=document.getElementById('bCont');if(c)c.onclick=()=>this.continue();const p=document.getElementById('bPlay');if(p)p.onclick=()=>this.newGame();const ei=document.getElementById('bExp'),ii=document.getElementById('bImp');if(ei)ei.onclick=()=>this.exp();if(ii)ii.onclick=()=>this.imp()}catch(e){}
  this.refresh();
  const h=setInterval(()=>{if(this.on&&state==='play')this.save(true)},45000);if(h&&h.unref)h.unref();
  const flush=()=>{if(this.on&&(state==='play'||state==='pause'))this.save(true)};
  try{addEventListener('pagehide',flush);document.addEventListener('visibilitychange',()=>{if(document.hidden)flush()})}catch(e){}}};
Save.init();
