/* Tactical AI 0.19.2 — local energy duels only. Pure planning, no mutations. */
(function(root){'use strict';
 const mon=p=>p.kind==='mon'||p.kind==='fusion';
 const keys=p=>p.kind==='fusion'?p.materials:[p.i];
 const disjoint=(a,b)=>!keys(a).some(i=>keys(b).includes(i));
 const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
 function policy({rank=1,profile={}}={}){
   const defensive=(profile.def||1)>(profile.atk||1)+.12;
   const aggressive=(profile.atk||1)>(profile.def||1)+.12;
   return {reserve:rank<=2?45:rank<=4?95:155,wait:rank>=3,margin:(rank>=5?250:500)+(aggressive?140:defensive?-50:0),defensive,aggressive};
 }
 function choose(plans,state){
   const {energy,ownCount,opponentCount,lp,capacity=5,rank=1,profile={},danger=false,gainPerTurn=root.DuelEnergy?.PER_TURN??2}=state;
   const p=policy({rank,profile}), urgent=ownCount===0||danger||(lp<=2000&&opponentCount>0);
   const monsters=plans.filter(mon),supports=plans.filter(x=>!mon(x));
   const affordable=monsters.filter(x=>x.cost<=energy);
   const nextEnergy=Math.min(5,energy+gainPerTurn);
   const future=monsters.filter(x=>x.cost>energy&&x.cost<=nextEnergy).sort((a,b)=>b.score-a.score);
   // Lethal or high-impact plans keep priority. Keep material copies for valuable next-turn fusions.
   const adjusted=affordable.map(a=>{
     const after=Math.min(5,energy-a.cost+gainPerTurn);
     const opportunity=future.filter(b=>disjoint(a,b)&&b.cost>after&&b.score>a.score+200);
     const blocked=future.filter(b=>!disjoint(a,b)&&b.score>a.score+350);
     const penalty=urgent?25:p.reserve;
     const room=capacity-ownCount>1;
     const lost=room?Math.max(0,...opportunity.map(b=>Math.min(300,(b.score-a.score)*.25)),...blocked.map(b=>Math.min(220,(b.score-a.score)*.2))):0;
     return {...a,score:a.score-a.cost*penalty-lost+(urgent&&a.cost===0?120:0)+(p.defensive&&a.pos==='def'?60:0)};
   }).sort((a,b)=>b.score-a.score);
   const best=adjusted[0];
   // Never pass a legal summon with an empty field or known danger. Only wait one turn for a known card.
   const target=future[0];
   const wait=!!(p.wait&&!urgent&&ownCount>0&&capacity-ownCount>0&&best&&target&&best.score<4000&&target.score-target.cost*p.reserve>best.score+p.margin&&(!disjoint(best,target)||target.cost>Math.min(5,energy-best.cost+gainPerTurn)||capacity-ownCount===1));
   return {plans:[...supports,...(wait?[]:adjusted)].sort((a,b)=>b.score-a.score),wait,target:wait?target:null};
 }
 // Do not discard known fusion materials or the best affordable/next-turn monster.
 function protectHand(hand,plans,energy,costOf,gainPerTurn=root.DuelEnergy?.PER_TURN??2){
   const keep=new Set(),monsters=hand.map((c,i)=>({c,i})).filter(x=>x.c?.kind==='mon');
   const cheap=monsters.filter(x=>costOf(x.c)<=1).sort((a,b)=>Math.max(b.c.atk,b.c.def)-Math.max(a.c.atk,a.c.def));
   if(cheap.length)keep.add(cheap[0].i);
   const useful=plans.filter(mon).filter(p=>p.cost<=Math.min(5,energy+gainPerTurn)).sort((a,b)=>b.score-a.score);
   if(useful[0])for(const i of keys(useful[0]))keep.add(i);
   const fusion=useful.find(p=>p.kind==='fusion');if(fusion)for(const i of keys(fusion))keep.add(i);
   // Retain the best expensive card as a potential finisher even before it becomes affordable.
   const heavy=monsters.filter(x=>costOf(x.c)>=3).sort((a,b)=>Math.max(b.c.atk,b.c.def)-Math.max(a.c.atk,a.c.def));
   if(heavy.length)keep.add(heavy[0].i);
   return keep;
 }
 const api=Object.freeze({policy,choose,protectHand});root.DuelTacticalAI=api;if(typeof module==='object'&&module.exports)module.exports=api;
})(globalThis);
