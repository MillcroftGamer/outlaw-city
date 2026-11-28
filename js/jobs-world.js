'use strict';
/* ===== JOB WORLD HOOKS: interaction, drawing and placement for job boards, ATMs and task objects ===== */
{INTER.add('jboard');INTER.add('atm');HB.jboard=[12,4];HB.atm=[8,4];
 const mkr=(g,x,y,t)=>{const b=Math.sin(t*5+x)*2;g.fillStyle='#000';g.beginPath();g.moveTo(x-4,y+b);g.lineTo(x+4,y+b);g.lineTo(x,y+6+b);g.fill();g.fillStyle='#ffd23f';g.beginPath();g.moveTo(x-3,y+1+b);g.lineTo(x+3,y+1+b);g.lineTo(x,y+5+b);g.fill()};
 const jt=o=>({n:o.name||'Task',a:[o.E&&E_(o.El||'Use',o.E),o.R&&R_(o.Rl||'Use',o.R)].filter(Boolean)});
 AC.jt=jt;IA.jt=jt;
 AC.atm=o=>({n:'ATM',a:[E_('Use ATM',()=>Eco.ui.open('bank'))]});
 AC.jboard=o=>({n:'Job Board',a:[E_('Read job ads',()=>{if(!o.ads){const L=World.blds.filter(b=>b.jobs&&b.jobs.length&&b.dx!=null&&!b.ab).sort((a,c)=>Math.hypot(a.dx-o.x,a.dy-o.y)-Math.hypot(c.dx-o.x,c.dy-o.y)).slice(0,12),a=[];
    for(const b of L){const id=b.jobs[NPC.rn()*b.jobs.length|0];if(!a.some(q=>q.id===id)&&a.length<4)a.push({id,b})}o.ads=a}
   panel('Job Board','📋 Local job ads. Pick one to read the details and apply right here (a waypoint is set to the workplace).',[...o.ads.map(q=>[JB[q.id].ic+' '+JB[q.id].n+' – '+bName(q.b)+' ('+Jobs.wage(q.id)+')',()=>{Jobs.wp=q.b;toast('Waypoint set: '+bName(q.b));return Jobs.ivNode(q.b,q.id)}]),['Open Jobs menu',()=>{Dlg.close(true);Eco.ui.open('jobs');return 0}],['Close',()=>null]])}),R_('Jobs menu',()=>Eco.ui.open('jobs'))]});
 IA.mgmt=o=>({n:o.name,a:[E_('Manage business',()=>Eco.ui.open('biz',Int.b)),R_('Collect till',()=>Biz.collect(Int.b,Int.b.till))]});
 IO.mgmt=(g,o,t)=>{const x=o.x|0,y=o.y|0;Q(g,'rgba(0,0,0,.22)',x+1,y+o.h-1,o.w,3);Q(g,'#6a4426',x,y,o.w,o.h);Q(g,'#9a6a3a',x,y,o.w,o.h-3);Q(g,'#222',x+4,y+2,9,6);Q(g,'#6fe08a',x+5,y+3,7,4);Q(g,'#fff',x+17,y+4,6,4)};
 /* outdoor task objects */
 DR.jboard=(g,o,t)=>{const x=Math.round(o.x),y=Math.round(o.y);Q(g,'#4a3018',x-6,y-12,2,12);Q(g,'#4a3018',x+4,y-12,2,12);Q(g,'#c9a15a',x-8,y-18,16,10);Q(g,'#fff',x-6,y-16,5,4);Q(g,'#ffd23f',x+1,y-16,5,3);Q(g,'#fff',x-6,y-11,12,1)};
 DR.atm=(g,o,t)=>{const x=Math.round(o.x),y=Math.round(o.y);Q(g,'#2b3a4a',x-5,y-14,10,14);Q(g,'#6fe08a',x-3,y-12,6,4);Q(g,'#aab',x-3,y-6,6,2);Q(g,'#111',x-3,y-3,6,1)};
 DR.jt=(g,o,t)=>{const x=Math.round(o.x),y=Math.round(o.y),s=o.sub;g.fillStyle='rgba(0,0,0,.25)';g.fillRect(x-6,y-1,12,2);
  if(s==='pax'||s==='tres'){Q(g,s==='pax'?'#3a6ec0':'#333',x-3,y-9,6,7);Q(g,'#e0b48a',x-2,y-13,4,4);Q(g,'#222',x-3,y-2,2,2);Q(g,'#222',x+1,y-2,2,2)}
  else if(s==='env'){Q(g,'#fff',x-4,y-6,8,6);Q(g,'#c33',x-4,y-6,8,1)}
  else if(s==='bricks'){Q(g,'#b5502e',x-7,y-8,14,8);Q(g,'#d27a52',x-7,y-4,14,1)}
  else if(s==='mixer'){Q(g,'#8892a0',x-6,y-12,12,10);Q(g,'#555',x-6,y-3,12,2);Q(g,'#e8a020',x-2,y-14,4,3)}
  else if(s==='wall'){Q(g,'#6a4426',x-14,y-14,28,2);Q(g,'#6a4426',x-14,y-14,2,14);Q(g,'#6a4426',x+12,y-14,2,14);Q(g,'#b5502e',x-12,y-6,24,6)}
  else if(s==='site'){Q(g,'#e8a020',x-5,y-9,10,9);Q(g,'#222',x-5,y-6,10,2);Q(g,'#fff',x-1,y-12,2,3)}
  else if(s==='brokencar'){Q(g,'#7a7f88',x-11,y-9,22,9);Q(g,'#9ad',x-6,y-13,12,5);Q(g,'#222',x-9,y-1,4,2);Q(g,'#222',x+5,y-1,4,2);Q(g,'rgba(220,220,220,.6)',x-2+Math.sin(t*4)*2,y-18-((t*10)%6),5,4)}
  else if(s==='cp'){Q(g,'#ccc',x-1,y-14,2,14);Q(g,'#2a8a40',x+1,y-14,7,4)}
  else if(s==='plot'){const rp=o.name==='Ripe Crop';Q(g,'#5a3d22',x-8,y-6,16,6);Q(g,rp?'#e8c020':'#3d7a2a',x-6,y-9,3,4);Q(g,rp?'#e8c020':'#3d7a2a',x,y-9,3,4);Q(g,rp?'#e8c020':'#3d7a2a',x+5,y-9,3,4)}
  else{Q(g,'#a8763a',x-6,y-9,12,9);Q(g,'#d8b070',x-6,y-9,12,2);Q(g,'#6a4a22',x-1,y-9,2,9)}
  if(o.mark)mkr(g,x,y-24,t)};
 IO.jt=(g,o,t)=>{const x=o.x|0,y=o.y|0,w=o.w,h=o.h,s=o.sub;
  if(s==='cust'){Q(g,'#c85a8a',x+3,y+4,8,8);Q(g,'#e0b48a',x+4,y,6,5)}
  else if(s==='box'||s==='crate'){Q(g,'#a8763a',x,y,w,h);Q(g,'#d8b070',x,y,w,2);Q(g,'#6a4a22',x+w/2-1,y,2,h)}
  else if(s==='spill'){Q(g,'rgba(80,140,220,.7)',x+1,y+3,w-2,h-5);Q(g,'rgba(160,200,255,.7)',x+3,y+4,4,2)}
  else if(s==='litter'){Q(g,'#bbb',x+1,y+3,4,3);Q(g,'#d9c27a',x+6,y+6,5,3);Q(g,'#8a8',x+9,y+2,3,3)}
  else if(s==='chute'){Q(g,'#333',x,y,w,h);Q(g,'#111',x+2,y+2,w-4,4)}
  else if(s==='mstation'){Q(g,'#2a8a40',x,y,w,h);Q(g,'#9f9',x+2,y+2,w-4,3)}
  else if(s==='ticket'){Q(g,'#fff',x,y,w,h);Q(g,'#c33',x,y,w,2)}
  else if(s==='cook'){Q(g,'rgba(255,200,60,.35)',x,y,w,h)}
  else Q(g,'rgba(255,210,63,.22)',x,y,w,h);
  if(o.mark)mkr(g,x+w/2,y-8,t)};
 Jobs.workNode=(b,d,back)=>{const L=(b.jobs||[]).filter(id=>id!=='owner');if(!L.length)return N('"Sorry, no openings right now."',back);return N('"We are hiring! Which role interests you?"',...L.map(id=>[JB[id].ic+' '+JB[id].n+' ('+Jobs.wage(id)+')',()=>{Jobs._em=d?{name:d.name,pers:d.pers}:null;return Jobs.ivNode(b,id)}]),back)};
 Jobs.atms=function(){const put=(x,y)=>{if(Disc.free(x,y,14,12))World.addProp('atm',x,y,0)};
  for(const b of World.blds)if(b.biz==='bank'&&!b.ab){put((b.x+b.dc+2)*TS+8,(b.y+b.h+1)*TS+14)||put((b.x+b.dc-2)*TS+8,(b.y+b.h+1)*TS+14)}
  Disc.scatter((t,x,y)=>(t===T.WALK||t===T.CONC)&&[0,1,4].includes(Disc.reg(x,y)),14,(x,y)=>World.addProp('atm',x,y,0),18)}}
