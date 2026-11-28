// Shared behaviour for every page: header shadow, menus, mobile call bar, London time, year.
(() => {
  const hdr = document.getElementById('hdr'), bar = document.getElementById('callbar');
  const onScroll = () => { hdr?.classList.toggle('scrolled', scrollY > 8); bar?.classList.toggle('show', scrollY > 500); };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // mobile menu
  const mb = document.getElementById('menuBtn'), menu = document.getElementById('menu'), mi = document.getElementById('mi');
  const setMenu = open => { if (!menu) return; menu.classList.toggle('open', open); mb.setAttribute('aria-expanded', open); mb.setAttribute('aria-label', open ? 'Close menu' : 'Open menu'); mi.setAttribute('d', open ? 'M6 6l12 12M18 6 6 18' : 'M4 7h16M4 12h16M4 17h16'); };
  mb?.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  menu?.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });

  // treatments mega menu (hover/focus handled in CSS; click toggles for touch and keyboard)
  const megaBtn = document.querySelector('.mega-btn'), mega = document.getElementById('mega');
  const setMega = open => { if (!mega) return; mega.classList.toggle('open', open); megaBtn.setAttribute('aria-expanded', open); };
  megaBtn?.addEventListener('click', () => setMega(!mega.classList.contains('open')));
  document.addEventListener('click', e => { if (mega && !e.target.closest('.mega-wrap')) setMega(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape') { setMenu(false); if (mega?.classList.contains('open')) { setMega(false); megaBtn.focus(); } } });

  // live London time
  const els = document.querySelectorAll('[data-london-time]');
  if (els.length) {
    const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', hour: 'numeric', minute: '2-digit', hour12: true });
    const t = () => { const s = fmt.format(new Date()).replace(' ', '').toLowerCase(); els.forEach(e => e.textContent = s); };
    t(); setInterval(t, 15000);
  }
  document.querySelectorAll('[data-year]').forEach(e => e.textContent = new Date().getFullYear());
})();

// Motion: sections ease in on scroll, reading bar on treatment pages.
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!reduce && 'IntersectionObserver' in window) {
    const items = [];
    document.querySelectorAll('main > section:not(:first-of-type) .wrap').forEach(wrap => {
      if (wrap.parentElement.closest('.wrap')) return;
      [...wrap.children].forEach(el => {
        const kids = [...el.children];
        if (el.classList.contains('grid') && kids.length >= 3 && kids.length <= 40) kids.forEach((k, i) => items.push([k, (i % 4) * 80]));
        else if (el.querySelector(':scope > article.prose')) {
          // long treatment articles: reveal their parts one by one instead of as a single block
          el.querySelectorAll(':scope > article.prose > *').forEach(p => {
            if (p.matches('ul.ticks, ol')) [...p.children].forEach((li, i) => items.push([li, (i % 5) * 70]));
            else items.push([p, 0]);
          });
          [...el.children].filter(c => !c.matches('article')).forEach(c => items.push([c, 120]));
        }
        else items.push([el, 0]);
      });
    });
    document.querySelectorAll('footer .wrap.grid > *').forEach((c, i) => items.push([c, i * 70]));
    const fold = innerHeight * 0.92;
    const io = new IntersectionObserver(entries => entries.forEach(({ target, isIntersecting }) => {
      if (!isIntersecting) return;
      io.unobserve(target);
      target.classList.add('in');
      // hand transforms back to hover effects once the entrance is done
      setTimeout(() => { target.classList.remove('rv', 'in'); target.style.transitionDelay = ''; }, 1000 + (parseFloat(target.style.transitionDelay) || 0) * 1000);
    }), { rootMargin: '0px 0px -8% 0px' });
    items.forEach(([el, delay]) => {
      if (el.getBoundingClientRect().top < fold) return; // already on screen: leave it alone
      el.classList.add('rv');
      if (delay) el.style.transitionDelay = delay / 1000 + 's';
      io.observe(el);
    });
  }

  // reading progress, treatment pages only
  const art = document.querySelector('article.prose'), hdr = document.getElementById('hdr');
  if (art && hdr && /^\/services\/[^/]+\/$/.test(location.pathname)) {
    const bar = document.createElement('div'); bar.className = 'readbar'; bar.setAttribute('aria-hidden', 'true'); bar.innerHTML = '<i></i>';
    hdr.appendChild(bar);
    const fill = bar.firstChild; let queued = false;
    const update = () => { queued = false; const r = art.getBoundingClientRect(); const p = Math.min(1, Math.max(0, (innerHeight * 0.5 - r.top) / r.height)); fill.style.transform = `scaleX(${p})`; };
    addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(update); } }, { passive: true });
    addEventListener('resize', update); update();
  }
})();

// Cookies: the only optional cookies come from the OpenStreetMap clinic maps, so maps stay hidden until the visitor accepts.
(() => {
  const KEY = 'ed-cookie-choice';
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };
  const save = maps => { try { localStorage.setItem(KEY, JSON.stringify({ maps, at: new Date().toISOString() })); } catch {} };
  const link = '<a class="cc-a" href="/cookie-policy/">Cookie policy</a>';

  // map placeholders
  const frames = [...document.querySelectorAll('iframe[data-src]')];
  frames.forEach(f => {
    const m = /marker=([-\d.]+)%2C([-\d.]+)/.exec(f.dataset.src);
    const osm = m ? `https://www.openstreetmap.org/?mlat=${m[1]}&mlon=${m[2]}#map=17/${m[1]}/${m[2]}` : 'https://www.openstreetmap.org/';
    const g = document.createElement('div'); g.className = 'mapgate';
    g.innerHTML = `<div><span class="pin" aria-hidden="true"><i></i></span><p>The map comes from OpenStreetMap, which may set cookies.</p><button type="button" class="btn btn-navy">Show map</button><br><a class="cc-a" href="${osm}" target="_blank" rel="noopener">Open in OpenStreetMap</a></div>`;
    g.querySelector('button').addEventListener('click', () => choose(true));
    f.after(g);
  });
  const apply = c => frames.forEach(f => {
    const on = !!c?.maps;
    if (on && f.getAttribute('src') !== f.dataset.src) f.src = f.dataset.src;
    if (!on && f.hasAttribute('src')) f.src = 'about:blank';
    f.nextElementSibling.hidden = on;
  });

  // notice
  let box = null;
  const hide = () => { if (!box) return; const b = box; box = null; b.classList.remove('show'); setTimeout(() => b.remove(), 450); };
  const show = () => {
    if (box) return;
    box = document.createElement('div'); box.className = 'cc'; box.setAttribute('role', 'region'); box.setAttribute('aria-label', 'Cookie choices');
    box.innerHTML = `<p class="cc-t" style="margin:0"><span class="cc-ic" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 1 0 10 10 4 4 0 0 1-5-5 4 4 0 0 1-5-5zm-4 9a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zm3 5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zm5-1a1 1 0 1 1 0 2 1 1 0 0 1 0-2zM9 6a1 1 0 1 1 0 2 1 1 0 0 1 0-2z"/></svg></span>Cookies on this site</p>
      <p>We don’t use tracking or advertising cookies. The only optional ones come from our clinic maps (OpenStreetMap). ${link}</p>
      <div class="cc-row"><button type="button" class="btn btn-navy" data-cc="1">Accept</button><button type="button" class="btn btn-line" data-cc="0">Reject</button></div>`;
    box.addEventListener('click', e => { const b = e.target.closest('[data-cc]'); if (b) choose(b.dataset.cc === '1'); });
    document.body.appendChild(box);
    requestAnimationFrame(() => requestAnimationFrame(() => box?.classList.add('show')));
  };
  const choose = maps => { save(maps); apply({ maps }); hide(); };

  document.addEventListener('click', e => { if (e.target.closest('[data-cookie-settings]')) { show(); box.querySelector('[data-cc]').focus({ preventScroll: true }); } });
  const c = read();
  apply(c);
  if (!c) setTimeout(show, 700);
})();

// Count-up: numbers in [data-count] (e.g. "50+ years") count up once when they come into view.
(() => {
  const els = [...document.querySelectorAll('[data-count]')];
  if (!els.length || matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  const run = el => {
    const text = el.textContent, m = /\d+/.exec(text); if (!m) return;
    const end = +m[0], before = text.slice(0, m.index), after = text.slice(m.index + m[0].length), t0 = performance.now(), dur = 1400;
    el.setAttribute('aria-label', text);
    const step = now => { const p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3); el.textContent = before + Math.round(end * e) + after; if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  };
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); run(e.target); } }), { threshold: 0.6 });
  els.forEach(el => io.observe(el));
})();
