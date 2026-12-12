/* Presentation-only progress for the existing Story dialog. No changes to save, dialogue, or combat logic. */
(()=>{
 'use strict';
 const count=document.getElementById('storyCount');
 const bar=document.getElementById('storyVisualProgress');
 if(!count||!bar)return;
 function update(){
  const match=count.textContent.trim().match(/^(\d+)\s*\/\s*(\d+)$/);
  if(!match){bar.replaceChildren();return;}
  const current=Number(match[1]),total=Number(match[2]);
  if(total<1||total>100||current<1||current>total){bar.replaceChildren();return;}
  if(bar.children.length!==total){const frag=document.createDocumentFragment();for(let i=0;i<total;i++)frag.append(document.createElement('i'));bar.replaceChildren(frag);}
  Array.from(bar.children).forEach((segment,i)=>segment.classList.toggle('filled',i<current));
 }
 new MutationObserver(update).observe(count,{childList:true,characterData:true,subtree:true});update();
})();
