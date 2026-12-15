/* Energy Flow 0.20.1 — shared energy rules. No storage or network dependencies. */
(function(root){
 'use strict';
 const MAX=5, PER_TURN=2;
 const balance=n=>Number.isFinite(n)?Math.max(0,Math.min(MAX,Math.trunc(n))):0;
 const stage=c=>`E${Math.max(0,Math.min(2,Math.trunc(Number(c?.stage)||0)))+1}`;
 // 0.19.1: independent evolutionary minimum and strength premium.
 // Special means the existing catalogue's endgame group, not the displayed rarity.
 function cost(c,special=false){
   if(c?.kind!=='mon')return 0;
   const evolution=stage(c),power=Math.max(Number(c.atk)||0,Number(c.def)||0),bst=Number(c.bst)||0;
   const floor=evolution==='E3'?(bst<450&&power<1850?2:3):evolution==='E2'?(bst<=350&&power<=1200?1:2):0;
   const strength=bst>=650||power>=2900?5:bst>=570||power>=2450?4:bst>=520||power>=2100?3:bst>=490||power>=1900?2:bst>=450||power>=1650?1:0;
   const elite=special?(evolution==='E1'?5:4):0;
   return Math.max(floor,strength,elite);
 }
 // Exact opening odds before the existing opening-hand correction (without replacement).
 function curve(cards,costOf=cost,handSize=5){
   const counts=[0,0,0,0,0,0];let support=0;
   for(const c of cards){if(c?.kind==='mon')counts[balance(costOf(c))]++;else support++;}
   const total=counts.reduce((a,b)=>a+b,0)+support,cheap=counts[0]+counts[1],monsters=total-support;
   const openingAffordable=counts.slice(0,PER_TURN+1).reduce((a,b)=>a+b,0);
   let miss=1;for(let i=0;i<Math.min(total,handSize);i++){miss*=Math.max(0,total-openingAffordable-i)/(total-i);}
   const openingChance=total?1-miss:0;
   return {counts,total,support,monsters,cheap,openingAffordable,free:counts[0],heavy:counts[3]+counts[4]+counts[5],openingChance,average:monsters?counts.reduce((sum,n,i)=>sum+i*n,0)/monsters:0};
 }
 const discount=n=>balance(n)===0?0:Math.max(1,balance(n)-2);
 function gain(p){p.energy=balance(balance(p.energy)+PER_TURN);return p.energy;}
 function spend(p,n){if(!Number.isInteger(n)||n<0||n>MAX||balance(p.energy)<n)return false;p.energy=balance(p.energy)-n;return true;}
 // A fair opening: if possible, both sides receive at least one Pokémon usable on their first turn.
 // Swap an opening card for the first affordable card in the shuffled deck; preserve all IDs and counts.
 function opening(p,costOf){if(p.hand.some(c=>c?.kind==='mon'&&costOf(c)<=PER_TURN))return false;
   if(!p.hand.length)return false;
   let i=p.deck.length-1;while(i>=0&&!(p.deck[i]?.kind==='mon'&&costOf(p.deck[i])<=PER_TURN))i--;
   if(i<0)return false;const j=p.hand.findIndex(c=>c?.kind==='mon');const k=j>=0?j:p.hand.length-1;
   [p.hand[k],p.deck[i]]=[p.deck[i],p.hand[k]];return true;}
 const rules=Object.freeze({MAX,PER_TURN,balance,stage,cost,curve,discount,gain,spend,opening});
 root.DuelEnergy=rules;
 if(typeof module==='object'&&module.exports)module.exports=rules;
})(globalThis);
