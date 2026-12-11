/* 0.17.1.13 — Shared campaign menu, preserving existing action handlers. */
(()=>{
 const header=document.querySelector('.pd-menu-header'),button=document.getElementById('mobileMenuBtn'),nav=document.getElementById('mainNav');
 if(!header||!button||!nav)return;
 const quick=document.getElementById('mobileShopBtn'),shop=document.getElementById('shopBtn'),balance=document.getElementById('mobileShopBalance');
 const icon=document.createElement('span'),label=document.createElement('span'),chevron=document.createElement('span');
 icon.className='pd-menu-toggle-icon';icon.setAttribute('aria-hidden','true');label.className='mobile-menu-label';chevron.className='pd-menu-chevron';chevron.setAttribute('aria-hidden','true');chevron.textContent='⌄';button.replaceChildren(icon,label,chevron);
 const isOpen=()=>header.classList.contains('mobile-open');
 const setOpen=(open,focus=false)=>{header.classList.toggle('mobile-open',open);button.setAttribute('aria-expanded',String(open));button.setAttribute('aria-label',open?'Fechar menu':'Abrir menu');label.textContent=open?'Fechar':'Menu';if(open)nav.scrollTop=0;if(focus)button.focus();};
 const campaign=()=>!!document.querySelector('#mapScreen.active,#regionScreen.active');
 let lastScreen='';
 function sync(){
  const screen=document.querySelector('#introScreen.active,#mapScreen.active,#regionScreen.active,#duelScreen.active')?.id||'';
  if(screen!==lastScreen){lastScreen=screen;setOpen(false);}
  if(!quick||!shop||!balance)return;
  const amount=shop.textContent.split('·').pop().trim();balance.textContent=amount;quick.setAttribute('aria-label','Abrir PokéLoja · '+amount);quick.disabled=shop.disabled;quick.hidden=!campaign()||shop.disabled;header.classList.toggle('mobile-shop-ready',!quick.hidden);
 }
 // The original game and updater replace these buttons' text. Their icons are CSS-based,
 // so they remain intact. Remove only legacy decorative prefixes, never the actual label.
 function cleanLabel(node){const old=node.textContent;const next=old.replace(/^[◈↻✦]\s*/u,'');if(old!==next)node.textContent=next;}
 const dynamic=[shop,...nav.querySelectorAll('[data-pd-update-check]')].filter(Boolean);
 for(const node of dynamic){cleanLabel(node);new MutationObserver(()=>{cleanLabel(node);if(node===shop)sync();}).observe(node,{childList:true,characterData:true,subtree:true,attributes:true,attributeFilter:['disabled']});}
 setOpen(false);sync();
 button.addEventListener('click',()=>setOpen(!isOpen()));
 quick?.addEventListener('click',()=>{if(!campaign()||shop.disabled)return;setOpen(false);shop.click();});
 nav.addEventListener('click',e=>{if(e.target.closest('button:not(:disabled)'))setOpen(false);});
 document.addEventListener('pointerdown',e=>{if(isOpen()&&!header.contains(e.target))setOpen(false);});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&isOpen()&&!document.querySelector('dialog[open]')){e.preventDefault();setOpen(false,true);}});
 const observer=new MutationObserver(sync);for(const id of ['introScreen','mapScreen','regionScreen','duelScreen']){const screen=document.getElementById(id);if(screen)observer.observe(screen,{attributes:true,attributeFilter:['class']});}
})();
