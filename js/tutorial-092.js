/* Alpha 0.9.2 — Guided first booster. Event-driven; no combat hooks or polling. */
window.BoosterTutorial=(()=>{
 'use strict';
 const stage=()=>shopState.boosterTutorial||'new';
 const active=()=>!!playerProfile&&!window.duelSync?.online;
 const safe=()=>!window.DuelCheckpoint?.hasPending()&&active()&&!$('introScreen').classList.contains('active')&&!$('duelScreen').classList.contains('active');
 const pending=()=>active()&&(['intro','shop','opening','reward'].includes(stage())||(stage()==='new'&&shopState.boosters.opened===0&&shopState.points>=10));
 const update=phase=>{const next={...shopState,boosterTutorial:phase};if(!saveShopState(next))return false;shopState=next;return true;};
 let scheduled=false;
 const shop=$('shopBtn'), modal=$('modal');
 const banner=el('section','tutorial-nav-guide');banner.hidden=true;banner.setAttribute('role','status');banner.append(el('strong','','Tutorial · 2 de 4'),el('span','','Professor Carvalho: clique em Loja no menu superior para adquirir seu primeiro pacote.'));document.querySelector('.app-header').after(banner);
 function highlight(on){banner.hidden=!on;shop.classList.toggle('tutorial-target',on);if(on)shop.setAttribute('aria-describedby','tutorial-nav-hint');else shop.removeAttribute('aria-describedby');}
 banner.id='tutorial-nav-hint';
 function professor(step,text){const wrap=el('div','tutorial-professor');const img=el('img');img.src='images/ui/professor-carvalho.webp';img.alt='Professor Carvalho';img.onerror=()=>{img.onerror=null;img.src='images/ui/professor-carvalho.svg';};const copy=el('div','tutorial-copy');copy.append(el('small','',`PROFESSOR CARVALHO · ${step}`),el('p','',text));wrap.append(img,copy);return wrap;}
 function intro(){highlight(false);if(stage()==='new')update('intro');openModal('Seu primeiro Booster Pack');const b=$('modalBody');b.append(professor('1 DE 4','Parabéns, jovem duelista! Você alcançou seus primeiros 10 PokéPoints! Sabia que pode usá-los para adquirir um Booster Pack? Dentro dele, encontrará cinco cartas que poderão fortalecer seu deck e ajudar durante sua jornada.'));const btn=el('button','primary','Continuar ›'),status=el('p','booster-status');btn.onclick=()=>{if(!update('shop')){status.textContent='Não foi possível salvar. Libere espaço no navegador e tente novamente.';return;}modal.close();highlight(true);shop.scrollIntoView({block:'nearest',behavior:'instant'});shop.focus();};b.append(btn,status);}
 function finish(){highlight(false);if(stage()!=='reward')return;openModal('Tutorial concluído!');const b=$('modalBody');b.append(professor('4 DE 4','Muito bem! Agora você já sabe como adquirir novas cartas. Obrigado por acompanhar a explicação! Como bonificação, você recebeu mais 10 PokéPoints. E não se preocupe: todas as cinco cartas que acabou de abrir são suas!'));b.append(el('div','tutorial-reward','+10 PP · Recompensa recebida'),el('p','',`Saldo atual: ${shopState.points} PP`));const go=el('button','primary','Continuar minha jornada'),msg=el('p','booster-status');go.onclick=()=>{if(!update('done')){msg.textContent='Não foi possível salvar. Tente novamente.';return;}modal.close();highlight(false);};b.append(go,msg);}
 function kick(){if(!safe()||!pending()){highlight(false);return;}if(document.querySelector('dialog[open]'))return;switch(stage()){case 'new':case 'intro':intro();break;case 'shop':highlight(true);break;case 'opening':highlight(false);showBoosterOpening();break;case 'reward':finish();break;}}
 function schedule(){if(scheduled)return;scheduled=true;queueMicrotask(()=>{scheduled=false;kick();});}
 function beforeShop(){highlight(false);if(!pending())return false;if(stage()==='new'||stage()==='intro'){intro();return true;}if(stage()==='reward'){finish();return true;}return false;}
 function shopNotice(body){body.append(professor('3 DE 4','Aqui está a PokéLoja! Escolha o Pacote Inicial de 10 PP e clique em Comprar. Depois abra o pacote e revele todas as cinco cartas.'));}
 function openingNotice(body,p){if(stage()==='opening')body.append(professor('3 DE 4',p.started?'Revele as cinco cartas, uma por vez. Todas elas já pertencem à sua coleção.':'Seu pacote está pronto! Clique em Abrir pacote para descobrir suas novas cartas.'));else if(stage()==='reward')body.append(professor('4 DE 4','Você revelou todas as cartas! Sua bonificação de 10 PP já está no saldo. Clique em Concluir tutorial.'));}
 function intercept(){if(!safe()||!pending())return false;if(modal.open)modal.close();kick();return true;}
 // Prevent navigation away during the guided flow; use the actual shop button.
 document.addEventListener('click',e=>{if(!safe()||!pending())return;const target=e.target.closest('button,a');if(!target)return;if(target===shop&&stage()==='shop')return;const dialog=target.closest('dialog');if(dialog){if(dialog!==modal||modal.querySelector('.tutorial-professor'))return;if(target===$('closeModal'))return;return;}e.preventDefault();e.stopImmediatePropagation();kick();if(stage()==='shop')shop.focus();},true);
 document.addEventListener('close',()=>schedule(),true);
 // Read-only replay for veteran players; never changes the balance.
 const help=$('helpBtn');help.addEventListener('click',()=>{const b=$('modalBody');if(!modal.open)return;const details=el('details','tutorial-reference');details.append(el('summary','','Tutorial · Primeiro booster'),professor('GUIA DE CONSULTA','Acumule 10 PP vencendo duelos, abra a Loja, compre o Pacote Inicial, abra o pacote e revele as cinco cartas. As cartas são suas. O bônus de 10 PP é concedido uma única vez durante o primeiro tutorial guiado.'));b.append(details);});
 schedule();return {pending,schedule,beforeShop,shopNotice,openingNotice,finish,intercept};
})();
