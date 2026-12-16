'use strict';
/* ===== STEALTH: crouching, noise, light, hiding, per-NPC awareness (Unaware > Suspicious > Alert > Searching > Engaged > Calm),
   plus the wrappers that connect combat and detection to the EXISTING NPC reactions and the existing heat / wanted system. ===== */
const HIDE_K={bush:1,crate:1,barrel:1,pine:1,tent:1};
const Stealth={on:false,crouch:false,_burst:0,hid:null,hidden:false,lit:false,engaged:0,seenT:0,top:null,_st:null,lamp:0,
 init(){this.on=false;this.crouch=false;this._burst=0;this.hid=null;this.hidden=false;this.engaged=0;this.top=null;this.lit=false;Pl.crouch=false},
 toggle(){if(Pl.veh||Pl.sit)return;this.crouch=!this.crouch;Pl.crouch=this.crouch;toast(this.crouch?'Crouching – quieter and harder to spot':'Standing')},
 burst(r){if(r>this._burst)this._burst=r},
 /* radius within which NPCs can hear the player right now */
 noiseR(){if(Pl.veh)return Math.min(150,60+Math.abs(Pl.veh.spd||0)*.6);const mv=!!Pl.moving&&(Math.abs(Pl.vx)+Math.abs(Pl.vy)>8);let r=mv?(Pl.run?150:this.crouch?22:70):(this.crouch?0:10);if(Cmb.blk>0)r=Math.min(r,30);return Math.max(r,this._burst)},
 /* visibility range of the player: shrinks at night, in cover, crouching */
 range(){let r=190;const n=typeof Env!=='undefined'?Env.night||0:0;if(n>.05&&!this.lit&&!Pl.light)r*=1-.55*n;else if(Pl.light&&n>.05)r*=1.15;
  if(this.crouch)r*=.62;if(Pl.run)r*=1.25;if(this.hidden)r*=.3;if(Pl.veh)r*=.95;return r},
 scanCover(){let lit=false,hid=null,bd=999;for(const o of nearby()){if(o.k==='lamp'||o.k==='tlight'){if(Math.hypot(o.x-Pl.x,o.y-Pl.y)<95)lit=true}
   if(HIDE_K[o.k]){const q=Math.hypot(o.x-Pl.x,o.y-3-Pl.y);if(q<18&&q<bd){bd=q;hid=o}}}
  /* shop windows & building doors give some light too */
  this.lit=lit;this.hid=hid;this.hidden=!!(hid&&this.crouch&&!Pl.moving||hid&&this.crouch&&!Pl.run)},
 /* can this NPC see a point (cone + line of sight, ignoring light)? Used for witnesses */
 sees(d,x,y,maxR){const dx=x-d.x,dy=y-(d.y-6),q=Math.hypot(dx,dy);if(q>(maxR||260))return false;if(q<22)return true;const fd=DIR[d.face]||[0,1],cos=(dx*fd[0]+dy*fd[1])/q;if(cos<-.1)return false;return los(d.x,d.y-6,x,y,3)},
 sens(d){let s=1;const T=d.type,p=d.pers;if(T==='police'||T==='guard')s=1.35;else if(T==='crim')s=1.15;else if(p==='lazy')s=.7;else if(p==='suspicious')s=1.2;else if(p==='nervous')s=1.1;
  if(typeof Fac!=='undefined'&&Fac.on&&d.fac){const r=Fac.rep(d.fac);if(r>40)s*=.45;else if(r<-40)s*=1.3}return s},
 /* real alert stage for an NPC */
 state(d){const a=d.aw||0;if(!this.on)return null;if(d.mode==='down')return null;
  if(d.calmT>0)return{n:'Calm',ic:'😌',c:'#7ee07e',k:0};
  if(a>=100)return{n:'Engaged',ic:'‼',c:'#ff3b3b',k:4};
  if(a>=45)return d.seeing?{n:'Alert',ic:'!',c:'#ff9a2e',k:2}:{n:'Searching',ic:'?',c:'#e8c14a',k:3};
  if(a>=12)return{n:'Suspicious',ic:'?',c:'#ffe27a',k:1};return null},
 /* the existing NPC.prox() only fires once the NPC is genuinely aware of the player */
 gate(d){if(!this.on)return false;return(d.aw||0)<45},
 /* loud event: NPCs hear it (walls dampen it). lure => they walk over to investigate */
 noise(x,y,r,kind){for(const d of NPC.act){if(d.mode==='down'||d.mode==='talk')continue;let q=Math.hypot(d.x-x,d.y-6-y);if(q>r)continue;if(!los(x,y,d.x,d.y-6,3))q*=1.7;if(q>r)continue;
   d.aw=Math.max(d.aw||0,kind==='lure'?20:16+(1-q/r)*28);d.hx=x;d.hy=y;d.hearT=NPC.clock;
   if(kind==='lure'&&d.mode==='norm'&&Cmb.brv(d)>=1){NPC.toward(d,x,y,'❓',9,26);d.lured=1}}},
 door(){if(Pl.crouch){return}this.burst(60)},
 /* top-level status for the HUD */
 status(){if(Pl.veh)return{t:'🚗 In vehicle',c:'#9aa7b8'};if(!this.on)return{t:this.crouch?'🥷 Crouching':'👁 Unseen',c:'#9aa7b8'};
  const k=this.top?this.top.k:0;if(k>=4)return{t:'‼ SPOTTED',c:'#ff3b3b'};if(k===3)return{t:'🔍 SEARCHING',c:'#e8c14a'};if(k===2)return{t:'❗ ALERT',c:'#ff9a2e'};if(k===1)return{t:'❓ SUSPICIOUS',c:'#ffe27a'};
  if(this.hidden)return{t:'🌿 HIDDEN',c:'#7ee07e'};return{t:this.crouch?'🥷 Sneaking – unseen':'👁 Unseen',c:'#9fd4ff'}},
 update(dt){if(Pl.in){this.top=null;return}this.on=true;this._burst=Math.max(0,this._burst-260*dt);this.scanCover();const cl=NPC.clock,R=this.range(),nr=this.noiseR();let top=null;
  if(this.crouch&&(Pl.veh||Pl.sit)){this.crouch=false;Pl.crouch=false}
  for(const d of NPC.act){if(!d.on)continue;
   if(d.calmT>0)d.calmT-=dt;
   if(d.mode==='down'){d.aw=0;d.peak=0;d.seeing=false;continue}
   const dx=Pl.x-d.x,dy=Pl.y-6-(d.y-6),q=Math.hypot(dx,dy);
   if(q>300){if(d.aw>0)d.aw=Math.max(0,d.aw-20*dt);d.seeing=false;continue}
   const sn=this.sens(d),rg=R*sn,fd=DIR[d.face]||[0,1],cos=q<1?1:(dx*fd[0]+dy*fd[1])/q;let sight=cos>.5?1:cos>-.1?.45:0;if(q<26)sight=1;
   const vis=q<rg&&sight>0&&los(d.x,d.y-6,Pl.x,Pl.y-6,4)&&!(this.hidden&&q>30);let gain=0;
   if(vis){gain+=sight*(1-q/rg)*70*sn;if(q<26)gain+=40;d.lkx=Pl.x;d.lky=Pl.y;d.seenT=cl}
   if(nr>0){const eq=los(d.x,d.y-6,Pl.x,Pl.y-6,3)?q:q*1.7;if(eq<nr){gain+=(1-eq/nr)*(Pl.run?60:40);d.hx=Pl.x;d.hy=Pl.y;d.hearT=cl}}
   d.seeing=vis;const old=d.aw||0;
   if(gain>0)d.aw=Math.min(100,old+gain*dt);else d.aw=Math.max(0,old-dt*(old>=100?6:old>=45?9:12));
   /* hold engaged while a chaser can still see you */
   if(d.mode==='chase'&&vis)d.aw=100;
   const a=d.aw;if(a>(d.peak||0))d.peak=a;
   /* stage transitions (act once on the way up) */
   if(old<12&&a>=12){if(d.mode==='norm'){NPC.look(d,d.hx!=null&&!vis?d.hx:Pl.x,d.hy!=null&&!vis?d.hy:Pl.y);d.em='❓';d.emt=1.4}void 0}
   if(old<45&&a>=45){if(d.mode==='norm'||d.mode==='watch'){NPC.toward(d,d.lkx!=null?d.lkx:(d.hx||Pl.x),d.lky!=null?d.lky:(d.hy||Pl.y),'❗',9,34)}void 0}
   if(old<100&&a>=100){d.em='‼';d.emt=1.6;void 0;if(this.hostileType(d)){this.engaged++;this.seenT=cl}NPC.prox(d)}
   /* lost the player after being alert: they search the last known position, then calm down */
   if(old>=45&&a<45&&d.mode==='norm'&&d.lkx!=null){NPC.toward(d,d.lkx,d.lky,'🔍',7,24)}
   if(old>=12&&a<12&&(d.peak||0)>=45){d.calmT=2.5;d.peak=0;if(d.mode==='norm'){d.em='😌';d.emt=1.5}}else if(a<12&&old<12)d.peak=0;
   if(d.mode==='chase'&&!vis&&cl-(d.seenT||0)>9&&a<45){d.mode='norm';d.host=0;d.goal=null;d.mug=0;d.warn=0;d.em='🔍';d.emt=1.5;d.wt=2}
   const stt=this.state(d);if(stt&&(!top||stt.k>top.k))top=stt}
  if(!Pl.veh&&top&&top.k===4&&(!this.top||this.top.k!==4)&&Sfx.level('spot'))Cmb.sfx('spot');
  this.top=top},
 hostileType(d){const T=d.type;if(T==='police'||T==='guard'||T==='crim')return true;if(typeof Fac!=='undefined'&&Fac.on&&d.fac&&Fac.rep(d.fac)<-20)return true;return false},
 /* how many hostile NPCs are currently aware (for missions) */
 aware(){let n=0;for(const d of NPC.act)if(d.on&&d.mode!=='down'&&(d.aw||0)>=100&&this.hostileType(d))n++;return n}};
/* ---------- wrap the existing NPC code (no rewrite) ---------- */
(function(){
 const oh=NPC.hurt;NPC.hurt=function(d,dmg,o){o=o||{};if(d.mhp==null)d.mhp=Math.max(d.hp,60);const rp=PD.rep,wasDown=d.mode==='down';
  if(o.nl&&!wasDown&&d.hp-dmg<=0)dmg=Math.max(0,d.hp-1);   /* non-lethal never kills: knocks out instead */
  oh.call(NPC,d,dmg);
  if((o.nl||o.stunT)&&!wasDown&&d.type!=='crim')PD.rep=Math.min(100,PD.rep+4);void rp;
  if(Stealth.on){d.aw=Math.max(d.aw||0,60);d.lkx=Pl.x;d.lky=Pl.y}
  Cmb.afterHurt(d,o)};
 /* crimes are only noticed by NPCs that can SEE them; others only hear (shots stay audible) */
 const oe=NPC.emit;NPC.emit=function(k,x,y,r,crime,skip){if(!Stealth.on||!crime||k==='shot')return oe.call(NPC,k,x,y,r,crime,skip);
  for(const d of this.act)if(d!==skip){const dd=Math.hypot(d.x-x,d.y-y);if(dd<r){if(Stealth.sees(d,x,y,r)||dd<30)this.react(d,k,x,y,dd,crime);else if(d.mode==='norm'||d.mode==='watch'){d.aw=Math.max(d.aw||0,18);d.hx=x;d.hy=y;this.look(d,x,y);d.em='❓';d.emt=1.5}}}};
 /* stunned/knocked-out NPCs wake up with their health intact and stop fighting */
 const oa=NPC.ai;NPC.ai=function(d,dt,lite){const was=d.mode==='down',h=d.hp;oa.call(NPC,d,dt,lite);if(was&&d.mode!=='down'&&d.stn){d.hp=d.hpS||h;d.stn=0;d.ko=0;d.aw=0;d.peak=0;d.host=0;d.em='😠';d.emt=1.5;if(d.mhp&&Cmb.brv(d)<2)NPC.scare(d,Pl.x,Pl.y,'😨')}else if(was&&d.mode!=='down')d.ko=0};
})();
