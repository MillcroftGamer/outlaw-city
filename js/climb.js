'use strict';
/* ===== CLIMB THE FENCE: the prison escape is a timing minigame =====
   A marker sweeps along a bar. Press SPACE (or click the button) while it is inside the green. Three good timings get you over
   the fence; the first miss and the guards catch you (extra sentence + solitary, as before). Fitness, a tip from an inmate and
   working make the green wider. Esc lets go and climbs back down (nothing happens). Nothing here is saved. */
const Climb={on:false,n:0,need:3,busy:0,t:0,zs:.3,zw:.3,o:null,iv:null,last:0,
 start(o){if(this.on)return;this.on=true;this.o=o;/* o.freeze: the world stops while you play (lock picking), so nobody can catch you mid-game */if(o.freeze&&state==='play'){this.fz=1;state='scene'}else this.fz=0;this.n=0;this.busy=0;try{for(const k in K)K[k]=false}catch(e){}this.zone();this.t=0;this.last=Date.now();this.build();this.draw();this.iv=setInterval(()=>this.step(),16)},
 zone(){this.zw=this.o.w;this.zs=.08+Math.random()*(.84-this.zw);this.t=0},
 /* the marker gets faster with every grip */
 v(){return[1.0,1.3,1.7][this.n]||1.7},
 cur(){const p=(this.t*this.v())%2;return p<1?p:2-p},
 step(){const now=Date.now();this.t+=Math.min(.05,(now-this.last)/1000);this.last=now;this.draw()},
 press(){if(!this.on||this.busy)return;const p=this.cur(),ok=p>=this.zs&&p<=this.zs+this.zw;
  if(ok){this.n++;if(this.n>=this.need){this.busy=1;this.msg(this.x('win','You haul yourself over the top!'),'#7be07b');this.draw();setTimeout(()=>this.finish(true),1000)}else{this.msg(this.x('grip','Solid grip!')+' ('+this.n+' of '+this.need+')','#7be07b');this.zone()}}
  else{this.busy=1;this.msg(this.x('fail','Your hand slips! A guard shouts: "HEY! GET DOWN!"'),'#e07b7b');this.draw();setTimeout(()=>this.finish(false),1100)}},
 x(k,d){const o=this.o&&this.o.x;return o&&o[k]!=null?o[k]:d},
 cancel(){if(!this.on||this.busy)return;this.close();toast(this.x('cancel','You climb back down before anyone notices.'))},
 finish(win){const o=this.o;this.close();if(o)try{win?o.win():o.fail()}catch(e){console.warn('climb',e)}},
 close(){this.on=false;if(this.fz){this.fz=0;if(state==='scene'){state='play';try{show('play')}catch(e){}}}if(this.iv)clearInterval(this.iv);this.iv=null;const e=document.getElementById('climb');if(e)e.remove()},
 msg(t,c){const m=document.getElementById('climbm');if(m){m.textContent=t;m.style.color=c||'#fff'}},
 build(){const e=document.createElement('div');e.id='climb';e.style.cssText='position:fixed;inset:0;background:rgba(6,8,12,.78);z-index:60;display:flex;align-items:center;justify-content:center;font-family:monospace;color:#fff;user-select:none';
  e.innerHTML='<div style="background:#12161e;border:3px solid #8a9098;padding:16px 20px;width:min(520px,94vw);box-sizing:border-box;text-align:center">'+
   '<div style="font-weight:bold;font-size:16px;letter-spacing:1px">'+this.x('title','🧗 CLIMB THE FENCE')+'</div>'+
   '<div style="font-size:12px;color:#9fb0c8;margin:4px 0 10px">'+this.x('help','Press <b>SPACE</b> (or click GRIP) while the marker is in the <b style="color:#7be07b">green</b>. Get all '+this.need+' grips to escape. One slip and the guards catch you.')+'</div>'+
   '<div style="display:flex;gap:14px;align-items:stretch">'+
   '<div id="climbf" style="position:relative;width:96px;height:150px;border:2px solid #55657d;background:repeating-linear-gradient(90deg,#5a6068 0 2px,transparent 2px 12px),repeating-linear-gradient(0deg,#5a6068 0 2px,transparent 2px 12px),#1a2030;overflow:hidden"><div id="climbp" style="position:absolute;left:36px;font-size:26px;line-height:1;transition:bottom .25s">'+this.x('icon','🧗')+'</div><div style="position:absolute;top:0;left:0;right:0;height:6px;background:#8a9098"></div></div>'+
   '<div style="flex:1;display:flex;flex-direction:column;justify-content:center"><div id="climbr" style="font-size:20px;letter-spacing:6px;margin-bottom:10px"></div>'+
   '<div style="position:relative;height:30px;background:#222;border:2px solid #55657d"><div id="climbz" style="position:absolute;top:0;bottom:0;background:#3fa33f;border-left:2px solid #7be07b;border-right:2px solid #7be07b"></div><div id="climbk" style="position:absolute;top:-3px;bottom:-3px;width:5px;background:#fff;box-shadow:0 0 6px #fff"></div></div>'+
   '<button id="climbb" style="margin-top:10px;padding:8px;font:bold 13px monospace;cursor:pointer">'+this.x('btn','GRIP (SPACE)')+'</button></div></div>'+
   '<div id="climbm" style="margin-top:10px;min-height:16px;font-size:13px">Get ready...</div>'+
   '<div style="margin-top:6px;font-size:10px;color:#7f8ea3">'+this.x('esc','Esc: let go and climb back down')+'</div></div>';
  document.body.appendChild(e);document.getElementById('climbb').onclick=()=>Climb.press()},
 draw(){if(!this.on)return;const z=document.getElementById('climbz'),k=document.getElementById('climbk'),r=document.getElementById('climbr'),p=document.getElementById('climbp');if(!z)return;
  z.style.left=(this.zs*100)+'%';z.style.width=(this.zw*100)+'%';k.style.left='calc('+(this.cur()*100)+'% - 2px)';
  let s='';for(let i=0;i<this.need;i++)s+=i<this.n?'●':'○';r.textContent=s;p.style.bottom=(4+this.n/this.need*100)+'px'}};
/* while climbing, the keyboard belongs to the minigame */
addEventListener('keydown',e=>{if(!Climb.on)return;e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;if(e.code==='Space'||e.code==='Enter'||e.code==='KeyE'||e.code==='KeyR')Climb.press();else if(e.code==='Escape')Climb.cancel()},true);
addEventListener('keyup',e=>{if(Climb.on)e.stopImmediatePropagation()},true);
/* the fence: the old dice roll is replaced by the minigame. Winning runs the old "you made it" branch, losing runs the old "you were caught" branch (extra time + solitary). */
{const oe=Prison.escape;Prison.escape=function(){if(!this.on||Climb.on)return;const s=this.slot();if(!SLOT[s][1]){toast('The yard is closed.');return}
  const w=.5*Math.min(.62,.24+this.fit*.02+(this.tip?.1:0)+(s==='work'?.03:0)),/* green zone halved: twice as hard */self=this,run=v=>{const o=NPC.rn;NPC.rn=()=>v;try{oe.call(self)}finally{NPC.rn=o}};
  Climb.start({w,win:()=>run(0),fail:()=>run(1)})}}
