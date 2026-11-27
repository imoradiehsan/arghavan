/* Mehre Arghavan Clinic — interactions & motion */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Header: stays fixed in place; only gains a solid glass background after scrolling */
  const header = $('.site-header');
  let scrolled = null;
  const onScroll = () => {
    const s = scrollY > 30;
    if (s !== scrolled) { scrolled = s; header.classList.toggle('scrolled', s); }
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* Mobile drawer */
  const drawer = $('.drawer');
  const setDrawer = open => {
    drawer.classList.toggle('open', open);
    document.body.classList.toggle('menu-open', open);
    document.body.style.overflow = open ? 'hidden' : '';
  };
  $$('[data-menu-open]').forEach(b => b.addEventListener('click', () => setDrawer(true)));
  $$('[data-menu-close]').forEach(b => b.addEventListener('click', () => setDrawer(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape') { setDrawer(false); dial && dial.classList.remove('open'); } });

  /* Floating contact dial */
  const dial = $('.dial');
  if (dial) {
    $('.main', dial).addEventListener('click', () => dial.classList.toggle('open'));
    document.addEventListener('click', e => { if (!dial.contains(e.target)) dial.classList.remove('open'); });
  }

  /* Reveal on scroll (staggered inside groups) */
  $$('[data-stagger]').forEach(g => $$('.reveal', g).forEach((el, i) => el.style.setProperty('--i', i % 8)));
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { threshold: .12, rootMargin: '0px 0px -40px 0px' });
    $$('.reveal').forEach(el => io.observe(el));
  } else $$('.reveal').forEach(el => el.classList.add('in'));

  /* Animated counters (Persian digits) */
  const fa = n => String(n).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);
  const cio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target, to = +el.dataset.count, suf = el.dataset.suffix || '';
    const t0 = performance.now(), dur = 1600;
    const tick = t => {
      const p = Math.min(1, (t - t0) / dur), v = Math.round(to * (1 - Math.pow(1 - p, 3)));
      el.textContent = fa(v) + suf;
      if (p < 1) requestAnimationFrame(tick);
    };
    reduce ? (el.textContent = fa(to) + suf) : requestAnimationFrame(tick);
    cio.unobserve(el);
  }), { threshold: .5 });
  $$('[data-count]').forEach(el => cio.observe(el));

  /* Hero parallax (pointer) */
  const stage = $('.stage');
  if (stage && !reduce && matchMedia('(pointer:fine)').matches) {
    const hero = stage.closest('section');
    hero.addEventListener('pointermove', e => {
      const r = hero.getBoundingClientRect();
      stage.style.setProperty('--px', ((e.clientX - r.left) / r.width - .5) * 2);
      stage.style.setProperty('--py', ((e.clientY - r.top) / r.height - .5) * 2);
    });
    hero.addEventListener('pointerleave', () => { stage.style.setProperty('--px', 0); stage.style.setProperty('--py', 0); });
  }

  /* Spotlight that follows the cursor on glass cards */
  $$('.spot').forEach(el => el.addEventListener('pointermove', e => {
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', e.clientX - r.left + 'px');
    el.style.setProperty('--my', e.clientY - r.top + 'px');
  }));

  /* Category filters (services & gallery) */
  $$('[data-filter-group]').forEach(group => {
    const target = $(group.dataset.filterGroup);
    $$('button', group).forEach(btn => btn.addEventListener('click', () => {
      $$('button', group).forEach(b => b.classList.toggle('on', b === btn));
      const f = btn.dataset.filter;
      $$('[data-cat]', target).forEach((card, i) => {
        const show = f === 'all' || card.dataset.cat === f;
        card.classList.toggle('hidden', !show);
        card.classList.remove('pop');
        if (show) { card.style.animationDelay = (i % 8) * 50 + 'ms'; void card.offsetWidth; card.classList.add('pop', 'in'); }
      });
    }));
  });

  /* Before / after sliders */
  $$('.ba input[type=range]').forEach(r => {
    const cmp = r.closest('.cmp');
    const set = () => cmp.style.setProperty('--pos', r.value + '%');
    r.addEventListener('input', set); set();
  });

  /* Soft page transition for internal links */
  if (!reduce) $$('a[href]').forEach(a => {
    const href = a.getAttribute('href');
    if (!href || href.startsWith('#') || a.target === '_blank' || /^(tel:|mailto:|https?:)/.test(href)) return;
    a.addEventListener('click', e => {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      document.body.classList.add('leaving');
      setTimeout(() => (location.href = a.href), 280);
    });
  });
  addEventListener('pageshow', () => document.body.classList.remove('leaving'));

  /* Year */
  $$('[data-year]').forEach(el => el.textContent = fa(new Intl.DateTimeFormat('fa-IR-u-nu-latn', { year: 'numeric' }).format(new Date())));
})();
