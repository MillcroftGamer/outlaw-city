'use strict';
/* ===== JOB TASKS (part 2: indoor jobs – shop, restaurant, warehouse, factory, cleaner) ===== */
{const J=Jobs,pk=a=>a[NPC.rn()*a.length|0],ob=k=>Int.o.filter(o=>o.k===k),inside=sh=>Pl.in===sh.b,
 report=sh=>J.task(sh,{label:'Report for duty at '+bName(sh.b),tx:sh.b.dx,ty:sh.b.dy}),
 stat=(sh,t)=>{if(!sh.task||sh.task.tx!=null||sh.task.label!==t){const k=J.task(sh,{label:t});k.tx=null}};
 /* ---- Shop assistant: serve customers (pick the right item) + restock shelves ---- */
 JT.shop={begin(sh){sh.data={cust:null,t:5};report(sh)},
  enter(sh,b){if(b!==sh.b)return;const d=sh.data;d.cust=null;d.t=Math.min(d.t,4);
   const cr=ob('crates')[0]||{x:20,y:40,w:14,h:12};J.iobj({sub:'box',x:cr.x,y:cr.y+cr.h+2,w:cr.w+14,h:10,name:'Stock Boxes',El:'Take a box',E:()=>{if(J.carry)return toast('Your hands are full.');if(!Eco.stockRoom(sh.b))return toast('The shelves are already full. Nothing to restock right now.');J.carry={l:'Box of stock'};toast('You pick up a box. Put it on a shelf.')}});
   for(const s of ob('shelf').concat(ob('rack')).slice(0,3))J.iobj({sub:'slot',x:s.x,y:s.y+s.h+1,w:s.w,h:8,name:'Shelf',El:'Stock the shelf',E:()=>{if(!J.carry||J.carry.l!=='Box of stock')return toast('Take a box from the stock crates first.');if(!Eco.stockRoom(sh.b))return toast('This shelf is already full. It does not count as a task.');J.carry=null;const n=Eco.resupply(sh.b,5);J.pay(sh,8,6,'Shelves restocked')}})},
  tick(sh,dt){const d=sh.data;if(!inside(sh)){stat(sh,'Return to '+bName(sh.b));if(sh.task.tx==null){sh.task.tx=sh.b.dx;sh.task.ty=sh.b.dy}return}if(sh.task.tx!=null){sh.task.tx=null}
   stat(sh,d.cust?'Serve the customer at the counter':J.carry?'Put the box on a shelf':'Restock: take a box from the stock crates');
   if(d.cust){d.cust.t-=dt;if(d.cust.t<=0){J.drop(sh,d.cust);d.cust=null;d.t=6;toast('A customer got tired of waiting and left.')}}
   else{d.t-=dt;const c=ob('cnt')[0];if(d.t<=0&&c&&BIZ[sh.b.biz]&&BIZ[sh.b.biz].s.length){const want=pk(BIZ[sh.b.biz].s);d.cust=J.iobj({sub:'cust',x:c.x+c.w/2-7,y:c.y+c.h+6,w:14,h:14,name:'Customer',want,t:45,El:'Serve customer',E:()=>this.serve(sh)});toast('🛎️ A customer is at the counter.')}}},
  serve(sh){const d=sh.data,c=d.cust;if(!c)return;const B=BIZ[sh.b.biz],ids=B.s.slice().sort(()=>NPC.rn()-.5).slice(0,4);if(!ids.includes(c.want))ids[0]=c.want;ids.sort(()=>NPC.rn()-.5);
   const nd=()=>d.cust!==c?N('The customer has already left.',['OK',()=>null]):N('Customer: "Hi! Could I get '+ITEMS[c.want].i+' '+ITEMS[c.want].n+', please?"',...ids.map(id=>[ITEMS[id].i+' '+ITEMS[id].n,()=>{if(id!==c.want)return N('"No, that is not what I asked for!"',['Try again',()=>nd()]);
    const b=sh.b;let px=0;try{px=Eco.price(b,id)||0;if(b.stk&&b.stk[id]>0){b.stk[id]--;b.till+=px;Eco.sale(b,px)}}catch(e){console.warn('shop sale',e)}
    try{J.drop(sh,c)}catch(e){console.warn('shop drop',e)}d.cust=null;d.t=8+NPC.rn()*10;
    try{J.pay(sh,5+px*.25,7,'Served customer')}catch(e){console.warn('shop pay',e)}
    return N('"Thank you! Have a nice day."',['OK',()=>null])}]));
   const n=nd();panel('Counter',n.t,n.c)}};
 /* ---- Restaurant: take order -> cook in kitchen -> serve to the right table ---- */
 JT.restaurant={begin(sh){sh.data={ord:[],t:4};report(sh)},
  enter(sh,b){if(b!==sh.b)return;const d=sh.data;d.ord=[];d.t=3;const st=ob('stove')[0]||{x:12,y:32,w:14,h:16};
   J.iobj({sub:'cook',x:st.x,y:st.y+st.h+2,w:st.w+14,h:10,name:'Kitchen Pass',El:'Cook the order',E:()=>{const o=d.ord.find(q=>q.s==='taken');if(!o)return toast('No order to cook. Take one at a table.');if(J.carry)return toast('Serve your current plate first.');
    J.work('Cooking...',3,()=>{o.s='cooked';o.obj.El='Serve meal';J.carry={l:'Hot meal',o};toast('🍲 Order up! Take it to the table marked above.')},4)}})},
  tick(sh,dt){const d=sh.data;if(!inside(sh)){stat(sh,'Return to '+bName(sh.b));if(sh.task.tx==null){sh.task.tx=sh.b.dx;sh.task.ty=sh.b.dy}return}if(sh.task.tx!=null)sh.task.tx=null;
   const cur=d.ord.find(o=>o.s==='cooked')?'Serve the meal to the table':d.ord.find(o=>o.s==='taken')?'Cook the order in the kitchen':d.ord.find(o=>o.s==='new')?'Take the order at a table':'Wait for customers…';stat(sh,cur);
   for(const o of d.ord.slice()){o.w-=dt;if(o.w<=0){J.drop(sh,o.obj);d.ord=d.ord.filter(q=>q!==o);if(J.carry&&J.carry.o===o)J.carry=null;toast('A customer walked out without being served.')}}
   d.t-=dt;if(d.t<=0&&d.ord.length<2){d.t=14+NPC.rn()*10;const tb=ob('table').filter(t=>!d.ord.some(o=>o.tb===t));if(tb.length){const t=pk(tb),o={tb:t,s:'new',w:90};
    o.obj=J.iobj({sub:'ticket',x:t.x,y:t.y-9,w:16,h:10,name:'Table '+(ob('table').indexOf(t)+1),El:'Take order',E:()=>{if(o.s==='new')J.work('Taking order...',1,()=>{o.s='taken';o.obj.El='(waiting for food)';toast('📝 Order taken: Hot meal. Cook it at the kitchen pass.')});else if(o.s==='taken')toast('Cook this order in the kitchen first.');
     else if(J.carry&&J.carry.o===o){const tip=2+(NPC.rn()*5|0);Eco.q(tip,'Tips: restaurant');J.carry=null;J.drop(sh,o.obj);d.ord=d.ord.filter(q=>q!==o);J.pay(sh,7,8,'Meal served (tip $'+tip+')')}else toast('Cook the meal first.')}});d.ord.push(o);toast('🍽️ New table ready to order.')}}}};
 /* ---- Warehouse: crate from the bay -> the shelf with the matching letter ---- */
 JT.warehouse={begin(sh){sh.data={streak:0,bays:[]};report(sh)},
  enter(sh,b){if(b!==sh.b)return;const d=sh.data,sv=ob('shelf').slice(0,3),L=['A','B','C'];d.bays=[];
   sv.forEach((s,i)=>J.iobj({sub:'slot',L:L[i],x:s.x,y:s.y+s.h+1,w:s.w,h:8,name:'Shelf '+L[i],El:'Place crate here',E:()=>{if(!J.carry||!J.carry.L)return toast('Pick up a crate from the loading bay first.');if(J.carry.L!==L[i]){d.streak=0;return toast('✖ Wrong shelf! This crate goes to shelf '+J.carry.L+'.')}
    J.carry=null;d.streak++;J.pay(sh,6+Math.min(6,d.streak),5,'Crate shelved'+(d.streak>2?' (streak ×'+d.streak+')':''))}}));
   for(let i=0;i<3;i++){const f=Int.free(20,12);if(f){const o=J.iobj({sub:'crate',x:f[0],y:f[1],w:20,h:12,name:'Loading Bay Crate',El:'Pick up crate',E:()=>{if(J.carry)return toast('Your hands are full.');J.work('Lifting...',.9,()=>{const l=L[NPC.rn()*Math.max(1,sv.length)|0];J.carry={l:'Crate → Shelf '+l,L:l};J.drop(sh,o);d.bays=d.bays.filter(q=>q!==o);d.nb=6;toast('📦 Crate for shelf '+l)},4)}});d.bays.push(o)}}},
  tick(sh,dt){const d=sh.data;if(!inside(sh)){stat(sh,'Return to '+bName(sh.b));if(sh.task.tx==null){sh.task.tx=sh.b.dx;sh.task.ty=sh.b.dy}return}if(sh.task.tx!=null)sh.task.tx=null;stat(sh,J.carry?'Shelve it: '+J.carry.l:'Pick up a crate from the loading bay');
   if(d.bays.length<3){d.nb=(d.nb||6)-dt;if(d.nb<=0){const f=Int.free(20,12);d.nb=6;if(f){const l=['A','B','C'],o=J.iobj({sub:'crate',x:f[0],y:f[1],w:20,h:12,name:'Loading Bay Crate',El:'Pick up crate',E:()=>{if(J.carry)return toast('Your hands are full.');J.work('Lifting...',.9,()=>{const x=l[NPC.rn()*3|0];J.carry={l:'Crate → Shelf '+x,L:x};J.drop(sh,o);d.bays=d.bays.filter(q=>q!==o);toast('📦 Crate for shelf '+x)},4)}});d.bays.push(o)}}}}};
 /* ---- Factory: timing minigame on each machine ---- */
 JT.factory={begin(sh){sh.data={cd:{}};report(sh)},
  enter(sh,b){if(b!==sh.b)return;ob('machine').forEach((m,i)=>J.iobj({sub:'mstation',x:m.x+m.w/2-8,y:m.y+m.h+3,w:16,h:10,name:'Machine '+(i+1),El:'Operate machine',E:()=>{const d=sh.data;if(Pl.work||J.mg)return;if((d.cd[i]||0)>Env.t+(Ev.day*24)-.05)return toast('The machine is cooling down.');if(PD.st<6)return toast('Too tired to operate it.');
    J.timing('Assembly line',3,sc=>{PD.st=Math.max(0,PD.st-6);d.cd[i]=Env.t+Ev.day*24+.15;if(sc>=.66)J.pay(sh,10+Math.round(sc*8),8,'Quality batch ('+Math.round(sc*100)+'%)');else J.pay(sh,3,3,'Rushed batch (defects)')})}}))},
  tick(sh){if(!inside(sh)){stat(sh,'Return to '+bName(sh.b));if(sh.task.tx==null){sh.task.tx=sh.b.dx;sh.task.ty=sh.b.dy}return}if(sh.task.tx!=null)sh.task.tx=null;stat(sh,'Operate the machines · '+sh.done+' / '+sh.quota+' batches')}};
 /* ---- Cleaner: sweep litter + mop spills, then empty the bags ---- */
 JT.cleaner={begin(sh){sh.data={left:7+J.lvl('cleaner'),bags:0,t:0};report(sh)},
  enter(sh,b){if(b!==sh.b)return;const d=sh.data;for(let i=0;i<d.left;i++){const f=Int.free(14,12);if(!f)continue;const sp=i%3===0,o=J.iobj({sub:sp?'spill':'litter',x:f[0],y:f[1],w:14,h:10,name:sp?'Spill':'Litter',El:sp?'Mop up spill':'Sweep up litter',E:()=>J.work(sp?'Mopping...':'Sweeping...',sp?2:1.4,()=>{J.drop(sh,o);d.left--;d.bags++;PD.st=Math.max(0,PD.st-3);toast('🧹 '+d.left+' left')},3)})}
   const ma=ob('mat')[0];J.iobj({sub:'chute',x:(ma?ma.x:Int.W/2)+22,y:Int.H-26,w:16,h:14,name:'Rubbish Chute',El:'Empty the bags',E:()=>{if(d.bags<1)return toast('You have nothing to throw away.');if(d.left>0)return toast('Finish cleaning first ('+d.left+' items left).');const n=d.bags;d.bags=0;J.pay(sh,22+n*3,12,'Building cleaned');d.left=7+J.lvl('cleaner');d.t=40;toast('A new mess will appear soon...')}})},
  tick(sh,dt){const d=sh.data;if(!inside(sh)){stat(sh,'Return to '+bName(sh.b));if(sh.task.tx==null){sh.task.tx=sh.b.dx;sh.task.ty=sh.b.dy}return}if(sh.task.tx!=null)sh.task.tx=null;
   if(d.t>0){d.t-=dt;stat(sh,'Take a break… (next mess in '+Math.ceil(d.t)+'s)');if(d.t<=0)J.onEnter(sh.b);return}stat(sh,d.left>0?'Clean the mess: '+d.left+' left':'Empty the bags at the rubbish chute (by the door)')}};
}
