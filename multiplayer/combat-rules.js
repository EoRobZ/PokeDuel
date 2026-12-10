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
function fusionSpecies(c){return c?.relic?c.id:c?.baseId??c?.id;}
function fusionPlan(ids,evolve,lookup){
 const all=ids.map((_,i)=>i),last=ids.at(-1),failed={options:[],failed:true,last,used:all,unused:[],shinyDiscard:false};
 if(!lookup){const options=fusionOptions(ids,evolve);return {...failed,options,failed:!options.length};}
 const cs=ids.map(lookup);failed.shinyDiscard=cs.slice(0,-1).some(c=>c?.shiny);
 if(ids.length<2||ids.length>3||cs.some(c=>!c||c.kind!=='mon'||fusionSpecies(c)!==fusionSpecies(cs[0])))return failed;
 const shiny=cs.findIndex(c=>c.shiny),seed=shiny>=0?ids[shiny]:ids[0];
 let options=[seed],count=1;
 for(let n=2;n<=ids.length;n++){
  const next=[...new Set(options.flatMap(evolve))].filter(id=>lookup(id)?.kind==='mon'&&(shiny<0||lookup(id).shiny));
  if(!next.length)break;options=next;count=n;
 }
 if(count===1)return failed;
 const used=all.slice(0,count);if(shiny>=0&&!used.includes(shiny))used[count-1]=shiny;
 used.sort((a,b)=>a-b);
 return {options,failed:false,last,used,unused:all.filter(i=>!used.includes(i)),shinyDiscard:false};
}
// Browser safety: never offer a destructive fallback for an expected Shiny evolution.
function checkedFusionPlan(ids,evolve,lookup){
 const plan=fusionPlan(ids,evolve,lookup),cs=ids.map(lookup);
 const blocked=()=>({...plan,options:[],failed:false,used:[],unused:[],shinyDiscard:false,blocked:true});
 if(ids.length<2||ids.length>3||cs.some(c=>!c||c.kind!=='mon'))return plan;
 const shiny=cs.find(c=>c.shiny),base=fusionSpecies(cs[0]);
 if(!shiny||cs.some(c=>fusionSpecies(c)!==base))return plan;
 const normalNext=evolve(base).filter(id=>lookup(id)?.kind==='mon');
 if(normalNext.length&&(!plan.options.length||plan.options.some(id=>!lookup(id)?.shiny)))return blocked();
 return plan;
}
function mergeStatus(units){const out={};for(const u of units)for(const [k,v] of Object.entries(u.status||{})){const old=out[k]||{};out[k]={...v,left:Math.max(old.left||0,v.left||0),penalty:Math.max(old.penalty||0,v.penalty||0)};}return out;}
const api={fusionRevision:"01711",checkedFusionPlan,synergyPairs,synergy,fieldBonus,fusionSpecies,fusionPlan,mergeStatus,statusInfo,multiplier,match,effective,outcome,blocked,fusionOptions};if(typeof module==='object'&&module.exports)module.exports=api;else root.CombatRules=api;})(globalThis);
