'use strict';
/* ===== COLLECTABLES: sixty things hidden around the city (and inside abandoned buildings) =====
   Items are placed after the world is built, using only hash() (never the world's random generator), so older saves load
   unchanged and a seed always hides them in the same spots. Only what the player has done is saved (COLS.S). Every outdoor spot
   is checked to be reachable on foot from the spawn point. The ten Ancient Relics that were already in the game are one of the sets. */
const RAR=[{n:'Common',c:'#b8c0cc'},{n:'Uncommon',c:'#5fd18a'},{n:'Rare',c:'#4aa8ff'},{n:'Epic',c:'#c27bff'},{n:'Legendary',c:'#ffb020'}];
const COL_CATS=[
 {id:'card',n:'Trading Cards',i:'🃏',one:'A trading card',d:'Printed cards of the faces, places and nights the city talks about.'},
 {id:'coin',n:'Vintage Coins',i:'🪙',one:'An old coin',d:'Coins minted before the city had a name on the map.'},
 {id:'souv',n:'City Souvenirs',i:'🎁',one:'A souvenir',d:'Little keepsakes from the districts and landmarks.'},
 {id:'rare',n:'Rare Objects',i:'💎',one:'A strange object',d:'Things that have no good reason to be where they are.'},
 {id:'photo',n:'Photographs',i:'📷',one:'A photograph',d:'Moments somebody thought were worth keeping.'},
 {id:'treasure',n:'Hidden Treasures',i:'👑',one:'Something precious',d:'The finds people in this city only whisper about.'},
 {id:'relic',n:'Ancient Relics',i:'🗿',one:'An ancient relic',d:'Carved stones left out in the wild places.'}];
/* [category, name, rarity 0-4, kind of place, description] */
const COL_DATA=[
 ['card','Maya, the Organiser',0,'park','Card #1. "Somebody has to keep the lights on for this neighbourhood."'],
 ['card','Gus Behind the Counter',0,'shop','Card #2. Knows what you want before you order it, and what you owe.'],
 ['card','Rosa of the Corner Shop',0,'shop','Card #3. Gives credit to nobody, except nearly everybody.'],
 ['card','Noah on the Move',0,'stop','Card #4. Always halfway to somewhere else.'],
 ['card','Detective Cross',1,'parking','Card #5. Reads a room the way other people read a menu.'],
 ['card','The Night Bus Driver',0,'stop','Card #6. Has seen everything from the front seat and mentioned none of it.'],
 ['card','Pigeon Yard',0,'play','Card #7, Places series. The birds are not included.'],
 ['card','Central Gardens',0,'park','Card #8, Places series. Printed the spring the fountain first ran.'],
 ['card','The Great Blackout',1,'alley','Card #9, Events series. One whole night by candlelight.'],
 ['card','Founders Day Parade',1,'shop','Card #10, Events series. Three floats and a marching band of five.'],
 ['card','The Ashfall Crown',2,'alley','Card #11, foil. Handed out by the Kings to people they liked.'],
 ['card','The City at Midnight',3,'aband','Card #12, the holographic chase card. Collectors swear only fifty were printed.'],
 ['coin','Copper Halfpenny',0,'play','Green with age and worn almost smooth.'],
 ['coin','Tramway Token',0,'stop','Good for one ride on a tram line that was torn up long ago.'],
 ['coin','Arcade Brass',0,'shop','"NO CASH VALUE." That was before it got old.'],
 ['coin','Mill Worker\'s Shilling',1,'alley','Part of a week\'s wages from the first mill.'],
 ['coin','Ferry Penny',1,'dock','Paid to cross the water before there were bridges.'],
 ['coin','Silver Jubilee Crown',1,'landmark','Struck for a celebration the whole town turned out for.'],
 ['coin','Misprinted Dollar',2,'parking','Stamped off-centre. The mistake is what makes it valuable.'],
 ['coin','Smuggler\'s Doubloon',2,'dock','Gold, heavy, and definitely never declared.'],
 ['coin','Mayor\'s Proof Coin',3,'aband','One of a presentation set that went missing from the town hall.'],
 ['coin','The First Coin of Outlaw City',4,'corner','Number 0001. The city\'s founding coin, lost the day it was struck.'],
 ['souv','Snow Globe Fountain',0,'park','Shake it and the plaza gets a blizzard.'],
 ['souv','Lookout Tower Keyring',0,'landmark','"I CLIMBED IT!" in chipped red letters.'],
 ['souv','Market Square Mug',0,'shop','Holds about half a proper cup.'],
 ['souv','Harbour Bell',1,'dock','A tiny brass bell from the fishing docks.'],
 ['souv','Playground Pinwheel',0,'play','Still spins if you run with it.'],
 ['souv','Transit Pennant',0,'stop','Felt flag celebrating the first bus route.'],
 ['souv','Garage Neon Sign',1,'parking','A palm-sized glowing sign from a long-closed garage.'],
 ['souv','Guardian Statuette',2,'landmark','A pocket copy of the statue, one arm glued back on.'],
 ['rare','Music Box Without a Key',2,'aband','It plays three notes on its own, now and then.'],
 ['rare','Cracked Pocket Watch',2,'alley','Stopped at 11:47. Nobody remembers why that matters.'],
 ['rare','Blue Glass Eye',2,'corner','You would rather it stopped looking at you.'],
 ['rare','Locked Iron Cube',3,'aband','No seams, no keyhole, and something rattles inside.'],
 ['rare','Meteor Sliver',3,'corner','Warm to the touch, even in the rain.'],
 ['rare','Cassette Marked "DO NOT"',1,'parking','The rest of the label has been torn off.'],
 ['rare','Raven Feather Quill',2,'landmark','The ink on its tip is still wet.'],
 ['photo','Opening Day at the Diner',0,'shop','A queue round the block and one very proud cook.'],
 ['photo','Kids on the Swings',0,'play','Blurry, mid-air, and perfect.'],
 ['photo','Last Tram Home',1,'stop','Passengers waving from the back window.'],
 ['photo','Picnic by the Pond',0,'park','Somebody\'s thumb covers a quarter of it.'],
 ['photo','The Old Docks at Dawn',1,'dock','Before the warehouses went up.'],
 ['photo','Lantern Night',2,'alley','The whole side street lit with paper lamps.'],
 ['photo','The Family That Left',2,'aband','Five people on a porch. The house behind them looks familiar.'],
 ['photo','The Day the Towers Went Up',1,'landmark','Workers eating lunch on scaffolding.'],
 ['treasure','Founder\'s Signet Ring',3,'corner','Bears the same crest as the plaque on the statue.'],
 ['treasure','Bootlegger\'s Strongbox',3,'aband','Rusted shut around a very satisfying clink.'],
 ['treasure','Widow\'s Pearl Brooch',3,'aband','Reported stolen sixty years ago. The reward has expired.'],
 ['treasure','The Drowned Bell\'s Clapper',4,'dock','The only part of the lost church bell anyone ever recovered.'],
 ['treasure','The Outlaw\'s Golden Mask',4,'corner','Worn, they say, by the person the city is named for.']];
const COL_RELIC=[['Weathered Idol',1],['Spiral Stone',1],['Sun Disc',1],['River Totem',1],['Horned Figure',2],['Moon Tablet',2],['Jade Frog',2],['Carved Mask',2],['Star Compass Stone',3],['The Keystone',3]];
const COL_HINT={park:'Try the public parks.',play:'Look where children play.',alley:'Check the gaps between buildings.',shop:'Look around the shopping streets.',stop:'Wait around at bus stops.',parking:'Search where cars are left.',corner:'Deep in the woods, far from town.',landmark:'Look near landmarks.',dock:'Down by the water.',aband:'Inside an abandoned building (bring a Key or a Crowbar).',relic:'Out in the forests and grasslands.'};
const COL_ALL=[];
COL_DATA.forEach(([cat,n,r,at,d])=>{const k=COL_ALL.filter(q=>q.cat===cat).length;COL_ALL.push({id:cat+k,cat,n,r,at,d})});
COL_RELIC.forEach(([n,r],i)=>COL_ALL.push({id:'relic'+i,cat:'relic',n,r,at:'relic',d:'A carved stone older than any building here. It is also worth real money at a shop.'}));
/* rewards: paid once each, the moment a set is complete */
const COL_REW=[
 {id:'card',cash:150,title:'Card Shark'},
 {id:'coin',cash:400,fit:'gold'},
 {id:'souv',cash:200,deco:'Souvenir shelf in your home'},
 {id:'rare',cash:500,items:[['medkit',3],['key',3]]},
 {id:'photo',cash:250,fit:'photo'},
 {id:'treasure',cash:700,title:'Treasure Hunter',items:[['gcompass',1]]},
 {id:'relic',cash:400,title:'Relic Keeper'},
 {id:'all',cash:3000,title:'Completionist',fit:'legend',deco:'Golden display case in your home'}];
const COL_FITS={gold:{n:'Gold Trim outfit',c:['#3a2a10','#d4af37','#a8861f']},photo:{n:'Field Photographer outfit',c:['#4a4436','#7a8a5a','#5f6e44']},legend:{n:'Legend outfit',c:['#141420','#6a3ad0','#4e28a0']}};
ITEMS.gcompass={n:'Golden Compass',i:'🧭',c:'#d4af37',type:'misc',max:1,p:300,d:'A unique keepsake for finding every hidden treasure'};
const COLS={S:null};
Save.ROOTS.push(['COL',()=>COLS]);

/* ---------- the art: one shape per category, a halo and sparkles for the rarer ones ---------- */
/* each souvenir looks like the thing it is named after: globe, keyring, mug, bell, pinwheel, pennant, neon sign, statuette */
function colSouv(Q,n,r){switch(n){
 case 0:Q('#111',-5,-3,10,4);Q('#8a5a2e',-4,-2,8,2);Q('#111',-4,-11,8,8);Q('#9ad8f0',-3,-10,6,6);Q('#fff',-2,-9,1,1);Q('#fff',1,-7,1,1);Q('#3a7a4a',-1,-7,2,3);break;
 case 1:Q('#ddd',-2,-12,4,1);Q('#ddd',-3,-11,1,3);Q('#ddd',2,-11,1,3);Q('#111',-4,-8,8,9);Q('#8a5a2e',-3,-7,6,7);Q('#c8402f',-2,-5,4,3);break;
 case 2:Q('#111',-5,-9,9,10);Q('#eee',-4,-8,7,8);Q('#c8402f',-4,-5,7,2);Q('#111',4,-7,2,5);Q('#eee',4,-6,1,3);break;
 case 3:Q('#111',-2,-12,4,3);Q('#111',-4,-10,8,9);Q('#111',-6,-3,12,3);Q('#e0b840',-3,-9,6,7);Q('#e0b840',-5,-2,10,1);Q('#fff',-2,-8,1,3);Q('#8a6a20',-1,0,2,2);break;
 case 4:Q('#8a5a2e',0,-6,1,7);Q('#c8402f',-5,-11,5,3);Q('#3a80c8',1,-12,3,5);Q('#4a9a4a',1,-6,5,3);Q('#e0b840',-3,-7,3,5);Q('#fff',0,-7,1,1);break;
 case 5:Q('#ddd',-5,-12,1,13);Q(r,-4,-12,4,8);Q(r,0,-11,3,6);Q(r,3,-9,3,3);Q('#fff',-2,-9,2,2);break;
 case 6:Q('#111',-6,-11,12,9);Q('#1a1a2a',-5,-10,10,7);Q('#ff5ad8',-4,-9,8,1);Q('#ff5ad8',-4,-5,8,1);Q('#4ce0ff',-3,-7,6,1);Q('#555',-1,-2,2,3);break;
 default:Q('#111',-4,-3,8,4);Q('#777',-3,-2,6,2);Q('#8a8f94',-2,-9,4,6);Q('#aab',-2,-13,4,4);Q('#8a8f94',-5,-8,3,2);Q('#8a8f94',2,-10,2,4)}}

function colArt(g,it,x,y,t){const Q=(c,a,b,w,h)=>{g.fillStyle=c;g.fillRect(x+a,y+b,w,h)},r=RAR[it.r].c,k=it.i%3;
 if(it.r>=2){const p=.5+.5*Math.sin(t*3+it.i);g.globalAlpha=.16+.1*p;g.fillStyle=r;g.beginPath();g.arc(x,y-5,8+it.r+p*2,0,7);g.fill();g.globalAlpha=1}
 switch(it.cat){
  case'card':Q('#111',-5,-12,10,13);Q(r,-4,-11,8,11);Q('#f4ecd8',-3,-10,6,9);Q(['#c8402f','#3a6aa8','#4a8a4a'][k],-2,-9,4,4);Q('#777',-2,-4,4,1);Q('#777',-2,-3,3,1);break;
  case'coin':{const m=['#c07a40','#c8c8d0','#e0b840'][it.r<2?k%2:2];Q('#111',-4,-10,8,10);Q('#111',-5,-8,10,6);Q(m,-3,-9,6,8);Q(m,-4,-8,8,6);Q('#00000055',-1,-7,2,4);Q('#ffffff99',-3,-8,2,1);break}
  case'souv':colSouv(Q,+it.id.slice(4),r);break;
  case'rare':Q('#111',-4,-11,8,3);Q('#111',-5,-8,10,4);Q('#111',-3,-4,6,4);Q(r,-3,-10,6,2);Q(r,-4,-8,8,3);Q(r,-2,-5,4,4);Q('#fff',-2,-9,2,2);break;
  case'photo':Q('#111',-6,-11,12,12);Q('#fff',-5,-10,10,10);Q(['#6aa0c8','#c89a6a','#4a5a7a'][k],-4,-9,8,6);Q('#3a5a3a',-4,-5,8,2);Q('#ffe080',1,-8,2,2);break;
  case'treasure':Q('#111',-6,-10,12,11);Q('#8a5a2e',-5,-9,10,9);Q('#e0b840',-5,-6,10,1);Q('#e0b840',-4,-9,1,9);Q('#e0b840',3,-9,1,9);Q(r,-1,-7,2,3);break;
  default:Q('#111',-4,-12,8,13);Q('#8a8a72',-3,-11,6,11);Q('#333',-2,-9,1,2);Q('#333',1,-9,1,2);Q('#333',-1,-5,2,1);Q(r,-3,-11,6,1)}
 if(it.r>=3||(it.r>0&&Math.sin(t*2.3+it.i*1.7)>.93))for(let j=0;j<(it.r>=4?4:it.r>=3?2:1);j++){const a=t*(1.6+j*.2)+j*1.9+it.i,sx=Math.round(Math.cos(a)*8),sy=Math.round(-6+Math.sin(a*1.3)*6);Q('#fff',sx,sy,1,1);Q(r,sx-1,sy,1,1);Q(r,sx+1,sy,1,1);Q(r,sx,sy-1,1,1);Q(r,sx,sy+1,1,1)}}
COL_ALL.forEach((q,i)=>q.i=i);

const Collect={tab:'all',list:[],spot:{},area:{},byId:{},_t:0,
 S(){return COLS.S||(COLS.S=this.fresh())},
 fresh(){return{got:{},seen:{},rew:{},owed:{},fit:'',title:''}},
 got(id){return!!(this.S().got||{})[id]},
 count(cat){return COL_ALL.filter(q=>(!cat||q.cat===cat)&&this.got(q.id)).length},
 total(cat){return COL_ALL.filter(q=>!cat||q.cat===cat).length},
 fit(){const f=COL_FITS[this.S().fit];return f?f.c:null},
 /* ---------- finding hiding places ---------- */
 reachable(){const N=W*H,seen=new Uint8Array(N),open=(x,y)=>!World.hitS(x-5,y-5,10,5),px=i=>(i%W)*TS+8,py=i=>(i/W|0)*TS+12;
  let s=(World.spawn.y/TS|0)*W+(World.spawn.x/TS|0);if(!open(px(s),py(s))){const p=NPC.nearPass(World.spawn.x,World.spawn.y,6);if(p)s=(p[1]/TS|0)*W+(p[0]/TS|0)}
  const q=new Int32Array(N);let h=0,n=0;q[n++]=s;seen[s]=1;
  while(h<n){const i=q[h++],x=i%W,y=i/W|0;for(const j of[x>0?i-1:-1,x<W-1?i+1:-1,y>0?i-W:-1,y<H-1?i+W:-1]){if(j<0||seen[j])continue;const X=px(j),Y=py(j);if(open(X,Y)&&open((X+px(i))/2,(Y+py(i))/2)){seen[j]=1;q[n++]=j}}}
  return seen},
 pools(){const reach=this.reachable(),house=new Uint8Array(W*H),near=new Map(),key=(x,y)=>(x>>5)+','+(y>>5);
  for(const b of World.blds)for(let y=b.y;y<b.y+b.h;y++)for(let x=b.x;x<b.x+b.w;x++)if(x>=0&&y>=0&&x<W&&y<H)house[y*W+x]=1;
  const seen=new Set();for(const a of World.draw.values())for(const o of a){if(o.k==='b'||seen.has(o))continue;seen.add(o);const k=key(o.x,o.y);let c=near.get(k);if(!c)near.set(k,c=[]);c.push(o)}
  const around=(x,y)=>{const a=[];for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const c=near.get(key(x+i*32,y+j*32));if(c)a.push(...c)}return a};
  const tall=new Set(['tree','pine','oak','small','dead','palm','tower','tent','statue','stall','cart']);
  /* a good spot: walkable from spawn, off the road, not behind a building's roof or a tree's leaves, nothing else to press E on */
  const ok=(tx,ty)=>{if(tx<4||ty<4||tx>=W-4||ty>=H-6)return false;const i=ty*W+tx,tt=World.tiles[i];if(!reach[i]||tt===T.ROAD||tt===T.BRIDGE||tt===T.WATER)return false;
   for(let d=0;d<=3;d++)if(house[(ty+d)*W+tx])return false;if(house[(ty-1)*W+tx])return false;
   const x=tx*TS+8,y=ty*TS+12;for(const o of around(x,y)){const dx=Math.abs(o.x-x),dy=o.y-y;if(tall.has(o.k)){if(dx<18&&dy>-12&&dy<42)return false}else if(dx<18&&dy>-18&&dy<18)return false}return true};
  const P={park:[],play:[],alley:[],shop:[],stop:[],parking:[],corner:[],landmark:[],dock:[],any:[]},add=(k,tx,ty)=>{if(ok(tx,ty))P[k].push([tx,ty])},ring=(k,x,y,a,b)=>{const cx=x/TS|0,cy=y/TS|0;for(let j=-b;j<=b;j++)for(let i=-b;i<=b;i++)if(Math.max(Math.abs(i),Math.abs(j))>=a)add(k,cx+i,cy+j)};
  try{for(const p of Parks.list)for(let y=p.y+1;y<p.y+p.h-1;y++)for(let x=p.x+1;x<p.x+p.w-1;x++){add('park',x,y);if(p.feat&&p.feat.play)add('play',x,y)}}catch(e){}
  for(let ty=4;ty<H-6;ty++)for(let tx=4;tx<W-4;tx++){const tt=World.tiles[ty*W+tx];if(tt===T.FOREST&&(tx+ty)%3===0)add('corner',tx,ty);if((tx*7+ty*3)%11===0)add('any',tx,ty);
   if(house[ty*W+tx])continue;const side=(d)=>house[ty*W+tx+d]||house[ty*W+tx+2*d]||house[ty*W+tx+3*d];if(side(-1)&&side(1))add('alley',tx,ty)}
  try{for(const b of NPC.shops)ring('shop',b.dx,b.dy,2,4)}catch(e){}
  try{for(const s of Bus.stops())ring('stop',s.x,s.y,2,4)}catch(e){}
  try{for(const d of Docks.list)ring('dock',d.ex,d.ey,1,5)}catch(e){}
  for(const o of seen){if(o.k==='car'||o.k==='pump')ring('parking',o.x,o.y,2,3);else if(o.k==='fountain'||o.k==='statue'||o.k==='tower'||o.k==='well'||o.k==='glowstone')ring('landmark',o.x,o.y,2,5)}
  try{for(const w of CW.list)ring('parking',w.x,w.y,2,4)}catch(e){}
  this.reach=reach;return P},
 gen(){this.list=[];this.spot={};this.area={};COLS.S=this.fresh();this.byId={};for(const q of COL_ALL)this.byId[q.id]=q;
  const P=this.pools(),used=[],sp=[World.spawn.x/TS,World.spawn.y/TS],far=(x,y,d)=>used.every(u=>Math.hypot(u[0]-x,u[1]-y)>=d);
  const siteName=(tx,ty)=>{try{return World.sites[World.region[ty*W+tx]].n}catch(e){return''}};
  /* the relics that were already lying around: track them so each one is found only once, and keep every one reachable */
  const relics=[],done=new Set();for(const a of World.draw.values())for(const o of a)if(o.k==='gi'&&o.id==='relic'&&!done.has(o)){done.add(o);relics.push(o)}
  relics.sort((a,b)=>a.y-b.y||a.x-b.x);
  relics.slice(0,10).forEach((o,i)=>{const id='relic'+i;let tx=o.x/TS|0,ty=o.y/TS|0;
   if(!this.reach[ty*W+tx]){let best=null,bd=1e9;for(const[x,y]of P.any){const d=Math.hypot(x-tx,y-ty);if(d<bd){bd=d;best=[x,y]}}if(best)this.moveGi(o,best[0]*TS+8,best[1]*TS+12),[tx,ty]=best}
   let own=false;o.cid=id;Object.defineProperty(o,'done',{configurable:true,get:()=>own||Collect.got(id),set:v=>{own=!!v;if(v)Collect.collect(id)}});
   used.push([tx,ty]);this.spot[id]={x:o.x,y:o.y};this.area[id]=siteName(tx,ty)});
  /* abandoned buildings, one find each */
  const ab=World.blds.map((b,i)=>[b,i]).filter(([b])=>b.ab&&!b.leg&&b.dc!=null).sort((a,b)=>hash(a[0].x,a[0].y,4401)-hash(b[0].x,b[0].y,4401));let abn=0;
  /* rarest first, so they get the pick of the far-away places */
  for(const q of COL_ALL.filter(q=>q.cat!=='relic').sort((a,b)=>b.r-a.r||a.i-b.i)){
   if(q.at==='aband'&&abn<ab.length){const[b,bi]=ab[abn++];this.spot[q.id]={x:b.dx,y:b.dy,bi};this.area[q.id]=siteName(b.x,b.y);continue}
   let spot=null;
   for(const[pool,gap,dist]of[[q.at,16,q.r>=3?80:0],[q.at,12,0],[q.at,6,0],['any',12,q.r>=3?80:0],['any',4,0]]){const C=P[pool]||[];if(!C.length)continue;
    for(let n=0;n<250;n++){const[x,y]=C[hash(q.i*31+n,n*17+q.i,4400)*C.length|0];if(far(x,y,gap)&&Math.hypot(x-sp[0],y-sp[1])>=dist){spot=[x,y];break}}if(spot)break}
   if(!spot)continue;used.push(spot);const x=spot[0]*TS+8,y=spot[1]*TS+12;this.spot[q.id]={x,y};this.area[q.id]=siteName(spot[0],spot[1]);
   const o={k:'coll',cid:q.id,x,y,key:y,inter:true,get done(){return Collect.got(this.cid)}};World.addDraw(o,x-14,y-24,28,28);this.list.push(o)}
  this.reach=null},
 moveGi(o,x,y){for(const[k,a]of World.draw){const i=a.indexOf(o);if(i>=0)a.splice(i,1)}o.x=x;o.y=y;o.key=y;World.addDraw(o,x-12,y-22,24,26)},
 /* ---------- finding one ---------- */
 collect(id){const S=this.S(),q=this.byId[id];if(!q||S.got[id])return false;S.got[id]=Ev.day+1;delete S.seen[id];
  this.banner(q);this.chime(q.r);this.rewards();Jobs.chk();return true},
 banner(q){let d=document.getElementById('colban');if(!d){d=document.createElement('div');d.id='colban';document.body.appendChild(d)}
  const c=COL_CATS.find(c=>c.id===q.cat),r=RAR[q.r];d.style.borderColor=r.c;d.className='';void d.offsetWidth;d.className='on'+(q.r>=2?' big':'');
  d.innerHTML='<small style="color:'+r.c+'">'+(q.r>=2?'★ '+r.n.toUpperCase()+' DISCOVERY ★':'Collectable found')+'</small><b>'+c.i+' '+q.n+'</b><span>'+c.n+' · <em style="color:'+r.c+'">'+r.n+'</em> · '+this.count(q.cat)+' / '+this.total(q.cat)+'</span>';
  clearTimeout(this._bt);this._bt=setTimeout(()=>d.className='',q.r>=2?5000:3500);
  if(q.r>=2){let f=document.getElementById('colflash');if(!f){f=document.createElement('div');f.id='colflash';document.body.appendChild(f)}f.style.background='radial-gradient(circle,transparent 30%,'+r.c+' 140%)';f.className='';void f.offsetWidth;f.className='on'}},
 chime(r){try{const notes=[[880,1175],[880,1175,1320],[784,988,1175,1568],[659,880,1109,1319,1760],[523,659,784,1047,1319,1568,2093]][r];notes.forEach((hz,i)=>setTimeout(()=>Aud.tone('ding',hz,r>=2?.3:.16,r>=3?'triangle':'sine',.05),i*(r>=2?110:90)))}catch(e){}},
 /* ---------- rewards (each paid once; items wait if the backpack is full) ---------- */
 complete(id){return id==='all'?this.count()>=this.total():this.count(id)>=this.total(id)},
 rewards(){const S=this.S();for(const w of COL_REW){if(S.rew[w.id]||!this.complete(w.id))continue;S.rew[w.id]=Ev.day+1;const c=COL_CATS.find(c=>c.id===w.id),n=c?c.n:'Every collection';
   Eco.q(w.cash,'Collection complete: '+n);for(const[it,k]of w.items||[])S.owed[it]=(S.owed[it]|0)+k;
   toast('🏆 '+n+' complete!  +$'+w.cash+(w.title?' · title "'+w.title+'"':'')+(w.fit?' · '+COL_FITS[w.fit].n:'')+(w.deco?' · '+w.deco:'')+'  (Collectables: O)')}this.pay()},
 pay(){const S=this.S();for(const it in S.owed){while(S.owed[it]>0){if(!addItem(it,1))break;S.owed[it]--}if(!S.owed[it])delete S.owed[it]}},
 rewText(w){return'$'+w.cash+(w.title?' · Title: '+w.title:'')+(w.fit?' · '+COL_FITS[w.fit].n:'')+(w.items?' · '+w.items.map(([it,k])=>ITEMS[it].i+' '+ITEMS[it].n+(k>1?' ×'+k:'')).join(', '):'')+(w.deco?' · '+w.deco:'')},
 /* walking close to one without picking it up puts it on the map */
 look(){const S=this.S();if(Pl.in){const B=Int.b;for(const q of COL_ALL){const s=this.spot[q.id];if(s&&s.bi!=null&&World.blds[s.bi]===B&&!S.got[q.id])S.seen[q.id]=1}return}
  for(const q of COL_ALL){const s=this.spot[q.id];if(!s||s.bi!=null||S.got[q.id]||S.seen[q.id])continue;if(Math.abs(s.x-Pl.x)<56&&Math.abs(s.y-Pl.y)<56&&los(Pl.x,Pl.y-4,s.x,s.y-4,6))S.seen[q.id]=1}},
 /* ---------- the Collectables screen ---------- */
 icon(q,found){const c=document.createElement('canvas');c.width=c.height=24;const g=c.getContext('2d');colArt(g,q,12,19,1);
  if(!found){g.globalCompositeOperation='source-in';g.fillStyle='#2b303a';g.fillRect(0,0,24,24);g.globalCompositeOperation='source-over';g.fillStyle='#8a93a3';g.font='bold 9px monospace';g.textAlign='center';g.fillText('?',12,16)}return c},
 open(){show('col')},
 draw(){const S=this.S(),B=$('colb'),tb=$('colTabs');this.pay();
  $('colSum').textContent=this.count()+' / '+this.total()+' discovered'+(S.title?'  ·  '+S.title:'');
  tb.innerHTML='';for(const[id,n]of[['all','🏆 Overview']].concat(COL_CATS.map(c=>[c.id,c.i+' '+c.n+' '+this.count(c.id)+'/'+this.total(c.id)]))){const b=document.createElement('button');b.textContent=n;if(id===this.tab)b.className='pri';b.onclick=()=>{this.tab=id;this.draw();B.scrollTop=0};tb.appendChild(b)}
  B.innerHTML='';const el=(tag,cls,html,p=B)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;p.appendChild(e);return e},bar=(a,b,c)=>'<div class="colbar"><i style="width:'+(a/b*100)+'%;background:'+c+'"></i></div>';
  if(this.tab==='all'){
   el('div','colrow','<b>Total progress</b><span>'+this.count()+' / '+this.total()+'</span>'+bar(this.count(),this.total(),'#ffd23f'));
   for(const c of COL_CATS)el('div','colrow','<b>'+c.i+' '+c.n+'</b><span>'+this.count(c.id)+' / '+this.total(c.id)+'</span>'+bar(this.count(c.id),this.total(c.id),'#4cc9e8'));
   el('h3',null,'Rewards');for(const w of COL_REW){const c=COL_CATS.find(c=>c.id===w.id);el('div','colrow'+(S.rew[w.id]?' done':''),'<b>'+(S.rew[w.id]?'✔ ':'🔒 ')+(c?'All '+c.n:'The whole collection')+'</b><span>'+(S.rew[w.id]?'Claimed':'')+'</span><small>'+this.rewText(w)+'</small>')}
   const owed=Object.entries(S.owed);if(owed.length)el('p','sm','Waiting for backpack space: '+owed.map(([it,k])=>ITEMS[it].n+' ×'+k).join(', ')+'. Make room and open this screen again.');
   el('h3',null,'Achievements');for(const a of Jobs.ACH.filter(a=>a[0].startsWith('col_')))el('div','colrow'+(Jobs.ach[a[0]]?' done':''),'<b>'+(Jobs.ach[a[0]]?'🏆 ':'🔒 ')+a[1]+'</b><span>'+(Jobs.ach[a[0]]?'Unlocked':'+$'+Math.round(a[4]*.5))+'</span><small>'+a[2]+'</small>');
   const pick=(label,opts,cur,set)=>{const r=el('div','srow','<span>'+label+'</span>'),s=document.createElement('select');for(const[v,n]of opts){const o=document.createElement('option');o.value=v;o.textContent=n;s.appendChild(o)}s.value=cur;s.onchange=()=>{set(s.value);this.draw()};r.appendChild(s)};
   const titles=COL_REW.filter(w=>w.title&&S.rew[w.id]).map(w=>[w.title,w.title]),fits=COL_REW.filter(w=>w.fit&&S.rew[w.id]).map(w=>[w.fit,COL_FITS[w.fit].n]);
   el('h3',null,'Wear your rewards');
   if(titles.length)pick('Title',[['','No title']].concat(titles),S.title,v=>S.title=v);
   if(fits.length)pick('Outfit',[['','Everyday clothes']].concat(fits),Wardrobe.wornFit(),v=>{S.fit=v;Wardrobe.wearFit(v)});
   if(!titles.length&&!fits.length)el('p','sm','Complete a set to unlock titles and outfits.');return}
  const cat=COL_CATS.find(c=>c.id===this.tab),w=COL_REW.find(w=>w.id===this.tab);el('p','sm',cat.d+'<br>Set reward: '+this.rewText(w)+(S.rew[w.id]?' (claimed)':''));
  const G=el('div','colgrid');for(const q of COL_ALL.filter(q=>q.cat===this.tab)){const f=!!S.got[q.id],r=RAR[q.r],d=el('div','colcard'+(f?'':' no'),null,G);d.style.borderColor=f?r.c:'';
   d.appendChild(this.icon(q,f));el('div',null,'<b>'+(f?q.n:'???')+'</b><em style="color:'+r.c+'">'+r.n+'</em><small>'+(f?q.d+'<br><i>Found on day '+S.got[q.id]+(this.area[q.id]?' · '+this.area[q.id]:'')+'</i>':(S.seen[q.id]?'Spotted: check your map. ':'')+COL_HINT[q.at])+'</small>',d)}},
};

/* ---------- in the world, indoors, and at home ---------- */
DR.coll=function(g,o,t){if(o.done)return;const q=Collect.byId[o.cid],x=Math.round(o.x),y=Math.round(o.y),b=Math.round(Math.sin(t*3+o.x)*1.2);g.fillStyle='rgba(0,0,0,.3)';g.fillRect(x-4,y-1,8,2);colArt(g,q,x,y-2+b,t)};
AC.coll=o=>{const q=Collect.byId[o.cid];return{n:COL_CATS.find(c=>c.id===q.cat).one+' ('+RAR[q.r].n+')',a:[E_('Pick up',()=>Collect.collect(q.id))]}};
IO.collin=function(g,o,t){if(Collect.got(o.cid))return;colArt(g,Collect.byId[o.cid],Math.round(o.x+o.w/2),Math.round(o.y+o.h-1),t)};
IA.collin=o=>{if(Collect.got(o.cid))return null;const q=Collect.byId[o.cid];return{n:COL_CATS.find(c=>c.id===q.cat).one+' ('+RAR[q.r].n+')',a:[E_('Pick up',()=>Collect.collect(q.id))]}};
IO.trophy=function(g,o){const x=Math.round(o.x),y=Math.round(o.y),Q=(c,a,b,w,h)=>{g.fillStyle=c;g.fillRect(x+a,y+b,w,h)},all=!!Collect.S().rew.all,f=all?'#e0b840':'#6a4424';
 Q('#111',-1,-1,o.w+2,o.h+2);Q(f,0,0,o.w,o.h);Q('#243040',2,2,o.w-4,o.h-4);Q(f,2,10,o.w-4,2);
 COL_CATS.forEach((c,i)=>{if(!Collect.complete(c.id))return;const cx=3+(i%4)*4.5|0,cy=i<4?5:13;Q(['#e0b840','#5fd18a','#4aa8ff','#c27bff','#ff8a70','#ffe080','#b8b89a'][i],cx,cy,3,5);Q('#fff',cx+1,cy+1,1,1)})};
IA.trophy=()=>({n:'Collection display',a:[E_('Look',()=>{Collect.tab='all';Collect.open()})]});
/* a free spot on the floor that can be walked to from the door */
Collect.floorSpot=function(seed){const R=4,cols=Int.W/R|0,rows=Int.H/R|0,seen=new Uint8Array(cols*rows),ok=(i,j)=>!Int.hit(i*R-4,j*R-3,8,3),q=[];
 const si=(Int.W/2)/R|0,sj=(Int.H-12)/R|0;q.push([si,sj]);seen[sj*cols+si]=1;const cells=[];
 while(q.length){const[i,j]=q.pop();cells.push([i*R,j*R]);for(const[a,b]of[[i+1,j],[i-1,j],[i,j+1],[i,j-1]]){if(a<0||b<0||a>=cols||b>=rows||seen[b*cols+a]||!ok(a,b))continue;seen[b*cols+a]=1;q.push([a,b])}}
 const C=cells.filter(([x,y])=>y>44&&y<Int.H-44&&x>20&&x<Int.W-20&&!Int.o.some(o=>!o.ns&&x+9>o.x&&x-9<o.x+o.w&&y+6>o.y&&y-14<o.y+o.h));
 C.sort((a,b)=>a[1]-b[1]||a[0]-b[0]);return C.length?C[hash(seed,C.length,4402)*C.length|0]:null};
{const og=Int.gen;Int.gen=function(b){const r=og.apply(this,arguments);try{const i=World.blds.indexOf(b);
  for(const q of COL_ALL){const s=Collect.spot[q.id];if(!s||s.bi!==i||Collect.got(q.id))continue;const f=Collect.floorSpot(q.i*97+b.x);if(f)this.o.push({k:'collin',cid:q.id,x:f[0]-6,y:f[1]-10,w:12,h:11,s:0,ns:1})}
  /* a cabinet hung on the back wall, so it takes no floor space: between two windows if there is standing room below, else wherever there is */
  const rew=Collect.S().rew;if((rew.souv||rew.all)&&typeof Housing!=='undefined'&&Housing.mine(b)){const xs=[];for(let x=47;x+22<Int.W-8;x+=48)xs.push(x);for(let x=10;x+22<Int.W-8;x+=4)xs.push(x);
   const x=xs.find(x=>[3,7,11,15,19].some(d=>!Int.hit(x+d-4,33,8,3)));if(x!==undefined)this.o.push({k:'trophy',x,y:8,w:22,h:20,s:0,ns:1})}
 }catch(e){console.warn('collect',e)}return r}}
{const og=genWorld;genWorld=function(){COLS.S=Collect.fresh();const r=og.apply(this,arguments);try{Collect.gen()}catch(e){console.warn('collect',e)}return r}}
setInterval(()=>{try{if(state==='play'&&!Pl.veh)Collect.look()}catch(e){}},400);

/* ---------- achievements (in the game's existing list), pause menu, key, character screen, map ---------- */
Jobs.ACH.push(
 ['col_first','First Discovery','Find your first collectable',()=>Collect.count()>=1,50],
 ['col_10','Collector','Find 10 collectables',()=>Collect.count()>=10,200],
 ['col_25','Dedicated Explorer','Find 25 collectables',()=>Collect.count()>=25,500],
 ['col_rare','Rare Find','Find something Rare or better',()=>COL_ALL.some(q=>q.r>=2&&Collect.got(q.id)),150],
 ['col_treasure','Treasure Hunter','Find every hidden treasure',()=>Collect.complete('treasure'),800],
 ['col_all','Completionist','Complete every collection',()=>Collect.complete('all'),2000]);
{const os=UIP.onShow;UIP.onShow=function(n){if(n==='col')Collect.draw();return os.apply(this,arguments)}}
$('bColC').onclick=()=>show('play');
{const op=UIP.pause;UIP.pause=function(){op.apply(this,arguments);const m=$('pmenu'),b=document.createElement('button');b.innerHTML='<span>🏺</span>Collectables';b.onclick=()=>show('col');m.insertBefore(b,[...m.children].find(c=>c.textContent.includes('Settings'))||null)}}
addEventListener('keydown',e=>{if(e.code!=='KeyO'||e.repeat||e.target.tagName==='INPUT')return;if(state==='play')show('col');else if(state==='col')show('play')});
UIP.KG.forEach(g=>{if(g[0]==='Menus')g[1].splice(g[1].length-1,0,['O','Collectables'])});
{const od=drawStat;drawStat=function(){od.apply(this,arguments);try{const g=$('sbody').querySelector('.cg');if(!g)return;const d=document.createElement('div'),S=Collect.S();d.className='card';
  d.innerHTML='<h3>🏺 Collections</h3><div class="row"><span>Discovered</span><b>'+Collect.count()+' / '+Collect.total()+'</b></div><div class="row"><span>Sets completed</span><b>'+COL_CATS.filter(c=>Collect.complete(c.id)).length+' / '+COL_CATS.length+'</b></div><div class="row"><span>Title</span><b>'+(S.title||'None')+'</b></div>';g.insertBefore(d,g.children[1]||null)}catch(e){}}}
UIP.LEG.push(['coll','Spotted collectables','#ff5ad8']);
{const om=UIP.mapDyn;UIP.mapDyn=function(){const o=om.apply(this,arguments),S=Collect.S();for(const q of COL_ALL){const s=Collect.spot[q.id];if(s&&S.seen[q.id]&&!S.got[q.id])o.push({k:'coll',x:s.x/TS,y:s.y/TS,n:'Spotted: '+COL_CATS.find(c=>c.id===q.cat).one.toLowerCase()+' ('+RAR[q.r].n+')'})}return o}}
{const om=UIP.mapOpen;UIP.mapOpen=function(){om.apply(this,arguments);let p=document.getElementById('mcol');if(!p){p=document.createElement('p');p.id='mcol';p.className='sm';$('bm').closest('.panel').querySelector('.phead').appendChild(p)}p.textContent='🏺 Collectables '+Collect.count()+' / '+Collect.total()}}
