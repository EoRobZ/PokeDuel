/* Alpha 0.9 — Ecos do Poder Ancestral. Narrative only; no combat timers or network. */
window.Story=(()=>{
'use strict';
const intro=[
 ['PRÓLOGO','Uma nova era','Há muito tempo, humanos e Pokémon compartilham o mesmo mundo. Durante gerações, treinadores viajaram por diferentes regiões, buscando conhecimento, amizade e poder.','Narrador'],
 ['PRÓLOGO','A origem das cartas','Tudo mudou quando pesquisadores descobriram uma energia capaz de armazenar a essência dos Pokémon em cartas especiais. Nascia, assim, uma nova era: a era dos grandes duelistas.','Narrador'],
 ['PRÓLOGO','Um poder adormecido','Mas existem poderes que jamais deveriam ser despertados...','Narrador'],
 ['LABORATÓRIO','O chamado','Finalmente você chegou! Estava esperando por este momento. Meu nome é Carvalho. Dediquei minha vida ao estudo dos Pokémon e dos mistérios que envolvem suas cartas.','Professor Carvalho'],
 ['LABORATÓRIO','Uma energia misteriosa','Recentemente, descobrimos uma estranha energia em algumas delas. Ainda não sabemos sua verdadeira origem.','Professor Carvalho'],
 ['SUA MISSÃO','Os segredos de Kanto','Sua jornada começará em Kanto. Conquiste as oito insígnias e enfrente a Liga Índigo. Depois, as Ilhas Laranja serão sua próxima etapa, antes de Johto. Conheça outros duelistas e descubra o verdadeiro potencial das cartas: até o menor Pokémon pode superar um adversário poderoso.','Professor Carvalho'],
 ['SEU PRIMEIRO DECK','Prepare-se para duelar','Para começar, vou lhe oferecer um deck com 40 cartas: 34 Pokémon e 6 magias e armadilhas. Escolha entre Fogo, Água, Elétrico ou Planta. A cada vitória, você poderá conquistar novas cartas e aprimorar seu deck.','Professor Carvalho'],
 ['HORA DE ESCOLHER','Sua aventura começa aqui','Escolha cuidadosamente seu primeiro deck. Ele será seu companheiro no início desta aventura. Boa sorte, treinador!','Professor Carvalho']
];
// Um único plano visual para a primeira introdução e para o replay/diário.
const introBackdrops=Object.freeze([
 {src:'images/ui/intro/scene-01-world.webp',tag:'UMA NOVA ERA',alt:'Paisagem com cidade, rio e montanhas.'},
 {src:'images/ui/intro/scene-02-card-chamber.webp',tag:'A ORIGEM DAS CARTAS',alt:'Câmara de pesquisa com uma carta suspensa.'},
 {src:'images/ui/intro/scene-03-ancient-ruins.webp',tag:'UM PODER ADORMECIDO',alt:'Ruínas ancestrais e cristal misterioso.'},
 {src:'images/ui/intro/scene-04-professor-study.webp',tag:'LABORATÓRIO DO PROFESSOR',alt:'Estúdio de pesquisa com livros e instrumentos.'},
 {src:'images/ui/intro/scene-05-tech-lab.webp',tag:'UMA ENERGIA MISTERIOSA',alt:'Laboratório tecnológico com uma carta energizada.'},
 {src:'images/ui/world-map-01716.webp',tag:'A JORNADA MUNDIAL',alt:'Mapa ilustrado das doze etapas da Jornada Mundial.'},
 {src:'images/ui/intro/scene-06-starter-decks.webp',tag:'DECKS INICIAIS',alt:'Quatro caixas fechadas: Fogo, Água, Elétrico e Planta.'},
 {src:'images/ui/intro/scene-06-starter-decks.webp',tag:'ESCOLHA O SEU DECK',alt:'Os quatro decks elementais à disposição do jogador.'}
]);
function introBackdrop(i){return introBackdrops[i]||introBackdrops[0];}
const chapters=[
 ['brock','A força das pequenas coisas','Brock','Insígnia da Rocha',[
 'Um novo duelista? Muito bem! Muitos chegam aqui acreditando que apenas cartas poderosas são suficientes para vencer.','Quero descobrir se você consegue enxergar o potencial dos seus Pokémon.'
 ],['Impressionante! Você compreendeu algo que muitos treinadores levam anos para aprender. Aceite esta insígnia. Sua jornada está apenas começando!']],
 ['misty','As correntes do destino','Misty','Insígnia da Cascata',[
 'Então você conseguiu vencer Brock? Não pense que terá a mesma facilidade comigo!','Um verdadeiro duelista precisa saber se adaptar. Assim como a água, nunca permaneça preso a uma única estratégia.'
 ],['Você realmente tem talento! Ah, antes de partir... ouvi rumores sobre pessoas roubando cartas raras nas proximidades de Vermilion. Tome cuidado durante sua viagem.']],
 ['ltsurge','Sobrecarga','Lt. Surge','Insígnia do Trovão',[
 'Então você é o novato de quem estão falando? Vamos descobrir se consegue suportar uma verdadeira descarga de energia!'
 ],['Nada mal, jovem duelista! Ultimamente, equipamentos desconhecidos têm provocado interferências nas nossas arenas.','Não sei quem está por trás disso, mas meus contatos mencionaram uma organização chamada Equipe Rocket.']],
 ['erika','Uma ameaça silenciosa','Erika','Insígnia do Arco-Íris',[
 'Seja bem-vindo. A natureza nos ensina que toda forma de vida está conectada. As cartas Pokémon também possuem essa conexão.'
 ],['Há algo incomum na energia das suas cartas. Senti uma presença semelhante nas proximidades do cassino de Celadon.','Acredito que alguém esteja tentando manipular uma força que não compreende.']],
 ['koga','Entre as sombras','Koga','Insígnia da Alma',[
 'Nem todos os perigos podem ser vistos. Um duelista despreparado percebe uma armadilha somente quando já é tarde demais.'
 ],['Você demonstrou inteligência e paciência. Minhas investigações revelaram que a Equipe Rocket está reunindo cartas de Pokémon extremamente raros.','Aparentemente, procuram algo muito mais poderoso do que simples cartas de duelo.']],
 ['sabrina','Ecos do futuro','Sabrina','Insígnia do Pântano',[
 'Eu sabia que você viria. Vi sua chegada muito antes de você iniciar sua jornada.','Mas também vi uma sombra. Uma criatura criada pela ambição humana.'
 ],['Seu futuro ainda não está definido. Existe uma energia adormecida neste mundo... e alguém está tentando despertá-la.','Procure Blaine. Ele conhece segredos que poucos ousariam revelar.']],
 ['blaine','O experimento proibido','Blaine','Insígnia do Vulcão',[
 'Veio em busca de respostas? Primeiro, prove que possui força suficiente para enfrentar a verdade.'
 ],['Anos atrás, cientistas tentaram reproduzir o poder de um Pokémon ancestral chamado Mew.','O resultado foi uma criatura de poder inimaginável: Mewtwo.','Agora, Giovanni pretende utilizar a energia das cartas para recuperar esse poder. Você precisa impedi-lo!']],
 ['giovanni','O verdadeiro inimigo','Giovanni','Insígnia da Terra',[
 'Você percorreu toda Kanto para chegar até aqui. Admirável.','Entretanto, amizade, coragem e determinação são apenas palavras diante do verdadeiro poder.','Vou mostrar a você o que significa possuir as cartas mais poderosas deste mundo!'
 ],['Impossível... Como pude ser derrotado?','Aproveite sua vitória, jovem duelista. Você ainda não compreende a dimensão do poder que está prestes a ser despertado.', ['Narrador','Giovanni desaparece, deixando para trás documentos que mencionam pesquisas em outras regiões.']]]
];
const line=(speaker,text,portrait)=>({speaker,text,portrait});
const scenes={intro:{title:'Ecos do Poder Ancestral',tag:'Prólogo • O início de uma nova era',art:'world-map',lines:intro.map(a=>line(a[3],a[2],a[3]==='Narrador'?null:'professor-carvalho'))},kanto:{title:'Os segredos de Kanto',tag:'Temporada 01 • Prólogo regional',art:'kanto',lines:[line('Narrador','A missão parece simples: conquistar as oito insígnias de Kanto. Entretanto, acontecimentos estranhos começam a revelar uma ameaça escondida por trás da competição.'),line('Professor Carvalho','Comece pelo Ginásio de Pewter. Observe os Pokémon dos adversários e aprenda com cada duelo. Estarei acompanhando sua jornada.','professor-carvalho')]},epilogue:{title:'Uma jornada maior',tag:'Temporada 01 • Epílogo',art:'world-map-01716',lines:[line('Narrador','O Professor Carvalho entra em contato com o jogador.'),line('Professor Carvalho','Recebi os documentos que você encontrou. Nossas suspeitas estavam corretas, mas parece que Kanto é apenas o começo.','professor-carvalho'),line('Professor Carvalho','Existem registros de energias semelhantes em outras regiões. Antes de viajar às Ilhas Laranja, você deverá enfrentar o maior desafio de Kanto: a Liga Índigo.','professor-carvalho'),line('Professor Carvalho','Sua jornada está longe de terminar.','professor-carvalho'),line('Narrador','A Liga Índigo está disponível no mapa regional de Kanto. Sua jornada continua...')]}};
scenes['orange-arrival']={title:'Ecos das Ilhas Laranja',tag:'Temporada 02 • Chegada ao arquipélago',art:'world-map-01716',lines:[line('Professor Carvalho','Parabéns por vencer a Liga Índigo! Nas Ilhas Laranja, quatro líderes testam a capacidade de adaptação dos duelistas. Investigue os sinais de energia ancestral e enfrente Drake em Pummelo.','professor-carvalho')]};
scenes['orange-finale']={title:'O caminho para Johto',tag:'Temporada 02 • Epílogo',art:'world-map-01716',lines:[line('Narrador','A vitória sobre Drake encerra as provas das Ilhas Laranja. Os ecos da energia ancestral apontam para Johto.'),line('Professor Carvalho','O Professor Elm está investigando a Torre Queimada, em Ecruteak. Sua próxima missão é descobrir o que conecta esses sinais. Boa viagem!','professor-carvalho')]};
chapters.forEach(([id,title,name,badge,pre,post],i)=>{for(const [phase,lines] of [['pre',pre],['post',post]])scenes[id+'-'+phase]={title,tag:`Capítulo ${i+1} • ${phase==='pre'?'Primeiro encontro':'Após a vitória'} • ${badge}`,art:'kanto',arena:id,lines:lines.map(t=>Array.isArray(t)?line(t[0],t[1]):line(name,t,id))};});
const keys=Object.keys(scenes), posts=chapters.map(c=>c[0]+'-post').concat('epilogue');
function clean(raw){const seen={}, pending=[];for(const k of keys)if(raw?.seen?.[k]===true)seen[k]=true;for(const k of posts)if(Array.isArray(raw?.pending)&&raw.pending.includes(k)&&!seen[k])pending.push(k);return {seen,pending};}
function state(){return campaign.story=clean(campaign.story)}
function mark(key){const s=state();s.seen[key]=true;s.pending=s.pending.filter(k=>k!==key);saveCampaign();}
function pending(){return state().pending.filter(k=>k==='epilogue'?progressIndex('kanto')>=8:!!campaign.wins[k.slice(0,-5)]);}
function queueVictory(id){const s=state(), key=id+'-post';if(scenes[key]&&!s.seen[key]&&!s.pending.includes(key))s.pending.push(key);if(progressIndex('kanto')>=8&&!s.seen.epilogue&&!s.pending.includes('epilogue'))s.pending.push('epilogue');}
function unlocked(key){if(key==='intro'||key==='kanto')return !!playerProfile;if(key==='epilogue')return progressIndex('kanto')>=8;if(key==='orange-arrival')return WorldJourney.unlocked(campaign,'orange');if(key==='orange-finale')return WorldJourney.complete(campaign,'orange');const [id,phase]=key.split('-');return phase==='post'?!!campaign.wins[id]:!!(state().seen[key]||campaign.wins[id]||campaign.introductions?.[id]||duelRecords[id]?.wins||duelRecords[id]?.losses);}
let active=null;
function show(key,done=()=>{},mode='read'){
 if(!scenes[key]||active)return false;
 const dlg=$('storyDialog'), scene=scenes[key];let i=0;active=key;
 function paint(){const l=scene.lines[i];$('storyTitle').textContent=key==='intro'?intro[i][1]:scene.title;$('storyTag').textContent=key==='intro'?`Prólogo • ${intro[i][0]}`:scene.tag;$('storyCount').textContent=`${i+1} / ${scene.lines.length}`;$('storySpeaker').textContent=l.speaker;$('storyText').textContent=l.text;const art=$('storyArt'),backdrop=key==='intro'?introBackdrop(i):null;art.classList.toggle('prologue-art',!!backdrop);art.classList.toggle('prologue-decks',!!backdrop&&i>=6);art.classList.toggle('prologue-map',!!backdrop&&i===5);art.dataset.prologueFrame=backdrop?String(i+1):'';art.style.backgroundImage=backdrop?`linear-gradient(180deg,#0b182c08,#091b3040),url('${backdrop.src}')`:`linear-gradient(180deg,#0b182c15,#091b30c0),url('images/${scene.arena?'arenas/'+scene.arena+'.svg':'ui/'+scene.art+'.webp'}')`;if(backdrop)art.setAttribute('aria-label',backdrop.alt);else art.removeAttribute('aria-label');const portrait=$('storyPortrait');const id=l.portrait||(l.speaker==='Professor Carvalho'?'professor-oak':null);if(id)TrainerArt.set(portrait,id,l.speaker);else TrainerArt.clear(portrait);$('storyPrevious').disabled=i===0;$('storyNext').textContent=i===scene.lines.length-1?(mode==='duel'?'⚔ Aceitar desafio':'Concluir cena'):'Continuar ›';}
 function finish(){mark(key);active=null;dlg.close();TrainerArt.clear($('storyPortrait'));done();}
 function cancel(){active=null;dlg.close();TrainerArt.clear($('storyPortrait'));}
 $('storyPrevious').onclick=()=>{if(i>0){i--;paint()}};$('storyNext').onclick=()=>{if(i<scene.lines.length-1){i++;paint()}else finish()};$('storySkip').onclick=finish;$('storyClose').onclick=cancel;dlg.oncancel=e=>{e.preventDefault();cancel()};paint();dlg.showModal();return true;
}
function readPending(done){const key=pending()[0];if(key)return show(key,()=>readPending(done));done();return false;}
function visitRegion(){if(!playerProfile||state().seen.kanto||active)return;show('kanto');}
function beforeDuel(trainer,go){if(active)return;readPending(()=>{const pre=()=>{if(!state().seen[trainer.id+'-pre']&&!campaign.wins[trainer.id])show(trainer.id+'-pre',go,'duel');else go()};if(!state().seen.kanto)show('kanto',pre);else pre()});}
function afterResult(done){if(active)return;readPending(done);}
function showDiary(){if(!playerProfile||$('duelScreen').classList.contains('active'))return;openModal('Diário da jornada');const b=$('modalBody');b.append(el('p','story-diary-intro','Ecos do Poder Ancestral • Kanto e Ilhas Laranja'),el('p','','Releia os capítulos desbloqueados. As cenas futuras ficam ocultas até você avançar na campanha.'));const order=['intro','kanto',...chapters.flatMap(c=>[c[0]+'-pre',c[0]+'-post']),'epilogue','orange-arrival','orange-finale'];const list=el('div','story-diary-list');for(const key of order){const available=unlocked(key),sc=scenes[key],btn=el('button','story-diary-item');btn.type='button';btn.disabled=!available;btn.append(el('strong','',available?sc.title:'🔒 Capítulo bloqueado'),el('small','',available?sc.tag:'Avance na jornada para desbloquear.'));if(available){btn.append(el('span','story-read',state().seen[key]?'Reler ›':'Ler ›'));btn.onclick=()=>show(key,showDiary);}list.append(btn);}b.append(list);}
return {intro,introBackdrop,clean,state,mark,pending,queueVictory,visitRegion,beforeDuel,afterResult,showDiary,show,unlocked};
})();
