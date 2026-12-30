'use strict';
/* ===== DYNAMIC WEATHER: an expansion of the game's Env =====
   Env.rain / fog / cloud / tgt stay as they were, so everything that already reads them keeps working. This adds more kinds of
   weather, a schedule measured in game hours (which is also the forecast), seasons, temperature, wind, wet roads, sounds and
   a forecast screen. Saved: WXS.S (schedule and wetness); Env.wx is still the manual override in Settings. */
/* cloud, rain, fog, wind (0-1), thunder, gloom (how dark), temperature offset, hours it lasts, legacy name other code checks */
const WX={
 sunny:{n:'Clear and sunny',i:'☀️',cl:0,r:0,f:0,w:.12,t:2,h:[2.5,5],old:'clear'},
 partly:{n:'Partly cloudy',i:'⛅',cl:.4,r:0,f:0,w:.2,t:0,h:[2,4],old:'cloudy'},
 overcast:{n:'Overcast',i:'☁️',cl:1,r:0,f:0,w:.25,gl:.12,dk:.2,t:-1,h:[1.5,3.5],old:'cloudy'},
 drizzle:{n:'Light rain',i:'🌦️',cl:.85,r:.35,f:.06,w:.25,gl:.2,dk:.15,t:-2,h:[1,2.5],old:'rain'},
 rain:{n:'Heavy rain',i:'🌧️',cl:1,r:.85,f:.2,w:.45,gl:.38,dk:.45,t:-3,h:[1,2.5],old:'rain'},
 storm:{n:'Thunderstorm',i:'⛈️',cl:1,r:.92,f:.2,w:.7,th:1,gl:.55,dk:.8,t:-3,h:[1,2],old:'storm'},
 tempest:{n:'Severe storm',i:'🌪️',cl:1,r:1,f:.25,w:1,th:2,gl:.6,dk:1,t:-4,h:[.6,1.4],old:'storm'},
 fog:{n:'Fog',i:'🌫️',cl:.5,r:0,f:.9,w:.05,gl:.35,t:-2,h:[1.5,3],old:'fog'},
 mist:{n:'Mist',i:'🌁',cl:.25,r:0,f:.35,w:.08,t:-1,h:[1,2.5],old:'fog'},
 windy:{n:'Windy',i:'💨',cl:.35,r:0,f:0,w:.8,t:-1,h:[2,4],old:'clear'},
 heat:{n:'Heatwave',i:'🥵',cl:0,r:0,f:.04,w:.05,t:9,h:[3,6],old:'clear'},
 cold:{n:'Cold snap',i:'🥶',cl:.3,r:0,f:.08,w:.35,t:-5,h:[3,6],old:'clear'}};
/* what each kind can turn into: rain only arrives out of cloud, storms only out of rain, and storms calm down the same way */
const WX_NEXT={sunny:{sunny:2,partly:5,windy:1,heat:2,mist:1,cold:2},partly:{sunny:4,overcast:4,windy:2,mist:.5},overcast:{partly:3,drizzle:4,fog:1,windy:1.5,cold:1,mist:1},
 drizzle:{overcast:4,rain:3,mist:1},rain:{drizzle:5,storm:2.5},storm:{rain:5,tempest:1},tempest:{storm:3,rain:2},fog:{mist:4,overcast:2},mist:{sunny:2,partly:3,fog:1.5,overcast:1},
 windy:{partly:3,overcast:3,sunny:1.5},heat:{sunny:2,partly:3,heat:1},cold:{overcast:3,fog:2,sunny:2,partly:1}};
const WX_SEASONS=['Spring','Summer','Autumn','Winter'],WX_SEASON={
 Spring:{t:13,w:{partly:1.3,drizzle:1.3,mist:1.2,heat:0,cold:.3}},
 Summer:{t:23,w:{sunny:1.6,heat:1.6,storm:1.5,drizzle:.6,fog:.2,mist:.4,cold:0}},
 Autumn:{t:11,w:{overcast:1.7,windy:2,drizzle:1.2,mist:1.3,sunny:.7,heat:0,cold:.7}},
 Winter:{t:6,w:{fog:2.2,cold:2.5,overcast:1.4,sunny:.7,storm:.4,heat:0}}};
const WX_DAYS=7;/* days in a season */
const WXS={S:null};
Save.ROOTS.push(['WX',()=>WXS]);

const Weather={flashed:0,leaves:[],fogMul:1,windMul:1,
 S(){return WXS.S||(WXS.S=this.fresh())},
 fresh(){return{q:[],left:0,t:Env.t,wet:0,wind:.15,temp:null,season:'auto'}},
 /* ---------- what it is right now ---------- */
 kind(){if(Env.wx!=='auto')return WX[Env.wx]?Env.wx:({clear:'sunny',cloudy:'overcast'}[Env.wx]||'sunny');const q=this.S().q;return q.length?q[0].k:'sunny'},
 p(){return WX[this.kind()]},
 name(k){k=k||this.kind();return k==='sunny'&&(Env.t<6.5||Env.t>=19)?'Clear night':WX[k].n},
 season(day){const o=this.S().season;return o&&o!=='auto'?o:WX_SEASONS[((day===undefined?Ev.day:day)/WX_DAYS|0)%4]},
 gloom(){const S=this.S();return Math.min(.6,(this.p().gl||0)*Math.min(1,Env.rain*1.6+Env.fog+Env.cloud*.5))},
 dark(){return(this.p().dk||0)*Env.cloud},
 wind(){return this.S().wind||0},
 thunder(){return Env.rain>.55?this.p().th||0:0},
 severe(){return this.wind()>.85||this.thunder()>0},
 bad(){return Env.rain>.3||this.kind()==='cold'||this.wind()>.85},
 /* people buying outdoors: heat brings them out for drinks, foul weather keeps them in */
 foot(){const k=this.kind();return k==='heat'?.65:k==='sunny'?.85:Env.rain>.2?1.8:k==='cold'||k==='windy'?1.35:1},
 pace(d){if(d.type==='police'||d.type==='medic')return 1;return Env.rain>.15?1+.3*Math.min(1,Env.rain):this.kind()==='heat'?.88:1},
 /* ---------- temperature ---------- */
 tempAt(day,hour,k,site){const base=WX_SEASON[this.season(day)].t,vary=(hash(day,31,6100)-.5)*6,swing=Math.cos((hour-15)/24*Math.PI*2)*5,
   local=site==null?0:[1.5,.5,-1.5,0,1,0][World.sites[site].t]||0;return base+vary+swing+WX[k].t+local},
 temp(){const S=this.S();return Math.round(S.temp==null?this.tempAt(Ev.day,Env.t,this.kind(),this.site()):S.temp)},
 site(){const x=Pl.in?Pl.ox:Pl.x,y=Pl.in?Pl.oy:Pl.y;return World.region?World.region[Math.max(0,Math.min(H-1,y/TS|0))*W+Math.max(0,Math.min(W-1,x/TS|0))]:0},
 windName(w){return w<.18?'Calm':w<.4?'Light breeze':w<.65?'Breezy':w<.88?'Strong wind':'Gale'},
 /* ---------- the schedule ---------- */
 pick(from,day,hour,avoid){const s=WX_SEASON[this.season(day)],opts=Object.entries(WX_NEXT[from]||WX_NEXT.sunny).map(([k,v])=>{let w=v*(s.w[k]===undefined?1:s.w[k]);
   if(k===avoid)w*=.35;if((k==='fog'||k==='mist')&&hour>10&&hour<19)w*=.35;if(k==='heat'&&(hour<8||hour>16))w*=.25;return[k,w]}).filter(a=>a[1]>0);
  if(!opts.length)return'partly';let r=Math.random()*opts.reduce((a,b)=>a+b[1],0);for(const[k,w]of opts){r-=w;if(r<=0)return k}return opts[0][0]},
 seg(k){const[a,b]=WX[k].h;return{k,h:a+Math.random()*(b-a)}},
 /* keep a day and a half of weather planned ahead */
 fill(){const S=this.S();if(!S.q.length){const start={clear:'sunny',cloudy:'overcast',rain:'drizzle',fog:'mist',storm:'storm'}[Env.tgt]||'sunny';S.q.push(this.seg(start));S.left=S.q[0].h}
  let ahead=S.left+S.q.slice(1).reduce((a,q)=>a+q.h,0);
  while(ahead<36){const last=S.q[S.q.length-1].k,prev=S.q.length>1?S.q[S.q.length-2].k:null,at=Ev.day*24+Env.t+ahead,q=this.seg(this.pick(last,at/24|0,at%24,prev));S.q.push(q);ahead+=q.h}},
 advance(dh){const S=this.S();this.fill();S.left-=dh;let n=0;
  while(S.left<=0&&n++<60){const old=S.q.shift();this.fill();
   /* forecasts are not promises: now and then something else turns up and the rest is planned again */
   if(Math.random()<.18){const k=this.pick(old.k,Ev.day,Env.t,S.q[0].k);if(k!==S.q[0].k){S.q=[this.seg(k)]}}
   S.left+=S.q[0].h;this.fill()}},
 forecast(){const S=this.S();this.fill();const out=[];let at=Ev.day*24+Env.t+S.left;
  for(let i=1;i<S.q.length&&out.length<10&&at<Ev.day*24+Env.t+26;i++){const q=S.q[i],day=at/24|0,h=at%24;out.push({k:q.k,day,h,end:at+q.h,sure:Math.max(45,85-(i-1)*6),temp:Math.round(this.tempAt(day,h,q.k,this.site()))});at+=q.h}return out},
 /* ---------- every frame the clock runs ---------- */
 update(dt){const S=this.S();Env.dt=dt;if(Env.auto)Env.t=(Env.t+dt*.05)%24;
  let dh=(Env.t-S.t+24)%24;S.t=Env.t;if(dh>20)dh=0;/* the time slider was nudged backwards */
  if(Env.wx==='auto')this.advance(dh);
  const kind=this.kind(),P=WX[kind],site=this.site(),st=World.sites&&World.sites[site]?World.sites[site].t:0,k=1-Math.exp(-dt*.14);
  Env.tgt=P.old;
  /* fog sits thicker in woods and fields, wind has a freer run over open country */
  this.fogMul+=([.8,.9,1.15,1.1,1,1][st]-this.fogMul)*k;this.windMul+=([.85,.95,.75,1.2,1,1.1][st]-this.windMul)*k;
  Env.rain+=(P.r-Env.rain)*k;Env.fog+=(Math.min(1,P.f*this.fogMul)-Env.fog)*k;Env.cloud+=(P.cl-Env.cloud)*k;
  if(P.r===0&&Env.rain<.02)Env.rain=0;
  S.wind+=(Math.min(1,P.w*this.windMul)-S.wind)*k;const tt=this.tempAt(Ev.day,Env.t,kind,site);S.temp=S.temp==null?tt:S.temp+(tt-S.temp)*k;
  /* rain soaks the ground over an hour or so; sun and wind dry it off */
  const dry=(kind==='heat'?.6:kind==='sunny'?.3:.15)+S.wind*.15;S.wet=Math.max(0,Math.min(1,(S.wet||0)+(Env.rain>.08?dh*Env.rain*1.4+dt*Env.rain*.02:-dh*dry)));
  Env.dx=Math.max(-8,Math.min(8,(Env.t-12)*1.2))},
 /* ---------- on the ground: darker wet paving, puddles, splashes ---------- */
 ground(g,t,x0,x1,y0,y1){const wet=this.S().wet||0,rain=Env.rain;if(wet<.04&&rain<.08)return;
  const hard=tt=>tt===T.ROAD||tt===T.WALK||tt===T.CONC||tt===T.BRIDGE;
  if(wet>=.04){g.fillStyle='rgba(14,24,52,'+(.2*wet).toFixed(3)+')';for(let y=y0;y<=y1;y++){let run=-1;for(let x=x0;x<=x1+1;x++){const h=x<=x1&&hard(World.tiles[y*W+x]);if(h&&run<0)run=x;else if(!h&&run>=0){g.fillRect(run*TS,y*TS,(x-run)*TS,TS);run=-1}}}}
  if(wet>.3){const s=(wet-.3)/.7;for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const h=hash(x,y,6200);if(h>.07)continue;const tt=World.tiles[y*W+x];if(!hard(tt)&&tt!==T.DIRT)continue;
     const cx=x*TS+4+(h*1000%8|0),cy=y*TS+5+(h*7000%7|0),rx=(3+h*70)*s,ry=rx*.45;if(rx<1.5)continue;
     g.fillStyle=Env.night>.4?'rgba(40,60,110,.55)':'rgba(96,130,178,.5)';g.beginPath();g.ellipse(cx,cy,rx,ry,0,0,6.3);g.fill();g.fillStyle='rgba(220,235,255,.35)';g.fillRect(cx-rx*.5,cy-ry*.4,rx*.6,1);
     if(rain>.1){const k=(t*1.6+h*40)%1;g.strokeStyle='rgba(225,238,255,'+(.6*(1-k)).toFixed(2)+')';g.lineWidth=.5;g.beginPath();g.ellipse(cx,cy,rx*k,ry*k,0,0,6.3);g.stroke()}}}
  if(rain>.08){const w=(x1-x0+1)*TS,h=(y1-y0+1)*TS,n=Math.round(rain*46*FXQ()),step=t*3.4;g.fillStyle='rgba(210,228,255,.65)';
   for(let i=0;i<n;i++){const phase=step+i/n,c=phase|0,k=phase-c,px=x0*TS+hash(i,c,6201)*w,py=y0*TS+hash(i,c,6202)*h;if(k>.5)continue;const r=1+k*5;g.fillRect(px-r,py,1,1);g.fillRect(px+r,py,1,1);if(k<.25)g.fillRect(px,py-2,1,2)}}},
 /* ---------- blown leaves and litter ---------- */
 drift(dt){const wind=this.wind(),want=wind>.42?Math.round((wind-.4)*55*FXQ()):0,z=ZM(),vw=cv.width/z,vh=cv.height/z,L=this.leaves;
  while(L.length<want)L.push({x:Cam.x+Math.random()*vw,y:Cam.y+Math.random()*vh,p:Math.random()*6,c:Math.random()<.12?'#d8d8d0':['#8aa83c','#c98a2a','#a85a28'][this.season()==='Autumn'?1+(Math.random()*2|0):Math.random()*3|0],s:.7+Math.random()*.6});
  if(L.length>want)L.length=want;if(!L.length)return;const g=ctx;g.setTransform(z,0,0,z,-Math.round(Cam.x*z),-Math.round(Cam.y*z));
  for(const l of L){l.x-=(40+wind*110)*l.s*dt;l.y+=(Math.sin(l.p+=dt*5)*22+6)*dt;if(l.x<Cam.x-10||l.y>Cam.y+vh+10||l.y<Cam.y-30||l.x>Cam.x+vw+40){l.x=Cam.x+vw+Math.random()*30;l.y=Cam.y+Math.random()*vh}
   const flat=Math.abs(Math.sin(l.p*1.7));g.fillStyle=l.c;g.fillRect(l.x,l.y,flat>.5?3:2,flat>.5?2:1)}
  g.setTransform(1,0,0,1,0,0)},
 /* fog closes in with distance; the ground around you stays readable */
 murk(){const f=Env.fog;if(f<.12)return;const g=ctx,w=cv.width,h=cv.height,z=ZM(),x=(Pl.x-Cam.x)*z,y=(Pl.y-8-Cam.y)*z,far=Math.hypot(w,h)*.55,near=Math.max(90*z,far*(1-f*.75));
  const gr=g.createRadialGradient(x,y,near,x,y,Math.max(near+60*z,far));gr.addColorStop(0,'rgba(196,206,216,0)');gr.addColorStop(1,'rgba(196,206,216,'+Math.min(.7,f*.7).toFixed(2)+')');g.setTransform(1,0,0,1,0,0);g.fillStyle=gr;g.fillRect(0,0,w,h)},
 /* ---------- the forecast screen ---------- */
 clock(h){const m=(h%1*60/10|0)*10;return((h|0)<10?'0':'')+(h|0)+':'+(m<10?'0':'')+m},
 intensity(){const r=Env.rain,f=Env.fog;return r>.05?'Rain '+Math.round(r*100)+'%':f>.12?'Fog '+Math.round(f*100)+'% · visibility '+(f>.6?'poor':'reduced'):this.kind()==='heat'?'Heat: you get thirsty faster':this.kind()==='cold'?'Cold: you get hungry faster':'Nothing to worry about'},
 report(){return this.p().i+' '+this.name()+', '+this.temp()+'°C ('+this.season()+'). '+this.windName(this.wind())+'.\n'+this.forecast().slice(0,4).map(f=>this.clock(f.h)+'  '+WX[f.k].i+' '+WX[f.k].n+', '+f.temp+'°C ('+f.sure+'% likely)').join('\n')},
 open(){show('wx')},
 draw(){const B=$('wxb'),S=this.S(),el=(tag,cls,html,p=B)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;p.appendChild(e);return e},w=this.wind(),site=this.site();B.innerHTML='';
  el('div','wxnow','<span>'+this.p().i+'</span><div><b>'+this.name()+'</b><strong>'+this.temp()+'°C</strong><small>'+this.season()+' · day '+(Ev.day+1)+' · '+Env.label().slice(0,5)+' · '+World.sites[site].n+'</small></div>');
  const row=(a,b)=>el('div','wxrow','<span>'+a+'</span><b>'+b+'</b>');
  row('Wind',this.windName(w)+' · '+Math.round(w*70)+' km/h');row('Intensity',this.intensity());row('Ground',S.wet>.45?'Wet, with puddles':S.wet>.1?'Damp':'Dry');
  el('h3',null,'Forecast');
  if(Env.wx!=='auto'){el('p','sm','The weather is fixed to "'+this.name()+'" in Settings. Switch it back to Automatic to get a forecast.');return}
  for(const f of this.forecast())el('div','wxrow','<span>'+(f.day>Ev.day?'Tomorrow ':'')+this.clock(f.h)+' – '+this.clock(f.end%24)+'</span><b>'+WX[f.k].i+' '+WX[f.k].n+' · '+f.temp+'°C <small>'+f.sure+'%</small></b>');
  el('p','sm','Forecasts are estimates: the further ahead, the less certain.')},
};

/* ---------- take over the old five-way timer ---------- */
Env.update=function(dt){Weather.update(dt)};
Env.label=function(){const h=this.t|0,m=(this.t%1*60/5|0)*5,t=(h<10?'0':'')+h+':'+(m<10?'0':'')+m;try{return t+' '+Weather.name()+' · '+Weather.temp()+'°C · '+Weather.season()}catch(e){return t+' '+this.tgt}};
{const od=Env.draw;Env.draw=function(t){try{Weather.drift(this.dt)}catch(e){}const r=od.apply(this,arguments);try{Weather.murk()}catch(e){}return r}}

/* ---------- plants and banners lean with the wind ---------- */
{const lean=(k,amt)=>{const od=DR[k];if(!od)return;DR[k]=function(g,o,t){const w=Weather.wind();if(w<.3)return od.apply(this,arguments);
   const s=(w-.25)*amt*(.7+.5*Math.sin(t*(2+w*3)+o.x*.07+o.y*.05)),x=Math.round(o.x),y=Math.round(o.y);g.save();g.translate(x,y);g.transform(1,0,s,1,0,0);g.translate(-x,-y);od.apply(this,arguments);g.restore()}};
 for(const[k,a]of[['tree',.16],['oak',.13],['small',.18],['pine',.1],['palm',.3],['bush',.14],['flowers',.2],['grassp',.45],['fbanner',.12]])lean(k,a);
 /* light things rattle in a gale */
 const bin=DR.bin;if(bin)DR.bin=function(g,o,t){if(Weather.wind()<.85)return bin.apply(this,arguments);g.save();g.translate(Math.sin(t*17+o.x)>.6?1:0,0);bin.apply(this,arguments);g.restore()}}

/* ---------- people ---------- */
{const od=DR.npc;DR.npc=function(g,d,t){od.apply(this,arguments);if(Env.rain<.15||d.mode==='down'||Weather.wind()>.82||d.type==='police'||d.type==='work'||hash(d.id,3,6300)>.4+.4*Env.rain)return;
  const x=Math.round(d.x),y=Math.round(d.y)-18-(d.tall||0),c=['#c8402f','#2f5fa8','#2a2d36','#3f8a55','#8a4ab0','#d0a020'][d.id%6],Q=(c,a,b,w,h)=>{g.fillStyle=c;g.fillRect(a,b,w,h)};
  Q('#3a3f48',x+3,y-1,1,9);Q('#111',x-7,y-4,16,4);Q('#111',x-4,y-7,10,3);Q(c,x-6,y-3,14,2);Q(c,x-3,y-6,8,3);Q('rgba(255,255,255,.35)',x-2,y-5,3,1);Q('#111',x+1,y-8,1,1)}}
{const of=NPC.follow;NPC.follow=function(d,dt,m,lite){return of.call(this,d,dt,m*Weather.pace(d),lite)}}
/* heatwaves and cold snaps thin out the strolling */
{const os=NPC.sched;NPC.sched=function(d,h){const a=os.call(this,d,h),k=Weather.kind();return(a==='leisure'&&!d.roam&&d.id%3===0&&(k==='cold'||k==='heat'&&h>=12&&h<16||Weather.severe()))?'home':a}}
{const pw=Parks.wet;Parks.wet=function(){return pw.apply(this,arguments)||Weather.wind()>.85||Env.fog>.7}}
/* drivers slow further in a downpour or a gale */
{const ot=Sim.trafMul;Sim.trafMul=function(c){return ot.apply(this,arguments)*(c.emg?1:(Env.rain>.6?.9:1)*(Weather.wind()>.85?.9:1))}}
/* thirst runs faster in a heatwave and hunger in a cold snap, outdoors */
{const oc=Surv.clock;Surv.clock=function(){const k=Weather.kind(),th=this.thirst,hu=this.hunger;if(!Pl.in&&k==='heat')this.thirst=th*1.35;if(!Pl.in&&k==='cold')this.hunger=hu*1.25;try{return oc.apply(this,arguments)}finally{this.thirst=th;this.hunger=hu}}}

/* ---------- sound ---------- */
const WxAudio={a:null,n:null,next:0,
 init(){const a=typeof Mus!=='undefined'&&Mus.ac;if(!a)return false;if(this.n&&this.a===a)return true;this.a=a;
  const len=a.sampleRate*3|0,buf=a.createBuffer(1,len,a.sampleRate),d=buf.getChannelData(0);let b=0;for(let i=0;i<len;i++){b=(b+.02*(Math.random()*2-1))/1.02;d[i]=b*3.2}this.brown=buf;
  const wh=a.createBuffer(1,len,a.sampleRate),e=wh.getChannelData(0);for(let i=0;i<len;i++)e[i]=Math.random()*2-1;this.white=wh;
  const layer=(src,type,freq,q,key)=>{const s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=src;s.loop=true;f.type=type;f.frequency.value=freq;f.Q.value=q;g.gain.value=0;s.connect(f);f.connect(g);g.connect(Sfx.output(a,key));s.start(0,Math.random()*2);return{f,g}};
  this.n={wind:layer(wh,'bandpass',380,.8,'wind'),roar:layer(buf,'lowpass',900,.5,'rain'),hiss:layer(wh,'highpass',3500,.3,'rain'),hum:layer(buf,'lowpass',180,.5,'ambience')};return true},
 /* a short whistle, chirp or cricket */
 peep(freq,to,dur,vol,delay){const a=this.a,t=a.currentTime+(delay||0),o=a.createOscillator(),g=a.createGain();o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(to,t+dur);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);g.connect(Sfx.output(a,'ambience'));o.start(t);o.stop(t+dur+.05)},
 thunder(vol,delay,far){if(!this.init())return;const a=this.a,t=a.currentTime+(delay||0),s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=this.brown;f.type='lowpass';f.frequency.setValueAtTime(far?220:1100,t);f.frequency.exponentialRampToValueAtTime(far?70:110,t+2.2);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+(far?.5:.04));g.gain.setTargetAtTime(vol*.35,t+.35,.2);g.gain.exponentialRampToValueAtTime(.0001,t+(far?3.4:2.8));s.connect(f);f.connect(g);g.connect(Sfx.output(a,'thunder'));s.start(t,Math.random()*.2);s.stop(t+3.6)},
 tick(){if(!this.init())return;const a=this.a,n=this.n,now=a.currentTime,live=state==='play'||state==='dlg'||state==='shop',inside=!!Pl.in,w=live?Weather.wind():0,r=live?Env.rain:0,set=(p,v)=>p.setTargetAtTime(v,now,.7);
  /* gusts swell and drop; walls muffle everything */
  const gust=.75+.35*Math.sin(now*.7)+.2*Math.sin(now*1.9);
  set(n.wind.g.gain,Math.max(0,w-.15)*.16*gust*(inside?.18:1));set(n.wind.f.frequency,inside?180:280+w*520*gust);
  set(n.roar.g.gain,Math.max(0,r-.4)*.2*(inside?.5:1));set(n.roar.f.frequency,inside?350:1400);set(n.hiss.g.gain,Math.max(0,r-.55)*.05*(inside?0:1));
  const st=live&&World.sites&&World.sites[Weather.site()]?World.sites[Weather.site()].t:0,town=st===0||st===4;set(n.hum.g.gain,live&&!inside?(town?.07:st===1||st===5?.035:.01):0);
  if(!live||inside||now<this.next)return;const calm=r<.05&&w<.6;this.next=now+1.5+Math.random()*3.5;
  if(Env.wx==='auto'&&!Weather.thunder()){const f=Weather.S().q;if(f[1]&&WX[f[1].k].th&&Math.random()<.18)this.thunder(.12,0,true)}/* a storm on its way */
  if(!calm)return;const h=Env.t,green=st===2||st===3||st===1;
  if(h>=5.5&&h<18.5&&Math.random()<(green?.8:.25)&&Env.fog<.5){const f=2200+Math.random()*1400;for(let i=0,k=1+(Math.random()*3|0);i<k;i++)this.peep(f,f*(1.15+Math.random()*.3),.09,.018,i*.13)}
  else if((h>=20||h<4.5)&&Weather.kind()!=='cold'&&Weather.season()!=='Winter'&&Math.random()<(green?.85:.35))for(let i=0;i<6;i++)this.peep(4300,4200,.035,.012,i*.07)},
 preview(k){if(!Mus.init())return;const a=Mus.ac;if(a.state==='suspended')a.resume();if(!this.init())return;if(k==='thunder')this.thunder(.5);else if(k==='ambience'){this.peep(2600,3200,.09,.03);this.peep(2600,3200,.09,.03,.15)}else{const g=this.n.wind.g.gain,t=a.currentTime;g.setTargetAtTime(.12,t,.1);g.setTargetAtTime(0,t+1,.15)}}};
setInterval(()=>{try{WxAudio.tick()}catch(e){}},200);

/* ---------- screen, key, menus ---------- */
{const os=UIP.onShow;UIP.onShow=function(n){if(n==='wx')Weather.draw();return os.apply(this,arguments)}}
$('bWxC').onclick=()=>show('play');
{const op=UIP.pause;UIP.pause=function(){op.apply(this,arguments);const m=$('pmenu'),b=document.createElement('button');b.innerHTML='<span>🌦</span>Weather';b.onclick=()=>show('wx');m.insertBefore(b,[...m.children].find(c=>c.textContent.includes('Settings'))||null)}}
addEventListener('keydown',e=>{if(e.code!=='KeyU'||e.repeat||e.target.tagName==='INPUT')return;if(state==='play')show('wx');else if(state==='wx')show('play')});
UIP.KG.forEach(g=>{if(g[0]==='Menus')g[1].splice(g[1].length-1,0,['U','Weather forecast'])});
{const o=genWorld;genWorld=function(){const r=o.apply(this,arguments);Env.rain=Env.fog=Env.cloud=0;Env.tgt='clear';WXS.S=Weather.fresh();Weather.leaves.length=0;return r}}
