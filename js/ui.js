'use strict';
/* ===== UI / STATE ===== */
let state='menu',from='menu';
const SCR=['menu','load','settings','ctl','cred','pause','inv','bigmap','stat','shop','dlg','eco','fac','mis','col','wx','fuel'];
const ATMENU=()=>state==='menu'||state==='load'||state==='cred'||((state==='settings'||state==='ctl')&&from==='menu');
const PAUSED=()=>['pause','eco','fac','mis'].includes(state)||((state==='settings'||state==='ctl')&&from==='pause');
function show(n){state=n;for(const k in K)K[k]=false;SCR.forEach(i=>$(i).classList.toggle('on',i===n));
 $('hud').style.display=['play','pause','inv','bigmap','stat','shop','dlg','eco','fac','mis','col','wx','fuel'].includes(n)||((n==='settings'||n==='ctl')&&from==='pause')?'block':'none';if(n!=='play')$('pr').style.display='none';
 if(n==='inv'){isel=-1;drawInv()}if(n==='stat')drawStat();if(n==='eco')Eco.ui.draw();if(n==='fac')FUI.draw();if(n==='shop')drawShop();if(n==='pause')$('seedT').textContent='World seed: '+World.seed}
function genWorld(seed){World.gen(seed);Pl.x=World.spawn.x;Pl.y=World.spawn.y;PD.reset();NPC.init();Ev.reset();Disc.gen();if(typeof LB!=='undefined')LB.gen();Eco.gen();Biz.reset();Jobs.gen();Jobs.atms();Fac.gen();Housing.gen();if(typeof Own!=='undefined'){Own.init();Transport.gen()}if(typeof Jail!=='undefined'){Jail.init();Legal.init();Object.assign(Prison,{on:false,srv:0,h:0,c:null,fit:0,rel:{},ffd:0,done:false,tip:0,acts:0,s0:''});Prison.hud()}Pl.in=null;Pl.veh=null;Pl.sit=null;if(typeof Cmb!=='undefined'){Cmb.init();Stealth.init()}Object.assign(Pl,{vx:0,vy:0,light:false,atk:0,hurt:0,use:0,act:0,icd:0,shot:null,exh:false});if(typeof Story!=='undefined')Story.reset();if(typeof Save!=='undefined')Save.baseline()}
function startGame(){show('load');setTimeout(()=>{genWorld(Cfg.seed.trim()||String(Math.random()).slice(2,10));addItem('medkit',2);addItem('food',2);addItem('bat',1);addItem('cash',30);holdSlot(0);PD.eq.weapon='bat';invChanged();Eco.baseline();Cam.snap=true;if(typeof Story!=='undefined')Story.begin();show('play');toast('Welcome to '+World.sites[World.region[(Pl.y/TS|0)*W+(Pl.x/TS|0)]].n+'. Explore!')},40)}
function openSettings(f){from=f;show('settings')}
$('bPlay').onclick=startGame;$('bSet').onclick=()=>openSettings('menu');$('bSet2').onclick=()=>openSettings('pause');$('bBack').onclick=()=>show(from);
$('bRes').onclick=()=>show('play');$('bQuit').onclick=()=>show('menu');$('bInvC').onclick=()=>show('play');$('bMapC').onclick=()=>show('play');$('bStatC').onclick=()=>show('play');$('bFacC').onclick=()=>show('play');$('bEcoC').onclick=()=>show('play');$('bShopC').onclick=()=>show('play');
addEventListener('keydown',e=>{if((e.target.tagName==='INPUT'||e.target.tagName==='SELECT')&&e.code!=='Escape')return;const c=e.code;
 if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Tab'].includes(c))e.preventDefault();
 if(c==='Escape'){if(state==='dlg'){Dlg.close();return}if(UIP.closeConfirm())return;if(state==='play')show('pause');else if(['pause','inv','bigmap','stat','shop','eco','fac','mis','col','wx','fuel'].includes(state))show('play');else if(['settings','ctl','cred'].includes(state))show(from);return}
 if(state==='play'||state==='inv'||state==='bigmap'){if(c==='KeyI'||c==='Tab'){show(state==='inv'?'play':'inv');return}if(c==='KeyM'){show(state==='bigmap'?'play':'bigmap');return}}
 if(state==='dlg'&&/^Digit[1-9]$/.test(c)){Dlg.pick(+c[5]-1);return}
 if(c==='KeyJ'&&(state==='play'||state==='eco')){if(state==='eco')show('play');else Eco.ui.open('jobs');return}
 if(c==='KeyH'&&state==='play'&&!Pl.veh){Eco.ui.open('surv');return}/* in a vehicle H is the horn (vehicle-hud.js) */if(c==='KeyN'&&state==='play'){Eco.ui.open('events');return}if(c==='KeyX'&&state==='play'){Eco.ui.open('craft');return}if(c==='KeyG'&&(state==='play'||state==='fac')){if(state==='fac')show('play');else FUI.open('over');return}
 if(c==='KeyC'&&(state==='play'||state==='stat')){show(state==='stat'?'play':'stat');return}
 if(c==='KeyL'&&(state==='play'||state==='mis')){show(state==='mis'?'play':'mis');return}
 if(state==='play'){K[c]=true;if(e.repeat)return;if(typeof Cmb!=='undefined'&&Cmb.key(c))return;if(c==='KeyE'){if(Jobs.mg)Jobs.mgPress();else interact(false)}else if(c==='KeyR')interact(true);else if(c==='KeyK'){damage(10);toast('Ouch! (test damage)')}else if(c==='Space')attack();else if(c==='KeyF')useHeld();else if(c==='KeyQ'){if(PD.sel>=0&&PD.inv[PD.sel])dropSlot(PD.sel,e.shiftKey);else toast('Nothing in hand to drop')}else if(/^Digit[1-9]$/.test(c))selectHB(+c[5]-1)}});
cv.addEventListener('mousedown',e=>{if(state!=='play')return;if(e.button===0){if(!Pl.in&&!Pl.veh&&!Pl.sit&&Pl.atk<=0){const r=cv.getBoundingClientRect(),z=ZM(),wx=Cam.x+(e.clientX-r.left)*(cv.width/r.width)/z,wy=Cam.y+(e.clientY-r.top)*(cv.height/r.height)/z,dx=wx-Pl.x,dy=wy-(Pl.y-6);if(Math.abs(dx)>3||Math.abs(dy)>3)Pl.face=Math.abs(dx)>Math.abs(dy)?(dx<0?'l':'r'):(dy<0?'u':'d')}attack()}else if(e.button===2)useHeld()});cv.addEventListener('contextmenu',e=>e.preventDefault());
const aimTrack=e=>{const r=cv.getBoundingClientRect(),z=ZM();Pl.mx=Cam.x+(e.clientX-r.left)*(cv.width/r.width)/z;Pl.my=Cam.y+(e.clientY-r.top)*(cv.height/r.height)/z;Pl.mt=performance.now()};cv.addEventListener('mousemove',aimTrack);cv.addEventListener('mousedown',aimTrack);
addEventListener('wheel',e=>{if(state==='play'){holdSlot((PD.sel+(e.deltaY>0?1:-1)+9)%9);invChanged()}},{passive:true});
addEventListener('keyup',e=>{K[e.code]=false});addEventListener('blur',()=>{for(const k in K)K[k]=false});
function resize(){const w=innerWidth,h=innerHeight;let d=Cfg.hd===false?1:Math.max(1,Math.min(2,window.devicePixelRatio||1));d=Math.max(1,Math.min(d,Math.sqrt(4.4e6/Math.max(1,w*h))));DPX=d;cv.width=Math.round(w*d);cv.height=Math.round(h*d)}addEventListener('resize',resize);resize();
