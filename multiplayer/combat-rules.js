/* Pure rules shared by browser campaign and authoritative PvP. No UI, storage or random source. */
(function(root){'use strict';
const statusInfo={sleep:['☾','Sono',1],confuse:['?','Confusão',2],burn:['♨','Queimadura',3],poison:['☠','Veneno',3],paralyze:['ϟ','Paralisia',2],freeze:['❄','Congelamento',2]};
function multiplier(types,a,d){const t=types[a];return !t?1:t[2].split(',').includes(d)?0:t[0].split(',').includes(d)?2:t[1].split(',').includes(d)?.5:1;}
function match(types,a,d,legacy=false){const best=a.types.map(type=>({type,mult:d.types.reduce((m,t)=>m*multiplier(types,type,t),1)})).reduce((a,b)=>b.mult>a.mult?b:a,{type:null,mult:-1});return {...best,immune:best.mult===0&&!legacy,bonus:best.mult>1?300:best.mult===0&&!legacy?0:best.mult>=0&&best.mult<1?-300:0};}
const synergyPairs=Object.freeze([
 {a:311,b:312,atk:200,def:0,name:'Dupla Elétrica'},
 {a:31,b:34,atk:0,def:200,name:'Realeza Nido'},
 {a:337,b:338,atk:0,def:150,name:'Equilíbrio Cósmico'},
 {a:106,b:107,atk:150,def:0,name:'Dupla Marcial'},
 {a:196,b:197,atk:100,def:100,name:'Eclipse'}
]);
function synergy(u,allies,lookup){const zero={atk:0,def:0,name:''};if(!u||u.hidden||u.faceDown||u.originalId||!Array.isArray(allies))return zero;const c=lookup(u),id=c?.baseId||c?.id;const pair=synergyPairs.find(x=>x.a===id||x.b===id);if(!pair)return zero;const other=pair.a===id?pair.b:pair.a;return allies.some(v=>v&&v!==u&&!v.hidden&&!v.faceDown&&!v.originalId&&(lookup(v)?.baseId||lookup(v)?.id)===other)?{atk:pair.atk,def:pair.def,name:pair.name}:zero;}
function effective(u,c,field,link={atk:0,def:0}){if(!u||!c)return {atk:0,def:0};const bonus=fieldBonus(c,field),base=u.swap?[c.def,c.atk]:[c.atk,c.def],burn=u.status?.burn?.penalty||0;return {atk:Math.max(0,base[0]+(u.boost||0)+(u.equip?300:0)+bonus+(u.growth||0)+(u.vengeance?300:0)-(u.ambush?300:0)-burn+(link.atk||0)),def:Math.max(0,base[1]+bonus-burn+(link.def||0))};}
function outcome(atk,v){const o={defenderDestroyed:false,attackerDestroyed:false,defenderDamage:0,attackerDamage:0,bondEligible:false};if(!v){o.defenderDamage=atk;return o;}const d=v.pos==='atk'?v.c.atk+v.boost:v.c.def;if(atk>d){o.defenderDestroyed=true;o.bondEligible=true;if(v.pos==='atk')o.defenderDamage=atk-d;}else if(atk<d){o.attackerDamage=d-atk;if(v.pos==='atk')o.attackerDestroyed=true;}else if(v.pos==='atk'){o.defenderDestroyed=true;o.attackerDestroyed=true;}return o;}
function blocked(u){return !!(u?.status?.sleep?.left||u?.status?.freeze?.left)}
function fusionOptions(ids,evolve){if(ids.length<2||ids.length>3||ids.some(id=>id!==ids[0]))return [];let list=[ids[0]];for(let i=1;i<ids.length;i++)list=[...new Set(list.flatMap(evolve))];return list;}
function fieldBonus(c,field){return field?.field?.some(t=>c?.types?.includes(t))?300:0;}
function fusionPlan(ids,evolve){const options=fusionOptions(ids,evolve);return {options,failed:!options.length,last:ids.at(-1)};}
function mergeStatus(units){const out={};for(const u of units)for(const [k,v] of Object.entries(u.status||{})){const old=out[k]||{};out[k]={...v,left:Math.max(old.left||0,v.left||0),penalty:Math.max(old.penalty||0,v.penalty||0)};}return out;}
const api={synergyPairs,synergy,fieldBonus,fusionPlan,mergeStatus,statusInfo,multiplier,match,effective,outcome,blocked,fusionOptions};if(typeof module==='object'&&module.exports)module.exports=api;else root.CombatRules=api;})(globalThis);
