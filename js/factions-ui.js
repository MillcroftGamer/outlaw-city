'use strict';
/* ===== FACTIONS: menu (G), territory overlay on map + minimap, world props, HUD tracker ===== */
const hex2=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
Fac.terr=function(){
 if(!this.tcv){this.tcv=document.createElement('canvas');this.tcv.width=W;this.tcv.height=H}
 if(this.dirty&&this.tcv.getContext){this.dirty=false;const g=this.tcv.getContext('2d'),im=g.createImageData?g.createImageData(W,H):null;
  if(im){const dc=World.sites.map((s,i)=>{const d=this.dom(i);return d?{a:hex2(this.F[d.id].d.col),b:d.id2?hex2(this.F[d.id2].d.col):null}:null}),rg=World.region,D=im.data;
   for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,c=dc[rg[i]];if(!c)continue;const k=(c.b&&((x+y)%8<2))?c.b:c.a,o=i*4;D[o]=k[0];D[o+1]=k[1];D[o+2]=k[2];D[o+3]=70}
   g.putImageData(im,0,0)}}
 return this.tcv};
Fac.bigDots=function(c){if(!this.on)return;c.font='bold 11px sans-serif';c.textAlign='center';
 World.sites.forEach((s,i)=>{const d=this.dom(i);if(d&&s.t!==2&&s.t!==3){c.fillStyle='#000a';c.fillRect(s.x-8,s.y+2,16,13);c.fillStyle='#fff';c.fillText(this.F[d.id].d.sym,s.x,s.y+13)}});
 for(const id in this.F){const f=this.F[id];c.fillStyle='#000';c.fillRect(f.hq.dx/TS-5,f.hq.dy/TS-5,10,10);c.fillStyle=f.d.col;c.fillRect(f.hq.dx/TS-4,f.hq.dy/TS-4,8,8)}
 c.font='9px monospace';c.textAlign='left';const ids=Object.keys(this.F);c.fillStyle='#000c';c.fillRect(4,508-ids.length*12-14,158,ids.length*12+22);c.fillStyle='#f4b942';c.fillText('FACTION TERRITORY (G)',8,508-ids.length*12);
 ids.forEach((id,k)=>{const y=508-ids.length*12+8+k*12;c.fillStyle=this.F[id].d.col;c.fillRect(8,y-8,9,9);c.fillStyle='#fff';c.fillText(this.F[id].d.sym+' '+this.F[id].d.n.slice(0,22),21,y)});c.fillStyle='#9aa';c.fillText('Stripes = contested · none = neutral',8,506)};
/* ---------- tracker ---------- */
Fac.upUI=function(){const el=$('fmt');if(!el)return;const t=this.on?FM.trackText():'';if(t!==this._t){this._t=t;el.style.display=t?'block':'none';el.textContent=t}};
const _fu=Fac.update;Fac.update=function(dt){_fu.call(this,dt);if(!this.on)return;this.upUI();if(this.wp&&Math.hypot(Pl.x-this.wp[0],Pl.y-this.wp[1])<36)this.wp=null};
/* general job waypoints now also show faction job targets */
{const jt=Jobs.targets;Jobs.targets=function(){const a=jt.call(this);return Fac.on?a.concat(Fac.targets()):a}}
/* ---------- world art ---------- */
Object.assign(HB,{fbanner:[2,2],fdeco:[10,4]});
Fac.fail=function(m,why){FM.fail(m,why)};
{const idx=v=>FD[v%10]||FD[0];
DR.fbanner=(g,o,t)=>{const f=idx(o.v),x=Math.round(o.x),y=Math.round(o.y),w=Math.sin(t*2+x)*1;Q(g,'#3a2a1a',x-1,y-20,2,20);Q(g,f.col,x+1,y-20,9+(w|0),8);Q(g,'rgba(255,255,255,.35)',x+1,y-20,9,1);g.font='6px sans-serif';g.textAlign='center';g.fillStyle='#fff';g.fillText(f.sym,x+5,y-13)};
DR.fdeco=(g,o,t)=>{const f=FD[o.v%10]||FD[0],x=Math.round(o.x),y=Math.round(o.y),k=f.deco,c=f.col,st=(o.v/10|0);
 g.fillStyle='rgba(0,0,0,.25)';g.fillRect(x-6,y-1,12,2);
 if(k==='graffiti'){Q(g,'rgba(40,40,40,.55)',x-8,y-8,16,8);Q(g,c,x-6,y-7,3,5);Q(g,c,x-2,y-7,3,5);Q(g,c,x+2,y-7,3,5);Q(g,c,x-6,y-8,11,2);g.fillStyle='#fff';g.font='6px sans-serif';g.textAlign='center';g.fillText(f.sym,x+6,y-2)}
 else if(k==='neon'){Q(g,'#222',x-1,y-16,2,16);Q(g,'#111',x-7,y-22,14,7);const on=Math.sin(t*3+o.x)>-.5;Q(g,on?c:'#555',x-6,y-21,12,5);g.fillStyle='#fff';g.font='5px sans-serif';g.textAlign='center';g.fillText('V',x,y-17)}
 else if(k==='sign'){Q(g,'#4a3a2a',x-1,y-14,2,14);Q(g,'#fff',x-7,y-20,14,8);Q(g,c,x-6,y-19,12,2);Q(g,c,x-6,y-15,12,2);g.fillStyle='#222';g.font='5px sans-serif';g.textAlign='center';g.fillText('WATCH',x,y-16)}
 else if(k==='stand'){Q(g,'#6a5a3a',x-6,y-8,12,8);Q(g,c,x-8,y-14,16,5);Q(g,'#fff',x-6,y-13,3,3);Q(g,'#fff',x,y-13,3,3);Q(g,'#fff',x+5,y-13,3,3)}
 else if(k==='post'){Q(g,'#333',x-1,y-18,2,18);Q(g,c,x-4,y-20,8,4);Q(g,'#f4d03f',x-1,y-24,2,3);Q(g,'#d33',x-6,y-5,4,5);Q(g,'#fff',x-6,y-3,4,1)}
 else if(k==='barrier'){Q(g,'#f8f8f8',x-10,y-8,20,3);Q(g,c,x-10,y-8,5,3);Q(g,c,x,y-8,5,3);Q(g,'#555',x-9,y-5,2,5);Q(g,'#555',x+7,y-5,2,5)}
 else if(k==='bunting'){Q(g,'#4a3a2a',x-9,y-16,2,16);Q(g,'#4a3a2a',x+7,y-16,2,16);for(let i=0;i<6;i++)Q(g,i%2?c:'#f4d03f',x-8+i*3,y-15+(i%3===1?1:0),3,3);Q(g,'#6a4a2a',x-3,y-5,6,5);Q(g,'#4caf50',x-3,y-7,6,2)}
 else if(k==='tyres'){for(let i=0;i<3;i++){Q(g,'#222',x-7+i*5,y-5,6,5);Q(g,'#444',x-6+i*5,y-4,4,3)}Q(g,'#222',x-5,y-9,6,4);Q(g,c,x+3,y-9,5,3)}
 else{Q(g,'#6a5230',x-6,y-6,8,6);Q(g,'#7a6240',x+1,y-9,7,9);Q(g,'#2a2a2a',x-6,y-10,2,4);Q(g,c,x-6,y-12,2,2)}}}
/* ---------- the faction menu ---------- */
const FUI={tab:'over',sel:null,
 open(tab,sel){this.tab=tab||'over';this.sel=sel||null;show('fac')},
 go(t,s){this.tab=t;this.sel=s||null;this.draw()},
 draw(){const R=$('facb'),T=$('fact');R.innerHTML='';T.innerHTML='';
  const el=(tag,cls,html,p)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(html!=null)x.innerHTML=html;(p||R).appendChild(x);return x};
  const btn=(t,f,p,dis)=>{const x=document.createElement('button');x.className='bsm';x.textContent=t;x.onclick=()=>{f();if(state==='fac')this.draw()};if(dis)x.disabled=true;p.appendChild(x);return x};
  const row=(l,r)=>{const d=el('div','row',null);d.innerHTML='<span>'+l+'</span>';if(typeof r==='string')d.innerHTML+='<b>'+r+'</b>';else if(r)r(d);return d};
  for(const[k,n]of[['over','🏴 Factions'],['rel','🕸 Relations'],['miss','📜 Jobs'],['ev','📰 Events']])btn((this.tab===k||k==='over'&&this.tab==='det'?'● ':'')+n,()=>this.go(k),T);
  if(!Fac.on){el('p',null,'Factions are not active yet.');return}
  const S=Fac.S,ids=FD.map(f=>f.id).filter(id=>Fac.F[id]);
  const bar=r=>'<span class="fbar"><i style="left:'+((r+100)/2)+'%;background:'+(r>=20?'#4caf6a':r<=-20?'#d6402f':'#c9a15a')+'"></i></span>';
  const lvC=l=>['#d6402f','#e0803a','#9aa7b8','#7fd47f','#4cd6a0'][l];
  const sub=el('div',null,'<small>Cash $'+PD.money+' · Memberships: '+(Object.keys(S.mem).map(id=>FD.find(f=>f.id===id).sym+' '+Fac.rank(id)).join(' · ')||'none (you are independent)')+'</small>');
  if(this.tab==='over'){for(const id of ids){const f=Fac.F[id],d=f.d,r=Fac.rep(id),l=Fac.lv(r),mb=S.mem[id],nT=World.sites.filter((s,i)=>Fac.inf[i][id]).length;
    row('<span style="color:'+d.col+'">'+d.sym+'</span> <b style="color:'+d.col+'">'+d.n+'</b> <small>'+d.kind+' · '+nT+' areas'+(mb?' · <b style="color:#f4b942">'+d.ranks[mb.rank]+'</b>':'')+'</small>',x=>{x.insertAdjacentHTML('beforeend','<span>'+bar(r)+' <b style="color:'+lvC(l)+'">'+FLV[l]+' ('+(r>0?'+':'')+Math.round(r)+')</b>'+'</span>');btn('Details',()=>this.go('det',id),x)})}
   el('small',null,'Tip: reputation is separate for every faction. Helping one can anger its rivals. Talk to a faction leader at their HQ for jobs and membership.')}
  else if(this.tab==='det'){const id=this.sel,f=Fac.F[id];if(!f){this.go('over');return}const d=f.d,r=Fac.rep(id),l=Fac.lv(r),mb=S.mem[id];
   btn('◀ All factions',()=>this.go('over'),R);
   el('h3',null,'<span style="color:'+d.col+'">'+d.sym+' '+d.n+'</span> <small>'+d.kind+'</small>');
   row('Your reputation','<span style="color:'+lvC(l)+'">'+FLV[l]+' ('+(r>0?'+':'')+Math.round(r)+')</span> '+bar(r));
   row('Membership',mb?d.ranks[mb.rank]+' <small>('+mb.pts+' pts · $'+d.pay[mb.rank]+'/day)</small>':(Fac.canJoin(id)||'You can ask to join at their HQ'));
   el('p',null,d.bk);row('Leader',f.ld.name);row('Goal','<small>'+d.goal+'</small>');row('Activities','<small>'+d.act+'</small>');
   row('Headquarters',bName(f.hq)+' <small>in '+World.sites[f.home].n+'</small>',null);const rw=row('',x=>btn(Fac.wp&&Fac.wp[0]===f.hq.dx?'Clear HQ waypoint':'Mark HQ on the map',()=>{Fac.wp=Fac.wp&&Fac.wp[0]===f.hq.dx?null:[f.hq.dx,f.hq.dy]},x));
   const ter=World.sites.map((s,i)=>[i,Fac.inf[i][id]]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]);
   row('Territory','<small>'+ter.slice(0,6).map(x=>World.sites[x[0]].n+' '+Math.round(x[1])+'%'+(Fac.dom(x[0])&&Fac.dom(x[0]).id!==id?'*':'')).join(', ')+(ter.length>6?' +'+(ter.length-6)+' more':'')+'</small>');
   row('Members / businesses / treasury',f.mem.length+' / '+f.biz.length+' / $'+f.cash+' <small>('+(f.dn>=0?'+':'')+f.dn+'/day)</small>');
   const perk=l>=3?'Discounts at their shops'+(l===4?', allies offer favours':''):l<=0?'Their shops refuse to serve you':l<=1?'Their shops charge extra':'';if(perk)row('Effects',perk);
   el('h3',null,'Relationships');for(const o of ids)if(o!==id){const v=Fac.rel(id,o);row(FD.find(x=>x.id===o).sym+' '+FD.find(x=>x.id===o).n,'<span style="color:'+(v>=15?'#7fd47f':v<=-15?'#e0803a':'#9aa7b8')+'">'+Fac.relLabel(v)+' ('+v+')</span>')}
   const mem=S.log.filter(x=>x.f===id).slice(0,5);if(mem.length){el('h3',null,'They remember');mem.forEach(x=>row('<small>Day '+(x.d+1)+': '+x.t+'</small>',x.v?'<span style="color:'+(x.v>0?'#7fd47f':'#e0803a')+'">'+(x.v>0?'+':'')+Math.round(x.v)+'</span>':''))}
   el('h3',null,'Jobs from them');const A=FM.avail(id),Lk=FM.locked(id);A.forEach(m=>row('<b>'+m.t+'</b> <small>$'+FM.rwd(m)+' · +'+m.rep+' rep'+(m.ev?' · limited time':'')+'</small>','available'));Lk.forEach(x=>row('<small>'+x[0].t+'</small>','<small>🔒 '+x[1]+'</small>'));
   S.act.filter(m=>m.f===id).forEach(m=>row('<b>'+m.def.t+'</b> <small>in progress</small>',x=>btn('Abandon',()=>FM.abandon(m),x)))}
  else if(this.tab==='rel'){el('small',null,'Allies share good news, rivals take opposite sides. Your actions ripple through these relationships.');
   const tb=el('table','ftab',null);let h='<tr><td></td>'+ids.map(i=>'<th style="color:'+FD.find(f=>f.id===i).col+'">'+FD.find(f=>f.id===i).sym+'</th>').join('')+'</tr>';
   for(const a of ids){h+='<tr><th style="color:'+FD.find(f=>f.id===a).col+'">'+FD.find(f=>f.id===a).sym+'</th>';for(const b of ids){if(a===b){h+='<td class="fs">·</td>';continue}const v=Fac.rel(a,b);h+='<td style="background:'+(v>=40?'#1f6a3a':v>=15?'#2a4a30':v<=-40?'#7a2a22':v<=-15?'#5a3a22':'#2a3340')+'" title="'+FD.find(x=>x.id===a).n+' / '+FD.find(x=>x.id===b).n+': '+Fac.relLabel(v)+'">'+v+'</td>'}h+='</tr>'}tb.innerHTML=h;
   el('small',null,'Green = allies · brown/red = rivals · grey = neutral. Click a faction in the Factions tab for details.');
   for(const a of ids)for(const b of ids)if(a<b){const v=Fac.rel(a,b);if(Math.abs(v)>=40)row(FD.find(x=>x.id===a).sym+' '+FD.find(x=>x.id===a).n+' – '+FD.find(x=>x.id===b).sym+' '+FD.find(x=>x.id===b).n,'<span style="color:'+(v>0?'#7fd47f':'#e0803a')+'">'+Fac.relLabel(v)+'</span>')}}
  else if(this.tab==='miss'){el('h3',null,'In progress ('+S.act.length+'/3)');if(!S.act.length)el('small',null,'None. Visit a faction HQ and talk to the leader for work (G > Factions shows where).');
   S.act.forEach(m=>{const g=m.legs[m.i];row('<b>'+FH.sym(m.f)+' '+m.def.t+'</b><br><small>'+(m.i+1)+'/'+m.legs.length+': '+(g?g.l:'')+(m.hint?' ['+m.hint+']':'')+(m.exp>=Ev.day?' · expires day '+(m.exp+1):'')+'</small>',x=>btn('Abandon',()=>FM.abandon(m),x))});
   el('h3',null,'Available now');let n=0;for(const id of ids){for(const m of FM.avail(id)){n++;row(FD.find(f=>f.id===id).sym+' <b>'+m.t+'</b><br><small>$'+FM.rwd(m)+' · +'+m.rep+' rep · ask '+Fac.F[id].ld.name+(m.ev?' · limited time':'')+'</small>',x=>btn('Where?',()=>{Fac.wp=[Fac.F[id].hq.dx,Fac.F[id].hq.dy];toast('Waypoint set to '+Fac.F[id].d.n+' HQ')},x))}}if(!n)el('small',null,'Nothing unlocked. Build reputation with a faction to unlock more jobs.');
   el('h3',null,'Completed: '+Object.values(S.done).reduce((a,b)=>a+b,0))}
  else if(this.tab==='ev'){el('h3',null,'Opportunities (from events)');const of=S.offers.filter(o=>o.exp>=Ev.day);if(!of.length)el('small',null,'None right now.');of.forEach(o=>row(FH.sym(o.f)+' <b>'+o.t+'</b><br><small>'+o.d+'</small>','<small>until day '+(o.exp+1)+'</small>'));
   el('h3',null,'Recent faction events and memory');if(!S.log.length)el('small',null,'Nothing has happened yet.');S.log.slice(0,18).forEach(x=>row('<small>Day '+(x.d+1)+' · '+FH.sym(x.f)+' '+x.t+'</small>',x.v?'<span style="color:'+(x.v>0?'#7fd47f':'#e0803a')+'">'+(x.v>0?'+':'')+Math.round(x.v)+'</span>':''))}
 }};
