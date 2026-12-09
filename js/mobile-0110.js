/* UI only; existing game click handlers remain authoritative. */
(()=>{
 const header=document.querySelector('.app-header'),button=document.getElementById('mobileMenuBtn'),nav=document.getElementById('mainNav');
 if(!header||!button||!nav)return;
 const setOpen=open=>{header.classList.toggle('mobile-open',open);button.setAttribute('aria-expanded',String(open));button.setAttribute('aria-label',open?'Fechar menu':'Abrir menu');button.textContent=open?'✕':'☰';};
 button.addEventListener('click',()=>setOpen(!header.classList.contains('mobile-open')));
 nav.addEventListener('click',e=>{if(e.target.closest('button:not(:disabled)'))setOpen(false);});
 document.addEventListener('pointerdown',e=>{if(!header.contains(e.target))setOpen(false);});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')setOpen(false);});
 const media=matchMedia('(max-width:760px), (max-width:1100px) and (max-height:600px) and (pointer:coarse)');
 media.addEventListener('change',()=>setOpen(false));
})();
