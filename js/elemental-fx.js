/* Alpha 0.8: cosmetic effects only. No combat state, random numbers or external assets. */
(function(root){'use strict';
const NS='http://www.w3.org/2000/svg';
const styles={eletrico:['#ffe24e','#fffbe0','bolt'],fogo:['#ff6a28','#ffe4a0','flame'],agua:['#37baff','#d7faff','water'],planta:['#72d644','#e3ff9d','leaf'],pedra:['#c8a274','#fff0cc','rock'],terra:['#ce9254','#ffe0b0','rock'],psiquico:['#e276ff','#ffe0ff','ring'],veneno:['#a855ed','#e7b5ff','cloud'],lutador:['#ff935d','#fff0ce','fist'],normal:['#b7d0df','#fff','star'],gelo:['#8ce6ff','#f0ffff','ice'],aco:['#b5cbd9','#fff','slash'],dragao:['#8e72ff','#fcbeff','flame'],fantasma:['#b38aff','#eae0ff','cloud'],sombrio:['#8762ad','#e0bdff','ring'],inseto:['#adcc4b','#f2ffb5','leaf'],voador:['#a0d7ff','#fff','wind'],fada:['#ff8ed3','#fff1ff','star']};
function node(tag,attrs={}){const n=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);return n;}
function shape(g,tag,attrs){const n=node(tag,attrs);g.append(n);return n;}
function glyph(g,style){const [c,h,k]=style;const path=(d,fill=c,stroke=h,w=2)=>shape(g,'path',{d,fill,stroke,'stroke-width':w,'stroke-linejoin':'round','stroke-linecap':'round'});const circle=(cx,cy,r,fill=c,stroke='none')=>shape(g,'circle',{cx,cy,r,fill,stroke,'stroke-width':2});
 switch(k){
 case 'bolt':path('M-43 2L-14 -9 -22 6 5 -11 -1 5 38 -9 12 19 16 3 -12 19 -6 5 -35 14Z',c,h);break;
 case 'flame':path('M-43 0Q-25 -4 -18 -17Q-18 -7 -6 -10Q4 -28 24 -20Q47 -11 40 8Q32 25 10 21Q-6 19 -22 10Z');path('M-20 2Q4 -4 13 -12Q34 -11 30 6Q26 18 8 12Z',h,'none');break;
 case 'water':path('M-46 0Q-19 -14 11 -15Q34 -16 42 0Q35 18 10 15Q-14 12 -46 0Z');path('M-28 -1Q4 -8 25 -5', 'none',h,5);circle(-24,15,4,h);circle(-36,-12,3,h);break;
 case 'leaf':for(let i=0;i<3;i++){const l=shape(g,'g',{transform:`translate(${(i-1)*22} ${(i%2?1:-1)*9}) rotate(${i*25-35})`});shape(l,'path',{d:'M-16 0Q-6 -18 19 -7Q11 17 -16 0Z',fill:c,stroke:h,'stroke-width':2});shape(l,'path',{d:'M-12 0L15 -5',stroke:h,'stroke-width':1.5});}break;
 case 'rock':path('M-24 -12L-7 -24 22 -16 37 5 20 24 -12 19 -32 4Z');path('M-24 -12L-7 -24 5 -3 -12 19Z',h,'none');path('M5 -3L22 -16 37 5 20 24Z',c,h);circle(-38,-15,5,c);break;
 case 'ring':for(let i=0;i<3;i++)shape(g,'ellipse',{cx:20-i*22,cy:0,rx:12,ry:20-i*3,fill:'none',stroke:i===0?h:c,'stroke-width':4,opacity:1-i*.2});break;
 case 'cloud':for(let i=0;i<5;i++)circle(-30+i*13,Math.sin(i*2)*9,9+i*2,c,h);circle(15,-4,5,h);break;
 case 'fist':path('M-34 -9L-12 -9 -10 -20 0 -21 6 -15 14 -19 23 -14 30 -16 39 -6 35 11 18 20 -5 18 -17 9 -34 9Z');path('M6 -15L5 -2M15 -15L16 -2M28 -12L27 0','none',h);break;
 case 'ice':path('M-33 0L14 -21 39 0 14 21Z');path('M-33 0L14 -21 10 0 39 0 14 21 10 0Z',h,'none');break;
 case 'slash':path('M-36 21Q-4 -21 42 -24Q-8 -4 -23 24Z',h,c);path('M-29 8L17 -13','none',c,5);break;
 case 'wind':for(let i=0;i<3;i++)path(`M-38 ${-15+i*14}Q0 ${-28+i*14} 39 ${-9+i*14}Q17 ${4+i*14} -10 ${i*14}`,'none',i===1?h:c,4);break;
 default:path('M0 -24L8 -8 32 -5 12 5 17 24 0 13 -17 24 -12 5 -32 -5 -8 -8Z');break;}
}
function center(n){const r=n.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2};}
function badge(n,text,kind='info'){if(!n||!document.querySelector('#duelScreen.active'))return;const p=center(n),d=document.createElement('div');d.className='element-fx-label '+kind;d.textContent=text;d.style.left=Math.max(90,Math.min(innerWidth-90,p.x))+'px';d.style.top=Math.max(38,Math.min(innerHeight-30,p.y))+'px';d.setAttribute('aria-hidden','true');document.body.append(d);setTimeout(()=>d.remove(),850);}
async function cast(source,dest,type,caption,hit){
 if(!source||!dest||!source.animate)return false;
 const a=center(source),b=center(dest),dx=b.x-a.x,dy=b.y-a.y,angle=Math.atan2(dy,dx)*180/Math.PI;
 if(![a.x,a.y,b.x,b.y].every(Number.isFinite))return false;
 const svg=node('svg',{class:'element-fx-layer','aria-hidden':'true',viewBox:'-50 -30 100 60'});
 const icon=shape(svg,'g',{transform:`rotate(${angle})`});glyph(icon,styles[type]||styles.normal);
 svg.style.left=(a.x-28)+'px';svg.style.top=(a.y-28)+'px';document.body.append(svg);
 let anim,timer;
 try{anim=svg.animate([{transform:'translate(0,0)'},{transform:`translate(${dx}px,${dy}px)`}],{duration:220,easing:'linear',fill:'forwards'});
 await Promise.race([anim.finished,new Promise(r=>{timer=setTimeout(r,300)})]);hit?.();badge(dest,caption,caption.includes('−300')?'bad':caption.includes('+300')?'good':'info');return true;
 }finally{clearTimeout(timer);anim?.cancel();svg.remove();}
}
root.ElementalFX={cast,badge,types:Object.keys(styles)};
})(window);
