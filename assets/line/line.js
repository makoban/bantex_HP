(() => {
  const examples = [...document.querySelectorAll('.example')];
  const choices = [...document.querySelectorAll('.choice')];
  const next = document.querySelector('.next');

  // Keep every example readable with scripts disabled, and allow links directly into a demo.
  function selectExample(hash, focus) {
    const selected = examples.find(example => '#' + example.id === hash);
    if (!selected) return;
    examples.forEach(example => { example.hidden = example !== selected; });
    choices.forEach(choice => {
      if (choice.hash === hash) choice.setAttribute('aria-current', 'true');
      else choice.removeAttribute('aria-current');
    });
    const index = choices.findIndex(choice => choice.hash === hash);
    const following = choices[(index + 1) % choices.length];
    next.hash = following.hash;
    next.firstChild.textContent = following.querySelector('.choice-title').textContent + ' ';
    next.hidden = false;
    if (focus) {
      selected.focus({ preventScroll: true });
      selected.scrollIntoView({ block: 'start' });
    }
  }
  const initial = examples.find(example => '#' + example.id === location.hash);
  selectExample(initial ? location.hash : '#receipt', false);
  for (const link of document.querySelectorAll('.choice, .plan a, [data-demo]')) {
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey || event.button !== 0) return;
      event.preventDefault();
      if (location.hash !== link.hash) history.pushState(null, '', link.hash);
      selectExample(link.hash, true);
    });
  }
  window.addEventListener('hashchange', () => selectExample(location.hash, true));
  if (initial) initial.scrollIntoView({ behavior: 'instant' });

  const zoom = document.querySelector('dialog');
  const preview = zoom.querySelector('img');
  document.querySelectorAll('[data-zoom]').forEach(button => {
    button.addEventListener('click', () => {
      preview.alt = button.querySelector('img').alt;
      preview.src = 'assets/line/' + button.dataset.zoom + '-800.webp';
      zoom.showModal();
    });
  });
  zoom.addEventListener('click', event => { if (event.target === zoom) zoom.close(); });
})();
