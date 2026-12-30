'use strict';
/* ===== UI PRO: design-system layer =====
   Notifications, menus, settings, inventory/character/missions/map screens, prompts.
   Everything here reads the existing game systems; nothing is duplicated. */
for(const[k,v]of Object.entries({look:'classic',vol:.8,sfxVol:1,musVol:.5,music:true,ui:1,bri:1,fx:2,cams:9,hints:true}))if(Cfg[k]===undefined)Cfg[k]=v;
/* Each sound has one gain per context, after its own envelope and before the master.
   Rain shares the music context but follows the sound effects controls. */
const Sfx={
 groups:{
  'Vehicles':{engine:'Car engine',crash:'Car crash',horn:'Horn',siren:'Sirens',skid:'Tyre skid',ding:'Bus & taxi chime'},
  'Rain & world':{rain:'Rain',wind:'Wind',thunder:'Thunder',ambience:'Outdoor ambience',alert:'Police alert',spot:'Spotted',break:'Breaking',smash:'Object smash'},
  'Combat':{punch:'Punch',swing:'Swing',stab:'Stab',hit:'Hit',hurt:'Taking damage',block:'Block',parry:'Parry',dodge:'Dodge',throw:'Throw',shot:'Gunshot',shotgun:'Shotgun',reload:'Reload',empty:'Empty click',zap:'Zap',spray:'Spray'}
 },
 gains:[],
 level(k){return Cfg.sfx===false?0:Cfg.sfxVol*Cfg.effectVol[k]},
 output(a,k){
  const existing=this.gains.find(e=>e.key===k&&e.node.context===a);
  if(existing)return existing.node;
  const node=a.createGain();node.gain.value=this.level(k);node.connect(a.destination);
  this.gains.push({key:k,node});return node
 },
 apply(){for(const {key,node} of this.gains)node.gain.value=this.level(key)},
 preview(k){
  if(!Cfg.vol||!this.level(k)){toast(Cfg.sfx===false?'Turn on sound effects to test.':!Cfg.vol?'Turn up the master volume.':!Cfg.sfxVol?'Turn up the sound effects volume.':'Turn up this effect to test it.');return}
  if(k==='wind'||k==='thunder'||k==='ambience')WxAudio.preview(k);
  else if(k==='rain')Mus.previewRain();
  else if(k==='engine'||k==='siren')Aud.preview(k);
  else if(k==='crash')Aud.crash(90);
  else if(k==='horn')Aud.horn();
  else if(k==='ding'||k==='skid')Aud[k]();
  else Cmb.sfx(k)
 }
};
/* These two cues were previously silent in play. Keep them opt-in. */
Cfg.effectVol=Object.assign({skid:0,spot:0},Cfg.effectVol);
for(const group of Object.values(Sfx.groups))for(const k of Object.keys(group)){
 const v=Cfg.effectVol[k];if(!Number.isFinite(v)||v<0||v>1)Cfg.effectVol[k]=1
}
const esc=s=>String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
const UIP={gains:[],pend:null,
 classic:false,
 apply(){this.classic=Cfg.look==='classic';try{const m=$('cssModern'),c=$('cssClassic');if(m&&c){m.media=this.classic?'not all':'all';c.media=this.classic?'all':'not all'}document.body.classList.toggle('classic',this.classic)}catch(e){}try{document.documentElement.style.setProperty('--ui',this.classic?1:Cfg.ui);cv.style.filter=Cfg.bri===1?'':'brightness('+Cfg.bri+')';$('tip').style.display=Cfg.hints?'':'none'}catch(e){}this.vol()},
 vol(){for(const g of this.gains)g.gain.value=Cfg.vol;Sfx.apply()},
 cf:false,closeConfirm(){if(!this.cf)return false;this.cf=false;$('confirm').classList.remove('on');return true},
 confirm(title,msg,yes,yl){$('cfT').textContent=title;$('cfM').textContent=msg;$('cfY').textContent=yl||'Yes';$('cfY').onclick=()=>{this.closeConfirm();yes()};$('cfN').onclick=()=>this.closeConfirm();this.cf=true;$('confirm').classList.add('on')}};
/* ---- master volume: every AudioContext routes through one gain node ---- */
(function(){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;
 class M extends A{constructor(...a){super(...a);try{const g=super.createGain();g.gain.value=Cfg.vol;g.connect(super.destination);this._m=g;UIP.gains.push(g)}catch(e){}}get destination(){return this._m||super.destination}}
 window.AudioContext=M})();
/* ---- notifications ---- */
const Note={max:4,list:[],
 kind(s){const t=s.toLowerCase();
  if(/arrest|busted|jailed|wanted|you died|knocked out|killed|dead\b/.test(t))return['bad','🚨',1];
  if(/mission|job (complete|done)|completed|delivered|contract|quest/.test(t))return[/new|offer|available/.test(t)?'mission':'good',/new|offer|available/.test(t)?'📋':'✔',1];
  if(/reputation|standing|respect|rank/.test(t))return['good','⭐',1];
  if(/crafted|you made|built|placed|cooked/.test(t))return['item','🔨',0];
  if(/bought|purchased|you got|picked up|found|vehicle|car purchased/.test(t))return['item',/vehicle|car/.test(t)?'🚗':'🛒',/vehicle/.test(t)?1:0];
  if(/\+\s?\$|\$\s?\d|earned|paid you|received|sold|reward|salary|wage|refund/.test(t)&&!/not enough|need|can't|cannot|too poor/.test(t))return['good','💰',0];
  if(/not enough|need |can't|cannot|too |no room|full|closed|nothing|locked|fail|unable|abandon|lost|hungry|thirst|starv|exhaust|tired|fine|bill|late/.test(t))return['warn','⚠',0];
  return['','ℹ',0]},
 push(s,o){s=String(s);if(!s)return;if(UIP.classic){try{const m=$('msg');m.textContent=s;m.style.display='block';clearTimeout(UIP.tt);UIP.tt=setTimeout(()=>m.style.display='none',2400)}catch(e){}return}let el;try{el=$('notes');if(!el.appendChild)return}catch(e){return}
  const[k,ic,hi]=this.kind(s),dur=Math.min(7000,2400+s.length*45+(hi?1800:0));
  const ex=this.list.find(n=>n.s===s);if(ex){ex.c++;ex.cnt.textContent=' ×'+ex.c;clearTimeout(ex.tm);ex.tm=setTimeout(()=>this.rm(ex),dur);return}
  const d=document.createElement('div');d.className='note '+(o&&o.k||k)+(hi?' hi':'');const i=document.createElement('i');i.textContent=(o&&o.i)||ic;const t=document.createElement('span');t.textContent=s;const cnt=document.createElement('b');d.appendChild(i);d.appendChild(t);d.appendChild(cnt);
  const n={s,el:d,c:1,cnt,tm:0,hi};this.list.push(n);el.appendChild(d);n.tm=setTimeout(()=>this.rm(n),dur);
  while(this.list.length>this.max){const v=this.list.find(q=>!q.hi)||this.list[0];this.rm(v)}},
 rm(n){const i=this.list.indexOf(n);if(i<0)return;this.list.splice(i,1);clearTimeout(n.tm);try{n.el.classList.add('out');setTimeout(()=>{try{n.el.remove()}catch(e){}},280)}catch(e){}},
 clear(){for(const n of this.list.slice())this.rm(n)}};
function toast(s,o){Note.push(s,o)}
/* ---- screen hooks ---- */
const _show=show;
show=function(n){UIP.closeConfirm();_show(n);try{UIP.onShow(n)}catch(e){console.error&&console.error('UI',n,e)}};
UIP.onShow=function(n){if(n==='menu'){Note.clear();try{Save.on=false;Save.refresh()}catch(e){}}if(n==='pause')this.pause();else if(n==='settings')this.settings();else if(n==='ctl')this.controls();else if(n==='cred')this.credits();else if(n==='mis')this.missions();else if(n==='bigmap')this.mapOpen()};
$('bCtl').onclick=()=>{from='menu';show('ctl')};$('bCred').onclick=()=>{from='menu';show('cred')};$('bCtlC').onclick=()=>show(from);$('bCredC').onclick=()=>show('menu');$('bMisC').onclick=()=>show('play');
/* ---- pause menu ---- */
UIP.pause=function(){const m=$('pmenu');m.innerHTML='';
 const it=[['▶','Resume',()=>show('play'),1],['🗺','Map',()=>show('bigmap')],['🎒','Inventory',()=>show('inv')],['🧍','Character',()=>show('stat')],['📋','Missions',()=>show('mis')],['⚑','Factions',()=>show('fac')],['⚙','Settings',()=>openSettings('pause')],['🎮','Controls',()=>{from='pause';show('ctl')}],['✔','Save Game',()=>Save.save(false)],['⬇','Export save',()=>Save.exp()],['⏏','Main Menu',()=>UIP.confirm('Return to main menu?','Your progress is saved automatically. Use Continue to pick up where you left off.',()=>{Save.save(true);Save.on=false;show('menu')},'Main Menu')]];
 for(const[i,t,f,p]of it){const b=document.createElement('button');if(p)b.className='pri';b.innerHTML='<span>'+i+'</span>'+t;b.onclick=f;m.appendChild(b)}
 $('seedT').innerHTML='World seed: '+World.seed+'<br><span class="snote">Saves are kept in this browser on this computer only. Switching computer, browser or Google account? Press Export save here, then Import save there.</span>'};
/* ---- settings (every control here is wired to a real effect) ---- */
UIP.tab='Display';
UIP.settings=function(){const T=['Display','Audio','Gameplay','World','Story'],tb=$('setTabs');tb.innerHTML='';
 for(const t of T){const b=document.createElement('button');b.textContent=t;if(t===this.tab)b.className='pri';b.onclick=()=>{this.tab=t;this.storyPick=0;this.settings()};tb.appendChild(b)}
 const B=$('setBody');B.innerHTML='';B.classList.toggle('audio',this.tab==='Audio');
 const row=(l,h,c,parent=B)=>{const r=document.createElement('div');r.className='srow';const s=document.createElement('span');s.innerHTML=esc(l)+(h?'<small>'+esc(h)+'</small>':'');r.appendChild(s);const w=document.createElement('div');w.style.cssText='display:flex;align-items:center;gap:8px';[].concat(c).forEach(x=>w.appendChild(x));r.appendChild(w);parent.appendChild(r)};
 const rng=(k,min,max,st,fmt,values=Cfg)=>{const i=document.createElement('input');i.type='range';i.min=min;i.max=max;i.step=st;i.value=values[k];const v=document.createElement('b');v.textContent=fmt(values[k]);i.oninput=()=>{values[k]=+i.value;v.textContent=fmt(values[k]);saveCfg();UIP.apply()};return[i,v]};
 const chk=(get,set)=>{const i=document.createElement('input');i.type='checkbox';i.checked=get();i.onchange=()=>{set(i.checked);saveCfg();UIP.apply()};return i};
 const sel=(opts,get,set)=>{const s=document.createElement('select');for(const[v,l]of opts){const o=document.createElement('option');o.value=v;o.textContent=l;s.appendChild(o)}s.value=get();s.onchange=()=>{set(s.value);saveCfg();UIP.apply()};return s};
 if(this.tab==='Display'){
  row('Interface style','Sleek = modern panels. Classic = the original pixel look.',['modern','classic'].map(v=>{const b=document.createElement('button');b.className='bsm'+(Cfg.look===v?' pri':'');b.textContent=v==='modern'?'Sleek':'Classic pixel';b.onclick=()=>{Cfg.look=v;saveCfg();UIP.apply();UIP.settings()};return b}));
  row('Camera zoom','How close the camera is',rng('zoom',2,5,1,v=>v+'×'));
  row('Camera follow speed','Higher = snappier camera',rng('cams',3,20,1,v=>v));
  if(!UIP.classic)row('UI scale','Size of menus and HUD',rng('ui',.8,1.4,.1,v=>Math.round(v*100)+'%'));
  row('Brightness','',rng('bri',.7,1.3,.05,v=>Math.round(v*100)+'%'));
  row('Effects quality','Rain, clouds and ambient particles',sel([[0,'Low'],[1,'Medium'],[2,'High']],()=>Cfg.fx,v=>{Cfg.fx=+v;Env.drops=[];Env.motes=[]}));
  row('Sharp rendering','Uses your screen\'s full resolution. Turn off if the game runs slowly.',chk(()=>Cfg.hd!==false,v=>{Cfg.hd=v;resize()}));
  row('Minimap','',chk(()=>Cfg.mm,v=>Cfg.mm=v));
  row('FPS counter','',chk(()=>Cfg.fps,v=>Cfg.fps=v));
  row('Show hotkey hints','The key list under the minimap',chk(()=>Cfg.hints,v=>Cfg.hints=v));
  const fs=document.createElement('button');fs.className='bsm';fs.textContent=document.fullscreenElement?'Exit fullscreen':'Enter fullscreen';fs.onclick=()=>{try{document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()}catch(e){}setTimeout(()=>this.settings(),400)};row('Fullscreen','Screen size follows your window',fs)}
 else if(this.tab==='Audio'){
  const volume=(key,label,values=Cfg)=>{
   const pair=rng(key,0,1,.05,v=>Math.round(v*100)+'%',values);
   pair[0].setAttribute('aria-label',label+' volume');return pair
  };
  const toggle=(key,label)=>{
   const box=chk(()=>Cfg[key]!==false,v=>{Cfg[key]=v});
   box.setAttribute('aria-label',label);return box
  };
  row('Master volume','',volume('vol','Master'));
  row('Music','',[toggle('music','Music'),...volume('musVol','Music')]);
  row('Sound effects','',[toggle('sfx','Sound effects'),...volume('sfxVol','Sound effects')]);
  const groups=document.createElement('div');groups.className='tabs effectGroups';
  groups.setAttribute('role','group');groups.setAttribute('aria-label','Individual sound effects');B.appendChild(groups);
  const list=document.createElement('div');list.className='effectList';B.appendChild(list);
  const selectGroup=name=>{
   for(const button of groups.children){
    const active=button.textContent===name;button.classList.toggle('pri',active);button.setAttribute('aria-pressed',active)
   }
   list.innerHTML='';
   for(const [key,label] of Object.entries(Sfx.groups[name])){
    const test=document.createElement('button');test.className='bsm';test.textContent='Test';
    test.setAttribute('aria-label','Test '+label);test.onclick=()=>Sfx.preview(key);
    row(label,'',[...volume(key,label,Cfg.effectVol),test],list)
   }
   list.scrollTop=0;B.scrollTop=0
  };
  for(const name of Object.keys(Sfx.groups)){
   const button=document.createElement('button');button.textContent=name;button.onclick=()=>selectGroup(name);groups.appendChild(button)
  }
  selectGroup('Vehicles')}
 else if(this.tab==='Gameplay'){
  row('Driving controls','Arcade: W/S go forward and back. Classic: W gas, S brake and reverse.',sel([['arcade','Arcade'],['classic','Classic']],()=>Cfg.drv==='classic'?'classic':'arcade',v=>Cfg.drv=v));
  row('Side quest markers','Show map arrows for the active side quest (and the quest you are tracking)',chk(()=>Cfg.sqMarkers!==false,v=>{Cfg.sqMarkers=v;try{SQ.hud(true)}catch(e){}}));
  row('Always show waypoints','Arrows to your home, workplace and parked cars',chk(()=>Cfg.wpAlways!==false,v=>Cfg.wpAlways=v));
  row('Pedestrian density','How busy the streets are',rng('npc',0,1,.05,v=>Math.round(v*100)+'%'));
  const sd=document.createElement('input');sd.type='text';sd.placeholder='random';sd.value=Cfg.seed||'';sd.oninput=()=>{Cfg.seed=sd.value;saveCfg()};row('World seed','Used when you start a New Game',sd)}
 else if(this.tab==='Story'){
  const live=from!=='menu'&&World.tiles&&typeof Story!=='undefined'&&Story.ML&&Story.ML.length;
  const note=h=>{const p=document.createElement('p');p.className='sm';p.style.maxWidth='none';p.innerHTML=h;B.appendChild(p)};
  note('⚠ <b>It is recommended to play the story in order.</b> The missions build on each other, and the rewards, items and set-up from earlier missions make later ones work properly.');
  if(!live)note('Start or load a game, then open Settings from the pause menu to use mission select.');
  else if(!this.storyPick){const b=document.createElement('button');b.className='bsm';b.textContent='Mission select…';
   b.onclick=()=>UIP.confirm('Skip around the story?','It is recommended to play the story in order. You can jump to any mission in any chapter, forwards or backwards. Missions before the one you pick are marked done and missions after it are marked not done. Progress in your current mission is lost. Your money, items, job and the choices you made are kept.',()=>{UIP.storyPick=1;UIP.settings()},'I understand, continue');
   row('Mission select','Jump to any mission in any chapter (not recommended)',b)}
  else{const S=Story.S,cur=S&&S.on?S.cur:-1,AN=['Chapter 1: A Fresh Start','Chapter 2: Getting Involved',"Chapter 3: The City's Dark Side",'Chapter 4: Fighting Back','Chapter 5: The Final Stand'];let ch=0;
   Story.ML.forEach((m,i)=>{const c=Story.actOf(m);if(c!==ch){ch=c;const h=document.createElement('h3');h.textContent=AN[c-1]||('Chapter '+c);h.style.margin='8px 0 2px';B.appendChild(h)}
    const b=document.createElement('button');b.className='bsm'+(i===cur?' pri':'');b.style.cssText='width:min(420px,100%);text-align:left';const dn=S&&S.on&&S.done.includes(m.id);
    b.textContent=(dn?'✔ ':i===cur?'★ ':'')+m.id+'. '+m.n;b.onclick=()=>{Story.jump(i);UIP.storyPick=0;show('play')};B.appendChild(b)})}
  if(live&&typeof SQ!=='undefined'&&SQ.S&&!this.storyPick){if(!this.sqPick){const b2=document.createElement('button');b2.className='bsm';b2.textContent='Side quest select…';b2.onclick=()=>{UIP.sqPick=1;UIP.settings()};row('Side quest select','Start any of the 20 side quests right now, even locked ones (for testing). You are moved next to the person who gives it',b2);
    const b4=document.createElement('button');b4.className='bsm';b4.textContent='Faction mission select…';b4.onclick=()=>{UIP.sqPick=2;UIP.settings()};row('Faction mission select','Start any of the 10 faction missions right now, even locked ones (for testing). You are moved next to the faction contact at their headquarters',b4);
    const b5=document.createElement('button');b5.className='bsm';b5.textContent='Character mission select…';b5.onclick=()=>{UIP.sqPick=3;UIP.settings()};row('Character mission select','Start any of the 5 character missions right now, even locked ones (for testing). You are moved next to the character',b5)}
   else{const fq=this.sqPick===2,cq=this.sqPick===3,h2=document.createElement('h3');h2.textContent=fq?'Faction missions (click one to start it)':cq?'Character missions (click one to start it)':'Side quests (click one to start it)';h2.style.margin='8px 0 2px';B.appendChild(h2);const bk=document.createElement('button');bk.className='bsm';bk.textContent='← Back';bk.onclick=()=>{UIP.sqPick=0;UIP.settings()};B.appendChild(bk);
    for(const q of SQD.filter(x=>fq?!!x.fac:cq?!!x.chr:!x.fac&&!x.chr)){const b3=document.createElement('button');const st=SQ.S.act===q.id?'★ ':SQ.S.done.includes(q.id)?'✔ ':!SQ.unlocked(q)?'🔒 ':'';b3.className='bsm'+(SQ.S.act===q.id?' pri':'');b3.style.cssText='width:min(420px,100%);text-align:left';b3.textContent=st+q.id+'. '+q.n+' · '+q.cat;b3.onclick=()=>{const go=()=>{SQ.jump(q.id);UIP.sqPick=0;show('play')},d=SQ.S.done.includes(q.id),a=SQ.S.act===q.id;if(d||a)UIP.confirm(d?'Restart a finished mission?':'Restart this mission?',d?'"'+q.n+'" is already completed. Restarting it marks it as not completed and starts it again from the beginning. If you only clicked by accident, press No.':'"'+q.n+'" is in progress. Restarting loses your progress in it. If you only clicked by accident, press No.',go,'Restart');else go()};B.appendChild(b3)}}}}
 else{
  row('Weather','Overrides the automatic weather',sel([['auto','Automatic']].concat(Object.entries(WX).map(([k,v])=>[k,v.n])),()=>Env.wx==='auto'?'auto':Weather.kind(),v=>{Env.wx=v}));
  row('Season','Changes every '+WX_DAYS+' days on Automatic',sel([['auto','Automatic']].concat(WX_SEASONS.map(s=>[s,s])),()=>Weather.S().season,v=>{Weather.S().season=v}));
  row('Automatic time','Let the day pass on its own',chk(()=>Env.auto,v=>{Env.auto=v;this.settings()}));
  const t=document.createElement('input');t.type='range';t.min=0;t.max=23.9;t.step=.1;t.value=Env.t;const tv=document.createElement('b');tv.textContent=Env.label().slice(0,5);t.oninput=()=>{Env.t=+t.value;Env.auto=false;tv.textContent=Env.label().slice(0,5)};row('Time of day','Moving this turns off automatic time',[t,tv])}};
$('bBack').onclick=()=>show(from);
/* ---- controls & credits ---- */
UIP.KG=[['Movement',[['W A S D','Walk'],['Shift','Sprint'],['Space','Jump / brake in a car']]],
 ['Actions',[['E','Interact / talk / enter'],['R','Secondary action'],['F','Flashlight / use held item'],['Q','Drop / cycle'],['1 – 9','Select hotbar slot'],['Mouse wheel','Cycle hotbar'],['Left click','Attack / use held item']]],
 ['Menus',[['I / Tab','Inventory'],['C','Character'],['M','Map'],['L','Missions'],['J','Jobs & economy'],['G','Factions'],['H','Survival'],['X','Crafting'],['N','Events'],['Esc','Pause / close']]],
 ['Driving',[['W / S','Gas and brake'],['A / D','Steer'],['Space','Handbrake'],['E','Exit vehicle'],['R','Refuel at a pump / use a fuel can']]]];
UIP.controls=function(){const G=UIP.KG;
 $('ctlBody').innerHTML=G.map(([t,r])=>'<h3>'+t+'</h3>'+r.map(([k,d])=>'<div class="ck"><span>'+d+'</span><kbd>'+k+'</kbd></div>').join('')).join('')};
UIP.credits=function(){$('credBody').innerHTML='<p><b>OUTLAW CITY</b><br>An open-world sandbox RPG</p><p class="sm" style="max-width:none">Design &amp; direction: MillcroftGamer (GitHub)<br>Built with Claude<br>Sounds made by Codex<br>Everything you see is drawn in code. No external assets.</p>'};
/* ---- HUD tick ---- */
UIP.tick=function(){try{const w=$('stw');w.classList.toggle('full',PD.st>=PD.smax-1&&!Pl.exh);
 const h=PD.heat>0;$('wnt').style.display=h?'block':'none';if(h)$('wnt').textContent='★'.repeat(Math.ceil(PD.heat));
 const l=Env.label();$('clk').textContent=l.slice(0,5)+' · '+l.slice(6);
 for(const[id,v]of[['svh',PD.hun],['svt',PD.thi],['sve',PD.en]]){const e=$(id);if(!e||v===undefined)continue;const p=v<=1?v*100:v;e.classList.toggle('calm',p>70);e.classList.toggle('low',p<20)}}catch(e){}};
const _hud=hud;hud=function(t,dt){_hud(t,dt);try{const s=World.sites[World.region[Math.min(H-1,Pl.y/TS|0)*W+Math.min(W-1,Pl.x/TS|0)]];if(!UIP.classic){let l=$('loc').textContent;const i=l.indexOf('  (');$('loc').textContent=i>0?l.slice(0,i):l;const m=PD.money;$('mny').textContent='$ '+m+(PD.bank>0?'  ·  🏦 $'+PD.bank:'')}}catch(e){}UIP.tick();UIP.fade(dt)};
UIP.fa=0;UIP.pin=false;
/* short fade when walking through a door, so the switch between street and interior is smooth */
UIP.fade=function(dt){if(Pl.in!==this.pin){this.pin=Pl.in;this.fa=1}if(this.fa>0){try{ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='rgba(10,12,16,'+(this.fa*this.fa).toFixed(3)+')';ctx.fillRect(0,0,cv.width,cv.height)}catch(e){}this.fa=Math.max(0,this.fa-(dt||.016)*4.5)}};
/* ---- inventory: equipment slots, categories, sell, sort ---- */
UIP.cat='all';
const _drawInv=drawInv;
drawInv=function(){_drawInv();try{try{const f=Docks.sum();if(f.bn)$('icap').textContent+='  ·  🪣 Fish: '+f.bn+' ('+f.bkg.toFixed(1)+' kg, $'+f.bv+')'}catch(e){}
 const CT=[['all','All'],['weapon','Weapons'],['tool','Tools'],['food','Food'],['other','Other']],f=$('ifl');f.innerHTML='';
 for(const[k,l]of CT){const b=document.createElement('button');b.textContent=l;if(k===UIP.cat)b.className='pri';b.onclick=()=>{UIP.cat=k;drawInv()};f.appendChild(b)}
 const g=$('grid').children;PD.inv.forEach((s,i)=>{const e=g[i];if(!e)return;const t=s?ITEMS[s.id].type:null;e.style.opacity=UIP.cat==='all'||!s?(UIP.cat!=='all'?.35:''):((UIP.cat==='other'?!['weapon','tool','food'].includes(t):t===UIP.cat)?'':.3);if(s)e.title=ITEMS[s.id].n});
 const eq=$('eqp');const sl=[['Weapon','weapon'],['Tool','tool']];eq.innerHTML=sl.map(([l,k])=>{const it=ITEMS[PD.eq[k]];return'<div class="eqs"><small>'+l+'</small><span class="big">'+(it?it.i:'—')+'</span>'+(it?it.n:'None')+'</div>'}).join('')+'<div class="eqs"><small>In hand</small><span class="big">'+(ITEMS[heldId()]?ITEMS[heldId()].i:'✋')+'</span>'+(ITEMS[heldId()]?ITEMS[heldId()].n:'Empty')+'</div>';
 const s=PD.inv[isel],d=$('idet');if(s){const it=ITEMS[s.id];d.innerHTML='<span style="font-size:30px">'+it.i+'</span> <b style="font-size:16px">'+esc(it.n)+'</b> ×'+s.n+'<br><span class="pill">'+it.type+'</span>'+(it.p?'<span class="pill">worth $'+it.p+'</span>':'')+'<br>'+esc(it.d||'')+(typeof Cmb!=='undefined'?esc(Cmb.info(s.id,s)||''):'');
  const ia=$('iact'),mk=(t,fn)=>{const b=document.createElement('button');b.className='bsm';b.textContent=t;b.onclick=fn;ia.appendChild(b)};
  if(it.type==='cloth'&&CLO[s.id]){const k=CLO[s.id].slot,on=Wardrobe.S().worn[k]===s.id;mk(on?'Take off':'Wear',()=>{Wardrobe.wear(Object.assign({},Wardrobe.S().worn,{[k]:on?'':s.id}));drawInv()})}
  if(it.p&&!(it.type==='weapon'&&PD.eq.weapon===s.id))mk('Sell…',()=>UIP.sellItem())}
 const ia=$('iact');
 const sb=document.createElement('button');sb.className='bsm';sb.textContent='Sort backpack';sb.onclick=()=>UIP.sortInv();ia.appendChild(sb)}catch(e){}};
UIP.sellItem=function(){const b=NPC.nearShop();if(!b||Math.hypot(b.dx-Pl.x,b.dy-Pl.y)>TS*12||!BIZ[b.biz]||BIZ[b.biz].nosell){toast('No shop nearby buys items. Walk up to a shop and press E.');return}
 shopO=b;shopTab=1;show('shop')};
UIP.sortInv=function(){const bk=PD.inv.slice(9).filter(Boolean).sort((a,b)=>(ITEMS[a.id].type+ITEMS[a.id].n).localeCompare(ITEMS[b.id].type+ITEMS[b.id].n));for(let i=9;i<PD.inv.length;i++)PD.inv[i]=bk[i-9]||null;isel=-1;invChanged();toast('Backpack sorted')};
/* ---- character screen ---- */
const _drawStat=drawStat;
drawStat=function(){_drawStat();try{const old=$('sbody').innerHTML,card=(t,h)=>'<div class="card"><h3>'+t+'</h3>'+h+'</div>',R=(a,b)=>'<div class="row"><span>'+a+'</span><b>'+b+'</b></div>',bar=(p,c)=>'<div class="bar"><i style="width:'+Math.max(0,Math.min(100,p))+'%;background:'+c+'"></i></div>';
 let c='';
 c+=card('🧍 '+esc(PD.name||'You'),R('Health',Math.ceil(PD.hp)+' / '+PD.max)+bar(PD.hp/PD.max*100,'#5fd18a')+R('Stamina',Math.round(PD.st)+' / '+PD.smax)+bar(PD.st/PD.smax*100,'#3aa0e8')+R('Cash','$'+PD.money)+R('Bank','$'+PD.bank)+R('Wanted',PD.heat>0?'★'.repeat(Math.ceil(PD.heat)):'None'));
 let sk='';try{const l=Surv.lvl(),T=[0,6,16,32,56],nx=T[l]||null;sk=R('Crafting','Level '+l+(nx?' ('+Surv.xp+' / '+nx+' xp)':' (max)'))+(nx?bar((Surv.xp-T[l-1])/(nx-T[l-1])*100,'#f4b942'):'')}catch(e){}
 c+=card('🛠 Skills &amp; job',sk+R('Job',esc(Jobs.statLine()))+R('Career',esc(Jobs.careerLine()))+R('Reputation',esc(NPC.repLabel())));
 try{const r=Legal.rsum();c+=card('⚖ Criminal record',R('Arrests',r.arrests)+R('Convictions',r.conv)+R('Charges',r.charges)+R('Prison sentences',r.prison)+R('Hours served',Math.round(r.hours||0))+R('Open cases',r.open.length)+R('Unpaid fines',r.unpaid.length))}catch(e){}
 try{c+=card('⚑ Factions',FD.map(f=>{const r=Fac.rep(f.id);return'<div class="row"><span>'+f.sym+' '+esc(f.n)+'</span><b style="color:'+(r>20?'#5fd18a':r<-20?'#ef5a4c':'')+'">'+esc(Fac.lvN(f.id))+' ('+(r>0?'+':'')+Math.round(r)+')</b></div>'}).join(''))}catch(e){}
 try{const h=Housing.S.home;c+=card('🏠 Property',h?R(h.type==='own'?'Owned':'Renting',esc(h.b.n||'Home'))+R('Since day',h.since):'<p class="sm" style="text-align:left">You do not own or rent a home yet.</p>')}catch(e){}
 try{const L=Own.list();c+=card('🚗 Vehicles',L.length?L.map(v=>R(esc(v.name),esc(Own.where(v)))).join(''):'<p class="sm" style="text-align:left">You do not own a vehicle.</p>')}catch(e){}
 try{const f=Docks.sum();c+=card('🎣 Fishing',R('Fish caught',f.n)+R('Total weight',f.kg.toFixed(2)+' kg')+R('Biggest catch',esc(f.best))+R('Species caught',f.sp+' / '+FISH.length)+R('Fish bucket',f.bn+' fish · '+f.bkg.toFixed(2)+' kg · $'+f.bv))}catch(e){}
 c+=card('📊 Statistics',old);
 $('sbody').innerHTML='<div class="cg">'+c+'</div>'}catch(e){}};
/* ---- missions screen (faction jobs: the only missions in the game) ---- */
UIP.missions=function(){const B=$('misb');let h='';
 try{const S=Fac.S,act=S.act||[],so=!!(typeof Story!=='undefined'&&Story.S&&Story.S.on&&Story.ML&&Story.ML.length);
  if(!so||act.length)h+='<h3>'+(so?'Faction jobs: ':'')+'Active ('+act.length+' / 3)</h3>';
  if(!act.length&&!so)h+='<p class="sm" style="text-align:left">No active jobs. Talk to a faction member or visit a faction HQ to take one.</p>';
  h+='<div class="cg" id="misA">'+act.map((m,i)=>{const L=m.legs||[],p=L.length?Math.min(100,m.i/L.length*100):0;return'<div class="card mc"><b>'+FH.sym(m.f)+' '+esc(m.def.t)+'</b><span class="sm" style="text-align:left;max-width:none">'+esc(m.def.d||'')+'</span><div class="row"><span>Objective</span><b>'+esc((L[m.i]&&L[m.i].l)||'—')+'</b></div><div class="bar"><i style="width:'+p+'%;background:#f4b942"></i></div><div class="row"><span>Step '+Math.min(m.i+1,L.length)+' of '+L.length+'</span><b>Reward $'+FM.rwd(m.def)+'</b></div><div><button class="bsm" data-ab="'+i+'">Abandon</button></div></div>'}).join('')+'</div>';
  const av=[];for(const f of FD)for(const d of FM.avail(f.id))if(!av.includes(d))av.push(d);
  if(!so)h+='<h3>Available ('+av.length+')</h3>'+(av.length?'<div class="cg">'+av.map(d=>'<div class="card mc av"><b>'+FH.sym(d.f)+' '+esc(d.t)+'</b><span class="sm" style="text-align:left;max-width:none">'+esc(d.d||'')+'</span><div class="row"><span>Reward</span><b>$'+FM.rwd(d)+' · +'+d.rep+' standing</b></div></div>').join('')+'</div><p class="sm" style="text-align:left">Accept jobs by talking to the faction.</p>':'<p class="sm" style="text-align:left">Nothing on offer right now. Build standing with a faction to unlock more.</p>');
  const dn=Object.entries(S.done||{}).filter(([k,v])=>v>0);
  if(!so)h+='<h3>Completed ('+dn.reduce((a,[k,v])=>a+v,0)+')</h3>'+(dn.length?'<div>'+dn.map(([k,v])=>{const d=FM.defs[k];return'<span class="pill">✔ '+esc(d?d.t:k)+' ×'+v+'</span>'}).join('')+'</div>':'<p class="sm" style="text-align:left">None completed yet.</p>');
  }catch(e){h='<p class="sm">Missions are unavailable.</p>'}
 /* three sections, one at a time: Story, Side quests, Factions (faction jobs + faction missions) */
 let sH='',qH='',fH=h,cH='';try{sH=Story.html()}catch(e){}try{qH=SQ.html('side')}catch(e){}try{fH=h+SQ.html('fac')}catch(e){}try{cH=SQ.html('chr')}catch(e){}
 const act=(()=>{try{return SQ.cur()}catch(e){return null}})(),tabs=[['story','📖 Story'],['side','✦ Side quests'+(act&&!act.fac&&!act.chr?' ●':'')],['fac','⚑ Factions'+((act&&act.fac)||(Fac.S&&Fac.S.act&&Fac.S.act.length)?' ●':'')],['chr','🧑 Characters'+(act&&act.chr?' ●':'')]];
 if(!['story','side','fac','chr'].includes(this.misTab))this.misTab='story';
 h='<div class="mtabs">'+tabs.map(t=>'<button class="bsm'+(this.misTab===t[0]?' pri':'')+'" data-mt="'+t[0]+'">'+t[1]+'</button>').join('')+'</div>'+(this.misTab==='story'?(sH||'<p class="sm" style="text-align:left;max-width:none">No story in progress.</p>'):this.misTab==='side'?qH:this.misTab==='chr'?cH:fH);
 B.innerHTML=h;B.querySelectorAll('[data-mt]').forEach(b=>b.onclick=()=>{UIP.misTab=b.dataset.mt;UIP.missions()});try{SQ.bind(B)}catch(e){}try{B.querySelectorAll('[data-rv]').forEach(b=>b.onclick=()=>Story.review(+b.dataset.rv))}catch(e){}try{B.querySelectorAll('[data-ab]').forEach(b=>b.onclick=()=>{const m=Fac.S.act[+b.dataset.ab];if(m)UIP.confirm('Abandon "'+m.def.t+'"?','This will cost you standing with the faction.',()=>{FM.abandon(m);UIP.missions()},'Abandon')})}catch(e){}};
/* ---- big map: zoom, pan, markers, legend ---- */
UIP.M={z:1,cx:W/2,cy:H/2,hid:{},st:[],hv:null,drag:null};
UIP.LEG=[['you','You','#ff4040'],['shop','Shops','#f4b942'],['police','Police','#4a7cff'],['medical','Hospitals & clinics','#ff6aa0'],['bank','Banks','#5fd18a'],['job','Job targets','#4cc9e8'],['event','Events','#ffd23f'],['faction','Faction HQs','#c27bff'],['dock','Fishing docks','#3aa0e8'],['home','Your home','#ffffff'],['veh','Your vehicles','#ff9a40']];
UIP.mapOpen=function(){const M=UIP.M,st=[];const add=(k,x,y,n)=>st.push({k,x,y,n});
 try{for(const b of NPC.shops)add('shop',b.dx/TS,b.dy/TS,(BIZ[b.biz]&&BIZ[b.biz].n)||b.n)}catch(e){}
 try{for(const b of World.blds){const x=b.x+b.w/2,y=b.y+b.h/2;if(b.leg==='police')add('police',x,y,b.hn||'Police Station');else if(b.leg==='court')add('police',x,y,b.hn||'Courthouse');else if(b.biz==='medical')add('medical',x,y,'Medical');else if(b.biz==='bank')add('bank',x,y,'Bank')}}catch(e){}
 try{for(const id in Fac.F){const f=Fac.F[id];add('faction',f.hq.dx/TS,f.hq.dy/TS,f.d.sym+' '+f.d.n)}}catch(e){}
 try{for(const d of Docks.list)add('dock',d.ex/TS,d.ey/TS,'Fishing dock')}catch(e){}
 try{const h=Housing.S.home;if(h)add('home',h.b.x+h.b.w/2,h.b.y+h.b.h/2,'Your home')}catch(e){}
 M.st=st;M.z=1;M.cx=Pl.x/TS;M.cy=Pl.y/TS;M.hv=null;UIP.legend()};
UIP.legend=function(){const L=$('mleg'),M=UIP.M;L.innerHTML='';for(const[k,n,c]of UIP.LEG){const d=document.createElement('div');d.className='lg'+(M.hid[k]?' off':'');d.innerHTML='<i style="background:'+c+'"></i>'+n;d.onclick=()=>{M.hid[k]=!M.hid[k];UIP.legend()};L.appendChild(d)}};
UIP.mapDyn=function(){const o=[];try{for(const e of Ev.ev)o.push({k:'event',x:e.x/TS,y:e.y/TS,n:e.label||'Event'})}catch(e){}try{for(const[x,y]of Jobs.targets())o.push({k:'job',x:x/TS,y:y/TS,n:'Job target'})}catch(e){}try{for(const v of Own.list())if(v.loc!=='garage')o.push({k:'veh',x:v.x/TS,y:v.y/TS,n:v.name})}catch(e){}return o};
function bigMap(t){const M=UIP.M,S=640,s=S/W*M.z,half=S/2/s;M.cx=Math.max(half,Math.min(W-half,M.cx));M.cy=Math.max(half,Math.min(H-half,M.cy));
 bm.setTransform(1,0,0,1,0,0);bm.fillStyle='#000';bm.fillRect(0,0,S,S);bm.imageSmoothingEnabled=false;bm.setTransform(s,0,0,s,S/2-M.cx*s,S/2-M.cy*s);bm.drawImage(World.mini,0,0,W,H);if(Fac.on)bm.drawImage(Fac.terr(),0,0,W,H);bm.setTransform(1,0,0,1,0,0);
 const X=x=>S/2+(x-M.cx)*s,Y=y=>S/2+(y-M.cy)*s;
 bm.font='bold '+Math.round(9+M.z*1.5)+'px sans-serif';bm.textAlign='center';World.sites.forEach(q=>{if(q.t===2||q.t===3)return;const x=X(q.x),y=Y(q.y);if(x<0||y<0||x>S||y>S)return;const w=bm.measureText(q.n).width+8;bm.fillStyle='#000b';bm.fillRect(x-w/2,y-10,w,14);bm.fillStyle='#fff';bm.fillText(q.n,x,y+1)});
 const all=M.st.concat(UIP.mapDyn());let hv=null,hd=1e9;const col={};for(const[k,,c]of UIP.LEG)col[k]=c;
 for(const m of all){if(M.hid[m.k])continue;const x=X(m.x),y=Y(m.y);if(x<-8||y<-8||x>S+8||y>S+8)continue;const r=m.k==='faction'?6:m.k==='event'||m.k==='job'?5:4;bm.fillStyle='#000';bm.beginPath();bm.arc(x,y,r+1.5,0,7);bm.fill();bm.fillStyle=col[m.k];bm.beginPath();bm.arc(x,y,r,0,7);bm.fill();if(M.mx!==undefined){const d=Math.hypot(M.mx-x,M.my-y);if(d<10&&d<hd){hd=d;hv=m;hv.sx=x;hv.sy=y}}}
 try{if(Fac.wp&&!M.hid.job){const x=X(Fac.wp.x/TS),y=Y(Fac.wp.y/TS);bm.strokeStyle='#fff';bm.lineWidth=2;bm.strokeRect(x-6,y-6,12,12)}}catch(e){}
 if(!M.hid.you){const px=X(Pl.x/TS),py=Y(Pl.y/TS);bm.save();bm.translate(px,py);bm.scale(1.6,1.6);bm.rotate(({u:0,r:1.57,d:3.14,l:-1.57}[Pl.face])||0);bm.fillStyle='#000';bm.beginPath();bm.moveTo(0,-11);bm.lineTo(8,8);bm.lineTo(0,4);bm.lineTo(-8,8);bm.closePath();bm.fill();bm.fillStyle=Math.sin(t*6)>-.4?'#ff4040':'#ff9090';bm.beginPath();bm.moveTo(0,-9);bm.lineTo(6,6);bm.lineTo(0,3);bm.lineTo(-6,6);bm.closePath();bm.fill();bm.restore()}
 if(hv){const w=bm.measureText(hv.n).width+12,x=Math.min(S-w/2-2,Math.max(w/2+2,hv.sx)),y=hv.sy-16;bm.fillStyle='#000d';bm.fillRect(x-w/2,y-12,w,17);bm.fillStyle='#fff';bm.fillText(hv.n,x,y)}}
(function(){const c=$('bm'),M=UIP.M,pt=e=>{const r=c.getBoundingClientRect(),k=640/r.width;return[(e.clientX-r.left)*k,(e.clientY-r.top)*k,k]},s=()=>640/W*M.z;
 c.addEventListener('mousedown',e=>{M.drag=[e.clientX,e.clientY]});addEventListener('mouseup',()=>M.drag=null);
 c.addEventListener('mousemove',e=>{const[x,y,k]=pt(e);M.mx=x;M.my=y;if(M.drag){M.cx-=(e.clientX-M.drag[0])*k/s();M.cy-=(e.clientY-M.drag[1])*k/s();M.drag=[e.clientX,e.clientY]}});c.addEventListener('mouseleave',()=>{M.mx=undefined});
 const zoom=(f,x,y)=>{const o=s(),wx=M.cx+(x-320)/o,wy=M.cy+(y-320)/o;M.z=Math.max(1,Math.min(6,M.z*f));const n=s();M.cx=wx-(x-320)/n;M.cy=wy-(y-320)/n};
 c.addEventListener('wheel',e=>{e.preventDefault();const[x,y]=pt(e);zoom(e.deltaY<0?1.25:.8,x,y)},{passive:false});
 $('mZin').onclick=()=>zoom(1.4,320,320);$('mZout').onclick=()=>zoom(.7,320,320);$('mReset').onclick=()=>{M.z=1.5;M.cx=Pl.x/TS;M.cy=Pl.y/TS}})();
/* ---- dialogue: portrait chip ---- */
{const g=Dlg.go;Dlg.go=function(n){g.call(this,n);try{const d=this.d;$('dpor').textContent=d?((NT[d.type]&&NT[d.type].i)||'🙂'):'💬'}catch(e){}}}
/* ---- collapsible keybind lists (main menu right side + under the minimap) ---- */
if(Cfg.kbOpen===undefined)Cfg.kbOpen=true;
UIP.kbBuild=function(){const sec=UIP.KG.filter(g=>g[0]!=='Driving'||1);const h=sec.map(([t,r])=>'<h4>'+t+'</h4>'+r.map(([k,d])=>'<div class="kr"><kbd>'+esc(k)+'</kbd><span>'+esc(d)+'</span></div>').join('')).join('');
 for(const id of['tip','mkeys']){const e=$(id);if(!e)continue;e.innerHTML='<button class="kbh" type="button"><b>⌨ Keybinds</b><i></i></button><div class="kbb">'+h+'</div>';const b=e.querySelector('.kbh');b.onclick=ev=>{ev.stopPropagation();Cfg.kbOpen=!Cfg.kbOpen;saveCfg();UIP.kbSync()}}
 UIP.kbSync()};
UIP.kbSync=function(){for(const id of['tip','mkeys']){const e=$(id);if(!e)continue;e.classList.toggle('shut',!Cfg.kbOpen);const i=e.querySelector&&e.querySelector('.kbh i');if(i)i.textContent=Cfg.kbOpen?'▾':'▸'}};
try{UIP.kbBuild()}catch(e){}
UIP.apply();
