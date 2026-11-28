'use strict';
/* ===== EXPLORATION + WORLD SETUP (Disc) ===== */
Object.assign(HB,{pump:[10,6],vend:[12,6],phone:[6,4],fountain:[22,10],statue:[10,6],well:[12,8],campfire:[10,5],tent:[18,8],glowstone:[8,6],tower:[18,10]});
const STORIES=['A child\'s drawing is pinned up: a house, a sun and the words "Home is where Dad is".','Pay slips, all stamped OVERDUE. Someone was struggling here.','A diary: "Day 40. The lights have been flickering since the storm. Nobody comes by anymore."','A wedding photo with one half torn off. On the back: "I\'ll wait for you at the old well."','A map with a red X scribbled over the forest. Underneath: "Dig where the stones glow."','A birthday card never sent: "Hope the city treats you better than it did me."','A faded note: "Rent is in the drawer. Please don\'t call the police, I\'ll explain."','Newspaper clipping: "Mayor denies stolen relics were ever kept in town."','Instructions in shaky handwriting: "Tap the third book. Mind the dust."','A shopping list: milk, bread, bandages, a lot of bandages.','A postcard from the coast: "Wish you were here. The weather is perfect!"','Scratched into the wood: "THEY ARE WATCHING THE BANK ON TUESDAYS".'];
const EMAILS=['From: HR\nSubject: Parking\n"Please stop parking on the pavement. Yes, you."','From: Boss\nSubject: Safe code\n"I\'ve changed it. Do not write it on a sticky note this time."','From: Anonymous\nSubject: Look in the forest\n"There is something buried near the glowing stones. Bring a shovel. Or just your hands."','From: Bank\nSubject: Interest\n"Your account earns 1% interest every morning."','From: Tom\nSubject: Re: Re: Re: Lunch\n"Okay, Thursday works. Bring cash, the diner is cash only."','From: IT\nSubject: Password\n"Your password is not \'password\'. It is \'password1\'. Please change it."'];
const SIGNS=['Welcome to Outlaw City. Please drive carefully.','Speed limit 30. Pedestrians have priority.','Warning: roadworks may occur without notice.','No dumping. Fine $200.','Parking for customers only.','Neighbourhood watch area. We see you.','Danger: deep water ahead.','Next fuel station: look for the pumps.'];
const Disc={found:{},n:0,col:0,gates:[],fruit:0,
 reset(){this.found={};this.n=0;this.col=0;this.gates=[];this.fruit=0},
 poi(key,label,cash){if(this.found[key])return false;this.found[key]=1;this.n++;const c=cash||40+(NPC.rn()*80|0);Eco.q(c,'Found: discovery');PD.rep=Math.min(100,PD.rep+1);PD.stats.found++;toast('★ Discovered: '+label+'  (+$'+c+')  · '+this.n+' found');return true},
 story(i){return STORIES[((i%STORIES.length)+STORIES.length)%STORIES.length]},
 email(){return EMAILS[Ev.day*3%EMAILS.length+((Env.t|0)%2)]||EMAILS[0]},
 tvText(i){const L=[Env.label()+'\n"And now the weather: '+(Env.rain>.4?'heavy rain, take care on the roads.':Env.fog>.4?'fog patches around.':'dry and clear for most of us.')+'"',Ev.ev.length?'LOCAL NEWS\n'+Ev.report():'LOCAL NEWS\n"Quiet day in Outlaw City. Police report ('+(PD.heat>0?'someone is wanted!':'no major incidents')+')."','Sports: "The Outlaws won again. Tickets are $5 – or free if you know the right guy."'];return L[((i|0)+Ev.day)%L.length]},
 visit(b){if(b.ab)this.poi('ab'+b.x+'_'+b.y,'Abandoned '+b.n);else if(b.vis===1&&b.biz==='bank')this.poi('first_bank','Bank vault hall',20)},
 inspect(b){const lines=[bName(b),b.hrs?'Hours: '+hrsTxt(b):'No posted opening hours',b.lock?'The door is locked.':'The door looks unlocked.',b.ab?'Windows are boarded up. Looks abandoned.':NPC.open(b)||!b.hrs?'Lights are on inside.':'Closed right now.'];
  if(b.ec&&!b.ab)lines.push(b.own?'You own this business.':'For sale: $'+Eco.value(b));const c=[];
  if(Biz.can(b))c.push(['Buy business ($'+Eco.value(b)+')',()=>{Biz.buy(b);return null}]);
  if(b.own)c.push(['Manage business',()=>{Dlg.close(true);Eco.ui.open('biz',b);return 0}]);
  if(b.jobs&&b.jobs.length&&!b.ab)c.push(['Ask about jobs',()=>Jobs.workNode(b,null,['Back',()=>null])]);
  const sl=Jobs.main&&Jobs.main.b===b?'main':Jobs.side&&Jobs.side.b===b?'side':null;
  if(sl)c.push([Jobs.shift&&Jobs.shift.slot===sl?'End shift':'Start shift',()=>{if(Jobs.shift&&Jobs.shift.slot===sl)Jobs.end('You ended your shift.');else Jobs.start(sl);return null}]);
  panel('Building',lines.join('\n'),c)},
 poiOpen(B,o){if(B&&B.ab&&o.k!=='fridge')this.poi('abl'+B.x+'_'+B.y,'Abandoned stash',25)},
 relic(){this.col++;toast('🗿 Ancient Relic found! ('+this.col+' collected)');if(this.col===3){Eco.q(500,'Found: collector bonus');toast('Collector bonus! 3 relics: +$500')}if(this.col===6){Eco.q(1500,'Found: collector bonus');toast('MASTER COLLECTOR! 6 relics: +$1500')}},
 shake(o){if(o.dd===Ev.day){toast('Nothing falls. Try again tomorrow.');return}o.dd=Ev.day;const n=1+(NPC.rn()*3|0);if(addItem('apple',n))toast('🍎 '+n+' apple'+(n>1?'s':'')+' fall down!');else toast('Inventory full')},
 sign(o){let best=null,bd=1e9;for(const b of World.blds)if(b.biz&&b.biz!=='bank'||b.biz==='bank'){const d=Math.hypot(b.dx-o.x,b.dy-o.y);if(d>30&&d<bd&&((o.v|0)%2?b.biz==='petrol'||b.biz==='repair':true)){bd=d;best=b}}
  const t=SIGNS[(o.v|0)%SIGNS.length]+(best?'\n\n→ '+bName(best)+': '+Math.round(bd/TS)+' tiles '+Ev.dir(best.dx,best.dy):'');panel('Road Sign',t+'\n\nYou are in: '+locName())},
 reward(o,key,label,cash){if(o.done)return false;this.poi(key,label,cash);return true},
 acts(o){const E=E_,R=R_,once=(f)=>()=>{f()};switch(o.k){
  case'phone':return{n:'Public Phone',a:[E('Use',()=>panel('Public Phone','Dial tone... what do you need?',[['Local news',()=>N(Ev.report(),['OK',()=>null])],['Call a friend',()=>N('"Hey! '+this.story(Ev.day+(o.x|0))+'"',['OK',()=>null])],['Hang up',()=>null]]))]};
  case'gate':return{n:'Gate ('+(o.open?'open':'closed')+')',a:[E(o.open?'Close':'Open',()=>{o.open=!o.open;toast(o.open?'The gate creaks open.':'The gate clicks shut.')})]};
  case'fountain':return{n:'Fountain',a:[E('Drink',()=>{PD.st=Math.min(PD.smax,PD.st+15);toast('Cool water. +15 stamina')}),R('Throw coin ($1)',()=>{if(PD.money<1){toast('No coins');return}PD.money--;o.w=(o.w|0)+1;if(NPC.rn()<.12){PD.money+=25;toast('Your wish comes true! +$25')}else toast('Plink. You make a wish.');if(o.w===10)this.poi('wish'+o.x,'Wishing fountain',60)})]};
  case'statue':return{n:'Statue',a:[E('Read plaque',()=>{panel('Plaque','"In memory of '+['Big Joe','the Unknown Outlaw','Mayor Callahan','Sergeant Rose'][(o.x>>4)%4]+'. They kept this city moving."');this.poi('st'+o.x+'_'+o.y,'Monument',30)})]};
  case'well':return{n:'Old Well',a:[E('Drop a coin ($1)',()=>{if(PD.money<1){toast('No coin');return}PD.money--;toast('A faint splash... and an echo.')}),R('Look inside',()=>{if(o.done){toast('Just darkness and water.');return}o.done=1;this.poi('well'+o.x,'Old well',50);giveLoot(['cash','key','scrap','pills'],'Something glints:')})]};
  case'campfire':return{n:'Campfire',a:[E('Warm up',()=>{if(o.dd===Ev.day){toast('You are already warm.');return}o.dd=Ev.day;PD.hp=Math.min(PD.max,PD.hp+15);PD.st=Math.min(PD.smax,PD.st+20);toast('The fire warms you. +15 HP, +20 stamina');this.poi('camp'+o.x,'Hidden campsite',40)})]};
  case'tent':return{n:'Abandoned Tent',a:[E('Search',()=>{if(o.done){toast('Empty.');return}o.done=1;panel('Tent',this.story(o.x>>3));giveLoot(['food','cash','soda','key','pills'],'Inside:');this.poi('tent'+o.x,'Abandoned tent',35)})]};
  case'glowstone':return{n:'Glowing Stone',a:[E('Touch',()=>{if(o.done){toast('The stone hums quietly.');return}o.done=1;PD.hp=PD.max;PD.st=PD.smax;this.poi('glow'+o.x,'Glowing stone',120);toast('A warm light washes over you. Fully restored.')})]};
  case'tower':return{n:'Lookout Tower',a:[E('Climb up',()=>{panel('Lookout','You can see the whole area from up here.\n\n'+Ev.report());this.poi('tw'+o.x,'Lookout tower',60)})]};
  case'cache':return{n:'Disturbed Earth',a:[E('Dig',()=>{if(o.done){toast('Already dug up.');return}o.done=1;const c=100+(NPC.rn()*200|0);Eco.q(c,'Found: buried cache');toast('You dig up a buried box! +$'+c);if(NPC.rn()<.6&&addItem('relic',1))this.relic();this.poi('cache'+o.x,'Buried cache',0)})]}}
  return null},
 gh(x,y,w,h){for(const g of this.gates)if(!g.o.open&&x<g.r.x+g.r.w&&x+w>g.r.x&&y<g.r.y+g.r.h&&y+h>g.r.y)return true;return false},
 free(x,y,w,h){return !World.hit(x-(w||14)/2,y-(h||14),w||14,h||16)},
 scatter(pred,n,fn,pad){let got=0;for(let i=0;i<n*150&&got<n;i++){const tx=8+(NPC.rn()*(W-16)|0),ty=8+(NPC.rn()*(H-16)|0);if(!pred(World.tileAt(tx,ty),tx,ty))continue;const x=tx*TS+8,y=ty*TS+12;if(!this.free(x,y,pad||18,pad||18))continue;fn(x,y);got++}return got},
 reg(tx,ty){return World.sites[World.region[ty*W+tx]].t},
 gen(){this.reset();const B=World.blds,bz={Shop:['grocery','clothing','hardware','medical','weapons','repair','grocery','dealer','repair'],Store:['grocery','petrol','petrol','hardware'],Diner:['restaurant'],Bank:['bank']};let pet=0;
  for(const b of B){const L=bz[b.n];if(L){b.biz=L[b.sd*L.length|0];if(b.n==='Store'&&pet<3&&b.biz!=='petrol'&&b.sd<.6){b.biz='petrol'}if(b.biz==='petrol')pet++;b.hrs=BIZ[b.biz].h.slice()}
   else if(['House','Cabin','Farmhouse','Apartments'].includes(b.n)){if(b.sd>.82)b.lock=1}
   else if(['Warehouse','Factory'].includes(b.n)){if(b.sd>.5)b.lock=1;b.hrs=null}
   if(['House','Cabin','Farmhouse','Warehouse','Factory','Barn'].includes(b.n)&&b.sd<.09&&!b.biz){b.ab=1;b.lock=1;if(b.kp){b.kp.gone=1}}
   if(['House','Office','Church'].includes(b.n)&&((b.sd*1000|0)%5===0)&&!b.ab)b.sec=1}
  for(const b of B){const hr=b.n==='Bank'?[9,17]:null;if(hr)b.hrs=hr;
   if(b.biz==='petrol'||b.biz==='grocery'||b.biz==='restaurant'){const y=(b.y+b.h+1)*TS+14;for(const dx of(b.biz==='petrol'?[-3,3]:[-2])){const x=(b.x+b.dc+dx)*TS+8;if(this.free(x,y,12,14)&&(b.biz==='petrol'||NPC.rn()<.5)){const t=World.tileAt(x/TS|0,(y-6)/TS|0);if(t!==T.WATER)World.addProp(b.biz==='petrol'?'pump':'vend',x,y,0)}}}
   if(b.n==='Farmhouse'||b.n==='Cabin'){const y=(b.y+b.h+2)*TS+14,x=(b.x+b.dc)*TS+8;if(this.free(x-24,y,64,10)){const g=World.addProp('gate',x,y,0);g.open=false;this.gates.push({o:g,r:{x:x-8,y:y-6,w:16,h:6}});World.addProp('fence',x-16,y,0);World.addProp('fence',x+16,y,0)}}}
  this.scatter((t,x,y)=>(t===T.WALK||t===T.CONC)&&[0,1,4,5].includes(this.reg(x,y)),28,(x,y)=>World.addProp('phone',x,y,0));
  this.scatter((t,x,y)=>(t===T.CONC||t===T.WALK)&&this.reg(x,y)===0,4,(x,y)=>{World.addProp('fountain',x,y,0);World.addProp('statue',x+30,y,0)},26);
  this.scatter((t,x,y)=>(t===T.GRASS||t===T.FIELD)&&this.reg(x,y)===2,10,(x,y)=>World.addProp('statue',x,y,0));
  this.scatter((t,x,y)=>(t===T.FIELD||t===T.GRASS)&&[2,3].includes(this.reg(x,y)),8,(x,y)=>World.addProp('well',x,y,0));
  this.scatter((t,x,y)=>t===T.FOREST,10,(x,y)=>{World.addProp('campfire',x,y,0);World.addProp('tent',x+22,y+2,0)},30);
  this.scatter((t,x,y)=>t===T.FOREST,7,(x,y)=>World.addProp('glowstone',x,y,0),24);
  this.scatter((t,x,y)=>(t===T.GRASS||t===T.FOREST)&&[2,3].includes(this.reg(x,y)),4,(x,y)=>World.addProp('tower',x,y,0),22);
  this.scatter((t,x,y)=>t===T.FOREST||t===T.GRASS,12,(x,y)=>World.addProp('cache',x,y,0),12);
  let rl=this.scatter((t,x,y)=>t===T.FOREST||t===T.GRASS||t===T.DIRT,10,(x,y)=>{const g=World.addGround('relic','Ancient Relic',x,y);g.n=1},14);
  const seen=new Set();for(const a of World.draw.values())for(const o of a){if(seen.has(o))continue;seen.add(o);if((o.k==='oak'||o.k==='small')&&((Math.floor(o.x*7+o.y*13))%9===0)){o.fz=1;o.inter=true;this.fruit++}}
  this.total=this.scatter(()=>false,0,()=>{})}};
/* extra world-state hooks */
{const prev=World.hit;World.hit=function(x,y,w,h){return prev(x,y,w,h)||Disc.gh(x,y,w,h)}}
/* ----- draws ----- */
DR.sign=function(g,o){const x=Math.round(o.x),y=Math.round(o.y),c=['#2a7a4a','#2a5aa0','#6a4a2a'][(o.v|0)%3];sh(g,x,y,6);Q(g,'#888',x-1,y-20,2,20);Q(g,c,x-7,y-24,14,7);Q(g,'#fff',x-5,y-22,10,1);Q(g,'#fff',x-5,y-20,6,1)};
{const oo=DR.oak,os=DR.small,fr=(g,o,t,f)=>{f(g,o,t);if(o.fz&&o.dd!==Ev.day){const x=Math.round(o.x),y=Math.round(o.y);Q(g,'#d33',x-5,y-22,2,2);Q(g,'#d33',x+3,y-26,2,2);Q(g,'#d33',x,y-18,2,2)}};DR.oak=(g,o,t)=>fr(g,o,t,oo);DR.small=(g,o,t)=>fr(g,o,t,os)}
DR.pump=function(g,o){const x=Math.round(o.x),y=Math.round(o.y);sh(g,x,y,10);Q(g,'#222',x-5,y-2,10,2);Q(g,'#c0392b',x-4,y-16,8,14);Q(g,'#fff',x-3,y-14,6,4);Q(g,'#6c6',x-2,y-13,4,2);Q(g,'#333',x+4,y-12,2,8)};
DR.vend=function(g,o){const x=Math.round(o.x),y=Math.round(o.y);sh(g,x,y,12);Q(g,'#2a5aa0',x-6,y-20,12,19);Q(g,'#9ad',x-5,y-18,7,11);Q(g,'#eee',x+3,y-18,2,10);Q(g,'#111',x-4,y-5,8,3);for(let i=0;i<3;i++)Q(g,['#e44','#fc3','#4c4'][i],x-4+i*2,y-16+i*3,2,2)};
DR.phone=function(g,o){const x=Math.round(o.x),y=Math.round(o.y);sh(g,x,y,8);Q(g,'#b22',x-3,y-20,6,19);Q(g,'#9ad',x-2,y-18,4,6);Q(g,'#222',x-2,y-10,4,3);Q(g,'#eee',x-3,y-21,6,2)};
DR.gate=function(g,o){const x=Math.round(o.x),y=Math.round(o.y);Q(g,'#5a3a1e',x-9,y-12,2,12);Q(g,'#5a3a1e',x+7,y-12,2,12);if(o.open){Q(g,'#8a5a2e',x-9,y-10,2,9);Q(g,'#8a5a2e',x+7,y-10,2,9)}else{Q(g,'#8a5a2e',x-7,y-10,14,2);Q(g,'#8a5a2e',x-7,y-5,14,2);Q(g,'#6a4424',x-7,y-10,14,1);Q(g,'#8a5a2e',x-1,y-10,2,9)}};
DR.fountain=function(g,o,t){const x=Math.round(o.x),y=Math.round(o.y);sh(g,x,y,24);Q(g,'#8a8d92',x-11,y-8,22,8);Q(g,'#3a80c8',x-9,y-7,18,5);Q(g,'#8a8d92',x-2,y-14,4,8);const s=Math.sin(t*4)>0?1:0;Q(g,'#9ad',x-1,y-17-s,2,4);Q(g,'#cdf',x-4,y-12,1,2+s);Q(g,'#cdf',x+3,y-12,1,2+s)};
DR.statue=function(g,o){const x=Math.round(o.x),y=Math.round(o.y);sh(g,x,y,10);Q(g,'#777',x-5,y-5,10,5);Q(g,'#999',x-4,y-9,8,4);Q(g,'#8a8f94',x-2,y-22,4,13);Q(g,'#aab',x-3,y-27,6,5);Q(g,'#8a8f94',x-6,y-20,4,2);Q(g,'#8a8f94',x+2,y-20,4,2)};
DR.well=function(g,o){const x=Math.round(o.x),y=Math.round(o.y);sh(g,x,y,12);Q(g,'#7a7a7a',x-6,y-8,12,8);Q(g,'#222',x-4,y-9,8,3);Q(g,'#5a3a1e',x-6,y-20,2,12);Q(g,'#5a3a1e',x+4,y-20,2,12);Q(g,'#8a3a2a',x-7,y-23,14,4)};
DR.campfire=function(g,o,t){const x=Math.round(o.x),y=Math.round(o.y),f=Math.sin(t*12+o.x)>0?1:0;sh(g,x,y,10);Q(g,'#777',x-5,y-2,10,2);Q(g,'#4a2e16',x-4,y-4,8,2);Q(g,'#f80',x-3,y-9-f,6,6);Q(g,'#fd3',x-2,y-8-f,4,4);if(Env.night>.2){g.fillStyle='rgba(255,160,40,.18)';g.beginPath();g.arc(x,y-6,22+f*2,0,6.3);g.fill()}};
DR.tent=function(g,o){const x=Math.round(o.x),y=Math.round(o.y);sh(g,x,y,18);for(let i=0;i<9;i++){Q(g,i%2?'#b5532a':'#c9683a',x-9+i,y-2-i*1.5,18-i*2,2+0)}Q(g,'#3a2616',x-2,y-8,4,8)};
DR.glowstone=function(g,o,t){const x=Math.round(o.x),y=Math.round(o.y),p=.5+.5*Math.sin(t*2+o.x);g.fillStyle='rgba(120,255,220,'+(.1+.12*p+Env.night*.12)+')';g.beginPath();g.arc(x,y-8,16+p*4,0,6.3);g.fill();Q(g,'#556',x-4,y-14,8,14);Q(g,'#6ff',x-2,y-12,4,10);Q(g,'#cff',x-1,y-11,1,5)};
DR.tower=function(g,o){const x=Math.round(o.x),y=Math.round(o.y);sh(g,x,y,18);Q(g,'#5a3a1e',x-8,y-30,2,30);Q(g,'#5a3a1e',x+6,y-30,2,30);Q(g,'#6a4424',x-8,y-16,16,2);Q(g,'#8a5a2e',x-9,y-34,18,5);Q(g,'#a0522d',x-7,y-40,14,6)};
DR.cache=function(g,o){if(o.done)return;const x=Math.round(o.x),y=Math.round(o.y);Q(g,'#6a5030',x-5,y-3,10,3);Q(g,'#7a6040',x-3,y-5,6,3)};
