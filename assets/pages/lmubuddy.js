/* REVEAL */
const io = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('vis'); io.unobserve(e.target); } });
}, { threshold: .08 });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

/* PROTO TABS */
const tabs = document.querySelectorAll('.proto-tab');
const panels = document.querySelectorAll('.proto-panel');
const proto = document.getElementById('prototyping');
const prevBtn = document.getElementById('proto-prev');
const nextBtn = document.getElementById('proto-next');
const tagNav = document.getElementById('tag-nav');
let curTab = 0;

function setTab(i, scrollUp) {
  curTab = i;
  tabs.forEach((t, j) => {
    const a = j === i;
    t.classList.toggle('active', a);
    t.setAttribute('aria-selected', String(a));
  });
  panels.forEach((p, j) => {
    const a = j === i;
    p.classList.toggle('active', a);
    if (a) p.removeAttribute('hidden'); else p.setAttribute('hidden', '');
  });
  prevBtn.disabled = (i === 0);
  nextBtn.disabled = (i === tabs.length - 1);
  if (scrollUp) {
    const offset = document.querySelector('.site-header').offsetHeight + tagNav.offsetHeight + 16;
    const top = proto.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top, behavior: 'smooth' });
  }
}

tabs.forEach(t => t.addEventListener('click', () => setTab(+t.dataset.tab, false)));
prevBtn.addEventListener('click', () => { if (curTab > 0) setTab(curTab - 1, true); });
nextBtn.addEventListener('click', () => { if (curTab < tabs.length - 1) setTab(curTab + 1, true); });

document.querySelector('[role="tablist"]').addEventListener('keydown', e => {
  if (e.key === 'ArrowRight') { setTab((curTab + 1) % tabs.length, false); tabs[curTab].focus(); }
  if (e.key === 'ArrowLeft') { setTab((curTab - 1 + tabs.length) % tabs.length, false); tabs[curTab].focus(); }
});

/* BACK TO TOP */
const backTop = document.getElementById('backTop');
backTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
window.addEventListener('scroll', () => {
  backTop.classList.toggle('on', window.scrollY > 380);
}, { passive: true });

/* DRAWER */
const mBtn = document.getElementById('menuBtn');
const drw = document.getElementById('sDrawer');
const ovl = document.getElementById('dOverlay');
const dX = document.getElementById('dClose');
function openDrw() { drw.classList.add('on'); ovl.classList.add('on'); mBtn.setAttribute('aria-expanded', 'true'); drw.setAttribute('aria-hidden', 'false'); document.body.style.overflow = 'hidden'; dX.focus(); }
function closeDrw() { drw.classList.remove('on'); ovl.classList.remove('on'); mBtn.setAttribute('aria-expanded', 'false'); drw.setAttribute('aria-hidden', 'true'); document.body.style.overflow = ''; mBtn.focus(); }
mBtn.addEventListener('click', openDrw);
dX.addEventListener('click', closeDrw);
ovl.addEventListener('click', closeDrw);
drw.querySelectorAll('a').forEach(a => a.addEventListener('click', closeDrw));
document.addEventListener('keydown', e => { if (e.key === 'Escape' && drw.classList.contains('on')) closeDrw(); });
drw.addEventListener('keydown', e => {
  if (e.key !== 'Tab') return;
  const focusable = [...drw.querySelectorAll('a,button,[tabindex]:not([tabindex="-1"])')];
  const first = focusable[0], last = focusable[focusable.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
});

/* LOADING SCREEN — skip on back/forward navigation */
(function () {
  const ls = document.getElementById('loading-screen'); if (!ls) return;
  const nav = performance.getEntriesByType('navigation')[0];
  if (nav && nav.type === 'back_forward') {
    ls.classList.add('hidden');
  } else {
    window.addEventListener('load', () => {
      setTimeout(() => ls.classList.add('hidden'), 300);
    });
  }
})();

/* BACK-BUTTON: instant scroll restoration, no smooth animation */
window.addEventListener('pageshow', () => {
  document.documentElement.style.scrollBehavior = 'auto';
  requestAnimationFrame(() => requestAnimationFrame(() => {
    document.documentElement.style.scrollBehavior = '';
  }));
});

setTab(0, false);

/* MVP VIDEOS — only the video closest to screen centre plays; hover overrides */
(function () {
  const mvpVideos = [...document.querySelectorAll('.mvp-img video')];
  let hoveredVideo = null;

  function closestToCenter() {
    const mid = window.innerHeight / 2;
    let best = null, bestDist = Infinity;
    mvpVideos.forEach(v => {
      const r = v.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return;
      const dist = Math.abs((r.top + r.bottom) / 2 - mid);
      if (dist < bestDist) { bestDist = dist; best = v; }
    });
    return best;
  }

  function updatePlayback() {
    const active = hoveredVideo || closestToCenter();
    mvpVideos.forEach(v => {
      if (v === active) v.play().catch(() => {});
      else v.pause();
    });
  }

  window.addEventListener('scroll', updatePlayback, { passive: true });
  mvpVideos.forEach(v => {
    v.addEventListener('mouseenter', () => { hoveredVideo = v; updatePlayback(); });
    v.addEventListener('mouseleave', () => { hoveredVideo = null; updatePlayback(); });
  });
  updatePlayback();
})();
