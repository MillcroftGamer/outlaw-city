'use strict';
/* ===== DYNAMIC OBJECTS + WORLD EVENTS ===== */
const Dyn={list:[],sol:[],
 hit(x,y,w,h){for(const r of this.sol)if(x<r.x+r.w&&x+w>r.x&&y<r.y+r.h&&y+h>r.y)return true;
  for(const c of Traf.l){const hz=c.dir%2===0,L=c.len||11,rx=hz?c.x-L:c.x-6,ry=hz?c.y-8:c.y-Math.round(L*1.4),rw=hz?2*L:12,rh=hz?8:Math.round(L*1.4);if(x<rx+rw&&x+w>rx&&y<ry+rh&&y+h>ry)return true}return false},
 visible(x,y,w,h){return this.list.filter(o=>o.x>x&&o.x<x+w&&o.y>y-10&&o.y<y+h+30)},
 add(o,s){o.key=o.y;this.list.push(o);if(s){o.sol=s;this.sol.push(s)}return o},
 remove(o){this.list=this.list.filter(q=>q!==o);if(o.sol)this.sol=this.sol.filter(s=>s!==o.sol)},
 clear(){this.list=[];this.sol=[]}};
World.hitS=World.hit;World.hit=function(x,y,w,h){return World.hitS(x,y,w,h)||Dyn.hit(x,y,w,h)};
const Ev={day:0,pt:9,tm:8,ev:[],flash:0,lt:10,rs:false,th:0,
 reset(){this.day=0;this.pt=Env.t;this.tm=6;this.ev=[];this.flash=0;this.rs=false;Dyn.clear();Traf.l=[]},
 dir(x,y){const a=Math.atan2(y-Pl.y,x-Pl.x);return['east','south-east','south','south-west','west','north-west','north','north-east'][(Math.round(a/(Math.PI/4))+8)%8]},
 report(){if(!this.ev.length)return 'Nothing special is going on nearby right now. Check back later.';return this.ev.map(e=>'• '+e.label+' – about '+Math.round(Math.hypot(e.x-Pl.x,e.y-Pl.y)/TS)+' tiles to the '+this.dir(e.x,e.y)).join('\n')},
 dayRoll(){this.day++;Eco.dayTick();if(this.day>0&&this.day%30===0){toast('A new month: salaries up 2.5%, rent, utilities and food up 3.3%.');if(Eco.say)Eco.say('New month: salaries rose 2.5%; utilities and food rose 3.3%.')}toast('A new day begins ('+Eco.dayLabel()+').')},
 update(dt){this.pt=Env.t;
  this.tm-=dt;if(this.tm<=0){this.tm=14+NPC.rn()*18;this.spawn()}
  for(const e of this.ev.slice()){e.life-=dt;const d=Math.hypot(e.x-Pl.x,e.y-Pl.y);if(e.life<=0||d>1500)this.end(e);else if(e.t==='market'&&Env.rain>.6){this.end(e);toast('The market packs up because of the rain.')}}
  if(Env.rain>.65&&Env.tgt==='storm'&&!this.rs){this.rs=true;toast('A storm is rolling in. The roads are slick and the market is closing.')}else if(Env.rain<.2)this.rs=false;
  const TH=typeof Weather!=='undefined'?Weather.thunder():Env.rain>.7?1:0;if(TH){this.lt-=dt;if(!(this.lt>0)){this.lt=(7+NPC.rn()*14)/TH;this.flash=.4;this.th=1.2+NPC.rn();if(typeof WxAudio!=='undefined'){const near=NPC.rn();WxAudio.thunder(.35+near*.45,.3+(1-near)*1.6,near<.3)}}}
  if(this.th>0){this.th-=dt;if(this.th<=0&&NPC.rn()<.5)toast('Thunder rumbles in the distance...')}
  this.flash=Math.max(0,this.flash-dt)},
 spot(pred,r0,r1){r0=r0||220;r1=r1||560;for(let i=0;i<40;i++){const a=NPC.rn()*6.283,r=r0+NPC.rn()*(r1-r0),tx=(Pl.x+Math.cos(a)*r)/TS|0,ty=(Pl.y+Math.sin(a)*r)/TS|0;if(!pred(World.tileAt(tx,ty)))continue;const X=tx*TS+8,Y=ty*TS+12;if(!World.hit(X-16,Y-12,32,16))return[X,Y]}return null},
 start(t,label,x,y,life,objs){const e={t,label,x,y,life,objs};objs.forEach(o=>o.ev=e);this.ev.push(e);const d=Math.hypot(x-Pl.x,y-Pl.y);if(d<900)toast(label+' to the '+this.dir(x,y)+' (~'+Math.round(d/TS)+' tiles)');return e},
 end(e){e.objs.forEach(o=>Dyn.remove(o));this.ev=this.ev.filter(q=>q!==e)},
 spawn(){if(this.ev.length>=4||Pl.in)return;const h=Env.t,rg=World.sites[World.region[Math.min(H-1,Pl.y/TS|0)*W+Math.min(W-1,Pl.x/TS|0)]].t,urb=rg===0||rg===1||rg===4||rg===5,has=t=>this.ev.some(e=>e.t===t),ty=[];
  if(h>=9&&h<15&&Env.rain<.3&&urb&&!has('market'))ty.push('market');if(h>=8&&h<17&&!has('works'))ty.push('works');if(!has('broke'))ty.push('broke');
  if(h>=10&&h<22&&Env.rain<.4&&urb&&!has('busk'))ty.push('busk');if(h>=8&&h<18&&!has('deliv'))ty.push('deliv');if(Env.rain>.5&&!has('fall'))ty.push('fall','fall');
  if(ty.length)this['mk_'+ty[NPC.rn()*ty.length|0]]()},
 mk_market(){const p=this.spot(t=>t===T.WALK||t===T.CONC);if(!p)return;const cols=['#c0392b','#2c6fb5','#4a9a4a'],objs=[];
  for(let i=-1;i<=1;i++){const x=p[0]+i*26,y=p[1];if(World.hit(x-11,y-9,22,10))continue;objs.push(Dyn.add({k:'stall',x,y,biz:'market',c:cols[i+1]},{x:x-10,y:y-8,w:20,h:8}))}
  if(!objs.length)return;this.start('market','A street market has opened',p[0],p[1],240+NPC.rn()*120,objs);for(const d of NPC.act)if(Math.hypot(d.x-p[0],d.y-p[1])<400&&d.mode==='norm'&&NPC.rn()<.4)NPC.toward(d,p[0],p[1]+16,'🛒',20,30)},
 mk_works(){const p=this.spot(t=>t===T.ROAD);if(!p)return;const x=p[0],y=p[1],o=[Dyn.add({k:'barrier',x,y},{x:x-14,y:y-6,w:28,h:6}),Dyn.add({k:'cone',x:x-24,y:y+2}),Dyn.add({k:'cone',x:x+24,y:y+2}),Dyn.add({k:'cone',x:x+20,y:y-12}),Dyn.add({k:'evw',x:x+14,y:y+10})];this.start('works','Roadworks are in progress',x,y,300,o)},
 mk_broke(){const p=this.spot(t=>t===T.ROAD);if(!p)return;const o=[Dyn.add({k:'bdcar',v:NPC.rn()*6|0,x:p[0],y:p[1]},{x:p[0]-12,y:p[1]-8,w:24,h:8})];this.start('broke','A car has broken down',p[0],p[1],420,o)},
 mk_busk(){const p=this.spot(t=>t===T.WALK||t===T.CONC);if(!p)return;const o=[Dyn.add({k:'busker',x:p[0],y:p[1]})];this.start('busk','A street performer is playing',p[0],p[1],160,o);let n=0;for(const d of NPC.act)if(n<8&&Math.hypot(d.x-p[0],d.y-p[1])<350&&d.mode==='norm'&&d.type!=='police'){NPC.toward(d,p[0]+(NPC.rn()*40-20),p[1]+16+NPC.rn()*10,'🎵',25,40);n++}},
 mk_deliv(){const c=World.blds.filter(b=>b.kp&&NPC.open(b)&&Math.hypot(b.dx-Pl.x,b.dy-Pl.y)>180&&Math.hypot(b.dx-Pl.x,b.dy-Pl.y)<700);if(!c.length)return;const b=c[NPC.rn()*c.length|0],x=b.dx+30,y=b.dy+14,t=World.tileAt(x/TS|0,y/TS|0);
  if(!(t===T.ROAD||t===T.WALK||t===T.CONC)||World.hit(x-14,y-10,28,12))return;const o=[Dyn.add({k:'vanx',v:3,x,y,box:3,shop:b},{x:x-12,y:y-8,w:24,h:8})];this.start('deliv','A delivery van is unloading at the '+(b.biz?BIZ[b.biz].n:b.n),x,y,300,o)},
 mk_fall(){const p=this.spot(t=>t===T.ROAD||t===T.DIRT);if(!p)return;const o=[Dyn.add({k:'fall',x:p[0],y:p[1]},{x:p[0]-15,y:p[1]-6,w:30,h:6})];this.start('fall','A fallen tree blocks the road',p[0],p[1],400,o)},
 dots(c,sx,sy){for(const e of this.ev){const px=(e.x/TS-sx)*2,py=(e.y/TS-sy)*2;if(px<2||py<2||px>158||py>158)continue;c.fillStyle='#ffd23f';c.fillRect(px-2,py-2,4,4);c.fillStyle='#000';c.fillRect(px-1,py-1,2,2)}},
 bigDots(c){for(const e of this.ev){c.fillStyle='#000';c.fillRect(e.x/TS-4,e.y/TS-4,8,8);c.fillStyle='#ffd23f';c.fillRect(e.x/TS-3,e.y/TS-3,6,6)}},
 drawFx(){if(this.flash>0&&!Pl.in){ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='rgba(235,240,255,'+Math.min(.7,this.flash*1.5)+')';ctx.fillRect(0,0,cv.width,cv.height)}}};
DR.stall=function(g,o){const x=Math.round(o.x),y=Math.round(o.y);Q(g,'rgba(0,0,0,.25)',x-11,y-2,22,3);Q(g,'#6a4a2a',x-10,y-24,1,16);Q(g,'#6a4a2a',x+9,y-24,1,16);Q(g,'#8a6a42',x-10,y-8,20,8);for(let i=0;i<11;i++)Q(g,i%2?'#fff':o.c,x-11+i*2,y-24,2,7);Q(g,'rgba(0,0,0,.2)',x-11,y-17,22,1);for(let i=0;i<5;i++)Q(g,GC[(i*2+x)%7&7?(i*2+(x|0))%7:i],x-8+i*4,y-11,3,3)};
DR.barrier=function(g,o){const x=Math.round(o.x),y=Math.round(o.y);Q(g,'#555',x-12,y-4,2,4);Q(g,'#555',x+10,y-4,2,4);Q(g,'#fff',x-14,y-8,28,4);for(let i=0;i<7;i++)Q(g,'#e44',x-14+i*4+(i%2?0:0),y-8,2,4)};
DR.evw=function(g,o,t){const x=Math.round(o.x),y=Math.round(o.y),b=Math.sin(t*3+o.x)>.7?1:0;Q(g,'rgba(0,0,0,.25)',x-4,y-1,8,2);Q(g,'#3a4a60',x-3,y-5,2,5);Q(g,'#3a4a60',x+1,y-5,2,5);Q(g,'#f08a24',x-4,y-11-b,8,6);Q(g,'#ffd27a',x-3,y-11-b,1,6);Q(g,'#ffd27a',x+2,y-11-b,1,6);Q(g,'#f0c08a',x-3,y-16-b,6,5);Q(g,'#f4d03f',x-4,y-18-b,8,3);Q(g,'#111',x-2,y-14-b,1,1);Q(g,'#111',x+1,y-14-b,1,1)};
DR.bdcar=function(g,o,t){const x=Math.round(o.x),y=Math.round(o.y),ty=VT[o.v%6];Veh.spr(g,x,y,1,0,ty,CARC[o.v%6],.2,t,o);Q(g,'#333',x+8,y-17,5,6);if((t*2|0)%2){Q(g,'#f80',x-12,y-10,2,2);Q(g,'#f80',x+10,y-4,2,2)}};
DR.busker=function(g,o,t){const x=Math.round(o.x),y=Math.round(o.y),b=Math.sin(t*8)>.3?1:0;Q(g,'rgba(0,0,0,.25)',x-5,y-1,10,2);Q(g,'#2b3a67',x-3,y-5,2,5);Q(g,'#2b3a67',x+1,y-5,2,5);Q(g,'#8a4ab5',x-4,y-11-b,8,6);Q(g,'#f0c08a',x-3,y-16-b,6,5);Q(g,'#3a2616',x-3,y-16-b,6,2);Q(g,'#a8763a',x+1,y-9,6,4);Q(g,'#5a3a1e',x+6,y-10,4,1);Q(g,'#333',x+10,y-2,6,2);Q(g,'#fc4',x+12,y-3,1,1);
 g.fillStyle='#fff';g.font='7px sans-serif';g.textAlign='center';g.fillText('♪',x+10+Math.sin(t*3)*3,y-18-(t*9%10));g.textAlign='left'};
DR.vanx=function(g,o,t){const x=Math.round(o.x),y=Math.round(o.y);Veh.spr(g,x,y,1,0,VT[3],'#e8e8e8',1,t);for(let i=0;i<o.box;i++)Q(g,'#c9a15a',x+14,y-6-i*5,7,5)};
DR.fall=function(g,o){const x=Math.round(o.x),y=Math.round(o.y);Q(g,'rgba(0,0,0,.25)',x-15,y-1,30,3);Q(g,'#5a3a1e',x-15,y-6,30,6);Q(g,'#7a5230',x-15,y-6,30,2);Q(g,'#2f7a30',x-12,y-11,10,6);Q(g,'#348a3a',x+2,y-10,11,5);Q(g,'#6a4426',x+12,y-8,6,2)};
Object.assign(AC,{
 stall:o=>({n:'Market Stall',a:[E_('Browse',()=>openShop(o))]}),
 bdcar:o=>({n:'Broken-down '+VT[o.v%6].n,a:[E_('Help (Repair Kit)',()=>{if(!takeItem('repair',1)){toast('You need a Repair Kit to help the driver.');return}Eco.q(45,'Work: tip');PD.rep=Math.min(100,PD.rep+3);toast('The driver thanks you and tips $45!');Ev.end(o.ev)}),R_('Search trunk',()=>{if(o.lo){toast('Nothing more in the trunk.');return}o.lo=1;giveLoot(LOOT)})]}),
 busker:o=>({n:'Street Performer',a:[E_('Tip $5',()=>{if(PD.money<5){toast('Not enough money');return}Eco.q(-5,'Tips: busker');PD.rep=Math.min(100,PD.rep+1);toast('"Thank you!" The music picks up.')}),R_('Listen',()=>{PD.st=Math.min(PD.smax,PD.st+10);toast('The music is lovely. +10 stamina')})]}),
 vanx:o=>({n:'Delivery Van',a:[E_('Help unload (+$12)',()=>{if(PD.st<8){toast('Too tired to carry boxes');return}PD.st-=8;Eco.q(12,'Work: unloading');o.box--;toast('+$12 · '+o.box+' boxes left');if(o.box<=0){if(o.shop)Eco.resupply(o.shop,12);PD.rep=Math.min(100,PD.rep+1);toast('All unloaded! The shop has fresh stock.');Ev.end(o.ev)}})]}),
 fall:o=>({n:'Fallen Tree',a:[E_('Clear branches',()=>{if(!PD.eq.tool&&!PD.eq.weapon){toast('You need a tool or weapon equipped to cut through it.');return}addItem('scrap',2);PD.rep=Math.min(100,PD.rep+1);toast('You clear the road. +2 scrap');Ev.end(o.ev)})]}),
 evw:o=>({n:'Road Worker',a:[E_('Talk',()=>panel('Road Worker','"Road\'s closed until we finish. Take the other lane, or find another way round. Mind the cones!"'))]})});
