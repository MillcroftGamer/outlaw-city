'use strict';
/* ===== VEHICLES + TRAFFIC ===== */
/* Vehicle types. Index 0-5 are the original six (kept for jobs/events). cls: car|moto|van|truck|bus|emerg|constr|tractor.
   top/acc/turn = speed, acceleration, steering; brk = braking power; hp = durability; fuel = tank; burn = fuel use; price = new price
   cw/ch = collision box, len = half sprite length. nosale = not sold at dealers. */
const VT=[
{n:'Muscle Coupe',cls:'car',top:112,acc:90,turn:2.6,brk:1,hp:100,fuel:55,burn:1.2,price:9500,cw:12,ch:8,len:12},
{n:'Hatchback',cls:'car',top:106,acc:85,turn:3,brk:1,hp:90,fuel:50,burn:.85,price:4500,cw:12,ch:8,len:12},
{n:'Taxi',cls:'car',top:108,acc:88,turn:2.7,brk:1,hp:110,fuel:65,burn:1,price:7000,cw:12,ch:8,len:12},
{n:'Delivery Van',cls:'van',top:106,acc:75,turn:2.2,brk:.9,hp:140,fuel:80,burn:1.3,price:9000,cw:13,ch:8,len:13},
{n:'Sports Car',cls:'car',top:124,acc:110,turn:3,brk:1.2,hp:75,fuel:45,burn:1.5,price:22000,cw:12,ch:8,len:12},
{n:'Pickup Truck',cls:'car',top:106,acc:80,turn:2.4,brk:.95,hp:150,fuel:75,burn:1.4,price:11000,cw:13,ch:8,len:13},
{n:'Sedan',cls:'car',top:108,acc:84,turn:2.8,brk:1,hp:100,fuel:55,burn:1,price:6500,cw:12,ch:8,len:12},
{n:'Station Wagon',cls:'car',top:104,acc:80,turn:2.7,brk:1,hp:105,fuel:60,burn:1.05,price:7500,cw:13,ch:8,len:13},
{n:'SUV',cls:'car',top:106,acc:82,turn:2.5,brk:1,hp:135,fuel:75,burn:1.45,price:12000,cw:13,ch:9,len:13},
{n:'Supercar',cls:'car',top:150,acc:140,turn:3.3,brk:1.5,hp:70,fuel:50,burn:2,price:85000,cw:12,ch:8,len:12},
{n:'Motorcycle',cls:'moto',top:132,acc:130,turn:3.8,brk:1.1,hp:45,fuel:20,burn:.5,price:4000,cw:8,ch:6,len:8},
{n:'Scooter',cls:'moto',top:92,acc:75,turn:3.8,brk:.9,hp:35,fuel:10,burn:.3,price:1500,cw:7,ch:6,len:7},
{n:'City Bus',cls:'bus',top:84,acc:50,turn:1.7,brk:.7,hp:260,fuel:150,burn:2.2,price:55000,cw:22,ch:9,len:22,nosale:0},
{n:'Delivery Truck',cls:'truck',top:98,acc:60,turn:1.9,brk:.8,hp:200,fuel:110,burn:1.8,price:16000,cw:18,ch:9,len:17},
{n:'Large Truck',cls:'truck',top:92,acc:50,turn:1.6,brk:.7,hp:300,fuel:180,burn:2.6,price:38000,cw:23,ch:9,len:23},
{n:'Police Cruiser',cls:'emerg',top:128,acc:115,turn:3,brk:1.2,hp:130,fuel:60,burn:1.2,price:0,cw:12,ch:8,len:12,nosale:1},
{n:'Ambulance',cls:'emerg',top:116,acc:95,turn:2.4,brk:1,hp:150,fuel:75,burn:1.5,price:0,cw:14,ch:8,len:14,nosale:1},
{n:'Fire Truck',cls:'emerg',top:100,acc:70,turn:1.8,brk:.8,hp:260,fuel:140,burn:2.4,price:0,cw:21,ch:9,len:21,nosale:1},
{n:'Dump Truck',cls:'constr',top:70,acc:48,turn:1.7,brk:.8,hp:320,fuel:150,burn:2.4,price:30000,cw:19,ch:9,len:19},
{n:'Bulldozer',cls:'constr',top:52,acc:40,turn:1.5,brk:1,hp:380,fuel:120,burn:2.6,price:42000,cw:16,ch:9,len:16},
{n:'Tractor',cls:'tractor',top:62,acc:42,turn:2.1,brk:.9,hp:200,fuel:90,burn:1.1,price:14000,cw:14,ch:8,len:12}];
const VCLS={car:'Car',moto:'Motorbike',van:'Van',truck:'Truck',bus:'Bus',emerg:'Emergency',constr:'Construction',tractor:'Tractor'};
const Veh={
 t:o=>VT[o.vt!=null?o.vt:o.v%6],
 init(o){if(o.vt==null&&o.v!=null&&!o.own&&o.k==='car'&&typeof Veh.pickParked==='function'){const q=Veh.pickParked(o);if(q!=null)o.vt=q}if(o.hp==null){const t=this.t(o),a=hash(o.x|0,o.y|0,901),b=hash(o.x|0,o.y|0,902);o.hp=t.hp*(.5+a*.5);o.fuel=t.fuel*(.25+b*.75);o.ang=0;o.spd=0}},
 col(o){return o.col||CARC[o.v%CARC.length]},
 name(o){this.init(o);const t=this.t(o);return t.n+' ('+Math.round(o.hp/t.hp*100)+'% condition · fuel '+Math.round(o.fuel/t.fuel*100)+'%)'},
 cost(o){const t=this.t(o);return Math.max(1,Math.ceil((t.fuel-o.fuel)*.6*Eco.fuelMulHere()))},
 svcLabel(o){this.init(o);const t=this.t(o);return o.fuel<t.fuel*.6?'Refuel (Fuel Can)':o.hp<t.hp*.8?'Repair (Repair Kit)':'Service'},
 service(o){this.init(o);const t=this.t(o);
  if(o.fuel<t.fuel*.7&&hasItem('fuelcan')){takeItem('fuelcan',1);o.fuel=Math.min(t.fuel,o.fuel+t.fuel*.5);toast('You pour in fuel from the can.');return}
  if(o.hp<t.hp*.95&&hasItem('repair')){takeItem('repair',1);o.hp=Math.min(t.hp,o.hp+t.hp*.45);toast('You patch up the '+t.n+'.');return}
  toast(o.fuel<t.fuel*.7||o.hp<t.hp*.95?'You need a Fuel Can (for fuel) or a Repair Kit (for damage).':'The vehicle is in good shape.')},
 enter(o){this.init(o);const t=this.t(o);if(o.hp<=0){toast('This vehicle is wrecked. Use a Repair Kit (R) to get it running.');return}
  if(o.k==='car'&&!o.own&&!o.co&&typeof Law!=='undefined')Law.theft(o);
  Pl.veh=o;o.drv=true;o.door=.35;o.stall=0;if(o.sol){o.sol.off=true;if(o.own)Dyn.sol=Dyn.sol.filter(q=>q!==o.sol)}Pl.x=o.x;Pl.y=o.y;Pl.vx=Pl.vy=0;Pl.sit=null;
  if(typeof Aud!=='undefined')Aud.engineOn(o);
  toast(Cfg.drv==='classic'?'W gas · S brake/reverse · A/D steer · Space handbrake · H horn · E exit':'WASD drive (the car heads where you press) · hold S to reverse · Space brake · H horn · E exit')},
 /* park a vehicle where it stands (static world car, or owned vehicle kept in the dynamic list so it never vanishes) */
 park(o,r){const t=this.t(o);if(o.own){if(o.sol)Dyn.sol=Dyn.sol.filter(q=>q!==o.sol);o.sol=r;Dyn.sol.push(r);if(!Dyn.list.includes(o)){o.key=o.y;Dyn.list.push(o)}}
  else{World.addSol(r);o.sol=r;World.addDraw(o,o.x-t.len-12,o.y-42,2*t.len+24,46)}o.key=o.y},
 exit(){const o=Pl.veh,t=this.t(o);if(Math.abs(o.spd)>30){toast('Slow down before getting out!');return}
  o.spd=0;const c=Math.cos(o.ang),s=Math.sin(o.ang),hz=Math.abs(c)>=Math.abs(s),L=t.len,cd=hz?[[0,10],[0,-18],[-L-6,-2],[L+6,-2]]:[[14,-6],[-14,-6],[0,10],[0,-L-12]];let px=o.x,py=o.y+10;
  for(const[dx,dy]of cd){const x=o.x+dx,y=o.y+dy;if(!World.hit(x-5,y-5,10,5)&&!Dyn.hit(x-5,y-5,10,5)){px=x;py=y;break}}
  const r=hz?{x:o.x-L,y:o.y-8,w:2*L,h:8}:{x:o.x-6,y:o.y-Math.round(L*1.3),w:12,h:Math.round(L*1.3)};this.park(o,r);
  Pl.veh=null;this.skidding=false;o.drv=false;o.door=.35;Pl.x=px;Pl.y=py;Pl.vx=Pl.vy=0;Pl.face='d';if(typeof Aud!=='undefined')Aud.engineOff();toast('You step out.')},
 refuel(o,p){const t=this.t(o),c=this.cost(o);if(o.fuel>=t.fuel-.5){toast('The tank is already full.');return}
  const fm=Eco.fuelMulHere();if(PD.money<c){const u=Math.floor(PD.money/(.6*fm));if(u<1){toast('Not enough money for fuel');return}Eco.spend(Math.ceil(u*.6*fm),'Fuel: '+t.n);o.fuel+=u;toast('You add '+u+' units of fuel with your last cash.');return}
  Eco.spend(c,'Fuel: '+t.n);o.fuel=t.fuel;toast('Tank filled for $'+c)},
 drive(dt){const o=Pl.veh,t=this.t(o),classic=Cfg.drv==='classic',up=K.KeyW||K.ArrowUp,dn=K.KeyS||K.ArrowDown,lf=K.KeyA||K.ArrowLeft,rt=K.KeyD||K.ArrowRight,U=o.up||{},eng=U.eng||0,hnd=U.hnd||0,bkU=U.brk||0,tyU=U.tyr||0,wet=1-Env.rain*.35*(1-.25*tyU),dmf=Math.min(1,o.hp/t.hp);
  if(o.stall>0)o.stall-=dt;if(o.door>0)o.door-=dt;
  const alive=o.hp>0&&o.fuel>0&&!(o.stall>0);
  for(const k of['hurt','atk','use','act','icd'])if(Pl[k]>0)Pl[k]=Math.max(0,Pl[k]-dt);
  const tt=World.tileAt(o.x/TS|0,(o.y-4)/TS|0),road=(tt===T.ROAD||tt===T.BRIDGE||tt===T.WALK||tt===T.CONC),tf=road?1:tt===T.DIRT?(o.wheel==='off'?1:.9):(o.wheel==='off'?.92:.8),mx=t.top*(1+.06*eng)*tf*(1-Env.rain*.1)*(.7+.3*dmf);
  const ac0=t.acc*(1+.08*eng),tr0=t.turn*(1+.08*hnd)*(o.wheel==='sport'?1.05:1);
  let acc=0,brk=0,steer=0;const sf=Math.max(.5,Math.min(1,Math.abs(o.spd)/55)),tr=tr0*1.5*(.6+.4*wet)*sf;
  if(classic){
   if(alive&&up)acc=ac0;if(dn){if(o.spd>12)brk=1;else if(alive)acc=-ac0*.6}
   steer=(rt?1:0)-(lf?1:0);if(steer)o.ang+=steer*tr*dt*(o.spd<-3?-1:1)*(Math.abs(o.spd)<4?Math.abs(o.spd)/4:1);
  }else{
   const ddx=(rt?1:0)-(lf?1:0),ddy=(dn?1:0)-(up?1:0),dfS=Math.atan2(Math.sin(Math.PI/2-o.ang),Math.cos(Math.PI/2-o.ang));
   if(dn&&!up&&Math.abs(dfS)>1.9){/* S while the car points away from south: back up instead of doing a U-turn (A/D steer while reversing) */
    if(o.spd>12)brk=1;else if(alive)acc=-ac0*.6;
    steer=(rt?1:0)-(lf?1:0);if(steer)o.ang+=steer*tr*dt*(o.spd<-3?-1:1)*(Math.abs(o.spd)<4?Math.abs(o.spd)/4:1)}
   else if(alive&&(ddx||ddy)){let df=Math.atan2(ddy,ddx)-o.ang;df=Math.atan2(Math.sin(df),Math.cos(df));if(Math.abs(df)>1.9&&o.spd>45)brk=1;else acc=ac0*(Math.abs(df)>1.2?.5:1);steer=Math.sign(df);o.ang+=Math.sign(df)*Math.min(Math.abs(df),tr*dt)}
  }
  /* damaged vehicles pull to one side and can stall */
  if(dmf<.35&&Math.abs(o.spd)>20){o.ang+=Math.sin(Env.t*900+o.x*.01)*.9*(.35-dmf)/.35*dt;if(Math.random()<(.35-dmf)*.25*dt&&!(o.stall>0)){o.stall=1.2+Math.random();toast('The engine stalls!')}}
  const hb=!!K.Space;o.brkl=brk||hb||(classic&&dn&&o.spd>12);o.ind=steer;o.acc=acc;
  o.spd+=acc*dt;const bf=260*(t.brk||1)*(1+.12*bkU)*wet;if(brk)o.spd-=Math.min(Math.max(0,o.spd),bf*dt);if(hb)o.spd-=Math.sign(o.spd)*Math.min(Math.abs(o.spd),bf*1.15*dt);else if(!acc&&!brk)o.spd-=Math.sign(o.spd)*Math.min(Math.abs(o.spd),55*dt);o.spd-=o.spd*.3*dt;
  if(o.spd>mx)o.spd=Math.max(mx,o.spd-120*dt);if(o.spd<-mx/3)o.spd=-mx/3;/* reverse tops out at a third of the car's top speed in its current condition */
  const c=Math.cos(o.ang),s=Math.sin(o.ang),cw=t.cw||12,ch=t.ch||8;let hitf=false;
  const nx=o.x+c*o.spd*dt;if(World.hit(nx-cw/2,o.y-9,cw,ch))hitf=true;else o.x=nx;
  const ny=o.y+s*o.spd*dt;if(World.hit(o.x-cw/2,ny-9,cw,ch))hitf=true;else o.y=ny;
  o.wr=(o.wr||0)+o.spd*dt*.45;
  /* crashing into traffic */
  if(typeof Traf!=='undefined')for(const q of Traf.l){const hz=q.dir%2===0,rx=hz?q.x-11:q.x-6,ry=hz?q.y-8:q.y-16,rw=hz?22:12,rh=hz?8:16;if(o.x-cw/2<rx+rw&&o.x+cw/2>rx&&o.y-9<ry+rh&&o.y-9+ch>ry){hitf=true;q.spd=0;q.bl=Math.max(q.bl,1);if(typeof Law!=='undefined')Law.crash(o,q);o.x-=c*Math.sign(o.spd||1)*1.5;o.y-=s*Math.sign(o.spd||1)*1.5}}
  if(hitf){const im=Math.abs(o.spd);if(im>45){const dmg=(im-35)*.3*(100/Math.max(60,t.hp))**.35;o.hp=Math.max(0,o.hp-dmg);if(im>110&&t.cls!=='bus'&&t.cls!=='truck')damage(4);toast(o.hp<=0?'The vehicle is wrecked!':'Crash!');Veh.spark(o.x+c*8,o.y-6,im>90?10:5);if(typeof Aud!=='undefined')Aud.crash(im)}o.spd=-o.spd*.25}
  if(Math.abs(o.spd)>(o.spd<0?14:35))for(const d of NPC.act){/* reversing tops out near 37, so backing over someone counts from a lower speed */if(d.mode==='down')continue;if(Math.hypot(d.x-o.x,d.y-(o.y-4))<11){const sg=o.spd<0?-1:1;NPC.hurt(d,Math.max(4,Math.abs(o.spd)/4|0));d.vx=c*90*sg;d.vy=s*90*sg;o.spd*=.7}}
  o.fuel=Math.max(0,o.fuel-Math.abs(o.spd)*dt*.0018*(t.burn||1)*(1+.08*eng));if(o.fuel<=0&&!o.dry){o.dry=1;toast('Out of fuel! Find a pump or use a Fuel Can (R when you step out).')}if(o.fuel>0)o.dry=0;
  /* tyre marks + exhaust */
  this.fxT=(this.fxT||0)-dt;if(this.fxT<=0){this.fxT=.07;const sk=Math.abs(o.spd)>55&&(brk||hb||(Math.abs(steer)&&Math.abs(o.spd)>t.top*.8&&!road));if(sk){this.skids.push({x:o.x-c*6,y:o.y-3-s*6,t:5});if(!this.skidding&&Sfx.level('skid'))Aud.skid()}
   this.skidding=!!sk;
   if(acc>0&&alive&&Math.abs(o.spd)<t.top*.85||dmf<.4)this.puff(o.x-c*(t.len-2),o.y-5,dmf<.4?'#555':'rgba(160,160,160,.7)')}
  Pl.x=o.x;Pl.y=o.y;Pl.moving=false;Pl.key=o.y;o.key=o.y;PD.stats.dist+=Math.abs(o.spd)*dt/TS;Pl.face=Math.abs(c)>=Math.abs(s)?(c>0?'r':'l'):(s>0?'d':'u');
  if(PD.hp<=0){Veh.exit2()}},
 skids:[],fx:[],
 puff(x,y,c){this.fx.push({k:'s',x,y,t:.55,c})},
 spark(x,y,n){for(let i=0;i<n;i++){const a=Math.random()*6.283,v=30+Math.random()*60;this.fx.push({k:'p',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-30,t:.3+Math.random()*.2,c:Math.random()<.5?'#ffd23f':'#fff'})}},
 fxUpdate(dt){for(let i=this.skids.length-1;i>=0;i--){this.skids[i].t-=dt;if(this.skids[i].t<=0)this.skids.splice(i,1)}if(this.skids.length>140)this.skids.splice(0,this.skids.length-140);
  for(let i=this.fx.length-1;i>=0;i--){const f=this.fx[i];f.t-=dt;if(f.k==='p'){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=140*dt}else{f.y-=14*dt;f.x+=Math.sin(f.t*9)*.15}if(f.t<=0)this.fx.splice(i,1)}if(this.fx.length>120)this.fx.splice(0,this.fx.length-120)},
 fxDraw(){if(Pl.in||!World.tiles)return;const g=ctx,z=ZM();g.setTransform(z,0,0,z,-Math.round(Cam.x*z),-Math.round(Cam.y*z));g.imageSmoothingEnabled=false;
  g.fillStyle='rgba(20,20,20,.35)';for(const k of this.skids){g.globalAlpha=Math.min(1,k.t/2);g.fillRect(Math.round(k.x),Math.round(k.y),2,2)}g.globalAlpha=1;
  for(const f of this.fx){if(f.k==='p'){g.fillStyle=f.c;g.fillRect(Math.round(f.x),Math.round(f.y),2,2)}else{g.globalAlpha=Math.min(.7,f.t*1.4);g.fillStyle=f.c;const r=Math.round(2+(0.55-f.t)*6);g.fillRect(Math.round(f.x)-r/2|0,Math.round(f.y)-r/2|0,r,r);g.globalAlpha=1}}},
 exit2(){const o=Pl.veh;if(o){o.spd=0;o.drv=false;const r={x:o.x-12,y:o.y-8,w:24,h:8};World.addSol(r);o.sol=r}Pl.veh=null},
 spr(g,x,y,c,s,ty,col,hf,t){const hz=Math.abs(c)>=Math.abs(s),night=Env.night>.3;
  if(hz){g.save();if(c<0){g.translate(x,0);g.scale(-1,1);g.translate(-x,0)}sh(g,x,y,26);Q(g,'#111',x-9,y-3,5,3);Q(g,'#111',x+4,y-3,5,3);
   const van=ty.n==='Delivery Van',sp=ty.n==='Sports Car',pk=ty.n==='Pickup Truck',th=van?13:sp?8:10;Q(g,col,x-12,y-th,24,th-2);Q(g,'rgba(255,255,255,.2)',x-12,y-th,24,2);
   if(van){Q(g,'#fff',x-12,y-th,24,3);Q(g,'#9fd3f0',x+3,y-th+3,7,4)}else if(pk){Q(g,col,x,y-14,10,5);Q(g,'#9fd3f0',x+2,y-13,6,4);Q(g,'#222',x-11,y-10,9,2)}else if(sp){Q(g,col,x-4,y-11,9,3);Q(g,'#9fd3f0',x-2,y-10,5,2);Q(g,'#fff',x-12,y-6,24,1)}else{Q(g,col,x-7,y-14,13,5);Q(g,'#9fd3f0',x-6,y-13,5,4);Q(g,'#9fd3f0',x+1,y-13,5,4)}
   if(ty.n==='Taxi')Q(g,'#fff',x-2,y-16,4,2);Q(g,night?'#fff4b0':'#ddd',x+11,y-8,2,2);Q(g,'#a22',x-12,y-8,1,2);g.restore()}
  else{const dn=s>0;sh(g,x,y,14);for(const[a,b]of[[-7,-14],[5,-14],[-7,-4],[5,-4]])Q(g,'#111',x+a,y+b,2,4);Q(g,col,x-6,y-17,12,17);Q(g,'rgba(255,255,255,.2)',x-6,y-17,12,2);
   if(dn){Q(g,'#9fd3f0',x-4,y-13,8,4);Q(g,night?'#fff4b0':'#ddd',x-5,y-3,2,2);Q(g,night?'#fff4b0':'#ddd',x+3,y-3,2,2)}else{Q(g,'#7ab0cc',x-4,y-10,8,4);Q(g,'#a22',x-5,y-3,2,2);Q(g,'#a22',x+3,y-3,2,2)}
   if(ty.n==='Taxi')Q(g,'#fff',x-2,y-19,4,2)}
  if(hf<.35){for(let i=0;i<3;i++)Q(g,'rgba(50,50,50,'+(.5-i*.12)+')',x-3+Math.round(Math.sin(t*6+i)*3)+i*2,y-18-i*5-((t*18+i*7)%6|0),5,5)}if(hf<=0)Q(g,'rgba(0,0,0,.3)',x-12,y-14,24,12)}};
DR.car=function(g,o,t){Veh.init(o);const ty=Veh.t(o);Veh.spr(g,Math.round(o.x),Math.round(o.y),Math.cos(o.ang||0),Math.sin(o.ang||0),ty,CARC[o.v%6],o.hp/ty.hp,t)};
const DX=[1,0,-1,0],DY=[0,1,0,-1];
const Traf={l:[],tm:0,
 road(x,y){const t=World.tileAt(x,y);return(t===T.ROAD||t===T.BRIDGE)&&!(World.pier&&World.pier.has(y*W+x))},
 update(dt){const h=Env.t,rush=(h>=7.5&&h<9.5)||(h>=16.5&&h<18.5),px=Pl.x,py=Pl.y,rg=World.sites[World.region[Math.min(H-1,py/TS|0)*W+Math.min(W-1,px/TS|0)]].t,urb=rg===0||rg===1||rg===4;
  const tg=Math.round((urb?7:2)*Cfg.npc*(rush?1.6:h>=23||h<5?.3:1));this.tm-=dt;
  if(this.l.length<tg&&this.tm<=0){this.tm=.7;this.spawn()}
  for(let i=this.l.length-1;i>=0;i--){const c=this.l[i];if(!c.cop&&!c.emg&&(Math.hypot(c.x-px,c.y-py)>680||this.l.length>tg+4)){this.l.splice(i,1);continue}this.step(c,dt);this.hitPlayer(c,dt)}},
 spawn(){for(let k=0;k<12;k++){const a=NPC.rn()*6.283,r=260+NPC.rn()*260,x=Pl.x+Math.cos(a)*r,y=Pl.y+Math.sin(a)*r,tx=x/TS|0,ty=y/TS|0;if(!this.road(tx,ty))continue;
   const X=tx*TS+8,Y=ty*TS+8;if(this.l.some(c=>Math.hypot(c.x-X,c.y-Y)<30)||World.hit(X-8,Y-8,16,8))continue;const ds=[];for(let d=0;d<4;d++)if(this.road(tx+DX[d],ty+DY[d]))ds.push(d);if(!ds.length)continue;
   const pool=NPC.all.filter(d=>d.type==='driver'),dr=pool.length?pool[NPC.rn()*pool.length|0]:null;const car={k:'tcar',x:X,y:Y,v:NPC.rn()*6|0,dir:ds[NPC.rn()*ds.length|0],spd:0,tg:108+NPC.rn()*10,key:Y,lt:-1,bl:0,d:dr};if(typeof Transport!=='undefined')Transport.dress(car);this.l.push(car);return}},
 /* A driver only stops for a person on foot who is at least 4 tiles ahead when they step into the lane. Closer than that there is no time to react, so the car keeps going and hits them. */
 seePlayer(c,ln,ax,ay){if(Pl.veh)return Math.hypot(Pl.x-ax,Pl.y-4-ay)<13;if(Pl.in){c.pbk=0;return false}
  const px=Pl.x-c.x,py=Pl.y-4-c.y,fw=px*DX[c.dir]+py*DY[c.dir],lt=Math.abs(px*DY[c.dir]-py*DX[c.dir]);
  if(lt<11&&fw>0&&fw<9*TS){if(c.pbk)return true;if(fw>=4*TS){c.pbk=1;return true}return false}
  c.pbk=0;return false},
 hitPlayer(c,dt){c.hitT=(c.hitT||0)-dt;if(Pl.veh||Pl.in||c.spd<22||c.hitT>0||PD.hp<=0)return;const L=c.len||11,h=c.dir%2===0?{x:c.x-L,y:c.y-8,w:2*L,h:8}:{x:c.x-6,y:c.y-Math.round(L*1.4),w:12,h:Math.round(L*1.4)},qx=Pl.x,qy=Pl.y-4;
  if(qx>h.x-3&&qx<h.x+h.w+3&&qy>h.y-3&&qy<h.y+h.h+3){c.hitT=1.6;const n=Math.round(Math.min(70,Math.max(10,(c.spd-15)*.55)));damage(n,'car');Pl.vx=DX[c.dir]*130;Pl.vy=DY[c.dir]*130;c.spd*=.65;toast('A car hit you!');try{Veh.spark(Pl.x,Pl.y-6,7);if(typeof Aud!=='undefined')Aud.crash(c.spd)}catch(e){}}},
 blocked(c){const ln=(c.len||12)+3,ax=c.x+DX[c.dir]*ln,ay=c.y+DY[c.dir]*ln;if(typeof Transport!=='undefined'&&Transport.red(c))return 5;if(this.seePlayer(c,ln,ax,ay))return 1;for(const o of this.l)if(o!==c&&Math.hypot(o.x-ax,o.y-ay)<14)return 2;for(const d of NPC.act)if(d.mode!=='down'&&Math.hypot(d.x-ax,d.y-4-ay)<10)return 3;if(World.hitS(ax-5,ay-6,10,6))return 4;return 0},
 step(c,dt){const tx=c.x/TS|0,ty=c.y/TS|0,i=ty*W+tx;if(c.lt!==i){const cx=tx*TS+8,cy=ty*TS+8;if(Math.abs(c.x-cx)<2&&Math.abs(c.y-cy)<2||(c.dir%2===0?Math.abs(c.x-cx)<2:Math.abs(c.y-cy)<2)){c.lt=i;const op=[];for(let d=0;d<4;d++)if((c.cop||c.emg||d!==(c.dir+2)%4)&&this.road(tx+DX[d],ty+DY[d]))op.push(d);
    if(!op.length)c.dir=(c.dir+2)%4;else if(!c.cop&&!c.emg&&op.includes(c.dir)&&(op.length<2||NPC.rn()<.7))c.dir=c.dir;else c.dir=(c.cop||c.emg)&&op.length?op.reduce((m,d)=>Math.hypot((c.emg?c.emg.x:Pl.x)-(c.x+DX[d]*TS),(c.emg?c.emg.y:Pl.y)-(c.y+DY[d]*TS))<Math.hypot((c.emg?c.emg.x:Pl.x)-(c.x+DX[m]*TS),(c.emg?c.emg.y:Pl.y)-(c.y+DY[m]*TS))?d:m,op[0]):op[NPC.rn()*op.length|0];
    if(c.dir%2===0)c.y=cy;else c.x=cx}}
  const b=this.blocked(c);if(b){c.spd=Math.max(0,c.spd-160*dt);if(b!==5)c.bl+=dt;if(c.bl>7){c.dir=(c.dir+2)%4;c.bl=0}}else{c.bl=0;c.spd=Math.min(c.tg*(1-Env.rain*.2)*(typeof Sim!=='undefined'?Sim.trafMul(c):1),c.spd+90*dt)}
  c.x+=DX[c.dir]*c.spd*dt;c.y+=DY[c.dir]*c.spd*dt;c.key=c.y},
 rects(){return this.l.map(c=>{const L=c.len||11;return c.dir%2===0?{x:c.x-L,y:c.y-8,w:2*L,h:8}:{x:c.x-6,y:c.y-Math.round(L*1.4),w:12,h:Math.round(L*1.4)}})},
 visible(x,y,w,h){return this.l.filter(c=>c.x>x&&c.x<x+w&&c.y>y&&c.y<y+h+20)}};
DR.tcar=function(g,c,t){Veh.spr(g,Math.round(c.x),Math.round(c.y),DX[c.dir],DY[c.dir],VT[c.v%6],CARC[c.v%6],1,t)};
