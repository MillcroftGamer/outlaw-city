'use strict';
/* ===== GADGETS: what the other electronics do. Use them from the inventory, or hold one and press F.
   Headphones: your own soundtrack, stamina comes back a bit faster. Speaker: stand still and busk for small tips (max $30 a day).
   Tablet: city news, weather, bus lines, or an e-book. Laptop: remote work for money (twice a day). Smartwatch: a small on-screen watch.
   Daily limits live in PS.S.g (saved). What is switched on is not saved. */
const Gad={phones:false,spk:false,watch:false,t:0,tip:0,steps:0,last:null,
 IDS:['headphones','speaker','tablet','laptop','smartwatch'],
 day(){const S=Ph.S();if(!S.g||S.g.d!==Ev.day)S.g={d:Ev.day,tips:0,work:0,read:S.g&&S.g.read||-99};return S.g},
 use(id){if(Ph.held()){toast('Your things are in the property locker until you are released.');return}
  if(state==='inv')show('play');
  if(id==='headphones'){this.phones=!this.phones;if(this.phones)this.spk=false;toast(this.phones?'🎧 Headphones on. You walk with your own soundtrack.':'🎧 Headphones off.')}
  else if(id==='speaker'){if(Pl.veh||Pl.in){toast('Play it outside, on foot.');return}this.spk=!this.spk;if(this.spk){this.phones=false;this.tip=6;toast('🔊 Music on. Stand still and people may tip you.')}else toast('🔊 Speaker off.')}
  else if(id==='smartwatch'){this.watch=!this.watch;toast(this.watch?'⌚ Watch display on.':'⌚ Watch display off.');this.widget()}
  else if(id==='tablet')this.tablet();
  else if(id==='laptop')this.laptop()},
 tablet(){const menu=()=>N('What would you like?',['City news',()=>N(Ev.report(),['Back',menu])],['Weather',()=>N('Right now: '+(Env.tgt||'clear')+'. '+(Env.rain>.3?'Roads are wet, and your car will pick up mud.':'Roads are dry.'),['Back',menu])],
    ['Bus lines',()=>N(typeof Bus!=='undefined'&&Bus.routes.length?Bus.routes.map(r=>'Route '+r.n+' '+r.name+': '+r.stops[0].n+' to '+r.stops[r.stops.length-1].n).join('\n'):'No bus information.',['Back',menu])],
    ['Read an e-book (1 hour, +8 energy)',()=>{const g=this.day();if(absT()-g.read<4)return N('You have only just put your book down. Come back to it later.',['Back',menu]);if(Pl.veh)return N('Not while driving.',['Back',menu]);g.read=absT();Dlg.close(true);Legal.skip(1,'📲 Reading',()=>{if(typeof Surv!=='undefined')Surv.rested(8);Legal.hide();toast('A good chapter. +8 energy.')});return 0}],['Close',()=>null]);
  Dlg.d=null;Dlg.title='📲 Tablet';Dlg.go(menu());show('dlg')},
 laptop(){const g=this.day(),pay=Math.round(38*Eco.ci()),menu=()=>N('Cash $'+PD.money+' · Bank $'+PD.bank+'. Remote jobs today: '+g.work+' of 2.',
    ['Do a remote job (2 hours, -15 energy, up to $'+pay+')',()=>{if(g.work>=2)return N('No more work today. Check again tomorrow.',['Back',menu]);if(Pl.veh)return N('Park up and get out first.',['Back',menu]);if(PD.en<20)return N('You are too tired to concentrate.',['Back',menu]);Dlg.close();setTimeout(()=>this.job(pay),150);return 0}],['Close',()=>null]);
  Dlg.d=null;Dlg.title='💻 Laptop';Dlg.go(menu());show('dlg')},
 /* the same timing game as lock picking: three good hits for full pay */
 job(pay){const g=this.day();if(g.work>=2||Climb.on||state!=='play')return;g.work++;
  const end=full=>{const n=full?pay:Math.round(pay*.3);Env.t=(Env.t+2)%24;PD.en=Math.max(0,PD.en-15);Eco.earn(n,'Work: remote job',true);toast(full?'Job delivered. $'+n+' paid to your bank.':'The client was not happy. $'+n+' paid to your bank.')};
  Climb.start({w:.3,freeze:1,x:{title:'💻 REMOTE WORK',help:'Press <b>SPACE</b> (or click SEND) while the marker is in the <b style="color:#7be07b">green</b>. Finish all 3 tasks for full pay.',icon:'💻',btn:'SEND (SPACE)',esc:'Esc: close the laptop (the job is lost)',win:'All tasks done!',grip:'Task done',fail:'Bug! The client notices...',cancel:'You close the laptop. The job is gone.'},win:()=>end(true),fail:()=>end(false)})},
 widget(){let e=document.getElementById('gwatch');const on=this.watch&&state==='play'&&hasItem('smartwatch');
  if(!on){if(e)e.style.display='none';return}
  if(!e){e=document.createElement('div');e.id='gwatch';e.style.cssText='position:fixed;left:50%;top:10px;transform:translateX(-50%);z-index:5;background:rgba(10,14,20,.9);border:3px solid #55657d;color:#7be07b;font:bold 12px monospace;padding:5px 12px;pointer-events:none;white-space:nowrap';document.body.appendChild(e)}
  const h=Env.t|0,m=String((Env.t-h)*60|0).padStart(2,'0');e.style.display='block';e.textContent='⌚ '+String(h).padStart(2,'0')+':'+m+' · Day '+(Ev.day+1)+' · '+Math.round(this.steps)+' steps · ❤ '+Math.round(PD.hp)+' · ⚡ '+Math.round(PD.en)},
 update(dt){const x=plx(),y=ply(),moved=this.last?Math.hypot(x-this.last[0],y-this.last[1]):0;this.last=[x,y];if(!Pl.veh&&moved<20)this.steps+=moved/8;
  if(this.phones){if(!hasItem('headphones'))this.phones=false;else PD.st=Math.min(PD.smax,PD.st+2*dt)}
  if(this.spk){if(!hasItem('speaker')||Pl.veh||Pl.in)this.spk=false;else if(moved<.3){this.tip-=dt;if(this.tip<=0){this.tip=9+Math.random()*7;const near=NPC.act.filter(d=>d.mode==='norm'&&d.type==='civ'&&!d.fixed&&Math.hypot(d.x-x,d.y-y)<110);
      if(near.length){const d=near[Math.floor(Math.random()*near.length)],g=this.day();d.em='🎵';d.emt=2;try{NPC.toward(d,x+(Math.random()<.5?-16:16),y+4,'🎵',12,18)}catch(e){}if(g.tips<30){const n=Math.min(30-g.tips,1+Math.floor(Math.random()*3));g.tips+=n;Eco.earn(n,'Work: busking')}}}}else this.tip=Math.max(this.tip,5)}
  this.widget()}};
for(const id of Gad.IDS){ITEMS[id].gad=1}
ITEMS.headphones.d='Use: your own soundtrack, and stamina comes back a bit faster.';ITEMS.speaker.d='Use: stand still with it playing and passers-by may tip you (up to $30 a day).';ITEMS.tablet.d='Use: city news, weather, bus lines, or an e-book for some energy.';ITEMS.laptop.d='Use: remote work for money, twice a day.';ITEMS.smartwatch.d='Use: shows a watch with the time, your steps, health and energy.';
{const ou=useSlot;useSlot=function(i){const s=PD.inv[i];if(s&&ITEMS[s.id]&&ITEMS[s.id].gad&&s.id!=='phone'){Gad.use(s.id);return}return ou.apply(this,arguments)}}
/* headphones and the speaker play their own tune (needs Music on in Settings) */
Mus.P.gadget={bpm:96,ch:[[48,'M'],[53,'M'],[57,'m'],[55,'M']],arp:.85,drum:1,pad:.5};
{const ow=Mus.want;Mus.want=function(){return(Gad.phones||Gad.spk)&&state!=='menu'?'gadget':ow.apply(this,arguments)}}
{const og=genWorld;genWorld=function(){Gad.phones=Gad.spk=Gad.watch=false;Gad.steps=0;Gad.last=null;return og.apply(this,arguments)}}
{const ol=Legal.update;Legal.update=function(dt){try{Gad.update(dt)}catch(e){console.warn('gadgets',e)}return ol.apply(this,arguments)}}
