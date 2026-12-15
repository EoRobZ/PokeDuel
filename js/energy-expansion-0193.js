/* Energy Expansion: pure, deterministic local-duel effects. */
(function(root){'use strict';
 const cap=n=>Number.isFinite(n)?Math.min(5,Math.max(0,Math.trunc(n))):0;
 const cards=Object.freeze([
  {id:'en-recharge',name:'Recarga Energética',kind:'spell',key:'en-recharge',icon:'⚡',effect:'Recupere 1 EN (máximo 5). Apenas em duelos locais com energia.',price:18,code:'30201',rarity:2,art:'images/cards/support/en-recharge.svg'},
  {id:'en-overload',name:'Sobrecarga',kind:'spell',key:'en-overload',icon:'ϟ',effect:'Ganhe até 2 EN. Perca 500 LP; exige mais de 500 LP e espaço para pelo menos 1 EN. Apenas em duelos locais com energia.',price:28,code:'30202',rarity:3,art:'images/cards/support/en-overload.svg'},
  {id:'en-drain',name:'Drenagem Energética',kind:'spell',key:'en-drain',icon:'↘',effect:'Retire 1 EN do adversário, se houver. Apenas em duelos locais com energia.',price:26,code:'30203',rarity:3,art:'images/cards/support/en-drain.svg'},
  {id:'en-interference',name:'Interferência',kind:'trap',key:'en-interference',icon:'⊗',effect:'Após uma invocação direta adversária, retire 1 EN restante dele. Só ativa se houver EN; não ativa em fusões. Apenas em duelos locais com energia.',price:20,code:'30204',rarity:2,art:'images/cards/support/en-interference.svg'}
 ].map(Object.freeze));
 const isCard=c=>cards.some(x=>x.id===c?.id);
 const skills=Object.freeze({81:Object.freeze(['Carga Magnética','Ao ser invocado diretamente em ataque, recupera 1 EN. Não ativa por fusão, evolução, reviver ou mudança de posição. Apenas em duelos com energia.']),170:Object.freeze(['Luz Condutora','Ao ser invocado diretamente em ataque, recupera 1 EN. Não ativa por fusão, evolução, reviver ou mudança de posição. Apenas em duelos com energia.'])});
 const skill=c=>skills[c?.baseId||c?.id];
 function gain(p,n){const old=cap(p.energy);p.energy=cap(old+n);return p.energy-old;}
 function drain(p){const old=cap(p.energy);p.energy=Math.max(0,old-1);return old-p.energy;}
 function eligible(c,p,q,active=true){if(!active||!isCard(c)||c.kind!=='spell')return false;switch(c.key){case'en-recharge':return cap(p.energy)<5;case'en-overload':return cap(p.energy)<5&&p.lp>500;case'en-drain':return cap(q.energy)>0;default:return false;}}
 function apply(c,p,q,active=true){if(!eligible(c,p,q,active))return null;switch(c.key){case'en-recharge':return {gain:gain(p,1),loss:0,lp:0};case'en-overload':p.lp-=500;return {gain:gain(p,2),loss:0,lp:500};case'en-drain':return {gain:0,loss:drain(q),lp:0};default:return null;}}
 function entry(c,p,{active=true,fusing=false,pos='atk'}={}){if(!active||fusing||pos!=='atk'||!skill(c))return 0;return gain(p,1);}
 function choice(c,p,q,costOf,active=true,capacity=5){if(!eligible(c,p,q,active))return null;const e=cap(p.energy);if(c.key==='en-drain')return {i:-1,score:cap(q.energy)>=3?720:360};const delta=Math.min(5-e,c.key==='en-overload'?2:1);const unlock=!p.playedMon&&p.mon.filter(Boolean).length<capacity&&p.hand.some(x=>x.kind==='mon'&&costOf(x)>e&&costOf(x)<=e+delta);if(c.key==='en-overload'&&(!unlock||p.lp<=1500||delta<2))return null;return {i:-1,score:unlock?1800:(!p.playedMon?550:370)};}
 const rules=Object.freeze({cards,isCard,skill,gain,drain,eligible,apply,entry,choice});root.DuelEnergyExpansion=rules;if(typeof module==='object'&&module.exports)module.exports=rules;
})(globalThis);
