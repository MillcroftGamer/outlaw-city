'use strict';
/* ===== COMBAT: weapons (melee / ranged / non-lethal / improvised), hit detection, defence (block + dodge),
   damage feedback, NPC fight-or-flight AI, sound effects and the weapon HUD.
   It EXTENDS the existing attack()/NPC.hurt()/damage() code, nothing is replaced wholesale. ===== */
/* weapon spec: cat melee|ranged|nonlethal|improvised|throw, rng px, arc degrees, du durability (uses), ammo item id, mag size,
   noise = radius other NPCs hear, st = stamina cost, sty = animation style, fx = hit spark colour */
const WPN={
 bat:{cat:'melee',rng:27,arc:110,du:70,noise:45,st:6,sty:'swing',multi:2,fx:'#d9a85c',kb:60},
 knife:{cat:'melee',rng:20,arc:60,du:90,noise:6,st:2,sty:'stab',fx:'#fff',back:4},
 crowbar:{cat:'melee',rng:27,arc:100,du:100,noise:45,st:6,sty:'swing',multi:2,fx:'#c44',kb:45},
 wrench:{cat:'melee',rng:23,arc:90,du:70,noise:40,st:5,sty:'swing',fx:'#c9d3df',kb:30},
 pipe:{cat:'improvised',rng:26,arc:100,du:35,noise:50,st:5,sty:'swing',fx:'#aab4c0',kb:50},
 plank:{cat:'improvised',rng:29,arc:110,du:10,noise:35,st:5,sty:'swing',fx:'#b88a50',kb:40},
 bottle:{cat:'improvised',rng:17,arc:70,du:3,noise:55,st:2,sty:'stab',fx:'#8fd8a0',kb:20,thr:1},
 brick:{cat:'improvised',rng:20,arc:80,du:40,noise:40,st:5,sty:'swing',fx:'#b4533a',kb:35,thr:1},
 sap:{cat:'nonlethal',rng:21,arc:80,du:120,noise:10,st:3,sty:'swing',fx:'#7a8aa0',nl:1,stun:5,back:3},
 baton:{cat:'nonlethal',rng:25,arc:90,du:150,noise:25,st:4,sty:'swing',fx:'#5aa0e8',nl:1,stun:6,kb:25},
 pistol:{cat:'ranged',rng:150,arc:8,du:150,noise:340,st:0,sty:'shoot',ammo:'bullet',mag:12,fx:'#ffe27a'},
 shotgun:{cat:'ranged',rng:95,arc:48,du:120,noise:380,st:3,sty:'shoot',ammo:'shell',mag:6,pel:1,fx:'#ffb347',kb:80},
 taser:{cat:'nonlethal',rng:75,arc:10,du:14,noise:30,st:0,sty:'zap',nl:1,stun:5,fx:'#8fd0ff'},
 pepper:{cat:'nonlethal',rng:44,arc:60,du:6,noise:8,st:0,sty:'spray',nl:1,stun:6,blind:1,fx:'#ff9a4a'}
};
const CMB_ITEMS={
 pipe:{n:'Lead Pipe',i:'🪠',c:'#8a96a3',type:'weapon',dmg:13,cd:.55,max:1,p:18,d:'Improvised melee. Hits hard but wears out.'},
 plank:{n:'Wood Plank',i:'🪵',c:'#b88a50',type:'weapon',dmg:11,cd:.6,max:1,p:6,d:'Improvised melee. Long reach, breaks quickly.'},
 bottle:{n:'Bottle',i:'🍾',c:'#5fbf7a',type:'weapon',dmg:7,cd:.4,max:5,p:3,d:'Improvised. Smash it, or throw it (T) to lure people.'},
 brick:{n:'Brick',i:'🧱',c:'#b4533a',type:'weapon',dmg:12,cd:.65,max:3,p:4,d:'Improvised. Heavy hit, or throw it (T) as a distraction.'},
 rock:{n:'Rock',i:'🪨',c:'#8a8f98',type:'misc',max:10,p:1,thr:1,d:'Throw it (T) to lure guards and pedestrians away.'},
 sap:{n:'Sap',i:'🧤',c:'#566478',type:'weapon',dmg:9,cd:.4,max:1,p:45,d:'Non-lethal. Knocks people out. Great from behind.'},
 baton:{n:'Baton',i:'🏑',c:'#3a7fc8',type:'weapon',dmg:10,cd:.45,max:1,p:60,d:'Non-lethal melee. Stuns instead of killing.'},
 taser:{n:'Taser',i:'⚡',c:'#6ac0ff',type:'weapon',dmg:14,cd:1.4,max:1,p:150,d:'Non-lethal ranged. Stuns one target. Limited charges.'},
 pepper:{n:'Pepper Spray',i:'🧴',c:'#e8883a',type:'weapon',dmg:2,cd:1.0,max:1,p:35,d:'Non-lethal. Blinds and stuns people in front. Few uses.'},
 bullet:{n:'Pistol Ammo',i:'🔹',c:'#d4b34a',type:'ammo',max:60,p:3,d:'Ammunition for pistols. Auto-reloads from your bag.'},
 shell:{n:'Shotgun Shells',i:'🟥',c:'#c4503a',type:'ammo',max:30,p:5,d:'Ammunition for shotguns. Auto-reloads from your bag.'},
 bandage:{n:'Bandage',i:'🩹',c:'#f0e0c8',type:'food',heal:20,max:8,p:10,d:'Restores 20 HP'},
 adren:{n:'Adrenaline',i:'💉',c:'#ff6a8a',type:'food',heal:15,st:100,max:3,p:60,d:'Restores 15 HP and all your stamina'}
};
for(const k in CMB_ITEMS)if(!ITEMS[k])ITEMS[k]=CMB_ITEMS[k];
for(const k in CMB_ITEMS)ITEMS[k].id=k;
for(const k in ITEMS)if(!ITEMS[k].id)ITEMS[k].id=k;
ITEMS.knife.d='Quick melee weapon. Silent. Deadly from behind.';ITEMS.bat.d='Heavy melee. Hits two enemies in a swing.';ITEMS.pistol.d='Ranged weapon. Loud. Uses pistol ammo.';
ITEMS.shotgun.d='Close range spread. Very loud. Uses shells.';ITEMS.crowbar.d='Melee weapon. Also forces locked doors';
(function(){const w=BIZ.weapons;if(w)for(const id of['baton','sap','taser','pepper','bullet','shell','bottle'])if(!w.s.includes(id))w.s.push(id);
 if(BIZ.grocery&&!BIZ.grocery.s.includes('bandage'))BIZ.grocery.s.push('bandage');
 for(const k in BIZ)if(BIZ[k].s&&BIZ[k].s.includes('medkit')&&!BIZ[k].s.includes('bandage'))BIZ[k].s.push('bandage');
 if(typeof LOOT!=='undefined'){for(const id of['bandage','bottle','pipe','rock','bullet','plank'])LOOT.push(id)}
 if(typeof BINL!=='undefined'){for(const id of['bottle','rock','brick'])BINL.push(id)}})();
const DEG=Math.PI/180;
const Cmb={fx:[],inv:0,blk:0,blkT:0,blkCool:0,dodge:0,dodgeCool:0,dx:0,dy:0,stun:0,kills:0,ko:0,hitsDone:0,parry:0,lastW:'',combo:0,_hud:'',ac:null,
 init(){this.fx=[];this.inv=this.blk=this.blkT=this.blkCool=this.dodge=this.dodgeCool=this.stun=0;this.kills=this.ko=this.hitsDone=this.parry=0;for(const k in ITEMS)if(WPN[k])Object.assign(ITEMS[k],{cat:WPN[k].cat})},
 spec(w){return w?WPN[w.id]||{cat:'melee',rng:22,arc:80,du:0,noise:30,st:3,sty:'swing',fx:'#ddd'}:{cat:'fists',rng:16,arc:70,du:0,noise:4,st:2,sty:'punch',fx:'#f0c08a'}},
 /* stack holding the weapon (held slot first, then any matching stack) */
 stack(id){const s=PD.inv[PD.sel];if(s&&s.id===id)return s;return PD.inv.find(x=>x&&x.id===id)||null},
 du(s,sp){if(!sp.du)return 0;if(s.du==null)s.du=sp.du;return s.du},
 ammoIn(id){let n=0;for(const s of PD.inv)if(s&&s.id===id)n+=s.n;return n},
 takeAmmo(id,n){let r=n;for(let i=0;i<PD.inv.length&&r>0;i++){const s=PD.inv[i];if(s&&s.id===id){const t=Math.min(r,s.n);s.n-=t;r-=t;if(s.n<=0)PD.inv[i]=null}}invChanged();return n-r},
 mag(s,sp){if(!sp.mag)return 0;if(s.am==null)s.am=sp.mag;return s.am},
 /* ---------- note + sound ---------- */
 note(t){toast(t)},
 sfx(k){if(typeof Cfg!=='undefined'&&Cfg.sfx===false)return;try{if(!this.ac){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;this.ac=new A()}const a=this.ac;if(a.state==='suspended')a.resume();
  const out=Sfx.output(a,k),t=a.currentTime,tone=(f,f2,d,ty,v,start=t)=>{const o=a.createOscillator(),g=a.createGain();o.type=ty||'square';o.frequency.setValueAtTime(f,start);o.frequency.exponentialRampToValueAtTime(Math.max(20,f2),start+d);g.gain.setValueAtTime(v||.06,start);g.gain.exponentialRampToValueAtTime(.001,start+d);o.connect(g);g.connect(out);o.start(start);o.stop(start+d+.02)},
   nz=(d,v,fc)=>{const n=a.sampleRate*d|0,b=a.createBuffer(1,n,a.sampleRate),c=b.getChannelData(0);for(let i=0;i<n;i++)c[i]=(Math.random()*2-1)*(1-i/n);const s=a.createBufferSource(),g=a.createGain(),f=a.createBiquadFilter();f.type='lowpass';f.frequency.value=fc||1800;g.gain.value=v||.08;s.buffer=b;s.connect(f);f.connect(g);g.connect(out);s.start(t)};
  switch(k){case'swing':nz(.09,.05,2600);break;case'stab':nz(.06,.04,3800);break;case'punch':tone(120,60,.08,'sine',.1);break;case'hit':tone(150,50,.1,'square',.07);nz(.06,.07,900);break;
   case'shot':nz(.18,.16,3000);tone(200,50,.14,'sawtooth',.08);break;case'shotgun':nz(.3,.22,2200);tone(120,35,.22,'sawtooth',.1);break;case'zap':tone(900,200,.2,'sawtooth',.05);nz(.15,.05,5000);break;case'spray':nz(.35,.05,5000);break;
   case'block':tone(420,300,.07,'square',.07);nz(.04,.05,4000);break;case'parry':tone(900,1300,.12,'triangle',.08);break;case'dodge':nz(.14,.03,1200);break;case'hurt':tone(220,90,.18,'sawtooth',.09);break;
   case'break':nz(.2,.1,1600);tone(300,60,.2,'square',.06);break;case'empty':tone(260,240,.04,'square',.04);break;case'reload':tone(300,500,.06,'square',.04);tone(260,240,.04,'square',.04,t+.09);break;case'alert':tone(520,740,.14,'triangle',.05);break;case'spot':tone(700,380,.2,'square',.05);break;case'throw':nz(.08,.03,2000);break;case'smash':nz(.22,.12,1400);break}}catch(e){}},
 /* ---------- effects ---------- */
 num(x,y,s,c){this.fx.push({k:'n',x,y,t:.9,s:String(s),c:c||'#ffd23f'})},
 spark(x,y,c,n){for(let i=0;i<(n||5);i++){const a=Math.random()*6.283,v=30+Math.random()*50;this.fx.push({k:'p',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-20,t:.3+Math.random()*.15,c:c||'#fff'})}},
 /* ---------- bravery, fight or flight ---------- */
 brv(d){const T=d.type,p=d.pers;let b=T==='police'||T==='guard'||T==='crim'?3:T==='medic'?0:({aggressive:3,brave:3,suspicious:2,helpful:2,greedy:2,friendly:1,lazy:1,nervous:0,shy:0})[p];if(b==null)b=1;if(d.fac&&b<3)b++;return b},
 npcDmg(d){const T=d.type;return T==='crim'?9:T==='police'||T==='guard'?8:d.pers==='aggressive'?7:5},
 /* friends nearby join in or run, police get called by the existing d.call mechanism */
 help(d){const cl=NPC.clock;if(d.helpT&&cl<d.helpT)return;d.helpT=cl+6;let n=0;for(const o of NPC.act){if(o===d||o.mode==='down'||o.mode==='talk'||o.mode==='chase')continue;const q=Math.hypot(o.x-d.x,o.y-d.y);if(q>150)continue;
   const kin=d.fam.includes(o)||d.col.includes(o)||d.fr.includes(o)||(d.fac&&o.fac===d.fac)||(o.type===d.type&&o.type!=='civ');
   if(kin&&this.brv(o)>=2&&o.mode!=='flee'){NPC.hostile(o);o.hurtT=cl;n++}else if(o.type==='police'||o.type==='guard'){NPC.toward(o,d.x,d.y,'❗',15);if(n<1){}}else if(!kin&&this.brv(o)<=1&&q<100&&o.mode==='norm')NPC.scare(o,Pl.x,Pl.y,'😨')}
  if(d.type!=='crim'&&d.em!=='📢'){d.em='📢';d.emt=1.4}},
 /* called from the wrapped NPC.hurt after the old code ran */
 afterHurt(d,o){const cl=NPC.clock;d.hurtT=cl;if(d.mhp==null)d.mhp=Math.max(d.hp,60);if(d.mode==='down'){d.hurtT=0;return}
  const b=this.brv(d),f=d.hp/d.mhp;
  if(d.type==='police'||d.type==='guard')return;
  if(o&&o.stunT){this.stunNpc(d,o.stunT,o.blind);return}
  if(b>=3||(b===2&&f>.5)){if(f<.3&&b<3){NPC.scare(d,Pl.x,Pl.y,'😱')}else NPC.hostile(d)}else NPC.scare(d,Pl.x,Pl.y,'😱');
  if(d.mode==='chase')this.help(d);else if(b>=1)this.help(d)},
 stunNpc(d,t,blind){d.hpS=d.hp;d.stn=1;d.ko=1;d.mode='down';d.dt=t;d.vx=d.vy=0;d.goal=null;d.path=null;d.em=blind?'😵':'⚡';d.emt=t;d.host=0;this.spark(d.x,d.y-10,'#8fd0ff',8)},
 /* ---------- player attack ---------- */
 /* people standing inside the building you are in. Inside, your position is in the building's own coordinates, so each person is shown at their spot in the room while every change (damage, knock-out) lands on the real person. */
 indoorTargets(){const a=[];if(typeof Int==='undefined'||!Int.o)return a;for(const o of Int.o){if(o.k!=='ipn'||!o.d||!o.px)continue;const d=o.d;if(d.mode==='down'||d.hp<=0)continue;a.push(new Proxy(d,{get(t,k){return k==='x'?o.px.x:k==='y'?o.px.y:k==='on'?true:k==='__r'?t:t[k]}}))}return a},
 attack(){if(state!=='play'||Pl.atk>0||Pl.veh||Pl.sit||this.dodge>0||this.stun>0||this.blk)return;
  const h=ITEMS[heldId()],w=h&&h.dmg?h:null,sp=this.spec(w),dv=this.aimV(),ox=Pl.x,oy=Pl.y-6;if(this.aimOn())Pl.face=Math.abs(dv[0])>=Math.abs(dv[1])?(dv[0]<0?'l':'r'):(dv[1]<0?'u':'d');
  let s=w?this.stack(w.id):null,cd=w?w.cd:.35;
  if(w&&!s){PD.eq.weapon=null;return}
  if(PD.st<sp.st&&sp.st>0){this.note('Too tired to swing!');return}
  /* ranged magazines */
  if(sp.ammo){const am=this.mag(s,sp);if(am<=0){if(this.ammoIn(sp.ammo)>0){const t=this.takeAmmo(sp.ammo,sp.mag);s.am=t;Pl.atk=Pl.atkMax=.9;Pl.atkW=w.id;Pl.atkS='reload';this.sfx('reload');this.note('Reloading… ('+t+' rounds)');return}this.sfx('empty');this.note('Out of ammo! Buy '+ITEMS[sp.ammo].n+' at the armory.');Pl.atk=Pl.atkMax=.3;Pl.atkW=null;Pl.atkS='';return}}
  if(sp.cat==='nonlethal'&&sp.du&&sp.du<30&&this.du(s,sp)<=0){this.breakIt(s,w);return}
  Pl.atk=Pl.atkMax=cd;Pl.atkW=w?w.id:null;Pl.atkS=sp.sty;PD.st=Math.max(0,PD.st-sp.st);Pl.stDelay=Math.max(Pl.stDelay,.6);
  this.sfx(sp.sty==='shoot'?(sp.pel?'shotgun':'shot'):sp.sty==='zap'?'zap':sp.sty==='spray'?'spray':sp.sty==='stab'?'stab':sp.sty==='punch'?'punch':'swing');
  const dmg0=w?w.dmg:4,hits=[];let used=false;
  /* candidates: living NPCs in front (angle test + line of sight so walls block hits) */
  const cand=[];for(const d of(Pl.in?this.indoorTargets():NPC.act)){if(d.mode==='down'||!d.on)continue;const rx=d.x-ox,ry=d.y-6-oy,q=Math.hypot(rx,ry);if(q>sp.rng+6)continue;
   const al=(rx*dv[0]+ry*dv[1]),cos=q<8?1:al/q,half=Math.cos(sp.arc*DEG/2);let ok=cos>=half;
   if(sp.cat==='ranged'&&!sp.pel||sp.cat==='nonlethal'&&sp.rng>60){const lt=Math.abs(rx*dv[1]-ry*dv[0]);ok=al>0&&lt<(sp.arc>10?9:8)}
   if(!ok||al<-4)continue;if(!Pl.in&&!los(ox,oy,d.x,d.y-6,3))continue;cand.push([q,d])}
  cand.sort((a,b)=>a[0]-b[0]);
  const maxT=sp.pel?9:sp.cat==='ranged'||sp.rng>60&&sp.nl?1:(sp.multi||1);
  for(let i=0;i<cand.length&&i<maxT;i++)hits.push(cand[i]);
  if(sp.ammo&&!sp.nl&&typeof Jail!=='undefined'&&NPC.act.some(q=>q.on&&Math.hypot(q.x-Pl.x,q.y-Pl.y)<220))Jail.add('firearm');
  if(sp.ammo){s.am--;NPC.emit('shot',Pl.x,Pl.y,sp.noise,true);Stealth.burst(sp.noise);const ex=Pl.x+dv[0]*9,ey=Pl.y-8+dv[1]*9;let L=sp.rng;if(hits.length)L=hits[0][0];else for(let q=10;q<sp.rng;q+=3){if(World.hitS(ox+dv[0]*q-1,oy+dv[1]*q-1,2,2)){L=q;break}}Pl.shot=null;this.fx.push({k:'tr',x:ex,y:ey,dx:dv[0],dy:dv[1],len:Math.max(8,L-9),t:.09,c:sp.fx,w:sp.pel?3:1});this.fx.push({k:'f',x:ex+dv[0]*4,y:ey+dv[1]*4,t:.07,c:sp.fx,r:sp.pel?7:4})}
  else if(sp.cat==='nonlethal'&&sp.rng>60){this.fx.push({k:'z',x:ox,y:oy,dx:dv[0],dy:dv[1],t:.18,len:hits.length?hits[0][0]:sp.rng,c:sp.fx})}
  else if(sp.sty==='spray'){for(let i=0;i<14;i++)this.fx.push({k:'p',x:ox+dv[0]*8,y:oy+dv[1]*8,vx:dv[0]*60+(Math.random()-.5)*40,vy:dv[1]*60+(Math.random()-.5)*40,t:.35+Math.random()*.2,c:'#ffb36a'})}
  else this.fx.push({k:'a',x:ox,y:oy,a:Math.atan2(dv[1],dv[0]),arc:sp.arc*DEG,r:sp.rng,t:.16,m:.16,c:sp.fx,sty:sp.sty});
  if(!sp.ammo&&sp.noise>12)Stealth.burst(sp.noise);
  if(!sp.ammo&&sp.noise>12&&!hits.length)NPC.emit('threat',Pl.x,Pl.y,60,false);
  for(const[q,d]of hits){let dm=dmg0,o={nl:sp.nl,stunT:sp.stun,blind:sp.blind},tag='',silent=false;
   if(sp.pel)dm=Math.max(6,Math.round(dm*(1-.55*q/sp.rng)));
   /* stealth takedown: unaware target, attacked from behind */
   const fd=DIR[d.face]||[0,1],back=((ox-d.x)*fd[0]+(oy-(d.y-6))*fd[1])<-2,unaw=!Stealth.on||(d.aw||0)<45;
   if(unaw&&back&&sp.cat!=='ranged'&&(d.mode==='norm'||d.mode==='watch'||d.mode==='inv')){silent=true;if(sp.nl||sp.cat==='fists'){o.stunT=Math.max(sp.stun||0,10);dm=Math.max(dm,8);tag='KNOCKOUT'}else{dm=Math.round(dm*(sp.back||3));tag='BACKSTAB'}}
   else if(unaw&&sp.cat==='ranged'){dm=Math.round(dm*1.5);tag='SNEAK SHOT'}
   const wasUp=d.mode!=='down';this.hit(d,dm,o,sp,silent);if(tag){this.num(d.x,d.y-24,tag,'#7ee0ff');this.note(tag+'!')}
   if(wasUp&&d.mode==='down'){if(o.stunT||sp.nl){this.ko++;this.num(d.x,d.y-20,'K.O.','#8fd0ff')}else this.kills++}
   used=true}
  /* a police officer you hit inside a building turns on you and arrests you */
  if(Pl.in)for(const[q,d]of hits){const r=d.__r;if(r&&r.type==='police'&&r.hp>0&&r.mode!=='down'&&!r._ar){r._ar=1;setTimeout(()=>{r._ar=0;try{if(state==='play'&&Pl.in&&r.hp>0&&r.mode!=='down'&&typeof arrestNode==='function')Dlg.open(r,arrestNode(r))}catch(e){}},400)}}
  /* objects: smash crates and barrels */
  if(!used&&sp.cat!=='ranged'&&sp.cat!=='nonlethal'){for(const p of nearby()){if((p.k==='crate'||p.k==='barrel')&&!p.done){const rx=p.x-ox,ry=p.y-4-oy,q=Math.hypot(rx,ry);if(q<sp.rng+6&&(rx*dv[0]+ry*dv[1])>-2){p.done=true;this.sfx('smash');if(typeof SR!=='undefined')SR.act('smash');this.spark(p.x,p.y-6,'#b88a50',9);this.num(p.x,p.y-16,'SMASH','#e0a050');Stealth.burst(80);NPC.emit('threat',p.x,p.y,70,false);if(Math.random()<.55)addItem('scrap',1+(Math.random()*2|0));else if(Math.random()<.4)addItem(Math.random()<.5?'bandage':'bottle',1);used=true;break}}}}
  /* durability / charges */
  if(used&&sp.du&&s){const du=this.du(s,sp)-(sp.cat==='nonlethal'&&sp.rng>40?1:1);s.du=du;if(du<=0)this.breakIt(s,w);else if(du<=Math.max(2,sp.du*.15)&&sp.du>5){this.note(w.n+' is about to break!')}}
  else if(sp.cat==='nonlethal'&&sp.du<30&&s){const du=this.du(s,sp)-1;s.du=du;if(du<=0)this.breakIt(s,w)}
  if(sp.ammo&&sp.du&&s){s.du=this.du(s,sp)-1;if(s.du<=0)this.breakIt(s,w)}
  if(sp.sty==='stab'&&sp.cat==='improvised'&&w.id==='bottle'&&used){/* bottles shatter on a hit */s.du=0;this.breakIt(s,w)}
  drawHB();if(state==='inv')drawInv()},
 breakIt(s,w){const i=PD.inv.indexOf(s);if(i>=0){if(s.n>1)s.n--,s.du=null;else PD.inv[i]=null}this.sfx('break');this.note((w?w.n:'Weapon')+' broke!');invChanged()},
 /* one hit lands on an NPC */
 hit(d,dm,o,sp,silent){const was=d.hp;NPC.hurt(d,dm,o);if(silent){d.call=0;d.em=null}this.hitsDone++;this.sfx('hit');
  const x=d.x,y=d.y-14;this.spark(x,y,sp.fx,6);this.num(x+(Math.random()*6-3),y-8,sp.nl?'zap '+dm:'-'+dm,sp.nl?'#8fd0ff':'#ff5a4a');d.flash=.18;
  if(sp.kb&&d.mode!=='down'){const dv=this.aimV();d.x+=dv[0]*3;d.y+=dv[1]*3}
  if(d.hp<=0&&d.mode==='down')this.spark(x,y,'#c02020',10)},
 /* ---------- player defence ---------- */
 blocking(){return this.blk>0},
 /* free aiming: attacks, shots and throws go toward the mouse cursor (falls back to the facing direction) */
 aimOn(){return Pl.mx!=null&&!Pl.in&&!Pl.veh&&typeof performance!=='undefined'&&performance.now()-(Pl.mt||0)<6000},
 aimV(f){if(this.aimOn()){const dx=Pl.mx-Pl.x,dy=Pl.my-(Pl.y-8),q=Math.hypot(dx,dy);if(q>4)return[dx/q,dy/q]}return DIR[f||Pl.face]},
 incoming(n,src){
  if(this.inv>0)return 0;
  if(Pl.veh&&src&&typeof src==='object'&&src.mode!==undefined)return 0;/* people on foot cannot hit someone inside a vehicle */
  if(this.dodge>0){this.sfx('dodge');if(src){this.num(Pl.x,Pl.y-22,'DODGE','#7ee0ff');this.dodgedOnce=1}return 0}
  if(this.blk>0&&!Pl.veh){
   let front=true;if(src&&src.x!=null){const dv=this.aimV(),rx=src.x-Pl.x,ry=src.y-Pl.y,q=Math.hypot(rx,ry)||1;front=(rx*dv[0]+ry*dv[1])/q>-.25}
   if(front){const par=this.blkT<.22,cost=8+n*1.4;
    if(par){this.sfx('parry');this.num(Pl.x,Pl.y-24,'PARRY!','#ffe27a');this.note('Parry!');this.spark(Pl.x,Pl.y-10,'#ffe27a',8);this.inv=.35;PD.st=Math.min(PD.smax,PD.st+6);this.parry++;if(src&&src.cd!=null){src.cd=NPC.clock+1.8;src.em='😵';src.emt=1}return 0}
    if(PD.st>=cost){PD.st-=cost;Pl.stDelay=1;this.sfx('block');this.num(Pl.x,Pl.y-24,'BLOCKED','#9fd4ff');this.spark(Pl.x+DIR[Pl.face][0]*6,Pl.y-9,'#9fd4ff',5);this.inv=.25;const r=Math.max(1,Math.round(n*.25));return r}
    /* guard break */
    PD.st=0;Pl.stDelay=1.5;this.blk=0;this.blkCool=2;this.stun=.5;this.sfx('break');this.num(Pl.x,Pl.y-24,'GUARD BREAK','#ff8a4a');this.note('Guard broken! You are out of stamina.');n=Math.round(n*.9)}}
  this.inv=.6;this.sfx('hurt');this.num(Pl.x,Pl.y-22,'-'+Math.round(n),'#ff4a4a');this.spark(Pl.x,Pl.y-10,'#c02020',5);return n},
 key(c){if(state!=='play')return false;
  if(c==='KeyV'){this.tryDodge();return true}
  if(c==='KeyT'){this.throwIt();return true}
  if(c==='KeyZ'){Stealth.toggle();return true}
  return false},
 tryDodge(){if(Pl.veh||Pl.sit||this.dodgeCool>0||this.dodge>0||this.stun>0)return;if(PD.st<20){this.note('Not enough stamina to dodge');return}
  const ax=(K.KeyD||K.ArrowRight?1:0)-(K.KeyA||K.ArrowLeft?1:0),ay=(K.KeyS||K.ArrowDown?1:0)-(K.KeyW||K.ArrowUp?1:0);let dx=ax,dy=ay;if(!dx&&!dy){const d=DIR[Pl.face];dx=-d[0];dy=-d[1]}const l=Math.hypot(dx,dy)||1;
  this.dx=dx/l;this.dy=dy/l;this.dodge=.3;this.dodgeCool=.9;this.inv=Math.max(this.inv,.3);PD.st-=20;Pl.stDelay=1;this.blk=0;this.sfx('dodge');this.spark(Pl.x,Pl.y-2,'#cfd6dd',4)},
 spdMul(){return(this.blk>0?.45:1)*(this.stun>0?.3:1)},
 /* thrown objects: lure NPCs, small hit */
 throwIt(){if(Pl.veh||Pl.in&&false)return;const s=PD.inv[PD.sel];if(!s||!(ITEMS[s.id]&&(ITEMS[s.id].thr||WPN[s.id]&&WPN[s.id].thr))){this.note('Hold a rock, bottle or brick, then press T to throw');return}
  const dv=this.aimV();let mr=130;if(this.aimOn())mr=Math.max(14,Math.min(130,Math.hypot(Pl.mx-Pl.x,Pl.my-(Pl.y-4))));let r=0;for(let q=8;q<=mr;q+=4){if(World.hitS(Pl.x+dv[0]*q-1,Pl.y-4+dv[1]*q-1,2,2))break;r=q}const x=Pl.x+dv[0]*r,y=Pl.y-4+dv[1]*r,id=s.id;
  if(--s.n<=0)PD.inv[PD.sel]=null;invChanged();this.sfx('throw');Pl.atk=Pl.atkMax=.3;Pl.atkW=null;Pl.atkS='';this.fx.push({k:'t',x0:Pl.x,y0:Pl.y-10,x:x,y:y,t:0,d:Math.max(.12,r/260),c:ITEMS[id].c,id});
  setTimeout(()=>{if(state!=='play'&&state!=='pause')return;this.sfx('smash');this.spark(x,y,'#ddd',5);
   for(const d of NPC.act){if(d.mode==='down')continue;if(Math.hypot(d.x-x,d.y-6-y)<9){this.hit(d,WPN[id]?4:3,{},{fx:'#ddd'},false)}}
   Stealth.noise(x,y,id==='bottle'?150:120,'lure');if(id==='bottle'||id==='brick'){/* glass breaks */}},Math.max(120,r/260*1000))},
 /* ---------- per frame ---------- */
 tick(dt){if(this.inv>0)this.inv-=dt;if(this.dodgeCool>0)this.dodgeCool-=dt;if(this.blkCool>0)this.blkCool-=dt;if(this.stun>0)this.stun-=dt},
 update(dt){
  if(this.dodge>0){this.dodge-=dt;const v=200*dt;if(!movePl(this.dx*v,0)){}if(!movePl(0,this.dy*v)){}Pl.moving=true}
  if(this.aimOn()&&!Pl.sit){const a=this.aimV();Pl.face=Math.abs(a[0])>=Math.abs(a[1])?(a[0]<0?'l':'r'):(a[1]<0?'u':'d')}
  /* blocking: hold B. Limited by stamina, a time cap and a cooldown. */
  const want=!!K.KeyB&&!Pl.veh&&!Pl.sit&&this.dodge<=0&&this.blkCool<=0&&this.stun<=0&&Pl.atk<=0&&PD.st>4;
  if(want){if(!this.blk){this.blk=1;this.blkT=0;this.sfx('block')}this.blkT+=dt;PD.st=Math.max(0,PD.st-3*dt);Pl.stDelay=Math.max(Pl.stDelay,.7);Pl.run=false;if(this.blkT>5){this.blk=0;this.blkCool=2.5;this.note('Arms tired – you lower your guard')}}
  else if(this.blk){this.blk=0;if(this.blkT>.25)this.blkCool=Math.max(this.blkCool,.25)}
  /* NPC fight upkeep: stop fighting when it is over */
  for(const d of NPC.act){if(d.flash>0)d.flash-=dt;
   if(d.mode==='chase'&&d.host){const q=Math.hypot(d.x-Pl.x,d.y-Pl.y);if(PD.hp<=0||(NPC.clock-(d.hurtT||0)>14&&q>70)||q>380){d.mode='norm';d.host=0;d.goal=null;d.em='😌';d.emt=1.5;d.wt=2}}}
  for(let i=this.fx.length-1;i>=0;i--){const f=this.fx[i];f.t+=f.k==='t'?dt:-dt;if(f.k==='p'){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=90*dt}else if(f.k==='n')f.y-=16*dt;if(f.k==='t'?f.t>=f.d:f.t<=0)this.fx.splice(i,1)}
  if(this.fx.length>160)this.fx.splice(0,this.fx.length-160);
  this.hud()},
 /* ---------- drawing (world space, after lighting so alerts stay readable) ---------- */
 draw(){if(Pl.in||!World.tiles)return;const g=ctx,z=ZM();g.setTransform(z,0,0,z,-Math.round(Cam.x*z),-Math.round(Cam.y*z));g.imageSmoothingEnabled=false;
  const vx0=Cam.x-20,vy0=Cam.y-30,vx1=Cam.x+cv.width/z+20,vy1=Cam.y+cv.height/z+30;
  for(const f of this.fx){if(f.k==='a'){const p=1-f.t/f.m,a0=f.a-f.arc/2,a1=f.a+f.arc/2;g.fillStyle=f.c;g.globalAlpha=.65*(1-p);const n=f.sty==='stab'?1:7;for(let i=0;i<n;i++){const k=f.sty==='stab'?0:(i/(n-1)),aa=a0+(a1-a0)*k;const rr=f.sty==='stab'?f.r*p:f.r;for(let s=rr*.5;s<=rr;s+=3)g.fillRect(Math.round(f.x+Math.cos(aa)*s),Math.round(f.y+Math.sin(aa)*s),2,2)}g.globalAlpha=1}
   else if(f.k==='p'){g.fillStyle=f.c;g.fillRect(Math.round(f.x),Math.round(f.y),2,2)}
   else if(f.k==='tr'){g.globalAlpha=Math.min(1,f.t*12);g.fillStyle=f.c;for(let q=0;q<f.len;q+=2){const o=f.w>1?(Math.random()*f.w-f.w/2):0;g.fillRect(Math.round(f.x+f.dx*q-f.dy*o),Math.round(f.y+f.dy*q+f.dx*o),f.w>1?2:1,f.w>1?2:1)}g.globalAlpha=1}
   else if(f.k==='f'){g.fillStyle=f.c;g.fillRect(Math.round(f.x-f.r/2),Math.round(f.y-f.r/2),f.r,f.r);g.fillStyle='#fff';g.fillRect(Math.round(f.x-1),Math.round(f.y-1),2,2)}
   else if(f.k==='z'){g.fillStyle=f.c;let x=f.x,y=f.y;for(let s=8;s<f.len;s+=3){const j=Math.random()*4-2,nx=f.x+f.dx*s-f.dy*j,ny=f.y+f.dy*s+f.dx*j;g.fillRect(Math.round(nx),Math.round(ny),2,1)}}
   else if(f.k==='t'){const p=f.t/f.d,x=f.x0+(f.x-f.x0)*p,y=f.y0+(f.y-f.y0)*p-Math.sin(p*Math.PI)*12;g.fillStyle='#111';g.fillRect(Math.round(x)-2,Math.round(y)-2,5,5);g.fillStyle=f.c;g.fillRect(Math.round(x)-1,Math.round(y)-1,3,3)}
   else if(f.k==='n'){g.font='bold 8px sans-serif';g.textAlign='center';g.globalAlpha=Math.min(1,f.t*2.2);g.fillStyle='#000';g.fillText(f.s,Math.round(f.x)+1,Math.round(f.y)+1);g.fillStyle=f.c;g.fillText(f.s,Math.round(f.x),Math.round(f.y));g.globalAlpha=1;g.textAlign='left'}}
  /* player state rings: block shield + stealth crouch */
  if(this.blk>0&&!Pl.veh){const dv=this.aimV();g.fillStyle=this.blkT<.22?'#ffe27a':'#9fd4ff';g.globalAlpha=.8;for(let i=-4;i<=4;i++){g.fillRect(Math.round(Pl.x+dv[0]*9-dv[1]*i*1.6),Math.round(Pl.y-8+dv[1]*9+dv[0]*i*1.6),2,2)}g.globalAlpha=1}
  if(this.inv>0&&this.dodge<=0&&Math.floor(this.inv*20)%2){g.fillStyle='rgba(255,255,255,.35)';g.fillRect(Math.round(Pl.x)-4,Math.round(Pl.y)-17,8,17)}
  /* NPC alert indicators + enemy health + wind-up warning */
  g.font='bold 9px sans-serif';g.textAlign='center';
  for(const d of NPC.act){if(!d.on||d.x<vx0||d.x>vx1||d.y<vy0||d.y>vy1)continue;const x=Math.round(d.x),y=Math.round(d.y)-22;
   if(d.flash>0){g.fillStyle='rgba(255,255,255,.55)';g.fillRect(x-4,y+6,8,16)}
   if(d.mode==='chase'&&d.host&&d.cd-NPC.clock<.35&&Math.hypot(d.x-Pl.x,d.y-Pl.y)<30){g.fillStyle='#ff2a2a';g.fillRect(x-1,y-14,3,7);g.fillRect(x-1,y-5,3,2)}
   if(d.mode==='down'&&d.ko){g.fillStyle='#fff';g.fillText('z z',x,y+4+Math.sin(NPC.clock*3)*1.5)}
   if(d.mhp!=null&&d.hp<d.mhp&&d.hp>0&&NPC.clock-(d.hurtT||-9)<4){const w=Math.max(0,d.hp/d.mhp*12);g.fillStyle='#000';g.fillRect(x-7,y+22,14,3);g.fillStyle=d.hp/d.mhp<.3?'#e33':'#6c6';g.fillRect(x-6,y+23,w,1)}}
  g.textAlign='left'},
 /* sprite for the new weapons, called from drawFx in player.js. bl(len,c1,c2) draws a blade along the swing angle. */
 sprite(g,h,hx,hy,a,d,bl){const id=h.id;
  if(id==='pipe'){bl(9,'#7d8896','#c4ccd6');return true}if(id==='plank'){bl(11,'#a87a44','#d1a56a');return true}
  if(id==='bottle'){bl(5,'#4fa86a','#bfeccb');return true}if(id==='brick'){g.fillStyle='#111';g.fillRect(Math.round(hx)-3,Math.round(hy)-2,6,5);g.fillStyle='#b4533a';g.fillRect(Math.round(hx)-2,Math.round(hy)-1,4,3);return true}
  if(id==='sap'){bl(5,'#4a566a','#8ea0b8');return true}if(id==='baton'){bl(9,'#222','#3a7fc8');return true}
  if(id==='crowbar'){bl(9,'#8a2a2a','#d65a5a');return true}
  if(id==='rock'){g.fillStyle='#111';g.fillRect(Math.round(hx)-2,Math.round(hy)-2,5,4);g.fillStyle='#8a8f98';g.fillRect(Math.round(hx)-1,Math.round(hy)-1,3,2);return true}
  const bx=Math.round(hx+d[0]*3),by=Math.round(hy+d[1]*3);
  if(id==='shotgun'){for(let i=-2;i<9;i++){g.fillStyle=i<4?'#6a4a2a':'#333';g.fillRect(Math.round(bx+d[0]*i)-1,Math.round(by+d[1]*i)-1,2,2)}return true}
  if(id==='taser'){g.fillStyle='#222';g.fillRect(bx-2,by-1,5,3);g.fillStyle='#6ac0ff';g.fillRect(Math.round(bx+d[0]*3)-1,Math.round(by+d[1]*3)-1,2,2);return true}
  if(id==='pepper'){g.fillStyle='#e8883a';g.fillRect(Math.round(hx)-1,Math.round(hy)-3,3,5);g.fillStyle='#fff';g.fillRect(Math.round(hx)-1,Math.round(hy)-4,3,1);return true}
  return false},
 /* ---------- HUD ---------- */
 hud(){const el=document.getElementById('wpn');if(!el)return;const h=ITEMS[heldId()],w=h&&h.dmg?h:null;let t='';
  if(w){const sp=this.spec(w),s=this.stack(w.id);let ex='';if(s){if(sp.ammo)ex=' · 🔹 '+this.mag(s,sp)+'/'+this.ammoIn(sp.ammo);if(sp.du){const du=this.du(s,sp);ex+=' · '+(sp.cat==='nonlethal'&&sp.du<30?'⚡ ':'🔧 ')+du+'/'+sp.du}}
   t=w.i+' '+w.n+ex}else t='👊 Fists';
  if(this.blk>0)t+='  🛡 BLOCK';else if(this.blkCool>0)t+='  🛡 …';
  if(t!==this._hud){this._hud=t;el.textContent=t}
  const sl=document.getElementById('stl');if(sl){const r=Stealth.status();if(r.t!==sl._t){sl._t=r.t;sl.textContent=r.t;sl.style.color=r.c}const nm=document.getElementById('stlb');if(nm){const w=Math.round(Math.min(100,Stealth.noiseR()/1.6));if(nm._w!==w){nm._w=w;nm.style.width=w+'%'}}}},
 /* inventory inspect text */
 info(id,s){const it=ITEMS[id],sp=WPN[id];if(!sp)return '';let t='\n'+(sp.cat==='nonlethal'?'Non-lethal':sp.cat==='ranged'?'Ranged':sp.cat==='improvised'?'Improvised':'Melee')+' · Damage '+it.dmg+' · Speed '+(1/it.cd).toFixed(1)+'/s · Range '+sp.rng+(sp.mag?' · Mag '+sp.mag:'')+(sp.ammo?' · Ammo: '+ITEMS[sp.ammo].n:'')+(sp.du?' · Durability '+(s&&s.du!=null?s.du:sp.du)+'/'+sp.du:'')+' · Noise '+(sp.noise<20?'silent':sp.noise<80?'low':sp.noise<200?'medium':'LOUD');return t}};
