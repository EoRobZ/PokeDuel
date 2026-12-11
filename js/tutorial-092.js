/* Alpha 0.17.1.5 — Optional first booster guide. No global click interception. */
window.BoosterTutorial=(()=>{
 'use strict';
 const stage=()=>shopState.boosterTutorial||'new';
 const active=()=>!!playerProfile&&!window.duelSync?.online;
 const safe=()=>!window.DuelCheckpoint?.hasPending()&&active()&&!$('introScreen').classList.contains('active')&&!$('duelScreen').classList.contains('active');
 const eligible=()=>active()&&((['new','intro','shop'].includes(stage())&&shopState.boosters.opened===0&&shopState.points>=10)||(stage()==='opening'&&shopState.lastPack?.revealed<5)||stage()==='reward');
 const guidedShop=()=>eligible()&&stage()==='shop';
 const update=phase=>{const next={...shopState,boosterTutorial:phase};if(!saveShopState(next))return false;shopState=next;return true;};
 let scheduled=false,snoozed=false;
 const shop=$('shopBtn'),modal=$('modal');
 // Only shop-specific actions may be guided; never gate the map, navigation, duels or other dialogs.
 const pending=()=>eligible()&&modal.open&&!!modal.querySelector('.tutorial-professor');
 const banner=el('section','tutorial-nav-guide');banner.hidden=true;banner.id='tutorial-nav-hint';banner.setAttribute('aria-label','Tutorial opcional do primeiro booster');
 const copy=el('div','tutorial-nav-copy'),label=el('strong'),hint=el('span'),actions=el('div','tutorial-nav-actions'),go=el('button','primary'),later=el('button','','Agora não');
 go.type=later.type='button';copy.append(label,hint);actions.append(go,later);banner.append(copy,actions);document.querySelector('.app-header').after(banner);
 function highlight(on){banner.hidden=!on;shop.classList.toggle('tutorial-target',on);if(on)shop.setAttribute('aria-describedby',banner.id);else shop.removeAttribute('aria-describedby');}
 function professor(step,text){const wrap=el('div','tutorial-professor');const img=el('img');TrainerArt.set(img,'professor-oak','Professor Carvalho');const copy=el('div','tutorial-copy');copy.append(el('small','',`PROFESSOR CARVALHO · ${step}`),el('p','',text));wrap.append(img,copy);return wrap;}
 function skipButton(body,after){const skip=el('button','','Pular tutorial'),status=el('p','booster-status');skip.type='button';skip.onclick=()=>{if(!update('legacy')){status.textContent='Não foi possível salvar. Tente novamente.';return;}highlight(false);after();};body.append(skip,status);}
 function intro(){highlight(false);if(stage()==='new')update('intro');openModal('Seu primeiro Booster Pack');const b=$('modalBody');b.append(professor('1 DE 4','Você alcançou seus primeiros 10 PokéPoints! Na PokéLoja, pode adquirir um pacote de cinco cartas para fortalecer seu deck. Este guia é opcional.'));const btn=el('button','primary','Ir à PokéLoja ›'),status=el('p','booster-status');btn.onclick=()=>{if(!update('shop')){status.textContent='Não foi possível salvar. Tente novamente.';return;}showShop();};b.append(btn,status);skipButton(b,showShop);}
 function finish(){highlight(false);if(stage()!=='reward')return;openModal('Tutorial concluído!');const b=$('modalBody');b.append(professor('4 DE 4','Muito bem! Você já sabe como adquirir novas cartas. Como bonificação, recebeu mais 10 PokéPoints. Todas as cinco cartas abertas são suas!'));b.append(el('div','tutorial-reward','+10 PP · Recompensa recebida'),el('p','',`Saldo atual: ${shopState.points} PP`));const done=el('button','primary','Continuar minha jornada'),msg=el('p','booster-status');done.onclick=()=>{if(!update('done')){msg.textContent='Não foi possível salvar. Tente novamente.';return;}modal.close();highlight(false);};b.append(done,msg);}
 function kick(){if(!safe()||!eligible()||snoozed||document.querySelector('dialog[open]')){highlight(false);return;}const s=stage();label.textContent='Tutorial opcional · '+(s==='shop'?'2':s==='opening'?'3':s==='reward'?'4':'1')+' de 4';hint.textContent=s==='reward'?'Sua bonificação já foi recebida.':s==='opening'?'Seu pacote está guardado. Abra quando quiser.':'Professor Carvalho: conheça a PokéLoja quando quiser.';go.textContent=s==='reward'?'Concluir tutorial':s==='opening'?'Abrir meu pacote':'Ir à PokéLoja';highlight(true);}
 go.onclick=()=>{if(!safe()||!eligible())return;highlight(false);showShop();};later.onclick=()=>{snoozed=true;highlight(false);};
 function schedule(){if(scheduled)return;scheduled=true;queueMicrotask(()=>{scheduled=false;kick();});}
 function beforeShop(){highlight(false);if(!eligible())return false;if(stage()==='new'||stage()==='intro'){intro();return true;}if(stage()==='reward'){finish();return true;}return false;}
 function shopNotice(body){body.append(professor('3 DE 4','Escolha o Pacote Inicial de 10 PP, compre e revele as cinco cartas. Você também pode pular o guia e usar a loja normalmente.'));skipButton(body,showShop);}
 function openingNotice(body,p){if(stage()==='opening')body.append(professor('3 DE 4',p.started?'Revele as cinco cartas, uma por vez ou todas juntas. Você pode fechar e continuar depois.':'Seu pacote está pronto! Clique em Abrir pacote. Você pode voltar depois.'));else if(stage()==='reward')body.append(professor('4 DE 4','Você revelou todas as cartas! Sua bonificação de 10 PP já está no saldo. Clique em Concluir tutorial.'));}
 function intercept(){return false;}
 document.addEventListener('close',()=>schedule(),true);
 const help=$('helpBtn');help.addEventListener('click',()=>{const b=$('modalBody');if(!modal.open)return;const details=el('details','tutorial-reference');details.append(el('summary','','Tutorial · Primeiro booster'),professor('GUIA DE CONSULTA','Acumule 10 PP, abra a Loja, compre o Pacote Inicial e revele as cinco cartas. O bônus de 10 PP é concedido uma única vez ao concluir o tutorial guiado.'));b.append(details);});
 schedule();return {pending,schedule,beforeShop,shopNotice,openingNotice,finish,intercept,guidedShop};
})();
