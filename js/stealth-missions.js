'use strict';
/* ===== COMBAT & STEALTH MISSIONS: plug into the EXISTING faction-mission framework (FM). New objective kinds:
   stealth (fail if a guard/rival/police spots you), peace (fail if you hit anyone), defend (waves of raiders at a site),
   nonlethal (target must be knocked out, not killed), escape (lose the police using the existing wanted system). ===== */
/* SM.on=false: the combat/stealth mission definitions are built in but NOT offered in the game yet (missions stage comes later). Set true to enable. */
const SM={on:false,snap(){return{eng:Stealth.engaged,kills:Cmb.kills,ko:Cmb.ko,hits:Cmb.hitsDone}},
 /* turn the nearest ordinary pedestrians into raiders for a defend mission */
 raid(n,tag){let k=0;const c=NPC.act.filter(d=>d.on&&d.mode!=='down'&&d.mode!=='talk'&&d.type!=='police'&&d.type!=='guard'&&d.type!=='medic').sort((a,b)=>Math.hypot(a.x-Pl.x,a.y-Pl.y)-Math.hypot(b.x-Pl.x,b.y-Pl.y));
  for(const d of c){if(k>=n)break;if(Math.hypot(d.x-Pl.x,d.y-Pl.y)>330)continue;NPC.hostile(d);d.ft=22;d.raid=tag||1;d.hurtT=NPC.clock;d.aw=100;d.em='💢';k++}return k}};
(function(){if(typeof FM==='undefined')return;
 const oa=FM.accept;FM.accept=function(def){const r=oa.call(FM,def);if(r){const m=Fac.S.act[Fac.S.act.length-1];if(m&&m.id===def.id){m.s0=SM.snap()}}return r};
 const ol=FM.legDone;FM.legDone=function(m,g,dt){const d=m.def,s0=m.s0||SM.snap();
  if(d.stealth&&Stealth.engaged>s0.eng){this.fail(m,'You were spotted');return false}
  if(d.peace&&Cmb.hitsDone>s0.hits){this.fail(m,'Violence broke the peace');return false}
  if(g.nl&&g.npc){const t=g.npc;if(t.mode==='down'){if(t.ko)return true;this.fail(m,'The target was hurt too badly. The police wanted him alive');return false}m.hint='Use a non-lethal weapon or fists';return false}
  if(g.esc){if(!g.on){g.on=1;PD.heat=Math.max(PD.heat,2);NPC.lastCrime=NPC.clock;toast('The police are after you! Break line of sight and hide.')}m.hint='Wanted: lose the police (hide, crouch, stay out of sight)';if(PD.heat<=0){return true}return false}
  const r=ol.call(this,m,g,dt);
  if(g.def||g.wave){const p=this.pos(g),near=!Pl.in&&Math.hypot(Pl.x-p[0],Pl.y-p[1])<(g.r||80);if(near){g.wv=g.wv||0;const t=g.t||0;const marks=g.wave||[0,14,28];if(g.wv<marks.length&&t>=marks[g.wv]){g.wv++;const k=SM.raid(g.def||1,'def');if(k)toast('Raiders incoming! Hold the line ('+g.wv+'/'+marks.length+')')}}}
  if(g.fightAt&&g.t>g.fightAt&&!g.fo){g.fo=1;if(SM.raid(1,'drunk'))toast('A drunk picks a fight. Do not hit him: block, dodge or walk away.')}
  if(!r&&d.stealth&&!m.hint)m.hint=Stealth.status().t;
  return r};
 const of=FM.finish;FM.finish=function(m){const d=m.def,s0=m.s0||SM.snap();const clean=Stealth.engaged===s0.eng&&Cmb.hitsDone===s0.hits;
  of.call(this,m);
  if(d.stealth||d.peace||d.nolethal){const bonus=Math.round(this.rwd(d)*.3);if(d.stealth&&clean||d.peace&&clean){Eco.q(bonus,'Clean job bonus: '+d.t);Fac.add(d.f,3,'Clean work: '+d.t,true);toast('🥷 Clean job bonus +$'+bonus+' (no one saw you)')}
   if(d.nolethal&&Cmb.kills===s0.kills){Fac.add(d.f,4,'No casualties: '+d.t,true);toast('✔ No one was killed – extra standing with the '+FH.fn(d.f))}
   if(d.nolethal&&Cmb.kills>s0.kills){Fac.add(d.f,-3,'Bloodshed: '+d.t,true)}}
  else if(clean&&!m.legs.some(g=>g.npc)){const b=Math.round(this.rwd(d)*.1);if(b>0){Eco.q(b,'Peaceful job bonus: '+d.t);toast('☮ Peaceful job bonus +$'+b)}}};
 const D=(...a)=>{if(SM.on)FM.D(...a)},L=FH.L,hq=FH.hq,ld=FH.ld;
 D('k5','kings','Ghost Delivery','Carry an envelope to a Halcyon shop and slip it under the counter. If a guard, a cop or one of their people sees you, the deal is off. Crouch (Z), stay out of sight, use the dark.',{after:'k1',min:5,cash:130,rep:9,fx:[['halcyon',-2]],stealth:1,
  mk:()=>{const s=FH.shops('halcyon',1);if(!s.length)return null;return[L(hq('kings'),'Collect the envelope at the Kings HQ'),L(s[0],'Slip it into '+bName(s[0])+' unseen',{say:'You leave the envelope and slip away.'}),L(hq('kings'),'Return to '+ld('kings')+' quietly')]}});
 D('v5','velvet','Lift the Ledger','Halcyon keep a ledger in their office. Get in and out without being spotted. Quiet doors help: crouch (Z) before you enter.',{after:'v1',min:20,cash:180,rep:10,fx:[['halcyon',-5]],stealth:1,
  mk:()=>{const h=hq('halcyon');if(!h)return null;return[L(hq('velvet'),'Get the plan from '+ld('velvet')),L(h,'Sneak to the Halcyon office',{say:'You find the ledger and pocket it.'}),L(hq('velvet'),'Return the ledger unseen')]}});
 D('i4','ironclad','Hold the Line','Raiders are heading for the HQ gate. Hold it for 45 seconds. Block (B), dodge (V), and fight smart. Taking them down non-lethally earns extra standing.',{after:'i1',min:15,cash:170,rep:11,nolethal:1,fx:[['kings',-3]],
  mk:()=>[L(hq('ironclad'),'Defend the Ironclad HQ gate',{stay:45,r:110,def:2,wave:[0,15,30]}),L(hq('ironclad'),'Report to '+ld('ironclad'))]});
 D('p5','police','Knockout, No Blood','The Chief wants a gang member alive for questioning. Knock him out with a baton, sap, taser, pepper spray or your fists. If he dies, the job fails.',{after:'p2',min:25,cash:190,rep:12,nolethal:1,can:()=>PD.heat<=0,
  mk:()=>{const t=FH.huntAny(['kings','velvet','riders','undertow']);if(!t)return null;return[{npc:t,nl:1,l:'Knock out '+t.name+' (non-lethal)'},L(hq('police'),'Report to the station')]}});
 D('r4','riders','Break the Chase','Pick up a bag from the clubhouse. Then the Law will chase you. Lose them: break line of sight, hide behind cover, stay low. Do not fight.',{after:'r1',min:15,cash:170,rep:10,can:()=>PD.heat<=0,
  mk:()=>[L(hq('riders'),'Take the bag from the Riders clubhouse'),{x:Pl.x,y:Pl.y,l:'Lose the police',esc:1},L(hq('riders'),'Bring the bag back')]});
 D('w4','watch','Keep the Peace','A tense corner needs a calm presence. Stay there for 35 seconds with no violence. If someone picks a fight, block, dodge or walk away. Hitting anyone fails the job.',{after:'w1',min:10,cash:100,rep:9,peace:1,
  mk:()=>{const p=FH.pts('watch',1);if(!p)return null;return[FH.P(p[0],'Keep the corner calm',{stay:35,r:90,fightAt:12}),L(hq('watch'),'Report to the Watch captain')]}});
})();
