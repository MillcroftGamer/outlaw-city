'use strict';
/* ===== VEHICLE SPRITES: unique pixel-art look per vehicle class, plus lights, wheels, damage and customisation overlays.
   The original six keep their original sprite; overlays are drawn on top, new classes get their own drawing. ===== */
(function(){
const base=Veh.spr.bind(Veh);
const flash=t=>((t*7|0)%2);
function lights(g,x,y,hz,fr,o,t,ty,L,night,bw){
 /* hz: side view (fr=+1 facing right). front lights/brake lights/indicators */
 const bl=o&&o.brkl,ind=o&&o.ind?(((t*3)|0)%2?o.ind:0):0;
 if(hz){const fx=fr>0?x+L-1:x-L-1,rx=fr>0?x-L:x+L-2;
  if(night){g.globalAlpha=.22;Q(g,'#fff6b8',fr>0?x+L+1:x-L-13,y-10,12,7);g.globalAlpha=1}
  Q(g,night?'#fff8c0':'#e6e6d0',fx,y-8,2,2);
  Q(g,bl?'#ff3030':(night?'#a02020':'#7a1c1c'),rx,y-8,2,2);if(bl){g.globalAlpha=.35;Q(g,'#ff4040',rx-(fr>0?2:0),y-9,4,4);g.globalAlpha=1}
  if(ind){const yy=ind*fr>0?y-3:y-10;Q(g,'#ffa020',fx,yy,2,1);Q(g,'#ffa020',rx,yy,2,1)}
 }else{const dn=fr>0,top=dn?y-1:y-bw*0-1;
  /* vertical view: front lights at the front end */
  const fy=dn?y-3:y-(ty.vl||17)+1,ry=dn?y-(ty.vl||17)+1:y-3;
  if(night){g.globalAlpha=.22;Q(g,'#fff6b8',x-bw+1,dn?y:y-(ty.vl||17)-9,bw*2-2,9);g.globalAlpha=1}
  Q(g,night?'#fff8c0':'#e6e6d0',x-bw+1,fy,2,2);Q(g,night?'#fff8c0':'#e6e6d0',x+bw-3,fy,2,2);
  Q(g,bl?'#ff3030':'#7a1c1c',x-bw+1,ry,2,2);Q(g,bl?'#ff3030':'#7a1c1c',x+bw-3,ry,2,2);if(bl){g.globalAlpha=.35;Q(g,'#ff4040',x-bw,ry-1,bw*2,4);g.globalAlpha=1}
  if(ind){const xx=ind>0?(dn?x-bw:x+bw-1):(dn?x+bw-1:x-bw);Q(g,'#ffa020',xx,fy,1,2);Q(g,'#ffa020',xx,ry,1,2)}}
}
function wheels(g,pos,o,ty){const st=o&&o.wheel,r=o?o.wr||0:0;for(const[wx,wy]of pos){
  if(st==='off'){Q(g,'#111',wx-1,wy-1,7,5);Q(g,'#444',wx+1,wy,3,3)}
  if(st==='sport'||st==='chrome'||st==='off'){Q(g,st==='chrome'?'#f0f0f0':st==='sport'?'#c33':'#bbb',wx+1+(Math.sin(r)>0?1:0),wy+((Math.cos(r)>0)?0:1),2,1)}
  else if(o&&o.wr!=null)Q(g,'#555',wx+1+(Math.sin(r)>0?1:0),wy,1,1)}}
/* ---------- side view ---------- */
function side(g,x,y,fr,ty,col,hf,t,o,night){const col2=(o&&o.col2)||null,drv=!!(o&&o.drv),k=ty.n;
 g.save();if(fr<0){g.translate(x,0);g.scale(-1,1);g.translate(-x,0)}
 const L=ty.len;sh(g,x,y,L*2+2);
 switch(ty.cls){
 case'moto':{const sc=k==='Scooter';wheels(g,[[x-L+1,y-4],[x+L-5,y-4]],o,ty);Q(g,'#111',x-L,y-4,4,4);Q(g,'#111',x+L-4,y-4,4,4);Q(g,col,x-L+3,y-(sc?9:8),L*2-8,sc?5:4);Q(g,'#222',x+L-6,y-(sc?13:11),3,5);Q(g,'#222',x+L-8,y-(sc?14:12),5,1);if(!sc)Q(g,col2||'#ddd',x-2,y-11,6,3);else Q(g,'#444',x-L+1,y-10,5,2);
  if(drv||(o&&o.rider)){Q(g,'#2b3a55',x-2,y-14,4,6);Q(g,'#e8b98a',x-1,y-18,3,3);Q(g,'#c33',x-1,y-19,3,2)}break}
 case'bus':{const bc=col;Q(g,'#111',x-16,y-3,6,3);Q(g,'#111',x+11,y-3,6,3);Q(g,bc,x-L,y-16,L*2,14);Q(g,'rgba(255,255,255,.22)',x-L,y-16,L*2,2);Q(g,col2||'#fff',x-L,y-6,L*2,2);for(let i=0;i<6;i++)Q(g,'#9fd3f0',x-L+3+i*7,y-14,5,5);Q(g,'#9fd3f0',x+L-6,y-14,4,8);Q(g,'#222',x+L-6,y-5,5,3);Q(g,'#fff',x+L-4,y-17,5,2);Q(g,'#222',x-L+2,y-17,8,1);
  g.fillStyle='#ffd23f';break}
 case'truck':{const lg=k==='Large Truck',bx=lg?32:22;Q(g,'#111',x-L+3,y-3,6,3);Q(g,'#111',x-L+11,y-3,6,3);Q(g,'#111',x+L-9,y-3,6,3);if(lg)Q(g,'#111',x-L+19,y-3,6,3);
  Q(g,col2||(lg?'#4a6a8a':'#e8e8e8'),x-L,y-(lg?19:16),bx,lg?17:14);Q(g,'rgba(0,0,0,.18)',x-L,y-4,bx,2);if(lg)for(let i=0;i<4;i++)Q(g,'rgba(255,255,255,.2)',x-L+3+i*8,y-18,1,15);else Q(g,col,x-L,y-9,bx,2);
  Q(g,col,x-L+bx+1,y-12,L*2-bx-1,10);Q(g,'#9fd3f0',x+L-6,y-11,5,4);Q(g,'#222',x+L-1,y-4,2,2);break}
 case'emerg':{const am=k==='Ambulance',fi=k==='Fire Truck',pl=k==='Police Cruiser';
  if(pl){Q(g,'#111',x-9,y-3,5,3);Q(g,'#111',x+4,y-3,5,3);Q(g,'#1a1d24',x-12,y-10,24,8);Q(g,'#f2f2f2',x-5,y-9,11,6);Q(g,'#1a1d24',x-7,y-14,13,5);Q(g,'#9fd3f0',x-6,y-13,5,4);Q(g,'#9fd3f0',x+1,y-13,5,4);Q(g,'rgba(255,255,255,.2)',x-12,y-10,24,2)}
  else if(am){Q(g,'#111',x-10,y-3,6,3);Q(g,'#111',x+5,y-3,6,3);Q(g,'#f4f4f4',x-14,y-17,22,15);Q(g,'#f4f4f4',x+8,y-12,7,10);Q(g,'#9fd3f0',x+10,y-11,4,4);Q(g,'#d22',x-13,y-8,22,2);Q(g,'#d22',x-6,y-15,2,7);Q(g,'#d22',x-8,y-12,6,2)}
  else{Q(g,'#111',x-16,y-3,6,3);Q(g,'#111',x-3,y-3,6,3);Q(g,'#111',x+13,y-3,6,3);Q(g,'#c0281e',x-L,y-14,L*2,12);Q(g,'#c0281e',x+9,y-18,11,16);Q(g,'#9fd3f0',x+12,y-16,6,5);Q(g,'#ccc',x-L+2,y-17,24,2);Q(g,'#fff',x-L,y-6,L*2,1);Q(g,'#aaa',x-L+4,y-15,2,1)}
  /* flashing roof lights */
  const f=flash(t),ly=pl?y-15:am?y-18:fi?y-19:y-18;Q(g,f?'#ff2a2a':'#661111',x-4,ly,4,2);Q(g,f?'#661133':'#2a6aff',x,ly,4,2);if(o&&(o.siren||ty.siren)){g.globalAlpha=.3;Q(g,f?'#ff2a2a':'#2a6aff',x-9,ly-4,18,6);g.globalAlpha=1}
  break}
 case'constr':{if(k==='Dump Truck'){Q(g,'#111',x-L+3,y-3,7,3);Q(g,'#111',x-L+12,y-3,7,3);Q(g,'#111',x+L-9,y-3,7,3);Q(g,'#6a6f78',x-L,y-16,24,13);Q(g,'rgba(255,255,255,.15)',x-L,y-16,24,2);Q(g,col,x-L+25,y-13,L*2-25,11);Q(g,'#9fd3f0',x+L-6,y-12,5,4);Q(g,'#222',x-L+2,y-7,20,1)}
  else{Q(g,'#222',x-14,y-5,24,5);for(let i=0;i<6;i++)Q(g,'#444',x-13+i*4,y-4,2,3);Q(g,col,x-10,y-14,18,10);Q(g,col,x-4,y-20,10,7);Q(g,'#9fd3f0',x-2,y-19,6,4);Q(g,'#777',x+14,y-12,3,10);Q(g,'#999',x+15,y-14,3,13);Q(g,'#555',x-L,y-12,3,3)}break}
 case'tractor':{Q(g,'#111',x-L+1,y-8,10,8);Q(g,'#333',x-L+3,y-6,6,4);Q(g,'#111',x+L-6,y-5,6,5);Q(g,col,x-4,y-12,L+2,8);Q(g,col,x+L-8,y-9,6,6);Q(g,'#333',x-L+3,y-18,2,10);Q(g,'#333',x-L+3,y-19,9,1);Q(g,'#333',x-L+11,y-19,1,6);Q(g,'#9fd3f0',x-L+4,y-17,7,5);Q(g,'#222',x+L-3,y-12,1,4);break}
 default:{/* cars + vans via the original sprite */
  g.restore();base(g,x,y,fr>0?1:-1,0,ty.cls==='car'&&ty.price>=0&&VT.indexOf(ty)>=6?(ty.n==='Supercar'?VT[4]:ty.n==='SUV'?VT[5]:VT[1]):ty,col,hf,t);
  g.save();if(fr<0){g.translate(x,0);g.scale(-1,1);g.translate(-x,0)}
  const i=VT.indexOf(ty);
  if(ty.n==='Sedan'){Q(g,col2||'rgba(0,0,0,.18)',x-3,y-11,6,1)}
  if(ty.n==='Station Wagon'){Q(g,col,x-12,y-14,19,5);Q(g,'#9fd3f0',x-11,y-13,5,4);Q(g,'#9fd3f0',x-5,y-13,5,4);Q(g,'#9fd3f0',x+1,y-13,5,4);Q(g,'#222',x-10,y-15,12,1)}
  if(ty.n==='SUV'){Q(g,col,x-10,y-16,19,3);Q(g,'#222',x-8,y-17,15,1);Q(g,'rgba(0,0,0,.25)',x-12,y-6,24,2)}
  if(ty.n==='Supercar'){Q(g,'#111',x-13,y-11,3,3);Q(g,col2||'#eee',x-12,y-6,24,1);Q(g,col2||'#eee',x-4,y-11,9,1);Q(g,'rgba(255,255,255,.28)',x-12,y-10,24,2)}
  break}
 }
 g.restore();
}
/* ---------- front/back view ---------- */
function vert(g,x,y,dn,ty,col,hf,t,o,night){const col2=(o&&o.col2)||null,k=ty.n,cls=ty.cls,L=ty.vl,bw=ty.vw,f=flash(t);
 sh(g,x,y,bw*2+2);
 const top=y-L;
 /* wheels */
 const wy=cls==='moto'?[y-L+1,y-4]:cls==='bus'||k==='Large Truck'||k==='Fire Truck'?[y-L+4,y-L/2,y-6]:[y-L+3,y-5];
 if(cls!=='moto')for(const w of wy){Q(g,'#111',x-bw-1,w,2,4);Q(g,'#111',x+bw-1,w,2,4)}else{Q(g,'#111',x-1,y-L,2,4);Q(g,'#111',x-1,y-4,2,4)}
 switch(cls){
 case'moto':{Q(g,col,x-2,y-L+3,4,L-6);Q(g,'#222',x-4,dn?y-4:y-L+3,8,1);Q(g,col2||'#ddd',x-1,y-L+5,2,4);if(o&&(o.drv||o.rider)){Q(g,'#2b3a55',x-3,y-L+2,6,6);Q(g,'#e8b98a',x-1,y-L-2,3,3);Q(g,'#c33',x-1,y-L-3,3,2)}break}
 case'bus':{Q(g,col,x-bw,top,bw*2,L);Q(g,'rgba(255,255,255,.22)',x-bw,top,bw*2,2);Q(g,col2||'#fff',x-bw,top+L/2,bw*2,2);Q(g,'#9fd3f0',x-bw+1,dn?y-9:top+1,bw*2-2,5);for(let i=0;i<5;i++){Q(g,'#9fd3f0',x-bw,top+4+i*5,1,3);Q(g,'#9fd3f0',x+bw-1,top+4+i*5,1,3)}Q(g,'#444',x-bw+1,dn?top+2:y-6,bw*2-2,4);break}
 case'truck':{const cab=10;Q(g,col2||(k==='Large Truck'?'#4a6a8a':'#e8e8e8'),x-bw,dn?top:top+cab+1,bw*2,L-cab-1);Q(g,'rgba(0,0,0,.15)',x-bw,dn?top:top+cab+1,2,L-cab-1);Q(g,col,x-bw,dn?y-cab:top,bw*2,cab);Q(g,'#9fd3f0',x-bw+1,dn?y-cab+2:top+cab-6,bw*2-2,4);break}
 case'emerg':{const am=k==='Ambulance',fi=k==='Fire Truck',pl=k==='Police Cruiser';const c=pl?'#1a1d24':am?'#f4f4f4':'#c0281e';Q(g,c,x-bw,top,bw*2,L);if(pl)Q(g,'#f2f2f2',x-bw+1,top+4,bw*2-2,L-9);Q(g,'#9fd3f0',x-bw+2,dn?y-L*.45:top+3,bw*2-4,4);if(am){Q(g,'#d22',x-bw,top+L/2,bw*2,2);Q(g,'#d22',x-1,top+L/2-3,2,8)}if(fi){Q(g,'#ccc',x-1,top+2,2,L-6)}
  Q(g,f?'#ff2a2a':'#661111',x-bw+1,top+L*.45,bw-1,2);Q(g,f?'#661133':'#2a6aff',x,top+L*.45,bw-1,2);if(o&&(o.siren||ty.siren)){g.globalAlpha=.3;Q(g,f?'#ff2a2a':'#2a6aff',x-bw-2,top+L*.45-3,bw*2+4,7);g.globalAlpha=1}break}
 case'constr':{if(k==='Dump Truck'){Q(g,'#6a6f78',x-bw,dn?top:top+9,bw*2,L-9);Q(g,col,x-bw,dn?y-9:top,bw*2,9);Q(g,'#9fd3f0',x-bw+1,dn?y-7:top+3,bw*2-2,3)}else{Q(g,'#222',x-bw,top,3,L);Q(g,'#222',x+bw-3,top,3,L);Q(g,col,x-bw+3,top+2,bw*2-6,L-4);Q(g,'#9fd3f0',x-3,top+L/2-3,6,4);Q(g,'#999',x-bw-1,dn?y-3:top,bw*2+2,3)}break}
 case'tractor':{Q(g,'#111',x-bw-1,top+2,3,8);Q(g,'#111',x+bw-2,top+2,3,8);Q(g,col,x-3,top,6,L);Q(g,'#9fd3f0',x-3,top+5,6,4);Q(g,'#333',x-4,top+4,1,6);Q(g,'#333',x+3,top+4,1,6);break}
 }
 lights(g,x,y,false,dn?1:-1,o,t,ty,0,night,bw);
}
/* ---------- main entry (replaces Veh.spr, original kept as base) ---------- */
function prep(){for(const t of VT){if(t.vl)continue;const c=t.cls;t.vl=c==='moto'?13:c==='bus'?32:c==='truck'?(t.n==='Large Truck'?34:26):c==='emerg'?(t.n==='Fire Truck'?30:t.n==='Ambulance'?22:17):c==='constr'?(t.n==='Bulldozer'?22:24):c==='tractor'?19:t.n==='Delivery Van'?19:17;t.vw=c==='moto'?3:c==='bus'||c==='truck'||t.n==='Fire Truck'?6:c==='constr'?7:c==='tractor'?5:6}}
prep();
const CLSCOL={bus:'#e0b020','Delivery Truck':'#2c6fb5','Large Truck':'#c0281e',Ambulance:'#f4f4f4','Fire Truck':'#c0281e','Dump Truck':'#e8a020',Bulldozer:'#e8c020',Tractor:'#3a8a4a','Police Cruiser':'#1a1d24'};
Veh.defCol=ty=>CLSCOL[ty.n]||(ty.cls==='bus'?CLSCOL.bus:null);
Veh.spr=function(g,x,y,c,s,ty,col,hf,t,o){const hz=Math.abs(c)>=Math.abs(s),night=Env.night>.3,fr=hz?(c>=0?1:-1):(s>0?1:-1);
 const fixed=Veh.defCol(ty);if(fixed&&!(o&&o.col))col=fixed;
 const idx=VT.indexOf(ty);
 if(hz){
  if(idx<6){base(g,x,y,c,s,ty,col,hf,t)}else side(g,x,y,fr,ty,col,hf,t,o,night);
  /* overlays shared by all: lights, customisation, damage */
  g.save();if(fr<0){g.translate(x,0);g.scale(-1,1);g.translate(-x,0)}const L=ty.len;
  if(o){const m=o.mods||{};
   if(idx<6||ty.cls==='car'){if(o.col2&&idx<6)Q(g,o.col2,x-6,y-14,12,1);if(m.stripe)Q(g,o.col2||'#fff',x-L,y-6,L*2,1);if(m.spoiler)Q(g,o.col2||'#222',x-L-1,y-ty.ch-3,3,2);if(m.tint){g.globalAlpha=.4;Q(g,'#000',x-7,y-14,13,4);g.globalAlpha=1}}
   if(m.glow){g.globalAlpha=.35+.1*Math.sin(t*4);Q(g,m.glowc||'#5ad0ff',x-L+2,y-1,L*2-4,3);g.globalAlpha=1}
   if(ty.cls!=='moto'&&ty.cls!=='tractor'&&ty.cls!=='constr')wheels(g,[[x-L+3,y-3],[x+L-9,y-3]],o,ty)}
  if(ty.cls!=='constr'&&ty.cls!=='tractor')lights(g,x,y,true,1,o,t,ty,L,night,0);
  /* damage */
  if(hf<.7){g.globalAlpha=.3;Q(g,'#000',x-L+4,y-8,4,1);Q(g,'#000',x+2,y-5,5,1);g.globalAlpha=1}
  if(hf<.45){Q(g,'#e0e0e0',x+3,y-12,1,3);Q(g,'#e0e0e0',x+4,y-10,2,1);g.globalAlpha=.35;Q(g,'#000',x-L,y-10,5,5);g.globalAlpha=1}
  if(hf<.2&&hf>0){const f=(t*10|0)%3;Q(g,f?'#f80':'#fc3',x+L-8,y-ty.ch-5-f,3,3+f);Q(g,'#f40',x+L-6,y-ty.ch-4,2,2)}
  g.restore();
 }else{
  const dn=s>0,L=ty.vl,bw=ty.vw;
  if(idx<6){base(g,x,y,c,s,ty,col,hf,t);const m=o&&o.mods||{};if(o){if(m.stripe)Q(g,o.col2||'#fff',x-1,y-17,2,17);if(m.spoiler)Q(g,o.col2||'#222',x-6,dn?y-17:y-1,12,2);if(m.glow){g.globalAlpha=.35;Q(g,m.glowc||'#5ad0ff',x-bw-1,y-14,1,12);Q(g,m.glowc||'#5ad0ff',x+bw,y-14,1,12);g.globalAlpha=1}}
   lights(g,x,y,false,dn?1:-1,o,t,{vl:17},0,night,6)}
  else{
   let cc=col;if(ty.cls==='car'){/* generic car body for the new road cars */ const m=o&&o.mods||{};sh(g,x,y,14);for(const[a,b]of[[-7,-14],[5,-14],[-7,-4],[5,-4]])Q(g,'#111',x+a,y+b,2,4);const w=ty.n==='SUV'||ty.n==='Station Wagon'?13:ty.n==='Supercar'?11:12,lv=ty.n==='Station Wagon'?19:ty.n==='Supercar'?16:17;Q(g,cc,x-w/2,y-lv,w,lv);Q(g,'rgba(255,255,255,.2)',x-w/2,y-lv,w,2);
    Q(g,dn?'#9fd3f0':'#7ab0cc',x-4,dn?y-lv+4:y-lv+7,8,4);if(ty.n==='Supercar'){Q(g,'#eee',x-1,y-lv,2,lv);if(!dn)Q(g,'#222',x-w/2-1,y-lv+1,w+2,2)}if(ty.n==='SUV')Q(g,'#222',x-w/2+1,y-lv,1,lv);if(o&&o.col2&&o.mods&&o.mods.stripe)Q(g,o.col2,x-1,y-lv,2,lv);if(m.spoiler)Q(g,o.col2||'#222',x-w/2,dn?y-lv:y-2,w,2);
    lights(g,x,y,false,dn?1:-1,o,t,{vl:lv},0,night,Math.floor(w/2))}
   else{vert(g,x,y,dn,ty,cc,hf,t,o,night)}}
  if(hf<.7){g.globalAlpha=.3;Q(g,'#000',x-3,y-(ty.vl||17)+4,3,1);g.globalAlpha=1}
  if(hf<.45){Q(g,'#e0e0e0',x-1,y-(ty.vl||17)+6,1,3)}
  if(hf<.2&&hf>0){const f=(t*10|0)%3;Q(g,f?'#f80':'#fc3',x-1,y-(ty.vl||17)-2-f,3,3+f)}
 }
 /* smoke: base draws it for the original six; do it for the new classes too */
 if(idx>=6&&hf<.35&&hf>0){for(let i=0;i<3;i++)Q(g,'rgba(50,50,50,'+(.5-i*.12)+')',x-3+Math.round(Math.sin(t*6+i)*3)+i*2,y-(hz?18:(ty.vl||17)+1)-i*5-((t*18+i*7)%6|0),5,5)}
 if(o&&o.door>0&&hz){Q(g,'rgba(255,255,255,.7)',x-1,y-ty.ch-1,1,6)}
};
/* callers pass the vehicle object so customisation/lights/damage can be drawn */
DR.car=function(g,o,t){Veh.init(o);const ty=Veh.t(o);Veh.spr(g,Math.round(o.x),Math.round(o.y),Math.cos(o.ang||0),Math.sin(o.ang||0),ty,Veh.col(o),o.hp/ty.hp,t,o)};
DR.tcar=function(g,c,t){const ty=VT[c.vt!=null?c.vt:c.v%6];Veh.spr(g,Math.round(c.x),Math.round(c.y),DX[c.dir],DY[c.dir],ty,c.col||CARC[c.v%CARC.length],1,t,c)};
})();
