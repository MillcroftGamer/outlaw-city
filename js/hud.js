'use strict';
/* ===== HUD / MINIMAP ===== */
const mm=$('mm').getContext('2d'),bm=$('bm').getContext('2d');let tt,fpsA=0,fpsN=0,fpsT=0;
const FXQ=()=>[.25,.6,1][Cfg.fx===undefined?2:Cfg.fx];
function kbd(s){return s.replace(/\[([A-Z0-9]+)\]\s*/g,'<kbd>$1</kbd>')}
function toast(s){const m=$('msg');m.textContent=s;m.style.display='block';clearTimeout(tt);tt=setTimeout(()=>m.style.display='none',2400)}
function hud(t,dt){const hp=Math.max(0,PD.hp);$('hpb').style.width=hp/PD.max*100+'%';$('hpb').style.background='hsl('+hp*1.2+',70%,45%)';$('hpt').textContent='HP '+Math.ceil(hp)+' / '+PD.max;$('stb').style.width=PD.st/PD.smax*100+'%';$('stb').style.background=Pl.exh?'#c76b1e':'#3aa0e8';$('stt').textContent='STAMINA '+Math.round(PD.st)+(Pl.exh?' (tired)':'');$('mny').textContent='$ '+PD.money+(PD.bank>0?'   🏦 $'+PD.bank:'')+(PD.heat>0?'  '+'★'.repeat(Math.ceil(PD.heat)):'');$('vig').style.opacity=Math.min(1,Math.max(Pl.hurt*1.8,hp<25?.3+.15*Math.sin(t*6):0));
 const tx=Pl.x/TS|0,ty=Pl.y/TS|0,s=World.sites[World.region[Math.min(H-1,ty)*W+Math.min(W-1,tx)]];{const dm=Fac.on?Fac.domAt(Pl.x,Pl.y):null;$('loc').textContent=s.n+' · '+RN[s.t]+(dm?' · '+FD.find(q=>q.id===dm.id).sym+(dm.id2?' contested':''):'')+'  ('+tx+','+ty+')  '+Env.label()}
 $('mm').style.display=Cfg.mm?'block':'none';fpsA+=dt;fpsN++;if(fpsA>.5){fpsT=Math.round(fpsN/fpsA);fpsA=fpsN=0}$('fps').textContent=Cfg.fps?fpsT+' FPS · NPC '+NPC.act.length+'/'+NPC.all.length:'';
 if(Cfg.mm){const R=40,sx=Math.max(0,Math.min(W-2*R,tx-R)),sy=Math.max(0,Math.min(H-2*R,ty-R));mm.imageSmoothingEnabled=false;mm.drawImage(World.mini,sx,sy,2*R,2*R,0,0,160,160);if(Fac.on)mm.drawImage(Fac.terr(),sx,sy,2*R,2*R,0,0,160,160);
  NPC.dots(mm,sx,sy);Ev.dots(mm,sx,sy);Jobs.dots(mm,sx,sy);const px=(Pl.x/TS-sx)*2,py=(Pl.y/TS-sy)*2;mm.fillStyle='#fff';mm.fillRect(px-3,py-3,6,6);mm.fillStyle='#e33';mm.fillRect(px-2,py-2,4,4)}}
function bigMap(t){bm.imageSmoothingEnabled=false;bm.drawImage(World.mini,0,0,512,512);if(Fac.on){bm.drawImage(Fac.terr(),0,0,512,512);}bm.font='bold 9px monospace';bm.textAlign='center';World.sites.forEach(s=>{if(s.t===2||s.t===3)return;bm.fillStyle='#000a';bm.fillRect(s.x-30,s.y-8,60,11);bm.fillStyle='#fff';bm.fillText(s.n.slice(0,10),s.x,s.y)});
 Ev.bigDots(bm);Jobs.bigDots(bm);Fac.bigDots(bm);if(Math.sin(t*6)>-.3){bm.fillStyle='#fff';bm.fillRect(Pl.x/TS-4,Pl.y/TS-4,8,8);bm.fillStyle='#e33';bm.fillRect(Pl.x/TS-3,Pl.y/TS-3,6,6)}}
