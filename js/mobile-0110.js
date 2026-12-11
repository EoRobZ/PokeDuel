/* Mobile navigation: shop shortcut uses the existing shop action and balance. */
(()=>{
 const header=document.querySelector('.app-header'),button=document.getElementById('mobileMenuBtn'),nav=document.getElementById('mainNav');
 if(!header||!button||!nav)return;
 const quick=document.getElementById('mobileShopBtn'),shop=document.getElementById('shopBtn'),balance=document.getElementById('mobileShopBalance');
 const media=matchMedia('(max-width:760px), (max-width:1100px) and (max-height:600px) and (pointer:coarse)');
 const icon=document.createElement('span'),label=document.createElement('span');icon.setAttribute('aria-hidden','true');label.className='mobile-menu-label';button.replaceChildren(icon,label);
 const setOpen=open=>{header.classList.toggle('mobile-open',open);button.setAttribute('aria-expanded',String(open));button.setAttribute('aria-label',open?'Fechar menu':'Abrir menu');icon.textContent=open?'✕':'☰';label.textContent=open?'Fechar':'Menu';};
 const campaign=()=>!!document.querySelector('#mapScreen.active,#regionScreen.active');
 function sync(){if(!quick||!shop||!balance)return;const amount=shop.textContent.split('·').pop().trim();balance.textContent=amount;quick.setAttribute('aria-label','Abrir PokéLoja · '+amount);quick.disabled=shop.disabled;quick.hidden=!media.matches||!campaign()||shop.disabled;header.classList.toggle('mobile-shop-ready',!quick.hidden);}
 setOpen(false);sync();
 button.addEventListener('click',()=>setOpen(!header.classList.contains('mobile-open')));
 quick?.addEventListener('click',()=>{if(!campaign()||shop.disabled)return;setOpen(false);shop.click();});
 nav.addEventListener('click',e=>{if(e.target.closest('button:not(:disabled)'))setOpen(false);});
 document.addEventListener('pointerdown',e=>{if(!header.contains(e.target))setOpen(false);});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')setOpen(false);});
 const resize=()=>{setOpen(false);sync();};if(media.addEventListener)media.addEventListener('change',resize);else media.addListener(resize);
 if(shop&&quick){const observer=new MutationObserver(sync);observer.observe(shop,{attributes:true,attributeFilter:['disabled'],childList:true,characterData:true,subtree:true});for(const id of ['introScreen','mapScreen','regionScreen','duelScreen']){const screen=document.getElementById(id);if(screen)observer.observe(screen,{attributes:true,attributeFilter:['class']});}}
})();
