'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.resolve(__dirname,'..'),rules=require('./combat-rules.js'),source=fs.readFileSync(path.join(root,'js/game.js'),'utf8');
const part=(a,b)=>{const i=source.indexOf(a),j=source.indexOf(b,i+1);assert.ok(i>=0&&j>i);return source.slice(i,j);};
const env={window:{CombatRules:rules},CombatRules:rules,console};vm.createContext(env);
vm.runInContext(fs.readFileSync(path.join(root,'data/pokemon-data.js'),'utf8')+`
const byName=new Map(db.map(c=>[c.name,c]));const mons=db.map(c=>({...c,kind:'mon'})),byId=new Map(mons.map(c=>[c.id,c]));
const shinyMons=mons.map(c=>({...c,id:'shiny:'+c.id,baseId:c.id,baseName:c.name,name:c.name+' Shiny',shiny:true})),shinyByBase=new Map(shinyMons.map(c=>[c.baseId,c]));
const cardById=new Map([...mons,...shinyMons].map(c=>[c.id,c]));function resolveCard(id){return cardById.get(id)}
let game,fusionMode=true,selected=null,focus=null,pendingFx=[];const fusionIndices=new Set();
function canPlay(){return true}function clearFusion(){fusionMode=false;fusionIndices.clear()}function battleSound(){}function note(){}function render(){}
function playCard(side,i,slot,pos){game.p.mon[slot]={c:game.p.hand.splice(i,1)[0],pos};game.p.playedMon=true;return true}
`+part('function evolutionOptions(c)','function evolution(c,')+part('function legacyFusionResult(cards)','function fusionAvailable()')+part('function performFusion(pos','function showFusionConfirm(')+`
globalThis.test={resolveCard,localFusionPlan,evolutionOptions,preview(ids){game={p:{hand:ids.map(resolveCard),mon:Array(5).fill(null),grave:[]}};fusionMode=true;fusionIndices.clear();ids.forEach((_,i)=>fusionIndices.add(i));return fusionPreview();},commit(){const ok=performFusion('atk');return {ok,field:game.p.mon.map(u=>u?.c.id),hand:game.p.hand.map(c=>c.id),grave:game.p.grave.map(c=>c.id)}}};`,env);
const t=env.test;
for(const [ids,expected,n] of [[['shiny:180',180],'shiny:181',2],[[180,'shiny:180'],'shiny:181',2],[['shiny:180','shiny:180'],'shiny:181',2],[[180,180,'shiny:180'],'shiny:181',2],[[179,'shiny:179',179],'shiny:181',3],[[180,180],181,2],[[179,179,179],181,3]]){
 const f=t.preview(ids);assert.equal(f.result.id,expected);assert.equal(f.failed,false);assert.equal(f.used.length,n);assert.equal(f.unused.length,ids.length-n);
}
t.preview(['shiny:180',180,180]);const committed=t.commit();assert.equal(committed.ok,true);assert.equal(committed.field[0],'shiny:181');assert.equal(committed.hand.join(','),'180');assert.equal(committed.grave.length,2);
const fail=t.preview(['shiny:180',4]);assert.equal(fail.failed,true);assert.equal(fail.shinyDiscard,true);
const lookup=t.resolveCard,evolve=id=>t.evolutionOptions(lookup(id)).map(c=>c.id);
const missingShiny=id=>String(id).startsWith('shiny:')?[]:evolve(id);
const guarded=rules.checkedFusionPlan(['shiny:180',180],missingShiny,lookup);assert.equal(guarded.blocked,true);assert.equal(guarded.used.length,0);
env.window.CombatRules={...rules,fusionRevision:undefined};const stale=t.preview(['shiny:180',180]);assert.equal(stale.blocked,true);assert.equal(stale.result,null);assert.equal(stale.used.length,0);const rejected=t.commit();assert.equal(rejected.ok,false);assert.equal(rejected.hand.length,2);assert.equal(rejected.grave.length,0);
console.log('PASS 0.17.1.1: real campaign evolution data, both material orders, Shiny + Shiny, triple, normal fusion, invalid discard warning, missing Shiny evolution and stale rules blocked.');
