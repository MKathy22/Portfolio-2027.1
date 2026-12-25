/*
 * kit.js: shared enhancements for every page. Everything here is progressive:
 * without JS all content is visible and usable.
 *  1. header state            5. handwritten figure notes (from alt text / data-note)
 *  2. hero word entrance       6. image zoom dialog
 *  3. in-view reveals + notes  7. video play/pause control, play only while visible
 *  4. chapter bar indicator    8. reading progress
 */
(() => {
  const d = document;
  const root = d.documentElement;
  root.classList.add('js');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isCase = d.body.classList.contains('case');

  const ARROW = '<svg width="34" height="26" viewBox="0 0 34 26" aria-hidden="true"><path d="M31 23c-9-1-18-6-22-17"/><path d="M3.5 11.5L9 6l7 2.6"/></svg>'; // figure notes sit under their image, so the arrow points up at it

  /* 1 ── header ───────────────────────────────────────────────── */
  const hdr = d.querySelector('.site-header');
  const onScroll = () => hdr && hdr.classList.toggle('scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* 2 ── hero headline: words rise out of a mask ───────────────── */
  const splitWords = el => {
    let i = 0;
    const walk = node => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const parts = n.textContent.split(/(\s+)/);
          const frag = d.createDocumentFragment();
          parts.forEach(p => {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(d.createTextNode(p)); return; }
            const w = d.createElement('span'); w.className = 'w';
            const inner = d.createElement('span'); inner.textContent = p; inner.style.setProperty('--i', i++);
            w.appendChild(inner); frag.appendChild(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && n.tagName !== 'BR') walk(n);
      });
    };
    walk(el);
    el.classList.add('wsplit');
    return i;
  };
  const heroTitle = d.querySelector('.hero-title, .home-hero h1');
  if (heroTitle && !reduce) {
    const words = splitWords(heroTitle);
    const after = 80 + words * 45 + 250;
    d.querySelectorAll('.hero-text > :not(.hero-title):not(.back-link-pill), .home-hero [data-enter]').forEach((el, k) => {
      el.classList.add('enter'); el.style.setProperty('--d', (after + k * 90) / 1000 + 's');
    });
    d.querySelectorAll('.hero-mock, .home-hero [data-enter-wipe]').forEach(el => {
      el.classList.add('enter-wipe'); el.style.setProperty('--d', '.2s');
    });
  }

  /* 3 ── in-view reveals ──────────────────────────────────────── */
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0.01 });
  const watch = el => { if (reduce) { el.classList.add('in'); } else io.observe(el); };

  if (isCase) {
    const main = d.querySelector('main');

    // pinned chapter heads: label + heading (+ intro) on the left, the rest scrolls on the right.
    // Only for chapters without wide media, so images keep their full width. Nodes are moved, never changed.
    const WIDE = 'figure, video, img, .mvp-rows, .scenario-pair, .fig-grid, .mv-proj-grid, .split, .g-ba, .personas-grid, .access-layout, .proto-tabs, table';
    main.querySelectorAll(':scope > section > .inner').forEach(inner => {
      const kids = [...inner.children];
      if (!kids[0] || !kids[0].matches('.sec-label') || !kids[1] || !kids[1].matches('.sec-h2')) return;
      let n = 2;
      if (kids[2] && kids[2].matches('p.sec-text')) n = 3;
      const rest = kids.slice(n);
      if (!rest.length || rest.some(k => k.matches(WIDE) || k.querySelector(WIDE))) return;
      const head = d.createElement('div'); head.className = 'rail-head';
      const body = d.createElement('div'); body.className = 'rail-body';
      kids.slice(0, n).forEach(k => head.appendChild(k));
      rest.forEach(k => body.appendChild(k));
      inner.append(head, body);
      inner.classList.add('railed');
    });

    // one flowing background: the page tint shifts slowly as chapters pass
    const TONES = {
      light: { paper: '#ffffff', grey: '#f2f1f1', blush: '#fbedf2', mist: '#f3eff6', petal: '#f7e7ee', rose: '#f4e3ea' },
      dark: { paper: '#141012', grey: '#1d1b1c', blush: '#1e1419', mist: '#18141c', petal: '#21161b', rose: '#221419' }
    };
    const TONE = new Proxy({}, { get: (o, k) => TONES[d.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'][k] });
    const chapters = [...main.querySelectorAll(':scope > section')];
    chapters.forEach((s, k) => {
      s.dataset.tone = k % 2 ? 'grey' : 'paper';
    });
    const tabTargets = [...d.querySelectorAll('.tag-nav-inner a[href^="#"]')].map(a => d.getElementById(a.getAttribute('href').slice(1))).filter(Boolean);
    const TAB_ORDER = ['grey', 'paper'];  // case studies alternate white and light grey only
    let activeTab = -1;
    d.addEventListener('chapterchange', e => { activeTab = e.detail; setTone(); });
    let tone = '', force = false;
    d.addEventListener('themechange', () => { force = true; setTone(); });
    const setTone = () => {
      // with a chapter tab bar, the tint follows its active tab (each tab gets the next tone in turn,
      // so two neighbouring tabs never share a colour)
      let t = 'paper';
      if (tabTargets.length) {
        if (activeTab >= 0) t = TAB_ORDER[activeTab % TAB_ORDER.length];
      } else {
        const line = innerHeight * 0.5;
        chapters.forEach(s => { const r = s.getBoundingClientRect(); if (r.top <= line && r.bottom > line) t = s.dataset.tone; });
      }
      if (t !== tone || force) { tone = t; force = false; d.body.style.backgroundColor = TONE[t]; d.documentElement.style.setProperty('--page-bg', TONE[t]); }
    };
    let tTick = false;
    addEventListener('scroll', () => { if (!tTick) { tTick = true; requestAnimationFrame(() => { tTick = false; setTone(); }); } }, { passive: true });
    setTone();

    // the key sentence of a quote band gets a marker stroke
    main.querySelectorAll('.quote-text em, .cit-text em').forEach(em => em.classList.add('mk'));
    // key findings written in bold or italics inside running text get a marker too
    main.querySelectorAll('p > b, p > strong, p > em').forEach(el => {
      const t = el.textContent.trim();
      if (t.split(/\s+/).length < 3 || /:$/.test(t) || el.closest('.status-banner, .hero-section, figcaption, .quote-text, .cit-text')) return;
      if (el.parentElement.textContent.trim().length < t.length + 40) return; // labels and chart rows, not sentences
      el.classList.add('mk');
    });

    // headings of each chapter
    main.querySelectorAll('.sec-h2, .quote-text, .cit-text').forEach(el => { if (!el.closest('[data-rv]')) el.setAttribute('data-rv', ''); });
    // groups: children stagger once
    main.querySelectorAll('.stats-grid, .cards-grid, .cards-grid-3, .cards-grid-4, .users-grid, .process-grid, .access-cards, [role="list"], .learn-grid, .prob-grid, .wf-grid, .personas-grid, .contrib-stack').forEach(g => {
      [...g.children].forEach((c, k) => { if (!c.hasAttribute('data-rv')) { c.setAttribute('data-rv', ''); c.style.setProperty('--i', Math.min(k, 5)); } });
    });
    // media wipes open
    main.querySelectorAll('.mvp-img, .user-img-card, figure.fig, .scenario-pair').forEach(el => el.setAttribute('data-rv', 'wipe'));
  }
  d.querySelectorAll('[data-rv]').forEach(watch);
  // no marker on dark (wine) backgrounds: it would lose contrast there
  const onDark = el => {
    for (let n = el.parentElement; n && n !== d.body; n = n.parentElement) {
      const m = getComputedStyle(n).backgroundColor.match(/[\d.]+/g);
      if (!m || (m[3] !== undefined && +m[3] < 0.5)) continue;
      return (0.299 * m[0] + 0.587 * m[1] + 0.114 * m[2]) < 140;
    }
    return false;
  };
  d.querySelectorAll('.mk').forEach(el => { if (onDark(el)) el.classList.remove('mk'); });
  d.querySelectorAll('.mk').forEach(watch);
  /* start page: the intro text is exactly as wide as the widest headline line */
  {
    const h1 = d.querySelector('.home-hero h1'), lede = d.querySelector('.home-hero .lede');
    if (h1 && lede) {
      const fit = () => {
        const r = d.createRange(); r.selectNodeContents(h1);
        const right = Math.max(...[...r.getClientRects()].map(b => b.right));
        const w = Math.ceil(right - h1.getBoundingClientRect().left);
        if (w > 100) lede.style.setProperty('--h1w', w + 'px');
      };
      fit();
      if (d.fonts) d.fonts.ready.then(fit);
      new ResizeObserver(fit).observe(h1);
    }
  }
  d.querySelectorAll('.tool-chips').forEach(g => {
    [...g.children].forEach((c, k) => { c.style.setProperty('--k', k); c.style.setProperty('--r', (k % 2 ? 5 : -5) + 'deg'); });
    watch(g);
  });

  /* heading outline: a card title (h4/h5) that follows an h2 directly is announced one level below it,
     so screen-reader users never hit a skipped level. Visual styles stay on the original tag. */
  {
    const stack = []; // [tag level, announced level] of the open headings
    d.querySelectorAll('main h1, main h2, main h3, main h4, main h5, main h6').forEach(h => {
      const lvl = +h.tagName[1];
      while (stack.length && stack[stack.length - 1][0] >= lvl) stack.pop();
      const eff = stack.length ? stack[stack.length - 1][1] + 1 : lvl;
      if (eff !== lvl) { h.setAttribute('role', 'heading'); h.setAttribute('aria-level', String(eff)); }
      stack.push([lvl, eff]);
    });
  }

  /* path lengths for drawn arrows */
  const prepDraw = scope => scope.querySelectorAll('.draw path').forEach(p => {
    try { p.style.setProperty('--len', Math.ceil(p.getTotalLength()) + 2); } catch (e) { /* ignore */ }
  });

  /* 5 ── figure notes (Sai-Tharun-style annotations) ───────────── */
  let figN = 0;
  const pad = n => String(n).padStart(2, '0');
  const makeNote = (text, dark) => {
    const wrap = d.createElement('div');
    wrap.className = 'fig-note' + (dark ? ' on-dark' : '');
    wrap.innerHTML = '<span class="fig-n" aria-hidden="true"></span><span class="note draw">' + ARROW + '<span class="note-txt"></span></span>';
    wrap.querySelector('.fig-n').textContent = pad(++figN);
    wrap.querySelector('.note-txt').textContent = text;
    return wrap;
  };

  const zoomables = [];
  if (isCase) {
    d.querySelectorAll('main img').forEach(img => {
      const alt = (img.getAttribute('alt') || '').trim();
      if (!alt || img.closest('a, .research-icon, .scenario-pair, .mv-proj')) return;
      const figure = img.closest('figure');
      const inCard = img.closest('.card');
      const note = img.dataset.note || alt;

      // numbered note: existing figcaptions get a hand-written number; frames get a note
      if (figure) {
        const cap = figure.querySelector('figcaption');
        if (cap && !cap.querySelector('.fig-n')) {
          const n = d.createElement('span'); n.className = 'fig-n'; n.setAttribute('aria-hidden', 'true');
          n.textContent = pad(++figN) + ' ';
          cap.prepend(n); cap.classList.add('has-n');
        }
      } else if (!inCard) {
        const frame = img.closest('.user-img-card, .proto-panel-img') || (img.parentElement.children.length === 1 ? img.parentElement : null);
        if (frame) frame.appendChild(makeNote(note, false));
      }

      // zoom button
      const host = img.closest('.user-img-card, .proto-panel-img, figure, .img-card-photo') || img.parentElement;
      if (!host || host.querySelector(':scope > .zoom-btn')) return;
      host.classList.add('zoomable');
      const b = d.createElement('button');
      b.type = 'button'; b.className = 'zoom-btn';
      b.setAttribute('aria-label', 'Enlarge image: ' + alt);
      b.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>';
      host.appendChild(b);
      const open = () => openLightbox(img, b);
      b.addEventListener('click', open);
      img.addEventListener('click', open);
      zoomables.push(img);
    });
  }

  /* 6 ── lightbox ──────────────────────────────────────────────── */
  let lb;
  function openLightbox(img, opener) {
    if (!lb) {
      lb = d.createElement('dialog');
      lb.className = 'lightbox';
      lb.setAttribute('aria-label', 'Enlarged image');
      lb.innerHTML = '<div class="lb-inner"><img alt=""><p class="lb-cap"></p></div><button type="button" class="lb-close" aria-label="Close enlarged image"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg></button>';
      d.body.appendChild(lb);
      lb.querySelector('.lb-close').addEventListener('click', () => lb.close());
      lb.addEventListener('click', e => { if (e.target === lb) lb.close(); });
      lb.addEventListener('close', () => { if (lb._opener) lb._opener.focus(); });
    }
    const big = lb.querySelector('img');
    big.src = img.currentSrc || img.src;
    big.alt = img.alt;
    lb.querySelector('.lb-cap').textContent = img.alt;
    lb._opener = opener;
    if (typeof lb.showModal === 'function') lb.showModal(); else window.open(big.src, '_blank');
  }

  d.querySelectorAll('.note.draw, .draw').forEach(el => { if (!el.closest('.fig-note')) watch(el); });
  d.querySelectorAll('.fig-note .draw').forEach(watch);
  prepDraw(d);

  /* 7 ── videos: play only while visible, always pausable ──────── */
  const vids = [...d.querySelectorAll('main video, .home-hero video, .proj video')];
  const PLAY = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';
  const PAUSE = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
  vids.forEach(v => {
    v.muted = true; v.playsInline = true; v.loop = true;
    v.removeAttribute('autoplay');
    if (reduce) v.pause();
    // respect a manual pause even when page scripts call play()
    const nativePlay = HTMLMediaElement.prototype.play;
    v.play = function () { return v.dataset.userPaused === '1' || (reduce && v.dataset.userPlay !== '1') ? Promise.resolve() : nativePlay.call(v); };
    const host = v.parentElement;
    host.classList.add('vid-wrap');
    const t = d.createElement('button');
    t.type = 'button'; t.className = 'vid-toggle';
    const label = v.getAttribute('aria-label') || 'video';
    const sync = () => {
      const playing = !v.paused;
      t.innerHTML = (playing ? PAUSE : PLAY) + '<span>' + (playing ? 'Pause' : 'Play') + '</span>';
      t.setAttribute('aria-label', (playing ? 'Pause ' : 'Play ') + label);
    };
    t.addEventListener('click', e => {
      e.preventDefault(); e.stopPropagation();
      if (v.paused) { v.dataset.userPaused = '0'; v.dataset.userPlay = '1'; nativePlay.call(v).catch(() => {}); }
      else { v.dataset.userPaused = '1'; v.pause(); }
    });
    v.addEventListener('play', sync); v.addEventListener('pause', sync);
    host.appendChild(t); sync();
  });
  if (!reduce && vids.length) {
    const vio = new IntersectionObserver(es => es.forEach(e => {
      const v = e.target;
      if (v.closest('.mvp-img')) return; // the page's own script plays the one nearest the centre
      if (e.isIntersecting) v.play().catch(() => {}); else v.pause();
    }), { threshold: 0.35 });
    vids.forEach(v => vio.observe(v));
  }

  /* 4 + 8 ── chapter bar: active link, sliding indicator, progress ─ */
  const tagInner = d.querySelector('.tag-nav-inner');
  if (tagInner) {
    root.classList.add('has-tagnav');
    const tagNav = tagInner.closest('#tag-nav') || tagInner;
    const links = [...tagInner.querySelectorAll('a[href^="#"]')];
    const ind = d.createElement('span'); ind.className = 'tag-ind'; ind.setAttribute('aria-hidden', 'true');
    const prog = d.createElement('span'); prog.className = 'tag-progress'; prog.setAttribute('aria-hidden', 'true'); prog.innerHTML = '<i></i>';
    tagInner.prepend(ind); tagInner.appendChild(prog);
    const targets = links.map(a => d.getElementById(a.getAttribute('href').slice(1)));
    let current = -1;
    const place = (i) => {
      if (i === current) return;
      current = i;
      d.dispatchEvent(new CustomEvent('chapterchange', { detail: i }));
      links.forEach((a, k) => { a.classList.toggle('active', k === i); if (k === i) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current'); });
      if (i < 0) { ind.classList.remove('on'); return; }
      const a = links[i];
      ind.style.width = a.offsetWidth + 'px';
      ind.style.transform = 'translateX(' + a.offsetLeft + 'px)';
      ind.classList.add('on');
      const sl = a.offsetLeft - (tagInner.clientWidth - a.offsetWidth) / 2;
      tagInner.scrollTo({ left: sl, behavior: reduce ? 'auto' : 'smooth' });
    };
    const update = () => {
      const line = innerHeight * 0.32;
      let i = -1;
      targets.forEach((t, k) => { if (t && t.getBoundingClientRect().top <= line) i = k; });
      place(i);
      const main = d.querySelector('main');
      const r = main.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (innerHeight * 0.5 - r.top) / r.height));
      prog.style.setProperty('--p', p.toFixed(4));
      tagNav.classList.toggle('gone', r.bottom < innerHeight * 0.3);
      // docked = the chapter bar has reached the header; only then does the band behind it grow (kit.css)
      const dockTop = parseFloat(getComputedStyle(tagNav).top) || 0;
      root.classList.toggle('tag-docked', tagNav.getBoundingClientRect().top <= dockTop + 1 && !tagNav.classList.contains('gone'));
    };
    let ticking = false;
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { ticking = false; update(); }); } }, { passive: true });
    addEventListener('resize', () => { current = -2; update(); });
    update();
  }
  /* 9 ── hover label for buttons that only show an icon ────────── */
  const tip = d.createElement('div');
  tip.className = 'tip'; tip.setAttribute('aria-hidden', 'true');
  d.body.appendChild(tip);
  let tipFor = null;
  const tipText = el => {
    if (el.dataset.tip) return el.dataset.tip;
    if (el.innerText.trim()) return '';
    return (el.getAttribute('aria-label') || '')
      .replace(/\s*\(opens in a new tab\)/i, '').replace(/\s+profile$/i, '')
      .replace(/^Enlarge image:.*/s, 'Enlarge image');
  };
  const showTip = el => {
    const text = tipText(el);
    if (!text) return;
    tipFor = el; tip.textContent = text;
    const r = el.getBoundingClientRect();
    const w = tip.offsetWidth, h = tip.offsetHeight;
    let x = r.left + r.width / 2 - w / 2;
    let y = r.bottom + 8;
    if (y + h > innerHeight - 8) y = r.top - h - 8;
    x = Math.max(8, Math.min(innerWidth - w - 8, x));
    tip.style.left = x + 'px'; tip.style.top = y + 'px';
    tip.classList.add('on');
  };
  const hideTip = () => { tipFor = null; tip.classList.remove('on'); };
  const ctl = t => t && t.closest && t.closest('a[aria-label], button[aria-label]');
  d.addEventListener('pointerover', e => { if (e.pointerType !== 'mouse') return; const el = ctl(e.target); if (el && el !== tipFor) showTip(el); });
  d.addEventListener('pointerout', e => { const el = ctl(e.target); if (el && !el.contains(e.relatedTarget)) hideTip(); });
  let usingKeys = false;
  d.addEventListener('keydown', () => { usingKeys = true; }, true);
  d.addEventListener('pointerdown', () => { usingKeys = false; }, true);
  d.addEventListener('focusin', e => { const el = ctl(e.target); if (el && usingKeys) showTip(el); });
  d.addEventListener('focusout', hideTip);
  d.addEventListener('keydown', e => { if (e.key === 'Escape') hideTip(); });
  addEventListener('scroll', hideTip, { passive: true });
  /* 9b ── light / dark switch (the choice lasts until the tab is closed; default follows the system) */
  const htmlEl = d.documentElement;
  const tBtn = d.createElement('button');
  tBtn.type = 'button'; tBtn.className = 'theme-btn';
  tBtn.innerHTML = '<svg class="i-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg><svg class="i-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  const tLabel = () => {
    const dark = htmlEl.dataset.theme === 'dark';
    tBtn.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
    tBtn.setAttribute('aria-pressed', String(dark));
  };
  tLabel();
  tBtn.addEventListener('click', () => {
    hideTip();
    htmlEl.classList.add('theme-anim');
    htmlEl.dataset.theme = htmlEl.dataset.theme === 'dark' ? 'light' : 'dark';
    try { sessionStorage.setItem('theme', htmlEl.dataset.theme); } catch (e) {}
    tLabel();
    d.dispatchEvent(new Event('themechange'));
    setTimeout(() => htmlEl.classList.remove('theme-anim'), 400);
  });
  const hdrRight = d.querySelector('.hdr-right');
  if (hdrRight) hdrRight.insertBefore(tBtn, hdrRight.querySelector('.btn-contact, .menu-btn'));
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => {
    let saved = null; try { saved = sessionStorage.getItem('theme'); } catch (x) {}
    if (!saved) { htmlEl.dataset.theme = e.matches ? 'dark' : 'light'; tLabel(); d.dispatchEvent(new Event('themechange')); }
  });

  /* 10 ── "Why choose me?": always visible, beside the back-to-top button ── */
  const why = d.createElement('button');
  why.type = 'button'; why.className = 'why-btn';
  why.setAttribute('aria-haspopup', 'dialog');
  why.innerHTML = '<span class="why-face" aria-hidden="true"><span>?</span><span>!</span></span><span class="why-lbl">Why choose me?</span>';
  const dlg = d.createElement('dialog');
  dlg.className = 'why-dlg'; dlg.setAttribute('aria-labelledby', 'why-h');
  dlg.innerHTML = `
    <button class="why-x" type="button" aria-label="Close"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg></button>
    <div class="why-head">
      <h2 id="why-h">Why choose me?</h2>
      <p class="why-fun"><svg width="46" height="30" viewBox="0 0 46 30" aria-hidden="true"><path d="M43 24C30 28 14 24 4 10"/><path d="M3 22L4 10l12 3"/></svg><span>because I'm good, and I bring AI along <span role="img" aria-label="smiley">:)</span></span></p>
    </div>
    <div class="why-tabs" role="group" aria-label="Choose a comparison">
      <button type="button" data-tab="senior" aria-pressed="true"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>Not a senior?</button>
      <button type="button" data-tab="ai" aria-pressed="false"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l2.2 6.3L21 12l-6.8 2.7L12 21l-2.2-6.3L3 12l6.8-2.7z"/></svg>Not AI?</button>
    </div>
    <div class="why-cols" data-show="senior">
      <section class="why-col">
        <h3>Why me and not a senior designer?</h3>
        <p class="why-lead">A senior has more years. I bring a mix that is hard to find:</p>
        <ul class="why-list">
          <li><b>Design and computer science in one:</b> I shape the interface and understand the technology behind it.</li>
          <li><b>Fresh from research, tested in industry:</b> I bring current HCI and AI knowledge from university straight into real products.</li>
          <li><b>Quick to adapt:</b> I’m not tied to one speciality or routine. I try new tools early and keep what works best.</li>
        </ul>
      </section>
      <section class="why-col">
        <h3>Why me and not AI?</h3>
        <p class="why-lead">AI makes me faster, but the thinking is still mine:</p>
        <ul class="why-list">
          <li><b>The right problem first:</b> AI answers what it is asked. I find out what users really need.</li>
          <li><b>Good judgement:</b> real projects taught me where AI helps, where it fails and which results are worth keeping.</li>
          <li><b>The best of both:</b> you get my view across tech, media and design plus the speed of AI. That beats AI alone.</li>
        </ul>
      </section>
    </div>
    <div class="why-actions">
      <a href="mailto:manikath22@gmail.com" class="btn-primary"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>Let's talk</a>
      <a href="files/CV Katharina Manicke.pdf" download class="btn-ghost"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>Download CV</a>
    </div>`;
  d.body.append(why, dlg);
  dlg.querySelectorAll('[data-tab]').forEach(b => b.addEventListener('click', () => {
    dlg.querySelector('.why-cols').dataset.show = b.dataset.tab;
    dlg.querySelectorAll('[data-tab]').forEach(o => o.setAttribute('aria-pressed', String(o === b)));
  }));
  if (typeof dlg.showModal === 'function') {
    why.addEventListener('click', () => dlg.showModal());
    dlg.querySelector('.why-x').addEventListener('click', () => dlg.close());
    dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('close', () => why.focus());
  } else why.hidden = true;
  // always visible; moves to the left of the back-to-top button while that one is shown
  why.classList.add('on');
  const fab = d.getElementById('backTop');
  if (fab) {
    const syncWhy = () => why.classList.toggle('beside', fab.classList.contains('on'));
    new MutationObserver(syncWhy).observe(fab, { attributes: true, attributeFilter: ['class'] });
    syncWhy();
  }

  /* 11 ── loading screens: a short wine curtain with the page name ── */
  const ldRoot = root.classList.contains('ld');
  const isHome = d.body.classList.contains('home');
  if (ldRoot) {
    const quick = root.classList.contains('ld-quick');
    const ld = d.createElement('div');
    ld.className = 'loader'; ld.setAttribute('aria-hidden', 'true');
    if (!quick) {
      const page = (location.pathname.split('/').pop() || 'index.html').replace('.html', '');
      const LOGO = {
        thesis: 'img/logos/LMU.png', mvtec: 'img/mvtec/Mvtec_logo.svg.png', 'mvtec-docs': 'img/mvtec/Mvtec_logo.svg.png',
        lmubuddy: 'img/lmubuddy/LMU Logo.png', coco: 'img/coco/Logo.png', stroeer: 'img/logos/STROEER.png'
      };
      const src = isHome ? 'img/Portrait2-sm.webp' : (LOGO[page] || 'img/Portrait2-sm.webp');
      const NAMES = {
        thesis: 'PSUIs – AI Security Learning', mvtec: 'MVTec GmbH – Computer Vision', 'mvtec-docs': 'MVTec GmbH – HDevelop Documentation',
        lmubuddy: 'LMU Buddy App', coco: 'CoCo – Communication Companion', stroeer: 'Ströer SE & Co. – Public Displays'
      };
      const ttl = isHome ? 'Katharina Manicke' : (NAMES[page] || d.title);
      ld.innerHTML = '<div class="ld-in"><div class="ld-mark"><svg class="ld-ring" viewBox="0 0 132 132" aria-hidden="true"><circle class="trk" cx="66" cy="66" r="62"/><circle class="bar" cx="66" cy="66" r="62"/></svg><span class="ld-dot"></span><div class="ld-tile"><img alt=""></div></div><div class="ld-txt"><p class="ld-kicker"></p><p class="ld-name"></p><p class="ld-role"></p></div></div>';
      const im = ld.querySelector('img'); im.src = src;
      if (isHome || !LOGO[page]) ld.querySelector('.ld-tile').classList.add('photo');
      if (page === 'lmubuddy') ld.querySelector('.ld-tile').classList.add('dark'); // white logo
      // home: name first, role underneath; case studies: label above the title
      if (isHome) { ld.querySelector('.ld-kicker').remove(); ld.querySelector('.ld-role').textContent = 'Product & UX Designer'; }
      else { ld.querySelector('.ld-role').remove(); ld.querySelector('.ld-kicker').textContent = 'Case study'; }
      ld.querySelector('.ld-name').textContent = ttl;
    }
    d.body.appendChild(ld);
    const minTime = quick ? 150 : isHome ? 1400 : 1100;
    ld.style.setProperty('--t', minTime + 'ms');
    const t0 = performance.now();
    const fontsReady = d.fonts && d.fonts.ready ? Promise.race([d.fonts.ready, new Promise(r => setTimeout(r, 1200))]) : Promise.resolve();
    fontsReady.then(() => {
      setTimeout(() => {
        root.classList.add('ld-out');
        setTimeout(() => { root.classList.remove('ld', 'ld-out', 'ld-quick'); ld.remove(); }, 900);
      }, Math.max(0, minTime - (performance.now() - t0)));
    });
  }
  // leaving for another page of the portfolio: the curtain closes first
  if (!reduce) {
    d.addEventListener('click', e => {
      const a = e.target.closest && e.target.closest('a[href]');
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (a.target === '_blank' || a.hasAttribute('download')) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || !/\.html$|\/$/.test(url.pathname) || url.pathname === location.pathname) return;
      e.preventDefault();
      root.classList.add('ld', 'ld-enter');
      setTimeout(() => { location.href = url.href; }, 480);
    });
    addEventListener('pageshow', e => { if (e.persisted) root.classList.remove('ld', 'ld-enter', 'ld-out', 'ld-quick'); });
  }
})();
