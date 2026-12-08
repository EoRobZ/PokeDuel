/* Credits screen: independent of duel engine and save. */
(() => {
  'use strict';
  const button = document.getElementById('creditsBtn');
  const dialog = document.getElementById('creditsDialog');
  const list = document.getElementById('creditsContributors');
  if (!button || !dialog || !list) return;
  const render = () => {
    const fragment = document.createDocumentFragment();
    for (const entry of window.POKEDUEL_CREDITS || []) {
      if (!entry || typeof entry.name !== 'string' || !entry.name.trim()) continue;
      const item = document.createElement('li');
      const name = document.createElement('strong');
      const contribution = document.createElement('span');
      name.textContent = entry.name;
      contribution.textContent = entry.contribution || 'Contribuição à comunidade';
      item.append(name, contribution);
      fragment.append(item);
    }
    if (!fragment.childNodes.length) {
      const item = document.createElement('li');
      item.className = 'credits-empty';
      item.textContent = 'A lista nominal será atualizada conforme as contribuições forem reconhecidas. Agradecemos a todos que ajudam a construir esta jornada!';
      fragment.append(item);
    }
    list.replaceChildren(fragment);
  };
  button.addEventListener('click', () => {
    if (document.querySelector('dialog[open]') || document.getElementById('duelScreen')?.classList.contains('active')) return;
    render();
    dialog.showModal();
  });
  document.getElementById('creditsClose').addEventListener('click', () => dialog.close());
})();
