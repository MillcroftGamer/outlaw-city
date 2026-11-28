'use strict';
/* ===== WORLD GENERATION + SPATIAL HASH + COLLISION ===== */
const World={
 tileAt(x,y){return x<0||y<0||x>=W||y>=H?T.WATER:this.tiles[y*W+x]},
 cells(x,y,w,h,fn){for(let cy=Math.max(0,y/HC|0);cy<=Math.min(HW-1,(y+h)/HC|0);cy++)for(let cx=Math.max(0,x/HC|0);cx<=Math.min(HW-1,(x+w)/HC|0);cx++)fn(cy*HW+cx)},
 addDraw(o,x,y,w,h){this.cells(x,y,w,h,k=>{let a=this.draw.get(k);if(!a)this.draw.set(k,a=[]);a.push(o)})},
 addSol(r){this.cells(r.x,r.y,r.w,r.h,k=>{let a=this.sol.get(k);if(!a)this.sol.set(k,a=[]);a.push(r)})},
 hit(x,y,w,h){if(x<0||y<0||x+w>W*TS||y+h>H*TS)return true;
  for(let ty=y/TS|0;ty<=(y+h-.01)/TS|0;ty++)for(let tx=x/TS|0;tx<=(x+w-.01)/TS|0;tx++)if(this.tiles[ty*W+tx]===T.WATER)return true;
  let res=false;this.cells(x,y,w,h,k=>{const a=this.sol.get(k);if(a)for(const r of a){if(r.off||(r.door&&r.door.open))continue;if(x<r.x+r.w&&x+w>r.x&&y<r.y+r.h&&y+h>r.y)res=true}});return res},
 gen(seed){
  let s=0;for(const c of seed)s=(Math.imul(s,31)+c.charCodeAt(0))|0;this.seed=seed;
  const rnd=mulberry(s),ix=(x,y)=>y*W+x,pick=a=>a[rnd()*a.length|0],ri=a=>a[0]+(rnd()*(a[1]-a[0]+1)|0);
  const tl=this.tiles=new Uint8Array(W*H),rg=this.region=new Uint8Array(W*H),occ=new Uint8Array(W*H),mk=this.mk=new Uint8Array(W*H);
  this.draw=new Map();this.sol=new Map();this.blds=[];Render.chunks.clear();
  const ty=[];[[0,8],[1,14],[2,14],[3,12],[4,6],[5,10]].forEach(([t,n])=>{for(let i=0;i<n;i++)ty.push(t)});const BN=['Ashford','Brimhall','Cinder','Dunmore','Eastvale','Fallow','Graywick','Hollis','Ironbridge','Juniper','Kestrel','Larkspur','Mossgate','Northam','Ouseby','Pinecrest'];
  const NM=ty.map((_,i)=>BN[i%16]+(i>15?' '+['North','East','South'][(i>>4)-1]:''));for(let i=63;i>0;i--){const j=rnd()*(i+1)|0;[ty[i],ty[j]]=[ty[j],ty[i]];const k=rnd()*(i+1)|0;[NM[i],NM[k]]=[NM[k],NM[i]]}
  const sites=this.sites=[];for(let i=0;i<64;i++){const gx=i%8,gy=i>>3;sites.push({x:Math.floor((gx+.25+.5*rnd())*64),y:Math.floor((gy+.25+.5*rnd())*64),t:ty[i],n:NM[i]})}
  const urban=t=>t===0||t===1||t===4;
  // regions + base terrain
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const wx=x+(vnoise(x/14,y/14,s)-.5)*22,wy=y+(vnoise(x/14,y/14,s+9)-.5)*22;let b=0,bd=1e9;
   for(let i=0;i<64;i++){const d=(sites[i].x-wx)**2+(sites[i].y-wy)**2;if(d<bd){bd=d;b=i}}
   const i=ix(x,y),t=sites[b].t,nz=vnoise(x/9,y/9,s+3);rg[i]=b;
   tl[i]=t===0?(nz>.72?T.GRASS:T.CONC):t===1?T.GRASS:t===2?T.FOREST:t===3?(((x>>3)+(y/6|0))&1&&nz>.35?T.FIELD:T.GRASS):t===4?T.CONC:(nz>.8?T.DIRT:T.GRASS)}
  // rivers
  const river=v=>{let c=30+rnd()*452,ph=rnd()*6;for(let a=0;a<512;a++){c=Math.max(14,Math.min(497,c+(rnd()-.5)*1.6+Math.sin(a/22+ph)*.6));const wd=2+(vnoise(a/20,0,s+5)*2|0);for(let d=-wd;d<=wd;d++){const x=v?Math.round(c)+d:a,y=v?a:Math.round(c)+d;if(x>=0&&y>=0&&x<W&&y<H)tl[ix(x,y)]=T.WATER}}};
  river(1);river(1);river(0);river(0);
  // roads
  const rd=(x,y,c,bit)=>{if(x<0||y<0||x>=W||y>=H)return;const i=ix(x,y),t=tl[i];tl[i]=(t===T.WATER||t===T.BRIDGE)?T.BRIDGE:urban(sites[rg[i]].t)?T.ROAD:T.DIRT;if(c)mk[i]|=bit};
  const seg=(x1,y1,x2,y2)=>{if(y1===y2)for(let x=Math.min(x1,x2);x<=Math.max(x1,x2);x++)for(let d=-1;d<=1;d++)rd(x,y1+d,!d,1);else for(let y=Math.min(y1,y2);y<=Math.max(y1,y2);y++)for(let d=-1;d<=1;d++)rd(x1+d,y,!d,2)};
  const sp={0:16,1:22,4:24};
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const p=sp[sites[rg[ix(x,y)]].t];if(!p)continue;const a=x%p,b=y%p;if(a<3)rd(x,y,a===1,2);if(b<3)rd(x,y,b===1,1)}
  const prs=[];for(let i=0;i<64;i++)for(let j=i+1;j<64;j++)prs.push([i,j,Math.hypot(sites[i].x-sites[j].x,sites[i].y-sites[j].y)]);prs.sort((a,b)=>a[2]-b[2]);
  const uf=[...Array(64).keys()],f=a=>uf[a]===a?a:(uf[a]=f(uf[a]));
  for(const[a,b,d]of prs){const fa=f(a),fb=f(b);if(fa!==fb||(d<80&&rnd()<.4)){uf[fa]=fb;const A=sites[a],B=sites[b],xm=Math.round(A.x+(B.x-A.x)*(.3+.4*rnd()));seg(A.x,A.y,xm,A.y);seg(xm,A.y,xm,B.y);seg(xm,B.y,B.x,B.y)}}
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=ix(x,y),t=tl[i];if((t===T.CONC||t===T.GRASS)&&urban(sites[rg[i]].t)&&x>0&&y>0&&x<W-1&&y<H-1&&(tl[i-1]===T.ROAD||tl[i+1]===T.ROAD||tl[i-W]===T.ROAD||tl[i+W]===T.ROAD))tl[i]=T.WALK}
  sites.forEach(q=>{if(q.t!==2&&q.t!==5)return;for(let tr=0;tr<3;tr++){let x=q.x,y=q.y,a=rnd()*6.28;for(let k=0;k<60;k++){a+=(rnd()-.5)*.7;x+=Math.cos(a)*1.2;y+=Math.sin(a)*1.2;const X=Math.round(x),Y=Math.round(y);if(X<2||Y<2||X>W-4||Y>H-3)break;for(let d=0;d<2;d++){const i=ix(X+d,Y);if(tl[i]===T.GRASS||tl[i]===T.FOREST)tl[i]=T.DIRT}}}});
  // buildings
  const free=(x,y)=>{if(x<0||y<0||x>=W||y>=H)return false;const i=ix(x,y),t=tl[i];return occ[i]===0&&(t===T.GRASS||t===T.CONC||t===T.FOREST)};
  const tp=(k,tx,ty,n=1)=>{for(let i=0;i<n;i++)if(!free(tx+i,ty))return;for(let i=0;i<n;i++)occ[ix(tx+i,ty)]=1;this.addProp(k,(tx+n/2)*TS,ty*TS+14,rnd()*4|0)};
  const dens=[1,.9,.015,.05,.8,.5];
  for(let n=0;n<240000;n++){const x=rnd()*W|0,y=rnd()*H|0,r=sites[rg[ix(x,y)]].t;if(rnd()>dens[r])continue;
   const bd=BD[pick(REG_B[r])],w=ri(bd.w),h=ri(bd.h),dc=w>>1;let ok=x>1&&y>1&&x+w<W-1&&y+h<H-6;
   for(let yy=y-1;ok&&yy<y+h;yy++)for(let xx=x-1;xx<=x+w;xx++)if(!free(xx,yy)){ok=false;break}
   if(!ok)continue;let found=0;
   if(r!==2&&r!==3){found=-1;for(let k=0;k<=4;k++){const t=tl[ix(x+dc,y+h+k)];if(t===T.ROAD||t===T.DIRT){found=k;break}if(!(free(x+dc,y+h+k)||t===T.WALK))break}if(found<0)continue}
   else if(!free(x+dc,y+h))continue;
   for(let yy=y-1;yy<y+h;yy++)for(let xx=x-1;xx<=x+w;xx++)occ[ix(xx,yy)]=1;
   for(let k=0;k<found;k++)if(free(x+dc,y+h+k)){tl[ix(x+dc,y+h+k)]=T.WALK;occ[ix(x+dc,y+h+k)]=2}occ[ix(x+dc,y+h)]=2;
   const b={k:'b',n:bd.n,x,y,w,h,dc,roof:pick(bd.roof),wall:bd.wall,awn:bd.awn,s:bd.s,chim:bd.chim,r,sd:hash(x,y,s+50),open:false,inter:true,key:(y+h)*TS};
   this.blds.push(b);this.addDraw(b,x*TS-4,y*TS-34,w*TS+8,h*TS+38);
   const X=x*TS,Y=y*TS;this.addSol({x:X,y:Y,w:w*TS,h:(h-1)*TS});this.addSol({x:X,y:Y+(h-1)*TS,w:dc*TS,h:TS});this.addSol({x:X+(dc+1)*TS,y:Y+(h-1)*TS,w:(w-dc-1)*TS,h:TS});this.addSol({x:X+dc*TS,y:Y+(h-1)*TS,w:TS,h:TS,door:b});
   if(rnd()<.55){const cx=x+dc+(rnd()<.5?-2:2),cyy=y+h,t=tl[ix(cx,cyy)];if(cx>dc&&(t===T.WALK||free(cx,cyy))&&(t!==T.ROAD))this.addProp(r===4&&rnd()<.5?'barrel':'crate',cx*TS+8,cyy*TS+14)}
   if(r===1){tp('flowers',x+1,y+h);tp('flowers',x+w-2,y+h);tp('bush',x-2,y+h-2);tp('bush',x+w+1,y+h-2);for(let i=x;i<x+dc;i++)tp('fence',i,y+h);for(let i=x+dc+1;i<x+w;i++)tp('fence',i,y+h);tp('mailbox',x-2,y+h-1)}
   else if(r===3){tp('hay',x-2,y+h-1);tp('hay',x+w+1,y+h-1);tp('hay',x+w+1,y+h-3);if(bd.n==='Barn')tp('mach',x+w+3,y+h-1,2)}
   else if(r===4){tp('cont',x+w+1,y+h-2,2);tp('cont',x+w+1,y+h-4,2);tp('mach',x-3,y+h-1,2);tp('cone',x-1,y+h)}
   else if(r===5){tp('flowers',x+1,y+h);tp('bench',x+w+1,y+h);tp('bush',x-2,y+h-1)}
   else if(r===0&&bd.n==='Shop')tp('flowers',x+w,y+h)}
  // trees & bushes
  const pt=[.015,.045,.32,.012,.015,.04];
  for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const i=ix(x,y),t=tl[i];if(occ[i]||(t!==T.GRASS&&t!==T.FOREST))continue;const r=sites[rg[i]].t;
   if(r===2&&vnoise(x/16,y/16,s+13)>.78)continue;let p=pt[r]*(.4+vnoise(x/6,y/6,s+7)*1.4);const nb=[tl[i-1],tl[i+1],tl[i-W],tl[i+W]];if(nb.some(q=>q===T.ROAD||q===T.DIRT||q===T.WALK||q===T.BRIDGE))continue;
   const hh=hash(x,y,s+11);if(hh<p){const px=x*TS+8+(hash(x,y,s+1)-.5)*8,py=y*TS+14+(hash(x,y,s+2)-.5)*4;
    const q=hash(x,y,s+4),wet=tl[i-2]===T.WATER||tl[i+2]===T.WATER||tl[i-2*W]===T.WATER||tl[i+2*W]===T.WATER,k=hash(x,y,s+21)<.14?'bush':r===2?(q<.4?'pine':q<.72?'oak':q<.86?'small':q<.93?'dead':'log'):r===3?(q<.5?'small':'oak'):wet&&q<.5?'palm':q<.35?'oak':q<.75?'small':'tree';this.addProp(k,px,py,hash(x,y,s+8)*3|0)}}
  for(let y=2;y<H-2;y++)for(let x=2;x<W-2;x++){const i=ix(x,y),t=tl[i];if(occ[i])continue;const r=sites[rg[i]].t,hh=hash(x,y,s+61);
   if(t===T.WALK){const hr=tl[i-W]===T.ROAD||tl[i+W]===T.ROAD,vr=tl[i-1]===T.ROAD||tl[i+1]===T.ROAD;
    if(r===0&&hr&&vr){this.addProp('tlight',x*TS+(tl[i-1]===T.ROAD?3:13),y*TS+14);occ[i]=1;continue}
    if((hr&&x%9===4)||(vr&&y%9===4)){this.addProp('lamp',x*TS+8,y*TS+14);occ[i]=1;continue}
    const k=hh<.012?'hydrant':hh<.03?'bin':hh<.045?(r===0||r===5?'bench':'sign'):hh<.052?'mailbox':'';if(k){this.addProp(k,x*TS+8,y*TS+14,hh*100|0);occ[i]=1}}
   else if(t===T.ROAD&&(r===0||r===1)&&hh<.04&&tl[i-1]===T.ROAD&&tl[i+1]===T.ROAD&&(tl[i-W]===T.WALK||tl[i+W]===T.WALK)&&!mk[i]){this.addProp('car',x*TS+8,y*TS+13,hh*400|0);occ[i]=1;occ[i-1]=1;occ[i+1]=1}
   else if(t===T.CONC&&r===4&&hh<.008){this.addProp(hh<.003?'cone':hh<.005?'cont':'mach',x*TS+8,y*TS+14,hh*900|0);occ[i]=1}
   else if(t===T.GRASS||t===T.FOREST){const nz=vnoise(x/7,y/7,s+33);if(r===2){if(hh<.006)this.addProp('rock',x*TS+8,y*TS+13,0);else if(hh<.04)this.addProp('grassp',x*TS+8,y*TS+14,hh*99|0)}else if(hh<.012&&nz>.55&&r!==4)this.addProp('flowers',x*TS+8,y*TS+14,hh*300|0);else if(hh<.04)this.addProp('grassp',x*TS+8,y*TS+14,hh*99|0)}}
  // spawn
  const c0=sites.find(q=>q.t===0);this.spawn={x:c0.x*TS+8,y:c0.y*TS+8};
  out:for(let r=0;r<40;r++)for(let yy=c0.y-r;yy<=c0.y+r;yy++)for(let xx=c0.x-r;xx<=c0.x+r;xx++){const t=this.tileAt(xx,yy);if((t===T.ROAD||t===T.WALK)&&!occ[ix(xx,yy)]){this.spawn={x:xx*TS+8,y:yy*TS+8};break out}}
  // minimap
  const mm=this.mini=document.createElement('canvas');mm.width=W;mm.height=H;const mg=mm.getContext('2d');
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){mg.fillStyle=PAL[tl[ix(x,y)]][0];mg.fillRect(x,y,1,1)}
  for(const b of this.blds){mg.fillStyle=b.roof;mg.fillRect(b.x,b.y,b.w,b.h)}
 },
 addProp(k,x,y,v=0){const o={k,x,y,v,key:y,inter:INTER.has(k),done:false};
  const hb=HB[k],bw=Math.max(32,(hb?hb[0]:0)+14);this.addDraw(o,x-bw/2,y-42,bw,46);if(hb){const r={x:x-hb[0]/2,y:y-hb[1],w:hb[0],h:hb[1]};this.addSol(r);o.sol=r}return o}
};
