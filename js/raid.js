/* ===== Police raids: while you are wanted, police can come inside buildings after you.
   Public/unlocked buildings: officers walk in. Your own home or a locked building: they break the door down first. ===== */
const Raid={ph:null,t:0,b:null,cops:[],ds:[],bang:0,
 reset(){for(const c of this.cops){const i=Int.o.indexOf(c.o);if(i>=0)Int.o.splice(i,1)}this.ph=null;this.t=0;this.b=null;this.cops=[];this.ds=[];this.bang=0},
 on(){const b=Pl.in;return !!(b&&!b.leg&&PD.heat>0&&!(typeof Jail!=='undefined'&&Jail.on)&&!(typeof Legal!=='undefined'&&Legal.cust)&&!(typeof Prison!=='undefined'&&Prison.on))},
 door(b){return[(b.x+b.dc)*TS+8,(b.y+b.h)*TS+10]},
 pick(b){const[x,y]=this.door(b),n=Math.min(3,1+(PD.heat>=3?1:0)+(PD.heat>=5?1:0));
  return NPC.all.filter(d=>d.type==='police'&&d.mode!=='down'&&!(d.hp<=0)).map(d=>({d,q:Math.hypot((d.on?d.x:x+999)-x,(d.on?d.y:y+999)-y)})).sort((a,b)=>a.q-b.q).slice(0,n)},
 sfx(k){try{if(typeof Cmb!=='undefined')Cmb.sfx(k)}catch(e){}},
 start(b){const p=this.pick(b);if(!p.length)return;this.b=b;this.ds=p.map(o=>o.d);const q=p[0].q;this.t=Math.max(5,Math.min(18,q/120));this.ph='approach';toast('🚔 Police are closing in on the building!')},
 spawn(){const b=this.b,n=this.ds.length;this.ds.forEach((d,i)=>{const x=Int.W/2+(i-(n-1)/2)*16,y=Int.H-14,px=Object.assign({},d,{x,y,face:'u',mode:'norm',vx:0,vy:0,near:true,em:null,anim:0}),o={k:'ipn',x:x-6,y:y-14,w:12,h:14,ns:1,d,px,cop:1};Int.o.push(o);this.cops.push({o,d,cd:0,st:0})});this.ph='inside';toast('🚔 Police are inside! Get out or surrender!');this.sfx('alert')},
 update(dt){
  if(!Pl.in||!this.on()){if(this.ph)this.reset();return}
  if(this.b!==Pl.in&&this.ph)this.reset();
  if(!this.ph){this.start(Pl.in);return}
  const b=this.b,mine=typeof Housing!=='undefined'&&Housing.mine(b);
  if(this.ph==='approach'){this.t-=dt;if(this.t<=0){if(mine||b.lock){this.ph='break';this.t=3.2;this.bang=0;toast('🚔 "POLICE! OPEN UP!" They are breaking down the door!');this.sfx('break')}else this.spawn()}return}
  if(this.ph==='break'){this.t-=dt;const k=Math.floor((3.2-this.t)/1.0);if(k>this.bang){this.bang=k;this.sfx('break');toast('💥 BANG!')}if(this.t<=0){b.lock=0;toast('The door splinters open!');this.spawn()}return}
  if(this.ph==='inside'){const cl=NPC.clock;for(const c of this.cops){if(c.d.mode==='down'||c.d.hp<=0){c.o.px.mode='down';c.o.px.vx=c.o.px.vy=0;continue}const o=c.o,px=o.px,cx=o.x+6,cy=o.y+14,dx=Pl.x-cx,dy=Pl.y-cy,dist=Math.hypot(dx,dy);
    if(dist<18){px.vx=px.vy=0;px.face=Math.abs(dx)>Math.abs(dy)?(dx>0?'r':'l'):(dy>0?'d':'u');if(cl>c.d.cool&&cl>c.cd&&!Dlg.d&&state==='play'){c.cd=cl+14;c.d.cool=cl+14;try{Dlg.open(c.d,arrestNode(c.d))}catch(e){}}continue}
    const sp=POLICE_CHASE_SPEED*dt,ux=dx/dist,uy=dy/dist;let best=null,bs=1e9;
    for(const[ax,ay]of[[ux,uy],[ux,0],[0,uy],[uy,-ux],[-uy,ux],[-ux,-uy]]){const m=Math.hypot(ax,ay);if(m<.2)continue;const nx=cx+ax/m*sp,ny=cy+ay/m*sp;if(Int.hit(nx-5,ny-5,10,5))continue;const s=Math.hypot(Pl.x-nx,Pl.y-ny);if(s<bs){bs=s;best={nx,ny,ax,ay}}}
    if(best){const mv=Math.hypot(best.nx-cx,best.ny-cy);c.st=(bs>dist-.01)?c.st+dt:0;px.vx=best.ax;px.vy=best.ay;px.face=Math.abs(best.ax)>Math.abs(best.ay)?(best.ax>0?'r':'l'):(best.ay>0?'d':'u');px.anim=(px.anim||0)+dt*8;o.x=best.nx-6;o.y=best.ny-14;px.x=best.nx;px.y=best.ny;if(c.st>1.5){const f=Int.free(12,14);if(f){o.x=f[0];o.y=f[1];px.x=f[0]+6;px.y=f[1]+14}c.st=0}}}}},
 /* when you step outside, the officers who were after you wait at the door */
 outside(b){if(!this.ph)return;/* officers who have not reached the building yet are still on their way: nobody is waiting at the door */if(this.ph==='approach'){this.reset();return}const[x,y]=this.door(b);this.ds.forEach((d,i)=>{const p=NPC.nearPass(x+(i-1)*14,y+8+i*4,4);if(p){if(!d.on){NPC.on(d,p[0],p[1])}Object.assign(d,{x:p[0],y:p[1],vx:0,vy:0,mode:'chase',host:0,warn:0,goal:null,ft:30,em:'❗',emt:1.5,cool:Math.min(d.cool||0,NPC.clock)})}});this.reset()}};
(function(){const oe=Int.exit;Int.exit=function(){const b=this.b;try{Raid.outside(b)}catch(e){Raid.reset()}return oe.apply(this,arguments)};
 const oen=Int.enter;Int.enter=function(b){Raid.reset();return oen.apply(this,arguments)};
 const oi=IA.ipn;IA.ipn=o=>o.cop?null:oi(o);
 /* a person who has been knocked out lies on the floor in the room too */
 {const oip=IO.ipn;IO.ipn=(g,o,t)=>{if(o.d&&o.px){if(o.d.mode==='down')o.px.mode='down';else if(o.px.mode==='down')o.px.mode='norm'}return oip(g,o,t)}}
 if(typeof Legal!=='undefined'){const ou=Legal.update;Legal.update=function(dt){try{Raid.update(dt)}catch(e){}return ou.apply(this,arguments)}}})();
