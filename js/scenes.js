'use strict';
/* ===== SCENES: no more "Time passes..." bars =====
   Legal.skip(h,label,done) is still how the game says "this takes h hours", but it now shows something to watch or play:
   sleeping/napping/resting = a bedroom time-lapse, a prison meal = eating your tray, gym = a lifting timing minigame,
   basketball = a free-throw timing minigame, reading = turning pages. The clock still moves by exactly h hours in total.
   Anything else keeps the old bar. Nothing here is saved. Gym/basketball only give fitness with 3 or more good reps. */
const Scene={on:false,iv:null,good:3,kind:'',press:null,
 ok(){return this.good>=3},
 kindOf(l){l=String(l);return/Sleeping|Napping|Resting/.test(l)?'sleep':/Meal/.test(l)?'meal':/Exercise/.test(l)?'gym':/Basketball/.test(l)?'hoop':/Reading/.test(l)?'read':''},
 clock(){const t=Env.t,h=t|0,m=((t-h)*60)|0;return(h<10?'0':'')+h+':'+(m<10?'0':'')+m},
 sky(t){const d=Math.max(0,Math.min(1,(Math.cos((t-13)/12*Math.PI)+.35)/1.35));const c=(a,b)=>Math.round(a+(b-a)*d);return'rgb('+c(10,120)+','+c(14,180)+','+c(40,235)+')'},
 shell(title,body){const el=document.getElementById('legal');if(!el)return null;
  el.innerHTML='<div style="border:3px solid #55657d;background:#141922;padding:16px 20px;max-width:560px;width:94%;box-sizing:border-box"><div style="font-size:20px;color:#e8c14a;margin-bottom:8px;text-align:center">'+title+'</div>'+body+'</div>';return el},
 stop(){if(this.iv)clearInterval(this.iv);this.iv=null;this.on=false;this.kind='';this.press=null},
 end(done){this.stop();done&&done()},
 loop(fn){let last=Date.now();this.iv=setInterval(()=>{const n=Date.now(),dt=Math.min(.1,(n-last)/1000);last=n;fn(dt)},33)},
 start(h,label,done){this.stop();const k=this.kindOf(label);if(!k)return false;this.on=true;this.kind=k;this.good=3;
  Legal.scr(label,'',[]);
  if(k==='sleep')this.sleep(h,label,done);else if(k==='meal')this.meal(h,label,done);else if(k==='read')this.read(h,label,done);else this.mini(h,label,done,k);
  return true},
 sleep(h,label,done){const nap=/Napping/.test(label),ms=Math.max(4500,Math.min(10000,h*800));let el=0,adv=0;
  this.shell(label,'<div style="position:relative;height:210px;border:3px solid #2a3446;overflow:hidden;background:#222"><div id="scsky" style="position:absolute;left:36%;top:14px;width:30%;height:90px;border:4px solid #3a2f24;box-sizing:border-box"></div><div id="scorb" style="position:absolute;font-size:26px">🌙</div>'+
   '<div style="position:absolute;left:0;right:0;bottom:0;height:70px;background:#3a2c22"></div><div style="position:absolute;left:12%;bottom:34px;width:76%;height:46px;background:#a33;border:3px solid #6b1f1f;border-radius:6px 6px 0 0"></div><div style="position:absolute;left:12%;bottom:34px;width:18%;height:56px;background:#e8e1d0;border:3px solid #bbb;border-radius:8px"></div><div style="position:absolute;left:16%;bottom:62px;font-size:28px">😴</div>'+
   '<div id="scz" style="position:absolute;left:24%;top:100px;font-size:22px;color:#cfe"></div><div style="position:absolute;right:8px;top:8px;font-size:22px;background:#000;color:#6f6;padding:2px 8px;border:2px solid #444" id="scck"></div></div><div style="text-align:center;font-size:12px;color:#9fb0c8;margin-top:8px">'+(nap?'A short nap...':'You drift off...')+'</div>');
  const sky=document.getElementById('scsky'),orb=document.getElementById('scorb'),z=document.getElementById('scz'),ck=document.getElementById('scck');
  this.loop(dt=>{el+=dt*1000;const f=Math.min(1,el/ms),want=h*f,d=want-adv;adv=want;if(d>0)Legal.adv(d);const t=Env.t,night=t<6.5||t>=19.5;
   sky.style.background=this.sky(t);orb.textContent=night?'🌙':'☀️';const ang=night?(((t+6)%24)/12)*Math.PI:((t-6)/12)*Math.PI,w=sky.clientWidth;
   orb.style.left=(sky.offsetLeft+w/2+Math.cos(Math.PI-ang)*w*.32-13)+'px';orb.style.top=(sky.offsetTop+75-Math.sin(ang)*60)+'px';
   const zi=Math.floor(el/450)%4;z.textContent=['z','z Z','z Z Z','Z Z Z'][zi];z.style.transform='translate('+(zi*4)+'px,'+(-zi*6)+'px)';ck.textContent=this.clock();
   if(f>=1){const r=h-adv;if(r>0)Legal.adv(r);this.end(done)}})},
 meal(h,label,done){const parts=['🍞','🥔','🍗','🥦','🥛'],n=parts.length;let el=0,adv=0,bites=0,nextB=500;
  this.shell(label,'<div style="text-align:center"><div style="font-size:12px;color:#9fb0c8;margin-bottom:8px">Prison food. You eat alone, fast. <span style="opacity:.7">(SPACE or click = bite faster)</span></div><div id="scm" style="display:inline-block;background:#8a9098;border:4px solid #555;border-radius:10px;padding:14px 18px;font-size:40px;letter-spacing:12px;cursor:pointer"></div><div id="scmm" style="margin-top:10px;font-size:22px;min-height:28px"></div><div style="width:220px;height:8px;background:#222;border:2px solid #55657d;margin:8px auto"><div id="scmp" style="height:100%;width:0;background:#e8c14a"></div></div></div>');
  const tr=document.getElementById('scm'),mm=document.getElementById('scmm'),pb=document.getElementById('scmp'),bite=()=>{if(bites<n){bites++;mm.textContent='😋 *munch*';setTimeout(()=>{const m=document.getElementById('scmm');if(m)m.textContent=''},250);nextB=el+650}};
  this.press=bite;tr.onclick=bite;
  this.loop(dt=>{el+=dt*1000;if(bites<n&&el>=nextB)bite();const f=bites/n,want=h*f,d=want-adv;adv=want;if(d>0)Legal.adv(d);
   tr.textContent=parts.slice(bites).join(' ')||'🍽';pb.style.width=Math.round(f*100)+'%';if(bites>=n&&el>nextB+300){const r=h-adv;if(r>0)Legal.adv(r);this.end(done)}})},
 read(h,label,done){const ms=6000;let el=0,adv=0;
  this.shell(label,'<div style="text-align:center"><div style="display:inline-block;width:260px;height:150px;background:#e8dfc8;border:4px solid #7a5a32;position:relative;text-align:left;padding:10px;box-sizing:border-box;color:#333;font-size:10px;line-height:13px;overflow:hidden"><div id="scpg" style="position:absolute;top:0;right:0;width:50%;height:100%;background:#f4edd8;border-left:2px solid #bda;transform-origin:left center"></div><div id="sctx" style="width:46%"></div></div><div style="font-size:12px;color:#9fb0c8;margin-top:8px">You lose yourself in a book...</div><div id="scck" style="font-size:16px;color:#6f6;margin-top:4px"></div></div>');
  const pg=document.getElementById('scpg'),tx=document.getElementById('sctx'),ck=document.getElementById('scck'),L='the long road home was quiet and the rain fell soft on the glass while he read on and on until the light changed again and the night was gone';
  this.loop(dt=>{el+=dt*1000;const f=Math.min(1,el/ms),want=h*f,d=want-adv;adv=want;if(d>0)Legal.adv(d);const c=(el%1200)/1200;pg.style.transform='perspective(300px) rotateY('+(-c*170)+'deg)';tx.textContent=L.slice((Math.floor(el/1200)*17)%60);ck.textContent=this.clock();if(f>=1){const r=h-adv;if(r>0)Legal.adv(r);this.end(done)}})},
 mini(h,label,done,k){const N=5,gym=k==='gym';let rep=0,hit=0,p=0,dir=1,zs=.3,zw=gym?.26:.2,busy=0,spd=1.1,adv=0;
  this.shell(label,'<div style="text-align:center"><div style="font-size:12px;color:#9fb0c8;margin-bottom:6px">'+(gym?'Press <b>SPACE</b> (or click) while the marker is in the <b style="color:#7be07b">green</b> to complete the rep.':'Press <b>SPACE</b> (or click) in the <b style="color:#7be07b">green</b> to release the shot.')+' Get <b>3 of '+N+'</b> for a real workout.</div>'+
   '<div id="scv" style="font-size:54px;height:70px;transition:transform .25s">'+(gym?'🏋️':'🏀')+'</div><div style="position:relative;height:28px;background:#222;border:2px solid #55657d;margin:8px 0"><div id="scz" style="position:absolute;top:0;bottom:0;background:#3fa33f;border-left:2px solid #7be07b;border-right:2px solid #7be07b"></div><div id="sck" style="position:absolute;top:-3px;bottom:-3px;width:5px;background:#fff"></div></div>'+
   '<div id="scr" style="font-size:20px;letter-spacing:6px"></div><div id="scm" style="min-height:18px;font-size:13px;margin:4px 0"></div><button id="scb" style="padding:7px 18px;font:bold 13px monospace;cursor:pointer">'+(gym?'LIFT':'SHOOT')+' (SPACE)</button> <button id="scx" style="padding:7px 12px;font:12px monospace;cursor:pointer">Stop</button><div id="scck" style="font-size:12px;color:#6f6;margin-top:6px"></div></div>');
  const Z=document.getElementById('scz'),Kk=document.getElementById('sck'),R=document.getElementById('scr'),M=document.getElementById('scm'),V=document.getElementById('scv'),CK=document.getElementById('scck');
  const newZone=()=>{zs=.08+Math.random()*(.84-zw);Z.style.left=zs*100+'%';Z.style.width=zw*100+'%'},dots=()=>{let s='';for(let i=0;i<N;i++)s+=i<rep?'●':'○';R.textContent=s+'   ✔ '+hit};
  newZone();dots();
  const finish=()=>{this.good=hit;const r=h-adv;if(r>0)Legal.adv(r);this.end(done);if(hit<3)toast('Weak session ('+hit+'/'+N+'). No gains.')};
  const press=()=>{if(busy)return;busy=1;const ok=p>=zs&&p<=zs+zw;rep++;if(ok)hit++;
   M.textContent=ok?(gym?'Clean rep!':'Swish!'):(gym?'Sloppy rep...':'Brick!');M.style.color=ok?'#7be07b':'#e07b7b';
   V.style.transform=gym?(ok?'translateY(-18px) scale(1.15)':'translateY(6px)'):(ok?'translate(60px,-40px)':'translate(30px,10px)');
   const step=h/N;Legal.adv(step);adv+=step;dots();spd+=.12;
   setTimeout(()=>{V.style.transform='';if(!this.on)return;if(rep>=N)finish();else{newZone();busy=0;M.textContent=''}},650)};
  this.press=press;document.getElementById('scb').onclick=press;document.getElementById('scx').onclick=()=>{if(busy)return;busy=1;this.good=hit>=3?hit:0;const r=h-adv;if(r>0)Legal.adv(r);this.end(done);toast('You call it a day.')};
  this.loop(dt=>{if(!busy){p+=dir*dt*spd;if(p>=1){p=1;dir=-1}else if(p<=0){p=0;dir=1}}Kk.style.left='calc('+p*100+'% - 2px)';CK.textContent=this.clock()})}};
addEventListener('keydown',e=>{if(!Scene.on)return;if(e.code==='Space'||e.code==='Enter'||e.code==='KeyE'){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat&&Scene.press)Scene.press()}},true);
{const os=Legal.skip;Legal.skip=function(h,label,done){if(Scene.on)return;if(!(h>0)||!Scene.start(h,label,done))return os.call(this,h,label,done)}}
