(function(root){'use strict';
const doc=()=>document, make=(tag,cls,text)=>{const n=doc().createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n};
function badge(node,skill,open){if(!node||node.querySelector(':scope > .cc202-info'))return;const n=make('span','cc202-info'+(skill?' cc202-has-effect':''),skill?'✦ E · ⓘ':'ⓘ');n.title=skill?'Consultar efeito: '+skill[0]:'Consultar detalhes da carta';n.setAttribute('aria-hidden','true');n.addEventListener('pointerdown',e=>e.stopPropagation());n.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();open()});node.append(n);}
function panel(body,skill){const n=make('section','cc202-panel'+(skill?' cc202-has-effect':''));n.append(make('small','cc202-eyebrow',skill?'EFEITO DA CARTA':'HABILIDADE ESPECIAL'),make('h3','',skill?skill[0]:'Sem habilidade especial'),make('p','',skill?skill[1]:'Este Pokémon utiliza seus atributos e as regras normais do combate.'));body.prepend(n);return n;}
function action(body,label,fn,enabled=true){const b=make('button','cc202-play',label);b.type='button';b.disabled=!enabled;b.onclick=fn;body.prepend(b);return b;}
// 0.20.4: semantic tokens, with names retained for accessibility.
const TYPE_TONES={"planta": ["Planta", "🌿", "#203b2c", "#d2f2d4", "#527d5b"], "veneno": ["Venenoso", "☠", "#3b294e", "#eed8ff", "#8965a7"], "fogo": ["Fogo", "🔥", "#482d2b", "#ffd8c7", "#a76551"], "agua": ["Água", "💧", "#20384e", "#d3eaff", "#597eab"], "eletrico": ["Elétrico", "⚡", "#41391e", "#ffebac", "#9d8643"], "gelo": ["Gelo", "❄", "#25404a", "#d9f8ff", "#5c929f"], "voador": ["Voador", "🪽", "#313b55", "#e1e7ff", "#7788b2"], "psiquico": ["Psíquico", "🔮", "#462d45", "#ffdcf0", "#a96d95"], "inseto": ["Inseto", "🐞", "#344122", "#e7f3bb", "#748744"], "pedra": ["Pedra", "🪨", "#40392d", "#f4e6cf", "#907f5d"], "terra": ["Terrestre", "⛰", "#49372b", "#fbe2c5", "#a17b55"], "lutador": ["Lutador", "✊", "#482e35", "#ffd8da", "#a96870"], "aco": ["Aço", "⚙", "#303e48", "#e4eff7", "#778c9b"], "fantasma": ["Fantasma", "👻", "#332d4b", "#e9dfff", "#8274ad"], "dragao": ["Dragão", "🐉", "#2c3155", "#e1dfff", "#777cc1"], "sombrio": ["Sombrio", "🌙", "#30323b", "#e5e5ed", "#777b89"], "fada": ["Fada", "✦", "#48364b", "#ffe1f6", "#a77b9e"], "normal": ["Normal", "●", "#373e46", "#e4ebf0", "#78838e"]};
const RARITY_TONES={"1": ["●", "#343e48", "#e1e7ee", "#788491"], "2": ["◆", "#233b30", "#d5efdc", "#638a6a"], "3": ["▲", "#223b55", "#d6eaff", "#6188b5"], "4": ["■", "#3b2d54", "#edddff", "#9271bd"], "5": ["⬟", "#45391e", "#ffe8ae", "#b59650"], "6": ["✶", "#4a3426", "#ffe2bc", "#b48350"], "7": ["♥", "#49344a", "#ffe2f4", "#b581a7"]};
const STAGE_TONES={"E1": ["#243b31", "#d4eadc", "#6a8975"], "E2": ["#25374b", "#dceaff", "#6b8cb3"], "E3": ["#342e49", "#e9e1ff", "#8a77b1"], "EM": ["#44391f", "#ffe8b2", "#b19a60"]};
const fold=v=>String(v).normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase();
const typeKey=v=>{const k=fold(v);return Object.keys(TYPE_TONES).find(t=>t===k||fold(TYPE_TONES[t][0])===k)||({veneno:'veneno',metal:'aco',terra:'terra'}[k]);};
function chip(label,kind,tone,icon=''){
 const n=make('span','cc204-chip cc204-'+kind);n.dataset.kind=kind;
 if(tone){const [bg,fg,border]=tone;n.style.setProperty('--cc204-bg',bg);n.style.setProperty('--cc204-fg',fg);n.style.setProperty('--cc204-border',border);}
 if(icon){const i=make('i','cc204-icon',icon);i.setAttribute('aria-hidden','true');n.append(i)}
 n.append(doc().createTextNode(label));return n;
}
function typeChip(label){const k=typeKey(label),t=TYPE_TONES[k];const n=t?chip(label,'type',t.slice(2),t[1]):chip(label,'neutral');if(t)n.dataset.element=k;return n;}
function metaChips(value){const t=String(value),parts=t.split(/\s*\/\s*/);if(parts.every(x=>typeKey(x)))return parts.map(typeChip);
 const r=t.match(/^R([1-7])(?:\s|$)/);if(r){const q=RARITY_TONES[r[1]];return [chip(t,'rarity',q.slice(1),q[0])]}
 if(STAGE_TONES[t])return [chip(t,'stage',STAGE_TONES[t])];return [chip(t,'neutral')];}
function fusionHint(parent,description){const line=make('div','cc204-cost-label'),hint=make('button','cc204-fusion-help','ⓘ'),label=parent.querySelector('small'),message=make('p','cc204-fusion-note',description);
 hint.type='button';hint.title=description;hint.setAttribute('aria-label','Entenda o custo da fusão');hint.setAttribute('aria-expanded','false');message.hidden=true;
 hint.onclick=()=>{message.hidden=!message.hidden;hint.setAttribute('aria-expanded',String(!message.hidden));};label.replaceWith(line);line.append(label,hint);parent.append(message);
}

// Compact card detail, shared by campaign and PvP. DOM text only; no battle actions here.
function details(body,o){
 body.classList.add('cc203-details');body.replaceChildren(o.visual);o.visual.classList.add('cc203-preview');
 const main=make('div','cc203-main');body.append(main);
 const meta=make('div','cc203-meta');for(const t of o.meta||[])if(t)meta.append(...metaChips(t));if(meta.childNodes.length)main.append(meta);
 const effect=panel(main,o.skill);main.append(effect);if(o.support)effect.querySelector('small').textContent='EFEITO DA CARTA';
 if(o.costs?.length){const costs=make('div','cc203-costs');for(const [k,v] of o.costs){const n=make('div','');n.append(make('small','',k),make('strong','',v));if(o.fusionHint&&k==='Fusão válida')fusionHint(n,o.fusionHint);costs.append(n)}main.append(costs)}
 if(o.state){const n=make('section','cc203-state');n.append(make('strong','','Estado no campo'),make('p','',o.state));main.append(n)}
 if(o.matchups||o.extra?.length){const more=make('details','cc203-more');more.append(make('summary','','Mais informações'));if(o.matchups){const m=make('div','cc203-matchups');for(const [label,values,cls] of o.matchups){const row=make('div','cc203-matchup '+cls);row.append(make('strong','',label));const tags=make('div','cc203-tags');for(const name of values.length?values:['Nenhuma'])tags.append(typeChip(name));row.append(tags);m.append(row)}more.append(m);if(o.rule)more.append(make('p','cc203-note',o.rule))}for(const item of o.extra||[])if(item)more.append(make('p','cc203-note',item));main.append(more)}
 if(o.onPlay){const footer=make('div','cc203-footer');body.append(footer);action(footer,o.canPlay?'Jogar carta':'Aguarde seu turno',o.onPlay,o.canPlay)}
 body.scrollTop=0;const dialog=body.closest('dialog');if(dialog)dialog.scrollTop=0;
}
let queue=[],timer=null,latest=null,scope=null,seen=new Map(),history=[];
function reset(key){clearTimeout(timer);timer=null;queue=[];latest=null;history=[];scope=key;seen=new Map();const box=doc().getElementById('cc202-toast');if(box)box.hidden=true;const last=doc().getElementById('cc202-last');if(last)last.hidden=true;}
function display(){if(timer||!queue.length)return;const e=queue.shift(),host=doc().getElementById('duelScreen');if(!host)return;let box=doc().getElementById('cc202-toast');if(!box){box=make('aside','cc202-toast');box.id='cc202-toast';box.setAttribute('role','status');box.setAttribute('aria-live','polite');host.append(box)}box.dataset.kind=e.kind;box.replaceChildren(make('small','cc202-eyebrow',e.kind==='skill'?'HABILIDADE ATIVADA':'CARTA REVELADA · POSSUI EFEITO'),make('strong','',e.actor+' · '+e.name),make('b','',e.title),make('p','',e.description));box.hidden=false;latest=e;let last=doc().getElementById('cc202-last');const toolbar=host.querySelector('.fusion-toolbar');if(toolbar&&!last){last=make('button','cc202-last','✦ Último efeito');last.id='cc202-last';last.type='button';toolbar.append(last)}if(last){last.hidden=false;last.title=e.name+' · '+e.title;last.onclick=()=>{if(!latest)return;const d=doc().getElementById('cardZoomDialog'),b=doc().getElementById('cardZoomBody');if(!d||!b)return;doc().getElementById('cardZoomTitle').textContent='Histórico de efeitos';b.classList.remove('cc203-details');b.replaceChildren();for(const item of history.slice().reverse()){const n=panel(b,[item.name+' · '+item.title,item.description]);n.querySelector('small').textContent=(item.kind==='skill'?'ATIVADA':'CARTA REVELADA')+' · '+item.actor;b.append(n)}if(!d.open)d.showModal()};}timer=setTimeout(()=>{box.hidden=true;timer=null;display()},Math.min(5200,Math.max(2900,1700+e.description.length*22)));}
function announce(e){if(!e?.name||!e.title||!e.description)return;history.push(e);if(history.length>30)history.shift();queue.push(e);if(queue.length>10)queue.splice(0,queue.length-10);display();}
function scan(key,entries){if(scope!==key)reset(key);const next=new Map();for(const e of entries){if(!e||!e.visible)continue;next.set(e.slot,e.signature);if(e.skill&&seen.get(e.slot)!==e.signature)announce({kind:'reveal',actor:e.actor,name:e.name,title:e.skill[0],description:e.skill[1]});}seen=next;}
root.CardClarity={badge,panel,action,details,announce,scan,reset};
})(globalThis);
