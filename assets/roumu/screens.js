(() => {
  'use strict';
  const viewer = document.getElementById('screen-viewer');
  const full = viewer.querySelector('img');
  const scroll = viewer.querySelector('.view-scroll');
  const zoom = viewer.querySelector('[data-zoom]');
  // Keep content visible even without JavaScript, and animate a section only once.
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  if (motion.matches && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        if (motion.matches) entry.target.classList.add('in-view');
      }
    });
    for (const item of document.querySelectorAll('.clock-copy, .punch, .sectionhead, .schedule-view, .staff-words, .phone-sample, .workday, .ledger-picture, .comic article, .prices')) {
      observer.observe(item);
    }
  }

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
    let changed = false;
    shot.addEventListener('load', () => {
      if (!changed || !motion.matches) return;
      shot.classList.add('changing');
      note?.classList.add('changing');
    });
    for (const button of buttons) {
      button.addEventListener('click', () => {
        if (button.getAttribute('aria-pressed') === 'true') return;
        const src = 'assets/roumu/views/' + button.dataset.view + '.webp';
        changed = true;
        shot.classList.remove('changing');
        note?.classList.remove('changing');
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
        const table = ['day', 'month', 'today', 'ledger'].includes(current?.dataset.view);
        viewer.classList.toggle('table-view', table);
        viewer.showModal();
        setZoom(table && matchMedia('(max-width: 700px)').matches);
      });
    }
  }
  zoom.addEventListener('click', () => setZoom(!scroll.classList.contains('enlarged')));
  viewer.querySelector('[data-dismiss]').addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', event => {
    if (event.target === viewer) viewer.close();
  });
})();
