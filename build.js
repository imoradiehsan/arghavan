// Static site generator for Mehre Arghavan Clinic.
// Usage:  node build.js     → writes every .html page + IMAGES.md
// Edit contact info in `site` below, service texts in src/services.js.
const fs = require('fs');
const path = require('path');
const { categories, services } = require('./src/services');

/* ============ Site settings (edit here) ============ */
const site = {
  name: 'مجموعه زیبایی مهرارغوان',
  short: 'مهرارغوان',
  en: 'MEHRE ARGHAVAN',
  phones: ['0991 474 7843', '0991 474 7293'],
  instagram: 'Mehr.Arghavan',
  whatsapp: '989914747843',          // شمارهٔ واتساپ با کد کشور، بدون صفر و + — در صورت نداشتن واتساپ خالی بگذارید: ''
  website: 'mehrarghavanclinic.com',
  address: 'تهران، خیابان بهبودی، کوچه زینلیان، پلاک ۴',
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('تهران، خیابان بهبودی، کوچه زینلیان'),
  hours: [['شنبه تا چهارشنبه', '۱۰:۰۰ تا ۲۰:۰۰'], ['پنجشنبه', '۱۰:۰۰ تا ۱۶:۰۰'], ['جمعه و تعطیلات رسمی', 'تعطیل', true]],
};
const tel = p => 'tel:+98' + p.replace(/\s/g, '').replace(/^0/, '');
const igUrl = 'https://instagram.com/' + site.instagram;
const igDm = 'https://ig.me/m/' + site.instagram;
const waUrl = site.whatsapp ? 'https://wa.me/' + site.whatsapp : '';
const fa = s => String(s).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);
const catTitle = id => categories.find(c => c.id === id).title;
const bySlug = Object.fromEntries(services.map(s => [s.slug, s]));

/* ============ Icons ============ */
const UI = {
  phone: '<path fill="currentColor" stroke="none" d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1l-2.3 2.2z"/>',
  insta: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1.2" fill="currentColor" stroke="none"/>',
  whatsapp: '<path fill="currentColor" stroke="none" d="M12 2a10 10 0 0 0-8.7 15l-1.3 5 5.1-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3a.5.5 0 0 0 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.1 5.1 0 0 0 1.1 2.7 11.6 11.6 0 0 0 4.4 3.9c1.6.7 2.3.8 3.1.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .2-1.2c-.1-.1-.3-.2-.5-.3z"/>',
  web: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/>',
  pin: '<path fill="currentColor" stroke="none" d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  arrow: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  chevDown: '<path d="M6 9l6 6 6-6"/>',
  chevLeft: '<path d="M15 6l-6 6 6 6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  spark: '<path fill="currentColor" stroke="none" d="M12 0c.6 6.4 5.6 11.4 12 12-6.4.6-11.4 5.6-12 12-.6-6.4-5.6-11.4-12-12C6.4 11.4 11.4 6.4 12 0z"/>',
  shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
  heart: '<path d="M12 20s-7-4.4-9-9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c-2 4.6-9 9-9 9z"/>',
  award: '<circle cx="12" cy="9" r="6"/><path d="M8.5 14L7 22l5-3 5 3-1.5-8"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
  leaf: '<path d="M5 19C5 10 11 4 20 4c0 9-6 15-15 15z"/><path d="M5 19l8-8"/>',
  camera: '<path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13.5" r="3.5"/>',
  menu: '<path d="M4 7h16M4 12h16M10 17h10"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  msg: '<path d="M4 5h16v11H8l-4 4z"/><path d="M8 10h8M8 13h5"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5"/>',
  layers: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
  hourglass: '<path d="M6 3h12M6 21h12M7 3c0 5 10 5 10 9s-10 4-10 9M17 3c0 5-10 5-10 9"/>',
  repeat: '<path d="M4 12a8 8 0 0 1 14-5l2 2M20 12a8 8 0 0 1-14 5l-2-2"/><path d="M20 4v5h-5M4 20v-5h5"/>',
  bandage: '<rect x="2" y="8" width="20" height="8" rx="4" transform="rotate(-45 12 12)"/><path d="M10 10h.01M14 14h.01M10 14h.01M14 10h.01"/>',
};
const ic = (n, cls = '') => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${UI[n]}</svg>`;

const SVC = {
  face: '<circle cx="24" cy="22" r="13"/><path d="M19 20h.01M29 20h.01" stroke-width="3.2"/><path d="M19 27c3 3 7 3 10 0"/><path d="M14 37c3 4 6.5 6 10 6s7-2 10-6"/><path fill="currentColor" stroke="none" d="M40 4l1.2 3 3 1.2-3 1.2L40 12.4l-1.2-3-3-1.2 3-1.2z"/>',
  syringe: '<path d="M34 6l8 8M38 10l-6 6M30 12l6 6"/><path d="M33 15L16 32l-4-4 17-17z"/><path d="M14 30l-6 6M8 36l4 4M6 42l3-3"/><path d="M21 23l3 3M25 19l3 3"/>',
  contour: '<path d="M24 6c-9 0-14 7-14 16 0 10 6 18 14 20 8-2 14-10 14-20 0-9-5-16-14-16z"/><path d="M15 25c3 2 5 6 6 10M33 25c-3 2-5 6-6 10" stroke-dasharray="2 3"/><path fill="currentColor" stroke="none" d="M40 4l1.2 3 3 1.2-3 1.2L40 12.4l-1.2-3-3-1.2 3-1.2z"/>',
  lips: '<path d="M4 24c6-6 10-9 14-9 3 0 4 2 6 2s3-2 6-2c4 0 8 3 14 9-6 7-12 10-20 10S10 31 4 24z"/><path d="M4 24c8 1 14 2 20 2s12-1 20-2"/>',
  lift: '<path d="M24 10c-8 0-12 6-12 14 0 9 5 16 12 18 7-2 12-9 12-18 0-8-4-14-12-14z"/><path d="M5 32V14M2 17l3-3 3 3M43 32V14M40 17l3-3 3 3"/><path d="M20 30c2.5 2 5.5 2 8 0"/>',
  waves: '<rect x="15" y="4" width="18" height="10" rx="4"/><path d="M8 24c4-4 8-4 12 0s8 4 12 0 6-3 8-2M8 32c4-4 8-4 12 0s8 4 12 0 6-3 8-2M8 40c4-4 8-4 12 0s8 4 12 0 6-3 8-2"/>',
  laser: '<rect x="17" y="3" width="14" height="14" rx="4"/><path d="M24 17v13"/><path d="M24 36v8M18 34l-5 5M30 34l5 5M16 30h-6M32 30h6"/><circle cx="24" cy="33" r="2" fill="currentColor"/>',
  drops: '<path d="M22 6s-10 12-10 19a10 10 0 0 0 20 0C32 18 22 6 22 6z"/><path d="M17 26a5 5 0 0 0 5 5"/><path d="M38 26s-4 5-4 8a4 4 0 0 0 8 0c0-3-4-8-4-8z"/>',
  hair: '<path d="M8 42c0-18 7-32 16-32s16 14 16 32"/><path d="M17 42c0-11 2-21 7-26M31 42c0-11-2-21-7-26M24 42V20"/>',
  mole: '<circle cx="24" cy="24" r="16" stroke-dasharray="3 4"/><circle cx="24" cy="24" r="5" fill="currentColor"/><path d="M37 11l5-5M40 14h4M34 8V4"/>',
  eye: '<path d="M4 27c6-8 12-12 20-12s14 4 20 12c-6 8-12 12-20 12S10 35 4 27z"/><circle cx="24" cy="27" r="6"/><path d="M10 16l-3-4M18 12l-1-5M30 12l1-5M38 16l3-4"/>',
  chin: '<path d="M20 4c-2 6 0 10 4 12l-4 6 4 2-2 4 4 2c-2 4-1 8 4 9h6"/><path d="M30 39c-2 3-3 5-4 7"/><path d="M38 20c3 5 3 11 0 16" stroke-dasharray="2 3"/>',
  body: '<path d="M16 6c2 8 2 14-2 18s-4 12 0 18M32 6c-2 8-2 14 2 18s4 12 0 18"/><path d="M21 20l-3 3 3 3M27 20l3 3-3 3"/>',
  needle: '<path d="M10 38L34 14M34 14l5-5"/><circle cx="41" cy="7" r="2"/><path d="M7 41l3-3"/><path d="M15 20c-4-2-6-6-4-10 4 0 7 3 7 7M30 38c2 4 6 6 10 4 0-4-3-7-7-7"/>',
};
const sic = n => `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SVC[n]}</svg>`;

/* ============ Helpers ============ */
let P = ''; // relative prefix to site root for the page being rendered
const images = new Map(); // file -> {label,size,pages:Set}
let currentPage = '';
const reg = (file, label, size) => {
  if (!images.has(file)) images.set(file, { label, size, pages: new Set() });
  images.get(file).pages.add(currentPage);
};
const media = (file, label, size, ar = '4/3', cls = '', eager = false) => {
  reg(file, label, size);
  return `<div class="media ${cls}" style="--ar:${ar}"><img src="${P}assets/img/${file}" alt="${label}"${eager ? '' : ' loading="lazy"'} onerror="this.parentNode.classList.add('is-empty')"><div class="ph">${ic('camera')}<b>${label}</b><code>assets/img/${file}</code><span>ابعاد پیشنهادی: ${size}</span></div></div>`;
};
const checks = (arr, cls = '') => `<ul class="checks ${cls}">${arr.map(t => `<li><svg viewBox="0 0 24 24"><use href="#i-check"/></svg>${t}</li>`).join('')}</ul>`;
const crumbs = arr => `<nav class="crumbs" aria-label="مسیر">${arr.map(([t, h], i) => (i ? ic('chevLeft') : '') + (h ? `<a href="${h}">${t}</a>` : `<span>${t}</span>`)).join('')}</nav>`;
const faqList = items => `<div class="faq" data-stagger>${items.map(([q, a], i) => `<details class="glass reveal"${i === 0 ? ' open' : ''}><summary>${q}<i>${ic('plus')}</i></summary><div class="ans">${a}</div></details>`).join('')}</div>`;

const contactLines = () => [
  `<a class="contact-line glass-dark" href="${tel(site.phones[0])}"><span class="ci">${ic('phone')}</span><span><small>تماس تلفنی</small><b class="ltr">${site.phones[0]}</b></span>${ic('arrow', 'go')}</a>`,
  `<a class="contact-line glass-dark" href="${tel(site.phones[1])}"><span class="ci">${ic('phone')}</span><span><small>خط دوم</small><b class="ltr">${site.phones[1]}</b></span>${ic('arrow', 'go')}</a>`,
  `<a class="contact-line glass-dark" href="${igDm}" target="_blank" rel="noopener"><span class="ci">${ic('insta')}</span><span><small>پیام در دایرکت اینستاگرام</small><b class="ltr">@${site.instagram}</b></span>${ic('arrow', 'go')}</a>`,
  waUrl ? `<a class="contact-line glass-dark" href="${waUrl}" target="_blank" rel="noopener"><span class="ci">${ic('whatsapp')}</span><span><small>پیام در واتساپ</small><b>ارسال پیام</b></span>${ic('arrow', 'go')}</a>` : '',
].join('');

const ctaBand = (title = 'برای مشاوره و هماهنگی با ما در تماس باشید', text = 'کافی است تماس بگیرید یا در اینستاگرام پیام دهید. همکاران ما سؤالات شما را پاسخ می‌دهند و زمان مراجعهٔ حضوری را با شما هماهنگ می‌کنند.') => `
<section class="cta-sec"><div class="container">
  <div class="plum-panel cta-band on-dark reveal zoom">
    <span class="orb a"></span><span class="orb b"></span>
    <div style="position:relative;z-index:2">
      <span class="kicker">مشاوره و هماهنگی</span>
      <h2>${title}</h2>
      <p>${text}</p>
    </div>
    <div class="actions">${contactLines()}</div>
  </div>
</div></section>`;

const svcCard = (s, dark = false) => `<a href="${P}services/${s.slug}.html" class="svc-card ${dark ? 'glass-dark' : 'glass'} spot reveal" data-cat="${s.cat}"><span class="tile">${sic(s.icon)}</span><span class="cat">${catTitle(s.cat)}</span><h3>${s.title}</h3><p>${s.short}</p><span class="more">مشاهده جزئیات<i>${ic('arrow')}</i></span></a>`;

const baCard = (file, title, sub, cat = '') => `<div class="ba glass reveal" data-cat="${cat}"><div class="cmp">${media(file + '-before.jpg', 'قبل — ' + title, '۸۰۰×۱۰۰۰', '4/5')}<div class="after" style="position:absolute;inset:0">${media(file + '-after.jpg', 'بعد — ' + title, '۸۰۰×۱۰۰۰', '4/5')}</div><span class="lbl b">قبل</span><span class="lbl a">بعد</span><span class="handle"></span><input type="range" min="0" max="100" value="50" aria-label="مقایسهٔ قبل و بعد ${title}"></div><div class="cap"><b>${title}</b><span>${sub}</span></div></div>`;

/* ============ Layout ============ */
const logoDefs = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<linearGradient id="gPlum" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#93336a"/><stop offset="1" stop-color="#4a0f30"/></linearGradient>
<linearGradient id="gGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f3dfb3"/><stop offset=".5" stop-color="#cfa462"/><stop offset="1" stop-color="#a1733a"/></linearGradient>
<symbol id="mark" viewBox="0 0 120 112"><path d="M14 106 L57 8" stroke="url(#gPlum)" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M55 6 L69 6 L110 106 L91 106 Z" fill="url(#gPlum)"/><path d="M60 28 C50 34 47 44 49 52 L43 59 L49 61 C47 66 50 69 53 69 C51 75 53 81 60 83 C58 91 54 98 47 104" stroke="url(#gGold)" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M60 28 C71 33 76 46 72 62" stroke="url(#gGold)" stroke-width="1.5" fill="none" stroke-linecap="round"/><path d="M74 98 C82 88 92 80 106 74" stroke="url(#gGold)" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="M90 82 C88 72 94 66 102 64 C102 73 98 80 90 82Z" fill="url(#gGold)"/><path d="M98 76 C104 70 112 70 117 74 C111 80 104 80 98 76Z" fill="url(#gGold)"/><path d="M82 90 C77 83 79 76 85 72 C88 79 87 86 82 90Z" fill="url(#gGold)"/></symbol>
<symbol id="mark-light" viewBox="0 0 120 112"><path d="M14 106 L57 8" stroke="url(#gGold)" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M55 6 L69 6 L110 106 L91 106 Z" fill="url(#gGold)"/><path d="M60 28 C50 34 47 44 49 52 L43 59 L49 61 C47 66 50 69 53 69 C51 75 53 81 60 83 C58 91 54 98 47 104" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/><path d="M60 28 C71 33 76 46 72 62" stroke="#fff" stroke-width="1.5" fill="none" stroke-linecap="round" opacity=".7"/><path d="M74 98 C82 88 92 80 106 74" stroke="#f3dfb3" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="M90 82 C88 72 94 66 102 64 C102 73 98 80 90 82Z" fill="#f3dfb3"/><path d="M98 76 C104 70 112 70 117 74 C111 80 104 80 98 76Z" fill="#f3dfb3"/><path d="M82 90 C77 83 79 76 85 72 C88 79 87 86 82 90Z" fill="#f3dfb3"/></symbol>
<symbol id="i-check" viewBox="0 0 24 24"><rect x="2" y="2" width="20" height="20" rx="6" fill="url(#gGold)"/><path d="M7 12.5l3.2 3L17 8.5" stroke="#561437" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></symbol>
</defs></svg>`;

const logo = (light = false) => `<a href="${P}index.html" class="logo" aria-label="${site.name} — صفحهٔ اصلی"><svg><use href="#${light ? 'mark-light' : 'mark'}"/></svg><span><b>${site.name}</b><small>${site.en} CLINIC</small></span></a>`;

const navItems = [
  ['home', 'خانه', 'index.html'],
  ['services', 'خدمات', 'services.html'],
  ['gallery', 'نمونه‌کارها', 'gallery.html'],
  ['about', 'درباره ما', 'about.html'],
  ['contact', 'تماس با ما', 'contact.html'],
];

function header(active) {
  const mega = `<div class="mega"><h6><span>خدمات تخصصی مهرارغوان</span><a href="${P}services.html" class="link-arrow" style="padding:0">همهٔ خدمات ${ic('arrow')}</a></h6>${services.map(s => `<a href="${P}services/${s.slug}.html"><span class="mi">${sic(s.icon)}</span><span><b>${s.title}</b><small>${catTitle(s.cat)}</small></span></a>`).join('')}</div>`;
  const nav = navItems.map(([id, t, h]) => id === 'services'
    ? `<li class="has-mega"><button class="${active === id ? 'active' : ''}" aria-haspopup="true">${t}${ic('chevDown', 'chev')}</button>${mega}</li>`
    : `<li><a href="${P}${h}" class="${active === id ? 'active' : ''}">${t}</a></li>`).join('');
  return `
<header class="site-header"><div class="container"><div class="bar">
  ${logo()}
  <ul class="nav">${nav}</ul>
  <div class="header-cta">
    <a href="${igDm}" target="_blank" rel="noopener" class="icon-btn" aria-label="پیام در اینستاگرام">${ic('insta')}</a>
    <a href="${tel(site.phones[0])}" class="btn btn-plum">${ic('phone')}<span>تماس و مشاوره</span></a>
    <button class="icon-btn menu-toggle" data-menu-open aria-label="باز کردن منو">${ic('menu')}</button>
  </div>
</div></div></header>

<div class="drawer" aria-hidden="true">
  <div class="scrim" data-menu-close></div>
  <div class="panel">
    <div class="top">${logo()}<button class="icon-btn" data-menu-close aria-label="بستن منو">${ic('close')}</button></div>
    <nav>
      ${navItems.map(([id, t, h]) => id === 'services'
        ? `<details${active === 'services' ? ' open' : ''}><summary>${t}${ic('chevDown')}</summary><div class="sub"><a href="${P}services.html"><b>همهٔ خدمات</b></a>${services.map(s => `<a href="${P}services/${s.slug}.html">${s.title}</a>`).join('')}</div></details>`
        : `<a href="${P}${h}" class="${active === id ? 'active' : ''}">${t}${ic('chevLeft')}</a>`).join('')}
    </nav>
    <div class="contact">
      <a href="${tel(site.phones[0])}" class="btn btn-plum">${ic('phone')}<span class="ltr">${site.phones[0]}</span></a>
      <a href="${igDm}" target="_blank" rel="noopener" class="btn btn-glass">${ic('insta')}پیام در اینستاگرام</a>
    </div>
  </div>
</div>`;
}

function footer() {
  return `
<footer class="site-footer"><span class="glow"></span><div class="container">
  <div class="f-top">
    <div>
      ${logo(true)}
      <p>مجموعه زیبایی مهرارغوان، ارائه‌دهندهٔ خدمات تخصصی زیبایی و جوانسازی پوست، مو، ابرو و لب با رویکردی طبیعی، علمی و ایمن.</p>
      <div class="socials">
        <a href="${igUrl}" target="_blank" rel="noopener" aria-label="اینستاگرام">${ic('insta')}</a>
        ${waUrl ? `<a href="${waUrl}" target="_blank" rel="noopener" aria-label="واتساپ">${ic('whatsapp')}</a>` : ''}
        <a href="${tel(site.phones[0])}" aria-label="تماس">${ic('phone')}</a>
      </div>
    </div>
    <div><h5>دسترسی سریع</h5><ul>${navItems.map(([, t, h]) => `<li><a href="${P}${h}">${t}</a></li>`).join('')}</ul></div>
    <div><h5>خدمات محبوب</h5><ul>${['botox', 'filler', 'lip-filler', 'hifu', 'laser-hair-removal', 'hair-transplant'].map(k => `<li><a href="${P}services/${k}.html">${bySlug[k].title}</a></li>`).join('')}</ul></div>
    <div><h5>ارتباط با ما</h5><ul>
      ${site.phones.map(p => `<li><a href="${tel(p)}" class="ltr">${p}</a></li>`).join('')}
      <li><a href="${igUrl}" target="_blank" rel="noopener" class="ltr">@${site.instagram}</a></li>
      <li>${site.address}</li>
      <li>${site.hours[0][0]}: ${site.hours[0][1]}</li>
    </ul></div>
  </div>
  <div class="f-bottom"><span>© <span data-year></span> — تمامی حقوق برای ${site.name} محفوظ است.</span><span class="en" style="letter-spacing:.22em">${site.en} CLINIC</span></div>
</div></footer>

<div class="dial">
  <button class="main" aria-label="راه‌های ارتباطی">${ic('msg', 'o')}${ic('close', 'x')}</button>
  <a class="opt" href="${tel(site.phones[0])}"><i>${ic('phone')}</i><span class="glass">تماس تلفنی</span></a>
  <a class="opt" href="${igDm}" target="_blank" rel="noopener"><i>${ic('insta')}</i><span class="glass">دایرکت اینستاگرام</span></a>
  ${waUrl ? `<a class="opt" href="${waUrl}" target="_blank" rel="noopener"><i>${ic('whatsapp')}</i><span class="glass">واتساپ</span></a>` : ''}
</div>`;
}

function layout({ title, desc, active, body }) {
  return `<!doctype html>
<html lang="fa" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${title}</title>
<meta name="description" content="${desc}">
<meta name="theme-color" content="#6e1c47">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:type" content="website">
<meta property="og:locale" content="fa_IR">
<link rel="icon" href="${P}assets/img/favicon.svg" type="image/svg+xml">
<link rel="preload" href="${P}assets/fonts/IRANYekanXVF.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@400;500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="${P}assets/css/style.css">
</head>
<body>
<div class="ambient" aria-hidden="true"><i></i><i></i><i></i></div>
${logoDefs}
${header(active)}
<main class="page-fade">
${body}
</main>
${footer()}
<script src="${P}assets/js/main.js" defer></script>
</body>
</html>
`;
}

/* ============ Pages ============ */
const featured = ['botox', 'filler', 'lip-filler', 'hifu', 'laser-hair-removal', 'skin-rejuvenation', 'mesotherapy', 'hair-transplant'];

const generalFaq = [
  ['چطور می‌توانم نوبت بگیرم؟', `نوبت‌دهی فقط به‌صورت تلفنی و از طریق پیام انجام می‌شود. با شماره‌های <span class="ltr">${site.phones[0]}</span> یا <span class="ltr">${site.phones[1]}</span> تماس بگیرید یا در اینستاگرام <span class="ltr">@${site.instagram}</span> پیام دهید.`],
  ['آیا قبل از انجام خدمات مشاوره دارید؟', 'بله؛ پیش از هر درمان، شرایط پوست، چهره و انتظارات شما بررسی می‌شود و بهترین روش با توضیح کامل مزایا و محدودیت‌ها پیشنهاد می‌گردد.'],
  ['مواد و دستگاه‌های مورد استفاده اصل هستند؟', 'در مهرارغوان از مواد دارای مجوز و برندهای معتبر و دستگاه‌های به‌روز استفاده می‌شود و اصالت مواد پیش از استفاده به شما نشان داده می‌شود.'],
  ['هزینهٔ خدمات چقدر است؟', 'هزینه به نوع خدمت، ناحیهٔ درمان و میزان مواد مصرفی بستگی دارد. برای اطلاع دقیق، با ما تماس بگیرید یا پیام دهید.'],
  ['بعد از درمان پیگیری هم انجام می‌شود؟', 'بله؛ توصیه‌های مراقبتی به شما داده می‌شود و در صورت نیاز جلسهٔ کنترل برای بررسی نتیجه در نظر گرفته می‌شود.'],
];

const pages = {};

/* ---------- Home ---------- */
pages['index.html'] = () => layout({
  title: `${site.name} | خدمات تخصصی زیبایی و جوانسازی در تهران`,
  desc: 'مجموعه زیبایی مهرارغوان — بوتاکس، فیلر، فیلر لب، هایفو، لیزر، مزوتراپی، کاشت مو و ابرو و جوانسازی پوست در تهران، خیابان بهبودی.',
  active: 'home',
  body: `
<section class="hero">
  <div class="container hero-grid">
    <div>
      <span class="kicker reveal">خدمات تخصصی زیبایی و جوانسازی</span>
      <h1><span class="line"><span>مجموعه زیبایی</span></span><span class="line"><span class="gold-text">مهرارغوان</span></span></h1>
      <div class="en brand-en reveal">${site.en}</div>
      <div class="rule reveal">CLINIC</div>
      <p class="lead reveal">زیبایی طبیعی شما، با دقت و دانش تخصصی. از مراقبت پوست و مو تا تزریقات و لیزر؛ همه در فضایی آرام، لوکس و ایمن.</p>
      <div class="tags reveal"><span>پوست</span><i></i><span>مو</span><i></i><span>ابرو</span><i></i><span>لب</span></div>
      <div class="cta-row reveal">
        <a href="${tel(site.phones[0])}" class="btn btn-plum">${ic('phone')}<span>تماس برای مشاوره</span></a>
        <a href="${igDm}" target="_blank" rel="noopener" class="btn btn-glass">${ic('insta')}پیام در اینستاگرام</a>
      </div>
      <div class="hero-meta reveal">
        <span>${ic('layers')}${fa(services.length)} خدمت تخصصی</span>
        <i></i>
        <span>${ic('pin')}تهران، خیابان بهبودی</span>
      </div>
    </div>

    <div class="stage reveal zoom">
      <span class="glow" aria-hidden="true"></span>
      <div class="model">
        <picture>
          <source srcset="assets/img/hero-model.webp" type="image/webp">
          <img src="assets/img/hero-model.png" width="1254" height="1254" alt="${site.name}" fetchpriority="high" onerror="this.closest('.model').classList.add('is-empty')">
        </picture>
        <div class="ph">${ic('user')}<b>جای عکس مدل</b><code>assets/img/hero-model.png</code><span>PNG بدون پس‌زمینه، مربعی حدود ۱۲۵۰×۱۲۵۰ پیکسل</span></div>
      </div>
      <svg class="sparkle s3" viewBox="0 0 24 24">${UI.spark}</svg>
      <div class="float glass f1"><span class="ci">${ic('award')}</span><span><b>متخصصین مجرب</b><span>با تجهیزات به‌روز</span></span></div>
      <div class="float glass f2"><span class="ci">${ic('shield')}</span><span><b>مواد اصل و مجاز</b><span>ایمنی در اولویت</span></span></div>
    </div>
  </div>
</section>

<div class="marquee" aria-hidden="true"><div class="track">${[0, 1].map(() => `<span>${services.map(s => s.title).join('</span><span>')}</span>`).join('')}</div></div>
${(reg('hero-model.png', 'عکس مدل هیرو صفحهٔ اصلی — اضافه شده ✓ (نسخهٔ WebP هم کنارش هست)', '۱۲۵۴×۱۲۵۴'), '')}

<section id="services">
  <div class="container">
    <div class="plum-panel on-dark" style="padding:80px 50px">
      <span class="orb a"></span><span class="orb b"></span>
      <div class="sec-head reveal" style="position:relative;z-index:2">
        <span class="pill-gold">خدمات تخصصی زیبایی و جوانسازی</span>
        <h2>هر آنچه برای درخشش شما لازم است</h2>
        <p>هر درمان با ارزیابی دقیق و برنامه‌ای اختصاصی برای شما انجام می‌شود. برای آشنایی بیشتر روی هر خدمت بزنید.</p>
      </div>
      <div class="svc-grid" data-stagger style="position:relative;z-index:2">${featured.map(k => svcCard(bySlug[k], true)).join('')}</div>
      <div style="text-align:center;margin-top:44px;position:relative;z-index:2" class="reveal"><a href="services.html" class="btn btn-gold">مشاهدهٔ همهٔ ${fa(services.length)} خدمت ${ic('arrow')}</a></div>
    </div>
  </div>
</section>

<section>
  <div class="container split">
    <div class="collage reveal from-right">
      ${media('home-about-1.jpg', 'فضای داخلی مجموعه', '۹۰۰×۱۱۰۰', '4/5', '', false)}
      ${media('home-about-2.jpg', 'پذیرش یا اتاق درمان', '۷۰۰×۷۰۰', '1/1', 'small')}
      <div class="badge glass"><b>${fa(services.length)}+</b><span>خدمت تخصصی</span></div>
    </div>
    <div class="copy reveal from-left">
      <span class="kicker">درباره مهرارغوان</span>
      <h2>جایی برای <span class="gold-text">زیبایی آگاهانه</span></h2>
      <p>مهرارغوان با این باور شکل گرفت که زیبایی واقعی یعنی بهترین نسخهٔ خودِ شما؛ نه شبیه شدن به دیگران. ما با تکیه بر دانش پزشکی، تجهیزات به‌روز و نگاه هنری، درمان‌هایی طراحی می‌کنیم که نتیجهٔ آن‌ها طبیعی، متناسب و ماندگار باشد.</p>
      <p>در فضایی آرام و دلنشین، از لحظهٔ مشاوره تا پایان درمان و پیگیری‌های بعدی، همراه شما هستیم.</p>
      ${checks(['مشاورهٔ تخصصی پیش از هر درمان', 'مواد اصل و دستگاه‌های به‌روز', 'رعایت کامل اصول بهداشتی و استریل', 'پیگیری و همراهی پس از درمان'], 'two')}
      <a href="about.html" class="btn btn-plum">آشنایی بیشتر با ما ${ic('arrow')}</a>
    </div>
  </div>
</section>

<section style="padding-top:0">
  <div class="container">
    <div class="sec-head reveal"><span class="kicker">چرا مهرارغوان؟</span><h2>زیبایی با اطمینان، در فضایی آرام</h2></div>
    <div class="feat-grid" data-stagger>
      ${[
        ['award', 'متخصصین مجرب', 'خدمات زیر نظر متخصصین با تجربه و آموزش‌دیده و با رعایت اصول علمی انجام می‌شود.'],
        ['shield', 'مواد و تجهیزات معتبر', 'استفاده از مواد دارای مجوز و دستگاه‌های به‌روز برای نتیجه‌ای ایمن و ماندگار.'],
        ['heart', 'نتیجهٔ طبیعی', 'هدف ما تناسب و زیبایی طبیعی است؛ بدون اغراق و متناسب با چهرهٔ شما.'],
        ['user', 'برنامهٔ اختصاصی', 'برای هر فرد، بر اساس نوع پوست، فرم چهره و خواسته‌ها، برنامهٔ جداگانه طراحی می‌شود.'],
        ['leaf', 'فضای آرام و بهداشتی', 'محیطی لوکس، آرام و استریل برای تجربه‌ای دلپذیر از هر جلسه.'],
        ['repeat', 'پیگیری پس از درمان', 'همراهی شما با توصیه‌های مراقبتی و جلسات کنترل تا رسیدن به نتیجهٔ دلخواه.'],
      ].map(([i, t, d]) => `<div class="feat glass spot reveal"><div class="fi">${ic(i)}</div><h3>${t}</h3><p>${d}</p></div>`).join('')}
    </div>
  </div>
</section>

<section style="padding-top:0">
  <div class="container">
    <div class="plum-panel on-dark" style="padding:70px 40px">
      <span class="orb a"></span><span class="orb b"></span>
      <div class="sec-head reveal" style="position:relative;z-index:2"><span class="kicker">مسیر دریافت خدمات</span><h2>از اولین تماس تا نتیجهٔ دلخواه</h2><p>نوبت‌دهی فقط به‌صورت تلفنی و پیامی انجام می‌شود تا همکاران ما بتوانند پیش از مراجعه، راهنمایی کامل به شما بدهند.</p></div>
      <div class="steps" data-stagger style="position:relative;z-index:2">
        ${[['تماس یا پیام', 'با ما تماس بگیرید یا در اینستاگرام پیام دهید.'], ['مشاورهٔ حضوری', 'بررسی شرایط و انتخاب روش مناسب.'], ['انجام درمان', 'در محیطی امن با مواد و تجهیزات استاندارد.'], ['مراقبت و پیگیری', 'توصیه‌های پس از درمان و جلسهٔ کنترل.']].map(([t, d], i) => `<div class="step reveal"><div class="dot glass-dark">${fa(i + 1)}</div><h4>${t}</h4><p>${d}</p></div>`).join('')}
      </div>
    </div>
  </div>
</section>

<section style="padding-top:0">
  <div class="container">
    <div class="sec-head reveal"><span class="kicker">نمونه‌کارها</span><h2>تفاوت را ببینید</h2><p>دستگیره را بکشید تا نتیجهٔ قبل و بعد را مقایسه کنید.</p></div>
    <div class="ba-grid" data-stagger>
      ${baCard('ba-lip', 'فیلر لب', 'حجم‌دهی طبیعی')}
      ${baCard('ba-botox', 'بوتاکس پیشانی', 'رفع خطوط')}
      ${baCard('ba-contour', 'کانتورینگ صورت', 'تعریف خط فک')}
    </div>
    <div style="text-align:center;margin-top:40px" class="reveal"><a href="gallery.html" class="btn btn-glass">مشاهدهٔ همهٔ نمونه‌کارها ${ic('arrow')}</a></div>
  </div>
</section>

<section style="padding-top:0">
  <div class="container">
    <div class="sec-head reveal"><span class="kicker">پرسش‌های متداول</span><h2>سؤالی دارید؟</h2></div>
    ${faqList(generalFaq)}
  </div>
</section>
${ctaBand()}`,
});

/* ---------- Services index ---------- */
pages['services.html'] = () => layout({
  title: `خدمات | ${site.name}`,
  desc: 'فهرست کامل خدمات زیبایی مجموعه مهرارغوان: تزریقات زیبایی، لیزر، جوانسازی پوست، مو و ابرو، جراحی‌های سرپایی و فرم‌دهی بدن.',
  active: 'services',
  body: `
<section class="page-hero center">
  <div class="container">
    ${crumbs([['خانه', 'index.html'], ['خدمات']])}
    <span class="kicker reveal">${fa(services.length)} خدمت در ${fa(categories.length)} حوزه</span>
    <h1 class="reveal">خدمات تخصصی <span class="gold-text">زیبایی و جوانسازی</span></h1>
    <p class="tagline reveal">از مراقبت پوست تا تزریقات و لیزر؛ خدمت مورد نظر خود را انتخاب کنید و با جزئیات، مراحل و مراقبت‌های آن آشنا شوید.</p>
  </div>
</section>
<section style="padding-top:0">
  <div class="container">
    <div class="filters reveal" data-filter-group="#svcGrid">
      <button class="on" data-filter="all">همه</button>
      ${categories.map(c => `<button data-filter="${c.id}">${c.title}</button>`).join('')}
    </div>
    <div class="svc-grid" id="svcGrid" data-stagger>${services.map(s => svcCard(s)).join('')}</div>
  </div>
</section>
${ctaBand('نمی‌دانید کدام خدمت برای شما مناسب است؟', 'نگران نباشید؛ با ما تماس بگیرید یا پیام دهید تا پس از شنیدن خواستهٔ شما، بهترین گزینه را برای مشاورهٔ حضوری پیشنهاد کنیم.')}`,
});

/* ---------- Service detail ---------- */
function servicePage(s) {
  const factIcons = ['clock', 'repeat', 'bandage', 'hourglass'];
  const factLabels = ['مدت هر جلسه', 'تعداد جلسات', 'دورهٔ نقاهت', 'ماندگاری'];
  return layout({
    title: `${s.title} | ${site.name}`,
    desc: `${s.title} در ${site.name}: ${s.short}. آشنایی با مزایا، مراحل، مراقبت‌ها و پرسش‌های متداول.`,
    active: 'services',
    body: `
<section class="page-hero">
  <div class="container ph-grid">
    <div class="copy">
      ${crumbs([['خانه', '../index.html'], ['خدمات', '../services.html'], [s.title]])}
      <span class="kicker reveal">${catTitle(s.cat)}</span>
      <h1 class="reveal">${s.title}</h1>
      <p class="tagline reveal">${s.tagline}</p>
      <div class="cta-row reveal">
        <a href="${tel(site.phones[0])}" class="btn btn-plum">${ic('phone')}<span>تماس برای مشاوره</span></a>
        <a href="${igDm}" target="_blank" rel="noopener" class="btn btn-glass">${ic('insta')}پرسش در دایرکت</a>
      </div>
    </div>
    <div class="card-frame reveal zoom">
      ${media(`services/${s.slug}-hero.jpg`, `تصویر اصلی ${s.title}`, '۱۲۰۰×۱۰۰۰', '6/5', '', true)}
      <svg class="sparkle s1" viewBox="0 0 24 24">${UI.spark}</svg>
    </div>
  </div>
  <div class="container"><div class="facts" data-stagger style="margin-top:50px">
    ${s.facts.map((f, i) => `<div class="fact glass reveal"><span class="ci">${ic(factIcons[i])}</span><span><small>${factLabels[i]}</small><b>${f}</b></span></div>`).join('')}
  </div></div>
</section>

<section style="padding-top:20px">
  <div class="container split">
    <div class="prose reveal from-right">
      <span class="kicker">${s.title} چیست؟</span>
      <h2>آشنایی با ${s.title}</h2>
      ${s.intro.map(p => `<p>${p}</p>`).join('')}
    </div>
    <div class="reveal from-left">${media(`services/${s.slug}-1.jpg`, `تصویر توضیحی ${s.title}`, '۱۰۰۰×۸۰۰', '5/4')}</div>
  </div>
</section>

<section style="padding-top:0">
  <div class="container">
    <div class="sec-head reveal"><span class="kicker">مزایا</span><h2>چرا ${s.title}؟</h2></div>
    <div class="feat-grid" data-stagger style="grid-template-columns:repeat(auto-fit,minmax(240px,1fr))">
      ${s.benefits.map(([t, d], i) => `<div class="feat glass spot reveal"><div class="num">0${i + 1}</div><h3>${t}</h3><p>${d}</p></div>`).join('')}
    </div>
  </div>
</section>

<section style="padding-top:0">
  <div class="container split">
    <div class="reveal from-right">${media(`services/${s.slug}-2.jpg`, `تصویر دوم ${s.title}`, '۱۰۰۰×۱۰۰۰', '1/1')}</div>
    <div class="copy reveal from-left">
      <span class="kicker">مناسب چه کسانی است؟</span>
      <h2>${s.title} برای شما مناسب است اگر…</h2>
      ${checks(s.suitable)}
      <div class="note glass">${ic('info')}<span>تشخیص نهایی مناسب بودن این روش برای شما، در جلسهٔ مشاورهٔ حضوری و پس از معاینه انجام می‌شود.</span></div>
    </div>
  </div>
</section>

<section style="padding-top:0">
  <div class="container">
    <div class="sec-head reveal"><span class="kicker">مراحل انجام</span><h2>${s.title} چگونه انجام می‌شود؟</h2></div>
    <div class="steps" data-stagger>
      ${s.steps.map(([t, d], i) => `<div class="step reveal"><div class="dot glass">${fa(i + 1)}</div><h4>${t}</h4><p>${d}</p></div>`).join('')}
    </div>
  </div>
</section>

<section style="padding-top:0">
  <div class="container">
    <div class="plum-panel care-panel on-dark reveal">
      <span class="orb a"></span><span class="orb b"></span>
      <div class="care-grid">
        <div>
          <span class="kicker">مراقبت‌های پس از درمان</span>
          <h2 style="font-size:clamp(1.6rem,3vw,2.2rem);margin-bottom:12px">برای بهترین نتیجه</h2>
          <p>رعایت این نکات به ماندگاری نتیجه و بهبود سریع‌تر کمک می‌کند. توصیه‌های اختصاصی در پایان جلسه به شما گفته می‌شود.</p>
          ${checks(s.care)}
        </div>
        ${baCard(`services/${s.slug}-ba`, s.title, 'قبل و بعد')}
      </div>
    </div>
  </div>
</section>

<section style="padding-top:0">
  <div class="container">
    <div class="sec-head reveal"><span class="kicker">پرسش‌های متداول</span><h2>سؤالات رایج دربارهٔ ${s.title}</h2></div>
    ${faqList(s.faq)}
    <div class="note glass reveal" style="max-width:860px;margin:24px auto 0">${ic('info')}<span>اطلاعات این صفحه جنبهٔ آموزشی دارد و جایگزین معاینه و مشاورهٔ پزشکی نیست. نتایج درمان در افراد مختلف متفاوت است.</span></div>
  </div>
</section>

${ctaBand(`برای ${s.title} با ما مشورت کنید`)}

<section style="padding-top:0">
  <div class="container">
    <div class="sec-head reveal"><span class="kicker">خدمات مرتبط</span><h2>شاید به این‌ها هم علاقه داشته باشید</h2></div>
    <div class="related svc-grid" data-stagger>${s.related.map(k => svcCard(bySlug[k])).join('')}</div>
  </div>
</section>`,
  });
}

/* ---------- About ---------- */
pages['about.html'] = () => layout({
  title: `درباره ما | ${site.name}`,
  desc: 'آشنایی با مجموعه زیبایی مهرارغوان، داستان، ارزش‌ها، تیم و فضای مجموعه.',
  active: 'about',
  body: `
<section class="page-hero">
  <div class="container ph-grid">
    <div class="copy">
      ${crumbs([['خانه', 'index.html'], ['درباره ما']])}
      <span class="kicker reveal">درباره مهرارغوان</span>
      <h1 class="reveal">زیبایی، با <span class="gold-text">مهر</span> و دانش</h1>
      <p class="tagline reveal">مهرارغوان مجموعه‌ای تخصصی در حوزهٔ زیبایی و جوانسازی است که با تکیه بر دانش پزشکی و نگاهی هنری، به شما کمک می‌کند بهترین نسخهٔ خودتان باشید.</p>
      <div class="cta-row reveal"><a href="contact.html" class="btn btn-plum">${ic('phone')}راه‌های ارتباطی</a><a href="services.html" class="btn btn-glass">خدمات ما</a></div>
    </div>
    <div class="card-frame reveal zoom">${media('about-hero.jpg', 'عکس فضای مجموعه یا تیم', '۱۲۰۰×۱۰۰۰', '6/5', '', true)}<svg class="sparkle s1" viewBox="0 0 24 24">${UI.spark}</svg></div>
  </div>
</section>

<section style="padding-top:20px">
  <div class="container split">
    <div class="collage reveal from-right">
      ${media('about-story-1.jpg', 'عکس پذیرش یا لابی', '۹۰۰×۱۱۰۰', '4/5')}
      ${media('about-story-2.jpg', 'عکس اتاق درمان', '۷۰۰×۷۰۰', '1/1', 'small')}
      <div class="badge glass"><b>${fa(categories.length)}</b><span>حوزهٔ تخصصی</span></div>
    </div>
    <div class="prose reveal from-left">
      <span class="kicker">داستان ما</span>
      <h2>از یک باور ساده شروع شد</h2>
      <p>ما باور داریم زیبایی واقعی از سلامت و اعتمادبه‌نفس می‌آید. مهرارغوان با همین نگاه شکل گرفت: مجموعه‌ای که در آن هر مراجعه‌کننده با دقت شنیده شود، شرایطش با حوصله بررسی شود و درمانی دریافت کند که برای خودِ او طراحی شده است.</p>
      <p>نام «مهرارغوان» ترکیبی از «مهر» به معنای محبت و توجه، و «ارغوان» رنگ اصالت و شکوه است؛ دو ویژگی‌ای که می‌خواهیم در تمام تجربهٔ شما از مجموعه حس شود؛ از اولین تماس تا آخرین جلسهٔ پیگیری.</p>
      <p>امروز در مهرارغوان، خدمات متنوعی از جوانسازی پوست و تزریقات زیبایی تا لیزر، کاشت مو و ابرو و فرم‌دهی بدن ارائه می‌شود؛ همه با یک هدف مشترک: نتیجه‌ای طبیعی، ایمن و ماندگار.</p>
    </div>
  </div>
</section>

<section style="padding-top:0">
  <div class="container">
    <div class="plum-panel on-dark" style="padding:70px 40px">
      <span class="orb a"></span><span class="orb b"></span>
      <div class="sec-head reveal" style="position:relative;z-index:2"><span class="kicker">ارزش‌های ما</span><h2>آنچه ما را متفاوت می‌کند</h2></div>
      <div class="feat-grid" data-stagger style="position:relative;z-index:2">
        ${[
          ['heart', 'احترام به طبیعت چهره', 'ما چهرهٔ شما را تغییر نمی‌دهیم؛ زیبایی‌های آن را برجسته می‌کنیم.'],
          ['shield', 'ایمنی بی‌تعارف', 'رعایت کامل اصول بهداشتی و استفاده از مواد و دستگاه‌های معتبر.'],
          ['msg', 'صداقت در مشاوره', 'اگر روشی برای شما مناسب نباشد، صادقانه می‌گوییم.'],
          ['award', 'یادگیری مداوم', 'به‌روز ماندن با جدیدترین روش‌ها و استانداردهای جهانی.'],
          ['user', 'توجه به جزئیات', 'هر جزء از تجربهٔ شما، از پذیرش تا مراقبت، برای ما مهم است.'],
          ['repeat', 'همراهی ماندگار', 'رابطهٔ ما با پایان جلسه تمام نمی‌شود؛ پیگیری بخشی از درمان است.'],
        ].map(([i, t, d]) => `<div class="feat glass-dark spot reveal"><div class="fi">${ic(i)}</div><h3>${t}</h3><p>${d}</p></div>`).join('')}
      </div>
    </div>
  </div>
</section>

<section style="padding-top:0">
  <div class="container">
    <div class="sec-head reveal"><span class="kicker">تیم ما</span><h2>متخصصینی که کنار شما هستند</h2><p>عکس و نام اعضای تیم را جایگزین کنید.</p></div>
    <div class="team" data-stagger>
      ${[1, 2, 3].map(n => `<div class="member glass reveal">${media(`team-${n}.jpg`, `عکس عضو تیم ${fa(n)}`, '۸۰۰×۱۰۰۰', '4/5')}<b>نام و نام خانوادگی</b><span>سمت / تخصص</span></div>`).join('')}
    </div>
  </div>
</section>

<section style="padding-top:0">
  <div class="container">
    <div class="sec-head reveal"><span class="kicker">فضای مجموعه</span><h2>جایی آرام برای مراقبت از خودتان</h2></div>
    <div class="ba-grid" data-stagger style="grid-template-columns:repeat(auto-fit,minmax(240px,1fr))">
      ${[1, 2, 3, 4].map(n => `<div class="reveal">${media(`space-${n}.jpg`, `عکس فضای مجموعه ${fa(n)}`, '۹۰۰×۹۰۰', '1/1')}</div>`).join('')}
    </div>
  </div>
</section>

<section style="padding-top:0">
  <div class="container">
    <div class="sec-head reveal"><span class="kicker">مجوزها و گواهی‌ها</span><h2>اعتماد شما، سرمایهٔ ماست</h2></div>
    <div class="team" data-stagger>
      ${[1, 2, 3].map(n => `<div class="member glass reveal">${media(`license-${n}.jpg`, `تصویر مجوز یا گواهی ${fa(n)}`, '۸۰۰×۶۰۰', '4/3')}<b>عنوان مجوز / گواهی</b></div>`).join('')}
    </div>
  </div>
</section>
${ctaBand()}`,
});

/* ---------- Contact ---------- */
pages['contact.html'] = () => layout({
  title: `تماس با ما | ${site.name}`,
  desc: `راه‌های ارتباط با مجموعه زیبایی مهرارغوان: ${site.phones.join(' و ')}، اینستاگرام @${site.instagram}، آدرس: ${site.address}.`,
  active: 'contact',
  body: `
<section class="page-hero center">
  <div class="container">
    ${crumbs([['خانه', 'index.html'], ['تماس با ما']])}
    <span class="kicker reveal">در خدمت شما هستیم</span>
    <h1 class="reveal">تماس با <span class="gold-text">مهرارغوان</span></h1>
    <p class="tagline reveal">برای مشاوره، دریافت اطلاعات و هماهنگی زمان مراجعه، تماس بگیرید یا در اینستاگرام پیام دهید. نوبت‌دهی فقط به‌صورت تلفنی و پیامی انجام می‌شود.</p>
  </div>
</section>

<section style="padding-top:0">
  <div class="container">
    <div class="contact-cards" data-stagger>
      <div class="c-card glass spot reveal"><span class="ci">${ic('phone')}</span><h3>تماس تلفنی</h3><p>سریع‌ترین راه برای مشاوره و هماهنگی.</p><a class="val ltr" href="${tel(site.phones[0])}">${site.phones[0]}</a><a href="${tel(site.phones[0])}" class="btn btn-plum btn-sm">${ic('phone')}تماس</a></div>
      <div class="c-card glass spot reveal"><span class="ci">${ic('phone')}</span><h3>خط دوم</h3><p>در صورت اشغال بودن خط اول.</p><a class="val ltr" href="${tel(site.phones[1])}">${site.phones[1]}</a><a href="${tel(site.phones[1])}" class="btn btn-plum btn-sm">${ic('phone')}تماس</a></div>
      <div class="c-card glass spot reveal"><span class="ci">${ic('insta')}</span><h3>اینستاگرام</h3><p>نمونه‌کارها را ببینید و در دایرکت پیام دهید.</p><a class="val ltr" href="${igUrl}" target="_blank" rel="noopener">@${site.instagram}</a><a href="${igDm}" target="_blank" rel="noopener" class="btn btn-plum btn-sm">${ic('msg')}ارسال پیام</a></div>
      ${waUrl ? `<div class="c-card glass spot reveal"><span class="ci">${ic('whatsapp')}</span><h3>واتساپ</h3><p>سؤالات خود را در واتساپ بپرسید.</p><span class="val ltr">${site.phones[0]}</span><a href="${waUrl}" target="_blank" rel="noopener" class="btn btn-plum btn-sm">${ic('whatsapp')}ارسال پیام</a></div>` : ''}
      <div class="c-card glass spot reveal"><span class="ci">${ic('pin')}</span><h3>آدرس</h3><p>${site.address}</p><a href="${site.mapsUrl}" target="_blank" rel="noopener" class="btn btn-plum btn-sm">${ic('pin')}مسیریابی</a></div>
      <div class="c-card glass spot reveal"><span class="ci">${ic('clock')}</span><h3>ساعات کاری</h3><ul class="hours">${site.hours.map(([d, h, off]) => `<li class="${off ? 'off' : ''}"><span>${d}</span><b>${h}</b></li>`).join('')}</ul></div>
    </div>
  </div>
</section>

<section style="padding-top:0">
  <div class="container split">
    <div class="reveal from-right">${media('map.jpg', 'تصویر نقشه یا نمای ساختمان', '۱۲۰۰×۹۰۰', '4/3')}</div>
    <div class="copy reveal from-left">
      <span class="kicker">مسیر دسترسی</span>
      <h2>چطور به ما برسید؟</h2>
      <p>مجموعه زیبایی مهرارغوان در ${site.address} قرار دارد. برای مسیریابی دقیق می‌توانید از دکمهٔ زیر استفاده کنید یا پیش از مراجعه با ما تماس بگیرید تا راهنمایی‌تان کنیم.</p>
      ${checks(['لطفاً ۱۰ دقیقه زودتر از زمان هماهنگ‌شده مراجعه کنید.', 'در صورت مصرف دارو یا داشتن بیماری خاص، آن را در مشاوره اعلام کنید.', 'برای خدمات صورت، بدون آرایش مراجعه کنید.'])}
      <a href="${site.mapsUrl}" target="_blank" rel="noopener" class="btn btn-plum">${ic('pin')}مسیریابی در نقشه</a>
    </div>
  </div>
</section>

<section style="padding-top:0">
  <div class="container">
    <div class="sec-head reveal"><span class="kicker">اینستاگرام</span><h2>ما را در اینستاگرام دنبال کنید</h2><p>جدیدترین نمونه‌کارها، نکات مراقبتی و اخبار مجموعه.</p></div>
    <div class="ba-grid" data-stagger style="grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:14px">
      ${[1, 2, 3, 4, 5, 6].map(n => `<a href="${igUrl}" target="_blank" rel="noopener" class="reveal">${media(`insta-${n}.jpg`, `پست اینستاگرام ${fa(n)}`, '۸۰۰×۸۰۰', '1/1')}</a>`).join('')}
    </div>
    <div style="text-align:center;margin-top:34px" class="reveal"><a href="${igUrl}" target="_blank" rel="noopener" class="btn btn-gold">${ic('insta')}<span class="ltr">@${site.instagram}</span></a></div>
  </div>
</section>

<section style="padding-top:0">
  <div class="container">
    <div class="sec-head reveal"><span class="kicker">پرسش‌های متداول</span><h2>قبل از تماس بخوانید</h2></div>
    ${faqList([generalFaq[0], ['آیا امکان رزرو آنلاین وجود دارد؟', 'خیر؛ برای اینکه پیش از مراجعه راهنمایی دقیق دریافت کنید، هماهنگی فقط تلفنی یا از طریق پیام در شبکه‌های اجتماعی انجام می‌شود.'], ['پاسخگویی پیام‌ها چقدر زمان می‌برد؟', 'پیام‌ها در ساعات کاری و معمولاً در کوتاه‌ترین زمان پاسخ داده می‌شوند.'], generalFaq[3]])}
  </div>
</section>`,
});

/* ---------- Gallery ---------- */
pages['gallery.html'] = () => {
  const items = [
    ['ba-lip', 'فیلر لب', 'حجم‌دهی طبیعی', 'inject'], ['ba-botox', 'بوتاکس پیشانی', 'رفع خطوط', 'inject'], ['ba-contour', 'کانتورینگ صورت', 'تعریف خط فک', 'inject'],
    ['ba-skin', 'جوانسازی پوست', 'شفافیت و شادابی', 'skin'], ['ba-mole', 'برداشت خال', 'پوست صاف', 'skin'], ['ba-hifu', 'هایفوتراپی', 'سفتی پوست', 'laser'],
    ['ba-hair', 'کاشت مو', 'تراکم بیشتر', 'hair'], ['ba-brow', 'کاشت ابرو', 'فرم طبیعی', 'hair'], ['ba-chin', 'لیپوساکشن غبغب', 'نیم‌رخ زیباتر', 'surgery'],
  ];
  return layout({
    title: `نمونه‌کارها | ${site.name}`,
    desc: 'نمونه‌کارهای قبل و بعد مجموعه زیبایی مهرارغوان در خدمات تزریقات، پوست، مو و ابرو.',
    active: 'gallery',
    body: `
<section class="page-hero center">
  <div class="container">
    ${crumbs([['خانه', 'index.html'], ['نمونه‌کارها']])}
    <span class="kicker reveal">قبل و بعد</span>
    <h1 class="reveal">نمونه‌کارهای <span class="gold-text">مهرارغوان</span></h1>
    <p class="tagline reveal">دستگیرهٔ وسط هر تصویر را بکشید تا تفاوت قبل و بعد را ببینید.</p>
  </div>
</section>
<section style="padding-top:0">
  <div class="container">
    <div class="filters reveal" data-filter-group="#baGrid">
      <button class="on" data-filter="all">همه</button>
      ${[...new Set(items.map(i => i[3]))].map(c => `<button data-filter="${c}">${catTitle(c)}</button>`).join('')}
    </div>
    <div class="ba-grid" id="baGrid" data-stagger>${items.map(([f, t, s, c]) => baCard(f, t, s, c)).join('')}</div>
    <div class="note glass reveal" style="max-width:860px;margin:30px auto 0">${ic('info')}<span>تصاویر با رضایت مراجعه‌کنندگان منتشر شده‌اند. نتایج درمان در افراد مختلف متفاوت است.</span></div>
  </div>
</section>
${ctaBand()}`,
  });
};

/* ---------- 404 ---------- */
pages['404.html'] = () => layout({
  title: `صفحه پیدا نشد | ${site.name}`, desc: 'صفحهٔ مورد نظر پیدا نشد.', active: '',
  body: `<section class="page-hero center" style="min-height:70vh;display:grid;place-items:center"><div class="container"><div class="en gold-text" style="font-size:clamp(4rem,14vw,9rem);letter-spacing:.1em;line-height:1">404</div><h1 style="font-size:2rem;margin-top:10px">صفحه‌ای که دنبالش بودید پیدا نشد</h1><p class="tagline">شاید آدرس تغییر کرده باشد. از صفحهٔ اصلی یا فهرست خدمات ادامه دهید.</p><div class="cta-row"><a href="index.html" class="btn btn-plum">صفحهٔ اصلی</a><a href="services.html" class="btn btn-glass">خدمات</a></div></div></section>`,
});

/* ============ Write files ============ */
const root = __dirname;
const write = (rel, html) => { fs.mkdirSync(path.dirname(path.join(root, rel)), { recursive: true }); fs.writeFileSync(path.join(root, rel), html); };

for (const [file, fn] of Object.entries(pages)) { P = ''; currentPage = file; write(file, fn()); }
for (const s of services) { P = '../'; currentPage = `services/${s.slug}.html`; write(currentPage, servicePage(s)); }

// favicon
write('assets/img/favicon.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 112"><defs><linearGradient id="p" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#93336a"/><stop offset="1" stop-color="#4a0f30"/></linearGradient><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f3dfb3"/><stop offset="1" stop-color="#a1733a"/></linearGradient></defs><path d="M14 106 L57 8" stroke="url(#p)" stroke-width="8" stroke-linecap="round"/><path d="M55 6 L69 6 L110 106 L91 106 Z" fill="url(#p)"/><path d="M90 82 C88 72 94 66 102 64 C102 73 98 80 90 82Z" fill="url(#g)"/><path d="M98 76 C104 70 112 70 117 74 C111 80 104 80 98 76Z" fill="url(#g)"/></svg>`);
fs.mkdirSync(path.join(root, 'assets/img/services'), { recursive: true });

// image guide
const rows = [...images.entries()].sort((a, b) => a[0].localeCompare(b[0]));
write('IMAGES.md', `# راهنمای عکس‌های سایت

هر عکس را با **همین نام دقیق** داخل پوشهٔ \`assets/img/\` قرار دهید. تا وقتی عکسی اضافه نشده، جای آن یک کادر نقطه‌چین با نام فایل نمایش داده می‌شود و بعد از اضافه شدن، خودکار جایگزین می‌شود (نیازی به ویرایش کد نیست).

- فرمت پیشنهادی: JPG با کیفیت ۸۰٪ (یا WebP با همان نام ولی باید پسوند در build.js هم عوض شود).
- **عکس هیرو صفحهٔ اصلی** باید PNG بدون پس‌زمینه (دوربُری‌شده) باشد تا مثل کارت ویزیت روی کادر بنفش قرار بگیرد.
- عکس‌های قبل/بعد هر جفت باید هم‌اندازه و از یک زاویه باشند.

تعداد کل جای عکس: ${rows.length}

| فایل | توضیح | ابعاد پیشنهادی | صفحه |
|---|---|---|---|
${rows.map(([f, v]) => `| \`assets/img/${f}\` | ${v.label} | ${v.size} | ${[...v.pages].join('، ')} |`).join('\n')}
`);

console.log(`Built ${Object.keys(pages).length + services.length} pages, ${rows.length} image slots.`);
