'use strict';
/* ===== WARDROBE: wearable clothing, the wardrobe screen, saved outfits, clothing shop try-ons =====
   The cap, jacket and armour vest stay ordinary inventory items (shops, bundles and crafting keep working); having one in your
   backpack means it is in your wardrobe. All other garments are owned by the wardrobe itself and take no backpack space.
   A "look" is one id per slot ('' = nothing). Saved: WRS.S. */
const SLOTS=[['head','Headwear'],['top','Shirts & tops'],['jacket','Jackets & coats'],['legs','Trousers & shorts'],['shoes','Shoes'],['acc','Accessories']];
const REQUIRED={top:'tee_red',legs:'jeans_navy',shoes:'shoes_black'};
const RARITY={c:['Common','#b8c0cc'],u:['Uncommon','#5fd18a'],r:['Rare','#4cc9e8'],w:['Reward','#ffd23f']};
const CLO={};
const cl=(id,slot,n,kind,c,price,rar,d,x)=>{CLO[id]=Object.assign({id,slot,n,kind,c,p:price,r:rar,d},x)};
/* starter clothes: exactly the look the character always had */
cl('tee_red','top','Red Jumper','long',['#c8402f','#a63223'],0,'c','The one you arrived in the city wearing.',{free:1});
cl('jeans_navy','legs','Navy Jeans','long',['#2b3a67'],0,'c','Hard-wearing and goes with anything.',{free:1});
cl('shoes_black','shoes','Black Shoes','shoe',['#1a1a1a'],0,'c','Plain black shoes.',{free:1});
/* headwear */
cl('cap','head','Cap','cap',['#3a6aa8','#2a4a78'],15,'c','A blue peaked cap.',{inv:1});
cl('cap_red','head','Red Cap','cap',['#b8382a','#8a2a20'],16,'c','A bright red peaked cap.');
cl('beanie','head','Beanie','beanie',['#3a3f4a','#5a6070'],18,'c','A warm knitted hat.');
cl('headband','head','Sweatband','band',['#f2f4f6'],8,'c','Keeps the hair out of your eyes.');
cl('fedora','head','Fedora','brim',['#4a3a2a','#2a1e14'],70,'u','A sharp brimmed hat.');
cl('strawhat','head','Straw Hat','brim',['#e0c474','#a8462f'],35,'c','Wide brim for sunny days.');
cl('tophat','head','Top Hat','tall',['#17171c','#8a2a3a'],180,'r','For the grandest occasions.');
/* tops */
cl('tee_white','top','White T-Shirt','tee',['#eef0f2','#cfd3d8'],12,'c','A clean short-sleeved tee.');
cl('tee_black','top','Black T-Shirt','tee',['#26262c','#17171c'],12,'c','Goes with everything.');
cl('tank','top','Sports Vest','tank',['#2fa0a8','#1f7078'],14,'c','Light and sporty.');
cl('jersey','top','Team Jersey','stripe',['#2f5fc0','#f2f4f6'],30,'c','Striped sports jersey.');
cl('hoodie_grey','top','Grey Hoodie','hoodie',['#7a808a','#5a606a'],32,'c','Comfortable streetwear.');
cl('hoodie_purple','top','Purple Hoodie','hoodie',['#6a3a9a','#4a2870'],36,'u','Streetwear with a bit of colour.');
cl('shirt_white','top','White Shirt','shirt',['#f4f4f4','#c8ccd4'],40,'c','A crisp collared shirt.');
cl('shirt_blue','top','Blue Shirt','shirt',['#7aa8e0','#4a78b0'],40,'c','Office smart.');
cl('shirt_check','top','Check Shirt','stripe',['#a83a32','#2a2a30'],28,'c','Work-ready checked shirt.');
cl('jumper_green','top','Green Jumper','long',['#2f7a4a','#215a36'],30,'c','Soft and warm.');
/* jackets and coats */
cl('jacket','jacket','Jacket','open',['#6b4a2a','#4a3018'],60,'u','A brown jacket. Take 15% less damage.',{inv:1,def:.15});
cl('vest','jacket','Armor Vest','vest',['#3a4a5a','#26323e'],140,'r','Protective vest. Take 30% less damage.',{inv:1,def:.3});
cl('denim','jacket','Denim Jacket','open',['#4a6a9a','#34507a'],55,'c','Classic denim.');
cl('bomber','jacket','Bomber Jacket','zip',['#3a5a3a','#d0862a'],75,'u','Zip-up bomber.');
cl('blazer','jacket','Black Blazer','open',['#22222a','#44444e'],110,'u','Smart enough for a meeting.');
cl('raincoat','jacket','Yellow Raincoat','coat',['#e8c030','#b08c18'],50,'c','Long coat for wet days.');
cl('parka','jacket','Winter Parka','coat',['#2a4a6a','#d8d0c0'],95,'u','A long, warm coat.');
cl('longcoat','jacket','Long Coat','coat',['#2a2420','#4a4038'],160,'r','A dramatic dark overcoat.');
/* trousers and shorts */
cl('jeans_blue','legs','Blue Jeans','long',['#4a78b8'],24,'c','Lighter denim.');
cl('trousers_black','legs','Black Trousers','long',['#17171c'],35,'c','Smart black trousers.');
cl('chinos','legs','Tan Chinos','long',['#b89a66'],30,'c','Relaxed but tidy.');
cl('cargo','legs','Cargo Trousers','long',['#55603a'],34,'c','Plenty of pockets.');
cl('joggers','legs','Grey Joggers','jog',['#6a707a','#f2f4f6'],22,'c','Joggers with a side stripe.');
cl('shorts_khaki','legs','Khaki Shorts','short',['#a89a6a'],18,'c','For warm weather.');
cl('shorts_sport','legs','Sport Shorts','short',['#b8382a'],18,'c','Made for running.');
/* shoes */
cl('trainers','shoes','White Trainers','trainer',['#f2f4f6','#c83a3a'],35,'c','Fresh white trainers.');
cl('boots','shoes','Brown Boots','boot',['#6a4426'],55,'c','Sturdy leather boots.');
cl('boots_black','shoes','Black Boots','boot',['#101014'],65,'u','Heavy black boots.');
cl('dress','shoes','Polished Shoes','shoe',['#4a2a18'],60,'u','Shined to a mirror finish.');
cl('gold_kicks','shoes','Gold Trainers','trainer',['#d4af37','#fff2c0'],250,'r','Impossible not to notice.');
/* accessories */
cl('glasses','acc','Glasses','glasses',['#2a2a30'],20,'c','Clear-lensed glasses.');
cl('shades','acc','Sunglasses','shades',['#101014'],30,'c','Cool, whatever the weather.');
cl('scarf','acc','Red Scarf','scarf',['#c0392b','#e8d8c0'],22,'c','Wrapped against the cold.');
cl('tie','acc','Tie','tie',['#1f3a8a'],18,'c','Finishes a smart shirt.');
cl('backpack','acc','Backpack','pack',['#8a5a2e','#5a3a1c'],45,'c','A handy-looking rucksack. Cosmetic only.');
cl('chain','acc','Gold Chain','chain',['#ffd23f'],120,'r','Flashy.');
/* collectable set rewards become clothes: a top and trousers each */
for(const k in COL_FITS){const f=COL_FITS[k],n=f.n.replace(' outfit','');cl('fit_'+k,'top',n+' Top','long',[f.c[1],f.c[2]],0,'w','Reward for completing a collectable set.',{fit:k});cl('fitl_'+k,'legs',n+' Trousers','long',[f.c[0]],0,'w','Reward for completing a collectable set.',{fit:k})}
const EMPTY_LOOK=()=>({head:'',top:REQUIRED.top,jacket:'',legs:REQUIRED.legs,shoes:REQUIRED.shoes,acc:''});
const WRS={S:null};
const Wardrobe={tab:'all',find:'',sort:'cat',onlyNew:false,draft:null,from:'play',trying:null,SLOTN:8,
 S(){return WRS.S||(WRS.S=this.fresh())},
 fresh(){return{worn:EMPTY_LOOK(),prev:null,outfits:Array(8).fill(null),got:{},seq:0,mig:0}},
 /* ---------- what you own ---------- */
 owned(id){const c=CLO[id];if(!c)return false;if(c.free)return true;if(c.inv)return PD.inv.some(s=>s&&s.id===id);
  if(c.fit){try{const R=Collect.S().rew;return COL_REW.some(w=>w.fit===c.fit&&R[w.id])}catch(e){return false}}
  return!!this.S().got[id]},
 list(){return Object.values(CLO).filter(c=>this.owned(c.id))},
 note(id,isNew){const S=this.S();if(!S.got[id])S.got[id]={d:Ev.day,s:++S.seq,n:isNew?1:0}},
 /* records clothes that have just appeared, and takes off anything you no longer have (sold, dropped, confiscated) */
 sync(){const S=this.S();for(const c of Object.values(CLO))if((c.inv||c.fit)&&this.owned(c.id))this.note(c.id,true);
  for(const[k]of SLOTS){const id=S.worn[k];if(id&&!this.owned(id))S.worn[k]=REQUIRED[k]||''}
  /* a save from before the wardrobe: keep wearing the reward outfit that had been picked */
  if(!S.mig){S.mig=1;try{const f=Collect.S().fit;if(f)this.wearFit(f)}catch(e){}}},
 /* ---------- wearing ---------- */
 clean(look){const out=EMPTY_LOOK();for(const[k]of SLOTS){const id=look&&look[k];if(id&&CLO[id]&&CLO[id].slot===k)out[k]=id;else if(!REQUIRED[k])out[k]=''}return out},
 same(a,b){return SLOTS.every(([k])=>a[k]===b[k])},
 missing(look){return SLOTS.map(([k])=>look[k]).filter(id=>id&&!this.owned(id))},
 wear(look){const S=this.S(),n=this.clean(look),lack=this.missing(n);if(lack.length){toast('You do not own '+lack.map(i=>CLO[i].n).join(', ')+'.');return false}
  if(!this.same(S.worn,n)){S.prev=Object.assign({},S.worn);S.worn=n}return true},
 wearPrevious(){const S=this.S();if(!S.prev)return false;const p=this.clean(S.prev);for(const[k]of SLOTS)if(p[k]&&!this.owned(p[k]))p[k]=REQUIRED[k]||'';const now=Object.assign({},S.worn);S.worn=p;S.prev=now;this.draft=Object.assign({},p);return true},
 wearFit(k){const S=this.S(),n=Object.assign({},S.worn);n.top=k?'fit_'+k:REQUIRED.top;n.legs=k?'fitl_'+k:REQUIRED.legs;this.wear(n)},
 wornFit(){const t=this.S().worn.top,c=CLO[t];return c&&c.fit?c.fit:''},
 def(){const c=CLO[this.S().worn.jacket];return c&&c.def||0},
 colour(slot){const c=CLO[this.S().worn[slot]]||CLO[REQUIRED[slot]];return c.c[0]},
 /* ---------- drawing: the character's own pixels, with each garment painted where it belongs ---------- */
 body(g,x,y,f,s,bob,look){const R=(c,a,b,w,h)=>{g.fillStyle=c;g.fillRect(a,b,w,h)},skin='#f0c08a',hair='#3a2616',side=f==='l'||f==='r',dir=f==='l'?-1:1;
  const top=CLO[look.top]||CLO[REQUIRED.top],legs=CLO[look.legs]||CLO[REQUIRED.legs],shoes=CLO[look.shoes]||CLO[REQUIRED.shoes],jk=CLO[look.jacket],hat=CLO[look.head],acc=CLO[look.acc];
  /* legs and shoes */
  const hl=5-(s>0?s:0),hr=5-(s<0?-s:0),leg=(lx,h)=>{if(legs.kind==='short'){R(skin,lx,y-5,2,h);R(legs.c[0],lx,y-5,2,Math.min(3,h))}else{R(legs.c[0],lx,y-5,2,h);if(legs.kind==='jog')R(legs.c[1],lx+(lx<x?0:1),y-5,1,Math.max(0,h-1))}};
  leg(x-3,hl);leg(x+1,hr);
  for(const sx of[x-3,x+1]){R(shoes.c[0],sx,y-1,2,1);if(shoes.kind==='boot')R(shoes.c[0],sx,y-2,2,2);if(shoes.kind==='trainer')R(shoes.c[1],sx,y-2,2,1)}
  /* backpack sits behind you when you are side on */
  if(acc&&acc.kind==='pack'&&side){const bx=dir<0?x+3:x-6;R(acc.c[0],bx,y-11-bob,3,6);R(acc.c[1],bx,y-8-bob,3,1)}
  /* torso */
  R(top.c[0],x-4,y-11-bob,8,7);R(top.c[1],x-4,y-5-bob,8,1);
  if(top.kind==='tank'){R(skin,x-4,y-11-bob,1,3);R(skin,x+3,y-11-bob,1,3)}
  if(top.kind==='stripe'){R(top.c[1],x-4,y-9-bob,8,1);R(top.c[1],x-4,y-7-bob,8,1)}
  if(top.kind==='shirt'&&f==='d'){R(top.c[1],x-2,y-11-bob,1,1);R(top.c[1],x+1,y-11-bob,1,1);R(top.c[1],x,y-9-bob,1,1);R(top.c[1],x,y-7-bob,1,1)}
  if(top.kind==='hoodie'){if(f==='u')R(top.c[1],x-3,y-11-bob,6,3);else if(f==='d'){R(top.c[1],x-3,y-11-bob,6,1);R('#e8e8e8',x-1,y-10-bob,1,2);R('#e8e8e8',x+1,y-10-bob,1,2)}else R(top.c[1],x-dir*4,y-11-bob,2,3)}
  if(jk){const[m,t]=jk.c;
   if(jk.kind==='vest'){R(m,x-4,y-10-bob,8,5);R(t,x-3,y-8-bob,2,2);R(t,x+1,y-8-bob,2,2);R(t,x-4,y-6-bob,8,1)}
   else{R(m,x-4,y-11-bob,8,7);R(t,x-4,y-5-bob,8,1);
    if(f==='d'){if(jk.kind==='open'){R(top.c[0],x-1,y-11-bob,2,6)}else R(t,x,y-11-bob,1,6)}
    if(jk.kind==='coat'){R(m,x-4,y-5-bob,8,2+bob);if(f==='d')R(t,x,y-5-bob,1,2);R(t,x-3,y-11-bob,6,1)}}}
  /* arms: sleeves follow the jacket, or else the top */
  const sleeve=jk&&jk.kind!=='vest'?jk:null,col=sleeve?sleeve.c[1]:top.c[1],bare=!sleeve&&top.kind==='tank',short=!sleeve&&top.kind==='tee';
  const arm=(ax,ay,w)=>{R(bare?skin:col,ax,ay,w,5);if(short)R(skin,ax,ay+2,w,3)};
  if(side)arm(x-1+s,y-10-bob,3);else{arm(x-6,y-10+s-bob,2);arm(x+4,y-10-s-bob,2);R(skin,x-6,y-6+s-bob,2,1);R(skin,x+4,y-6-s-bob,2,1)}
  if(acc){const[m,t]=acc.c;
   if(acc.kind==='pack'){if(f==='u'){R(m,x-3,y-11-bob,6,6);R(t,x-3,y-8-bob,6,1)}else if(f==='d'){R(t,x-3,y-11-bob,1,5);R(t,x+2,y-11-bob,1,5)}else R(t,x-1,y-11-bob,1,2)}
   if(acc.kind==='tie'&&f==='d'){R(m,x,y-11-bob,1,5);R(m,x-1,y-7-bob,3,1)}
   if(acc.kind==='chain'&&f==='d'){R(m,x-2,y-11-bob,1,1);R(m,x-1,y-10-bob,1,1);R(m,x,y-9-bob,1,1);R(m,x+1,y-10-bob,1,1);R(m,x+2,y-11-bob,1,1)}}
  /* head and hair */
  R(skin,x-3,y-17-bob,6,6);
  if(f==='u')R(hair,x-3,y-17-bob,6,5);else{R(hair,x-3,y-17-bob,6,2);if(f==='l')R(hair,x+1,y-17-bob,2,4);if(f==='r')R(hair,x-3,y-17-bob,2,4);
   if(f==='d'){R('#111',x-2,y-14-bob,1,1);R('#111',x+1,y-14-bob,1,1)}else R('#111',f==='l'?x-2:x+1,y-14-bob,1,1)}
  if(acc){const m=acc.c[0];
   if(acc.kind==='glasses'&&f!=='u'){g.globalAlpha=.85;if(f==='d'){R(m,x-3,y-15-bob,3,1);R(m,x,y-15-bob,3,1);R(m,x-3,y-14-bob,1,1);R(m,x+2,y-14-bob,1,1)}else R(m,f==='l'?x-3:x,y-15-bob,3,1);g.globalAlpha=1}
   if(acc.kind==='shades'&&f!=='u'){if(f==='d'){R(m,x-3,y-14-bob,6,1);R(m,x-3,y-13-bob,2,1);R(m,x+1,y-13-bob,2,1)}else R(m,f==='l'?x-3:x,y-14-bob,3,1)}
   if(acc.kind==='scarf'){R(m,x-4,y-12-bob,8,2);R(acc.c[1],x-4,y-11-bob,8,1);if(f==='d')R(m,x+1,y-11-bob,2,5);else if(side)R(m,x-dir*4,y-11-bob,2,4);else R(m,x-2,y-11-bob,2,4)}}
  if(hat){const[m,t]=hat.c,ty=y-18-bob;
   if(hat.kind==='cap'){R(m,x-3,ty,6,3);if(f==='d')R(t,x-3,ty+3,6,1);else if(side)R(t,dir<0?x-6:x+3,ty+2,3,1);else R(t,x-1,ty+1,2,1)}
   if(hat.kind==='beanie'){R(m,x-3,ty-1,6,3);R(t,x-3,ty+2,6,1);R(t,x-1,ty-2,2,1)}
   if(hat.kind==='band')R(m,x-3,ty+2,6,1);
   if(hat.kind==='brim'){R(m,x-3,ty-2,6,3);R(t,x-3,ty+1,6,1);R(m,x-5,ty+2,10,1)}
   if(hat.kind==='tall'){R(m,x-3,ty-5,6,6);R(t,x-3,ty,6,1);R(m,x-5,ty+1,10,1)}}},
 /* a small standing figure for the menus */
 figure(look,face,scale){const c=document.createElement('canvas');c.width=20*scale;c.height=28*scale;const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.scale(scale,scale);g.fillStyle='rgba(0,0,0,.3)';g.fillRect(5,24,10,3);this.body(g,10,26,face||'d',0,0,this.clean(look));return c},
 itemIcon(c){const l=EMPTY_LOOK();l[c.slot]=c.id;return this.figure(l,c.slot==='acc'&&c.kind==='pack'?'u':'d',3)},
 /* ---------- clothing shops ---------- */
 shops(){return World.blds.filter(b=>b.biz==='clothing')},
 stock(b){const i=Math.max(0,this.shops().indexOf(b));return Object.values(CLO).filter(c=>!c.free&&!c.fit).filter((c,n)=>c.inv||(c.r==='r'?(n+i)%3===0:(n+i)%3!==0))},
 price(b,c){if(c.inv)return Eco.price(b,c.id);const site=b.site!=null?Eco.siteCond(b.site).w:1;let p=Math.max(1,Math.round(c.p*site*Eco.ci()));const o=this.sale(b);if(o)p=Deals.off(p,o.p);return p},
 sale(b){try{const o=Deals.offer(b);return o&&o.kind==='pct'&&o.all&&Deals.left(o)>0?o:null}catch(e){return null}},
 buy(b,id){const c=CLO[id];if(!c||!this.stock(b).includes(c))return false;
  if(this.owned(id)){toast('You already own the '+c.n+'.');return false}
  if(c.inv){if(!Eco.buy(b,id))return false;this.sync();return true}
  const sale=this.sale(b),p=this.price(b,c);if(!Eco.spend(p,'Clothes: '+c.n))return false;if(sale)Deals.use(sale);if(b.till!=null)b.till+=p;Eco.sale(b,p);this.note(id,true);toast('Bought '+c.n+'  −$'+p+'. It is in your wardrobe.');return true},
 /* ---------- the screen ---------- */
 open(from,shop,tryId){if((typeof Prison!=='undefined'&&Prison.on)||(typeof Cell!=='undefined'&&Cell.on)){toast('No changing clothes in custody.');return false}
  this.sync();this.from=from||'play';this.shop=shop||null;this.draft=Object.assign({},this.S().worn);this.trying=tryId||null;if(tryId){this.draft[CLO[tryId].slot]=tryId;this.tab=CLO[tryId].slot}show('ward');return true},
 close(){for(const k in this.S().got)this.S().got[k].n=0;const back=this.from==='shop'&&this.shop;this.shop=back?this.shop:null;if(back){shopO=this.shop;shopTab=2;show('shop')}else show('play')},
 suggest(){const own=id=>this.owned(id),pick=l=>l.find(own),d=Object.assign({},this.draft),wet=Env.rain>.2,temp=typeof Weather!=='undefined'?Weather.temp():18;
  if(wet){const j=pick(['raincoat','parka','longcoat','bomber','jacket','denim']);if(j)d.jacket=j;const b=pick(['boots_black','boots']);if(b)d.shoes=b}
  else if(temp<10){const j=pick(['parka','longcoat','bomber','jacket','denim','blazer']);if(j)d.jacket=j;const h=pick(['beanie']);if(h)d.head=h;const a=pick(['scarf']);if(a)d.acc=a;if(CLO[d.legs].kind==='short')d.legs=REQUIRED.legs}
  else if(temp>=22){d.jacket='';const t=pick(['tee_white','tee_black','tank']);if(t)d.top=t;const l=pick(['shorts_khaki','shorts_sport']);if(l)d.legs=l;const h=pick(['strawhat','cap','cap_red']);if(h)d.head=h;const a=pick(['shades']);if(a)d.acc=a}
  else{d.jacket='';if(d.head==='beanie')d.head=''}
  this.draft=d;toast(this.same(d,this.S().worn)?'Nothing you own suits this weather better.':'Preview changed to suit '+(wet?'the rain':Math.round(temp)+'°C')+'. Press Wear this to keep it.');this.draw()},
 draw(){const B=$('wardb');if(!B)return;const S=this.S(),d=this.draft||(this.draft=Object.assign({},S.worn));
  const el=(tag,cls,html,p=B)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;p.appendChild(e);return e},btn=(t,f,p,dis,pri)=>{const b=el('button','bsm'+(pri?' pri':''),null,p);b.textContent=t;b.onclick=f;b.disabled=!!dis;return b};
  const keep=$('wrgrid')?$('wrgrid').scrollTop:0;B.innerHTML='';
  /* preview from all four sides */
  const pv=el('div','wrpv');for(const[f,n]of[['d','Front'],['l','Left'],['u','Back'],['r','Right']]){const c=el('div',null,null,pv);c.appendChild(this.figure(d,f,5));el('small',null,n,c)}
  const lack=this.missing(d),changed=!this.same(d,S.worn),bar=el('div','wrbar');
  btn(changed?'✔ Wear this':'✔ Wearing',()=>{if(this.wear(d))toast('Outfit changed.');this.draw()},bar,!changed||lack.length>0,true);
  btn('↺ Undo preview',()=>{this.draft=Object.assign({},S.worn);this.draw()},bar,!changed);
  btn('⏮ Previous outfit',()=>{this.wearPrevious();this.draw()},bar,!S.prev);
  btn('🌦 Suit the weather',()=>this.suggest(),bar);
  if(this.shop){btn('Back to shop',()=>this.close(),bar);for(const id of lack){const c=CLO[id];if(this.stock(this.shop).includes(c))btn('Buy '+c.n+' · $'+this.price(this.shop,c),()=>{this.buy(this.shop,id);this.draw()},bar,false,true)}}
  if(lack.length)el('p','sm','Previewing something you do not own yet: '+lack.map(i=>CLO[i].n).join(', ')+'.');
  const def=CLO[d.jacket]&&CLO[d.jacket].def;if(def)el('p','sm','Protection: '+Math.round(def*100)+'% less damage while worn.');
  const fresh=id=>S.got[id]&&S.got[id].n,tabs=el('div','tabs');
  for(const[id,n]of[['all','All']].concat(SLOTS,[['outfits','★ Saved outfits']])){const dot=id!=='outfits'&&this.list().some(c=>(id==='all'||c.slot===id)&&fresh(c.id));btn(n+(dot?' •':''),()=>{this.tab=id;this.draw()},tabs,false,id===this.tab)}
  if(this.tab==='outfits')return this.drawOutfits(el,btn,d);
  const tools=el('div','wrtools'),q=el('input',null,null,tools);q.placeholder='Filter by name…';q.value=this.find;q.id='wrfind';q.oninput=()=>{this.find=q.value;this.grid()};
  const so=el('select',null,null,tools);for(const[v,n]of[['cat','Sort: category'],['new','Sort: newest first'],['name','Sort: name'],['rar','Sort: rarity']]){const o=el('option',null,n,so);o.value=v}so.value=this.sort;so.onchange=()=>{this.sort=so.value;this.grid()};
  const lab=el('label',null,null,tools),ck=el('input',null,null,lab);ck.type='checkbox';ck.checked=this.onlyNew;ck.onchange=()=>{this.onlyNew=ck.checked;this.grid()};lab.appendChild(document.createTextNode(' New only'));
  const G=el('div','wrgrid');G.id='wrgrid';this.grid();G.scrollTop=keep},
 grid(){const G=$('wrgrid');if(!G)return;const S=this.S(),d=this.draft,order=SLOTS.map(s=>s[0]),rank={w:3,r:2,u:1,c:0};G.innerHTML='';
  let L=this.list().filter(c=>(this.tab==='all'||c.slot===this.tab)&&(!this.find||(c.n+' '+c.d).toLowerCase().includes(this.find.toLowerCase()))&&(!this.onlyNew||(S.got[c.id]&&S.got[c.id].n)));
  const seq=c=>S.got[c.id]?S.got[c.id].s:0;
  L.sort(this.sort==='new'?(a,b)=>seq(b)-seq(a):this.sort==='name'?(a,b)=>a.n.localeCompare(b.n):this.sort==='rar'?(a,b)=>rank[b.r]-rank[a.r]||a.n.localeCompare(b.n):(a,b)=>order.indexOf(a.slot)-order.indexOf(b.slot));
  const card=(cls)=>{const e=document.createElement('button');e.className='wrcard'+cls;G.appendChild(e);return e};
  if(this.tab!=='all'&&!REQUIRED[this.tab]&&!this.find&&!this.onlyNew){const e=card(!d[this.tab]?' on':'');e.innerHTML='<span class="wrnone">∅</span><b>Nothing</b><small>Take it off</small>';e.onclick=()=>{d[this.tab]='';this.draw()}}
  for(const c of L){const worn=S.worn[c.slot]===c.id,sel=d[c.slot]===c.id,e=card(sel?' on':''),r=RARITY[c.r];e.appendChild(this.itemIcon(c));
   const t=document.createElement('span');t.innerHTML='<b>'+c.n+'</b><em style="color:'+r[1]+'">'+r[0]+'</em><small>'+c.d+'</small>'+(worn?'<i class="wrw">✔ Wearing</i>':sel?'<i class="wrw">Previewing</i>':'')+(S.got[c.id]&&S.got[c.id].n?'<i class="wrnew">NEW</i>':'');e.appendChild(t);
   /* click to try it on; click it again to take it off */
   e.onclick=()=>{d[c.slot]=sel&&!REQUIRED[c.slot]?'':c.id;this.draw()}}
  if(!G.children.length){const p=document.createElement('p');p.className='sm';p.textContent='Nothing here yet. Clothing shops sell more.';G.appendChild(p)}},
 /* ---------- saved outfits ---------- */
 saveOutfit(i,name,look){const S=this.S(),l=this.clean(look);if(this.missing(l).length){toast('Buy the items first before saving them in an outfit.');return false}
  S.outfits[i]={name:String(name||'').trim().slice(0,20)||(S.outfits[i]&&S.outfits[i].name)||'Custom Outfit '+(i+1),look:l};return true},
 delOutfit(i){this.S().outfits[i]=null},
 wearOutfit(i){const o=this.S().outfits[i];if(!o)return false;const l=this.clean(o.look),lack=this.missing(l);for(const[k]of SLOTS)if(l[k]&&!this.owned(l[k]))l[k]=REQUIRED[k]||'';this.wear(l);this.draft=Object.assign({},l);toast('Wearing "'+o.name+'"'+(lack.length?' without '+lack.map(x=>CLO[x].n).join(', ')+' (you no longer have it)':'')+'.');return true},
 drawOutfits(el,btn,d){const S=this.S(),G=el('div','wrgrid');G.id='wrgrid';
  const dl=el('datalist',null,null,G);dl.id='wrnames';for(const n of['Everyday','Casual','Formal','Work','Sporty','Streetwear','Business','Rainy day','Winter','Summer'])el('option',null,null,dl).value=n;
  for(let i=0;i<this.SLOTN;i++){const o=S.outfits[i],c=el('div','wrslot'+(o&&this.same(o.look,S.worn)?' on':''),null,G);
   c.appendChild(this.figure(o?o.look:d,'d',3));if(!o)c.firstChild.style.opacity=.35;
   const col=el('div',null,null,c),name=el('input',null,null,col);name.maxLength=20;name.setAttribute('list','wrnames');name.placeholder=o?'':'Outfit '+(i+1)+' name';name.value=o?o.name:'';
   if(o)name.onchange=()=>{this.saveOutfit(i,name.value,o.look);this.draw()};
   el('small',null,o?SLOTS.map(([k])=>o.look[k]&&CLO[o.look[k]].n).filter(Boolean).join(', '):'Empty slot',col);
   const row=el('div','wrbar',null,col);
   if(o){btn('Wear',()=>{this.wearOutfit(i);this.draw()},row,false,true);btn('Preview',()=>{this.draft=this.clean(o.look);this.draw()},row);btn('Replace with preview',()=>{if(this.saveOutfit(i,name.value,d))toast('Outfit updated.');this.draw()},row);btn('Delete',()=>UIP.confirm('Delete outfit?','"'+o.name+'" will be removed. Your clothes are kept.',()=>{this.delOutfit(i);this.draw()},'Delete'),row)}
   else btn('Save preview here',()=>{if(this.saveOutfit(i,name.value,d))toast('Outfit saved.');this.draw()},row,false,true)}}};
/* ---------- in the world ---------- */
/* a wardrobe in your home and in businesses you own; the mirror in a clothing shop is its changing room */
{const og=Int.gen;Int.gen=function(b){const r=og.apply(this,arguments);try{if(b.biz==='clothing')for(const o of this.o)if(o.k==='mirror')o.k='chroom';if((typeof Housing!=='undefined'&&Housing.mine(b))||b.own){/* against a wall: the back wall first, then either side, never on top of other furniture or a rug */const clear=(x,y)=>!this.hit(x,y,20,14)&&/* and somewhere to stand in front of it */!this.hit(x+4,y+15,12,14)&&!this.o.some(o=>o.k!=='mat'&&x<o.x+o.w&&x+20>o.x&&y<o.y+o.h&&y+14>o.y);let q=null;for(let x=this.W-30;x>=8&&!q;x-=2)if(clear(x,32))q=[x,32];for(let y=48;y<=this.H-34&&!q;y+=2)for(const x of[this.W-28,8])if(!q&&clear(x,y))q=[x,y];/* crowded room: any clear patch of floor */for(let y=34;y<=this.H-34&&!q;y+=2)for(let x=8;x<=this.W-28&&!q;x+=2)if(clear(x,y))q=[x,y];if(!q)q=this.free(20,14);
  if(q){const o={k:'myward',x:q[0],y:q[1],w:20,h:14,s:0};this.o.push(o);this.sol.push({x:o.x,y:o.y,w:o.w,h:o.h,o})}}}catch(e){console.warn('wardrobe',e)}return r}}
IO.myward=(g,o)=>{const x=o.x,y=o.y-12,h=o.h+12;Q(g,'rgba(0,0,0,.25)',x,y+h-2,o.w,3);Q(g,'#5a3820',x,y,o.w,h);Q(g,'#8a5a32',x+1,y+1,o.w-2,h-3);Q(g,'#6a4226',x+o.w/2,y+1,1,h-3);Q(g,'#e8c84a',x+o.w/2-3,y+12,2,3);Q(g,'#e8c84a',x+o.w/2+2,y+12,2,3);Q(g,'#a8713f',x-1,y-2,o.w+2,3)};
IA.myward=o=>({n:'Your wardrobe',a:[E_('Open wardrobe',()=>Wardrobe.open('play'))]});
IO.chroom=(g,o,t)=>IO.mirror(g,o,t);
IA.chroom=o=>({n:'Changing room',a:[E_('Try on clothes',()=>Wardrobe.open('play',Int.b))]});
/* ---------- the clothing shop screen gets a Clothes tab ---------- */
{const od=drawShop;drawShop=function(){const b=shopO;if(!b||b.biz!=='clothing'){$('shopl').style.maxHeight=$('shopl').style.overflowY='';if(shopTab===2)shopTab=0;return od.apply(this,arguments)}
  const tab=shopTab;if(tab===2)shopTab=0;od.apply(this,arguments);shopTab=tab;const l=$('shopl'),row=l.firstElementChild&&l.firstElementChild.querySelector('button')?l.firstElementChild:l.insertBefore(document.createElement('div'),l.firstChild);row.className='row';
  const mk=(t,f,p,pri,dis)=>{const x=document.createElement('button');x.className='bsm'+(pri?' pri':'');x.textContent=t;x.onclick=f;x.disabled=!!dis;p.appendChild(x);return x};
  if(tab===2){for(const x of row.children)x.textContent=x.textContent.replace('● ','');while(row.nextSibling)row.nextSibling.remove()}
  mk((tab===2?'● ':'')+'Clothes',()=>{shopTab=2;drawShop()},row);mk('🚪 Changing room',()=>Wardrobe.open('shop',b),row);
  /* a long list scrolls inside the panel so the heading and Leave button stay on screen */l.style.maxHeight=tab===2?'56vh':'';l.style.overflowY=tab===2?'auto':'';if(tab!==2)return;const sale=Wardrobe.sale(b);if(sale){const p=document.createElement('p');p.className='sm';p.textContent='🏷 '+sale.title+': '+sale.p+'% off';l.appendChild(p)}
  for(const c of Wardrobe.stock(b)){const own=Wardrobe.owned(c.id),price=Wardrobe.price(b,c),r=document.createElement('div');r.className='row';r.innerHTML='<span style="display:flex;gap:12px;align-items:center;min-width:0"><span></span><span><b>'+c.n+'</b> <small style="color:'+RARITY[c.r][1]+'">'+RARITY[c.r][0]+'</small><br><small>'+SLOTS.find(s=>s[0]===c.slot)[1]+' · '+c.d+'</small></span></span>';
   const ic=Wardrobe.itemIcon(c);ic.style.width='40px';ic.style.height='56px';r.firstChild.firstChild.appendChild(ic);const bt=document.createElement('span');bt.style.cssText='display:flex;gap:6px;white-space:nowrap;flex:none';r.appendChild(bt);
   mk('Try on',()=>Wardrobe.open('shop',b,c.id),bt);if(own)mk('Owned',()=>{},bt,false,true);else mk('Buy $'+price,()=>{Wardrobe.buy(b,c.id);drawShop()},bt,true,PD.money<price);l.appendChild(r)}}}
/* ---------- protection, the inventory, saving ---------- */
{const oi=Cmb.incoming;Cmb.incoming=function(){const n=oi.apply(this,arguments);return n>0?n*(1-Wardrobe.def()):n}}
{const os=UIP.onShow;UIP.onShow=function(n){if(n==='ward')Wardrobe.draw();return os.apply(this,arguments)}}
{const oc=invChanged;invChanged=function(){const r=oc.apply(this,arguments);try{if(World.tiles)Wardrobe.sync()}catch(e){}return r}}
$('bWardC').onclick=()=>Wardrobe.close();
{const og=genWorld;genWorld=function(){WRS.S=Wardrobe.fresh();Wardrobe.draft=null;Wardrobe.shop=null;Wardrobe.tab='all';Wardrobe.find='';return og.apply(this,arguments)}}
Save.ROOTS.push(['WR',()=>WRS.S||Wardrobe.S()]);
