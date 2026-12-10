'use strict';
// Run from any directory: node tests/test-early-balance-01712.cjs
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),read=n=>fs.readFileSync(path.join(root,n),'utf8'),rules=require(path.join(root,'multiplayer/combat-rules.js'));
const src=read('js/game.js');
const slice=(a,b)=>{const i=src.indexOf(a),j=src.indexOf(b,i+1);assert(i>=0&&j>i);return src.slice(i,j);};
const nodes={ascFieldLabel:{},duelScreen:{classList:{toggle(){}},style:{setProperty(){},removeProperty(){}},dataset:{}}};
const ctx={CombatRules:rules,console,URL,document:{baseURI:'https://example.test/'},Johto:{lookup:id=>id==='johto-test'?{field:'sky'}:null,is:id=>id==='johto-test'},WorldJourney:{lookup:id=>id==='world-test'?{field:'dragon'}:null}};
ctx.window=ctx;vm.createContext(ctx);
vm.runInContext(['data/pokemon-data.js','data/extra.js','data/rarity.js','data/starters.js','data/trainer-decks.js'].map(read).join('\n')+`\nlet game=null;const MAXLP=8000,N=5;const $=id=>nodes[id];const s=side=>side==='player'?game.p:game.e;const other=side=>side==='player'?'enemy':'player';const legacyElemental=()=>false;`,Object.assign(ctx,{nodes}));
vm.runInContext(read('js/ascension-010.js'),ctx);
vm.runInContext(slice('const byName=','const originalSpecials=')+slice('const originalSpecials=','const newSpecials=')+slice('function starterDeck(key)','\nfunction ')+`\nconst cardById=new Map([...mons,...Ascension.cards,...originalSpecials].map(c=>[c.id,c]));function resolveCard(id){return cardById.get(id)}\nfunction reset(id,specialId=null,online=false,practice=0){const p=()=>({mon:Array(N).fill(null),hand:[],grave:[],support:Array(N).fill(null),lp:8000});game={meta:{trainerId:id},specialId,practice,p:p(),e:p()};return Ascension.startField(game,{specialId,online});}\nglobalThis.test={reset,resolveCard,starterDeck,balancedEnemyDeck,get game(){return game},types,Ascension};`,ctx);
const t=ctx.test,A=t.Ascension;
const gym=[['brock',0],['misty',100],['ltsurge',150],['erika',150],['koga',200],['sabrina',200],['blaine',250],['giovanni',300]];
const unit=c=>({c,pos:'atk',boost:0});
for(const [id,power] of gym){
 const f=t.reset(id);assert(f);assert.equal(A.fieldPower(),power);assert.equal(t.game.ascFieldInitial,true);
 const c={id:99999,types:[...f.field],atk:1000,def:1200};
 const a=unit(c),b=unit(c);t.game.p.mon[0]=a;t.game.e.mon[0]=b;
 for(const u of [a,b]){const e=A.effective(u);assert.equal(e.atk,1000+power);assert.equal(e.def,1200+power);assert.equal(A.labels(u).includes('Campo +'+power),power>0);assert.equal(A.describe(u).includes('+'+power+' ATK e DEF'),power>0);}
 assert.equal(A.effective(unit({...c,types:['not-a-type']})).atk,1000);
 A.paintField();assert.equal(nodes.duelScreen.dataset.ascField,f.id);assert(nodes.ascFieldLabel.textContent.includes(power?'+'+power+' ATK/DEF':'sem bônus'));
 assert(A.fieldDescription(f).includes(power?'+'+power+' ATK e DEF':'sem bônus'));
 // Same initial field can be upgraded by spending a real field spell.
 assert.equal(A.candidates('player',f).length,power<300?1:0);
 if(power<300){assert(A.apply('player',f,-1));assert.equal(t.game.ascFieldInitial,false);assert.equal(t.game.p.grave.length,0);assert.equal(A.effective(a).atk,1300);assert.equal(A.effective(b).def,1500);assert.equal(A.candidates('player',f).length,0);}
 const replacement=A.cards.find(x=>x.field&&!x.field.some(y=>f.field.includes(y)));assert(A.apply('enemy',replacement,-1));assert.equal(A.fieldPower(),300);assert.equal(A.effective(a).atk,1000);assert.equal(t.game.p.grave.length,power<300?1:0);
 assert.equal(rules.fieldBonus(c,f),300); // Shared PvP engine unchanged.
}
for(const [id,special] of [['brock','secret1'],['brock','league1'],['johto-test',null],['world-test',null]]){const f=t.reset(id,special);assert(f);assert.equal(A.fieldPower(),300);}
assert.equal(t.reset('brock',null,true),null);assert.equal(A.fieldPower(),0);assert(t.reset('brock',null,true,20));assert.equal(A.fieldPower(),0);
assert.equal(t.reset('blue'),null);assert.equal(A.fieldPower(),0);
// Old checkpoints already have ascFieldInitial; no migration or extra saved data needed.
t.reset('misty');assert.equal(A.fieldPower(JSON.parse(JSON.stringify(t.game))),100);
// Effective stat modifiers are added before the clamp; no lost equipment, status or swap.
t.reset('misty');const v=unit({id:99999,types:['agua'],atk:50,def:200});v.status={burn:{penalty:300}};assert.equal(A.effective(v).atk,0);v.equip='equip';v.swap=true;assert.equal(A.effective(v).atk,300);assert.equal(A.effective(v).def,0);
// Real starter decks: all 4 retain 40 cards; compare attack/defense matchups against Brock's real 34 Pokémon.
const brock=t.balancedEnemyDeck('brock').map(t.resolveCard);assert.equal(brock.length,34);t.reset('brock');const earth=t.resolveCard('asc-field-earth');
for(const theme of ['fogo','agua','eletrico','planta']){
 const deck=t.starterDeck(theme).map(t.resolveCard);assert.equal(deck.length,40);const mons=deck.filter(c=>c.kind==='mon');assert.equal(mons.length,34);
 let before=0,after=0;for(const c of mons)for(const enemy of brock){const match=rules.match(t.types,c,enemy);if(match.immune)continue;const oldAtk=rules.effective(unit(c),c,earth).atk+match.bonus,newAtk=A.effective(unit(c)).atk+match.bonus;const oldDef=rules.effective(unit(enemy),enemy,earth).def,newDef=A.effective(unit(enemy)).def;if(oldAtk>oldDef)before++;if(newAtk>newDef)after++;}
 assert(after>=before);console.log(`${theme}: ${before} → ${after} combinações de ataque que superam a DEF (de ${mons.length*brock.length}; não é taxa de vitória).`);
}
console.log('PASS: 8 ginásios, ambos os lados, tipos, rótulos, campo real, substituição, especiais, Johto/Mundial, legado, checkpoint e modificadores.');
