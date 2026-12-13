'use strict';
/* ===== CELLS: the holding cell (waiting for court) and solitary confinement are real rooms, not a loading bar =====
   You are locked in a cell inside the police station / prison. Time runs much faster there (so you reach court sooner),
   with a countdown on screen. On the bunk you can lie down to make it go faster still. Nothing here is saved:
   you cannot save while locked in (the game already refuses to save in custody). */
const Cell={on:false,kind:'',left:0,K:1,fast:0,label:'',done:null,c:null,
 /* start: kind 'hold' (police station, until the hearing) or 'solitary' (prison cell, dark, doors locked) */
 begin(o){this.on=true;this.kind=o.kind;this.left=Math.max(.2,o.hours);this.K=Math.max(o.kind==='solitary'?.3:.5,this.left/25);this.fast=0;this.label=o.label||'CELL';this.done=o.done||null;this.t0=this.left;this.pt=Env.t;
  try{Legal.hide(false)}catch(e){}state='play';try{show('play')}catch(e){}
  if(o.b){Legal.enterB(o.b,o.spot[0],o.spot[1]);Pl.face='d';Pl.vx=Pl.vy=0}
  if(o.kind==='solitary'){this.dark=1;try{Int.lit=false}catch(e){}}
  toast(o.kind==='solitary'?'🔒 Solitary confinement. The cell door is locked and the lights are off.':'🔒 You are locked in a holding cell until your hearing. Time passes faster in here.');
  setTimeout(()=>toast('Press E on the bunk to lie down: time passes even faster.'),2500);this.hud()},
 /* the player's own prison cell (solitary) */
 solitary(h,after){if(this.on)return;const b=Prison.bld&&Prison.bld();if(!b||!Prison.on){Legal.skip(h,'🔒 Solitary confinement',()=>{after&&after();Legal.hide()});return}
  const sp=Prison.spot?Prison.spot('cell'):[30,78];this.begin({kind:'solitary',hours:h,label:'SOLITARY CONFINEMENT',b:Pl.in===b?null:b,spot:sp,done:()=>{after&&after();try{Prison.sync()}catch(e){}}});
  if(Pl.in===b){Pl.x=sp[0];Pl.y=sp[1];Pl.vx=Pl.vy=0;Cam.snap=true}this.lock()},
 /* keep the cell door shut and the lights off while locked in */
 lock(){if(this.kind!=='solitary')return;try{for(const o of Int.o)if(o.k==='cbar'&&o.cell===Prison.cell)o.open=false;Int.lit=false}catch(e){}},
 /* a guard slides a meal tray into the cell, in front of you: solitary means eating alone */
 meal(){try{for(let i=Int.o.length-1;i>=0;i--)if(Int.o[i].k==='ctray')Int.o.splice(i,1);const d={u:[0,-1],d:[0,1],l:[-1,0],r:[1,0]}[Pl.face]||[0,1];let best=null;for(const k of[18,14,22,10,26]){for(const[dx,dy]of[[d[0]*k,d[1]*k],[d[0]*k,d[1]*k+10],[-d[0]*k,-d[1]*k],[0,14],[0,-14],[14,0],[-14,0]]){const x=Pl.x+dx-8,y=Pl.y+dy-5;if(!Int.hit(x,y,16,10)){best=[x,y];break}}if(best)break}if(!best)best=[Pl.x-8,Pl.y+6];Int.o.push({k:'ctray',x:best[0],y:best[1],w:16,h:10,s:0});toast('🍽 A guard slides a meal tray through the slot, right in front of you. You eat alone.')}catch(e){console.warn('cell meal',e)}},
 eat(o){try{const i=Int.o.indexOf(o);if(i>=0)Int.o.splice(i,1);PD.hp=Math.min(PD.max,PD.hp+25);PD.st=Math.min(PD.smax,PD.st+30);try{Surv.feed(45,30)}catch(e){}toast('You eat alone in silence. +25 HP, +30 stamina.')}catch(e){console.warn(e)}},
 toggle(){this.fast=this.fast?0:1;toast(this.fast?'You lie down on the bunk. Time passes much faster.':'You get up.')},
 tick(dt){if(!this.on)return;if(state!=='play'){return}if(!Pl.in&&this.kind==='hold'){/* never lose the cell: put the player back inside */}
  this.lock();const k=this.K*(this.fast?4:1),dh=Math.min(this.left,dt*k);try{Legal.adv(dh)}catch(e){}this.left-=dh;
  if(this.fast){PD.hp=Math.min(PD.max,PD.hp+dt*1.5);PD.st=Math.min(PD.smax,PD.st+dt*3)}
  if(this.kind==='solitary'){const t=Env.t,p=this.pt==null?t:this.pt;for(const h of[7,12,18]){const crossed=p<=t?(p<h&&h<=t):(p<h||h<=t);if(crossed)this.meal()}this.pt=t}
  this.hud();if(this.left<=.0005)this.end()},
 end(){this.on=false;this.fast=0;this.dark=0;try{Int.lit=true;for(let i=Int.o.length-1;i>=0;i--)if(Int.o[i].k==='ctray')Int.o.splice(i,1)}catch(e){}this.hud();const d=this.done;this.done=null;toast(this.kind==='solitary'?'The cell door opens. You are let out of solitary.':'A guard unlocks the cell: it is time for your hearing.');if(d)setTimeout(d,700)},
 hud(){let e=document.getElementById('cellhud');if(!this.on){if(e)e.style.display='none';return}
  if(!e){e=document.createElement('div');e.id='cellhud';e.style.cssText='position:fixed;left:50%;top:48px;transform:translateX(-50%);background:rgba(10,12,16,.86);color:#fff;font:bold 12px monospace;padding:7px 16px;border:2px solid #8a9098;z-index:6;pointer-events:none;text-align:center;min-width:320px';document.body.appendChild(e)}
  const p=Math.min(100,Math.round((1-this.left/this.t0)*100)),sp=(this.K*(this.fast?4:1)/.05).toFixed(0),k=Legal.fh(this.left)+'|'+p+'|'+sp+'|'+this.fast;if(k===this._k)return;this._k=k;
  e.style.display=state==='play'||state==='dlg'?'block':'none';
  e.innerHTML='🔒 '+this.label+'<div style="font-weight:normal;font-size:11px;margin-top:2px">'+(this.kind==='solitary'?'Time left in solitary (meals at 7:00, 12:00 and 18:00): ':'Hearing in: ')+'<b>'+Legal.fh(this.left)+'</b> · time passes <b>'+sp+'×</b> faster'+(this.fast?' (lying down)':'')+'</div><div style="margin-top:4px;width:300px;height:6px;background:#222;border:1px solid #55657d;display:inline-block"><i style="display:block;height:100%;width:'+p+'%;background:#e8c14a"></i></div>'}};
/* the bunk in the police cells */
/* the meal tray in solitary */
IO.ctray=(g,o,t)=>{IO.tray(g,o,t);Q(g,'rgba(255,255,255,.35)',o.x+4+Math.round(Math.sin(t*3)*2),o.y-4-Math.round((t*8)%4),2,3)};
IA.ctray=o=>Cell.on?{n:'Meal tray',a:[E_('Eat your meal alone',()=>Cell.eat(o))]}:null;
IA.cbed=o=>Cell.on?{n:'Bunk',a:[E_(Cell.fast?'Get up':'Lie down (time passes faster)',()=>Cell.toggle())]}:null;
/* run every frame while the game is being played */
{const ou=Legal.update;Legal.update=function(dt){try{Cell.tick(dt)}catch(e){console.warn('cell',e)}return ou.apply(this,arguments)}}
/* the cell door really is locked: you cannot walk out through the door */
{const ox=Int.exit;Int.exit=function(){if(Cell.on){toast('The cell door is locked.');return}return ox.apply(this,arguments)}}
/* in solitary the prison's daily routine (lights out, wake-up, meals, yard) is paused: you are alone in your cell */
{const ot=Prison.tick;Prison.tick=function(dt){if(Cell.on&&Cell.kind==='solitary'){try{Prison.hud()}catch(e){}return}return ot.apply(this,arguments)}}
/* the holding cell: wait here for the hearing instead of a loading bar */
{const orr=Legal.remand;Legal.remand=function(c){const pb=World.blds.find(b=>b.leg==='police'&&b.dc!=null);if(!pb)return orr.apply(this,arguments);c.status='custody';this.cust='remand';this.credit=0;const hrs=Math.max(.5,c.hear-absT());Cell.begin({kind:'hold',hours:hrs,label:'HOLDING CELL',b:pb,spot:[30,80],done:()=>this.toCourt(c)})}}
