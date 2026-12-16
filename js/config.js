'use strict';
/* ===== CONFIG / UTIL ===== */
const PLAYER_WALK_SPEED=85,POLICE_CHASE_SPEED=PLAYER_WALK_SPEED*1.05;
const TS=16,W=512,H=512,CH=32,HC=128,HW=64;
const T={GRASS:0,WATER:1,ROAD:2,WALK:3,BRIDGE:4,FIELD:5,CONC:6,DIRT:7,FOREST:8};
const RN=['City','Suburb','Forest','Farmland','Industrial','Rural town'];
const Cfg={zoom:3,mm:true,fps:false,seed:'',npc:1,sfx:true};
try{Object.assign(Cfg,JSON.parse(localStorage.getItem('oc')||'{}'))}catch(e){}
const saveCfg=()=>{try{localStorage.setItem('oc',JSON.stringify(Cfg))}catch(e){}};
const $=id=>document.getElementById(id);
function mulberry(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function hash(x,y,s){let h=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(s,1274126177);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296}
function vnoise(x,y,s){const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf),a=hash(xi,yi,s),b=hash(xi+1,yi,s),c=hash(xi,yi+1,s),d=hash(xi+1,yi+1,s);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}

/* device-pixel ratio used for sharp rendering; zoom is always a whole number so game pixels stay square and crisp */
let DPX=1;const ZM=()=>Math.max(1,Math.round(Cfg.zoom*DPX));
