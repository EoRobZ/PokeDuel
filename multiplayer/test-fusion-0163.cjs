'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),Rules=require('./combat-rules.js');
const code=fs.readFileSync(__dirname+'/server.cjs','utf8').split('const allowed=')[0];const env={require,console};vm.createContext(env);vm.runInContext(code+'\nglobalThis.test={cards,player,startRound,action,view,evolveOptions};',env);const T=env.test,{cards,action,view,evolveOptions}=T;
const plan=ids=>Rules.fusionPlan(ids,evolveOptions,id=>cards.get(id));
const unit=(id,extra={})=>({id,pos:'atk',hidden:false,used:false,placed:1,moved:0,boost:0,equip:null,entryDone:true,...extra});
function room(){const r={code:'TEST',mode:'random',p:[T.player({name:'A'},true),T.player({name:'B'},true)],round:0,eventSeq:0,rev:0};T.startRound(r);r.turn=2;r.side=0;return r;}
const refs=(...ix)=>ix.map(i=>i<0?{zone:'field',i:-i-1}:{zone:'hand',i});
function fuse(r,ix,choice,extra={}){action(r,0,{type:'fusion',materials:refs(...ix),choice,j:0,pos:'atk',...extra});}
for(const [ids,result,used,unused] of [
 [[179,179],180,[0,1],[]],[[179,179,179],181,[0,1,2],[]],[[180,180],181,[0,1],[]],[[180,180,180],181,[0,1],[2]],
 [['shiny:180',180,180],'shiny:181',[0,1],[2]],[[180,180,'shiny:180'],'shiny:181',[0,2],[1]],[[180,'shiny:180',180],'shiny:181',[0,1],[2]],[[179,'shiny:179',179],'shiny:181',[0,1,2],[]],[[180,'shiny:180'],'shiny:181',[0,1],[]],
 [[133,133,133],134,[0,1],[2]]]){
 const f=plan(ids);assert.ok(f.options.includes(result));assert.deepEqual(f.used,used);assert.deepEqual(f.unused,unused);assert.equal(f.failed,false);
 const r=room(),p=r.p[0];p.hand=[...ids,7];fuse(r,ids.map((_,i)=>i),result);assert.equal(p.mon[0].id,result);assert.deepEqual([...p.hand],[...unused.map(i=>ids[i]),7]);assert.deepEqual([...p.grave],used.map(i=>ids[i]).reverse());assert.equal(p.playedMon,true);
}
// Field material, hidden result, no attack reset, status inherited, equipment consumed only for used units.
let r=room(),p=r.p[0];p.mon[2]=unit('shiny:180',{used:true,status:{burn:{left:2,penalty:100}}});p.mon[3]=unit(180,{used:false,status:{sleep:{left:1}}});p.hand=[180,7];fuse(r,[-3,0,-4],'shiny:181',{pos:'def'});assert.equal(p.mon[2].id,'shiny:181');assert.equal(p.mon[2].used,true);assert.equal(p.mon[2].status.burn.penalty,100);assert.equal(p.mon[2].status.sleep,undefined);assert.equal(p.mon[3].id,180);assert.equal(view(r,1).opponent.mon[2].id,undefined);assert.deepEqual([...p.hand],[7]);
// Invalid fallback cannot silently discard shiny; rejected requests leave state unchanged.
r=room();p=r.p[0];p.hand=['shiny:180',4,7];let old=JSON.stringify(r);assert.throws(()=>fuse(r,[0,1,2],7,{fallback:true}),/Shiny/);assert.equal(JSON.stringify(r),old);fuse(r,[0,1,2],7,{fallback:true,confirmShinyDiscard:true});assert.equal(p.mon[0].id,7);assert.ok(p.grave.includes('shiny:180'));
r=room();p=r.p[0];p.hand=[180,'shiny:180',180];old=JSON.stringify(r);assert.throws(()=>fuse(r,[0,1,2],181));assert.equal(JSON.stringify(r),old);assert.throws(()=>fuse(r,[0,1,2],180,{fallback:true}));assert.equal(JSON.stringify(r),old);
assert.equal(plan([181,181,181]).failed,true);assert.equal(plan([180,179]).failed,true);assert.equal(plan([4,'shiny:4']).options[0],'shiny:5');assert.equal(plan([4,'shiny:4',4]).options[0],'shiny:6');
console.log('PASS 0.16.3: mixed Shiny, excess materials, branching, field and hand, hidden result, status, explicit Shiny discard and rejected tampering.');
