'use strict';
/* ===== MUSIC: generated live with Web Audio (no audio files) =====
   One quiet chord loop whose mood follows the game: menu, daytime, night, danger (wanted / fighting), and custody.
   Rain has its own sound effects slider. Audio starts after the first click or key. */
const Mus={ac:null,bus:null,rain:null,rg:null,step:0,bar:0,next:0,mood:'',iv:null,
 N:m=>440*Math.pow(2,(m-69)/12),
 /* chords as [root midi, third, fifth, seventh offsets are built from the quality] */
 P:{menu:{bpm:66,ch:[[57,'m'],[53,'M'],[48,'M'],[55,'M']],arp:.5,drum:0,pad:.9},
    day:{bpm:78,ch:[[48,'M'],[55,'M'],[57,'m'],[53,'M']],arp:.6,drum:0,pad:.8},
    night:{bpm:62,ch:[[50,'m'],[46,'M'],[53,'M'],[48,'M']],arp:.3,drum:0,pad:1},
    danger:{bpm:104,ch:[[52,'m'],[48,'M'],[50,'M'],[47,'m']],arp:.5,drum:1,pad:.55},
    jail:{bpm:48,ch:[[50,'m'],[50,'m'],[46,'M'],[50,'m']],arp:.1,drum:0,pad:1}},
 want(){if(typeof state==='undefined')return'day';if(state==='menu')return'menu';
  try{if((typeof Prison!=='undefined'&&Prison.on)||(typeof Jail!=='undefined'&&Jail.on)||(typeof Cell!=='undefined'&&Cell.on))return'jail';
   if(PD.heat>0)return'danger'}catch(e){}
  return Env.t>=20||Env.t<5.5?'night':'day'},
 on(){return Cfg.music!==false},
 init(){if(this.ac)return true;try{const A=window.AudioContext||window.webkitAudioContext;if(!A)return false;const a=this.ac=new A();this.bus=a.createGain();this.bus.gain.value=0;this.bus.connect(a.destination);
  /* Keep the music's percussion noise separate from the rain. */
  const len=a.sampleRate*2,b=a.createBuffer(1,len,a.sampleRate),d=b.getChannelData(0);for(let i=0;i<len;i++)d[i]=Math.random()*2-1;
  this.noise=b;this.rain=this.makeRain();this.rg=this.rainSound(true).gain;
  this.next=a.currentTime+.2;this.iv=setInterval(()=>this.tick(),90);return true}catch(e){return false}},
 makeRain(){
  /* Render once at 24 kHz so individual drops need no timers or live audio nodes. */
  const rate=24000,len=rate*12,b=this.ac.createBuffer(2,len,rate),left=b.getChannelData(0),right=b.getChannelData(1);
  for(const side of [left,right]){
   /* Distant rain. Warm up both filters with the end of the loop. */
   for(let i=0;i<len;i++)side[i]=Math.random()*2-1;
   let fast=0,slow=0;
   for(let i=-256;i<len;i++){
    const x=side[i<0?len+i:i];fast+=.32*(x-fast);slow+=.055*(x-slow);
    if(i>=0)side[i]=.42*(fast-slow)
   }
  }
  /* Small splashes scattered across the stereo field, with occasional close drops. */
  for(let j=0;j<12*110;j++){
   const start=Math.floor(Math.random()*len),pan=Math.random(),near=Math.random()<.1;
   const amp=(near?.52:.19)*(.5+.5*Math.random()),l=amp*Math.sqrt(1-pan),r=amp*Math.sqrt(pan);
   const freq=2*Math.PI*(750+Math.random()*(near?1500:3400))/rate;
   const c=.9*Math.cos(freq),s=.9*Math.sin(freq),decay=Math.exp(-1/(rate*(.006+.015*Math.random())));
   let x=0,y=0,env=1;
   for(let i=0;env>.002;i++){
    const next=c*x-s*y+.3*(Math.random()*2-1);
    y=s*x+c*y;x=next;
    const k=(start+i)%len,drop=y*env*Math.min(1,i/16);
    left[k]+=drop*l;right[k]+=drop*r;env*=decay
   }
  }
  return b
 },
 rainSound(loop){
  const a=this.ac,s=a.createBufferSource(),gain=a.createGain();
  s.buffer=this.rain;s.loop=loop;gain.gain.value=0;
  s.connect(gain);gain.connect(Sfx.output(a,'rain'));s.start();return {source:s,gain}
 },
 previewRain(){
  if(!this.init())return;const a=this.ac;if(a.state==='suspended')a.resume();
  const {source,gain}=this.rainSound(false),n=a.currentTime;
  gain.gain.setTargetAtTime(.12,n,.05);gain.gain.setTargetAtTime(0,n+.95,.08);source.stop(n+1.45)
 },
 /* one soft voice */
 tone(t,hz,dur,type,vol,att,lp){const a=this.ac,o=a.createOscillator(),g=a.createGain(),f=a.createBiquadFilter();o.type=type;o.frequency.value=hz;f.type='lowpass';f.frequency.value=lp||1800;
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+att);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(f);f.connect(g);g.connect(this.bus);o.start(t);o.stop(t+dur+.05)},
 kick(t,v){const a=this.ac,o=a.createOscillator(),g=a.createGain();o.frequency.setValueAtTime(130,t);o.frequency.exponentialRampToValueAtTime(42,t+.14);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+.22);o.connect(g);g.connect(this.bus);o.start(t);o.stop(t+.25)},
 hat(t,v){const a=this.ac,s=a.createBufferSource(),g=a.createGain(),f=a.createBiquadFilter();s.buffer=this.noise;f.type='highpass';f.frequency.value=7000;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+.05);s.connect(f);f.connect(g);g.connect(this.bus);s.start(t,Math.random());s.stop(t+.06)},
 notes(root,q){return q==='m'?[root,root+3,root+7,root+10]:[root,root+4,root+7,root+11]},
 /* schedule everything that falls in the next 0.4 seconds */
 tick(){const a=this.ac;if(!a)return;const on=this.on()&&!document.hidden&&state!=='dead';
  const tg=on?Math.max(0,Math.min(1,Cfg.musVol===undefined?.5:Cfg.musVol))*.5:0;this.bus.gain.setTargetAtTime(tg,a.currentTime,.4);
  const rn=(typeof Env!=='undefined'&&state==='play'?Math.min(1,Env.rain||0):0)*.12*(typeof Pl!=='undefined'&&Pl.in?.35:1);this.rg.gain.setTargetAtTime(rn,a.currentTime,.8);
  if(!on){this.next=Math.max(this.next,a.currentTime+.1);return}
  if(a.currentTime>this.next+1)this.next=a.currentTime+.1;
  while(this.next<a.currentTime+.4){const m=this.P[this.mood||'day'],e=60/m.bpm/2;this.play(this.next,e);this.next+=e;this.step++}},
 play(t,e){let s=this.step%8;if(s===0){this.bar++;const w=this.want();if(w!==this.mood)this.mood=w}const m=this.P[this.mood||'day'],c=m.ch[(this.bar-1+4000)%4],n=this.notes(c[0],c[1]);
  if(s===0){/* pad: three notes, slow swell over the bar */
   for(const k of[n[0]+12,n[1]+12,n[2]+12,n[3]+12])this.tone(t,this.N(k),e*8.5,'triangle',.05*m.pad,e*3,900);
   this.tone(t,this.N(n[0]),e*7,'sine',.16,.05,300)}
  if(m.drum){if(s%4===0)this.kick(t,.32);if(s%2===1)this.hat(t,.05);if(s===4||s===7)this.tone(t,this.N(n[0]),e*.9,'sawtooth',.05,.01,420)}
  else if(s===4)this.tone(t,this.N(n[0]),e*3,'sine',.09,.04,300);
  if(Math.random()<m.arp*(s%2===0?1:.55)){const k=n[(Math.random()*4)|0]+12+(Math.random()<.4?12:0);this.tone(t,this.N(k),e*3.2,'sine',.06,.01,2600)}}};
/* browsers only allow sound after the player has interacted */
{const go=()=>{if(Mus.init()&&Mus.ac.state==='suspended')Mus.ac.resume()};addEventListener('pointerdown',go,{capture:true});addEventListener('keydown',go,{capture:true})}
document.addEventListener('visibilitychange',()=>{if(Mus.ac)document.hidden?Mus.ac.suspend():Mus.ac.resume()});
