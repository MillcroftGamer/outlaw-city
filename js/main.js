'use strict';
/* ===== MAIN LOOP ===== */
let last=0;
function loop(ts){requestAnimationFrame(loop);const dt=Math.min(.05,(ts-last)/1000||0);last=ts;if(!World.tiles||ATMENU())return;
 if(state==='play'){update(dt);if(!Pl.in){NPC.update(dt);Traf.update(dt);Ev.update(dt)}Eco.update(dt);Surv.update(dt);Sim.update(dt);Jobs.update(dt);Fac.update(dt);if(typeof Cmb!=='undefined'){Stealth.update(dt);Cmb.update(dt)}Veh.fxUpdate(dt)}if(typeof Transport!=='undefined')Transport.update(dt);if(state==='play'&&typeof Legal!=='undefined')Legal.update(dt);if(!PAUSED()){Env.update(dt);if(typeof Prison!=='undefined')Prison.tick(dt);if(state!=='play')Surv.clock()}if(!Pl.in)Cam.follow(dt);Render.frame(ts/1000);if(!Pl.in){Env.draw(ts/1000);Ev.drawFx();if(typeof Cmb!=='undefined')Cmb.draw();Veh.fxDraw()}vehHud();
 {const sx=Pl.x,sy=Pl.y;if(Pl.in){Pl.x=Pl.ox;Pl.y=Pl.oy}hud(ts/1000,dt);if(state==='bigmap')bigMap(ts/1000);Pl.x=sx;Pl.y=sy}}
requestAnimationFrame(loop);
