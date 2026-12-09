'use strict';
const assert=require('node:assert/strict'),{spawn}=require('node:child_process'),fs=require('node:fs'),vm=require('node:vm');
const port=18787,base='http://127.0.0.1:'+port,origin='https://eorobz.github.io';
const server=spawn(process.execPath,['server.cjs'],{cwd:__dirname,env:{...process.env,PORT:String(port)},stdio:['ignore','pipe','inherit']});
(async()=>{try{
await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('Servidor não iniciou')),5000);server.stdout.once('data',()=>{clearTimeout(timer);resolve()});server.once('error',reject)});
const source=fs.readFileSync(__dirname+'/../js/pvp-0121.js','utf8');const section=source.slice(source.indexOf('const apiRoutes='),source.indexOf('async function health()'));
let mode='blocked-health',calls=[];
const ctx=vm.createContext({console:{warn(){}},AbortController,setTimeout,clearTimeout,fetch:async(u,opt)=>{const path=new URL(u).pathname;calls.push(path);if(path==='/health'||(mode==='old-server'&&path.startsWith('/api/')))throw new TypeError('Failed to fetch (bloqueio simulado)');return fetch(u,{...opt,headers:{...opt.headers,Origin:origin}})}});
vm.runInContext(section+'\nglobalThis.test={probe,fetchJson,apiPath,reset:()=>verifiedEndpoint=null};',ctx);const t=ctx.test;
const info=await t.probe(base);assert.equal(info.mode,'primary');assert.equal(info.x.hotfix,'0.13.1.2');assert.deepEqual(calls,['/api/statusserver']);await t.probe(base);assert.equal(calls.length,1);
const opt=await fetch(base+'/api/rooms/create',{method:'OPTIONS',headers:{Origin:origin,'Access-Control-Request-Method':'POST','Access-Control-Request-Headers':'content-type,authorization'}});assert.equal(opt.status,204);assert.equal(opt.headers.get('access-control-allow-origin'),'*');assert.match(opt.headers.get('access-control-allow-headers'),/Authorization/);
const catalog=await t.fetchJson(base,'/catalog',info.mode);assert.ok(catalog.cards.length>=1025);
const a=await t.fetchJson(base,'/create',info.mode,{name:'A',theme:'random'});const b=await t.fetchJson(base,'/join',info.mode,{name:'B',theme:'random',code:a.state.code});assert.equal(b.state.status,'active');
async function state(token,path='/api/duel/state'){const r=await fetch(base+path+'?code='+a.state.code,{headers:{Authorization:'Bearer '+token,Origin:origin}});assert.equal(r.status,200);return r.json()}
const av=await state(a.token),bv=await state(b.token);assert.equal(av.hand,undefined);assert.equal(av.status,'active');assert.equal(av.revision,bv.revision);
const token=av.side===av.me?a.token:b.token;const before=av.revision;const r=await fetch(base+'/api/duel/action',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token,Origin:origin},body:JSON.stringify({code:a.state.code,revision:before,action:{type:'end'}})});assert.equal(r.status,200);assert.equal((await state(a.token)).revision,before+1);
assert.equal((await state(a.token,'/state')).revision,before+1);assert.equal((await state(b.token,'/pokeduel-api/room-state')).revision,before+1);
for(const path of ['/health','/pokeduel-api/status'])assert.equal((await (await fetch(base+path)).json()).hotfix,'0.13.1.2');
mode='old-server';t.reset();calls=[];assert.equal((await t.probe(base)).mode,'alternate');assert.deepEqual(calls,['/api/statusserver','/pokeduel-api/status']);
console.log('PASS: frontend probe with /health blocked; cache; CORS preflight; catalog; create/join; authenticated state/action; previous aliases; fallback to previous protocol.');
}finally{server.kill()}})().catch(e=>{console.error(e);process.exitCode=1});
