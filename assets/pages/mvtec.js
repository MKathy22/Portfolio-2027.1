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

/* ── SMOOTH SCROLL with combined header + tag-nav offset ── */
function getScrollOffset() {
  const hdr = document.querySelector('.site-header');
  const tnav = document.getElementById('tag-nav');
  return (hdr ? hdr.offsetHeight : 68) + (tnav ? tnav.offsetHeight : 0) + 8;
}
document.addEventListener('click', function (e) {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  const hash = a.getAttribute('href');
  if (!hash || hash === '#') return;
  const target = document.getElementById(hash.slice(1));
  if (!target) return;
  e.preventDefault();
  window.scrollTo({ top: Math.max(0, target.getBoundingClientRect().top + window.scrollY - getScrollOffset()), behavior: 'smooth' });
});

/* ── REVEAL on scroll ── */
const io = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('vis'); io.unobserve(e.target); } });
}, { threshold: .08 });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

/* ── BACK TO TOP ── */
const backTop = document.getElementById('backTop');
backTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
window.addEventListener('scroll', () => { backTop.classList.toggle('on', window.scrollY > 380); }, { passive: true });

const otherProjModal = document.getElementById('otherProjModal');
const otherProjBtn = document.getElementById('otherProjBtn');
otherProjBtn.addEventListener('click', () => otherProjModal.showModal());
otherProjBtn.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); otherProjModal.showModal(); } });
document.getElementById('otherProjClose').addEventListener('click', () => otherProjModal.close());
otherProjModal.addEventListener('click', e => { if (e.target === otherProjModal) otherProjModal.close(); });

/* ── DRAWER ── */
const mBtn = document.getElementById('menuBtn');
const drw = document.getElementById('sDrawer');
const ovl = document.getElementById('dOverlay');
const dX = document.getElementById('dClose');

function openDrw() {
  drw.classList.add('on'); ovl.classList.add('on');
  mBtn.setAttribute('aria-expanded', 'true');
  drw.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  dX.focus();
}
function closeDrw() {
  drw.classList.remove('on'); ovl.classList.remove('on');
  mBtn.setAttribute('aria-expanded', 'false');
  drw.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  mBtn.focus();
}

mBtn.addEventListener('click', openDrw);
dX.addEventListener('click', closeDrw);
ovl.addEventListener('click', closeDrw);
drw.querySelectorAll('a').forEach(a => {
  a.addEventListener('click', () => { if (!a.getAttribute('href').startsWith('#')) closeDrw(); });
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && drw.classList.contains('on')) closeDrw(); });
drw.addEventListener('keydown', e => {
  if (e.key !== 'Tab') return;
  const focusable = [...drw.querySelectorAll('a,button,[tabindex]:not([tabindex="-1"])')];
  const first = focusable[0], last = focusable[focusable.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
});
