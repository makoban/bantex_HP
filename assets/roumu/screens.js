(() => {
  'use strict';
  const viewer = document.getElementById('screen-viewer');
  const full = viewer.querySelector('img');
  const scroll = viewer.querySelector('.view-scroll');
  const zoom = viewer.querySelector('[data-zoom]');
  function setZoom(enlarged) {
    scroll.classList.toggle('enlarged', enlarged);
    zoom.setAttribute('aria-pressed', String(enlarged));
    zoom.textContent = enlarged ? '全体' : '拡大';
    scroll.scrollTo(0, 0);
  }

  for (const gallery of document.querySelectorAll('[data-gallery]')) {
    const shot = gallery.querySelector('.shot img');
    const buttons = gallery.querySelectorAll('[data-view]');
    const links = gallery.querySelectorAll('[data-open]');
    const note = gallery.querySelector('[data-note-output]');
    for (const button of buttons) {
      button.addEventListener('click', () => {
        if (button.getAttribute('aria-pressed') === 'true') return;
        const src = 'assets/roumu/views/' + button.dataset.view + '.webp';
        shot.alt = button.dataset.alt;
        shot.src = src;
        for (const link of links) link.href = src;
        for (const item of buttons) item.setAttribute('aria-pressed', String(item === button));
        if (note) note.textContent = button.dataset.note || button.querySelector('span').textContent;
      });
    }
    for (const link of links) {
      link.addEventListener('click', event => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !viewer.showModal) return;
        event.preventDefault();
        const current = gallery.querySelector('[aria-pressed="true"]');
        const title = current?.querySelector('b') || current;
        viewer.querySelector('b').textContent = title?.textContent || '勤怠明細';
        full.src = link.href;
        full.alt = shot.alt;
        viewer.classList.toggle('portrait', gallery.classList.contains('staff-pair'));
        viewer.showModal();
        setZoom(false);
      });
    }
  }
  zoom.addEventListener('click', () => setZoom(!scroll.classList.contains('enlarged')));
  viewer.querySelector('[data-dismiss]').addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', event => {
    if (event.target === viewer) viewer.close();
  });
})();
