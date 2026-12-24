/* REVEAL */
const io = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('vis'); io.unobserve(e.target); } });
}, { threshold: .08 });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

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

/* LOADING SCREEN */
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

/* SCENARIO PAIR: same height, full width, natural ratio */
function sizeScenarioPair() {
  const pair = document.querySelector('.scenario-pair');
  if (!pair) return;
  const imgs = [...pair.querySelectorAll('img')];
  if (window.innerWidth <= 640) { imgs.forEach(img => img.style.height = ''); return; }
  if (imgs.some(img => !img.naturalWidth)) return;
  const gap = parseFloat(getComputedStyle(pair).gap) || 20;
  const totalRatio = imgs.reduce((sum, img) => sum + img.naturalWidth / img.naturalHeight, 0);
  const h = (pair.offsetWidth - gap) / totalRatio;
  imgs.forEach(img => { img.style.height = h + 'px'; });
}
window.addEventListener('load', sizeScenarioPair);
window.addEventListener('resize', sizeScenarioPair);

/* BACK-BUTTON: instant scroll restoration */
window.addEventListener('pageshow', () => {
  document.documentElement.style.scrollBehavior = 'auto';
  requestAnimationFrame(() => requestAnimationFrame(() => {
    document.documentElement.style.scrollBehavior = '';
  }));
});
