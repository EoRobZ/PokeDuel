/* Alpha 0.8.2: local achievements, acquisition chronology, bounded card lists. */
'use strict';
const Journey=(()=>{
 const KEY='pokemon-duel-journey-082', counters=['duels','fusions','spells','traps','attacks','direct','advantage','destroyed','streak','bestStreak','fastest','perfect','close','maxAtk','deckoutWins','triple','winsFromLow','winsWithFusion','winsWithSpell','winsWithTrap'];
 const count=v=>Number.isSafeInteger(v)&&v>=0?v:0;
 function clean(raw){const stats=Object.fromEntries(counters.map(k=>[k,count(raw?.stats?.[k])]));const recent=Array.isArray(raw?.recent)?[...new Set(raw.recent.filter(id=>cardById.has(id)))].slice(0,catalog.length):[];const unlocked=Array.isArray(raw?.unlocked)?[...new Set(raw.unlocked.filter(x=>typeof x==='string'&&defs.some(d=>d[0]===x)))]:[];return {stats,recent,unlocked};}
 const defs=[];
 const add=(id,group,rank,name,desc,goal,read)=>defs.push([id,group,rank,name,desc,goal,read]);
 const milestones=(prefix,group,names,goals,desc,read)=>goals.forEach((goal,i)=>add(prefix+goal,group,['bronze','prata','ouro','ouro'][i],names[i],desc(goal),goal,read));
 milestones('win','Duelo',['O início de uma jornada','Veterano','Mestre dos duelos','Lenda da arena'],[1,10,50,200],n=>`Vença ${n} duelo(s) oficial(is).`,x=>x.wins);
 milestones('streak','Duelo',['Embalado','Imparável'],[3,10],n=>`Vença ${n} duelos oficiais consecutivos.`,x=>x.s.bestStreak);
 add('flash','Duelo','prata','The Flash','Vença em até 3 rodadas.',1,x=>x.s.fastest>0&&x.s.fastest<=3?1:0);
 add('perfect','Duelo','ouro','Intocável','Vença sem perder LP durante o duelo.',1,x=>x.s.perfect);
 add('close','Duelo','ouro','Por um fio','Vença com 100 LP ou menos.',1,x=>x.s.close);
 add('comeback','Duelo','prata','A virada','Vença após ficar com 1.000 LP ou menos.',1,x=>x.s.winsFromLow);
 add('deckout','Duelo','prata','Até a última carta','Vença por esgotamento do deck inimigo.',1,x=>x.s.deckoutWins);
 milestones('fusion','Estratégia',['Darwin','Evolução constante','Mestre da evolução'],[1,25,100],n=>`Realize ${n} fusão(ões) em duelos oficiais concluídos.`,x=>x.s.fusions);
 add('triple','Estratégia','prata','Evolução máxima','Realize uma fusão com três cartas.',1,x=>x.s.triple);
 milestones('spell','Estratégia',['Aprendiz de magia','Feiticeiro'],[1,100],n=>`Ative ${n} magia(s).`,x=>x.s.spells);
 milestones('trap','Estratégia',['Era uma armadilha!','Mestre das armadilhas'],[1,50],n=>`Ative ${n} armadilha(s).`,x=>x.s.traps);
 add('power','Estratégia','ouro','Poder absoluto','Alcance 3.000 ATK em um ataque.',3000,x=>x.s.maxAtk);
 add('adv','Estratégia','prata','Especialista elemental','Realize 50 ataques com vantagem.',50,x=>x.s.advantage);
 add('direct','Estratégia','prata','Sem obstáculos','Realize 50 ataques diretos.',50,x=>x.s.direct);
 add('destroy','Estratégia','prata','Campo limpo','Destrua 100 Pokémon adversários.',100,x=>x.s.destroyed);
 add('attack','Estratégia','bronze','Ao ataque!','Realize 100 ataques.',100,x=>x.s.attacks);
 milestones('species','Coleção',['Colecionador','Professor Pokémon','Pesquisador de Kanto'],[25,75,151],n=>`Tenha ${n} espécies distintas de Kanto (normal ou Shiny).`,x=>x.kanto);
 milestones('shiny','Coleção',['Brilho raro','Caçador de estrelas','Constelação'],[1,10,50],n=>`Tenha ${n} espécie(s) Shiny.`,x=>x.shiny);
 add('rare','Coleção','prata','Tesouro raro','Tenha uma carta Pokémon N3 ou superior.',1,x=>x.rare);
 add('legend','Coleção','ouro','Lendário','Tenha uma carta Pokémon N4.',1,x=>x.legend);
 add('supports','Coleção','prata','Caixa de ferramentas','Tenha as 9 cartas de suporte diferentes.',9,x=>x.supports);
 milestones('pack','Coleção',['Primeiro pacote','Hora de abrir','Colecionador de boosters'],[1,10,50],n=>`Abra ${n} booster(s).`,x=>x.packs);
 add('god','Coleção','ouro','Dia de sorte','Encontre um God Pack.',1,x=>x.god);
 add('points','Coleção','prata','Poupança Pokémon','Acumule 100 PokéPoints ao mesmo tempo.',100,x=>x.points);
 milestones('badge','Campanha',['Primeira insígnia','Metade do caminho','Líder dos líderes'],[1,4,8],n=>`Conquiste ${n} insígnia(s) de Kanto.`,x=>x.badges);
 // Platinum only depends on the published set; future expansions won't revoke it.
 add('platinum','Campanha','platina','Mestre Pokémon',`Desbloqueie as ${defs.length} conquistas desta edição.`,defs.length,x=>x.unlocked.filter(id=>id!=='platinum').length);
 let state;try{state=clean(JSON.parse(duelStorage.getItem(KEY)||'null'))}catch{state=clean(null)}
 function save(){try{duelStorage.setItem(KEY,JSON.stringify(state))}catch{}}
 function context(){const owned=[...inventory().keys()].map(resolveCard).filter(Boolean),m=owned.filter(c=>c.kind==='mon');return {wins:Object.values(duelRecords).reduce((n,r)=>n+(r.wins||0),0),s:state.stats,kanto:new Set(m.filter(c=>(c.baseId||c.id)<=151).map(c=>c.baseId||c.id)).size,shiny:m.filter(c=>c.shiny).length,rare:Number(m.some(c=>c.tier>=3)),legend:Number(m.some(c=>c.tier>=4)),supports:owned.filter(c=>c.kind!=='mon').length,packs:shopState.boosters?.opened||0,god:shopState.boosters?.god||0,points:shopState.points,badges:progressIndex('kanto'),unlocked:state.unlocked};}
 function evaluate(notify=false){if(!playerProfile)return [];const ctx=context(),fresh=[];for(const d of defs){if(!state.unlocked.includes(d[0])&&d[6](ctx)>=d[5]){state.unlocked.push(d[0]);fresh.push(d)}}if(fresh.length){save();if(notify){const toast=el('div','journey-toast');toast.setAttribute('role','status');toast.textContent='🏆 '+(fresh.length===1?fresh[0][3]:`${fresh.length} novas conquistas!`);const modal=$('modal');(modal.open?modal:document.body).append(toast);setTimeout(()=>toast.remove(),2600);}}return fresh;}
 function acquired(ids,notify=true,defer=false){for(const id of ids){if(!cardById.has(id))continue;state.recent=state.recent.filter(x=>x!==id);state.recent.unshift(id)}save();return defer?[]:evaluate(notify);}
 function stat(k,n=1){if(!game||game.practice||game.over)return;game.journeyStats??={};game.journeyStats[k]=(game.journeyStats[k]||0)+n;}
 function finish(win){if(game.practice||game._journeyDone)return [];game._journeyDone=true;const a=state.stats,g=game.journeyStats||{};a.duels++;for(const k of ['fusions','spells','traps','attacks','direct','advantage','destroyed','triple'])a[k]+=g[k]||0;a.maxAtk=Math.max(a.maxAtk,g.maxAtk||0);a.streak=win?a.streak+1:0;a.bestStreak=Math.max(a.bestStreak,a.streak);if(win){a.fastest=a.fastest?Math.min(a.fastest,game.turn):game.turn;if((g.minLP??8000)===8000)a.perfect++;if(game.p.lp<=100)a.close++;if((g.minLP??8000)<=1000)a.winsFromLow++;if(game.deckout==='enemy')a.deckoutWins++;}save();return evaluate(true);}
 function show(){evaluate(false);openModal('Conquistas do treinador');const b=$('modalBody'),ctx=context(),header=el('div','journey-summary'),bar=el('progress');bar.max=defs.length;bar.value=state.unlocked.length;header.append(el('strong','',`🏆 ${state.unlocked.length}/${defs.length} conquistas`),bar,el('small','',`${Math.round(100*state.unlocked.length/defs.length)}% concluído · Histórico disponível e novos duelos oficiais.`));b.append(header);const select=el('select');for(const t of ['Todas','Duelo','Estratégia','Coleção','Campanha']){const o=el('option','',t);o.value=t;select.append(o)}const status=el('select');for(const t of ['Todas','Desbloqueadas','Pendentes']){const o=el('option','',t);o.value=t;status.append(o)}const controls=el('div','journey-filters');controls.append(select,status);const list=el('div','journey-list');b.append(controls,list);function paint(){list.replaceChildren();for(const d of defs){const [id,group,rank,name,desc,goal,read]=d,done=state.unlocked.includes(id);if(select.value!=='Todas'&&select.value!==group||status.value==='Desbloqueadas'&&!done||status.value==='Pendentes'&&done)continue;const item=el('article','journey-trophy '+rank+(done?' unlocked':'')),body=el('div'),n=done?goal:Math.min(goal,read(ctx));body.append(el('strong','',name),el('small','',desc),el('small','',`${rank.toUpperCase()} · ${n}/${goal}`));const p=el('progress');p.max=goal;p.value=n;body.append(p);item.append(el('span','trophy-icon',done?'🏆':'◇'),body);list.append(item)}if(!list.children.length)list.append(el('p','','Nenhuma conquista nesta categoria.'));}select.onchange=status.onchange=paint;paint();}
 return {clean,exportState:()=>JSON.parse(JSON.stringify(state)),acquired,stat,finish,evaluate,show,defs,recent:()=>state.recent.slice()};
})();
window.Journey=Journey;
$('achievementsBtn').onclick=()=>Journey.show();
Journey.evaluate(false);

// Shared filters; page changes never increase the number of card DOM nodes.
function cardListFilters(container,state,onChange,{reserve=false}={}){
 const controls=el('div','journey-filters'),input=el('input');input.type='search';input.placeholder='Nome ou número';input.value=state.q||'';input.setAttribute('aria-label','Buscar carta');controls.append(input);
 const select=(key,label,opts)=>{const s=el('select');s.setAttribute('aria-label',label);for(const [v,l] of opts){const o=el('option','',l);o.value=v;s.append(o)}s.value=state[key]||opts[0][0];s.onchange=()=>{state[key]=s.value;onChange()};controls.append(s);return s;};
 select('type','Elemento',[['all','Todos os elementos'],...Object.entries(typeNames)]);
 select('variant','Variante',[['all','Todas as cartas'],['normal','Pokémon normais'],['shiny','Shiny'],['spell','Magias'],['trap','Armadilhas']]);
 select('tier','Raridade',[['all','Todas as raridades'],...[1,2,3,4].map(x=>[String(x),'N'+x])]);
 if(!reserve)select('owned','Coleção',[['all','Todas as cartas'],['owned','Conquistadas'],['missing','Não conquistadas']]);
 select('order','Ordenar por',[['id','Número / catálogo'],['recent','Mais recentes'],['atk','Maior ATK'],['def','Maior DEF'],['atkLow','Menor ATK'],['defLow','Menor DEF'],['tier','Maior raridade'],['name','Nome A–Z'],['copies','Mais cópias']]);
 let timer;input.oninput=()=>{state.q=input.value;clearTimeout(timer);timer=setTimeout(()=>{if(container.isConnected)onChange()},110)};const reset=el('button','','Limpar filtros');reset.type='button';reset.onclick=()=>{Object.assign(state,{q:'',type:'all',variant:'all',tier:'all',owned:'all',order:'id'});input.value='';for(const s of controls.querySelectorAll('select'))s.selectedIndex=0;onChange()};controls.append(reset);container.append(controls);
}
function filterCardEntries(entries,state,owned){const q=norm(state.q||''),rec=new Map((window.Journey?.recent()||[]).map((id,i)=>[id,i]));const list=entries.filter(([c,n])=>{const v=state.variant||'all',o=state.owned||'all',t=state.type||'all',r=state.tier||'all';return (v==='all'||v==='normal'&&c.kind==='mon'&&!c.shiny||v==='shiny'&&c.shiny||v===c.kind)&&(o==='all'||(o==='owned'?n>0:n===0))&&(t==='all'||c.types?.includes(t))&&(r==='all'||c.tier===Number(r))&&(!q||norm(`${c.name} ${c.baseId||c.id} ${String(c.baseId||c.id).padStart(3,'0')} ${(c.types||[]).map(t=>typeNames[t]).join(' ')}`).includes(q));});const score=(a,b,k,reverse=false)=>{const x=a[0][k],y=b[0][k];if(x==null||y==null)return x==null?(y==null?0:1):-1;return reverse?x-y:y-x};const byNumber=(a,b)=>(Number(a[0].baseId||a[0].id)||99999)-(Number(b[0].baseId||b[0].id)||99999)||Number(!!a[0].shiny)-Number(!!b[0].shiny)||a[0].name.localeCompare(b[0].name,'pt-BR');return list.sort((a,b)=>{let d=0;switch(state.order){case'recent':d=(rec.get(a[0].id)??1e9)-(rec.get(b[0].id)??1e9)||Number(b[1]>0)-Number(a[1]>0);break;case'atk':case'def':case'tier':d=score(a,b,state.order);break;case'atkLow':case'defLow':d=score(a,b,state.order.slice(0,3),true);break;case'name':d=a[0].name.localeCompare(b[0].name,'pt-BR');break;case'copies':d=b[1]-a[1];break;}return d||byNumber(a,b)});}
function cardPager(container,grid,entries,paintCard,{size=30}={}){let page=0,list=[];const controls=el('div','journey-pages'),prev=el('button','','‹ Anterior'),next=el('button','','Próxima ›'),label=el('span');prev.type=next.type='button';controls.append(prev,label,next);container.append(controls);function paint(){grid.replaceChildren();const max=Math.max(1,Math.ceil(list.length/size));page=Math.min(page,max-1);for(const entry of list.slice(page*size,(page+1)*size))grid.append(paintCard(entry));if(!list.length)grid.append(el('p','empty-reserve','Nenhuma carta encontrada.'));label.textContent=`${page+1}/${max} · ${list.length} cartas diferentes`;prev.disabled=page===0;next.disabled=page>=max-1;}prev.onclick=()=>{page--;paint()};next.onclick=()=>{page++;paint()};return {update(newList){list=newList;page=0;paint()}};}
