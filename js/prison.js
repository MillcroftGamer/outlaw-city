'use strict';
/* ===== POLICE STATIONS, COURTHOUSES AND THE PRISON: real buildings (existing interior system), prison life, routines, release ===== */
const ROLEST={officer:{sc:'#26407a',pc:'#1a2540',hat:'#1b2b55'},booking:{sc:'#26407a',pc:'#1a2540',hat:'#1b2b55'},detective:{sc:'#6a5a4a',pc:'#2a2a33'},clerk:{sc:'#8a6aa0',pc:'#2b2b3a'},judge:{sc:'#15151a',pc:'#15151a'},prosecutor:{sc:'#3a4a6a',pc:'#2a2a33'},lawyer:{sc:'#2b2b3a',pc:'#2b2b3a'},guard:{sc:'#5a5f68',pc:'#333a45',hat:'#3a3f48'},inmate:{sc:'#e07a20',pc:'#d86a10'},cook:{sc:'#f2f2f2',pc:'#555',hat:'#f2f2f2'}};
const LSZ={police:[18,13],court:[20,14],prison:[24,16],pwork:[20,14]},LFL={police:'tile',court:'wood',prison:'conc',pwork:'conc'};
function person(g,o){const x=Math.round(o.x+6),y=Math.round(o.y+14);Q(g,'rgba(0,0,0,.3)',x-5,y-2,10,3);Q(g,o.pc,x-3,y-6,3,6);Q(g,o.pc,x+1,y-6,3,6);Q(g,o.sc,x-4,y-13,8,8);if(o.role==='lawyer')Q(g,'#fff',x-1,y-13,2,5);if(o.role==='judge'){Q(g,'#e8e4dc',x-1,y-13,2,4)}
 Q(g,o.sk,x-3,y-19,6,6);Q(g,o.hc,x-3,y-19,6,2);if(o.hat)Q(g,o.hat,x-4,y-20,8,2)}
Object.assign(IO,{
 ppl:(g,o)=>person(g,o),
 pdesk:(g,o)=>{BX(g,o,'#7a8aa0','#4a5668');Q(g,'#cfd6e0',o.x+2,o.y+1,o.w-4,2);Q(g,'#2a2a2a',o.x+o.w-18,o.y-2,10,4)},
 bkdesk:(g,o)=>{BX(g,o,'#8a7a5a','#5a4a30');Q(g,'#222',o.x+o.w-14,o.y-2,10,4)},
 sdoor:(g,o)=>{if(!o.open){BX(g,o,'#555a60','#33363a');Q(g,'#c93',o.x+o.w/2-3,o.y+1,6,2)}},
 bars:(g,o)=>{for(let x=o.x;x<o.x+o.w;x+=4)Q(g,'#8a9098',x,o.y-12,2,o.h+12);Q(g,'#5a6068',o.x,o.y-12,o.w,2);Q(g,'#5a6068',o.x,o.y+o.h-2,o.w,2)},
 cbar:(g,o)=>{if(o.open){Q(g,'#8a9098',o.x,o.y-12,2,o.h+12);Q(g,'#8a9098',o.x+o.w-2,o.y-12,2,o.h+12);Q(g,'#5a6068',o.x,o.y-12,o.w,2);return}IO.bars(g,o)},
 cbed:(g,o)=>{BX(g,o,'#9a9a98','#6a6a68');Q(g,'#5a6a8a',o.x,o.y+10,o.w,o.h-13);Q(g,'#ddd',o.x+2,o.y+2,o.w-4,6)},
 pgate:(g,o)=>{if(!o.open)IO.bars(g,o)},
 bench:(g,o)=>{BX(g,o,'#5a3a22','#3a2414');Q(g,'#c9a050',o.x+o.w/2-8,o.y+3,16,3)},
 dais:(g,o)=>{Q(g,'#6a4a30',o.x,o.y,o.w,o.h);Q(g,'rgba(255,255,255,.08)',o.x,o.y,o.w,2)},
 ptable:(g,o)=>{BX(g,o,'#8a6a42','#5a4128');Q(g,'#e8e4dc',o.x+6,o.y+2,10,5);Q(g,'#d84a4a',o.x+o.w-14,o.y+3,6,4)},
 dtable:(g,o)=>{BX(g,o,'#8a6a42','#5a4128');Q(g,'#e8e4dc',o.x+6,o.y+2,10,5);Q(g,'#4a8ad8',o.x+o.w-14,o.y+3,6,4)},
 wstand:(g,o)=>{BX(g,o,'#7a5a3a','#4a3018');Q(g,'#c9a050',o.x,o.y,o.w,2)},
 tray:(g,o)=>{BX(g,o,'#9aa0a8','#6a7078');for(let i=0;i<o.w-10;i+=14)Q(g,'#ddd',o.x+4+i,o.y+2,10,4)},
 prep:(g,o)=>{BX(g,o,'#b0b6bc','#7a8088');Q(g,'#888',o.x+3,o.y+3,o.w-6,5);Q(g,'#fff',o.x+5,o.y+4,4,2)},
 weights:(g,o)=>{BX(g,o,'#444','#222');Q(g,'#999',o.x+2,o.y-4,o.w-4,3);Q(g,'#222',o.x,o.y-6,3,7);Q(g,'#222',o.x+o.w-3,o.y-6,3,7)},
 pshop:(g,o)=>{BX(g,o,'#7a8a5a','#4a5a30');for(let i=0;i<o.w-8;i+=8)Q(g,GC[(i/8|0)%7],o.x+4+i,o.y-4,5,5)},
 pfence:(g,o)=>{for(let x=o.x;x<o.x+o.w;x+=5)Q(g,'#8a9098',x,o.y-8,1,o.h+8);Q(g,'#6a7078',o.x,o.y-8,o.w,1);Q(g,'#6a7078',o.x,o.y-3,o.w,1)},
 mop:(g,o)=>{if(!Prison.mopped[Ev.day+':'+o.x+':'+o.y])Q(g,'rgba(60,120,200,.45)',o.x,o.y+2,o.w,o.h-2);Q(g,'#a07a48',o.x+o.w-2,o.y-6,1,8)},
 evbox:(g,o)=>{BX(g,o,'#a88a5a','#6a5230');Q(g,'#fff',o.x+3,o.y+3,o.w-6,4);Q(g,o.done?'#555':'#c33',o.x+o.w-6,o.y+2,3,2)},
 yardf:(g,o)=>{for(let i=0;i<o.w;i+=12)for(let j=0;j<o.h;j+=12)Q(g,((i+j)/12|0)&1?'#7c9856':'#657f43',o.x+i,o.y+j,Math.min(12,o.w-i),Math.min(12,o.h-j))},
 ctable:(g,o)=>{BX(g,o,'#b8bcc2','#7a7e84')}});
IO.cdesk=IO.prdesk=IO.pdesk;
/* ---------- layouts ---------- */
function room(wall,x,y,w,h,side,pos,dw){const T=4;if(side==='t'){wall(x,y,pos,T);wall(x+pos+dw,y,w-pos-dw,T)}else wall(x,y,w,T);
 if(side==='b'){wall(x,y+h-T,pos,T);wall(x+pos+dw,y+h-T,w-pos-dw,T)}else wall(x,y+h-T,w,T);
 if(side==='l'){wall(x,y,T,pos);wall(x,y+pos+dw,T,h-pos-dw)}else wall(x,y,T,h);
 if(side==='r'){wall(x+w-T,y,T,pos);wall(x+w-T,y+pos+dw,T,h-pos-dw)}else wall(x+w-T,y,T,h)}
const LAY={
 police(L){const{P,wall,W,H,b}=L;let n=0;const pp=(role,x,y,idx)=>L.pp(role,x,y,idx);
  wall(8,108,128,4);wall(152,108,128,4);P('sdoor',136,106,16,6,{});
  wall(52,36,4,66);wall(100,36,4,66);P('bars',8,96,44,4,{});P('bars',56,96,44,4,{});P('cbed',14,40,16,26,{});P('cbed',62,40,16,26,{});
  wall(108,36,4,66);wall(172,36,4,66);wall(108,100,20,4);wall(152,100,20,4);P('evbox',116,40,16,14,{});P('evbox',138,40,16,14,{});P('evbox',152,40,16,14,{});P('shelf',116,58,50,12,{});
  P('desk',184,46,28,12,{pc:1});P('desk',232,46,28,12,{pc:1});P('chair',194,60,8,8);P('chair',242,60,8,8);P('cab',262,36,14,20);pp('detective',210,76);P('plant',184,86,8,14);
  room(wall,216,116,64,40,'l',12,16);room(wall,216,160,64,38,'l',10,16);P('table',236,130,24,12,{intv:1});P('chair',230,142,8,8);P('chair',254,142,8,8);P('table',236,172,24,12,{intv:1});
  P('pdesk',80,148,128,10,{});pp('officer',136,132);P('bkdesk',14,150,44,10,{});pp('booking',26,136);
  for(let i=0;i<4;i++)P('chair',20+i*14,H-30,8,8);for(let i=0;i<3;i++)P('chair',170+i*14,H-30,8,8);P('plant',W-30,H-34,8,14);P('lamp',64,H-34,6,12)},
 court(L){const{P,wall,W,H}=L,pp=(r,x,y,i)=>L.pp(r,x,y,i);
  wall(8,170,122,4);wall(190,170,122,4);wall(8,116,128,4);wall(184,116,128,4);
  P('dais',112,34,96,26,{ns:1});P('bench',128,42,64,14,{});pp('judge',154,26);P('ptable',48,84,64,12,{});pp('prosecutor',74,68);P('dtable',208,84,64,12,{});P('wstand',270,48,28,18,{});P('pew',270,100,40,8);
  for(const y of[126,142]){P('pew',24,y,96,8);P('pew',200,y,96,8)}P('plant',12,36,8,14);P('plant',W-22,36,8,14);
  P('cdesk',104,190,112,10,{});pp('clerk',154,176);for(let i=0;i<4;i++)P('chair',16+i*14,196,8,8);for(let i=0;i<4;i++)pp('lawyer',214+i*20,178,i);P('plant',W-30,H-34,8,14)},
 prison(L){const{P,wall,W,H}=L,pp=(r,x,y,i)=>L.pp(r,x,y,i);
  wall(8,176,160,4);wall(216,176,160,4);const g=P('pgate',168,174,48,6,{open:true});g.gate=1;
  for(let i=0;i<4;i++){const cx=8+i*42;P('cbar',cx,90,38,5,{cell:i,open:true});P('pbed',cx+4,38,16,28,{cell:i});if(i<3)wall(cx+40,36,4,56)}wall(176,36,4,60);
  P('tray',200,60,100,10,{});P('prep',208,38,28,14,{});P('prep',244,38,28,14,{});pp('cook',290,36);
  [[200,84],[240,84],[280,84],[320,84],[200,100],[250,100]].forEach(t=>P('ctable',t[0],t[1],24,10,{}));
  P('yardf',8,112,162,56,{ns:1});P('weights',24,130,28,12,{});P('weights',64,130,28,12,{});P('pfence',8,164,162,6,{});P('pew',110,128,40,8);
  P('tv',330,120,16,12,{on:1});P('pshop',296,150,64,10,{});pp('guard',320,138,'shop');[[200,132],[240,132]].forEach(t=>P('ctable',t[0],t[1],24,10,{}));P('mop',196,158,10,8,{ns:1});P('mop',262,160,10,8,{ns:1});P('mop',140,100,10,8,{ns:1});P('mop',340,100,10,8,{ns:1});[[230,112],[300,116],[60,102],[160,104]].forEach(m=>P('mop',m[0],m[1],10,8,{ns:1}));P('phoop',150,114,12,16,{});P('pshelf',214,164,40,10,{});
  P('prdesk',140,206,104,10,{});pp('guard',186,192,'rec');for(let i=0;i<4;i++)P('chair',20+i*14,H-30,8,8);
  pp('guard',100,98,'hall');pp('guard',90,148,'yard');pp('guard',190,92,'cafe');
  for(let i=0;i<7;i++){const o=pp('inmate',0,0,i);o.spots={cell:[8+(i%4)*42+20,58+(i>3?8:0)],meal:[204+i*22,92+(i%2)*6],work:[20+i*20,140+(i%2)*10],yard:[20+i*20,140+(i%2)*10],common:[200+i*22,142],lock:[8+(i%4)*42+20,58+(i>3?8:0)]};o.x=o.spots.cell[0];o.y=o.spots.cell[1]}},
 pwork(L){const{P,wall,W,H}=L,pp=(r,x,y,i)=>L.pp(r,x,y,i);
  wall(126,36,3,100);wall(206,36,3,100);
  P('wst',20,44,26,14,{t:'cart'});P('wst',60,40,24,18,{t:'washer'});P('wst',94,40,24,18,{t:'washer'});P('wst',40,100,52,12,{t:'ftable'});
  P('wst',140,44,22,14,{t:'crate'});P('wst',172,40,26,20,{t:'press'});P('wst',150,100,40,12,{t:'pallet'});
  P('wst',222,38,24,20,{t:'fridge'});P('wst',262,38,30,18,{t:'stove'});P('wst',232,100,56,12,{t:'ptable2'});
  pp('guard',156,170,'over');pp('inmate',100,76,1);pp('inmate',176,76,2);pp('inmate',270,80,3);P('plant',W-30,H-34,8,14)}};
function mkPerson(P,b,role,x,y,idx){const n=(Mkp.n=(Mkp.n||0)+1),h=k=>hash(b.x,b.y,500+n*7+k),st=ROLEST[role],nm=role==='lawyer'?LAWYERS[idx].n:FN[h(1)*FN.length|0]+' '+LNM[h(2)*LNM.length|0];
 return P('ppl',x,y,12,14,{ns:1,role,idx,name:nm,sk:SKN[h(3)*SKN.length|0],hc:HCL[h(4)*HCL.length|0],sc:st.sc,pc:st.pc,hat:st.hat})}
const Mkp={n:0};
(function(){const og=Int.gen;Int.gen=function(b){Mkp.n=0;og.call(this,b);if(b.leg==='prison')Prison.sync()}})();
Object.assign(IO,{
 wst:(g,o)=>{const t=o.t,c={cart:['#6a7a8a','#3a4552'],washer:['#c8ced6','#8a929c'],ftable:['#b79a6a','#7a6240'],crate:['#8a6a3a','#5a4220'],press:['#5a6068','#30343a'],pallet:['#a08050','#6a5230'],fridge:['#dfe6ee','#9aa4b0'],stove:['#4a4e54','#222'],ptable2:['#b8bcc2','#7a7e84']}[t]||['#888','#444'];BX(g,o,c[0],c[1]);
  if(t==='washer')Q(g,'#4a90d9',o.x+o.w/2-5,o.y+4,10,8);else if(t==='cart'){Q(g,'#c9d3dd',o.x+3,o.y+2,o.w-6,4);Q(g,'#e8e0d0',o.x+5,o.y-3,o.w-10,4)}else if(t==='stove'){Q(g,'#e0602a',o.x+5,o.y+3,5,3);Q(g,'#e0602a',o.x+o.w-10,o.y+3,5,3)}else if(t==='press')Q(g,'#e8c14a',o.x+o.w/2-3,o.y-4,6,5);else if(t==='crate')Q(g,'#b8c0c8',o.x+3,o.y+2,o.w-6,3);else if(t==='pallet'){Q(g,'#c8d0d8',o.x+4,o.y-3,o.w-8,3);Q(g,'#c8d0d8',o.x+6,o.y-6,o.w-12,3)}else if(t==='fridge')Q(g,'#6a7a88',o.x+o.w-5,o.y+4,2,8);else if(t==='ftable')Q(g,'#e8e8f0',o.x+6,o.y+1,o.w-12,3);else if(t==='ptable2'){Q(g,'#6fb04a',o.x+6,o.y+1,8,3);Q(g,'#d9534f',o.x+18,o.y+1,6,3)}},
 phoop:(g,o)=>{Q(g,'#555',o.x+4,o.y,2,o.h);Q(g,'#fff',o.x,o.y,10,6);Q(g,'#e8602a',o.x-3,o.y+6,6,1)},
 pshelf:(g,o)=>{BX(g,o,'#7a5a38','#4a3420');['#c44','#48c','#4a4','#cc4','#a5a','#4cc'].forEach((c,i)=>Q(g,c,o.x+3+i*6,o.y+1,4,o.h-3))}});
/* ---------- interactions inside these buildings ---------- */
Object.assign(IA,{
 ppl:o=>({n:o.name+' · '+ROLEN[o.role],a:[E_('Talk',()=>{if(['inmate','guard','cook'].includes(o.role))Prison.talk(o);else Legal.talk(o)})]}),
 pdesk:o=>Int.b.leg==='court'?{n:'Court Reception',a:[E_('Speak to the clerk',()=>Legal.talk({role:'clerk',name:'Court Clerk'}))]}:{n:'Reception Desk',a:[E_('Speak to the officer',()=>Legal.talk({role:'officer',name:'Desk Officer'}))]},
 cdesk:o=>({n:'Court Reception',a:[E_('Speak to the clerk',()=>Legal.talk({role:'clerk',name:'Court Clerk'}))]}),
 prdesk:o=>({n:'Prison Reception',a:[E_('Speak to the guard',()=>Prison.reception())]}),
 bkdesk:o=>({n:'Booking Desk',a:[E_('Booking',()=>Legal.talk({role:'booking',name:'Booking Officer'}))]}),
 sdoor:o=>o.open?null:{n:'Staff Only',a:[E_('Try the door',()=>toast('Police staff only.')),R_('Force it (Crowbar)',()=>{if(PD.eq.weapon!=='crowbar'&&heldId()!=='crowbar'){toast('Equip a Crowbar to force it.');return}o.open=true;toast('The door gives way!');Int.alarm(3)})]},
 evbox:o=>o.done?null:{n:'Evidence Box',a:[E_('Search',()=>{const c=Legal.S().cases.find(x=>x.status!=='closed');if(!c){toast('Nothing here that concerns you.');return}c.charges.forEach(x=>x.ev=[]);o.done=1;Jail.add('tamper');const r=Jail.R()[Jail.R().length-1];if(r)r.seen=true;PD.heat=Math.max(PD.heat,3);NPC.lastCrime=NPC.clock;toast('You destroy the evidence for '+c.id+'. Police will notice.')})]},
 table:(old=>o=>o.intv?{n:'Interview Room',a:[E_('Sit',()=>Int.sit(o)),R_('Speak to a detective',()=>Legal.talk({role:'detective',name:'Detective'}))]}:old(o))(IA.table),
 dtable:o=>({n:'Defence Table',a:[E_('Take your seat',()=>{const c=Legal.S().cases.find(x=>x.status==='bail'&&!x.att);if(!c){toast('You have no hearing to attend.');return}const d=Legal.attend(c);if(d)Dlg.go?Legal.dlg(d,c):0})]}),
 bench:o=>({n:"Judge's Bench",a:[E_('Address the court',()=>Legal.talk({role:'judge',name:'Judge'}))]}),
 pbed:o=>({n:o.cell===Prison.cell?'Your Bunk':'Bunk',a:[E_(o.cell===Prison.cell?'Rest / sleep':'Not your bunk',()=>Prison.bed(o))]}),
 tray:o=>({n:'Serving Counter',a:[E_('Collect a meal',()=>Prison.meal())]}),
 prep:o=>({n:'Kitchen Station',a:[E_('Look',()=>toast('Kitchen staff only. Join the Kitchen prep detail at 08:00.'))]}),
 mop:o=>Prison.mopped[Ev.day+':'+o.x+':'+o.y]?null:{n:'Spill',a:[E_('Clean the spill',()=>Prison.spill(o))]},
 wst:o=>({n:WSN[o.t],a:[E_('Use the '+WSN[o.t].toLowerCase(),()=>Prison.task(o))]}),phoop:o=>({n:'Basketball Hoop',a:[E_('Shoot hoops',()=>Prison.work('hoop'))]}),pshelf:o=>({n:'Book Shelf',a:[E_('Read a book',()=>Prison.work('read'))]}),
 weights:o=>({n:'Weights',a:[E_('Exercise',()=>Prison.work('gym'))]}),
 pshop:o=>({n:'Commissary',a:[E_('Buy permitted items',()=>Prison.shop())]}),
 pfence:o=>({n:'Perimeter Fence',a:[E_('Look at the fence',()=>toast('A high fence topped with wire. The guards are watching.')),R_('Attempt escape',()=>Prison.escape())]}),
 ctable:o=>({n:'Table',a:[...(Prison.tray?[E_('Eat your meal',()=>Prison.eat())]:[]),E_('Sit',()=>Int.sit(o))]})});
/* ---------- finding the buildings ---------- */
const LB={gen(){const B=World.blds;B.forEach(b=>{delete b.leg});const offs=B.filter(b=>b.n==='Office'&&!b.ab&&!b.own&&!b.hq),sn=b=>World.sites[b.site]?World.sites[b.site].n:'Outlaw City';
  const bySite=new Map();for(const b of offs){const a=bySite.get(b.site)||[];a.push(b);bySite.set(b.site,a)}
  const mk=(b,leg,nm,sg)=>{b.leg=leg;b.hn=nm;b.s=1;b.sgn=sg;b.lock=0;b.hrs=leg==='court'?[8,18]:[0,24];b.closed=0};
  let np=0,nc=0;const order=[...bySite.keys()].sort((a,c)=>World.sites[a].t-World.sites[c].t||a-c);
  for(const s of order){const t=World.sites[s].t,L=bySite.get(s);if([0,1,5].includes(t)&&np<9){mk(L[0],'police',sn(L[0])+' Police Station','POLICE');np++;if(L.length>1&&t===0&&nc<4){mk(L[1],'court',sn(L[1])+' Courthouse','COURT');nc++}}}
  for(const s of order){if(nc>=2)break;const L=bySite.get(s).filter(b=>!b.leg);if(L.length&&nc<2){mk(L[0],'court',sn(L[0])+' Courthouse','COURT');nc++}}
  if(!np){const b=offs.find(x=>!x.leg);if(b){mk(b,'police',sn(b)+' Police Station','POLICE')}}
  if(!B.some(b=>b.leg==='court')){const b=offs.find(x=>!x.leg);if(b)mk(b,'court',sn(b)+' Courthouse','COURT')}
  const big=B.filter(b=>(b.n==='Factory'||b.n==='Warehouse')&&!b.ab&&!b.own&&!b.hq).sort((a,c)=>(World.sites[c.site].t===4)-(World.sites[a.site].t===4)||(c.w*c.h)-(a.w*a.h))[0];
  if(big){big.leg='prison';big.hn=sn(big)+' Prison';big.s=1;big.sgn='PRISON';big.lock=1;big.hrs=[0,0];big.ab=0;big.jobs=null}
  B.forEach(b=>{if(b.leg){b.sec=0;b.kp=null}})}};
/* ---------- the prison ---------- */
const SLOT={lock:['Lights out',0],wake:['Wake-up',0],breakfast:['Breakfast',0],work:['Work detail',1],lunch:['Lunch',0],free:['Yard time',1],dinner:['Dinner',0],rec:['Recreation',1]};
const ACT={gym:{n:'Exercise',h:1,st:12,pay:0},hoop:{n:'Basketball',h:.75,st:10,pay:0},read:{n:'Reading',h:.5,st:0,pay:0}};
const JOBS={laundry:{n:'Laundry',i:'🧺',pay:4,site:'work',steps:[['cart','Grab a dirty bundle from the laundry cart'],['washer','Load it into a washing machine'],['ftable','Fold the clean laundry at the folding table']]},
 kitchen:{n:'Kitchen prep',i:'🍳',pay:5,site:'work',steps:[['fridge','Take ingredients from the fridge'],['ptable2','Chop and prepare them at the prep table'],['stove','Cook the meal at the stove']]},
 shop:{n:'Workshop',i:'🔧',pay:4,site:'work',steps:[['crate','Take a blank plate from the parts crate'],['press','Stamp the plate in the press'],['pallet','Stack the plate on the pallet']]},
 clean:{n:'Cleaning crew',i:'🧹',pay:3,site:'hall'}};
const QUOTA=8,SPILLS=8,WSN={cart:'Laundry Cart',washer:'Washing Machine',ftable:'Folding Table',crate:'Parts Crate',press:'Stamping Press',pallet:'Pallet',fridge:'Fridge',stove:'Stove',ptable2:'Prep Table'};
const PSHOP=[['soda',3],['chips',3],['water',2],['coffee',3],['apple',2],['food',6]];
const INM=['"Keep your head down and the days go faster."','"I have done eleven months. It gets quieter after week one."','"The cook likes you if you show up on time."','"Do not mess with the yard fence. They are always watching."','"I was set up. Everybody here was set up."','"Good food here is a lie, but the coffee is real."'];
const Prison={on:false,srv:0,h:0,c:null,fit:0,rel:{},cell:0,ffd:0,ffDay:-1,s0:'',tray:null,job:null,mopped:{},pend:null,done:false,mealK:'',acts:0,tip:0,ui2:0,
 bld(){return World.blds.find(b=>b.leg==='prison')},
 inside(){return !!(Pl.in&&(Pl.in.leg==='prison'||Pl.in.leg==='pwork'))},
 slot(t){t=t==null?Env.t:t;return t<6||t>=21?'lock':t<7?'wake':t<8?'breakfast':t<12?'work':t<13?'lunch':t<17?'free':t<18?'dinner':'rec'},
 locked(){return this.slot()==='lock'},
 spotOf(s){return s==='lock'||s==='wake'?'cell':s==='breakfast'||s==='lunch'||s==='dinner'?'meal':s==='work'||s==='free'?'yard':'common'},
 rem(){return Math.max(0,this.h-this.srv)},
 admit(h,c){const S=Legal.S();h+=S.owed||0;S.owed=0;h=Math.max(.5,Math.round(h*10)/10);this.on=true;this.done=false;this.h=h;this.srv=0;this.c=c||null;this.cell=(c?c.id.charCodeAt(3)|0:0)%4;this.tip=0;this.ffd=0;this.ffDay=Ev.day;this.mealK='';this.acts=0;this.job=null;this.tray=null;this.pend=null;this.mopped={};Jail.on=true;Legal.cust='prison';
  NPC.confiscate();if(h>=7.2&&typeof Jobs!=='undefined'){if(Jobs.shift)Jobs.shift=null;if(Jobs.main||Jobs.side){Jobs.main=null;Jobs.side=null;toast('Your employer fired you for not showing up.')}}
  Legal.hide(false);state='play';show('play');const b=this.bld();
  if(!b){this.fallback();return}
  if(Pl.in){Pl.x=Pl.ox;Pl.y=Pl.oy;Pl.in=null}Pl.veh=null;Int.enter(b);const cx=8+this.cell*42+20;Pl.x=cx;Pl.y=78;Pl.face='d';Cam.snap=true;this.s0='';this.sync();
  toast('⛓ '+World.sites[b.site].n+' Prison. Sentence: '+Legal.fh(h)+'. Your weapons were confiscated.');setTimeout(()=>toast('Follow the routine. Work, eat, exercise. Report to reception when your time is up.'),2500)},
 fallback(){/* no prison building in this world: the time still passes in custody */Legal.skip(this.h,'⛓ PRISON',()=>{this.srv=this.h;this.release()})},
 /* the sentence clock: runs on the normal game clock */
 tick(dt){if(!this.on)return;this.srv+=dt*.05;if(Ev.day!==this.ffDay){this.ffDay=Ev.day;this.ffd=0}
  const s=this.slot();if(s!==this.s0){const first=this.s0==='';this.s0=s;this.sync();if(this.inside()&&(!first||!['lock','wake','breakfast'].includes(s)))this.pend=s}if(this.pend&&state==='play'&&this.inside()){const pd=this.pend;this.pend=null;this.onSlot(pd)}
  if(!this.done&&this.srv>=this.h){this.done=true;toast('✅ Your sentence is complete. Report to prison reception to be released.')}
  this.hud()},
 sync(){const s=this.slot(),sp=this.spotOf(s);if(!this.inside())return;for(const o of Int.o){if(o.k==='ppl'&&o.role==='inmate'&&o.spots){const p=o.spots[sp];o.x=p[0];o.y=p[1]}if(o.k==='cbar'){o.open=!(s==='lock')}if(o.k==='pgate')o.open=this.on}},
 hud(){let e=document.getElementById('sent');if(!this.on){if(e)e.style.display='none';return}
  if(!e){e=document.createElement('div');e.id='sent';e.style.cssText='position:fixed;left:50%;top:50px;transform:translateX(-50%);background:rgba(10,12,16,.82);color:#fff;font:bold 12px monospace;padding:6px 14px;border:2px solid #55657d;z-index:6;pointer-events:none;text-align:center;min-width:300px';document.body.appendChild(e)}
  const p=Math.min(100,Math.round(this.srv/this.h*100)),k=Legal.fh(this.srv)+'/'+Legal.fh(this.h)+'|'+this.slot()+'|'+p+'|'+(this.job?this.job.units:'');if(k===this._k)return;this._k=k;e.style.display=state==='play'||state==='dlg'?'block':'none';
  e.innerHTML='⛓ SENTENCE '+Legal.fh(this.srv)+' of '+Legal.fh(this.h)+' · '+Legal.fh(this.rem())+' left<div style="height:6px;background:#222;border:1px solid #555;margin:3px 0"><i style="display:block;height:100%;width:'+p+'%;background:'+(this.done?'#5c5':'#e8c14a')+'"></i></div><span style="opacity:.75;font-weight:normal">'+SLOT[this.slot()][0]+(this.job&&this.job.day===Ev.day?' · '+JOBS[this.job.k].n+' '+this.job.units+'/'+(this.job.k==='clean'?SPILLS:QUOTA):'')+(this.done?' · report to reception':'')+'</span>'},
 /* activities: optional, cost stamina, advance the clock gradually, and are capped per day so a sentence can never be skipped instantly */
 work(kind){if(!this.on)return;const a=ACT[kind],s=this.slot();if(!SLOT[s][1]){toast(s==='lock'?'Lights out. Everything is locked.':'Not available right now ('+SLOT[s][0]+').');return}
  if(PD.st<a.st){toast('You are too tired.');return}const cap=6-this.ffd;if(cap<.5){toast('The guards say: that is enough activity for today.');return}const h=Math.min(a.h,cap);PD.st-=a.st;
  Legal.skip(h,a.n,()=>{this.ffd+=h;this.acts++;Legal.hide();if(a.pay){Eco.q(a.pay,'Prison wage');}const mg=(kind==='gym'||kind==='hoop');if(mg&&(typeof Scene==='undefined'||Scene.ok())){this.fit=Math.min(10,this.fit+1);PD.hp=Math.min(PD.max,PD.hp+5)}if(!mg||typeof Scene==='undefined'||Scene.ok())toast(a.n+' done'+(a.pay?'. Earned $'+a.pay:(kind==='read'?'. A good chapter.':'. You feel stronger.')))})},
 /* ---- escorts and work detail: every routine block takes you somewhere and has real things to do ---- */
 cap(){return 6-this.ffd},
 addT(h){Legal.adv(h);this.ffd+=h},
 inWork(){return !!(Pl.in&&Pl.in.leg==='pwork')},
 spot(w){return{cell:[8+this.cell*42+20,78],cafe:[270,76],yard:[130,150],common:[270,150],hall:[130,104]}[w]},
 goto(w){if(!this.inside())return;const b=this.bld();
  if(w==='work'){const wb=Object.create(b);wb.leg='pwork';Int.gen(wb);Pl.in=wb;Pl.x=Int.W/2;Pl.y=Int.H-24;Pl.vx=Pl.vy=0;Pl.face='u';Pl.sit=null;Cam.snap=true;return}
  if(Pl.in.leg==='pwork'){Int.gen(b);Pl.in=b}
  const p=this.spot(w);Pl.x=p[0];Pl.y=p[1];Pl.vx=Pl.vy=0;Pl.face='d';Pl.sit=null;Cam.snap=true;this.sync()},
 onSlot(s){toast('🔔 '+SLOT[s][0]);
  if(this.job&&s!=='work')this.endShift();
  if(s==='lock'){this.tray=null;this.goto('cell');toast('Lights out. A guard escorts you to your cell.')}
  else if(s==='breakfast'||s==='lunch'||s==='dinner'){this.tray=null;this.goto('cafe');toast('A guard escorts you to the cafeteria. Collect a tray at the counter, then sit and eat.')}
  else if(s==='work')this.assign()
  else if(s==='free'){this.goto('yard');toast('Yard time. Weights, basketball, the commissary, or talk to the other inmates.')}
  else if(s==='rec'){this.goto('common');toast('Recreation. Watch TV, read, shop at the commissary or talk.')}},
 assign(){if(!this.on)return;Dlg.d=null;Dlg.title='Work Detail';
  const pick=k=>()=>{this.job={k,day:Ev.day,step:0,units:0,earn:0};const J=JOBS[k];if(J.site==='work'){this.goto('work');toast('A guard escorts you to the work area. Work until 12:00, or until you meet the quota of '+QUOTA+'.')}else{this.goto('hall');toast('Spills are marked around the prison. Clean as many as you can.')}return null};
  const ch=Object.keys(JOBS).map(k=>[JOBS[k].i+' '+JOBS[k].n+' - $'+JOBS[k].pay+' per task',pick(k)]);
  Dlg.go(N('GUARD: "Work detail. Pick your assignment. Shifts run until 12:00 and you are paid for every task you finish."',...ch,['Refuse to work',()=>{this.job=null;toast('The guard writes it down. No pay today.');return null}]));show('dlg')},
 task(o){if(!this.on)return;const j=this.job;if(!j||j.day!==Ev.day||j.k==='clean'){toast('You have no work here today.');return}
  const J=JOBS[j.k],need=J.steps[j.step];
  if(!J.steps.some(x=>x[0]===o.t)){toast('That is not part of your detail ('+J.n+').');return}
  if(o.t!==need[0]){toast('Next: '+need[1]+'.');return}
  if(this.cap()<.1){toast('The guards say: that is enough activity for today.');return}
  if(PD.st<2){toast('You are too tired. Rest for a bit.');return}
  PD.st-=2;this.addT(.12);j.step++;
  if(j.step>=J.steps.length){j.step=0;j.units++;j.earn+=J.pay;this.acts++;Eco.q(J.pay,'Prison wage');toast(J.n+': task '+j.units+' done · +$'+J.pay+(j.units===QUOTA?' · QUOTA MET (+$10, you may leave)':''));if(j.units===QUOTA){j.earn+=10;Eco.q(10,'Quota bonus')}}
  else toast(need[1]+' ✔ Next: '+J.steps[j.step][1]+'.')},
 spill(o){const j=this.job;if(!j||j.day!==Ev.day||j.k!=='clean'){toast('A spill. Only the cleaning crew handles these.');return}
  const k=Ev.day+':'+o.x+':'+o.y;if(this.mopped[k]){toast('Already cleaned.');return}
  if(this.cap()<.1){toast('The guards say: that is enough activity for today.');return}if(PD.st<2){toast('You are too tired. Rest for a bit.');return}
  PD.st-=2;this.mopped[k]=1;this.addT(.2);j.units++;j.earn+=3;this.acts++;Eco.q(3,'Prison wage');toast('Spill cleaned · +$3 ('+j.units+'/'+SPILLS+')'+(j.units>=SPILLS?' · all done':''))},
 leaveWork(){const j=this.job;if(!j||j.units>=QUOTA){this.endShift();return}toast('The guard blocks the door: "Shift runs until 12:00. Meet your quota ('+j.units+'/'+QUOTA+') or keep working."')},
 endShift(){const j=this.job;if(j&&j.day===Ev.day&&!j.sum){j.sum=1;toast('Shift over: '+j.units+' task'+(j.units===1?'':'s')+' completed, $'+j.earn+' earned.')}
  this.job=null;if(this.inWork()){this.goto('cafe');toast('A guard escorts you out of the work area.')}},
 bed(o){if(!this.on)return;if(o.cell!==this.cell){toast('That is not your bunk.');return}
  if(this.locked()){const to=6.0,hh=(to-Env.t+24)%24;Legal.skip(hh,'😴 Sleeping',()=>{PD.hp=PD.max;PD.st=PD.smax;Surv.rested(70);Legal.hide();toast('You wake at 06:00.')});return}
  const cap=6-this.ffd;if(cap<.5){toast('You cannot nap any more today.');return}if(PD.en>=85&&PD.st>=PD.smax*.9&&PD.hp>=PD.max*.9){toast('You are not tired.');return}
  /* the more worn out you are, the longer you rest (up to 4 hours, within the daily activity limit) */
  const hrs=Math.max(1,Math.min(cap,4,Math.ceil((90-PD.en)/12)));
  Legal.skip(hrs,'😴 Resting',()=>{this.ffd+=hrs;Surv.rested(12*hrs);PD.st=Math.min(PD.smax,PD.st+35*hrs);PD.hp=Math.min(PD.max,PD.hp+10*hrs);Legal.hide();toast('You rest for '+(hrs===1?'an hour':hrs+' hours')+'. Energy '+Math.round(PD.en)+'/100.')})},
 meal(){if(!this.on)return;const s=this.slot();if(!['breakfast','lunch','dinner'].includes(s)){toast('The kitchen is not serving right now.');return}const k=Ev.day+':'+s;if(this.mealK===k){toast(this.tray?'You already have a tray. Find a table and eat.':'You already ate.');return}
  this.mealK=k;this.tray=k;toast('You take a tray. Find a table and sit down to eat.')},
 eat(){if(!this.on||!this.tray){toast('You have no tray.');return}this.tray=null;Legal.skip(.5,'🍽 Meal',()=>{PD.hp=Math.min(PD.max,PD.hp+25);PD.st=Math.min(PD.smax,PD.st+30);Surv.feed(45,30);Legal.hide();toast('Prison food. +25 HP, +30 stamina, +45 hunger, +30 thirst.')})},

 shop(){if(!this.on){toast('Only inmates can use the commissary.');return}
  Dlg.d=null;Dlg.title='Commissary';const m=()=>N('Permitted items only. Cash: '+mny(PD.money),...PSHOP.map(([id,p])=>{const c=Math.max(1,Math.round(p*Eco.ci()*1.4));return[ITEMS[id].i+' '+ITEMS[id].n+' - '+mny(c),()=>{if(!Eco.spend(c,'Prison commissary'))return m();if(!addItem(id,1)){Eco.q(c,'Refund');toast('Inventory full')}return m()}]}).concat([['Leave',()=>null]]));Dlg.go(m());show('dlg')},
 talk(o){const name=o.name;Dlg.d=null;Dlg.title=name+' · '+ROLEN[o.role];const back=()=>this.talk(o);let n;
  if(o.role==='guard')n=N(o.idx==='rec'?'"State your business."':'"Stay in line, '+(PD.name||'inmate').split(' ')[0]+'."',['How much time do I have left?',()=>N(this.on?'"'+Legal.fh(this.rem())+' left of '+Legal.fh(this.h)+'. Routine today:\nLights out 21:00 · Wake 06:00 · Breakfast 07:00 · Yard 08:00-12:00 · Lunch 12:00 · Free time 13:00 · Dinner 17:00 · Recreation 18:00."':'"You are not an inmate here."',['OK',()=>this.talk(o)])],['Leave',()=>null]);
  else if(o.role==='cook')n=N('"Kitchen is open 06:00-19:00 for working inmates. Good work earns a few dollars."',['Leave',()=>null]);
  else{const r=this.rel[name]|0;n=N(INM[o.idx%INM.length]+(r>=5?'\n(You trust each other.)':''),
   ['Chat',()=>{if(this.rel[name+'d']===Ev.day)return N('"We already talked today."',['OK',back]);this.rel[name+'d']=Ev.day;this.rel[name]=Math.min(10,r+1);return N('You talk for a while. They seem to like you more. (Relationship '+this.rel[name]+'/10)',['OK',back])}],
   ['Share a snack',()=>{const id=['chips','food','apple','soda','water','coffee'].find(i=>hasItem(i));if(!id)return N('You have nothing to share.',['OK',back]);takeItem(id,1);this.rel[name]=Math.min(10,r+3);return N('They are grateful. (Relationship '+this.rel[name]+'/10)',['OK',back])}],
   ['Ask about the guards',()=>N(r>=3?'"The yard guard gets sleepy after lunch. Less so at night."':'"Why do you want to know?" (Needs a better relationship.)',['OK',back])],
   ['Ask about getting out',()=>{if(r<5)return N('"I do not know you well enough."',['OK',back]);this.tip=1;return N('"The fence by the weights is the weakest. Early in the day." (Escape chance improved.)',['OK',back])}],['Leave',()=>null])}
  Dlg.go(n);show('dlg')},
 reception(){Dlg.d=null;Dlg.title='Prison Reception';const o=this;let n;
  if(!this.on)n=N('"This is a prison. Visitors are not permitted today."',['OK',()=>null]);
  else if(!this.done)n=N('Reception guard: "'+(PD.name||'Inmate')+'. You have '+Legal.fh(this.rem())+' left of your '+Legal.fh(this.h)+' sentence. You are not going anywhere."',['OK',()=>null]);
  else n=N('Reception guard: "Your sentence is complete. Ready to be processed out?"',['Begin release process',()=>{this.releaseScr();return null}],['Not yet',()=>null]);
  Dlg.go(n);show('dlg')},
 releaseScr(){const S=Legal.S(),fines=Legal.owed(),nc=(PD.cv|0);Legal.scr('🔓 RELEASE PROCESS','<table style="width:100%">'+[['Name',PD.name],['Sentence served',Legal.fh(this.h)],['Prison activities completed',this.acts],['Personal effects','Cash returned: '+mny(PD.money)+' · weapons stay confiscated'],['Criminal record',nc+' conviction'+(nc===1?'':'s')+' · '+Record.label()],['Unpaid fines',fines?mny(fines)+' (pay at a police station or court)':'none'],['Total time served',Legal.fh(S.served+this.h)]].map(r=>'<tr><td style="color:#8fa0b8;padding:2px 10px 2px 0">'+r[0]+'</td><td>'+r[1]+'</td></tr>').join('')+'</table><br>Reoffending means longer sentences.',[['Walk free',()=>this.release()]])},
 release(){const S=Legal.S();S.served+=Math.round(this.h*10)/10;if(this.c)this.c.served=this.h;
  const rec=S.rec.find(r=>this.c&&r.id===this.c.id);if(rec)rec.hours=rec.hours||this.h;
  this.on=false;this.done=false;Jail.on=false;Legal.cust=null;Jail.arrCd=NPC.clock+40;PD.hp=PD.max;PD.st=PD.smax;PD.heat=0;PD.rep=Math.max(-100,PD.rep-6);
  try{Fac.add('police',-4,'Convicted',true);for(const f of FD)if(f.grp==='crime')Fac.add(f.id,2,'Did time',true)}catch(e){}
  Legal.hide();if(this.inside())Int.exit();Pl.veh=null;Pl.vx=Pl.vy=0;Cam.snap=true;Legal.calm();this.hud();toast('You are out. Stay clean.')},
 escape(){if(!this.on)return;const s=this.slot();if(!SLOT[s][1]){toast('The yard is closed.');return}
  const p=.18+this.fit*.02+(this.tip?.1:0)+(s==='work'?.03:0);
  if(NPC.rn()<p){const rem=this.rem();Legal.S().owed=Math.round(rem*10)/10;this.on=false;Jail.on=false;Legal.cust=null;Jail.add('escape');const r=Jail.R()[Jail.R().length-1];if(r){r.seen=true}PD.heat=5;NPC.lastCrime=NPC.clock;NPC.told=1;this.hud();Int.exit();Jail.arrCd=0;toast('🏃 You are over the fence! Every officer is after you.')}
  else{this.h+=2.4;toast('Caught climbing the fence! +'+Legal.fh(2.4)+' added to your sentence.');Cell.solitary(24,()=>{this.ffd+=1})}},
 ui(el,row,btn){const S=Legal.S();el('h3',null,'⛓ Jail');if(!this.on){el('p','sm','You are not serving a sentence.'+(S.owed?' Warning: '+Legal.fh(S.owed)+' remains from an escape and will be added to your next sentence.':''));el('p','sm','Total time served: '+Legal.fh(S.served));return}
  row('Current sentence',Legal.fh(this.h));row('Time served',Legal.fh(this.srv));row('Time remaining',Legal.fh(this.rem())+(this.rem()>=24?' ('+(this.rem()/24).toFixed(1)+' days)':''));row('Current location',this.inside()?bName(Pl.in)+' · '+SLOT[this.slot()][0]:'outside (escaped)');
  row('Release information',this.done?'Sentence complete. Report to prison reception.':'Release at '+dayT(absT()+this.rem()));
  el('h3',null,'Today\'s routine');el('p','sm','06:00 Wake-up · 07:00 Breakfast · 08:00-12:00 Work detail · 12:00 Lunch · 13:00-17:00 Yard time · 17:00 Dinner · 18:00-21:00 Recreation · 21:00 Lights out');
  el('h3',null,'Prison activities');for(const k in ACT){const a=ACT[k];row(a.n+' <span class="sm">'+a.h+'h · stamina '+a.st+(a.pay?' · $'+a.pay:'')+'</span>','at the '+({gym:'the weights',hoop:'the hoop',read:'the book shelf'}[k]))}
  row('Work detail',this.job&&this.job.day===Ev.day?JOBS[this.job.k].n+' · '+this.job.units+(this.job.k==='clean'?'/'+SPILLS:'/'+QUOTA)+' tasks · $'+this.job.earn:'none right now');
  row('Activity time today',Legal.fh(this.ffd)+' of 6h');
  el('h3',null,'Prison record');row('Activities completed',String(this.acts));row('Fitness',this.fit+'/10');const rs=Object.keys(this.rel).filter(k=>!k.endsWith('d'));row('Relationships',rs.length?rs.map(k=>k+' '+this.rel[k]+'/10').join(', '):'none yet')}};
Legal.enterB=function(b,x,y){if(Pl.in){Pl.x=Pl.ox;Pl.y=Pl.oy;Pl.in=null}Pl.veh=null;Int.enter(b);if(x!=null){Pl.x=x;Pl.y=y}Cam.snap=true};
Legal.toCourt=function(c){this.hide(false);state='play';show('play');const b=this.courtB();if(b)this.enterB(b,240,104);setTimeout(()=>this.hearing(c),300)};
(function(){const ox=Int.exit;Int.exit=function(){if(Prison.on&&Pl.in&&Pl.in.leg==='pwork'){Prison.leaveWork();return}if(Prison.on&&Pl.in&&Pl.in.leg==='prison'){toast('The doors are locked. You are serving a sentence.');return}return ox.call(this)}})();

/* ===== fighting inside prison: inmates and cooks fight you in a turn-based duel, hitting a guard is assault ===== */
{let pcd=0;
 const near=()=>{let best=null,bd=28;for(const o of(Int.o||[])){if(o.k!=='ppl'||!['inmate','guard','cook'].includes(o.role))continue;const d=Math.hypot(o.x+6-Pl.x,o.y+7-(Pl.y-6));if(d<bd){bd=d;best=o}}return best};
 Prison.punch=function(){if(!this.on||!this.inside()||(typeof Duel!=='undefined'&&Duel.on)||Date.now()<pcd)return;const o=near();if(!o)return;pcd=Date.now()+1500;
  if(o.role==='guard'){toast('🚨 ASSAULT ON AN OFFICER!');this.h+=1;try{Cell.solitary(24,()=>{this.ffd+=1})}catch(e){}return}
  if(typeof Duel==='undefined')return;
  Duel.start({name:o.name,hp:o.role==='cook'?30:38,dmg:[6,11],win:()=>toast(o.name+' backs down. The other inmates give you room.'),lose:()=>toast(o.name+' beats you down and walks off.'),flee:()=>toast('You back off from '+o.name+'.')})};
 const oa=Cmb.attack;Cmb.attack=function(){const ready=state==='play'&&!(Pl.atk>0)&&!Pl.veh;const r=oa.apply(this,arguments);if(ready&&Pl.atk>0){try{Prison.punch()}catch(e){console.warn('prison punch',e)}}return r}}
