'use strict';
/* ===== RENDERER ===== */
const cv=$('c'),ctx=cv.getContext('2d');
const DR={
 tree(g,o,t){const x=Math.round(o.x),y=Math.round(o.y),s=Math.round(Math.sin(t*1.3+o.x)),C=[['#2a6a2e','#348a38','#4cae4f'],['#2f6f2a','#3f9535','#66bb4a'],['#335f2a','#42823a','#5aa84a']][o.v];
  g.fillStyle='rgba(0,0,0,.25)';g.fillRect(x-8,y-3,16,5);g.fillStyle='#5b3b1f';g.fillRect(x-2,y-9,4,9);
  g.fillStyle=C[0];g.fillRect(x-9+s,y-21,18,11);g.fillStyle=C[1];g.fillRect(x-7+s,y-26,14,15);g.fillStyle=C[2];g.fillRect(x-4+s,y-26,6,4);g.fillRect(x+1+s,y-18,4,3)},
 pine(g,o,t){const x=Math.round(o.x),y=Math.round(o.y),s=Math.round(Math.sin(t+o.x)*.6);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(x-7,y-3,14,5);g.fillStyle='#4a3018';g.fillRect(x-1,y-6,3,6);
  [['#1f5a33',9,10,5],['#26703d',7,15,5],['#2f8a48',5,20,5],['#3aa05a',2,25,5]].forEach(([c,w,yy,h])=>{g.fillStyle=c;g.fillRect(x-w+s,y-yy,w*2,h)})},
 bush(g,o){const x=Math.round(o.x),y=Math.round(o.y);g.fillStyle='rgba(0,0,0,.2)';g.fillRect(x-6,y-2,12,3);g.fillStyle='#3a8a35';g.fillRect(x-5,y-6,10,6);g.fillStyle='#55b04a';g.fillRect(x-3,y-8,6,3)},
 crate(g,o){const x=Math.round(o.x),y=Math.round(o.y);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(x-7,y-2,14,3);g.fillStyle=o.done?'#6e4d26':'#a8763a';g.fillRect(x-6,y-10,12,10);g.fillStyle=o.done?'#4e3519':'#7d5426';g.fillRect(x-6,y-10,12,2);g.fillRect(x-6,y-5,12,1);g.fillRect(x-1,y-10,2,10)},
 barrel(g,o){const x=Math.round(o.x),y=Math.round(o.y);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(x-6,y-2,12,3);g.fillStyle=o.done?'#5a3a22':'#7a4a2a';g.fillRect(x-5,y-12,10,12);g.fillStyle='#3a3d44';g.fillRect(x-5,y-9,10,1);g.fillRect(x-5,y-4,10,1);g.fillStyle='#9a6a40';g.fillRect(x-4,y-12,8,2)},
 pl(g){if(Pl.veh)return;const UN=(typeof Prison!=='undefined'&&Prison.on)||(typeof Cell!=='undefined'&&Cell.on),x=Math.round(Pl.x+(Pl.hurt>0?Math.sin(Pl.hurt*50)*1.5:0)),y=Math.round(Pl.y),ph=Pl.moving?Math.sin(Pl.anim*11):0,s=Math.round(ph*(Pl.run?3:2)),f=Pl.face,bob=(Pl.moving?(Math.abs(ph)>.8?1:0):(Math.sin(Pl.idle*2.2)>.6?1:0))+(Pl.run&&Math.abs(ph)>.5?1:0);
  g.fillStyle='rgba(0,0,0,.3)';g.fillRect(x-5,y-2,10,3);
  /* clothes come from the wardrobe; prison issue covers them while in custody */
  if(!UN&&typeof Wardrobe!=='undefined'){Wardrobe.body(g,x,y,f,s,bob,Wardrobe.S().worn);drawFx(g,x,y,f,s,bob);return}
  const FIT=['#2b3a67','#c8402f','#a63223'];
  g.fillStyle=UN?'#d86a10':FIT[0];g.fillRect(x-3,y-5,2,5-(s>0?s:0));g.fillRect(x+1,y-5,2,5-(s<0?-s:0));g.fillStyle='#1a1a1a';g.fillRect(x-3,y-1,2,1);g.fillRect(x+1,y-1,2,1);
  g.fillStyle=UN?'#e07a20':FIT[1];g.fillRect(x-4,y-11-bob,8,7);g.fillStyle=UN?'#c4621a':FIT[2];g.fillRect(x-4,y-5-bob,8,1);
  if(f==='l'||f==='r'){g.fillStyle=UN?'#c4621a':FIT[2];g.fillRect(x-1+s,y-10-bob,3,5)}else{g.fillStyle=UN?'#c4621a':FIT[2];g.fillRect(x-6,y-10+s-bob,2,5);g.fillRect(x+4,y-10-s-bob,2,5);g.fillStyle='#f0c08a';g.fillRect(x-6,y-6+s-bob,2,1);g.fillRect(x+4,y-6-s-bob,2,1)}
  g.fillStyle='#f0c08a';g.fillRect(x-3,y-17-bob,6,6);g.fillStyle='#3a2616';
  if(f==='u')g.fillRect(x-3,y-17-bob,6,5);else{g.fillRect(x-3,y-17-bob,6,2);if(f==='l')g.fillRect(x+1,y-17-bob,2,4);if(f==='r')g.fillRect(x-3,y-17-bob,2,4);
   g.fillStyle='#111';if(f==='d'){g.fillRect(x-2,y-14-bob,1,1);g.fillRect(x+1,y-14-bob,1,1)}else g.fillRect(f==='l'?x-2:x+1,y-14-bob,1,1)}drawFx(g,x,y,f,s,bob)},
 b(g,o,t){const x=o.x*TS,y=o.y*TS,w=o.w*TS,rh=(o.h-2)*TS,wy=y+rh,dx=x+o.dc*TS;
  g.fillStyle='rgba(0,0,0,.25)';g.fillRect(x+3,y+o.h*TS,w,4);g.fillStyle=o.wall;g.fillRect(x,wy,w,32);
  g.fillStyle='rgba(0,0,0,.1)';for(let i=wy+4;i<wy+32;i+=4)g.fillRect(x,i,w,1);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(x,wy+30,w,2);
  for(let i=0;i<o.w;i++){if(i===o.dc||(!o.awn&&i%2))continue;const a=o.awn;g.fillStyle='#3a2e28';g.fillRect(x+i*TS+2,wy+(a?15:8),12,a?15:10);g.fillStyle='#9fd3f0';g.fillRect(x+i*TS+3,wy+(a?16:9),10,a?13:8);g.fillStyle='rgba(255,255,255,.4)';g.fillRect(x+i*TS+4,wy+(a?17:10),3,3)}
  g.fillStyle=o.open?'#10131a':'#6a4426';g.fillRect(dx+2,wy+8,12,24);
  if(o.open){g.fillStyle='#1c2330';g.fillRect(dx+4,wy+22,8,10)}else{g.fillStyle='#53361c';g.fillRect(dx+4,wy+11,8,8);g.fillStyle='#e8c84a';g.fillRect(dx+11,wy+20,2,2)}
  if(o.awn){for(let i=0;i<w;i+=4){g.fillStyle=(i/4)&1?'#f4f0e4':o.roof;g.fillRect(x+i,wy+2,4,7)}g.fillStyle='rgba(0,0,0,.25)';g.fillRect(x,wy+9,w,2)}
  g.fillStyle=o.roof;g.fillRect(x-2,y-3,w+4,rh+4);g.fillStyle='rgba(0,0,0,.16)';for(let i=y;i<y+rh;i+=4)g.fillRect(x-2,i,w+4,1);
  g.fillStyle='rgba(255,255,255,.2)';g.fillRect(x-2,y-3,w+4,2);g.fillRect(x-2,y+(rh>>1),w+4,2);g.fillStyle='rgba(0,0,0,.3)';g.fillRect(x-2,y+rh+1,w+4,2);
  if(o.chim)for(let k=0;k<2;k++){const cx=x+10+k*(w-34);g.fillStyle='#3a3d42';g.fillRect(cx,y+4,10,10);g.fillStyle='#55595f';g.fillRect(cx+2,y+6,6,6);
   for(let s=0;s<3;s++){const p=(t*.5+s/3+k*.3)%1;g.fillStyle='rgba(220,220,225,'+(.55*(1-p))+')';g.beginPath();g.arc(cx+5+p*8,y+4-p*22,3+p*5,0,7);g.fill()}}
  else if(o.h>6){g.fillStyle='#9aa0a8';g.fillRect(x+8,y+8,10,8);g.fillStyle='#5d636b';g.fillRect(x+10,y+10,6,4)}
  if(o.s){g.fillStyle='#20242c';g.fillRect(dx-16,wy-11,48,10);g.fillStyle='#f4d35e';g.font='bold 7px monospace';g.textAlign='center';g.fillText((o.sgn||o.n).toUpperCase().slice(0,9),dx+8,wy-3)}}
};
DR.gi=function(g,o,t){if(o.done)return;const it=ITEMS[o.id],x=Math.round(o.x),y=Math.round(o.y),b=Math.round(Math.sin(t*3+o.x)*1.5);g.fillStyle='rgba(0,0,0,.3)';g.fillRect(x-4,y-1,8,2);g.fillStyle='#111';g.fillRect(x-4,y-9+b,8,8);g.fillStyle=it.c;g.fillRect(x-3,y-8+b,6,6);g.fillStyle='rgba(255,255,255,.5)';g.fillRect(x-3,y-8+b,6,1);if(Math.sin(t*4+o.y)>.8){g.fillStyle='#fff';g.fillRect(x+4,y-11+b,1,1)}};
const HB={tree:[6,4],pine:[6,4],oak:[8,5],small:[4,3],dead:[4,3],palm:[4,3],bush:[8,5],log:[18,6],rock:[10,6],lamp:[4,3],bench:[14,5],hydrant:[5,4],mailbox:[4,3],bin:[7,5],car:[24,8],hay:[14,8],cont:[30,12],tlight:[4,3],sign:[4,3],cone:[5,4],fence:[16,3],crate:[12,8],barrel:[12,8],mach:[18,8]};
const TINT=['rgba(0,0,0,0)','rgba(120,255,80,.06)','rgba(0,40,20,.1)','rgba(230,220,60,.09)','','rgba(200,170,80,.07)'],FRC={0:'#4f9a3c',8:'#2f6f35'};
function fringe(g,X,Y,s,c,x,y,mx){g.fillStyle=c;for(let i=0;i<TS;i++){const d=1+(hash(x*16+i,y*4+s,31)*mx|0);s===0?g.fillRect(X+i,Y,1,d):s===1?g.fillRect(X+i,Y+TS-d,1,d):s===2?g.fillRect(X,Y+i,d,1):g.fillRect(X+TS-d,Y+i,d,1)}}
function detail(g,x,y,tx,ty,t){const X=tx*TS,Y=ty*TS,N=[World.tileAt(x,y-1),World.tileAt(x,y+1),World.tileAt(x-1,y),World.tileAt(x+1,y)],rt=World.sites[World.region[y*W+x]].t,n=vnoise(x/5,y/5,77);
 if(t!==T.WATER&&t!==T.ROAD&&t!==T.BRIDGE&&TINT[rt]){g.fillStyle=TINT[rt];g.fillRect(X,Y,TS,TS)}
 if(n>.62){g.fillStyle='rgba(255,255,190,.07)';g.fillRect(X,Y,TS,TS)}else if(n<.34){g.fillStyle='rgba(0,15,40,.09)';g.fillRect(X,Y,TS,TS)}
 for(let s=0;s<4;s++){const q=N[s];
  if(t===T.WATER){if(q!==T.WATER&&q!==T.BRIDGE){fringe(g,X,Y,s,'#d8c48a',x,y,3);fringe(g,X,Y,s,'#e9dcae',x+9,y,2)}}
  else if((t===T.DIRT||t===T.FIELD||t===T.CONC)&&(q===0||q===8))fringe(g,X,Y,s,FRC[q],x,y,3);
  else if(t===0&&q===8)fringe(g,X,Y,s,'#38803e',x,y,3);else if(t===8&&q===0)fringe(g,X,Y,s,'#5fae48',x,y,3);
  else if(t===T.ROAD&&q!==T.ROAD&&q!==T.BRIDGE){g.fillStyle='rgba(225,225,230,.55)';s===0?g.fillRect(X,Y+1,TS,1):s===1?g.fillRect(X,Y+TS-2,TS,1):s===2?g.fillRect(X+1,Y,1,TS):g.fillRect(X+TS-2,Y,1,TS)}
  else if(t===T.WALK&&q===T.ROAD){g.fillStyle='#6f7278';s===0?g.fillRect(X,Y,TS,2):s===1?g.fillRect(X,Y+TS-2,TS,2):s===2?g.fillRect(X,Y,2,TS):g.fillRect(X+TS-2,Y,2,TS)}}
 if(t===T.WATER){if(rt===2||rt===3){g.fillStyle='rgba(20,100,70,.28)';g.fillRect(X,Y,TS,TS)}else if(rt===4){g.fillStyle='rgba(110,95,40,.32)';g.fillRect(X,Y,TS,TS)}}}
const sh=(g,x,y,w)=>{const a=.3*(1-Env.night*.8),ax=Math.round(x-w/2+Env.dx*.5),bx=Math.round(x-w/2+Env.dx*1.2),w1=Math.round(w),w2=Math.round(w*.7);g.fillStyle='rgba(0,0,0,'+(a*.3).toFixed(3)+')';g.fillRect(ax-1,y-3,w1+2,6);g.fillStyle='rgba(0,0,0,'+a.toFixed(3)+')';g.fillRect(ax,y-2,w1,4);g.fillRect(bx,y-1,w2,3)};
const Q=(g,c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
const CARC=['#c0392b','#2c6fb5','#d8b030','#d8d8d8','#2a2a2e','#3a8a4a'];
Object.assign(DR,{
 oak(g,o,t){const x=Math.round(o.x),y=Math.round(o.y),s=Math.round(Math.sin(t*1.1+o.x)*1.2),C=[['#25602a','#2f7d34','#4aa046','#78c85e'],['#2b5f24','#3a7e30','#5fae48','#95d46a'],['#305a28','#487a38','#6aa04a','#a0c870']][o.v%3];sh(g,x,y,26);Q(g,'#4a2f18',x-3,y-12,6,12);Q(g,'#6a4526',x-3,y-12,2,12);Q(g,C[0],x-14+s,y-26,28,14);Q(g,C[1],x-12+s,y-33,24,18);Q(g,C[0],x-9+s,y-38,18,8);Q(g,C[2],x-10+s,y-34,12,7);Q(g,C[3],x-6+s,y-36,6,3);Q(g,C[3],x+3+s,y-27,5,3);Q(g,C[0],x-14+s,y-16,6,3)},
 small(g,o,t){const x=Math.round(o.x),y=Math.round(o.y),s=Math.round(Math.sin(t*1.2+o.x)),C=o.v===2?['#8a3a22','#d0602a']:['#2f7d34','#4aa046'];sh(g,x,y,14);Q(g,'#6a4526',x-1,y-9,3,9);Q(g,C[0],x-6+s,y-18,12,10);Q(g,C[1],x-4+s,y-20,9,7);Q(g,'rgba(255,255,255,.15)',x-3+s,y-19,3,2)},
 dead(g,o){const x=Math.round(o.x),y=Math.round(o.y);sh(g,x,y,10);Q(g,'#5a4a3a',x-2,y-24,4,24);Q(g,'#6e5c48',x-2,y-24,1,24);Q(g,'#5a4a3a',x-8,y-20,6,2);Q(g,'#5a4a3a',x+2,y-16,7,2);Q(g,'#5a4a3a',x-6,y-27,2,7);Q(g,'#5a4a3a',x+3,y-29,2,7)},
 palm(g,o,t){const x=Math.round(o.x),y=Math.round(o.y),s=Math.round(Math.sin(t*1.5+o.x)*1.5);sh(g,x,y,10);Q(g,'#8a6a3a',x-1,y-20,3,20);Q(g,'#6a4a22',x-1,y-14,3,1);Q(g,'#6a4a22',x,y-9,3,1);Q(g,'#2f9a3a',x-12+s,y-26,24,3);Q(g,'#3fb04a',x-9+s,y-29,18,3);Q(g,'#2a8a34',x-11+s,y-23,7,3);Q(g,'#2a8a34',x+4+s,y-23,7,3);Q(g,'#5a3a1a',x-2,y-22,2,2);Q(g,'#5a3a1a',x+1,y-22,2,2)},
 log(g,o){const x=Math.round(o.x),y=Math.round(o.y);sh(g,x,y,20);Q(g,'#5a3a1e',x-9,y-6,18,6);Q(g,'#7a5230',x-9,y-6,18,2);Q(g,'#c9a070',x-9,y-5,2,4);Q(g,'#3f7a35',x-3,y-7,5,2)},
 rock(g,o){const x=Math.round(o.x),y=Math.round(o.y);sh(g,x,y,12);Q(g,'#7a7d82',x-5,y-6,10,6);Q(g,'#a0a3a8',x-4,y-8,7,3);Q(g,'#5e6166',x-5,y-2,10,2)},
 lamp(g,o){const x=Math.round(o.x),y=Math.round(o.y);sh(g,x,y,6);Q(g,'#2d3138',x-2,y-2,4,2);Q(g,'#2d3138',x-1,y-24,2,22);Q(g,'#2d3138',x-3,y-27,6,4);Q(g,Env.night>.25?'#fff0b0':'#c8d0d8',x-2,y-26,4,2)},
 tlight(g,o,t){const x=Math.round(o.x),y=Math.round(o.y),p=typeof Transport!=='undefined'?Transport.lightP(o):(t*.15+o.x*.013)%1;sh(g,x,y,6);Q(g,'#2d3138',x-1,y-26,2,26);Q(g,'#1c1f24',x-3,y-32,6,9);Q(g,p<.45?'#3c3':'#143',x-1,y-30,2,2);Q(g,p>=.45&&p<.55?'#fc3':'#431',x-1,y-27,2,2);Q(g,p>=.55?'#e33':'#411',x-1,y-24,2,2)},
 bench(g,o){const x=Math.round(o.x),y=Math.round(o.y);sh(g,x,y,16);Q(g,'#333',x-6,y-5,2,5);Q(g,'#333',x+4,y-5,2,5);Q(g,'#7a5030',x-7,y-8,14,3);Q(g,'#6a4426',x-7,y-12,14,2)},
 hydrant(g,o){const x=Math.round(o.x),y=Math.round(o.y);sh(g,x,y,7);Q(g,'#c9302c',x-2,y-8,4,8);Q(g,'#e0504c',x-3,y-9,6,2);Q(g,'#a02020',x-4,y-5,8,2)},
 mailbox(g,o){const x=Math.round(o.x),y=Math.round(o.y);sh(g,x,y,6);Q(g,'#5a3d22',x-1,y-8,2,8);Q(g,['#2a5fb0','#b33','#2a8a40'][o.v%3],x-4,y-12,8,5);Q(g,'#fff',x+3,y-14,1,4)},
 bin(g,o){const x=Math.round(o.x),y=Math.round(o.y);sh(g,x,y,8);Q(g,'#2f4f3f',x-3,y-9,6,9);Q(g,'#3f6f55',x-4,y-10,8,2);Q(g,'#1c2f26',x-1,y-7,1,5)},
 sign(g,o){const x=Math.round(o.x),y=Math.round(o.y);sh(g,x,y,6);Q(g,'#888',x-1,y-20,2,20);Q(g,'#2a7a4a',x-7,y-24,14,6);Q(g,'#fff',x-5,y-22,10,1)},
 car(g,o){const x=Math.round(o.x),y=Math.round(o.y),c=CARC[o.v%6];sh(g,x,y,26);Q(g,'#111',x-9,y-3,5,3);Q(g,'#111',x+4,y-3,5,3);Q(g,c,x-12,y-10,24,8);Q(g,'rgba(255,255,255,.2)',x-12,y-10,24,2);Q(g,c,x-7,y-14,13,5);Q(g,'#9fd3f0',x-6,y-13,5,4);Q(g,'#9fd3f0',x+1,y-13,5,4);Q(g,Env.night>.3?'#fff4b0':'#ddd',x+11,y-8,2,2);Q(g,'#a22',x-12,y-8,1,2)},
 hay(g,o){const x=Math.round(o.x),y=Math.round(o.y);sh(g,x,y,14);Q(g,'#d9b34a',x-7,y-9,14,9);Q(g,'#b8922e',x-7,y-6,14,1);Q(g,'#b8922e',x-7,y-3,14,1);Q(g,'#f0d070',x-6,y-9,12,2)},
 cont(g,o){const x=Math.round(o.x),y=Math.round(o.y),c=['#b5412e','#2f6fa0','#4f8a3c','#c9a02e'][o.v%4];sh(g,x,y,30);Q(g,c,x-15,y-14,30,14);Q(g,'rgba(0,0,0,.25)',x-15,y-14,30,2);for(let i=-13;i<14;i+=3)Q(g,'rgba(0,0,0,.18)',x+i,y-12,1,12);Q(g,'rgba(255,255,255,.2)',x-15,y-14,30,1)},
 cone(g,o){const x=Math.round(o.x),y=Math.round(o.y);sh(g,x,y,6);Q(g,'#f07020',x-2,y-7,4,7);Q(g,'#fff',x-2,y-5,4,1);Q(g,'#333',x-3,y-1,6,1)},
 mach(g,o){const x=Math.round(o.x),y=Math.round(o.y);sh(g,x,y,22);Q(g,'#222',x-10,y-3,20,3);Q(g,'#e0a020',x-9,y-9,18,6);Q(g,'#f2c040',x-3,y-15,8,6);Q(g,'#9fd3f0',x-2,y-14,5,3);Q(g,'#c08010',x+4,y-18,10,3);Q(g,'#c08010',x+11,y-18,3,8)},
 fence(g,o){const x=Math.round(o.x),y=Math.round(o.y);Q(g,'#a07a48',x-8,y-6,16,1);Q(g,'#a07a48',x-8,y-3,16,1);for(let i=0;i<4;i++)Q(g,'#8a6a40',x-8+i*5,y-8,2,8)},
 flowers(g,o,t){const x=Math.round(o.x),y=Math.round(o.y);Q(g,'#5a3d22',x-7,y-4,14,4);for(let i=0;i<6;i++){Q(g,'#3a8a35',x-6+i*2,y-6+(i%2),1,3);Q(g,['#f2e35a','#f08fb0','#fff','#e04a4a','#b79af0'][(i+o.v)%5],x-6+i*2,y-7+(i%2)+(Math.sin(t+i)>.9?1:0),2,2)}},
 grassp(g,o,t){const x=Math.round(o.x),y=Math.round(o.y),s=Math.round(Math.sin(t*2+o.x)*.6);Q(g,'#3a8a30',x-3+s,y-6,1,6);Q(g,'#5fae48',x+s,y-8,1,8);Q(g,'#3a8a30',x+3+s,y-5,1,5)}
});
const SC=['#20242c','#7a1f2a','#1f3a6a','#1f5a3a'];
DR.b=function(g,o,t){const x=o.x*TS,y=o.y*TS,w=o.w*TS,rh=(o.h-2)*TS,wy=y+rh,dx=x+o.dc*TS,sd=o.sd,n=Env.night,gy=y+o.h*TS,rm=o.chim||o.n==='Warehouse'?2:(o.r===0&&o.h>6)?3:sd<.45?0:1;
 g.fillStyle='rgba(0,0,0,'+.28*(1-n*.8)+')';g.beginPath();g.moveTo(x,gy);g.lineTo(x+w,gy);g.lineTo(x+w+Env.dx*3,gy+7);g.lineTo(x+Env.dx*3,gy+7);g.fill();
 Q(g,o.wall,x,wy,w,32);const wt=sd<.33?0:sd<.66?1:2;g.fillStyle='rgba(0,0,0,.13)';if(wt===0){for(let i=wy+4;i<wy+32;i+=4){g.fillRect(x,i,w,1);for(let k=((i-wy)/4&1)*4;k<w;k+=8)g.fillRect(x+k,i-4,1,4)}}else if(wt===1){for(let i=wy+3;i<wy+32;i+=3)g.fillRect(x,i,w,1)}else{for(let k=0;k<w;k+=16)g.fillRect(x+k,wy,1,32);g.fillRect(x,wy+16,w,1)}
 Q(g,'rgba(0,0,0,.3)',x,wy+30,w,2);Q(g,'rgba(255,255,255,.12)',x,wy+2,w,1);
 for(let i=0;i<o.w;i++){if(i===o.dc)continue;const a=o.awn;if(!a&&i%2)continue;const wx=x+i*TS,wyy=wy+(a?15:8),hh=a?15:10,lit=n>.2&&hash(i,sd*999|0,2)<.7;
  Q(g,'#2e2420',wx+2,wyy,12,hh);Q(g,lit?'#ffd77a':'#8fc6e8',wx+3,wyy+1,10,hh-2);
  if(lit){Q(g,'rgba(120,60,30,.45)',wx+3,wyy+1,3,hh-2);Q(g,'rgba(255,255,255,.3)',wx+7,wyy+hh-4,4,2)}else{Q(g,'rgba(255,255,255,.45)',wx+4,wyy+2,2,hh-5);Q(g,'rgba(255,255,255,.35)',wx+7,wyy+2,1,hh-7);Q(g,'rgba(30,70,120,.3)',wx+3,wyy+hh-4,10,2)}
  Q(g,'#2e2420',wx+8,wyy,1,hh);Q(g,wt?'#d8d0c0':'#8a6a50',wx+1,wyy+hh,14,2);
  if(!a&&sd>.5&&i%4===0){Q(g,'#3a8a35',wx+3,wyy+hh+1,10,2);Q(g,'#e0507a',wx+5,wyy+hh,2,2);Q(g,'#e0507a',wx+10,wyy+hh,2,2)}}
 const glass=o.awn||o.n==='Bank'||o.n==='Office';Q(g,'#2e2420',dx+1,wy+7,14,25);
 if(o.open){Q(g,'#10131a',dx+2,wy+8,12,24);Q(g,'rgba(255,210,120,'+(.2+.5*n)+')',dx+4,wy+22,8,10)}
 else if(glass){Q(g,'#8fc6e8',dx+2,wy+8,6,24);Q(g,'#8fc6e8',dx+9,wy+8,5,24);Q(g,'rgba(255,255,255,.4)',dx+3,wy+9,1,14);Q(g,'#ccc',dx+7,wy+20,1,4);Q(g,'#ccc',dx+9,wy+20,1,4);if(n>.2)Q(g,'rgba(255,215,120,.5)',dx+2,wy+8,12,24)}
 else{Q(g,['#6a4426','#2f5f8a','#8a2f2f','#3f6a3f'][sd*4|0],dx+2,wy+8,12,24);Q(g,'rgba(0,0,0,.2)',dx+4,wy+11,8,8);Q(g,'rgba(0,0,0,.2)',dx+4,wy+21,8,8);Q(g,'#e8c84a',dx+11,wy+21,2,2)}
 Q(g,'#b8b0a0',dx,wy+31,16,1);Q(g,n>.2?'#ffe9a0':'#999',dx-3,wy+10,2,3);Q(g,n>.2?'#ffe9a0':'#999',dx+17,wy+10,2,3);
 if(sd>.3){Q(g,'#6a4426',dx-8,wy+26,6,5);Q(g,'#3a8a35',dx-8,wy+23,6,4);Q(g,'#f0a0c0',dx-7,wy+22,2,2);Q(g,'#6a4426',dx+18,wy+26,6,5);Q(g,'#3a8a35',dx+18,wy+23,6,4);Q(g,'#f2e35a',dx+20,wy+22,2,2)}
 if(o.awn){for(let i=0;i<w;i+=4)Q(g,(i/4)&1?'#f4f0e4':o.roof,x+i,wy+2,4,7);Q(g,'rgba(0,0,0,.25)',x,wy+9,w,2)}
 if(o.n==='Barn')Q(g,'#f0e8dc',x,wy,w,2);
 Q(g,o.roof,x-2,y-3,w+4,rh+4);
 if(rm===0){g.fillStyle='rgba(0,0,0,.18)';for(let i=y;i<y+rh;i+=4){g.fillRect(x-2,i,w+4,1);for(let k=((i-y)/4&1)*3;k<w+4;k+=6)g.fillRect(x-2+k,i+1,1,3)}}
 else if(rm===1){for(let i=y;i<y+rh;i+=3){Q(g,'rgba(0,0,0,.2)',x-2,i+2,w+4,1);Q(g,'rgba(255,255,255,.08)',x-2,i,w+4,1);for(let k=((i-y)/3&1)*3;k<w+4;k+=6)Q(g,'rgba(0,0,0,.15)',x-2+k,i,1,3)}}
 else if(rm===2){for(let k=0;k<w+4;k+=4){Q(g,'rgba(0,0,0,.2)',x-2+k,y-3,1,rh+4);Q(g,'rgba(255,255,255,.12)',x+k,y-3,1,rh+4)}}
 else{Q(g,'#8a8f96',x-2,y-3,w+4,rh+4);Q(g,'#6a6f76',x,y,w,rh-2);for(let k=0;k<w;k+=16)Q(g,'rgba(0,0,0,.12)',x+k,y,1,rh-2)}
 Q(g,'rgba(255,255,255,.2)',x-2,y-3,w+4,2);if(rm<2)Q(g,'rgba(255,255,255,.2)',x-2,y+(rh>>1),w+4,2);Q(g,'rgba(0,0,0,.3)',x-2,y+rh+1,w+4,2);
 const na=(o.r===0||o.r===4||o.awn)?1+(sd*3|0):(sd>.7?1:0);for(let k=0;k<na;k++){const ux=x+8+((k*53+sd*300|0)%Math.max(8,w-26)),uy=y+6+((k*29)%Math.max(6,rh-16));Q(g,'#aab0b8',ux,uy,10,8);Q(g,'#6a7078',ux+1,uy+1,8,6);Q(g,'#c8ccd0',ux+3+((t*8)%2|0)*2,uy+3,2,2)}
 if(o.chim)for(let k=0;k<2;k++){const cx=x+10+k*(w-34);Q(g,'#3a3d42',cx,y+4,10,10);Q(g,'#55595f',cx+2,y+6,6,6);for(let s=0;s<3;s++){const p=(t*.5+s/3+k*.3)%1;g.fillStyle='rgba(220,220,225,'+.55*(1-p)+')';g.beginPath();g.arc(cx+5+p*8,y+4-p*22,3+p*5,0,7);g.fill()}}
 else if(o.w<7&&sd<.6&&o.n!=='Church'){Q(g,'#7a4a3a',x+w-12,y+3,7,9);Q(g,'#4a2a20',x+w-12,y+3,7,2);if(n>.3){const p=(t*.4+sd)%1;g.fillStyle='rgba(200,200,205,'+.4*(1-p)+')';g.beginPath();g.arc(x+w-8+p*6,y-p*16,2+p*4,0,7);g.fill()}}
 if(sd>.8&&rm<2){Q(g,'#333',x+(w>>1),y-8,1,10);Q(g,'#333',x+(w>>1)-3,y-6,7,1)}
 if(sd>.55&&sd<.7&&rm<2&&o.r!==0){Q(g,'#1f3a6a',x+6,y+3,w>>1,(rh>>1)-3);for(let k=0;k<w>>1;k+=6)Q(g,'rgba(255,255,255,.25)',x+6+k,y+3,1,(rh>>1)-3)}
 if(o.n==='Church'){Q(g,'#e8e0d0',dx+7,y-8,2,10);Q(g,'#e8e0d0',dx+4,y-5,8,2)}
 if(o.s){Q(g,SC[sd*4|0],dx-16,wy-11,48,10);Q(g,'rgba(255,255,255,.2)',dx-16,wy-11,48,1);g.fillStyle=n>.3?'#fff7b0':'#f4d35e';g.font='bold 7px monospace';g.textAlign='center';g.fillText((o.sgn||o.n).toUpperCase().slice(0,9),dx+8,wy-3)}};
const WAL=Array.from({length:16},(_,i)=>'rgba(255,255,255,'+(.06+i*.016).toFixed(3)+')');
const Render={chunks:new Map(),fr:0,
 chunk(cx,cy){const k=cy*16+cx;let c=this.chunks.get(k);if(c)return c;c=document.createElement('canvas');c.width=c.height=CH*TS;const g=c.getContext('2d');
  for(let ty=0;ty<CH;ty++)for(let tx=0;tx<CH;tx++){const x=cx*CH+tx,y=cy*CH+ty,t=World.tileAt(x,y);g.drawImage(TEX[t][hash(x,y,5)*8|0],tx*TS,ty*TS);detail(g,x,y,tx,ty,t);const m=World.mk[y*W+x];
   if(t===T.ROAD&&(m===1||m===2)){g.fillStyle='#e8d44d';if(m===2&&y%2===0)g.fillRect(tx*TS+7,ty*TS+2,2,8);if(m===1&&x%2===0)g.fillRect(tx*TS+2,ty*TS+7,8,2)}
   if(t===T.WATER){g.fillStyle='rgba(200,230,255,.55)';if(World.tileAt(x,y-1)!==T.WATER)g.fillRect(tx*TS,ty*TS,TS,2);if(World.tileAt(x,y+1)!==T.WATER)g.fillRect(tx*TS,ty*TS+TS-2,TS,2);if(World.tileAt(x-1,y)!==T.WATER)g.fillRect(tx*TS,ty*TS,2,TS);if(World.tileAt(x+1,y)!==T.WATER)g.fillRect(tx*TS+TS-2,ty*TS,2,TS)}}
  this.chunks.set(k,c);return c},
 frame(t){if(Pl.in){Int.draw(t);return}const z=ZM(),vw=cv.width/z,vh=cv.height/z,g=ctx;g.setTransform(1,0,0,1,0,0);g.fillStyle='#0b0e13';g.fillRect(0,0,cv.width,cv.height);
  g.setTransform(z,0,0,z,-Math.round(Cam.x*z),-Math.round(Cam.y*z));g.imageSmoothingEnabled=false;if(!World.tiles)return;
  const CP=CH*TS,x0=Math.max(0,Cam.x/CP|0),x1=Math.min(15,(Cam.x+vw)/CP|0),y0=Math.max(0,Cam.y/CP|0),y1=Math.min(15,(Cam.y+vh)/CP|0),vis=new Set();
  for(let cy=y0;cy<=y1;cy++)for(let cx=x0;cx<=x1;cx++){g.drawImage(this.chunk(cx,cy),cx*CP,cy*CP);vis.add(cy*16+cx)}
  if(this.chunks.size>20)for(const k of [...this.chunks.keys()])if(!vis.has(k))this.chunks.delete(k);
  const tx0=Math.max(0,Cam.x/TS|0),tx1=Math.min(W-1,(Cam.x+vw)/TS|0),ty0=Math.max(0,Cam.y/TS|0),ty1=Math.min(H-1,(Cam.y+vh)/TS|0);
  for(let y=ty0;y<=ty1;y++)for(let x=tx0;x<=tx1;x++)if(World.tiles[y*W+x]===T.WATER){const h=hash(x,y,3),X=x*TS,Y=y*TS;g.fillStyle=WAL[(((.12+.12*Math.sin(t*2+x*.7+y*.3))/.24*15)+.5)|0];g.fillRect(X+((t*6+h*16)%16|0),Y+(h*50|0)%12+2,4,1);if(h<.5){g.fillStyle='rgba(20,60,120,.25)';g.fillRect(X+((h*30+t*3)%12|0),Y+(h*70|0)%13+1,6,1)}if(Math.sin(t*3+h*60)>.93){g.fillStyle='#fff';g.fillRect(X+(h*13|0)+2,Y+(h*29|0)%14,1,1)}g.fillStyle='rgba(180,215,255,.08)';g.fillRect(X,Y+(Math.sin(t+x*.4)*3+8|0),TS,2)}
  if(typeof Weather!=='undefined')Weather.ground(g,t,tx0,tx1,ty0,ty1);
  const fr=++this.fr,list=[Pl,...NPC.visible(Cam.x-16,Cam.y-4,vw+32,vh+50),...Dyn.visible(Cam.x-16,Cam.y-4,vw+32,vh+50),...Traf.visible(Cam.x-16,Cam.y-4,vw+32,vh+50)],m=48;
  for(let cy=Math.max(0,(Cam.y-m)/HC|0);cy<=Math.min(HW-1,(Cam.y+vh+m)/HC|0);cy++)for(let cx=Math.max(0,(Cam.x-m)/HC|0);cx<=Math.min(HW-1,(Cam.x+vw+m)/HC|0);cx++){const a=World.draw.get(cy*HW+cx);if(a)for(const o of a)if(o.f!==fr){o.f=fr;list.push(o)}}
  if(Pl.veh&&Pl.veh.f!==fr){Pl.veh.f=fr;list.push(Pl.veh)}list.sort((a,b)=>a.key-b.key);for(const o of list)DR[o.k](g,o,t);this.list=list;Jobs.drawMarkers(g,t,vw,vh)}};
