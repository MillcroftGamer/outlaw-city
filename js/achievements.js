'use strict';
/* ===== ACHIEVEMENTS: tiers, categories, rewards, unlock banner, menu and statistics.
   It grows the game's own list (Jobs.ACH) and keeps unlocks where they always were (Jobs.ach = id: day+1, saved).
   Extra counters the game did not keep are in ACS.S. ===== */
const ACS={S:null};
const ACH_TIERS=[['Bronze','#d08a4a','🥉'],['Silver','#c8d0da','🥈'],['Gold','#ffd23f','🥇'],['Platinum','#7fe0e8','💠'],['Legendary','#e58bff','👑']];
const ACH_CATS=[['story','📖','Story'],['explore','🧭','Exploration'],['col','🏺','Collectables'],['veh','🚗','Vehicles'],['eco','💰','Economy'],['work','💼','Work'],['social','🤝','Social'],['rep','🏙','Reputation'],['fac','🚩','Factions'],['act','🎣','Activities'],['gen','⭐','General']];

/* reward clothes: only achievements give these, shops never sell them */
cl('ach_cap','head','Explorer Hat','brim',['#3f6b4a','#d8c060'],0,'r','Awarded for seeing much of the city.',{ach:1});
cl('ach_driver','jacket','Racing Jacket','zip',['#b01e2e','#f2f4f6'],0,'r','Awarded to proven drivers.',{ach:1});
cl('ach_scarf','acc','Gold Scarf','scarf',['#e0b020','#fff1b0'],0,'r','Awarded for being good with people.',{ach:1});
cl('ach_tee','top','Story Jersey','stripe',['#3a2a6a','#ffd23f'],0,'r','Awarded for seeing the story through a chapter or three.',{ach:1});
cl('ach_coat','jacket','Legend Coat','coat',['#f2efe6','#d8a820'],0,'r','A white and gold coat. The city knows who wears it.',{ach:1});
cl('ach_top','head','Golden Top Hat','tall',['#d8a820','#5a1a2a'],0,'r','For a true fortune.',{ach:1});
cl('ach_shades','acc','Gold Shades','shades',['#c89a10'],0,'r','Awarded to sharp-eyed finders.',{ach:1});

const Ach={t:0,queue:[],showing:false,view:'ach',sort:'cat',
 fresh(){return{drove:{},bought:0,fuel:0,wash:0,craft:0,escaped:0,districts:{},roadDist:0,stormDist:0,night:0,dressed:0,recent:[],title:''}},
 S(){return ACS.S||(ACS.S=this.fresh())},
 n(o){return Object.keys(o||{}).length},
 /* ---------- what the existing systems know ---------- */
 story(){return Story.S?Story.S.done.length:0},
 act(a){return Story.S&&Story.S['act'+a]?1:0},
 sides(kind){const d=(SQ.S&&SQ.S.done)||[];return SQD.filter(q=>(q.fac?'f':q.chr?'c':'s')===kind&&d.includes(q.id)).length},
 districts(){const v=Object.assign({},this.S().districts);try{const d=SR.S().d;for(const i in d)if(d[i].fam>0)v[i]=1}catch(e){}return this.n(v)},
 found(prefix){return Object.keys(Disc.found).filter(k=>prefix.test(k)).length},
 cars(){return Own.list().length},
 bought(){return Math.max(this.S().bought,Own.list().filter(c=>c.paid>0).length)},
 spoken(){return NPC.all.filter(d=>d.mem&&d.mem.met>0).length},
 friends(){return NPC.all.filter(d=>d.mem&&d.mem.met>0&&d.lik>=40).length},
 reps(){const L=World.sites.map((s,i)=>SR.level(i)),c=a=>L.filter(l=>a.includes(l)).length;return{known:c(['Recognised','Known','Respected','Popular']),name:c(['Known','Respected','Popular']),resp:c(['Respected','Popular']),pop:c(['Popular']),dark:c(['Hated','Feared'])}},
 facRank(){const m=Fac.S&&Fac.S.mem;return m?Math.max(-1,...Object.values(m).map(x=>x.rank)):-1},
 facJobs(){const d=Fac.S&&Fac.S.done;return d?Object.values(d).reduce((a,x)=>a+(+x||0),0):0},
 facAllies(){return Fac.on&&Fac.S?Object.keys(Fac.F).filter(id=>Fac.eff(id)>=50).length:0},
 parks(){return Parks.S()},
 fish(){return Docks.stat()},
 rareGot(r){return COL_ALL.some(q=>q.r>=r&&Collect.got(q.id))?1:0},

 /* ---------- the list ---------- */
 list:null,
 build(){const L=[],
  /* an achievement the game already had: keeps its id, name, test and money */
  old=(id,cat,tier,prog,rw)=>{const a=Jobs.ACH.find(x=>x[0]===id);if(a)L.push({id,cat,tier,n:a[1],d:a[2],test:a[3],prog,rw:Object.assign({cash:Math.round(a[4]*.5)},rw)})},
  add=(id,cat,tier,n,d,prog,rw,secret)=>L.push({id,cat,tier,n,d,prog,rw:rw||{},secret:!!secret}),
  flag=f=>()=>[f()?1:0,1];
  /* story */
  add('st_first','story',0,'First Steps','Complete your first story mission',()=>[this.story(),1],{cash:50});
  add('st_est','story',1,'Getting Established','Finish Chapter 1',flag(()=>this.act(1)),{cash:150});
  add('st_city','story',1,'Getting Involved','Finish Chapter 2',flag(()=>this.act(2)),{cash:200});
  add('st_big','story',2,'The Bigger Picture','Finish Chapter 3',flag(()=>this.act(3)),{cash:400,cloth:'ach_tee'});
  add('st_fight','story',3,'Fighting Back','Finish Chapter 4',flag(()=>this.act(4)),{cash:750});
  add('st_end','story',4,'The Final Chapter','Finish the whole story',flag(()=>this.act(5)),{cash:2500,title:'Legend of Outlaw City',cloth:'ach_coat'});
  add('st_side5','story',1,'Side Tracked','Complete 5 side quests',()=>[this.sides('s'),5],{cash:150});
  add('st_side20','story',3,'No Stone Unturned','Complete all 20 side quests',()=>[this.sides('s'),20],{cash:900,title:'Problem Solver'});
  add('st_char','story',2,'Personal Matters','Complete 5 character missions',()=>[this.sides('c'),5],{cash:400});
  /* exploration */
  add('ex_new','explore',0,'New Arrival','Visit 2 different districts',()=>[this.districts(),2],{cash:25});
  add('ex_10','explore',1,'Wanderer','Visit 16 districts',()=>[this.districts(),16],{cash:150});
  add('ex_32','explore',2,'Well Travelled','Visit 32 districts',()=>[this.districts(),32],{cash:350,cloth:'ach_cap'});
  add('ex_all','explore',3,'City Explorer','Visit every district',()=>[this.districts(),World.sites.length],{cash:1000,title:'City Explorer'});
  add('ex_disc','explore',0,'Curious','Make your first discovery',()=>[Disc.n,1],{cash:25});
  add('ex_tour','explore',2,'Tourist','Discover 10 places of interest',()=>[Disc.n,10],{cash:300,title:'Tourist'});
  add('ex_50','explore',3,'Cartographer','Discover 50 places of interest',()=>[Disc.n,50],{cash:900,title:'Cartographer'});
  /* collectables */
  old('col_first','col',0,()=>[Collect.count(),1]);
  old('col_10','col',1,()=>[Collect.count(),10]);
  old('col_25','col',2,()=>[Collect.count(),25]);
  old('col_rare','col',1,flag(()=>this.rareGot(2)));
  old('col_treasure','col',3,()=>[Collect.count('treasure'),Collect.total('treasure')],{cloth:'ach_shades'});
  old('col_all','col',4,()=>[Collect.count(),Collect.total()],{title:'Curator'});
  /* vehicles */
  add('veh_drive','veh',0,'Behind the Wheel','Drive a vehicle',()=>[this.n(this.S().drove),1],{cash:25});
  add('veh_buy','veh',0,'First Ride','Buy your first vehicle',()=>[this.bought(),1],{cash:100});
  add('veh_fuel','veh',0,'Fuelled Up','Refuel at a fuel station',()=>[this.S().fuel,1],{cash:25});
  add('veh_wash','veh',0,'Squeaky Clean','Use a car wash',()=>[this.S().wash,1],{cash:25});
  add('veh_var','veh',1,'Variety Driver','Drive 5 different kinds of vehicle',()=>[this.n(this.S().drove),5],{cash:150});
  add('veh_var10','veh',2,'Anything With Wheels','Drive 10 different kinds of vehicle',()=>[this.n(this.S().drove),Math.min(10,VT.length)],{cash:400,cloth:'ach_driver'});
  add('veh_own3','veh',2,'Three Car Garage','Own 3 vehicles',()=>[this.cars(),3],{cash:300});
  add('veh_own5','veh',3,'Car Collection','Own 5 vehicles',()=>[this.cars(),5],{cash:750,title:'Collector of Cars'});
  add('veh_road','veh',1,'Road Trip','Travel 2,000 tiles in vehicles',()=>[this.S().roadDist|0,2000],{cash:150});
  add('veh_road2','veh',3,'Long Haul','Travel 25,000 tiles in vehicles',()=>[this.S().roadDist|0,25000],{cash:900,title:'Road Legend'});
  /* economy */
  add('ec_first','eco',0,'First Earnings','Earn $100',()=>[Eco.earned|0,100],{cash:25});
  add('ec_spend','eco',0,'Out and About','Spend $500',()=>[Eco.spent|0,500],{cash:25});
  add('ec_big','eco',2,'Big Spender','Spend $25,000',()=>[Eco.spent|0,25000],{cash:400,title:'Big Spender'});
  old('sav','eco',1,()=>[PD.bank,5000]);
  old('rich','eco',2,()=>[PD.bank+PD.money,25000]);
  add('ec_100k','eco',3,'Loaded','Hold $100,000 in cash and bank',()=>[PD.bank+PD.money,100000],{title:'Tycoon'});
  add('ec_mil','eco',4,'Millionaire','Hold $1,000,000 in cash and bank',()=>[PD.bank+PD.money,1000000],{title:'Millionaire',cloth:'ach_top'});
  old('own','eco',1,flag(()=>World.blds.some(b=>b.own)));
  old('own3','eco',2,()=>[World.blds.filter(b=>b.own).length,3]);
  add('ec_own10','eco',4,'Empire','Own 10 businesses',()=>[World.blds.filter(b=>b.own).length,10],{cash:2500,title:'Mogul'});
  /* work */
  old('first','work',0,flag(()=>Jobs.st.earned>0||Jobs.st.tasks>0));
  old('t10','work',0,()=>[Jobs.st.tasks,10]);
  old('t50','work',1,()=>[Jobs.st.tasks,50]);
  add('wk_100','work',2,'Century','Complete 100 tasks',()=>[Jobs.st.tasks,100],{cash:250});
  old('t200','work',3,()=>[Jobs.st.tasks,200]);
  add('wk_1000','work',4,'Career Legend','Complete 1,000 tasks',()=>[Jobs.st.tasks,1000],{cash:2500,title:'Career Legend'});
  add('wk_shift','work',0,'Clocked Off','Finish a work shift',()=>[Jobs.st.shifts|0,1],{cash:25});
  add('wk_shift25','work',2,'Reliable','Finish 25 work shifts',()=>[Jobs.st.shifts|0,25],{cash:400});
  old('l3','work',1,()=>[Math.max(0,...Object.keys(Jobs.xp).map(k=>Jobs.lvl(k))),3]);
  old('l5','work',3,()=>[Math.max(0,...Object.keys(Jobs.xp).map(k=>Jobs.lvl(k))),5]);
  old('c4','work',2,()=>[Jobs.career(),4]);
  old('e1k','work',1,()=>[Jobs.st.earned,1000]);
  old('e10k','work',3,()=>[Jobs.st.earned,10000]);
  old('jack','work',2,()=>[this.n(Jobs.st.kinds),5]);
  old('d25','work',2,()=>[Jobs.st.deliv,25]);
  old('f20','work',2,()=>[Jobs.st.fares,20]);
  /* social */
  add('so_hi','social',0,'Hello There','Speak to someone',()=>[this.spoken(),1],{cash:25});
  add('so_25','social',1,'People Person','Speak to 25 different people',()=>[this.spoken(),25],{cash:150});
  add('so_100','social',3,'Everyone Knows You','Speak to 100 different people',()=>[this.spoken(),100],{cash:800,title:'Chatterbox'});
  add('so_fr','social',1,'Making Friends','Become good friends with someone',()=>[this.friends(),1],{cash:100});
  add('so_fr10','social',3,'Inner Circle','Have 10 good friends',()=>[this.friends(),10],{cash:800,cloth:'ach_scarf'});
  /* reputation (district street reputation) */
  add('rp_known','rep',0,'Seen Around','Be recognised in a district',()=>[this.reps().known,1],{cash:50});
  add('rp_face','rep',2,'Familiar Face','Be recognised in 3 districts',()=>[this.reps().known,3],{cash:300});
  add('rp_name','rep',1,'Name on the Street','Become Known in a district',()=>[this.reps().name,1],{cash:150});
  add('rp_resp','rep',2,'Respected','Be Respected in a district',()=>[this.reps().resp,1],{cash:350});
  add('rp_pop','rep',3,'Local Favourite','Be Popular in a district',()=>[this.reps().pop,1],{cash:800,title:'Local Favourite'});
  add('rp_pop5','rep',4,'Hero of the City','Be Popular in 5 districts',()=>[this.reps().pop,5],{cash:2500,title:'Hero of the City'});
  add('rp_dark','rep',2,'Dreaded Name','Be Hated or Feared in a district',()=>[this.reps().dark,1],{title:'Menace'});
  /* factions */
  add('fa_join','fac',0,'Picking a Side','Join a faction',flag(()=>this.facRank()>=0),{cash:50});
  add('fa_job','fac',0,'First Job for Them','Complete a faction mission',()=>[this.facJobs(),1],{cash:75});
  add('fa_job10','fac',2,'Trusted Hand','Complete 10 faction missions',()=>[this.facJobs(),10],{cash:400});
  add('fa_rank','fac',2,'Moving Up','Reach the third rank in a faction',()=>[this.facRank()+1,3],{cash:400});
  add('fa_top','fac',3,'Top Rank','Reach the highest rank in a faction',()=>[this.facRank()+1,4],{cash:900,title:'Right Hand'});
  add('fa_ally','fac',2,'Friends in High Places','Stand well (+50) with 3 factions',()=>[this.facAllies(),3],{cash:400});
  /* activities */
  add('ac_fish','act',0,'First Catch','Catch a fish',()=>[this.fish().n,1],{cash:25});
  add('ac_fish25','act',1,'Angler','Catch 25 fish',()=>[this.fish().n,25],{cash:150});
  add('ac_species','act',3,'Master Angler','Catch every species of fish',()=>[this.n(this.fish().sp),FISH.length],{cash:900,title:'Master Angler'});
  add('ac_lap','act',0,'Warm Up','Jog a lap of a park',()=>[this.parks().laps,1],{cash:25});
  add('ac_lap20','act',2,'Runner','Jog 20 park laps',()=>[this.parks().laps,20],{cash:300});
  add('ac_fed','act',1,'Feeding Time','Feed the birds 10 times',()=>[this.parks().fed,10],{cash:100});
  add('ac_craft','act',0,'Handmade','Craft something',()=>[this.S().craft,1],{cash:25});
  add('ac_craft25','act',2,'Craftsman','Craft 25 things',()=>[this.S().craft,25],{cash:300});
  /* general */
  add('ge_hour','gen',0,'Settling In','Play for 1 hour',()=>[Math.floor(PD.stats.time/60),60],{cash:50});
  add('ge_10h','gen',3,'Part of the Furniture','Play for 10 hours',()=>[Math.floor(PD.stats.time/60),600],{cash:900});
  add('ge_week','gen',1,'One Week In','Reach day 8',()=>[Ev.day+1,8],{cash:150});
  add('ge_month','gen',2,'Old Timer','Reach day 31',()=>[Ev.day+1,31],{cash:400});
  add('ge_walk','gen',1,'On Your Way','Travel 5,000 tiles in total',()=>[PD.stats.dist|0,5000],{cash:100});
  add('ge_half','gen',2,'Halfway There','Unlock half of all achievements',()=>[this.count(),Math.ceil(this.list.length/2)],{cash:500,title:'Achiever'});
  /* secrets */
  add('se_room','explore',2,'Behind the Wall','Find a secret room',()=>[this.found(/^sec/),1],{cash:300},true);
  add('se_glow','explore',1,'Warm Light','Touch a glowing stone',()=>[this.found(/^glow/),1],{cash:150},true);
  add('se_leg','col',3,'One of a Kind','Find a legendary collectable',flag(()=>this.rareGot(4)),{cash:600},true);
  add('se_sword','act',3,'The Big One','Land a swordfish',()=>[(this.fish().sp.swordfish)|0,1],{cash:500,title:'Sea Wolf'},true);
  add('se_storm','gen',1,'Storm Walker','Walk 100 tiles through a thunderstorm',()=>[this.S().stormDist|0,100],{cash:200},true);
  add('se_night','gen',0,'Night Owl','Be out walking at 3 in the morning',flag(()=>this.S().night),{cash:75},true);
  add('se_dress','social',1,'Dressed to Impress','Wear a top hat, black blazer and black trousers together',flag(()=>this.S().dressed),{cash:100,title:'Gentleman of Leisure'},true);
  add('se_escape','gen',2,'Over the Fence','Escape from prison',flag(()=>this.S().escaped),{title:'Escape Artist'},true);
  this.list=L},

 /* ---------- unlocking ---------- */
 count(){return this.list.filter(a=>Jobs.ach[a.id]).length},
 done(a){try{if(a.test)return!!a.test();const p=a.prog();return p[1]>0&&p[0]>=p[1]}catch(e){return false}},
 check(){if(!this.list)return;const got=[];
  for(const a of this.list){if(Jobs.ach[a.id]||!this.done(a))continue;Jobs.ach[a.id]=Ev.day+1;this.give(a);got.push(a)}
  if(!got.length)return;const S=this.S();for(const a of got)S.recent.unshift(a.id);S.recent=S.recent.slice(0,8);
  /* a long save catching up gets one summary, not a wall of banners */
  if(got.length>3)this.queue.push({many:got.length,cash:got.reduce((t,a)=>t+(a.rw.cash||0),0)});else this.queue.push(...got);
  this.pop()},
 give(a){const r=a.rw;if(r.cash)Eco.q(r.cash,'Achievement: '+a.n);if(r.cloth)Wardrobe.note(r.cloth,true)},
 rewText(r){const o=[];if(r.cash)o.push('$'+r.cash.toLocaleString());if(r.cloth&&CLO[r.cloth])o.push(CLO[r.cloth].n);if(r.title)o.push('Title “'+r.title+'”');return o.join(' · ')||'Bragging rights'},
 /* titles come from whatever is unlocked, so they cannot be lost or claimed twice */
 titles(){return this.list.filter(a=>a.rw.title&&Jobs.ach[a.id]).map(a=>a.rw.title)},

 /* ---------- banner + chime ---------- */
 pop(){if(this.showing||!this.queue.length)return;const a=this.queue.shift();this.showing=true;
  let d=$('achpop');if(!d){d=document.createElement('div');d.id='achpop';document.body.appendChild(d)}
  const t=a.many?ACH_TIERS[2]:ACH_TIERS[a.tier];d.style.setProperty('--t',t[1]);d.className=!a.many&&a.tier>=3?'big':'';
  d.innerHTML=a.many?'<i>🏆</i><div><small>ACHIEVEMENTS</small><b>'+a.many+' achievements unlocked</b><em>'+(a.cash?'Rewards: $'+a.cash.toLocaleString()+' and more':'See the Achievements page')+'</em></div>':
   '<i>'+t[2]+'</i><div><small>'+t[0].toUpperCase()+' ACHIEVEMENT'+(a.secret?' · SECRET':'')+'</small><b>'+a.n+'</b><span>'+a.d+'</span><em>'+this.rewText(a.rw)+'</em></div>';
  d.style.display='flex';try{this.chime(a.many?2:a.tier)}catch(e){}
  setTimeout(()=>{d.style.display='none';this.showing=false;this.pop()},4500)},
 chime(tier){if(!Cfg.vol||!Sfx.level('achieve')||!Mus.init())return;const a=Mus.ac;if(a.state!=='running')return;
  const out=Sfx.output(a,'achieve'),notes=[523,659,784,1047,1319].slice(0,3+Math.min(2,tier>>1));
  notes.forEach((hz,i)=>{const o=a.createOscillator(),g=a.createGain(),t=a.currentTime+i*.09;o.type='triangle';o.frequency.value=hz;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.18*Cfg.vol,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+.45);o.connect(g);g.connect(out);o.start(t);o.stop(t+.5)})},

 /* ---------- counters sampled while playing ---------- */
 last:null,
 sample(){const S=this.S(),d=PD.stats.dist,moved=this.last==null?0:Math.max(0,Math.min(200,d-this.last));this.last=d;
  try{S.districts[SR.here()]=1}catch(e){}
  if(Pl.veh)S.roadDist+=moved;
  else if(!Pl.in){if(Weather.thunder()>0)S.stormDist+=moved;if(moved>0&&Env.t>=3&&Env.t<4)S.night=1}
  try{const w=Wardrobe.S().worn;if(w.head==='tophat'&&w.jacket==='blazer'&&w.legs==='trousers_black')S.dressed=1}catch(e){}},

 /* ---------- the page ---------- */
 stats(){const s=PD.stats,m=Math.floor(s.time/60);return[
  ['Distance travelled',Math.round(s.dist).toLocaleString()+' tiles'],['… of that in vehicles',Math.round(this.S().roadDist).toLocaleString()+' tiles'],
  ['Money earned','$'+Math.round(Eco.earned).toLocaleString()],['Money spent','$'+Math.round(Eco.spent).toLocaleString()],
  ['Work tasks completed',Jobs.st.tasks.toLocaleString()],['Work shifts finished',(Jobs.st.shifts|0).toLocaleString()],['Side quests completed',this.sides('s')+' / 20'],
  ['Story missions completed',this.story()+' / '+Story.ML.length],['Vehicles owned',this.cars()],['Kinds of vehicle driven',this.n(this.S().drove)],
  ['Districts visited',this.districts()+' / '+World.sites.length],['Places discovered',Disc.n],['People spoken to',this.spoken()],['Collectables found',Collect.count()+' / '+Collect.total()],
  ['Fish caught',this.fish().n],['Time played',(m/60|0)+'h '+(m%60)+'m']]},
 draw(){const B=$('achb'),keep=B.scrollTop,el=(tag,cls,html,p=B)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;p.appendChild(e);return e},
   bar=(a,b,c)=>'<div class="colbar"><i style="width:'+(b>0?Math.min(100,a/b*100):0)+'%;background:'+c+'"></i></div>',
   btns=(p,list,cur,set)=>{const r=el('div','achbtns',null,p);for(const[v,t]of list){const b=el('button',v===cur?'on':'',t,r);b.onclick=()=>{set(v);this.draw()}}};
  B.innerHTML='';btns(B,[['ach','🏆 Achievements'],['stats','📊 Statistics']],this.view,v=>{this.view=v;B.scrollTop=0});
  if(this.view==='stats'){const g=el('div','achstats');for(const[k,v]of this.stats())el('div','','<span>'+k+'</span><b>'+v+'</b>',g);el('p','sm','Vehicle distance, vehicle kinds and similar extra counters start from version 1.1.15.');return}
  const L=this.list,n=this.count(),T=L.length,S=this.S();
  el('div','colrow','<b>Overall completion: '+Math.floor(n/T*100)+'%</b><span>'+n+' unlocked · '+(T-n)+' locked · '+T+' total</span>'+bar(n,T,'#ffd23f'));
  el('div','achtiers',ACH_TIERS.map((t,i)=>{const l=L.filter(a=>a.tier===i);return'<span style="color:'+t[1]+'">'+t[2]+' '+t[0]+' <b>'+l.filter(a=>Jobs.ach[a.id]).length+'/'+l.length+'</b></span>'}).join(''));
  const titles=this.titles();
  if(titles.length){const r=el('label','achtitle','Title: '),s=el('select','',null,r);for(const[v,t]of[['','No title']].concat(titles.map(x=>[x,x]))){const o=el('option','',t,s);o.value=v}s.value=S.title;s.onchange=()=>{S.title=s.value}}
  const recent=S.recent.map(id=>L.find(a=>a.id===id)).filter(a=>a&&Jobs.ach[a.id]).slice(0,5);
  if(recent.length)el('p','sm','<b>Recently unlocked:</b> '+recent.map(a=>ACH_TIERS[a.tier][2]+' '+a.n).join(' · '));
  btns(B,[['cat','By category'],['tier','By difficulty'],['state','By status']],this.sort,v=>this.sort=v);
  const card=a=>{const day=Jobs.ach[a.id],t=ACH_TIERS[a.tier],hide=a.secret&&!day;let p=null;if(!day&&!hide)try{p=a.prog()}catch(e){}
    const c=el('div','colrow achrow'+(day?' done':''),'<b>'+(day?t[2]:'🔒')+' '+(hide?'Secret achievement':a.n)+'</b><span>'+(day?'Unlocked day '+day:p?Math.floor(Math.min(1,p[0]/p[1]||0)*100)+'%':'Locked')+'</span>'+
     '<small><em>'+t[0]+'</em> · '+(hide?'Keep exploring the city to reveal it.':a.d+(p&&p[1]>1?' · '+Math.floor(Math.min(p[0],p[1])).toLocaleString()+' / '+p[1].toLocaleString():''))+'</small>'+
     (hide?'':'<small class="rw">🎁 '+this.rewText(a.rw)+'</small>')+(p?bar(p[0],p[1],t[1]):''));c.style.setProperty('--t',t[1])},
   group=(title,list)=>{if(!list.length)return;el('h3',null,title+' <small>'+list.filter(a=>Jobs.ach[a.id]).length+' / '+list.length+'</small>');list.forEach(card)},
   byTier=(a,b)=>a.tier-b.tier;
  if(this.sort==='tier')ACH_TIERS.forEach((t,i)=>group(t[2]+' '+t[0],L.filter(a=>a.tier===i)));
  else if(this.sort==='state'){group('✅ Unlocked',L.filter(a=>Jobs.ach[a.id]).sort(byTier));group('🔒 Locked',L.filter(a=>!Jobs.ach[a.id]).sort(byTier))}
  else for(const[k,ic,name]of ACH_CATS)group(ic+' '+name,L.filter(a=>a.cat===k).sort(byTier));
  B.scrollTop=keep}};
Ach.build();

/* one path for unlocking: the game's own calls (work, business, collecting) now check everything */
Jobs.chk=function(){Ach.check()};
/* clothes that are rewards are never stocked by shops */
{const os=Wardrobe.stock;Wardrobe.stock=function(b){return os.call(this,b).filter(c=>!c.ach)}}
/* ---- counters for things the game did not count ---- */
{const o=Veh.enter;Veh.enter=function(v){const r=o.apply(this,arguments);try{if(Pl.veh===v)Ach.S().drove[this.t(v).n]=1}catch(e){}return r}}
{const o=Dealer.buy;Dealer.buy=function(){const n=Own.list().length,r=o.apply(this,arguments);if(Own.list().length>n)Ach.S().bought++;return r}}
{const o=Fuel.buy;Fuel.buy=function(){const r=o.apply(this,arguments);if(r)Ach.S().fuel++;return r}}
{const o=CW.wash;CW.wash=function(){const r=o.apply(this,arguments);if(r)Ach.S().wash++;return r}}
{const o=Surv.finish;Surv.finish=function(){const x=this.xp,r=o.apply(this,arguments);if(this.xp>x)Ach.S().craft++;return r}}
{const o=Jail.add;Jail.add=function(k){if(k==='escape')Ach.S().escaped=1;return o.apply(this,arguments)}}
{const og=genWorld;genWorld=function(){ACS.S=Ach.fresh();Ach.last=null;Ach.queue=[];Ach.view='ach';return og.apply(this,arguments)}}
Save.ROOTS.push(['Ach',()=>ACS.S]);
/* check while playing */
{const ou=Legal.update;Legal.update=function(dt){Ach.t+=dt;if(Ach.t>2){Ach.t=0;try{Ach.sample();Ach.check()}catch(e){console.warn('achievements',e)}}return ou.apply(this,arguments)}}
/* ---- sound slider, screen, pause menu, character screen ---- */
Sfx.groups['Rain & world'].achieve='Achievement unlocked';if(!Number.isFinite(Cfg.effectVol.achieve))Cfg.effectVol.achieve=1;
{const o=Sfx.preview;Sfx.preview=function(k){if(k!=='achieve')return o.apply(this,arguments);if(!Cfg.vol||!this.level(k)){toast('Turn up the volume to test.');return}Mus.init();Mus.ac.resume();setTimeout(()=>Ach.chime(4),60)}}
{const os=UIP.onShow;UIP.onShow=function(n){if(n==='ach')Ach.draw();return os.apply(this,arguments)}}
$('bAchC').onclick=()=>show('pause');
{const op=UIP.pause;UIP.pause=function(){op.apply(this,arguments);const m=$('pmenu'),b=document.createElement('button');b.innerHTML='<span>🏆</span>Achievements';b.onclick=()=>show('ach');m.insertBefore(b,[...m.children].find(c=>c.textContent.includes('Settings'))||null)}}
{const od=drawStat;drawStat=function(){od.apply(this,arguments);try{const g=$('sbody').querySelector('.cg');if(!g)return;const d=document.createElement('div');d.className='card';
  d.innerHTML='<h3>🏆 Achievements</h3><div class="row"><span>Unlocked</span><b>'+Ach.count()+' / '+Ach.list.length+'</b></div><div class="row"><span>Title</span><b>'+(Ach.S().title||'None')+'</b></div>';g.insertBefore(d,g.children[1]||null)}catch(e){}}}
