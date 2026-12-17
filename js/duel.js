'use strict';
/* ===== DUEL: a turn-based fight =====
   Your turn: pick a move (Punch / Kick / Haymaker) and where to hit (Head / Body / Legs). Riskier moves hit harder but miss more.
   Their turn: they wind up, and you get a short window to dodge with SPACE. Too early or too late and it lands.
   Duel.start({name,hp,dmg:[min,max],win,lose,flee}) pauses the game while it runs. Your real HP is used and written back at the end (never below 10).
   Nothing here is saved. */
const Duel={on:false,iv:null,o:null,ph:'',eh:0,ehm:0,ph0:0,php:0,t:0,att:null,busy:0,mv:null,log:'',last:0,
 MV:[['Punch','1',.92,[7,10]],['Kick','2',.78,[11,15]],['Haymaker','3',.55,[19,25]]],
 AR:[['Head','Q',-.12,1.3],['Body','W',0,1],['Legs','E',.08,.85]],
 start(o){if(this.on)return;this.on=true;this.o=o;this.ehm=this.eh=o.hp||30;this.php=PD.hp;this.ph0=PD.hp;this.busy=0;this.mv=null;this.log='';this.ph='pick';this.last=Date.now();
  try{for(const k in K)K[k]=false}catch(e){}this.prevState=state;state='scene';this.build();this.draw();this.iv=setInterval(()=>this.step(),33)},
 build(){const e=document.createElement('div');e.id='duel';e.style.cssText='position:fixed;inset:0;background:rgba(6,8,12,.86);z-index:60;display:flex;align-items:center;justify-content:center;font-family:monospace;color:#e6ecf5';
  e.innerHTML='<div style="background:#12161e;border:3px solid #8a9098;padding:16px 20px;width:min(560px,95vw);box-sizing:border-box;text-align:center"><div style="font-weight:bold;font-size:16px;letter-spacing:1px">👊 FIGHT: '+this.o.name+'</div>'+
   '<div style="display:flex;justify-content:space-between;gap:14px;margin:10px 0;font-size:12px"><div style="flex:1;text-align:left">YOU <b id="dpt"></b><div style="height:12px;background:#222;border:2px solid #55657d"><div id="dpb" style="height:100%;background:#5c5"></div></div></div><div style="flex:1;text-align:left">'+this.o.name.toUpperCase()+' <b id="det"></b><div style="height:12px;background:#222;border:2px solid #55657d"><div id="deb" style="height:100%;background:#d55"></div></div></div></div>'+
   '<div id="dst" style="font-size:44px;height:60px">🧍 ⚔ 🧍</div><div id="dbar" style="height:16px;background:#222;border:2px solid #55657d;margin:6px 0;display:none"><div id="dbf" style="height:100%;width:0;background:#e8c14a"></div></div>'+
   '<div id="dmsg" style="min-height:40px;font-size:14px;margin:6px 0"></div><div id="dctl"></div><div style="margin-top:8px;font-size:10px;color:#7f8ea3">Keys: 1 2 3 pick a move, Q W E pick where, SPACE dodges, Esc backs off (your turn only)</div></div>';
  document.body.appendChild(e)},
 msg(t,c){const m=document.getElementById('dmsg');if(m){m.textContent=t;m.style.color=c||'#e6ecf5'}},
 draw(){if(!this.on)return;const g=id=>document.getElementById(id);if(!g('dpb'))return;g('dpb').style.width=Math.max(0,this.php)+'%';g('deb').style.width=Math.max(0,this.eh/this.ehm*100)+'%';g('dpt').textContent=Math.max(0,Math.round(this.php));g('det').textContent=Math.max(0,Math.round(this.eh));
  const c=g('dctl');if(!c)return;const key=this.ph+(this.mv===null?'':this.mv);if(c._k===key)return;c._k=key;c.innerHTML='';
  const btn=(t,f)=>{const b=document.createElement('button');b.textContent=t;b.style.cssText='margin:3px;padding:7px 12px;font:bold 13px monospace;cursor:pointer';b.onclick=f;c.appendChild(b)};
  if(this.ph==='pick'){if(this.mv===null){this.MV.forEach((m,i)=>btn(m[1]+'. '+m[0]+' ('+Math.round(m[2]*100)+'%)',()=>this.pickMove(i)));btn('Back off',()=>this.flee())}
   else{this.AR.forEach((a,i)=>btn(a[1]+'. '+a[0],()=>this.hit(i)));btn('Back',()=>{this.mv=null;this.draw()})}}},
 pickMove(i){if(this.ph!=='pick'||this.busy)return;this.mv=i;this.msg(this.MV[i][0]+': where do you aim?');this.draw()},
 hit(a){if(this.ph!=='pick'||this.mv===null||this.busy)return;this.busy=1;const m=this.MV[this.mv],ar=this.AR[a],p=Math.max(.15,Math.min(.97,m[2]+ar[2])),ok=Math.random()<p,d=Math.round((m[3][0]+Math.random()*(m[3][1]-m[3][0]))*ar[3]);
  const st=document.getElementById('dst');
  if(ok){this.eh-=d;this.msg('Your '+m[0].toLowerCase()+' to the '+ar[0].toLowerCase()+' lands! -'+d,'#7be07b');if(st)st.textContent='🧍 💥 🤕'}else{this.msg('You swing at the '+ar[0].toLowerCase()+' and miss!','#e0b07b');if(st)st.textContent='🧍 💨 🧍'}
  this.mv=null;this.ph='wait';this.draw();setTimeout(()=>{if(!this.on)return;this.busy=0;this.eh<=0?this.end('win'):this.windup()},1000)},
 windup(){const w=['Head','Body','Legs'][(Math.random()*3)|0];const dm=this.o.dmg||[7,13];this.att={area:w,dur:.9+Math.random()*.7,win:.38,dmg:dm[0]+((Math.random()*(dm[1]-dm[0]+1))|0),dodged:0,early:0};this.t=0;this.ph='att';
  const st=document.getElementById('dst');if(st)st.textContent='🧍 ⏳ 😠';this.msg(this.o.name+' winds up a swing at your '+w.toLowerCase()+'...','#e8c14a');const b=document.getElementById('dbar');if(b)b.style.display='block';this.draw()},
 /* SPACE during the last part of the wind-up dodges. Earlier than that, you flinch too soon and it lands. */
 dodge(){if(this.ph!=='att'||!this.att||this.att.dodged||this.att.early)return;const a=this.att;if(this.t>=a.dur-a.win&&this.t<=a.dur+.12){a.dodged=1;this.msg('You slip it! Perfect dodge!','#7be07b');const st=document.getElementById('dst');if(st)st.textContent='🧍 ↩ 💨'}else if(this.t<a.dur-a.win){a.early=1;this.msg('Too early, you flinch...','#e07b7b')}},
 land(){const a=this.att,b=document.getElementById('dbar'),st=document.getElementById('dst');if(b)b.style.display='none';this.ph='wait';
  if(a.dodged){setTimeout(()=>{if(this.on){this.ph='pick';this.mv=null;this.msg('Your turn.');if(st)st.textContent='🧍 ⚔ 🧍';this.draw()}},900);return}
  this.php-=a.dmg;this.msg(this.o.name+' hits your '+a.area.toLowerCase()+'! -'+a.dmg,'#e07b7b');if(st)st.textContent='😵 💥 🧍';this.draw();
  setTimeout(()=>{if(!this.on)return;if(this.php<=0)this.end('lose');else{this.ph='pick';this.mv=null;this.msg('Your turn.');const s=document.getElementById('dst');if(s)s.textContent='🧍 ⚔ 🧍';this.draw()}},1000)},
 step(){const n=Date.now(),dt=Math.min(.05,(n-this.last)/1000);this.last=n;if(this.ph==='att'&&this.att){this.t+=dt;const a=this.att,f=document.getElementById('dbf');
   if(f){f.style.width=Math.min(100,this.t/a.dur*100)+'%';const inWin=!a.dodged&&!a.early&&this.t>=a.dur-a.win;f.style.background=a.dodged?'#7be07b':inWin?'#ff5a5a':'#e8c14a';if(inWin&&!a.dodged)this.msg('DODGE NOW! (SPACE)','#ff8a8a')}
   if(this.t>=a.dur+.12)this.land()}},
 flee(){if(this.ph!=='pick'||this.busy)return;this.end('flee')},
 end(r){const o=this.o;this.close();PD.hp=Math.max(10,Math.min(PD.max,this.php>0?this.php:10));try{hudBars&&0}catch(e){}if(o)try{(o[r]||(()=>{}))()}catch(e){console.warn('duel',e)}},
 close(){this.on=false;if(this.iv)clearInterval(this.iv);this.iv=null;const e=document.getElementById('duel');if(e)e.remove();if(state==='scene'){state='play';show('play')}}};
addEventListener('keydown',e=>{if(!Duel.on)return;e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;const c=e.code;
 if(c==='Space')Duel.dodge();else if(Duel.ph==='pick'){if(Duel.mv===null){if(c==='Digit1')Duel.pickMove(0);else if(c==='Digit2')Duel.pickMove(1);else if(c==='Digit3')Duel.pickMove(2);else if(c==='Escape')Duel.flee()}else{if(c==='KeyQ')Duel.hit(0);else if(c==='KeyW')Duel.hit(1);else if(c==='KeyE')Duel.hit(2);else if(c==='Escape'){Duel.mv=null;Duel.draw()}}}},true);
addEventListener('keyup',e=>{if(Duel.on)e.stopImmediatePropagation()},true);
