'use strict';
/* ===== vehicle HUD: name, speed, gear, fuel + condition bars, warnings, controls. Walking UI is hidden while driving. ===== */
const VH=document.createElement('div');VH.id='vh';VH.style.cssText='position:fixed;left:14px;bottom:14px;background:rgba(10,12,16,.78);color:#fff;font:bold 12px monospace;padding:8px 14px;border:2px solid rgba(255,255,255,.25);border-radius:4px;display:none;z-index:6;pointer-events:none;min-width:290px;text-align:center';document.body.appendChild(VH);
const VHs=document.createElement('style');VHs.textContent='body.driving #hb,body.driving #hn,body.driving #wpn,body.driving #stlw{display:none!important}#vh .vb{height:7px;background:#222;border:1px solid #555;margin:2px 0 4px}#vh .vb i{display:block;height:100%}#vh .vw{color:#ff6a50;animation:vhb .6s steps(2) infinite}@keyframes vhb{50%{opacity:.3}}#vh .vs{font-size:26px;line-height:28px}#vh .vc{opacity:.65;font-weight:normal;font-size:11px;margin-top:3px}';(document.head||document.body).appendChild(VHs);
let _vhs='';
function vehHud(){const on=!!(Pl.veh&&state==='play');document.body.classList.toggle('driving',on);if(!on){if(_vhs){VH.style.display='none';_vhs=''}return}
 const o=Pl.veh,t=Veh.t(o),kmh=Math.abs(o.spd*.6|0),r=Math.min(1,Math.abs(o.spd)/t.top),gear=o.spd<-4?'R':kmh<2?'N':Math.min(t.cls==='bus'||t.cls==='truck'?4:5,1+Math.floor(r*(t.cls==='bus'||t.cls==='truck'?4:5))),fp=Math.max(0,Math.min(100,Math.round(o.fuel/t.fuel*100))),cp=Math.max(0,Math.min(100,Math.round(o.hp/t.hp*100)));
 const w=[];if(o.fuel<=0)w.push('⛽ OUT OF FUEL');else if(o.fuel<t.fuel*.04)w.push('⛽ ENGINE SPUTTERING');else if(fp<25)w.push('⛽ LOW FUEL');if(cp<=0)w.push('💥 DESTROYED');else if(cp<25)w.push('🔥 ENGINE CRITICAL');else if(cp<50)w.push('⚠ HEAVY DAMAGE');
 const col=p=>p>50?'#5c5':p>25?'#ec3':'#e44',cl=Cfg.drv==='classic';
 const h='<div>'+(o.own?'★ ':'')+t.n+(o.plate?' <span style="opacity:.6">'+o.plate+'</span>':'')+'</div><div class="vs">'+kmh+' <small style="font-size:11px">km/h</small> · '+gear+'</div>'
  +'<div style="text-align:left">'+(t.ft==='electric'?'🔋 ':'⛽ ')+Fuel.info(o)+'</div><div class="vb"><i style="width:'+fp+'%;background:'+col(fp)+'"></i></div><div style="text-align:left">🔧 Condition '+cp+'%</div><div class="vb"><i style="width:'+cp+'%;background:'+col(cp)+'"></i></div>'
  +(w.length?'<div class="vw">'+w.join(' · ')+'</div>':'')+'<div class="vc">'+(cl?'W gas · S brake · A/D steer':'WASD drive')+' · Space brake · H horn · R refuel · E exit</div>';
 if(h!==_vhs){VH.innerHTML=h;_vhs=h}VH.style.display='block'}
/* horn: H while driving. People in front of the car get out of the way. */
addEventListener('keydown',e=>{if(e.code!=='KeyH'||!Pl.veh||state!=='play'||e.repeat)return;const o=Pl.veh;if(typeof Aud!=='undefined')Aud.horn(o);const ax=Math.cos(o.ang||0),ay=Math.sin(o.ang||0);
 for(const d of NPC.act)if(d.mode!=='down'&&d.mode!=='talk'){const dx=d.x-o.x,dy=d.y-o.y,dd=Math.hypot(dx,dy);if(dd<110&&(dx*ax+dy*ay)/(dd||1)>.3)NPC.scare(d,o.x,o.y,'😠')}});
