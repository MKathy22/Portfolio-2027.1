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
window.addEventListener('pageshow', (e) => {
  document.documentElement.style.scrollBehavior = 'auto';
  requestAnimationFrame(() => requestAnimationFrame(() => {
    document.documentElement.style.scrollBehavior = '';
  }));
});

/* REVEAL */
const io = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('vis'); io.unobserve(e.target); } });
}, { threshold: .08 });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

/* FAB BACK-TO-TOP */
const fab = document.getElementById('backTop');
fab.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
window.addEventListener('scroll', () => { fab.classList.toggle('on', window.scrollY > 300); }, { passive: true });

/* MOBILE DRAWER */
const menuBtn = document.getElementById('menuBtn');
const drawer = document.getElementById('sDrawer');
const overlay = document.getElementById('dOverlay');
const dClose = document.getElementById('dClose');
function openDrawer() { drawer.classList.add('on'); overlay.classList.add('on'); drawer.removeAttribute('aria-hidden'); menuBtn.setAttribute('aria-expanded', 'true'); document.body.style.overflow = 'hidden'; }
function closeDrawer() { drawer.classList.remove('on'); overlay.classList.remove('on'); drawer.setAttribute('aria-hidden', 'true'); menuBtn.setAttribute('aria-expanded', 'false'); document.body.style.overflow = ''; }
menuBtn.addEventListener('click', openDrawer);
dClose.addEventListener('click', closeDrawer);
overlay.addEventListener('click', closeDrawer);
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeDrawer(); });

/* CITATIONS: open sources before jumping */
document.querySelectorAll('.cite').forEach(a => a.addEventListener('click', () => { document.getElementById('sources').open = true; }));

/* CHART TOOLTIP */
const tip = document.getElementById('tip');
document.querySelectorAll('[data-tip]').forEach(el => {
  el.addEventListener('mouseenter', () => { tip.textContent = el.dataset.tip; tip.classList.add('on'); });
  el.addEventListener('mousemove', e => { tip.style.left = (e.clientX + 14) + 'px'; tip.style.top = (e.clientY - 34) + 'px'; });
  el.addEventListener('mouseleave', () => tip.classList.remove('on'));
});
