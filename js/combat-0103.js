/* Combat Evolution: presentation only. No game state, RNG, or damage changes. */
window.CombatEvolution=(()=>{
 const groups={
  punch:'machop machoke machamp hitmonchan primeape mankey poliwrath hariyama makuhita medicham meditite lucario conkeldurr timburr gurdurr sawk throh pangoro pancham crabrawler crabominable grapploct clobbopus ironhands annihilape pawmot pawmo ironvaliant',
  kick:'hitmonlee hitmontop blaziken combusken riolu lopunny scorbunny raboot cinderace hawlucha mienshao mienfoo quaquaval tsareena',
  claw:'scyther scizor kleavor pinsir beedrill weedle kakuna kabuto krabby kingler kabutops sandslash persian meowth sneasel weavile zangoose absol bisharp pawniard kingambit farfetchd sirfetchd gallade kartana aegislash doublade honedge ceruledge samurott dewott',
  bite:'rattata raticate ekans arbok golbat zubat crobat houndour houndoom totodile croconaw feraligatr carvanha sharpedo mightyena poochyena granbull snubbull lycanroc rockruff boltund yamper mabosstiff maschiff gyarados',
  charge:'caterpie metapod diglett dugtrio lickitung lickilicky chansey clefairy clefable jigglypuff wigglytuff tauros rhyhorn rhydon rhyperior nidoking nidoqueen nidoran nidorino nidorina doduo dodrio snorlax munchlax kangaskhan rapidash ponyta arcanine growlithe donphan phanpy bouffalant mudbray mudsdale zigzagoon linoone eevee flareon leafeon umbreon electrode voltorb magikarp',
  heavy:'geodude graveler golem onix steelix machamp aggron lairon aron tyranitar larvitar pupitar metagross metang beldum regirock registeel slaking vigoroth',
  dive:'pidgey pidgeotto pidgeot spearow fearow farfetchd aerodactyl starly staravia staraptor taillow swellow fletchling fletchinder talonflame braviary corviknight rookidee corvisquire kilowattrel wattrel flamigo bombirdier',
  spectral:'gastly haunter gengar misdreavus mismagius duskull dusclops dusknoir banette shuppet sableye dragapult dreepy drakloak',
  vine:'bulbasaur ivysaur venusaur bellsprout weepinbell victreebel tangela tangrowth chikorita bayleef meganium carnivine',
  ranged:'charmander charmeleon charizard squirtle wartortle blastoise magmar magby magmortar pikachu raichu pichu jolteon electabuzz electivire elekid magnemite magneton magnezone abra kadabra alakazam drowzee hypno mewtwo mew psyduck golduck slowpoke slowbro slowking jynx lapras seel dewgong staryu starmie horsea seadra kingdra vaporeon glaceon espeon sylveon vulpix ninetales moltres zapdos articuno dragonite dragonair dratini exeggcute exeggutor butterfree venomoth vileplume gloom oddish parasect paras tentacool tentacruel koffing weezing grimer muk porygon porygon2 porygonz omanyte omastar poliwag poliwhirl goldeen seaking'
 };
 const byName=new Map();for(const [style,words] of Object.entries(groups))for(const word of words.split(' '))if(!byName.has(word))byName.set(word,style);
 function styleFor(c){const n=String(c?.baseName||c?.name||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\bshiny\b/g,'').replace(/[^a-z0-9]/g,'');if(byName.has(n))return byName.get(n);const t=c?.types||[];if(t.includes('lutador'))return 'punch';if(t.includes('fantasma'))return 'spectral';if(t.includes('normal'))return 'charge';if(t.includes('pedra')||t.includes('terra'))return 'heavy';if(t.includes('voador')&&!t.some(x=>['fogo','eletrico','gelo','agua','psiquico','dragao'].includes(x)))return 'dive';return 'ranged'}
 const settings={punch:['SOCO','#ffe4ab','✦','hit-punch'],kick:['CHUTE','#ffe4ab','✦','hit-kick'],claw:['CORTE','#e9f7ff','╱','hit-cut'],bite:['MORDIDA','#fbd6ad','⌁','hit-bite'],charge:['INVESTIDA','#ffc887','✦','hit-heavy'],heavy:['ESMAGAMENTO','#e6b875','◆','hit-heavy'],dive:['MERGULHO','#a7e5ff','✦','hit-kick'],spectral:['GOLPE ESPECTRAL','#ca91ff','✧','hit-ghost'],vine:['CHICOTE DE VINHAS','#a8ef77','⌁','hit-vine']};
 function make(parent,cls){const el=document.createElement('div');el.className=cls;el.setAttribute('aria-hidden','true');parent.append(el);return el}
 const rect=n=>n?.getBoundingClientRect?.();const center=r=>({x:r.left+r.width/2,y:r.top+r.height/2});const good=r=>r&&r.width>1&&r.height>1&&[r.left,r.top,r.width,r.height].every(Number.isFinite);
 function point(node,x,y){Object.assign(node.style,{left:x+'px',top:y+'px'})}
 function wait(ms){return new Promise(r=>setTimeout(r,ms))}
 async function run({source,target,style,label='',defend=false,guard=false,onHit=()=>{},active=()=>true}){
  if(!settings[style]||!source||!target||!source.animate||!active())return false;
  const a=rect(source),b=rect(target);if(!good(a)||!good(b))return false;
  const from=center(a),to=center(b),dx=to.x-from.x,dy=to.y-from.y,len=Math.hypot(dx,dy);if(len<3)return false;
  const [name,color,symbol,sound]=settings[style],ux=dx/len,uy=dy/len;
  // Stop just short of the target center, keeping the two silhouettes readable.
  const stop=Math.min(len*.24,Math.max(12,Math.min(b.width,b.height)*.25));const x=dx-ux*stop,y=dy-uy*stop;
  const layer=make(document.body,'ce-layer');layer.style.setProperty('--ce-color',color);let clone,prior,hitAnim,impactPlayed=false;
  try{
   if(style==='vine'){
    const vine=make(layer,'ce-vine');point(vine,from.x,from.y);vine.style.width=len+'px';vine.style.transform=`rotate(${Math.atan2(dy,dx)}rad)`;
    await Promise.race([vine.animate([{scale:'0 1',opacity:.3},{scale:'1 1',opacity:1}],{duration:180,easing:'ease-out',fill:'forwards'}).finished,wait(260)]);
   }else{
    clone=make(layer,'ce-mover');point(clone,a.left,a.top);Object.assign(clone.style,{width:a.width+'px',height:a.height+'px'});
    const image=source.tagName==='IMG'?source:source.querySelector('img:not([hidden])');
    if(image?.complete&&image.naturalWidth){const im=document.createElement('img');im.src=image.currentSrc||image.src;im.alt='';clone.append(im);}else{const face=make(clone,'ce-fallback');face.textContent='✦';}
    prior=source.style.visibility;source.style.visibility='hidden';
    const lift=style==='dive'?Math.min(65,len*.25):0;
    const frames=[{transform:'translate(0px,0px) scale(1)',opacity:1},{transform:`translate(${-ux*9}px,${-uy*9-lift}px) scale(.94)`,opacity:style==='spectral'?.25:1,offset:.19},{transform:`translate(${x}px,${y}px) scale(1.13)`,opacity:1,offset:1}];
    const motion=clone.animate(frames,{duration:style==='heavy'?260:200,easing:'ease-in',fill:'forwards'});await Promise.race([motion.finished,wait(350)]);
   }
   if(!active())return true;
   const hit=make(layer,'ce-impact '+(style==='claw'?'ce-slash':style==='bite'?'ce-bite':'')+(guard?' ce-guard':''));point(hit,to.x,to.y);hit.textContent=guard?'◇':symbol;
   const ring=make(hit,'ce-ring');if(defend)ring.classList.add('ce-shield');
   for(let k=0;k<6;k++){const p=make(hit,'ce-particle');p.style.setProperty('--px',Math.cos(k*Math.PI/3)*42+'px');p.style.setProperty('--py',Math.sin(k*Math.PI/3)*42+'px');}
   const caption=make(layer,'ce-hit-label');point(caption,to.x,to.y);caption.textContent=name+(guard?' · BLOQUEIO':'')+(label?' · '+label:'');
   hitAnim=target.animate([{translate:'0px 0px'},{translate:`${ux*7}px ${uy*7}px`},{translate:`${-ux*3}px ${-uy*3}px`},{translate:'0px 0px'}],{duration:220,easing:'ease-out'});
   impactPlayed=true;onHit(guard?'hit-block':sound);
   await wait(110);
   if(clone){const motion=clone.animate([{transform:`translate(${x}px,${y}px) scale(1.13)`,opacity:1},{transform:'translate(0px,0px) scale(1)',opacity:1}],{duration:190,easing:'ease-out',fill:'forwards'});await Promise.race([motion.finished,wait(280)]);}else await wait(170);
   return true;
  }catch(e){console.warn('Combat Evolution:',e);return impactPlayed;}finally{if(prior!==undefined)source.style.visibility=prior;hitAnim?.cancel();layer.remove();}
 }
 return {styleFor,run};
})();
