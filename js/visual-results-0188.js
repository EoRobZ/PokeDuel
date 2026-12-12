/* Presentation only. Does not call reward, progression or battle functions. */
(()=>{
 'use strict';
 const modal=document.getElementById('modal'),body=document.getElementById('modalBody');
 if(!modal||!body)return;
 const make=(tag,cls,txt)=>{const node=document.createElement(tag);node.className=cls;if(txt!==undefined)node.textContent=txt;return node};
 const fmt=n=>Number.isFinite(n)?n.toLocaleString('pt-BR'):'—';
 function decorate(){
   if(!modal.open||modal.dataset.ceremony!=='result')return;
   const title=body.querySelector(':scope > .end-result');
   if(!title)return;
   const outcome=modal.dataset.outcome==='win'?'win':'loss';
   const hero=make('section','dr-hero');hero.dataset.outcome=outcome;
   const emblem=make('div','dr-emblem');emblem.setAttribute('aria-hidden','true');
   const copy=make('div','dr-hero-copy');copy.append(make('span','dr-kicker', 'DUELO CONCLUÍDO · '+(outcome==='win'?'VITÓRIA':'DERROTA')));
   const portrait=title.nextElementSibling;
   // Both known portrait renderers retain their original nodes and image handlers.
   const hasPortrait=portrait&&portrait.matches('.johto-result-portrait,.trainer-result-art');
   const desc=hasPortrait?portrait.nextElementSibling:title.nextElementSibling;
   title.before(hero);copy.append(title);
   if(desc?.tagName==='P'&&!desc.className)copy.append(desc);
   hero.append(emblem,copy);
   if(hasPortrait){portrait.classList.add('dr-portrait');hero.append(portrait);}
   // Read existing final state, never mutate it. Only show values if all are known.
   if(typeof game!=='undefined'&&game?.over&&[game.p?.lp,game.e?.lp,game.turn].every(Number.isFinite)){
     const stats=make('div','dr-stats');stats.setAttribute('aria-label','Resumo do duelo');
     for(const [label,value] of [['Seus LP',game.p.lp],['LP adversário',game.e.lp],['Turnos',game.turn]]){
       const item=make('div','dr-stat');item.append(make('span','',label),make('strong','',fmt(value)));stats.append(item);
     }
     hero.after(stats);
   }
   const reward=body.querySelector(':scope > .dev-reward-grid,:scope > .dev-reward-single');
   if(reward){const header=make('h3','dr-section-heading','Cartas conquistadas');reward.before(header);}
 }
 const observer=new MutationObserver(decorate);
 observer.observe(body,{childList:true});
 observer.observe(modal,{attributes:true,attributeFilter:['open','data-ceremony','data-outcome']});
 decorate();
})();
