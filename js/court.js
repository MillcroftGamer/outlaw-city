'use strict';
/* ===== LEGAL: arrest, booking, court cases, evidence, lawyers, hearings, fines & bail, criminal record, record effects.
   Extends the existing Jail (crime records / charges). A case is created from the existing seen charges when you are arrested. ===== */
const LAWYERS=[
 {n:'Pat Dunn',t:'Public Defender',exp:1,fee:0,bio:'Overworked but honest. Free of charge.'},
 {n:'Marcus Hale',t:'Junior Associate',exp:2,fee:220,bio:'Eager and cheap. Knows the basics.'},
 {n:'Diane Okafor',t:'Criminal Defence Attorney',exp:3,fee:650,bio:'Twelve years in this courthouse.'},
 {n:'Victor Vane',t:'Senior Partner',exp:4,fee:1600,bio:'Expensive. Rarely loses.'}];
const EVN={witness:'Witness statement',report:'Police report',camera:'Security camera footage',vehicle:'Vehicle records',incident:'Recorded incident',item:'Item connected to the case',officer:'Officer statement'};
const OUTN={dismissed:'Charges dismissed',notguilty:'Not guilty',guilty:'Guilty',reduced:'Guilty - reduced sentence',fine:'Guilty - fine instead of prison',served:'Guilty - time already served'};
const fh=h=>{h=Math.max(0,h);if(h<1)return Math.max(1,Math.round(h*60))+' min';const d=Math.floor(h/24),r=h-d*24;return(d?d+'d ':'')+((r>=.05||!d)?(Math.round(r*10)/10)+'h':'')};
const absT=()=>Ev.day*24+Env.t;
const clk=t=>{t=((t%24)+24)%24;const h=t|0,m=Math.floor((t-h)*60);return String(h).padStart(2,'0')+':'+String(m).padStart(2,'0')};
const dayT=a=>'Day '+(Math.floor(a/24)+1)+' '+clk(a%24);
const mny=n=>'$'+Math.round(n).toLocaleString();
const Legal={cust:null,credit:0,fh,
 S(){return PD.legal||(PD.legal={rec:[],cases:[],fines:[],served:0,arrests:0,seq:0,fseq:0,owed:0,warnDay:-9})},
 init(){PD.legal=null;this.S();this.cust=null;this.credit=0;this.cd=0;PD.name=NPC.rn()<.5?pickN(FN)+' '+pickN(LNM):pickN(FN)+' '+pickN(LNM)},
 /* ---------- evidence ---------- */
 evAdd(r,e){r.ev=r.ev||[];if(r.ev.some(x=>x.t===e.t&&x.d===e.d))return;r.ev.push(e)},
 camNear(k){if(Pl.in){const b=Pl.in;return !!((b.biz&&b.biz!=='vend')||b.leg||b.n==='Office')&&hash(b.x,b.y,31)<.75}
  for(const b of World.blds){if(!b.biz||b.ab)continue;const bx=(b.x+b.dc)*TS+8,by=(b.y+b.h)*TS;if(Math.hypot(bx-Pl.x,by-Pl.y)<90&&hash(b.x,b.y,31)<.7)return true}
  return(k==='cartheft'||k==='hitrun'||k==='reckless')&&typeof Transport!=='undefined'&&Transport.isInt(Pl.x/TS|0,Pl.y/TS|0)&&hash(Pl.x|0,Pl.y|0,32)<.6},
 evGen(r){const k=r.k;r.ev=[];let ws=[];
  if(Pl.in)ws=Int.o.filter(o=>o.k==='ipn'&&o.d).slice(0,2).map(o=>o.d);else ws=NPC.act.filter(d=>d.mode!=='down'&&d.type!=='crim'&&d.id!==r.v&&Math.hypot(d.x-Pl.x,d.y-Pl.y)<150).slice(0,3);
  ws.forEach(d=>this.evAdd(r,{t:'witness',d:'Statement of '+d.name,s:12}));
  if(typeof Law!=='undefined'&&!Pl.in&&Law.policeNear(180))this.evAdd(r,{t:'officer',d:'An officer saw the incident',s:26});
  if(k==='firearm'||k==='murder'||k==='copkill')this.evAdd(r,{t:'incident',d:'Emergency call logged',s:12});
  if(k==='cartheft'||k==='hitrun'||k==='reckless'){const v=Pl.veh;this.evAdd(r,{t:'vehicle',d:'Vehicle record'+(v&&v.plate?' (plate '+v.plate+')':''),s:22})}
  if(this.camNear(k))this.evAdd(r,{t:'camera',d:'Security camera footage',s:30});
  if(r.seen)this.evAdd(r,{t:'report',d:'Police report filed',s:15})},
 itemEv(L){const hi=ITEMS[heldId()],w=hi&&hi.type==='weapon'?hi.id:null;if(!w)return;for(const r of L)if(['assault','assaultcop','firearm','murder','copkill','burglary'].includes(r.k))this.evAdd(r,{t:'item',d:'Seized: '+ITEMS[w].n,s:14})},
 need(k){return Math.min(60,18+JCH[k][1]*4)},
 /* ---------- fines / bail ---------- */
 owed(){return this.S().fines.filter(f=>!f.paid).reduce((a,f)=>a+f.amt,0)},
 addFine(amt,why){const S=this.S(),f={id:'F'+String(++S.fseq).padStart(3,'0'),amt:Math.round(amt),why,day:Ev.day,paid:0,warned:0};S.fines.push(f);return f},
 atDesk(){const b=Pl.in;return !!(b&&(b.leg==='police'||b.leg==='court'))},
 payFine(f){if(f.paid)return false;if(PD.money<f.amt){toast('You do not have '+mny(f.amt)+' in cash.');return false}if(!Eco.spend(f.amt,'Fine: '+f.why))return false;f.paid=1;f.pday=Ev.day;toast('Fine paid: '+mny(f.amt));if(!this.S().fines.some(x=>!x.paid))try{Fac.add('police',1,'Fines paid',true)}catch(e){};return true},
 minor(d,oa){const fine=40*Math.ceil(PD.heat||1),c=[];
  if(PD.money>=fine)c.push(['Pay the fine now ('+mny(fine)+')',()=>{if(!Eco.spend(fine,'Fines: police fine'))return null;d.cash+=fine;PD.heat=0;PD.rep=Math.min(100,PD.rep+3);this.log('Paid fine '+mny(fine)+' (disturbing the peace)');return N("Alright. You're free to go. Behave yourself.",['OK',()=>null])}]);
  c.push(['Take a fine notice (pay at a police station or court)',()=>{this.addFine(fine,'Disturbing the peace');PD.heat=0;NPC.confiscate&&0;d.cash+=0;return N("Here is your notice for "+mny(fine)+". Pay it at any police station or court. Unpaid fines are not forgotten.",['OK',()=>null])}]);
  c.push(['Resist!',()=>{damage(15);Jail.add('resist');PD.heat=Math.min(5,PD.heat+1);PD.rep=Math.max(-100,PD.rep-5);d.cool=NPC.clock+4;return null}],['Run!',()=>NPC.runAway(d,5)]);
  return N("Stop right there! You're wanted for disturbing the peace. That is a "+mny(fine)+' fine.'+(this.owed()?'\nYou also owe '+mny(this.owed())+' in unpaid fines.':''),...c)},
 log(t){const S=this.S();S.rec.unshift({id:'-',day:Ev.day,note:t});if(S.rec.length>60)S.rec.pop()},
 /* unpaid fines change how police treat you */
 policeCheck(){const S=this.S(),o=this.owed();if(!o||PD.heat>0||Jail.on||this.cust||state!=='play'||Pl.in||Pl.veh||S.warnDay===Ev.day)return;
  const cop=NPC.act.find(d=>d.type==='police'&&d.mode==='norm'&&Math.hypot(d.x-Pl.x,d.y-Pl.y)<40);if(!cop)return;S.warnDay=Ev.day;const fs=S.fines.filter(f=>!f.paid);fs.forEach(f=>f.warned++);const late=fs.some(f=>f.warned>=3);
  Dlg.open(cop,N('"'+PD.name+'? You have '+mny(o)+' in unpaid fines'+(late?' and you have ignored us three times. That is an offence.':'. Sort it out.')+'"',
   ['Pay now ('+mny(o)+')',()=>{if(PD.money<o)return N('"You cannot afford it? Then get the money. Soon."',['OK',()=>null]);S.fines.filter(f=>!f.paid).forEach(f=>this.payFine(f));return N('"Thank you. That is all."',['OK',()=>null])}],
   ['Later, officer.',()=>{PD.rep=Math.max(-100,PD.rep-1);if(late){Jail.add('unpaid');PD.heat=Math.max(PD.heat,2);NPC.lastCrime=NPC.clock;Jail.reported();return N('"Not good enough. You are under arrest for failing to pay."',['...',()=>arrestNode(cop)])}return N('"Do not make me come back."',['OK',()=>null])}],
   ['Run!',()=>{PD.heat=Math.max(PD.heat,1);NPC.lastCrime=NPC.clock;NPC.runAway(cop,5);return null}]))},
 bailFor(c){const bad=c.charges.some(x=>x.k==='murder'||x.k==='copkill'||x.k==='escape');if(bad||c.w>12)return 0;return Math.max(150,Math.round(c.w*80*Eco.ci()/10)*10)},
 nextHearing(){const t=absT()+6,d=Math.floor(t/24),h=t-d*24;return h<=9?d*24+9:(d+1)*24+9},
 warrant(){return this.S().cases.some(c=>c.status==='warrant')},
 where(){if(Pl.in)return bName(Pl.in);const s=World.sites[World.region[Math.min(H-1,Pl.y/TS|0)*W+Math.min(W-1,Pl.x/TS|0)]];return s.n},
 /* ---------- overlay screens (same pixel style as the rest of the game) ---------- */
 scr(title,html,btns){let el=document.getElementById('legal');if(!el){el=document.createElement('div');el.id='legal';el.style.cssText='position:fixed;inset:0;background:rgba(8,10,14,.96);color:#dfe6f0;z-index:50;display:none;flex-direction:column;align-items:center;justify-content:center;font-family:monospace;padding:20px;overflow:auto';document.body.appendChild(el)}
  el.style.display='flex';if(state!=='jail'){if(state==='dlg'&&Dlg.close)Dlg.close(true);state='jail'}
  el.innerHTML='<div style="border:3px solid #55657d;background:#141922;padding:18px 24px;max-width:640px;width:92%"><div style="font-size:22px;color:#e8c14a;margin-bottom:10px;text-align:center">'+title+'</div><div style="font-size:13px;color:#c0c8d6;line-height:1.55">'+html+'</div><div id="lgb" style="margin-top:14px;display:flex;flex-wrap:wrap;gap:8px;justify-content:center"></div></div>';
  const bx=document.getElementById('lgb');for(const[t,f,dis]of btns){const b=document.createElement('button');b.textContent=t;b.style.cssText='font:inherit;font-size:14px;padding:7px 16px;background:#2a3446;color:#fff;border:2px solid #55657d;cursor:pointer';if(dis){b.disabled=true;b.style.opacity=.45}b.onclick=()=>{f()};bx.appendChild(b)}},
 hide(to){const el=document.getElementById('legal');if(el)el.style.display='none';if(to!==false){state='play';show('play')}},
 /* time can pass in custody, but never faster than the game allows */
 skip(h,label,done){const steps=36,dh=h/steps;let i=0;this.scr(label,'<div style="text-align:center">Time passes...<div style="margin:12px auto;width:300px;height:12px;background:#222;border:2px solid #55657d"><div id="lgp" style="height:100%;width:0;background:#e8c14a"></div></div><div id="lgt"></div></div>',[]);
  const iv=setInterval(()=>{i++;this.adv(dh);const p=document.getElementById('lgp');if(p)p.style.width=Math.round(i/steps*100)+'%';const t=document.getElementById('lgt');if(t)t.textContent=dayT(absT());if(i>=steps){clearInterval(iv);done&&done()}},60)},
 adv(h){Env.t=(Env.t+h)%24;if(this.cust==='remand')this.credit+=h;if(typeof Prison!=='undefined'&&Prison.on)Prison.srv+=h},
 /* ---------- arrest -> booking ---------- */
 canArrest(){return !Jail.on&&!this.cust&&NPC.clock>=Jail.arrCd&&(Jail.days()>=2||this.warrant())},
 arrest(d){if(!this.canArrest())return;this.S().caught=0;Jail.on=true;this.cust='arrest';if(Dlg.close)Dlg.close(true);
  if(Pl.veh){try{Pl.veh.spd=0;Veh.exit()}catch(e){}if(Pl.veh){Pl.veh.drv=false;Pl.veh=null}}
  const loc=this.where();this.scr('🚔 ARRESTED','<div style="text-align:center;font-size:15px">'+d.name+' pushes you against the wall.<br><br><span style="font-size:30px">⛓️</span><br><br>"Hands behind your back. You do not have to say anything."</div>',[]);
  setTimeout(()=>{let c=this.S().cases.find(x=>x.status==='warrant');this.calm();NPC.confiscate();if(!c)c=this.mkCase(d,loc);else{c.status='booked';c.t=absT()}this.booking(c,d,loc)},1500)},
 calm(){for(const d of NPC.act){d.aw=0;d.peak=0;if(d.mode==='chase'||d.host){d.mode='norm';d.host=0;d.goal=null}}NPC.lastCrime=-99;NPC.told=0;try{if(Transport.cop){Transport.cop.cop=false;Transport.cop=null}}catch(e){}},
 mkCase(d,loc){const S=this.S(),seen=Jail.seen();this.itemEv(seen);const c={id:'C'+String(++S.seq).padStart(3,'0'),day:Ev.day,t:absT(),loc,officer:d?d.name:'Officer',heat:PD.heat,
   charges:seen.map(x=>({k:x.k,t:x.t,v:x.v,ev:(x.ev||[]).slice()})),status:'booked',lawyer:-1,bail:0,bailPaid:0,att:0,coop:0,missed:0};
  seen.forEach(x=>{x.case=c.id});c.w=c.charges.reduce((a,x)=>a+JCH[x.k][1],0);c.bail=this.bailFor(c);c.hear=this.nextHearing();S.cases.push(c);S.arrests++;
  try{Fac.add('police',-1,'Arrested',true)}catch(e){}return c},
 chargeLines(c){const m={};for(const x of c.charges)m[x.k]=(m[x.k]||0)+1;return Object.keys(m).map(k=>JCH[k][0]+(m[k]>1?' ×'+m[k]:''))},
 booking(c,d,loc){const R=this.rsum(),ev=c.charges.reduce((a,x)=>a+x.ev.length,0);
  this.scr('📋 BOOKING','<table style="width:100%;border-collapse:collapse">'+[['Name',PD.name],['Case number',c.id],['Recorded charges',this.chargeLines(c).join('<br>')||'-'],['Evidence on file',ev+' item'+(ev===1?'':'s')],['Arresting officer',c.officer],['Arrest location',c.loc||loc],['Date and time',dayT(c.t)],
    ['Criminal record',R.conv+' conviction'+(R.conv===1?'':'s')+' · '+R.arrests+' arrest'+(R.arrests===1?'':'s')+' · '+Record.label()],['Wanted level',c.heat?'★'.repeat(Math.min(5,c.heat))+' ('+c.heat+')':'none'],['Hearing',dayT(c.hear)],['Bail',c.bail?mny(c.bail):'Not available']].map(r=>'<tr><td style="padding:3px 10px 3px 0;color:#8fa0b8;vertical-align:top">'+r[0]+'</td><td>'+r[1]+'</td></tr>').join('')+'</table>',
   [['Continue',()=>this.bookOpts(c)]])},
 bookOpts(c){PD.heat=0;const lw=c.lawyer>=0?LAWYERS[c.lawyer].n:'none (you represent yourself)';
  this.scr('🏛 CUSTODY OPTIONS','Case '+c.id+'. Your hearing is at <b>'+dayT(c.hear)+'</b>.<br>Lawyer: '+lw+'<br>Cash: '+mny(PD.money)+(c.bail?'<br>Bail: '+mny(c.bail)+' (returned if you attend your hearing)':'<br>Bail is not available for these charges.'),
   [['Hire a lawyer',()=>this.lawyerScr(c,()=>this.bookOpts(c))],['Post bail '+(c.bail?mny(c.bail):''),()=>this.bail(c),!c.bail||c.bailPaid||PD.money<c.bail],['Wait in custody for the hearing',()=>this.remand(c)]])},
 lawyerScr(c,back){this.scr('⚖ DEFENCE LAWYERS','Your lawyer reviews the evidence and decides what defence options you have. Without one you represent yourself.',
   LAWYERS.map((l,i)=>[l.n+' ('+l.t+') '+(l.fee?mny(this.fee(l)):'free'),()=>{this.hire(c,i);back()},c.lawyer===i||(l.fee&&PD.money<this.fee(l))]).concat([['Represent myself',()=>{if(c.lawyer<0){back();return}c.lawyer=-1;back()}],['Back',back]]))},
 fee(l){return Math.round(l.fee*Eco.ci()/10)*10},
 hire(c,i){if(c.lawyer===i)return false;const l=LAWYERS[i],f=this.fee(l);if(c.lawyer>=0&&c.lawyer!==i)toast('You already paid '+LAWYERS[c.lawyer].n+'. Fees are not refunded.');if(f&&!Eco.spend(f,'Legal fees: '+l.n))return false;c.lawyer=i;c.fee=(c.fee||0)+f;toast('⚖ '+l.n+' now represents you.');return true},
 bail(c){if(c.bailPaid||!c.bail||PD.money<c.bail||!Eco.spend(c.bail,'Bail: '+c.id)){return}c.bailPaid=c.bail;c.status='bail';c.hear=this.nextHearing();this.release(c,'bail')},
 release(c,how){this.cust=null;Jail.on=false;Jail.arrCd=NPC.clock+40;PD.heat=0;this.hide();toast('You are free on bail. Hearing: '+dayT(c.hear)+' at the courthouse ('+mny(c.bailPaid)+' bail posted).')},
 remand(c){c.status='custody';this.cust='remand';this.credit=0;const hrs=Math.max(.5,c.hear-absT());
  this.skip(hrs,'🔒 HOLDING CELL',()=>this.toCourt(c))},
 /* ---------- court hearing ---------- */
 courtB(){return World.blds.find(b=>b.leg==='court')},
 hearing(c){const H={plea:null,strat:null,cred:0,mw:1,mc:1,len:0,adm:0,why:[],q:0};this.H=H;c.status='hearing';c.att=1;this.cust=this.cust||'hearing';
  this.dlg(this.nOpen(c,H),c)},
 dlg(n,c){Dlg.d=null;Dlg.title='⚖ '+c.id+' · The People v. '+PD.name;Dlg.go(n);if(state!=='dlg')show('dlg')},
 lw(c){return c.lawyer>=0?LAWYERS[c.lawyer]:null},
 evText(c){return c.charges.map(x=>{const e=x.ev,eff=e.reduce((a,y)=>a+y.s,0),lab=eff>=this.need(x.k)+20?'strong':eff>=this.need(x.k)-8?'moderate':'weak';return '• '+JCH[x.k][0]+' ['+lab+']: '+(e.length?e.map(y=>EVN[y.t]+(y.d&&y.t==='witness'?' ('+y.d.replace('Statement of ','')+')':'')).join(', '):'no evidence on file')}).join('\n')},
 nOpen(c,H){const l=this.lw(c);
  return N('The court is in session. '+c.id+': The People v. '+PD.name+'.\n\nCharges: '+this.chargeLines(c).join(', ')+'\nCounsel: '+(l?l.n+' ('+l.t+')':'none (you represent yourself)')+'\n\nHow do you plead?',
   ['Not guilty',()=>{H.plea='ng';return this.nEvidence(c,H)}],['Guilty',()=>{H.plea='g';H.len+=14;H.cred+=6;H.adm=1;H.why.push('You pleaded guilty and accepted responsibility, which the court noted.');return this.nPros(c,H)}],/* a guilty plea goes straight to the prosecution and the sentence: no evidence review, no defence, no cross-examination */
   ['Ask for a lawyer',()=>this.nLawyers(c,H)])},
 nLawyers(c,H){const ch=LAWYERS.map((l,i)=>[l.n+' - '+l.t+' - '+(l.fee?mny(this.fee(l)):'free'),()=>{this.hire(c,i);return this.nOpen(c,H)}]);ch.push(['Back',()=>this.nOpen(c,H)]);return N('The judge allows a short recess to arrange counsel. Cash: '+mny(PD.money)+'\n'+LAWYERS.map(l=>l.n+': '+l.bio).join('\n'),...ch)},
 nEvidence(c,H){const l=this.lw(c);return N('EVIDENCE BEFORE THE COURT\n'+this.evText(c)+'\n\n'+(l?l.n+': "'+['I will do what I can.','I have reviewed the file. Some of this is weak.','I know where this case is thin.','Leave the evidence to me.'][l.exp-1]+'"':'You have no lawyer to explain what this means.'),
   ['Hear the prosecution',()=>this.nPros(c,H)])},
 nPros(c,H){const tot=c.charges.reduce((a,x)=>a+x.ev.reduce((b,y)=>b+y.s,0),0),n=c.charges.reduce((a,x)=>a+x.ev.length,0);
  return N('PROSECUTION: "Your Honour, the State has '+n+' item'+(n===1?'':'s')+' of evidence. '+(tot>120?'The case is overwhelming.':tot>60?'The case is solid.':tot>20?'The case rests on limited material.':'We acknowledge the evidence is thin.')+'"',
   H.plea==='g'?['Hear the sentence',()=>this.nVerdict(c,H)]:['Hear the defence',()=>this.nDef(c,H)])},
 nDef(c,H){const l=this.lw(c),x=l?l.exp:0,hasW=c.charges.some(y=>y.ev.some(e=>e.t==='witness')),hasC=c.charges.some(y=>y.ev.some(e=>e.t==='camera'||e.t==='vehicle')),ch=[];
  const pick=(txt,fn)=>[txt,()=>{fn();return this.nQ1(c,H)}];
  if(hasW)ch.push(pick('Challenge the witnesses',()=>{H.mw=x?[1,.8,.65,.5,.35][x]:.9;H.why.push('Witness reliability was questioned.')}));
  if(hasC&&x>=2)ch.push(pick('Question the camera and vehicle records',()=>{H.mc=[1,1,.7,.5,.4][x];H.why.push('The footage and records were challenged.')}));
  ch.push(pick('Argue mitigating circumstances',()=>{H.len+=6+x*3;H.why.push('Mitigating circumstances were argued.')}));
  if(PD.rep>=10||x>=2)ch.push(pick('Call a character witness',()=>{H.cred+=6;H.why.push('A character witness spoke for you.')}));
  ch.push(pick('Say nothing',()=>{}));
  return N('DEFENCE: '+(l?'"'+l.n+': Your Honour, my client will answer the court. Here are the lines we can take."':'You speak for yourself. Choose how to argue your case.'),...ch)},
 nQ1(c,H){const ev=c.charges.reduce((a,x)=>a+x.ev.reduce((b,y)=>b+y.s,0),0);
  return N('JUDGE: "Do you have anything to say about the events?"',
   ['"I am sorry, Your Honour. I made a mistake."',()=>{H.cred+=8;H.adm=1;H.why.push('You showed remorse.');return this.nQ2(c,H)}],
   ['"I was not there."',()=>{if(ev>=40){H.cred-=12;H.why.push('Your claim was contradicted by the evidence.')}else{H.cred+=2}return this.nQ2(c,H)}],
   ['"This is a setup!"',()=>{H.cred-=10;H.why.push('Your outburst did not help.');return this.nQ2(c,H)}])},
 nQ2(c,H){const cv=PD.cv|0;return N('JUDGE: "Have you been in trouble with the law before?"',
   ['"No, never."',()=>{if(cv===0){H.cred+=6;H.why.push('A clean record counted in your favour.')}else{H.cred-=12;H.why.push('You lied about your record.')}return this.nVerdict(c,H)}],
   ['"Yes, but I have changed."',()=>{if(cv>0){H.cred+=3;H.why.push('You were honest about your past.')}return this.nVerdict(c,H)}],
   ['"That is none of your business."',()=>{H.cred-=6;H.why.push('You showed contempt.');return this.nVerdict(c,H)}])},
 /* the verdict is calculated from the evidence, the defence and your answers: nothing here is random */
 judge(c,H){const l=this.lw(c),x=l?l.exp:0,prior=Math.min(4,PD.cv|0),res=[];let W=0,maxEv=0,mar=0;
  for(const ch of c.charges){const w=JCH[ch.k][1],need=this.need(ch.k);let eff=0;for(const e of ch.ev)eff+=e.s*(e.t==='witness'?H.mw:(e.t==='camera'||e.t==='vehicle')?H.mc:1);if(H.adm&&ch.ev.length)eff+=10;
   const m=eff-need-x*5-H.cred*.8-H.len*.4-(c.coop?6:0)+prior*3+(c.missed?10:0),pr=H.plea==='g'||m>0;res.push({k:ch.k,w,eff,need,m,pr});maxEv=Math.max(maxEv,eff);if(pr){W+=w;mar+=m}}
  const pc=res.filter(r=>r.pr);let type;
  if(!pc.length)type=(maxEv<this.need(c.charges[0].k)*.5||x>=3&&maxEv<45)?'dismissed':'notguilty';
  else{const avg=mar/pc.length,mult=1+.5*Math.min(2,PD.cv|0),h0=Math.round(W*2.4*(W>=2&&(PD.cv|0)>0?mult:1)*10)/10;
   if(W<=3&&((PD.cv|0)===0||x>=2||(H.plea==='g'&&H.cred>=0)))type='fine';
   else if((avg<18&&(H.cred>=0||x>=3))||(H.plea==='g'&&H.cred>=0&&h0>2))type='reduced';else type='guilty';
   var hours=type==='reduced'?Math.round(h0*.6*10)/10:h0,fine=type==='fine'?Math.round(90*W*Eco.ci()/10)*10:0}
  if((type==='guilty'||type==='reduced')&&hours<.4)type='served'
  return{type,W,hours:hours||0,fine:fine||0,res,proven:pc.length}},
 nVerdict(c,H){const o=this.judge(c,H);c.out=o;const why=H.why.slice(0,4).join(' ')||'The judge weighed the evidence.';
  let t='VERDICT: '+OUTN[o.type].toUpperCase()+'\n\n'+c.charges.map((x,i)=>JCH[x.k][0]+': '+(o.res[i].pr?'proven':'not proven')).join('\n');
  if(o.type==='fine')t+='\n\nFine: '+mny(o.fine);else if(o.type==='guilty'||o.type==='reduced')t+='\n\nSentence: '+fh(o.hours)+' in prison';
  t+='\n\n'+why;const ch=[];
  if(o.type==='fine'&&PD.money>=o.fine)ch.push(['Pay the fine now ('+mny(o.fine)+')',()=>{this.apply(c,o,true);return null}]);
  ch.push([o.type==='guilty'||o.type==='reduced'?'Accept the sentence':'Leave the courtroom',()=>{this.apply(c,o,false);return null}]);return N(t,...ch)},
 apply(c,o,payNow){const S=this.S(),R=Jail.R();for(let i=R.length-1;i>=0;i--)if(R[i].case===c.id)R.splice(i,1);
  c.status='closed';c.vt=absT();const conv=['guilty','reduced','fine','served'].includes(o.type);
  if(c.bailPaid){Eco.q(c.bailPaid,'Bail returned: '+c.id);c.bailPaid=0}
  if(conv){PD.cv=(PD.cv|0)+1;PD.rep=Math.max(-100,PD.rep-3);try{Fac.add('police',-3,'Convicted',true)}catch(e){}const cost=Math.min(PD.money,20*o.W);if(cost>0)Eco.spend(cost,'Court costs: '+c.id)}
  else{PD.rep=Math.min(100,PD.rep+1);try{Fac.add('police',2,'Cleared by court',true)}catch(e){}}
  let f=null;if(o.type==='fine'){f=this.addFine(o.fine,c.id+' fine');if(payNow)this.payFine(f)}
  S.rec.unshift({id:c.id,day:Ev.day,t:c.t,loc:c.loc,officer:c.officer,charges:this.chargeLines(c),verdict:OUTN[o.type],type:o.type,hours:o.hours,fine:o.fine,lawyer:c.lawyer,conv});if(S.rec.length>60)S.rec.pop();
  PD.heat=0;this.cust=null;S.served+=Math.round(this.credit*10)/10;this.credit=0;this.H=null;
  if(o.type==='guilty'||o.type==='reduced'){this.transfer(o.hours,c)}else{Jail.on=false;Jail.arrCd=NPC.clock+30;toast(OUTN[o.type]+(f&&!f.paid?'. Fine due: '+mny(f.amt)+' (pay at the courthouse reception).':'.'))}},
 transfer(h,c){Jail.on=true;this.scr('🚐 TRANSFER','You are being transferred to prison.<br>Sentence: <b>'+fh(h)+'</b>',[]);setTimeout(()=>{this.hide(false);if(typeof Prison!=='undefined')Prison.admit(h,c);else{this.skip(h,'Prison',()=>{this.hide();Jail.on=false})}},1500)},
 /* missed hearings while on bail */
 update(dt){this.cd=(this.cd||0)-dt;if(this.cd>0)return;this.cd=1;const S=this.S(),a=absT();
  for(const c of S.cases)if(c.status==='bail'&&!c.att&&a>c.hear+6){c.status='warrant';c.missed=1;c.bailPaid=0;c.charges.push({k:'skipcourt',t:NPC.clock,v:null,ev:[{t:'report',d:'Court record',s:30}]});c.w+=2;c.hear=this.nextHearing();PD.heat=Math.max(PD.heat,2);NPC.lastCrime=NPC.clock;toast('⚖ You missed your hearing. Bail forfeited. A warrant was issued.')}
  this.policeCheck()},
 rsum(){const S=this.S(),conv=S.rec.filter(r=>r.conv),pr=conv.filter(r=>r.hours>0);return{arrests:S.arrests,conv:conv.length,charges:S.rec.reduce((a,r)=>a+(r.charges?r.charges.length:0),0),prison:pr.length,hours:S.served,open:S.cases.filter(c=>c.status!=='closed'),unpaid:S.fines.filter(f=>!f.paid)}},
 /* ---------- people in the courthouse / station ---------- */
 talk(o){const roles={officer:()=>this.nDesk(o),booking:()=>this.nBook(o),clerk:()=>this.nClerk(o),judge:()=>this.nJudge(o),prosecutor:()=>N('"I prosecute on behalf of the people. Keep out of my way unless you have a hearing."',['OK',()=>null]),lawyer:()=>this.nLaw(o),detective:()=>this.nDet(o)};
  Dlg.d=null;Dlg.title=o.name+' · '+ROLEN[o.role];Dlg.go((roles[o.role]||(()=>N('"..."',['OK',()=>null])))());show('dlg')},
 payNode(back){const fs=this.S().fines.filter(f=>!f.paid),ch=fs.map(f=>['Pay '+f.id+': '+f.why+' - '+mny(f.amt),()=>{this.payFine(f);return this.payNode(back)}]);ch.push(['Back',()=>back()]);return N(fs.length?'You owe '+mny(this.owed())+' in unpaid fines. Cash: '+mny(PD.money):'You have no unpaid fines.',...ch)},
 caseNode(back){const cs=this.S().cases.filter(c=>c.status!=='closed'),ch=[];let t=cs.length?'':'You have no open cases.';
  for(const c of cs){t+=c.id+': '+this.chargeLines(c).join(', ')+'\nHearing: '+dayT(c.hear)+' · '+({bail:'on bail',warrant:'WARRANT',custody:'in custody',booked:'booked',hearing:'in hearing'}[c.status]||c.status)+(c.lawyer>=0?' · '+LAWYERS[c.lawyer].n:' · no lawyer')+'\n';
   if(c.status==='bail'&&!c.att)ch.push(['Attend hearing '+c.id,()=>this.attend(c)]);}
  ch.push(['Back',()=>back()]);return N(t,...ch)},
 attend(c){const a=absT();if(c.status==='warrant'){return N('"There is a warrant for your arrest. Officers have been notified."',['OK',()=>{PD.heat=Math.max(PD.heat,2);NPC.lastCrime=NPC.clock;return null}])}
  if(a<c.hear-1)return N('Your hearing is at '+dayT(c.hear)+'. Come back then.',['OK',()=>null]);if(Pl.in&&Pl.in.leg!=='court')return N('Hearings are held at the courthouse.',['OK',()=>null]);
  Dlg.close(true);setTimeout(()=>this.hearing(c),0);return null},
 nDesk(o){const back=()=>this.nDesk(o);return N('Front desk: "Mossgate Police. How can I help you?"',['Pay a fine',()=>this.payNode(back)],['Post bail / check my case',()=>this.caseNode(back)],['View my criminal record',()=>{Record.screen();return null}],['Report a crime',()=>N('"Take a seat. An officer will take your statement."',['OK',()=>null])],['Leave',()=>null])},
 nBook(o){return N('Booking officer: "Nothing to book right now. Unless you want to turn yourself in?"',['Turn myself in',()=>{if(Jail.days()<2&&!this.warrant())return N('"You are not wanted for anything serious."',['OK',()=>null]);Dlg.close(true);setTimeout(()=>this.arrest(o.d||{name:o.name,cash:0}),0);return null}],['Leave',()=>null])},
 nDet(o){const c=this.S().cases.find(x=>x.status==='bail'||x.status==='booked');return N('Detective: "I handle the case files. '+(c?'Case '+c.id+' is open. Cooperating with us would be noted.':'You have nothing open with us.')+'"',...(c&&!c.coop?[['Cooperate with the investigation',()=>{c.coop=1;return N('"Noted. It may help you in court."',['OK',()=>null])}]]:[]),['Leave',()=>null])},
 nClerk(o){const back=()=>this.nClerk(o);return N('Court clerk: "Court reception. What do you need?"',['My hearings and cases',()=>this.caseNode(back)],['Pay a fine',()=>this.payNode(back)],['View my criminal record',()=>{Record.screen();return null}],['Leave',()=>null])},
 nJudge(o){return N('Judge: "Court is only in session for scheduled hearings. Check with the clerk."',['OK',()=>null])},
 nLaw(o){const l=LAWYERS[o.idx],c=this.S().cases.filter(x=>x.status!=='closed')[0];const back=()=>this.nLaw(o);
  return N(l.n+' · '+l.t+'\n"'+l.bio+'"\nFee: '+(l.fee?mny(this.fee(l)):'free')+(c&&c.lawyer===o.idx?'\n(Your lawyer.)':''),
   ['Explain the charges against me',()=>N(c?c.charges.map(x=>JCH[x.k][0]+': up to '+fh(JCH[x.k][1]*2.4)+' in prison, or a fine of about '+mny(90*JCH[x.k][1]*Eco.ci())).join('\n'):'You have no open case right now.',['Back',back])],
   ['Review the evidence',()=>N(c?this.evText(c)+'\n\n'+l.n+': "'+(l.exp>=3?'I would challenge the witnesses and the footage.':l.exp===2?'There may be room to challenge the witnesses.':'It is what it is.')+'"':'No case to review.',['Back',back])],
   ['Defence options',()=>N(['Without a lawyer you can only argue mitigation.','I can challenge witnesses and argue mitigation.','I can challenge witnesses, footage and records, and bring a character witness.','Everything on the table, and I know the judge.'][l.exp-1],['Back',back])],
   ...(c?[['Hire '+l.n,()=>{this.hire(c,LAWYERS.indexOf(l));return back()},]]:[]),['Leave',()=>null])}};
const ROLEN={officer:'Desk Officer',booking:'Booking Officer',clerk:'Court Clerk',judge:'Judge',prosecutor:'Prosecutor',lawyer:'Defence Lawyer',detective:'Detective',guard:'Prison Guard',inmate:'Inmate',cook:'Kitchen Staff'};
function pickN(a){return a[NPC.rn()*a.length|0]}
/* ===== CRIMINAL RECORD ===== */
const Record={
 lvl(){const n=Legal.rsum();return n.conv===0?0:n.conv===1?1:n.conv<=3?2:3},
 label(){return['Clean','Minor record','Repeat offender','Habitual offender'][this.lvl()]},
 stat(){const r=Legal.rsum();return '<div class="row"><span>Name</span><b>'+(PD.name||'-')+'</b></div><div class="row"><span>Criminal record</span><b>'+this.label()+' ('+r.conv+' conviction'+(r.conv===1?'':'s')+')</b></div><div class="row"><span>Open cases / unpaid fines</span><b>'+r.open.length+' / '+mny(Legal.owed())+'</b></div>'},
 screen(){const r=Legal.rsum(),S=Legal.S();Legal.scr('📋 CRIMINAL RECORD','<table style="width:100%">'+[['Name',PD.name],['Previous arrests',r.arrests],['Previous charges',r.charges],['Convictions',r.conv],['Prison sentences',r.prison],['Total time served',fh(S.served)],['Repeat-offender level',this.lvl()+' - '+this.label()],['Outstanding cases',r.open.length],['Unpaid fines',mny(Legal.owed())]].map(x=>'<tr><td style="color:#8fa0b8;padding:2px 10px 2px 0">'+x[0]+'</td><td>'+x[1]+'</td></tr>').join('')+'</table><br>'+(S.rec.slice(0,6).map(c=>'<div>'+(c.verdict?'Day '+(c.day+1)+' · '+c.id+' · '+c.charges.join(', ')+' → '+c.verdict:'Day '+(c.day+1)+' · '+c.note)+'</div>').join('')||'<div>No previous cases.</div>'),[['Close',()=>Legal.hide()]])},
 ui(el,row,btn){const r=Legal.rsum(),S=Legal.S();el('h3',null,'Criminal record - '+(PD.name||''));
  [['Previous arrests',r.arrests],['Previous charges',r.charges],['Convictions',r.conv],['Prison sentences',r.prison],['Total time served',fh(S.served)],['Repeat-offender level',this.lvl()+' · '+this.label()],['Outstanding cases',r.open.length],['Unpaid fines',mny(Legal.owed())]].forEach(x=>row(x[0],String(x[1])));
  el('h3',null,'Effects of your record');el('p','sm','A record can block some jobs (security, driving, delivery), make employers and businesses less willing, change how NPCs talk to you, and makes police and some factions treat you worse. Convictions at level 2+ close off law-abiding factions.');
  el('h3',null,'Cases and convictions');if(!S.rec.length)el('p','sm','No previous cases.');S.rec.slice(0,12).forEach(c=>row(c.verdict?'<b>'+c.id+'</b> Day '+(c.day+1)+' · '+c.charges.join(', '):'<small>Day '+(c.day+1)+' · '+c.note+'</small>',c.verdict?c.verdict+(c.hours?' · '+fh(c.hours):'')+(c.fine?' · '+mny(c.fine):''):''))}};
/* ===== COURT MENU (Eco tab) ===== */
Legal.ui=function(el,row,btn){const S=this.S(),open=S.cases.filter(c=>c.status!=='closed');
 el('h3',null,'⚖ Upcoming hearings');if(!open.length)el('p','sm','No upcoming hearings.');
 open.forEach(c=>row('<b>'+c.id+'</b> '+this.chargeLines(c).join(', ')+'<br><span class="sm">Hearing '+dayT(c.hear)+' · '+({bail:'on bail',warrant:'WARRANT ISSUED',custody:'in custody',booked:'booked',hearing:'in hearing'}[c.status]||c.status)+' · lawyer: '+(c.lawyer>=0?LAWYERS[c.lawyer].n:'none')+(c.bail&&!c.bailPaid&&c.status!=='bail'?' · bail '+mny(c.bail):'')+'</span>',d=>{if(c.status==='bail')d.appendChild(Object.assign(document.createElement('small'),{textContent:'attend at the courthouse'}))}));
 const un=Jail.seen();el('h3',null,'Outstanding charges (not yet before a court)');if(!un.length)el('p','sm','None.');un.forEach(x=>row(JCH[x.k][0],'penalty up to '+fh(JCH[x.k][1]*2.4)));
 el('h3',null,'Evidence');if(!open.length&&!un.length)el('p','sm','No evidence on file.');open.forEach(c=>el('pre','sm',c.id+'\n'+this.evText(c)));un.forEach(x=>row(JCH[x.k][0]+' <span class="sm">evidence: '+((x.ev||[]).length)+' item(s)</span>',''));
 el('h3',null,'Defence lawyer');LAWYERS.forEach((l,i)=>row('<b>'+l.n+'</b> <span class="sm">'+l.t+' · exp '+l.exp+' · '+(l.fee?mny(this.fee(l)):'free')+'</span>',d=>{const c=open[0];btn(c&&c.lawyer===i?'Your lawyer':'Hire',()=>this.hire(c,i),d,!c||c.lawyer===i||(l.fee&&PD.money<this.fee(l)))}));
 el('h3',null,'Possible penalties');el('p','sm','Each charge carries up to its listed prison time, or a fine for minor cases. Repeat offenders get up to double. Custody before the hearing is added to your total time served. Guilty pleas and good conduct can reduce it.');
 el('h3',null,'Fines & bail');const fs=S.fines.filter(f=>!f.paid);if(!fs.length)el('p','sm','You owe nothing.');else fs.forEach(f=>row(f.why+' <span class="sm">'+f.id+' · issued day '+(f.day+1)+'</span>',d=>{btn('Pay '+mny(f.amt),()=>this.payFine(f),d,!this.atDesk()||PD.money<f.amt)}));
 if(fs.length&&!this.atDesk())el('p','sm','Fines can only be paid at a police station or the courthouse.');
 el('h3',null,'Court decisions & previous cases');S.rec.filter(c=>c.verdict).slice(0,8).forEach(c=>row('<b>'+c.id+'</b> '+c.charges.join(', '),c.verdict));if(!S.rec.some(c=>c.verdict))el('p','sm','No previous cases.')};
/* ===== record effects: jobs, businesses, NPC dialogue, faction missions ===== */
(function(){
 const RJ={security:1,taxi:2,truck:2,delivery:3,courier:3,shop:3};
 const orq=Jobs.reqs;Jobs.reqs=function(id){const o=orq.call(this,id);if(RJ[id]&&Record.lvl()>=RJ[id])o.push('A cleaner criminal record (yours: '+Record.label()+')');return o};
 const ob=Biz.buy;Biz.buy=function(b){if(Record.lvl()>=3){toast('The seller ran a background check and refused: criminal record.');return}return ob.call(this,b)};
 const og=greeting;greeting=function(d){const g=og(d);if(Record.lvl()>=2&&d.id%3===0&&d.type!=='crim')return(d.pers==='friendly'?'(They hesitate.) ':'I know who you are. ')+g;return g};
 if(typeof FM!=='undefined'&&FM.avail){const oa=FM.avail;FM.avail=function(id){const a=oa.call(this,id),f=FD.find(x=>x.id===id);if(f&&Record.lvl()>=(f.grp==='law'?1:2)&&f.grp!=='crime'&&f.grp!=='club')return[];return a}}
 const ods=drawStat;drawStat=function(){ods();const e=$('sbody');if(e)e.innerHTML+=Record.stat()};
 const oadd=Jail.add;Jail.add=function(k,vic){const R=this.R(),last=R[R.length-1],r=oadd.call(this,k,vic),l=R[R.length-1];if(l&&l!==last&&!l.ev)Legal.evGen(l);return r};
})();
