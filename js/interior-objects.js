'use strict';
/* ===== INTERIORS: object art + interactions ===== */
const GC=['#c0392b','#2c6fb5','#d8b030','#4a9a4a','#e07a9a','#eeeeee','#8a5aa8'];
const FLR={wood:['#a9824f','#9b7544'],tile:['#d6d6cc','#c4c4ba'],conc:['#8a8d92','#7d8086'],carpet:['#6b5b7a','#5f5070'],stone:['#b8a888','#a99a7a'],hay:['#b89a5a','#a88a4a']};
const BX=(g,o,c,d)=>{Q(g,'rgba(0,0,0,.22)',o.x+1,o.y+o.h-1,o.w,3);Q(g,d,o.x,o.y,o.w,o.h);Q(g,c,o.x,o.y,o.w,o.h-3);Q(g,'rgba(255,255,255,.18)',o.x,o.y,o.w,1)};
const IO={
 bed(g,o){BX(g,o,'#e8e4dc','#9a8a78');Q(g,o.c,o.x,o.y+10,o.w,o.h-13);Q(g,'#fff',o.x+2,o.y+2,o.w-4,6);Q(g,'rgba(0,0,0,.12)',o.x,o.y+10,o.w,1)},
 drawer(g,o){BX(g,o,'#9a6a3a','#6a4426');Q(g,'#d8c090',o.x+o.w/2-2,o.y+3,4,1);Q(g,'#6a4426',o.x,o.y+o.h/2-1,o.w,1)},
 wardrobe(g,o){BX(g,o,'#7a5230','#4a3018');Q(g,'#4a3018',o.x+o.w/2,o.y+1,1,o.h-4);Q(g,'#d8c090',o.x+o.w/2-3,o.y+8,1,3);Q(g,'#d8c090',o.x+o.w/2+2,o.y+8,1,3)},
 sofa(g,o){BX(g,o,o.c||'#6a4a7a','#3a2a44');Q(g,'rgba(0,0,0,.2)',o.x,o.y,o.w,4);Q(g,'rgba(255,255,255,.1)',o.x+o.w/2,o.y+4,1,o.h-7)},
 chair(g,o){Q(g,'rgba(0,0,0,.2)',o.x,o.y+o.h-1,o.w,2);Q(g,'#7a5030',o.x,o.y,o.w,o.h-2);Q(g,'#9a6a40',o.x+1,o.y+2,o.w-2,o.h-5)},
 table(g,o){BX(g,o,'#b08a5a','#7a5a38');if(o.rest)Q(g,'#d44',o.x+o.w/2-2,o.y+2,4,3)},
 tv(g,o,t){BX(g,o,'#2a2a30','#1a1a1e');Q(g,o.on?['#4a8ad8','#d8a84a','#6ad86a','#d86a6a'][(t*1.3|0)%4]:'#0e1014',o.x+2,o.y+2,o.w-4,o.h-6)},
 fridge(g,o){BX(g,o,'#dfe4e8','#aab0b6');Q(g,'#777',o.x+o.w-4,o.y+4,1,6);Q(g,'rgba(0,0,0,.2)',o.x,o.y+o.h/2,o.w,1)},
 stove(g,o,t){BX(g,o,'#3a3d44','#25272c');for(let i=0;i<2;i++)Q(g,o.on?(t*6%2<1?'#f60':'#fa0'):'#111',o.x+2+i*6,o.y+3,4,4)},
 kc(g,o){BX(g,o,'#c9c0b0','#8a8070');Q(g,'#9ab',o.x+4,o.y+2,8,4)},
 rug(g,o){Q(g,o.c,o.x,o.y,o.w,o.h);Q(g,'rgba(255,255,255,.15)',o.x+2,o.y+2,o.w-4,o.h-4)},
 plant(g,o){Q(g,'#6a4a2a',o.x+1,o.y+o.h-5,o.w-2,5);Q(g,'#3a8a3a',o.x,o.y,o.w,o.h-4);Q(g,'#4aaa4a',o.x+2,o.y+1,3,5)},
 lamp(g,o){Q(g,'#555',o.x+2,o.y+4,2,o.h-4);Q(g,Int.lit?'#ffe9a0':'#bbb',o.x,o.y,o.w,5)},
 sw(g,o){Q(g,'#ddd',o.x,o.y,4,7);Q(g,Int.lit?'#4c4':'#c44',o.x+1,o.y+(Int.lit?1:4),2,2)},
 shelf(g,o){BX(g,o,'#8a6a42','#5a4128');for(let i=0;i<o.w-3;i+=4){Q(g,GC[(i*3+o.s)%7],o.x+2+i,o.y+2,3,3);Q(g,GC[(i*5+o.s+2)%7],o.x+2+i,o.y+7,3,3)}},
 rack(g,o){BX(g,o,'#555','#333');for(let i=0;i<o.w-3;i+=4)Q(g,GC[(i+o.s)%7],o.x+2+i,o.y+2,3,o.h-6)},
 cnt(g,o){BX(g,o,'#b8864e','#7a5430');Q(g,'#2a2a2a',o.x+o.w-12,o.y+1,8,4);Q(g,'#6c6',o.x+o.w-11,o.y+2,6,2)},
 crates(g,o){Q(g,'rgba(0,0,0,.25)',o.x+1,o.y+o.h-1,o.w,3);Q(g,o.done?'#6e4d26':'#a8763a',o.x,o.y+2,o.w,o.h-2);Q(g,'#7d5426',o.x,o.y+2,o.w,2);Q(g,'#7d5426',o.x+o.w/2-1,o.y+2,2,o.h-2);Q(g,o.done?'#6e4d26':'#b8864a',o.x+2,o.y-3,o.w-6,5)},
 desk(g,o){BX(g,o,'#8a6a42','#5a4128');if(o.pc){Q(g,'#222',o.x+o.w/2-5,o.y+1,10,6);Q(g,Int.lit?'#6ac':'#245',o.x+o.w/2-4,o.y+2,8,4)}},
 cab(g,o){BX(g,o,'#8a9098','#5a6068');Q(g,'#444',o.x+2,o.y+4,o.w-4,1);Q(g,'#444',o.x+2,o.y+9,o.w-4,1)},
 machine(g,o,t){BX(g,o,'#7a8a9a','#4a5a6a');Q(g,'#e0a020',o.x+2,o.y+2,o.w-4,4);Q(g,(t*3|0)%2?'#3c3':'#141',o.x+3,o.y+9,3,3);Q(g,'#333',o.x+o.w-10,o.y+8,8,5)},
 conv(g,o,t){Q(g,'#333',o.x,o.y,o.w,o.h);for(let i=-8+((t*20)%8|0);i<o.w;i+=8){const a=Math.max(0,i);Q(g,'#555',o.x+a,o.y+1,Math.min(4,o.w-a),o.h-2)}},
 pew(g,o){Q(g,'#6a4426',o.x,o.y+4,o.w,4);Q(g,'#8a5a30',o.x,o.y,o.w,4)},
 altar(g,o,t){BX(g,o,'#d8d0c0','#a8a090');Q(g,'#fc4',o.x+2,o.y-5,2,5);Q(g,'#fc4',o.x+o.w-4,o.y-5,2,5);if(Math.sin(t*9+o.x)>0){Q(g,'#ff8',o.x+2,o.y-7,2,2);Q(g,'#ff8',o.x+o.w-4,o.y-7,2,2)}},
 vdoor(g,o){BX(g,o,'#7a7f86','#4a4e54');Q(g,'#c9a82a',o.x+o.w/2-3,o.y,6,o.h);Q(g,'#333',o.x+o.w/2-1,o.y+1,2,2)},
 safe(g,o){BX(g,o,'#555a60','#33363a');Q(g,'#d4af37',o.x+o.w-5,o.y+3,2,2)},
 teller(g,o){Q(g,'rgba(160,210,240,.35)',o.x,o.y-10,o.w,10);BX(g,o,'#8a7a5a','#5a4a30')},
 hay(g,o){Q(g,'#d9b34a',o.x,o.y+2,o.w,o.h-2);Q(g,'#b8922e',o.x,o.y+o.h/2,o.w,1);Q(g,'#e8c860',o.x+2,o.y,o.w-4,3)},
 vend(g,o){BX(g,o,'#c0392b','#8a2a20');Q(g,'#9fd3f0',o.x+2,o.y+2,o.w-6,o.h-9);for(let j=0;j<2;j++)for(let i=0;i<2;i++)Q(g,GC[(i+j*2)%7],o.x+3+i*3,o.y+3+j*5,2,3)},
 mirror(g,o){Q(g,'#8a6a42',o.x,o.y,o.w,o.h);Q(g,'#bfe0f0',o.x+1,o.y+1,o.w-2,o.h-2);Q(g,'rgba(255,255,255,.5)',o.x+2,o.y+2,2,o.h-5)},
 mat(g,o){Q(g,'#5a3a2a',o.x,o.y,o.w,o.h);Q(g,'#8a6a4a',o.x+1,o.y+1,o.w-2,o.h-2)},
 cooler(g,o){BX(g,o,'#dfe8f0','#aab4c0');Q(g,'#6ab0e0',o.x+2,o.y-4,o.w-4,6)},
 bookcase(g,o){BX(g,o,'#6a4426','#4a2e18');for(let i=0;i<o.w-3;i+=3){Q(g,GC[(i+o.s)%7],o.x+2+i,o.y+2,2,4);Q(g,GC[(i*2+o.s+1)%7],o.x+2+i,o.y+8,2,4)}},
 tire(g,o){Q(g,'#111',o.x,o.y+2,o.w,o.h-2);Q(g,'#333',o.x+2,o.y+4,o.w-4,o.h-6)},
 panel(g,o){if(!o.open){Q(g,o.wc,o.x,o.y,o.w,o.h);Q(g,'rgba(0,0,0,.18)',o.x+o.w/2,o.y,1,o.h)}},
 cache(g,o){BX(g,o,'#6a4a2a','#4a3018');Q(g,'#d4af37',o.x+o.w/2-2,o.y+3,4,3)},
 ipn(g,o,t){DR.npc(g,o.px,t)}};
IO.locker=IO.cab;IO.wbench=IO.desk;IO.pallet=IO.crates;
/* ----- interaction handlers ----- */
const CONT={drawer:['cash','key','scrap','pills','cash'],wardrobe:['cap','jacket','cash','scrap'],fridge:['food','soda','water','apple','chips'],crates:['scrap','scrap','soda','food','cash','wrench','pills'],cab:['cash','scrap','key','pills'],locker:['wrench','hammer','cash','scrap','flash'],hay:['apple','scrap','cash'],desk:['cash','scrap','pills'],cache:['cash','cash','relic','medkit','key']};
function openCont(o,nm,verb){const B=Int.b;
 if(o.lock&&!o.unl){if(hasItem('key')){takeItem('key',1);o.unl=1;toast('You unlock it with a key.')}else if(PD.eq.weapon==='crowbar'){o.unl=1;toast('You force it open.');Int.alarm(2)}else{toast('Locked. You need a Key or a Crowbar.');return}}
 if(o.done&&!(o.k==='fridge'&&o.dd!==Ev.day)){toast('Nothing left here.');return}
 if(o.st!=null)panel(nm,Disc.story(o.st));
 if(o.k==='safe'||o.k==='cache'){const c=80+(NPC.rn()*170|0);Eco.q(c,'Found: safe');toast('Inside you find $'+c+'!');if(o.k==='cache'&&NPC.rn()<.5)addItem('relic',1)&&Disc.relic()}
 else if(!giveLoot(CONT[o.k]||['scrap'],verb))return;
 o.done=1;o.dd=Ev.day;Disc.poiOpen(B,o)}
const cn=(n,v)=>o=>({n,a:[E_(v||'Search',()=>openCont(o,n,'Found'))]});
const IA={
 bed:o=>({n:'Bed',a:[E_('Sleep',()=>Int.sleep())]}),
 sofa:o=>({n:'Sofa',a:[E_('Sit',()=>Int.sit(o))]}),chair:o=>({n:'Chair',a:[E_('Sit',()=>Int.sit(o))]}),pew:o=>({n:'Pew',a:[E_('Sit',()=>Int.sit(o))]}),
 tv:o=>({n:'Television',a:[E_(o.on?'Turn off':'Turn on',()=>{o.on=!o.on}),R_('Watch',()=>Int.tv(o))]}),
 sw:o=>({n:'Light Switch',a:[E_(Int.lit?'Lights off':'Lights on',()=>{Int.lit=!Int.lit;Int.b.lit=Int.lit})]}),
 lamp:o=>({n:'Lamp',a:[E_(Int.lit?'Lights off':'Lights on',()=>{Int.lit=!Int.lit;Int.b.lit=Int.lit})]}),
 stove:o=>({n:'Stove',a:[E_(o.on?'Turn off':'Turn on',()=>{o.on=!o.on})]}),
 fridge:cn('Fridge','Look inside'),drawer:cn('Drawers','Open'),wardrobe:cn('Wardrobe','Open'),crates:cn('Crates'),pallet:cn('Crates'),cab:cn('Cabinet','Open'),locker:cn('Locker','Open'),hay:cn('Hay Pile'),safe:cn('Safe','Open'),cache:cn('Hidden Chest','Open'),
 desk:o=>o.pc?{n:'Computer',a:[E_('Use',()=>Int.pc())]}:{n:'Desk',a:[E_('Search drawers',()=>{o.k='desk';openCont(o,'Desk','Found')})]},
 wbench:o=>({n:'Workbench',a:[E_('Search',()=>{o.k='locker';openCont(o,'Workbench','Found')})]}),
 cnt:o=>({n:'Counter',a:[E_(Int.b.kp&&Int.kpOn?'Talk to '+Int.b.kp.name:'Browse goods',()=>Int.trade(0))]}),
 shelf:o=>({n:'Shelves',a:[E_('Browse goods',()=>Int.trade(1))]}),rack:o=>({n:'Clothes Rack',a:[E_('Browse goods',()=>Int.trade(1))]}),
 vend:o=>({n:'Vending Machine',a:[E_('Use',()=>openShop(o))]}),
 table:o=>o.rest?{n:'Table',a:[E_('Order a meal ($'+NPC.price(Int.b,14)+')',()=>Int.order())]}:null,
 teller:o=>({n:'Bank Teller',a:[E_('Banking',()=>Int.bank())]}),
 vdoor:o=>o.open?null:{n:'Vault Door',a:[E_('Unlock (Key)',()=>Int.vault(0)),R_('Force (Crowbar)',()=>Int.vault(1))]},
 machine:o=>({n:'Machine',a:[E_('Operate',()=>Int.machine(o)),R_('Inspect',()=>panel('Machine','A heavy machine, still warm. Operating it takes effort but spits out scrap metal.'))]}),
 altar:o=>({n:'Altar',a:[E_('Pray',()=>{if(Int.b.pr===Ev.day){toast('You feel calm already.');return}Int.b.pr=Ev.day;PD.hp=Math.min(PD.max,PD.hp+25);toast('A quiet moment. +25 HP')}),R_('Donate $10',()=>{if(PD.money<10){toast('Not enough money');return}PD.money-=10;PD.rep=Math.min(100,PD.rep+2);toast('Thank you for your generosity. Reputation up.')})]}),
 cooler:o=>({n:'Water Cooler',a:[E_('Drink',()=>{PD.st=Math.min(PD.smax,PD.st+20);toast('Refreshing. +20 stamina')})]}),
 bookcase:o=>({n:'Bookcase',a:[E_(Int.b.sec&&!Int.b.secOpen?'Pull the odd book':'Browse books',()=>Int.books(o))]}),
 mirror:o=>({n:'Mirror',a:[E_('Look',()=>toast(PD.hp<40?'You look pretty beaten up.':'Looking good.'))]}),
 mat:o=>({n:'Exit',a:[E_('Leave building',()=>Int.exit())]}),
 ipn:o=>({n:o.d.name+' · '+NT[o.d.type].l,a:[E_('Talk',()=>Dlg.open(o.d))]})};
AC.io=c=>{const f=IA[c.o.k];return f?f(c.o):null};
