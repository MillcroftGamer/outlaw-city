'use strict';
/* ===== INTERIORS: engine + layouts ===== */
const HOMEB=['House','Cabin','Farmhouse','Apartments'];
function lHome(L){const{P,wall,W,H,b}=L,cab=b.n==='Cabin',px=cab?0:Math.round(W*.34/16)*16;
 if(!cab){wall(px,32,4,H-96);wall(px,H-36,4,28)}
 P('bed',12,36,20,32,{c:['#3a6aa8','#a83a3a','#3aa86a'][b.sd*3|0]});P('drawer',36,32,16,12);P('lamp',px>60?px-14:56,34,6,12);
 P('sw',(cab?W/2:px)+6,20,4,7,{ns:1});P('bookcase',12,H-32,16,20);P('plant',px>0?px-20:W-24,H-28,8,14);
 const x0=cab?W/2:px+8;P('fridge',x0,32,14,22);P('stove',x0+16,32,14,16);P('kc',x0+32,32,28,12);
 P('tv',W-26,32,16,12);P('rug',W-58,50,44,26,{ns:1,c:'#7a4a4a'});P('sofa',W-52,60,32,14,{c:['#6a4a7a','#4a6a8a','#8a5a4a'][b.sd*3|0]});
 P('table',x0+6,76,24,14,{});P('chair',x0+12,66,8,8);P('chair',x0+12,92,8,8)}
function lShop(L){const{P,W,H,b,kp,spot}=L,rk=b.biz==='clothing',sc=rk?'rack':'shelf';
 for(let x=12;x<W-56;x+=28)P(sc,x,32,24,12);P(sc,24,62,56,12);if(W>=176)P(sc,W-96,62,48,12);
 P('cnt',W-72,H-44,56,12);kp(W-44,H-46);P('vend',12,H-34,12,18,{biz:'vend'});P('crates',W-44,32,14,12);P('crates',W-28,32,14,12);
 if(b.biz==='repair'){P('tire',34,H-30,10,10);P('tire',46,H-30,10,10);P('wbench',60,H-34,28,12)}
 if(b.biz==='petrol'||b.biz==='grocery')P('cooler',12,H-60,12,16);
 if(b.biz==='clothing')P('mirror',W-20,H-70,12,18);
 if(b.biz==='medical')P('bed',W-26,70,20,32,{c:'#9ad'});
 [[30,56],[76,56],[120,56],[40,100]].forEach(s=>L.ps(s[0],s[1]))}
function lRest(L){const{P,W,H,b,kp}=L;P('stove',12,32,14,16,{on:true});P('fridge',28,32,14,22);P('kc',44,32,28,12);P('cnt',12,64,72,12);kp(48,62);
 for(let x=96;x<W-24;x+=40)for(let y=44;y<H-30;y+=40){P('table',x,y,16,12,{rest:1});P('chair',x+4,y-9,8,8);P('chair',x+4,y+13,8,8);L.ps(x+8,y-1);L.ps(x+8,y+22)}
 P('plant',W-18,32,8,14);P('vend',12,H-34,12,18,{biz:'vend'})}
function lBank(L){const{P,wall,W,H,b}=L,ty=Math.round(H/2/16)*16;
 P('teller',12,ty,W-72,10);const ow=b.ws.find(d=>d.type==='owner');if(ow)L.tell(ow,(W-72)/2,ty-2);
 P('desk',20,36,24,12,{pc:1});P('cab',52,32,14,20);P('cab',68,32,14,20);
 wall(W-60,32,4,40);wall(W-60,68,16,4);wall(W-28,68,20,4);P('vdoor',W-44,68,16,4,{});P('safe',W-50,36,14,14,{lock:1});P('crates',W-32,40,14,12);
 P('chair',12,H-30,8,8);P('chair',24,H-30,8,8);P('plant',W-24,H-26,8,14);P('mirror',W-24,ty+16,12,18)}
function lOffice(L){const{P,W,H,b}=L;for(let r=0;r<2;r++)for(let c=0;c<3;c++){P('desk',16+c*52,48+r*40,28,12,{pc:1});P('chair',26+c*52,61+r*40,8,8)}
 P('cab',W-24,32,14,20);P('cooler',W-42,32,12,14);P('safe',W-22,H-26,14,14,{lock:1});P('plant',12,32,8,14)}
function lWare(L){const{P,W,H}=L;for(let x=12;x<W-30;x+=28)P('shelf',x,32,24,12);
 for(let r=0;r<2;r++)for(let c=0;c<2;c++)P(r%2?'pallet':'crates',24+c*48,60+r*28,24,14);P('crates',120,60,24,14);P('locker',W-22,32,14,20);P('wbench',12,H-30,28,12)}
function lFact(L){const{P,W,H}=L;for(let c=0;c<3;c++)P('machine',16+c*52,36,28,20);P('conv',16,70,W-32,8);P('wbench',16,92,28,12);P('locker',W-22,92,14,20);P('cooler',54,92,12,14);P('machine',72,92,28,20)}
function lChurch(L){const{P,W,H}=L;P('altar',W/2-12,34,24,10);for(let i=0;i<4;i++){P('pew',20,60+i*16,56,8);P('pew',W-76,60+i*16,56,8)}P('plant',12,34,8,14);P('plant',W-20,34,8,14)}
function lBarn(L){const{P,W,H}=L;P('hay',16,36,16,12);P('hay',36,36,16,12);P('hay',16,62,16,12);P('hay',W-40,36,16,12);P('cab',W-24,62,14,20);P('crates',60,40,14,12);P('wbench',16,H-30,28,12)}
const Int={b:null,W:0,H:0,o:[],sol:[],pw:[],ps:[],lit:true,kpOn:false,fl:'wood',
 hit(x,y,w,h){if(x<0||y<0||x+w>this.W||y+h>this.H+6)return true;for(const r of this.sol){if(r.o&&r.o.open)continue;if(x<r.x+r.w&&x+w>r.x&&y<r.y+r.h&&y+h>r.y)return true}return false},
 free(w,h){for(let i=0;i<40;i++){const x=12+(NPC.rn()*(this.W-24-w)|0),y=36+(NPC.rn()*(this.H-52-h)|0);if(!this.hit(x,y,w,h)&&!(x<this.W/2+20&&x+w>this.W/2-20&&y+h>this.H-44))return[x,y]}return null},
 gen(b){const sz=b.leg&&LSZ[b.leg],W=this.W=sz?sz[0]*16:Math.max(11,Math.min(14,b.w+3))*16,H=this.H=sz?sz[1]*16:Math.max(8,Math.min(11,b.h+3))*16;this.o=[];this.sol=[];this.pw=[];this.ps=[];this.b=b;this.lit=b.lit!==undefined?b.lit:!b.ab;let c=0;const R=()=>hash(b.x,b.y,700+c++);
  const P=(k,x,y,w,h,e)=>{const o={k,x,y,w,h,s:R()*7|0,...e};this.o.push(o);if(!o.ns)this.sol.push({x,y,w,h,o});return o};
  const wall=(x,y,w,h)=>{const r={x,y,w,h,wall:1};this.pw.push(r);this.sol.push(r)};
  this.sol.push({x:0,y:0,w:W,h:32},{x:0,y:0,w:8,h:H},{x:W-8,y:0,w:8,h:H},{x:0,y:H-8,w:W/2-8,h:8},{x:W/2+8,y:H-8,w:W/2-8,h:8},{x:W/2-8,y:H-2,w:16,h:8});
  P('mat',W/2-8,H-10,16,8,{ns:1});
  const biz=b.biz,live=!b.ab;this.kpOn=!!(live&&b.kp&&b.hrs&&NPC.open(b)&&(!b.own||b.emp.length));
  const L={P,wall,W,H,b,spot:null,pp:(r,x,y,n)=>mkPerson(P,b,r,x,y,n),ps:(x,y)=>this.ps.push([x,y]),
   kp:(x,y)=>{if(this.kpOn){const d=b.kp;P('ipn',x-6,y-14,12,14,{ns:1,d,px:Object.assign({},d,{x,y,face:'d',mode:'norm',vx:0,vy:0,near:true,em:null})})}},
   tell:(d,x,y)=>{if(live)P('ipn',x-6,y-14,12,14,{ns:1,d,px:Object.assign({},d,{x,y,face:'d',mode:'norm',vx:0,vy:0,near:true,em:null})})}};
  this.fl=b.leg?LFL[b.leg]:HOMEB.includes(b.n)?'wood':biz==='bank'||b.n==='Church'?'stone':b.n==='Office'?'carpet':b.n==='Barn'?'hay':b.n==='Warehouse'||b.n==='Factory'?'conc':'tile';
  if(b.leg)LAY[b.leg](L);else if(HOMEB.includes(b.n))lHome(L);else if(biz==='restaurant')lRest(L);else if(biz==='bank')lBank(L);else if(biz)lShop(L);else if(b.n==='Office')lOffice(L);else if(b.n==='Warehouse')lWare(L);else if(b.n==='Factory')lFact(L);else if(b.n==='Church')lChurch(L);else lBarn(L);
  if(typeof Housing!=='undefined'&&Housing.mine(b)){const q=this.free(18,14);if(q)P('stash',q[0],q[1],18,14)}
  if(b.sec){P('panel',W-56,H-44,48,36,{wc:b.wall});P('cache',W-44,H-34,16,12);this.o.find(o=>o.k==='bookcase')||P('bookcase',W-24,H-60,16,20)}
  if(b.ab||(!biz&&!b.leg&&NPC.rn()<.5)){const f=this.free(16,12);if(f)P('drawer',f[0],f[1],16,12,{st:b.ab?(b.sd*997|0)%12:null})}
  if(b.ab){const f=this.free(16,12);if(f)P('cab',f[0],f[1],14,16)}
  if(live&&b.hq&&typeof Fac!=='undefined'&&Fac.on&&Fac.F[b.hq]){const f=Fac.F[b.hq];for(const d of[f.ld].concat(f.mem.filter(m=>m.work===b).slice(0,2))){if(!d||this.o.some(o=>o.d===d))continue;const q=this.free(14,16);if(q){const x=q[0]+7,y=q[1]+15;P('ipn',x-6,y-14,12,14,{ns:1,d,px:Object.assign({},d,{x,y,face:'d',mode:'norm',vx:0,vy:0,near:true,em:null})})}}}
  if(live&&this.ps.length){const pool=NPC.all.filter(d=>d.site===b.site&&!['shop','police','crim','guard'].includes(d.type)),h=Env.t|0,meal=(h>=12&&h<14)||(h>=18&&h<21),n=Math.min(this.ps.length,(biz==='restaurant'?(meal?4:1):(h>=16&&h<18?3:1+(h%2)))+(typeof Weather!=='undefined'&&Weather.bad()?1:0));
   for(let i=0;i<n&&pool.length;i++){const d=pool[(hash(b.x,b.y,h*13+i)*pool.length)|0],s=this.ps[(i*3+h)%this.ps.length];if(this.o.some(o=>o.k==='ipn'&&o.d===d))continue;P('ipn',s[0]-6,s[1]-14,12,14,{ns:1,d,px:Object.assign({},d,{x:s[0],y:s[1],face:s[1]>this.H/2?'u':'d',mode:'norm',vx:0,vy:0,near:true,em:null})})}}},
 enter(b){if(typeof Stealth!=='undefined')Stealth.door();this.gen(b);Pl.in=b;Pl.ox=Pl.x;Pl.oy=Pl.y;Pl.x=this.W/2;Pl.y=this.H-12;Pl.vx=Pl.vy=0;Pl.face='u';Pl.sit=null;cand=null;K.ShiftLeft=K.ShiftRight=false;Cam.snap=true;b.vis=(b.vis|0)+1;toast(bName(b));Disc.visit(b);Jobs.onEnter(b);if(b.own)Biz.desk(b)},
 exit(){const b=this.b;Pl.in=null;let x=(b.x+b.dc)*TS+8,y=(b.y+b.h)*TS+10;if(World.hit(x-5,y-5,10,5)){const p=NPC.nearPass(x,y,3);if(p){x=p[0];y=p[1]}}Pl.x=x;Pl.y=y;Pl.vx=Pl.vy=0;Pl.face='d';Pl.sit=null;Cam.snap=true;this.b=null;toast('You step outside.')},
 wallOk(x0,y0,x1,y1){const d=Math.hypot(x1-x0,y1-y0);for(let s=3;s<d;s+=3){const x=x0+(x1-x0)*s/d,y=y0+(y1-y0)*s/d;for(const r of this.pw)if(x>r.x&&x<r.x+r.w&&y>r.y&&y<r.y+r.h)return false}return true},
 scan(){let bs=1e9,c=null;const px=Pl.x,py=Pl.y-2,fv={u:[0,-1],d:[0,1],l:[-1,0],r:[1,0]}[Pl.face]||[0,1];for(const o of this.o){if(!IA[o.k])continue;const dx=Math.max(o.x-px,0,px-(o.x+o.w)),dy=Math.max(o.y-py,0,py-(o.y+o.h)),d=Math.hypot(dx,dy),rj=o.k==='jt'&&(o.sub==='ticket'||o.sub==='cook');/* the diner job's order ticket and kitchen pass get a longer reach: the ticket sits behind the table, so from the front the table or the seated customer was always closer */if(d>=(rj?28:14))continue;const mx=o.x+o.w/2-px,my=o.y+o.h/2-py,L=Math.hypot(mx,my)||1,sc=(d+3)*(1+.6*(1-(mx*fv[0]+my*fv[1])/L))*(rj?.1:(o.k==='qprop'||o.k==='sqprop')?.25:1);if(sc<bs&&this.wallOk(px,py,o.x+o.w/2,o.y+o.h/2)&&IA[o.k](o)){bs=sc;c={k:'io',o}}}return c},
 out(o){const cx=o.x+o.w/2,cy=o.y+o.h/2;for(const[x,y]of[[cx,o.y+o.h+8],[cx,o.y-6],[o.x-6,cy],[o.x+o.w+6,cy]])if(!this.hit(x-4,y-3,8,3))return[x,y];return[cx,o.y+o.h+8]},
 sit(o){const q=this.out(o);sitAt(o.x+o.w/2,o.y+o.h-1,'u',q[0],q[1])},
 sleep(){const t=Env.t,to=(t>=20||t<5)?7:(t+2)%24;Env.t=to;PD.hp=PD.max;PD.st=PD.smax;const hm=typeof Housing!=='undefined'&&Housing.mine(Pl.in);PD.heat=Math.max(0,PD.heat-(hm?3:1));Pl.noHit=0;toast((hm?'You sleep soundly at home until ':'You sleep until ')+((to|0)<10?'0':'')+(to|0)+':00. Health and stamina restored.')},
 tv(o){o.on=true;panel('Television',Disc.tvText(0),[['Next channel',()=>N(Disc.tvText(1),['OK',()=>null])],['Turn off',()=>{o.on=false;return null}],['Close',()=>null]])},
 pc(){const back=['Back',()=>m()],m=()=>N('Terminal ready. '+Env.label(),['Bank balance',()=>N('Account balance: $'+PD.bank+'\nCash on hand: $'+PD.money+'\n(Savings earn 1% interest a day, max $50.)',back)],['Local events',()=>N(Ev.report(),back)],['Read emails',()=>N(Disc.email(),back)],['Log off',()=>null]);const n=m();panel('Computer',n.t,n.c)},
 trade(shelf){const b=this.b;if(!shelf&&b.kp&&this.kpOn){Dlg.open(b.kp);return}if(!b.biz||b.biz==='bank'){toast('Nothing for sale here.');return}openShop(b)},
 order(){const b=this.b,c=b.biz&&BIZ[b.biz]&&BIZ[b.biz].s.includes('meal')?Eco.price(b,'meal'):NPC.price(b,14);if(!Eco.spend(c,'Food: hot meal'))return;if(b.till!=null)b.till+=c;Eco.sale(b,c);PD.hp=Math.min(PD.max,PD.hp+30);PD.st=Math.min(PD.smax,PD.st+30);Pl.use=.5;toast('You enjoy a hot meal. +30 HP, +30 stamina')},
 bank(){Eco.ui.open('bank')},
 vault(mode){const d=this.o.find(o=>o.k==='vdoor');if(!d||d.open)return;if(mode===0){if(!takeItem('key',1)){toast('You need a Key to open the vault.');return}d.open=true;toast('The vault door swings open.')}else{if(PD.eq.weapon!=='crowbar'&&heldId()!=='crowbar'){toast('Equip a Crowbar to force the vault.');return}d.open=true;this.alarm(3);toast('You pry the vault open. The alarm is ringing!')}},
 alarm(n){if(typeof Jail!=='undefined')Jail.add('burglary');PD.heat=Math.min(5,Math.max(PD.heat,n));NPC.lastCrime=NPC.clock;PD.rep=Math.max(-100,PD.rep-4);toast('ALARM! The police have been alerted!');NPC.report(Pl.ox,Pl.oy)},
 machine(o){if(PD.st<12){toast('Too tired to operate it');return}if(o.dd===Ev.day&&o.cn>=3){toast('The machine needs to cool down. Try tomorrow.');return}PD.st-=10;o.cn=(o.dd===Ev.day?o.cn:0)+1;o.dd=Ev.day;const n=1+(NPC.rn()*2|0);addItem('scrap',n);toast('You work the machine. +'+n+' scrap')},
 books(o){const b=this.b;if(b.sec&&!b.secOpen){b.secOpen=1;this.o.forEach(p=>{if(p.k==='panel')p.open=true});toast('Click! A hidden panel slides open.');Disc.poi('sec'+b.x+'_'+b.y,'Secret room')}else panel('Bookcase',Disc.story(((b.sd*100|0)+o.s)%12))},
 draw(t){const z=ZM(),g=ctx,vw=cv.width/z,vh=cv.height/z,W=this.W,H=this.H,b=this.b;g.setTransform(1,0,0,1,0,0);g.fillStyle='#0b0e13';g.fillRect(0,0,cv.width,cv.height);
  const ox=W<=vw?(vw-W)/2:Math.max(vw-W,Math.min(0,vw/2-Pl.x)),oy=H<=vh?(vh-H)/2:Math.max(vh-H,Math.min(0,vh/2-Pl.y+8));g.setTransform(z,0,0,z,Math.round(ox*z),Math.round(oy*z));g.imageSmoothingEnabled=false;
  const F=FLR[this.fl];for(let y=32;y<H;y+=16)for(let x=0;x<W;x+=16){Q(g,((x+y)>>4)&1?F[0]:F[1],x,y,16,16);if(this.fl==='wood')Q(g,'rgba(0,0,0,.08)',x,y+7,16,1)}
  Q(g,b.wall,0,0,W,32);Q(g,'rgba(0,0,0,.25)',0,28,W,4);Q(g,'rgba(255,255,255,.15)',0,0,W,2);Q(g,'#5a4a3e',0,0,8,H);Q(g,'#5a4a3e',W-8,0,8,H);Q(g,'#5a4a3e',0,H-8,W/2-8,8);Q(g,'#5a4a3e',W/2+8,H-8,W/2-8,8);
  const sky=Ev.flash>.12?'#eef2ff':Env.night>.4?'#14203a':Env.rain>.4||Env.fog>.4?'#8a98a8':'#9fd3f0';for(let x=24;x<W-30;x+=48){Q(g,'#3a2a20',x-1,6,22,16);Q(g,b.ab?'#2a2a2a':sky,x,7,20,14);Q(g,'rgba(255,255,255,.25)',x+2,8,3,10);if(!b.ab&&Env.rain>.15)for(let i=0;i<6;i++)Q(g,'rgba(225,238,255,.75)',x+2+(i*7+x)%16,8+((t*(26+i*3)+i*5+x)%9|0),1,3);Q(g,'#3a2a20',x+9,7,2,14);if(b.ab){Q(g,'#6a4a2a',x-2,10,24,3);Q(g,'#6a4a2a',x-2,16,24,3)}}
  for(const r of this.pw){Q(g,'#6a5a4a',r.x,r.y,r.w,r.h);Q(g,'rgba(255,255,255,.2)',r.x,r.y,r.w,1)}
  const L=this.o.slice();L.push({k:'__pl',y:Pl.y,h:0});L.sort((a,b)=>(a.ns&&a.k!=='ipn'?a.y-100:a.y+(a.h||0))-(b.ns&&b.k!=='ipn'?b.y-100:b.y+(b.h||0)));
  for(const o of L){if(o.k==='__pl')DR.pl(g);else if(o.k==='ipn')IO.ipn(g,o,t);else if(IO[o.k])IO[o.k](g,o,t)}
  if(b.ab){Q(g,'rgba(110,100,80,.16)',0,32,W,H-32);for(let i=0;i<3;i++){g.strokeStyle='rgba(220,220,220,.35)';g.beginPath();g.moveTo(8,32);g.lineTo(8+10-i*3,32+8+i*3);g.moveTo(W-8,32);g.lineTo(W-18+i*3,40+i*3);g.stroke()}}
  if(!this.lit){const gr=g.createRadialGradient(Pl.x,Pl.y-8,8,Pl.x,Pl.y-8,Pl.light?100:46);gr.addColorStop(0,'rgba(0,0,12,0)');gr.addColorStop(1,'rgba(0,0,12,.84)');g.fillStyle=gr;g.fillRect(0,0,W,H)}
  else if(Env.night>.5){g.fillStyle='rgba(255,200,120,.06)';g.fillRect(0,0,W,H)}}};
function standUp(){if(Pl.sit){Pl.x=Pl.sit.ox;Pl.y=Pl.sit.oy;Pl.sit=null}}
