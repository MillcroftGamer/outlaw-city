'use strict';
/* ===== PLAYER + CAMERA ===== */
/* PLAYER DATA: one place for everything that should be saved (health, stamina, money, inventory, equipment) */
const PD={hp:100,max:100,st:100,smax:100,money:0,bank:0,rep:0,heat:0,cap:27,inv:Array(27).fill(null),sel:-1,eq:{weapon:null,tool:null},stats:{dist:0,found:0,dmg:0,hits:0,time:0},
 reset(){this.hp=this.max;this.st=this.smax;this.money=0;this.bank=0;this.rep=0;this.heat=0;this.inv.fill(null);this.sel=-1;this.eq={weapon:null,tool:null};this.stats={dist:0,found:0,dmg:0,hits:0,time:0}},
 save(){return JSON.stringify({hp:this.hp,st:this.st,money:this.money,bank:this.bank,rep:this.rep,heat:this.heat,inv:this.inv,sel:this.sel,eq:this.eq,stats:this.stats,cars:typeof Own!=='undefined'?Own.pack():null})},
 load(s){const o=JSON.parse(s);this.hp=Math.min(this.max,o.hp);this.st=Math.min(this.smax,o.st);this.money=o.money|0;this.bank=o.bank|0;this.rep=o.rep|0;this.heat=o.heat|0;this.inv=o.inv;this.sel=o.sel;this.eq=o.eq;this.stats=o.stats;if(o.cars&&typeof Own!=='undefined')Own.restore(o.cars)}};
const DIR={u:[0,-1],d:[0,1],l:[-1,0],r:[1,0]};
/* PLAYER RUNTIME (position, animation state, timers) */
const Pl={k:'pl',x:0,y:0,face:'d',anim:0,idle:0,moving:false,run:false,exh:false,key:0,inDoor:false,vx:0,vy:0,stDelay:0,hurt:0,noHit:0,atk:0,atkMax:.4,atkW:null,use:0,act:0,icd:0,light:false,shot:null,told:false};
const Cam={x:0,y:0,snap:true,follow(dt){const z=ZM(),vw=cv.width/z,vh=cv.height/z;let tx=Pl.x-vw/2,ty=Pl.y-vh/2-6;if(Pl.veh&&Math.abs(Pl.veh.spd||0)>8){const L=Math.min(26,Math.abs(Pl.veh.spd)*.09)*Math.sign(Pl.veh.spd),an=Pl.veh.ang||0;tx+=Math.cos(an)*L;ty+=Math.sin(an)*L}tx=Math.max(0,Math.min(W*TS-vw,tx));ty=Math.max(0,Math.min(H*TS-vh,ty));
 if(this.snap){this.x=tx;this.y=ty;this.snap=false}else{const a=1-Math.exp(-dt*(Cfg.cams||9));this.x+=(tx-this.x)*a;this.y+=(ty-this.y)*a}}};
const K={};
function nearby(){const s=new Set(),cx=Pl.x/HC|0,cy=Pl.y/HC|0;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const a=World.draw.get((cy+j)*HW+cx+i);if(a)a.forEach(o=>s.add(o))}return s}
let cand=null;
const appr=(a,b,m)=>a<b?Math.min(a+m,b):Math.max(a-m,b);
const heldId=()=>{const s=PD.inv[PD.sel];return s?s.id:null};
const PR={crate:'Search crate',barrel:'Search barrel',bin:'Search bin',car:'Try car door',bench:'Rest on bench',mailbox:'Check mailbox'};
const isShop=o=>o.n==='Shop'||o.n==='Diner'||o.n==='Store';
World.addGround=function(id,n,x,y){const o={k:'gi',id,n,x,y,key:y,inter:true,done:false};this.addDraw(o,x-12,y-22,24,26);return o};
function movePl(dx,dy){const nx=Pl.x+dx,ny=Pl.y+dy;if(Pl.in){if(!Int.hit(nx-5,ny-5,10,5)){Pl.x=nx;Pl.y=ny;return true}return false}if(!World.hit(nx-5,ny-5,10,5)&&!NPC.blocks(nx,ny)){Pl.x=nx;Pl.y=ny;return true}return false}
function locName(){const tx=Math.min(W-1,Pl.x/TS|0),ty=Math.min(H-1,Pl.y/TS|0),s=World.sites[World.region[ty*W+tx]];return s.n+' ('+RN[s.t]+')'}
function damage(n,src){if(PD.hp<=0)return;if(typeof Cmb!=='undefined'){n=Cmb.incoming(n,src);if(n<=0)return}PD.hp=Math.max(0,PD.hp-n);Pl.hurt=.45;Pl.noHit=0;PD.stats.dmg+=n;PD.stats.hits++;const d=DIR[Pl.face];Pl.vx=-d[0]*70;Pl.vy=-d[1]*70;NPC.emit('hurt',Pl.x,Pl.y,220)}
function update(dt){
 if(typeof Cmb!=='undefined')Cmb.tick(dt);
 if(Pl.veh){Veh.drive(dt);scanCand();return}
 const sh=K.ShiftLeft||K.ShiftRight,ax=(K.KeyD||K.ArrowRight?1:0)-(K.KeyA||K.ArrowLeft?1:0),ay=(K.KeyS||K.ArrowDown?1:0)-(K.KeyW||K.ArrowUp?1:0),len=Math.hypot(ax,ay),want=len>0;
 if(PD.st<=0&&!Pl.exh){Pl.exh=true;toast('Out of breath! Stop sprinting to recover')}else if(Pl.exh&&PD.st>=20)Pl.exh=false;
 Pl.run=want&&!!sh&&!Pl.exh&&!Pl.crouch&&!(typeof Cmb!=='undefined'&&Cmb.blk>0);if(Pl.sit&&want)standUp();
 const tg=want?(Pl.run?135:PLAYER_WALK_SPEED)*(Pl.crouch?.55:1)*(typeof Cmb!=='undefined'?Cmb.spdMul():1)*Surv.spd():0,ac=(want?650:800)*dt;
 Pl.vx=appr(Pl.vx,want?ax/len*tg:0,ac);Pl.vy=appr(Pl.vy,want?ay/len*tg:0,ac);
 if(Pl.vx&&!movePl(Pl.vx*dt,0))Pl.vx=0;if(Pl.vy&&!movePl(0,Pl.vy*dt))Pl.vy=0;
 const sp=Math.hypot(Pl.vx,Pl.vy);Pl.moving=sp>6;
 if(Pl.moving){Pl.anim+=dt*sp/PLAYER_WALK_SPEED*(Pl.run?1.1:1);PD.stats.dist+=sp*dt/TS;Pl.idle=0}else Pl.idle+=dt;
 if(want)Pl.face=Math.abs(ax)>=Math.abs(ay)&&ax?(ax>0?'r':'l'):(ay>0?'d':'u');
 if(Pl.run&&sp>10){PD.st=Math.max(0,PD.st-20*Surv.drain()*dt);Pl.stDelay=.8}else{Pl.stDelay=Math.max(0,Pl.stDelay-dt);if(!Pl.stDelay)PD.st=Math.min(PD.smax,PD.st+(Pl.moving?12:22)*Surv.regen()*dt)}
 PD.stats.time+=dt;Pl.noHit+=dt;
 for(const k of['hurt','atk','use','act','icd'])if(Pl[k]>0)Pl[k]=Math.max(0,Pl[k]-dt);
 if(Pl.shot&&(Pl.shot.t-=dt)<=0)Pl.shot=null;
 if(Pl.noHit>8&&PD.hp>0&&PD.hp<PD.max&&Surv.canRegen())PD.hp=Math.min(PD.max,PD.hp+1.2*dt);
 scanCand();
 if(PD.hp<=0){Surv.revive();PD.hp=PD.max;PD.st=PD.smax;Pl.in=null;Pl.sit=null;Pl.x=World.spawn.x;Pl.y=World.spawn.y;Pl.vx=Pl.vy=0;Pl.noHit=0;Cam.snap=true;Pl.veh=null;PD.heat=0;const fee=Math.min(150,Math.round(PD.money*.1));if(fee>0)Eco.q(-fee,'Medical: hospital bill');if(Jobs.shift)Jobs.end('You were knocked out.');toast('You were knocked out – respawned'+(fee>0?' (hospital bill $'+fee+')':''))}
}
/* INVENTORY: slots 0-8 are the hotbar, 9-26 the backpack */
function addItem(id,n){const it=ITEMS[id];if(it.type==='money'){PD.money+=n;invChanged();return true}
 const mx=it.max||20;let room=0;for(const s of PD.inv)room+=s?(s.id===id?mx-s.n:0):mx;if(room<n)return false;
 let r=n;for(const s of PD.inv)if(s&&s.id===id&&r>0){const a=Math.min(mx-s.n,r);s.n+=a;r-=a}
 for(let i=0;i<PD.inv.length&&r>0;i++)if(!PD.inv[i]){const a=Math.min(mx,r);PD.inv[i]={id,n:a};r-=a}
 PD.stats.found+=n;invChanged();return true}
function holdSlot(i){PD.sel=i;const s=PD.inv[i];if(s){const it=ITEMS[s.id];if(it.type==='weapon'||it.type==='tool')PD.eq[it.type]=s.id}}
function selectHB(i){holdSlot(PD.sel===i?-1:i);invChanged()}
function equipSlot(i){if(i>=9){const j=PD.sel<0?0:PD.sel;[PD.inv[i],PD.inv[j]]=[PD.inv[j],PD.inv[i]];i=j}holdSlot(i);invChanged()}
function unequipCat(t){PD.eq[t]=null;const s=PD.inv[PD.sel];if(s&&ITEMS[s.id].type===t)PD.sel=-1;invChanged()}
function moveSlot(a,b){if(a===b)return;const I=PD.inv,sa=I[a],sb=I[b];
 if(sa&&sb&&sa.id===sb.id&&(ITEMS[sa.id].max||20)>1){const m=Math.min((ITEMS[sa.id].max||20)-sb.n,sa.n);sb.n+=m;sa.n-=m;if(sa.n<=0)I[a]=null}
 else{I[a]=sb;I[b]=sa;if(PD.sel===a)PD.sel=b;else if(PD.sel===b)PD.sel=a}
 isel=-1;invChanged()}
function dropSlot(i,all){const s=PD.inv[i];if(!s)return;const n=all?s.n:1,d=DIR[Pl.face],id=s.id;
 World.addGround(id,n,Pl.x+d[0]*12+(d[1]?Math.random()*8-4:0),Pl.y+d[1]*8);s.n-=n;if(s.n<=0)PD.inv[i]=null;invChanged();toast('Dropped '+ITEMS[id].n+(n>1?' ×'+n:''))}
function useSlot(i){const s=PD.inv[i];if(!s)return;const it=ITEMS[s.id];
 if(it.type==='food'){const h=it.heal||0,st=it.st||0;if((!h||PD.hp>=PD.max)&&(!st||PD.st>=PD.smax)){toast('Nothing to restore right now');return}
  PD.hp=Math.min(PD.max,PD.hp+h);PD.st=Math.min(PD.smax,PD.st+st);Pl.use=.5;if(--s.n<=0)PD.inv[i]=null;invChanged();toast(it.n+': '+(h?'+'+h+' HP ':'')+(st?'+'+st+' stamina':''))}
 else if(s.id==='flash'){Pl.light=!Pl.light;Pl.use=.25;toast('Flashlight '+(Pl.light?'on':'off'))}
 else if(it.type==='weapon'||it.type==='tool'){equipSlot(i);toast(it.n+' equipped')}
 else toast(it.n+': nothing to use it on')}
function useHeld(){if(PD.sel<0||!PD.inv[PD.sel]){toast('Nothing in hand');return}const it=ITEMS[heldId()];if(it.dmg)attack();else useSlot(PD.sel)}
function attack(){if(typeof Cmb!=='undefined')return Cmb.attack();if(state!=='play'||Pl.atk>0||Pl.veh||Pl.sit)return;const h=ITEMS[heldId()],w=h&&h.dmg?h:null,cd=w?w.cd:.35;Pl.atk=Pl.atkMax=cd;Pl.atkW=w?w.id:null;
 if(w&&w.id==='pistol'){const d=DIR[Pl.face];Pl.shot={x:Pl.x+d[0]*9,y:Pl.y-8+d[1]*9,t:.08}}
 NPC.playerAttack(w)}
function invChanged(){for(const t of['weapon','tool'])if(PD.eq[t]&&!PD.inv.some(s=>s&&s.id===PD.eq[t]))PD.eq[t]=null;drawHB();if(state==='inv')drawInv()}
function drawHB(){let h='';for(let i=0;i<9;i++){const s=PD.inv[i],it=s&&ITEMS[s.id];h+='<div class="hs'+(i===PD.sel?' sel':'')+'"><b>'+(i+1)+'</b>'+(it?it.i+(s.n>1?'<i>'+s.n+'</i>':''):'')+'</div>'}$('hb').innerHTML=h;const hi=ITEMS[heldId()];$('hn').textContent=hi?hi.n+(PD.eq[hi.type]===hi.id?' (equipped)':''):''}
let isel=-1;
function drawInv(){const g=$('grid');g.innerHTML='';
 PD.inv.forEach((s,i)=>{const d=document.createElement('div');d.className='slot'+(i<9?' hbk':'')+(i===isel?' sel':'')+(i===PD.sel?' held':'');d.draggable=!!s;
  if(s){const it=ITEMS[s.id];d.innerHTML='<span style="font-size:22px">'+it.i+'</span>'+(s.n>1?'×'+s.n:'')+(PD.eq[it.type]===s.id?'<b class="eqb">E</b>':'')}
  d.onclick=()=>{isel=isel===i?-1:i;drawInv()};d.ondragstart=e=>e.dataTransfer.setData('t',i);d.ondragover=e=>e.preventDefault();d.ondrop=e=>{e.preventDefault();moveSlot(+e.dataTransfer.getData('t'),i)};g.appendChild(d)});
 $('icap').textContent='Slots '+PD.inv.filter(Boolean).length+' / '+PD.cap+'  ·  Money $'+PD.money+'  ·  top row = hotbar (keys 1-9)';
 const s=PD.inv[isel],ia=$('iact');ia.innerHTML='';
 if(!s){$('idet').textContent='Click a slot to inspect it. Drag items to move or stack them.';return}
 const it=ITEMS[s.id],mk=(t,f)=>{const b=document.createElement('button');b.className='bsm';b.textContent=t;b.onclick=f;ia.appendChild(b)};
 $('idet').textContent=it.i+' '+it.n+' ×'+s.n+' ['+it.type+'] – '+it.d+(typeof Cmb!=='undefined'?Cmb.info(s.id,s):'');
 if(it.type==='food'||s.id==='flash'||it.gad)mk('Use',()=>useSlot(isel));
 if(it.type==='weapon'||it.type==='tool'){const on=PD.eq[it.type]===s.id;mk(on?'Unequip':'Equip',()=>{if(on)unequipCat(it.type);else{equipSlot(isel);isel=-1;drawInv()}})}
 if(isel<9)mk(PD.sel===isel?'Put away':'Hold',()=>selectHB(isel));
 mk('Drop 1',()=>dropSlot(isel,false));if(s.n>1)mk('Drop all',()=>dropSlot(isel,true))}
function drawStat(){const st=PD.stats,R=(a,b)=>'<div class="row"><span>'+a+'</span><b>'+b+'</b></div>',w=ITEMS[PD.eq.weapon],t=ITEMS[PD.eq.tool],h=ITEMS[heldId()],tm=st.time|0;
 $('sbody').innerHTML=R('Health',Math.ceil(PD.hp)+' / '+PD.max)+R('Stamina',Math.round(PD.st)+' / '+PD.smax+(Pl.exh?' (exhausted)':''))+R('Cash','$'+PD.money)+R('Bank balance','$'+PD.bank)+R('Job',Jobs.statLine())+R('Career',Jobs.careerLine())+R('Reputation',NPC.repLabel())+R('Wanted level',PD.heat>0?'★'.repeat(Math.ceil(PD.heat)):'None')+R('In hand',h?h.i+' '+h.n:'Empty')+R('Equipped weapon',w?w.i+' '+w.n:'None (fists)')+R('Equipped tool',t?t.i+' '+t.n:'None')+R('Inventory',PD.inv.filter(Boolean).length+' / '+PD.cap+' slots')+R('Location',locName())+R('Time / weather',Env.label())+R('Distance walked',Math.round(st.dist)+' tiles')+R('Items collected',st.found)+R('Damage taken',st.dmg+' ('+st.hits+' hits)')+R('Play time',(tm/60|0)+'m '+tm%60+'s')}
function drawFx(g,x,y,f,s,bob){const d=typeof Cmb!=='undefined'?Cmb.aimV(f):DIR[f],h=ITEMS[Pl.atk>0?Pl.atkW:heldId()];
 if(Pl.hurt>0){g.globalAlpha=Math.min(.6,Pl.hurt*1.6);g.fillStyle='#ff3030';g.fillRect(x-4,y-17-bob,8,17);g.globalAlpha=1}
 if(Pl.shot){g.fillStyle='#fff3a0';const sx=Math.round(Pl.shot.x),sy=Math.round(Pl.shot.y);if(d[0])g.fillRect(d[0]>0?sx:sx-110,sy,110,1);else g.fillRect(sx,d[1]>0?sy:sy-110,1,110)}
 if(Pl.act>0){const e=Math.sin(Pl.act/.3*Math.PI)*4;g.fillStyle='#f0c08a';g.fillRect(Math.round(x+d[0]*(4+e)-1),Math.round(y-8+d[1]*e-bob),2,2)}
 let hx=x+(Math.abs(d[0])>.5?d[0]*6:(f==='d'?5:-5)),hy=y-7-bob;
 if(Pl.atk>0&&Pl.atkS==='stab'){const e=Math.sin((1-Pl.atk/Pl.atkMax)*Math.PI)*6;hx+=d[0]*e;hy+=d[1]*e}
 if(Pl.use>0){const u=Math.sin(Pl.use/.5*Math.PI);hx=x+(d[0]?d[0]*3:3);hy=y-8-bob-u*5}
 const p=Pl.atk>0?1-Pl.atk/Pl.atkMax:0;
 if(Pl.atk>0&&!h){const e=Math.sin(p*Math.PI)*5;g.fillStyle='#f0c08a';g.fillRect(Math.round(x+d[0]*(5+e)-1),Math.round(y-8+d[1]*e-bob),3,3)}
 if(!h)return;
 const a=Pl.atk>0?Math.atan2(d[1],d[0])+(Pl.atkS==='stab'||Pl.atkS==='shoot'||Pl.atkS==='zap'||Pl.atkS==='spray'?0:(p-.5)*2.6):(d[0]>0?-.9:d[0]<0?-2.24:-1.3);
 const bl=(len,c1,c2)=>{for(let i=0;i<len;i++){g.fillStyle=i>len-3?c2:c1;g.fillRect(Math.round(hx+Math.cos(a)*i),Math.round(hy+Math.sin(a)*i),2,2)}};
 if(h.id==='bat')bl(10,'#a8763a','#d9a85c');else if(h.id==='knife')bl(6,'#dfe6ec','#fff');else if(h.id==='wrench')bl(7,'#8a97a8','#c9d3df');
 else if(h.id==='pistol'){const bx=Math.round(hx+d[0]*3),by=Math.round(hy+d[1]*3);g.fillStyle='#444';g.fillRect(bx-2,by-1,5,3);g.fillStyle='#222';g.fillRect(bx-1,by+1,2,3);if(Pl.shot){g.fillStyle='#ffe27a';g.fillRect(bx+d[0]*5-1,by+d[1]*5-1,3,3)}}
 else if(h.id==='flash'){g.fillStyle='#555';g.fillRect(hx-1,hy-3,3,5);g.fillStyle=Pl.light?'#ffe27a':'#999';g.fillRect(hx-1,hy-4,3,1)}
 else if(typeof Cmb!=='undefined'&&Cmb.sprite(g,h,hx,hy,a,d,bl)){}
 else{g.fillStyle='#111';g.fillRect(hx-2,hy-3,5,5);g.fillStyle=h.c;g.fillRect(hx-1,hy-2,3,3)}}
