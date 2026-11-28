'use strict';
/* ===== JAIL: crimes that would land you in prison in real life get you jailed here.
   Charges are recorded when you commit a crime. They only count once the crime was reported or seen (the existing heat/wanted system).
   Minor offences are still a fine. Serious ones mean an arrest and a sentence served in game days. ===== */
const JCH={assault:['Assault',1],assaultcop:['Assaulting a police officer',3],firearm:['Discharging a firearm in public',3],murder:['Murder',10],copkill:['Killing a police officer',20],burglary:['Burglary',3],resist:['Resisting arrest',2],cartheft:['Grand theft auto',3],hitrun:['Hit and run',2],reckless:['Reckless driving',1],escape:['Escaping from prison',5],tamper:['Tampering with evidence',3],skipcourt:['Failure to appear in court',2],unpaid:['Unpaid fines',2]};
const Jail={on:false,
 R(){return PD.crimes||(PD.crimes=[])},
 init(){PD.crimes=[];PD.cv=0;this.on=false;this.arrCd=0},
 add(k,vic){const R=this.R(),c=NPC.clock,sv=PD.heat>0||k==='burglary'||k==='resist'||k==='assaultcop'||k==='copkill';
  if(vic!=null&&R.some(x=>x.k===k&&x.v===vic))return;
  if(k==='murder'||k==='copkill'){const i=R.findIndex(x=>x.v===vic&&(x.k==='assault'||x.k==='assaultcop'));if(i>=0)R.splice(i,1)}   /* killing replaces the assault charge */
  if(vic==null&&R.some(x=>x.k===k&&c-x.t<25)){return}
  R.push({k,v:vic,t:c,seen:sv});if(R.length>40)R.shift();if(sv&&JCH[k][1]>=2)toast('⚖ Charge: '+JCH[k][0])},
 /* a witness phoned it in: recent crimes become chargeable */
 reported(){const c=NPC.clock;let n=0;for(const x of this.R())if(!x.seen&&c-x.t<90){x.seen=true;if(typeof Legal!=='undefined')Legal.evAdd(x,{t:'report',d:'Police report filed',s:15});if(JCH[x.k][1]>=2)n++}if(n)toast('⚖ You are wanted for serious crimes')},
 seen(){return this.R().filter(x=>x.seen&&!x.case)},
 arrCd:0,
 /* sentences are 10x shorter than the old 'days': the weight of the charges is now game HOURS x2.4 (so 10 weight = 1 game day) */
 hours(){return Math.round(this.days()*24)/10},
 days(){let d=0;for(const x of this.seen())d+=JCH[x.k][1];if(d>=2&&(PD.cv||0)>0)d=Math.round(d*(1+.5*Math.min(2,PD.cv)));return Math.min(25,d)},
 list(){const m={};for(const x of this.seen()){m[x.k]=(m[x.k]||0)+1}return Object.keys(m).map(k=>JCH[k][0]+(m[k]>1?' ×'+m[k]:''))},
 /* killing / hurting an NPC: called from the wrapped NPC.hurt */
 hurt(d,o,wasHost,wasDown,nlAttack){const cop=d.type==='police'||d.type==='guard';if(d.type==='crim'||wasDown||(wasHost&&!cop))return;   /* police chasing you are still police: hitting them is always a crime */
  const dead=d.mode==='down'&&!d.ko&&!nlAttack;
  if(cop){PD.heat=Math.max(PD.heat,2);NPC.lastCrime=NPC.clock}
  if(dead)this.add(cop?'copkill':'murder',d.id);else this.add(cop?'assaultcop':'assault',d.id)},
 /* arrest: the officer approaches (NPC AI), you get the choice to cooperate or resist. Only one arrest at a time. */
 node(d,n){if(this.on||(typeof Legal!=='undefined'&&Legal.cust))return N('"You are already in custody."',['OK',()=>null]);if(NPC.clock<this.arrCd&&!(typeof Legal!=='undefined'&&Legal.warrant()))return N('"Move along."',['OK',()=>null]);
  const L=this.list();toast('🚔 '+d.name+' is arresting you');
  return N('Officer '+d.name+': "Stop right there. You are under arrest."\n\nCharges: '+(L.length?L.join(', '):'outstanding warrant')+'\nExpected sentence: up to '+Legal.fh(this.hours())+' if convicted.\nYou can cooperate, or you can make this worse.',
   ['Cooperate',()=>{Legal.arrest(d);return null}],
   ['Resist!',()=>{damage(15);Jail.add('resist');PD.heat=Math.min(5,PD.heat+1);PD.rep=Math.max(-100,PD.rep-5);d.cool=NPC.clock+4;toast('You resist arrest! Wanted level rises.');return null}],
   ['Run!',()=>{d.cool=NPC.clock+3;return null}])},
 /* serve(h): put the player straight into the prison for h game hours (used by the court once sentenced) */
 serve(h){if(typeof Prison==='undefined')return;Prison.admit(h)},
 release(){if(typeof Prison!=='undefined')Prison.release()}};
/* ---------- hooks (wrap, do not rewrite) ---------- */
(function(){
 const oa=arrestNode;arrestNode=function(d){if(Jail.on||(typeof Legal!=='undefined'&&Legal.cust))return N('"You are already in custody."',['OK',()=>null]);const n=Jail.days();if(n>=2||(typeof Legal!=='undefined'&&Legal.warrant()))return Jail.node(d,n);return typeof Legal!=='undefined'?Legal.minor(d,oa):oa(d)};
 const orp=NPC.report;NPC.report=function(x,y){const r=orp.call(NPC,x,y);Jail.reported();return r};
 const oh=NPC.hurt;NPC.hurt=function(d,dmg,o){const wh=d.host,wd=d.mode==='down';const r=oh.call(NPC,d,dmg,o);Jail.hurt(d,o,wh,wd,!!(o&&(o.nl||o.stunT)));return r};
})();
