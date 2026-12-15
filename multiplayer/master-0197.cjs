/* 0.19.7 — temporary Master forms. Pure rules shared by local game and tests. */
(function(root){'use strict';
const MEGA=new Set([3,6,9,15,18,65,80,94,115,127,130,142,150,181,208,212,214,229,248,254,257,260,282,302,303,306,308,310,319,323,334,354,359,362,373,376,380,381,384,428,445,448,460,475,531,719]);
function spec(u,mode){const c=u?.c;if(!c||c.kind!=='mon'||u.faceDown||u.pos!=='atk'||u.control||u.originalId||u.master||u.used)return null;const id=c.baseId||c.id;if(mode==='mega'&&MEGA.has(id))return {mode,label:'Mega Evolução',cost:3,atk:500,def:300,left:3};if(mode==='dynamax'&&typeof id==='number')return {mode,label:'Dynamax',cost:3,atk:300,def:500,left:3};return null;}
function activate(p,u,mode){if(!p||p.masterUsed||!p.mon?.includes(u))return false;const f=spec(u,mode);if(!f||!root.DuelEnergy.spend(p,f.cost))return false;u.master=f;p.masterUsed=true;return true;}
function bonus(u){const m=u?.master;if(!m||!Number.isInteger(m.left)||m.left<1||m.left>3)return {atk:0,def:0};return m.mode==='mega'?{atk:500,def:300}:m.mode==='dynamax'?{atk:300,def:500}:{atk:0,def:0};}
function tick(p,owner=null){const expired=[];for(const u of p.mon||[])if(u?.master&&(owner===null||u.master.owner===owner)&&--u.master.left<=0){delete u.master;expired.push(u.c?.name||u.id);}return expired;}
const api=Object.freeze({spec,activate,bonus,tick});root.DuelMaster=api;if(typeof module==='object'&&module.exports)module.exports=api;
})(globalThis);
