{
const backTop = document.getElementById('backTop');
const onScroll = () => backTop.classList.toggle('on', window.scrollY > 600);
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();
backTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

/* nav: highlight the section in view */
const spyLinks = [...document.querySelectorAll('.nav-links a[data-spy]')];
const spyObs = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    spyLinks.forEach(a => {
      const on = a.dataset.spy === e.target.id;
      a.classList.toggle('active', on);
      if (on) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
    });
  });
}, { rootMargin: '-45% 0px -50% 0px' });
['landing', 'projects', 'about', 'testimonials'].forEach(id => { const s = document.getElementById(id); if (s) spyObs.observe(s); });

/* timeline: the line fills as you read */
document.querySelectorAll('.tl').forEach(tl => {
  const fill = () => {
    const r = tl.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (innerHeight * 0.7 - r.top) / r.height));
    tl.style.setProperty('--fill', (p * 100).toFixed(1) + '%');
  };
  window.addEventListener('scroll', fill, { passive: true }); fill();
});

/* testimonials: swipeable row with arrows, keys and counter */
const track = document.getElementById('testiTrack');
const cards = [...track.querySelectorAll('.testi-card')];
const prev = document.getElementById('testiPrev'), next = document.getElementById('testiNext'), count = document.getElementById('testiCount');
const startOf = c => c.offsetLeft - cards[0].offsetLeft;
const current = () => {
  const x = track.scrollLeft; let best = 0, d = Infinity;
  cards.forEach((c, i) => { const dd = Math.abs(startOf(c) - x); if (dd < d) { d = dd; best = i; } });
  return best;
};
const n = cards.length;
const go = i => { const c = cards[((i % n) + n) % n]; track.scrollTo({ left: startOf(c), behavior: 'smooth' }); };
const sync = () => {
  const max = track.scrollWidth - track.clientWidth - 2;
  const atEnd = track.scrollLeft >= max;
  const i = atEnd ? cards.length - 1 : current();
  count.textContent = (i + 1) + ' / ' + cards.length;
};
/* the arrows loop: after the last card comes the first again */
const now = () => { const max = track.scrollWidth - track.clientWidth - 2; return track.scrollLeft >= max ? n - 1 : current(); };
prev.addEventListener('click', () => go(now() - 1));
next.addEventListener('click', () => go(now() + 1));
/* drag with the mouse, like swiping with a finger */
let drag = null;
track.addEventListener('pointerdown', e => {
  if (e.pointerType !== 'mouse' || e.button !== 0) return;
  drag = { x: e.clientX, left: track.scrollLeft, from: now(), moved: false };
});
addEventListener('pointermove', e => {
  if (!drag) return;
  const dx = e.clientX - drag.x;
  if (!drag.moved && Math.abs(dx) > 4) { drag.moved = true; track.classList.add('dragging'); }
  if (drag.moved) { e.preventDefault(); track.scrollLeft = drag.left - dx; }
});
const endDrag = e => {
  if (!drag) return;
  const d = drag; drag = null;
  if (!d.moved) return;
  track.classList.remove('dragging');
  const dx = e.clientX - d.x;
  go(Math.abs(dx) > 60 ? Math.max(0, Math.min(n - 1, d.from + (dx < 0 ? 1 : -1))) : d.from);
  track.addEventListener('click', ev => { ev.preventDefault(); ev.stopPropagation(); }, { capture: true, once: true });
};
addEventListener('pointerup', endDrag);
addEventListener('pointercancel', endDrag);
track.addEventListener('scroll', () => requestAnimationFrame(sync), { passive: true });
track.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight') { e.preventDefault(); go(now() + 1); }
  if (e.key === 'ArrowLeft') { e.preventDefault(); go(now() - 1); }
});
window.addEventListener('resize', sync);
sync();

/* mobile drawer */
const mBtn = document.getElementById('menuBtn'), drw = document.getElementById('sDrawer'),
      ovl = document.getElementById('dOverlay'), dX = document.getElementById('dClose');
const openDrw = () => { drw.classList.add('on'); ovl.classList.add('on'); mBtn.setAttribute('aria-expanded', 'true'); drw.setAttribute('aria-hidden', 'false'); document.body.style.overflow = 'hidden'; dX.focus(); };
const closeDrw = () => { drw.classList.remove('on'); ovl.classList.remove('on'); mBtn.setAttribute('aria-expanded', 'false'); drw.setAttribute('aria-hidden', 'true'); document.body.style.overflow = ''; mBtn.focus(); };
mBtn.addEventListener('click', openDrw);
dX.addEventListener('click', closeDrw);
ovl.addEventListener('click', closeDrw);
drw.querySelectorAll('a').forEach(a => a.addEventListener('click', closeDrw));
document.addEventListener('keydown', e => { if (e.key === 'Escape' && drw.classList.contains('on')) closeDrw(); });
drw.addEventListener('keydown', e => {
  if (e.key !== 'Tab') return;
  const f = [...drw.querySelectorAll('a, button')];
  if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
  else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
});


/* back button: restore scroll position instantly */
window.addEventListener('pageshow', () => {
  document.documentElement.style.scrollBehavior = 'auto';
  requestAnimationFrame(() => requestAnimationFrame(() => { document.documentElement.style.scrollBehavior = ''; }));
});
  }
