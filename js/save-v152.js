/* V15.2 — Portable, versioned local save. No server or network required. */
(() => {
  'use strict';
  const FORMAT = 'pokemon-duel-save', SCHEMA = 1, MAX = 8 * 1024 * 1024;
  const keys = {
    profile:'pokemon-duel-player-v5', campaign:'pokemon-duel-campaign', rewards:'pokemon-duel-rewards',
    shop:'pokemon-duel-shop-v14', records:'pokemon-duel-records-v7',
    sound:'pokemon-duel-sound', animations:'pokemon-duel-animations', assist:'pokemon-duel-assist',music:'pokemon-duel-music',fieldAnimations:'pokemon-duel-field-animations',elementalEffects:'pokemon-duel-elemental-effects',journey:'pokemon-duel-journey-082'
  };
  const obj = v => v !== null && typeof v === 'object' && !Array.isArray(v);
  const integer = v => Number.isSafeInteger(v) && v >= 0;
  const assert = (ok,msg) => { if(!ok) throw new Error(msg); };
  const clone = v => JSON.parse(JSON.stringify(v));
  const trainers = [...trainerList('kanto'),...trainerList('johto'),...WorldJourney.all].map(t=>t.id);
  const cardIds = (a, monOnly=false) => Array.isArray(a) && a.every(id=>{const c=cardById.get(id);return c && (!monOnly||c.kind==='mon');});
  function snapshot() {
    return {format:FORMAT,schemaVersion:SCHEMA,gameVersion:'0.18.10',exportedAt:new Date().toISOString(),data:clone({
      profile:playerProfile, campaign, rewards:earnedCards, shop:shopState, records:duelRecords,journey:Journey.exportState(),
      sound:soundEnabled?'on':'off',animations:animationsEnabled?'on':'off',assist:assistMode,music:musicEnabled?'on':'off',fieldAnimations:fieldAnimationsEnabled?'on':'off',elementalEffects:elementalEffectsEnabled?'on':'off'
    })};
  }
  function validate(raw) {
    assert(obj(raw)&&raw.format===FORMAT&&raw.schemaVersion===SCHEMA,'Arquivo incompatível: selecione um backup do Pokémon Duel (formato 1).');
    assert(typeof raw.exportedAt==='string'&&Number.isFinite(Date.parse(raw.exportedAt)),'Data do backup inválida.');
    const d=obj(raw.data)?{music:'off',fieldAnimations:'on',elementalEffects:'on',journey:Journey.clean(null),...raw.data}:raw.data;
    assert(obj(d)&&Object.keys(keys).every(k=>Object.hasOwn(d,k)),'Backup incompleto.');
    const p=d.profile, c=d.campaign, s=d.shop;
    assert(obj(p)&&Object.hasOwn(starterThemes,p.theme)&&cardIds(p.deck)&&p.deck.length===40,'Deck inicial ou deck ativo inválido.');
    assert(cardIds(d.rewards,true),'Coleção de recompensas inválida.');
    assert(obj(s)&&integer(s.points)&&cardIds(s.purchased),'Saldo ou compras da loja inválidos.');
    const owned=countCards([...starterDeck(p.theme),...d.rewards,...s.purchased]);
    for(const [id,n] of countCards(p.deck)) assert(n<=3&&n<=(owned.get(id)||0),'O deck contém cartas que não estão na coleção ou ultrapassa 3 cópias.');
    assert(obj(c)&&Object.hasOwn(campaignData.regions,c.currentRegion)&&trainers.includes(c.selectedTrainer)&&obj(c.progress)&&obj(c.wins),'Campanha inválida.');
    assert(Object.entries(c.progress).every(([k,v])=>Object.hasOwn(campaignData.regions,k)&&integer(v)&&v<=campaignData.regions[k].badges.length),'Progresso regional inválido.');
    const flags = v => obj(v)&&Object.entries(v).every(([k,b])=>trainers.includes(k)&&typeof b==='boolean');
    assert(flags(c.wins)&&(!Object.hasOwn(c,'introductions')||flags(c.introductions)),'Registro de ginásios inválido.');
    assert(obj(d.records)&&Object.entries(d.records).every(([k,v])=>trainers.includes(k)&&obj(v)&&integer(v.wins)&&integer(v.losses)),'Histórico de duelos inválido.');
    assert(['on','off'].includes(d.sound)&&['on','off'].includes(d.animations)&&['full','basic','off'].includes(d.assist)&&['on','off'].includes(d.music)&&['on','off'].includes(d.fieldAnimations)&&['on','off'].includes(d.elementalEffects),'Preferências inválidas.');
    // Rebuild allowed fields only; unknown input never becomes storage keys or executable HTML.
    return {format:FORMAT,schemaVersion:SCHEMA,gameVersion:'0.18.10',exportedAt:raw.exportedAt,data:{
      profile:{theme:p.theme,deck:[...p.deck],balanceVersion:7,...(TrainerIdentity.clean(p.identity)?{identity:TrainerIdentity.clean(p.identity),name:TrainerIdentity.clean(p.identity).name}:{})},
      campaign:{currentRegion:c.currentRegion,selectedTrainer:c.selectedTrainer,progress:{...c.progress},wins:{...c.wins},...(c.introductions?{introductions:{...c.introductions}}:{}),story:Story.clean(c.story),expansion:Expansion.clean(c.expansion)},
      rewards:[...d.rewards],shop:{points:s.points,purchased:[...s.purchased],...cleanBoosterExtras(s)},
      records:Object.fromEntries(Object.entries(d.records).map(([k,v])=>[k,{wins:v.wins,losses:v.losses,...(integer(v.samples)&&integer(v.turns)&&integer(v.deckouts)&&v.samples<=v.wins+v.losses&&v.deckouts<=v.samples?{samples:v.samples,turns:v.turns,deckouts:v.deckouts}:{})}])),sound:d.sound,animations:d.animations,assist:d.assist,music:d.music,fieldAnimations:d.fieldAnimations,elementalEffects:d.elementalEffects,journey:Journey.clean(d.journey)
    }};
  }
  function inDuel(){return $('duelScreen').classList.contains('active')&&!game?.over;}
  function download() {
    const data=validate(snapshot());
    const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});
    const url=URL.createObjectURL(blob), a=document.createElement('a');
    a.href=url;a.download='pokemon-duel-save-'+new Date().toISOString().replace(/[:.]/g,'-')+'.json';
    document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  function restore(save) {
    if(window.duelSync?.online)throw Error('Restaure o JSON pela central do servidor (/painel), com o jogo fechado.');
    const d=validate(save).data, old=new Map();
    // Read every previous value before writing. On any failure restore the previous keys.
    for(const k of Object.values(keys)) old.set(k,duelStorage.getItem(k));
    try {
      for(const [field,k] of Object.entries(keys)) duelStorage.setItem(k,['sound','animations','assist','music','fieldAnimations','elementalEffects'].includes(field)?d[field]:JSON.stringify(d[field]));
    } catch(err) {
      let rollback=true;
      for(const [k,v] of old) {try{if(v===null)duelStorage.removeItem(k);else duelStorage.setItem(k,v);}catch{rollback=false;}}
      throw new Error(rollback?'Não foi possível gravar o backup. Os dados anteriores foram restaurados.':'Falha ao gravar e restaurar o armazenamento. Preserve seu arquivo JSON e tente novamente com o armazenamento liberado.');
    }
  }
  const dialog=document.createElement('dialog');dialog.id='saveBackupDialog';dialog.setAttribute('aria-labelledby','saveBackupTitle');
  const heading=el('div','modal-head'), title=el('h2','','Backup da jornada'),close=el('button','','Fechar');title.id='saveBackupTitle';close.type='button';close.onclick=()=>dialog.close();heading.append(title,close);dialog.append(heading);document.body.append(dialog);
  const body=el('div','save-panel');dialog.append(body);
  function summary(save) {
    const d=save.data, totals=Object.values(d.records).reduce((a,r)=>[a[0]+r.wins,a[1]+r.losses],[0,0]);
    return [['Deck inicial',starterThemes[d.profile.theme].name],['Insígnias de Kanto',`${d.campaign.progress.kanto||0}/8`],['Insígnias de Johto',`${d.campaign.progress.johto||0}/8`],['Elite de Johto',`${Johto.leagueProgress(d.campaign)}/5`],['Regiões concluídas',`${WorldJourney.order.filter(k=>WorldJourney.complete(d.campaign,k)).length}/${WorldJourney.order.length}`],['Cartas conquistadas / compradas',`${d.rewards.length} / ${d.shop.purchased.length}`],['PokéPoints',String(d.shop.points)],['Vitórias / derrotas',totals.join(' / ')]];
  }
  function stats(save) {const wrap=el('dl','save-stats');for(const [k,v] of summary(save)){wrap.append(el('dt','',k),el('dd','',v));}return wrap;}
  function show(){
    body.replaceChildren();
    const intro=el('div','pd-system-intro');intro.append(el('small','','SEGURANÇA DA JORNADA'),el('p','','Proteja sua coleção e seu progresso com um arquivo JSON. Guarde uma cópia fora da pasta do jogo. Funciona offline.'));body.append(intro);const exportSection=el('section','pd-save-section');exportSection.dataset.pdSection='download';exportSection.append(el('h3','pd-save-heading','Exportar progresso'));const restoreSection=el('section','pd-save-section');restoreSection.dataset.pdSection='upload';restoreSection.append(el('h3','pd-save-heading','Restaurar um backup'));
    const status=el('p','save-status');status.setAttribute('role','status');
    const out=el('button','primary','Exportar meu progresso (.JSON)');out.type='button';out.disabled=!playerProfile||inDuel();out.onclick=()=>{try{download();status.textContent='Arquivo enviado para download. Confira a pasta Downloads.';}catch(e){status.textContent=e.message;}};
    if(playerProfile) {try{exportSection.append(stats(validate(snapshot())));}catch(e){exportSection.append(el('p','save-status',e.message));}}
    exportSection.append(out);body.append(exportSection,restoreSection);
    restoreSection.append(el('p','pd-save-warning','A restauração substitui o progresso atual; não soma coleções. Exporte uma cópia do seu save atual antes de continuar.'));
    const input=el('input');input.type='file';input.accept='.json,application/json';input.setAttribute('aria-label','Selecionar arquivo de backup JSON');input.disabled=inDuel();
    const preview=el('div','save-preview'), apply=el('button','save-restore','Restaurar este backup');apply.type='button';apply.disabled=true;
    let pending=null, generation=0;
    input.onchange=async()=>{const gen=++generation;pending=null;apply.disabled=true;preview.replaceChildren();const f=input.files?.[0];if(!f)return;try{assert(f.size<=MAX,'Arquivo grande demais (limite de 8 MB).');const data=validate(JSON.parse(await f.text()));if(gen!==generation||!dialog.open)return;pending=data;preview.append(el('strong','','Backup válido · '+new Date(data.exportedAt).toLocaleString('pt-BR')),stats(data));apply.disabled=false;status.textContent='Confira o resumo antes de restaurar.';}catch(e){if(gen===generation)status.textContent='Não foi possível ler o backup: '+e.message;}};
    apply.onclick=async()=>{if(!pending||inDuel())return;if(!confirm('Restaurar este backup? O progresso atual será substituído.'))return;try{restore(pending);apply.disabled=true;await window.duelSync.flush();status.textContent='Backup restaurado. Reabrindo o jogo…';location.reload();}catch(e){status.textContent=e.message;}};
    restoreSection.append(input,preview,apply);body.append(status,el('small','','O backup não inclui um duelo em andamento, imagens, GIFs nem configurações temporárias do modo desenvolvedor.'));
    if(inDuel()) status.textContent='Encerre ou saia do duelo antes de exportar/restaurar.';
    if(!dialog.open)dialog.showModal();
  }
  $('saveBackupBtn').onclick=show;$('saveIntroBtn').onclick=show;
})();
