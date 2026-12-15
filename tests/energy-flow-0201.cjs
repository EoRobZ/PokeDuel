'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const E=require('../js/energy-0190.js'),S=require('../multiplayer/energy-0197.cjs'),AI=require('../js/tactical-ai-0192.js');
let count=0;function test(name,fn){fn();console.log('OK '+name);count++}
const card=(n)=>({kind:'mon',n}),cost=c=>c.n;
test('identical client/server source',()=>assert.equal(fs.readFileSync(__dirname+'/../js/energy-0190.js','utf8'),fs.readFileSync(__dirname+'/../multiplayer/energy-0197.cjs','utf8')));
for(const [name,engine] of [['local',E],['server',S]]){
 test(name+' opening and cap',()=>{const p={energy:0};for(const v of [2,4,5,5])assert.equal(engine.gain(p),v)});
 test(name+' pay and retain',()=>{const p={energy:4};assert(engine.spend(p,3));assert.equal(p.energy,1);assert.equal(engine.gain(p),3);assert(!engine.spend(p,4));assert.equal(p.energy,3)});
 test(name+' cap after spending',()=>{const p={energy:5};assert(engine.spend(p,2));assert.equal(engine.gain(p),5)});
 test(name+' affordable opening card 2 EN kept',()=>{const p={hand:[card(2)],deck:[card(0)]};assert.equal(engine.opening(p,cost),false);assert.equal(p.hand[0].n,2)});
 test(name+' expensive opening swapped for 2 EN',()=>{const p={hand:[card(5)],deck:[card(2)]};assert(engine.opening(p,cost));assert.equal(p.hand[0].n,2);assert.equal(p.deck[0].n,5)});
 test(name+' opening odds reflect 2 EN',()=>{const r=engine.curve([card(0),card(2),card(5),{kind:'spell'}],cost,1);assert.equal(r.openingChance,.5);assert.equal(r.openingAffordable,2);assert.equal(r.cheap,1)});
 test(name+' fusion discounts unchanged',()=>assert.deepEqual([0,1,2,3,4,5].map(engine.discount),[0,1,1,1,2,3]));
}
const m=(i,cost,score)=>({kind:'mon',i,cost,score,pos:'atk'}),state={energy:2,ownCount:2,opponentCount:1,lp:8000,rank:7,capacity:5};
test('AI plans for a 4 EN finisher on next turn',()=>{const p=[m(0,2,1000),m(1,4,4000)];assert.equal(AI.choose(p,state).wait,true);assert.equal(AI.choose(p,{...state,gainPerTurn:1}).wait,false)});
test('AI never spends energy it does not have',()=>assert.equal(AI.choose([m(0,4,4000)],{...state,ownCount:0}).plans.length,0));
test('AI chooses affordable opening in emergency',()=>assert.equal(AI.choose([m(0,2,1000),m(1,4,4000)],{...state,ownCount:0}).plans[0].i,0));
test('AI reserves known card costing two more than current pool',()=>{const hand=[{kind:'mon',atk:1000,def:1000,n:2},{kind:'mon',atk:2100,def:2100,n:4},{kind:'mon',atk:2500,def:2500,n:5}];assert(AI.protectHand(hand,[m(0,2,1000),m(1,4,4000),m(2,5,5000)],2,cost).has(1))});
const source=fs.readFileSync(__dirname+'/../js/game.js','utf8');
test('local opening uses same shared rate',()=>assert(source.includes('if(energyActive()){game.p.energy=DuelEnergy.PER_TURN;DuelEnergy.opening')));
test('real local beginSide gains only on active player',()=>{const game={p:{energy:0,mon:[],hand:[1,2,3,4,5]},e:{energy:1,mon:[],hand:[1,2,3,4,5]}};const ctx={game,DuelEnergy:E,energyActive:()=>true,s:side=>side==='player'?game.p:game.e,Ascension:{begin(){}},battleSound(){},fillHand(){},N:5};vm.createContext(ctx);vm.runInContext(source.slice(source.indexOf('function beginSide('),source.indexOf('function endTurn(')),ctx);vm.runInContext("beginSide('enemy')",ctx);assert.equal(game.e.energy,3);assert.equal(game.p.energy,0);vm.runInContext("beginSide('player')",ctx);assert.equal(game.p.energy,2);assert.equal(game.e.energy,3)});
test('legacy mode does not gain energy',()=>{const game={p:{energy:1,mon:[],hand:[1,2,3,4,5]}};const ctx={game,DuelEnergy:E,energyActive:()=>false,s:()=>game.p,Ascension:{begin(){}},battleSound(){},fillHand(){},N:5};vm.createContext(ctx);vm.runInContext(source.slice(source.indexOf('function beginSide('),source.indexOf('function endTurn(')),ctx);vm.runInContext("beginSide('player')",ctx);assert.equal(game.p.energy,1)});
console.log('PASS '+count+' Energy Flow checks.');
