import { site, nav, footerLinks, footerDisclaimer, heroDisclaimer } from './data/site.mjs';
import { labels, topics, peptides, bySlug } from './data/peptides.mjs';
import { symptoms, symptomIntro } from './data/symptoms.mjs';
import * as P from './data/pages.mjs';
import { photos, PHOTO_W, PHOTO_H } from './data/photos.mjs';
import { esc, rich, linkPeptides, sourcesSection, icon } from './lib.mjs';

/* =========================================================
   Shared components
   ========================================================= */

const newCtx = () => ({ cites: new Set() });
const { symptomEnding } = P;

/** Pill button. `dark` is for buttons that sit on a dark chapter. */
export function btn({ label, href, primary = false, dark = false }) {
  const kind = dark ? (primary ? 'gold' : 'glass') : primary ? 'solid' : 'outline';
  return `<a class="hm-btn hm-btn--${kind}" href="${esc(href)}">${esc(label)}</a>`;
}

const ctaRow = (items, opts = {}) =>
  `<div class="hm-actions${opts.center ? ' hm-actions--center' : ''}">${items
    .map((i) => btn({ ...i, dark: opts.dark }))
    .join('')}</div>`;

export function chip(labelKey, text) {
  const l = labels[labelKey];
  return `<span class="chip chip--${l.key}">${icon(l.key, { size: 16 })}<span>${esc(text || l.name)}</span></span>`;
}

/** The logo. Small copies are offered so it stays crisp at header size; `shown` is roughly
    how wide it is drawn, in CSS pixels. */
const logoImg = (cls = '', shown = 96) =>
  `<img class="${cls}" src="/assets/img/logo.png" srcset="/assets/img/logo-120.png 120w, /assets/img/logo-240.png 240w, /assets/img/logo.png 691w" sizes="${shown}px" width="691" height="519" alt="Femalin Peptides">`;

function breadcrumb(trail) {
  return `<nav class="breadcrumb" aria-label="Breadcrumb"><ol>${trail
    .map((t, i) =>
      i === trail.length - 1
        ? `<li aria-current="page">${esc(t.label)}</li>`
        : `<li><a href="${esc(t.href)}"${t.listLink ? ' data-list-link' : ''}>${esc(t.label)}</a></li>`
    )
    .join('')}</ol></nav>`;
}

/** Wrap one phrase of a heading in the accent colour (two-tone headlines). */
function tone(text, accent) {
  const t = esc(text);
  const a = esc(accent);
  const i = a ? t.lastIndexOf(a) : -1;
  if (i < 0) return t;
  return `${t.slice(0, i)}<span class="hm-accent">${a}</span>${t.slice(i + a.length)}`;
}

/** Two-tone a heading that has no hand-picked accent: the second half takes the accent
    colour, split after a comma where there is one and never straight after a joining word. */
const JOINERS = new Set(
  'a an the of for with to in and about at on behind before around between beyond from'.split(' ')
);
function autoTone(text) {
  const comma = text.indexOf(', ');
  if (comma > 0) return tone(text, text.slice(comma + 2));
  const words = text.split(' ');
  if (words.length < 3) return esc(text);
  let cut = Math.round(words.length / 2);
  while (cut > 1 && JOINERS.has(words[cut - 1].toLowerCase())) cut--;
  return tone(text, words.slice(cut).join(' '));
}

const pad2 = (n) => String(n).padStart(2, '0');

/** The directory's own caveat, reused wherever peptide profiles are listed. */
const LIBRARY_NOTE = P.peptidesIndex.lead.split('. ').pop();

/** One concern as a tall card: used in the home page rail and the symptoms grid. The second
    tag counts the profiles its page points to. */
const concernCard = (s, i) => {
  const n = linkPeptides(s.reading, newCtx()).slugs.length;
  return `<li><a class="hm-card" href="/symptoms/${s.slug}/">
          <span class="hm-card__tags"><span class="hm-tag" aria-hidden="true">${pad2(i + 1)} / ${pad2(symptoms.length)}</span>${
            n ? `<span class="hm-tag hm-tag--accent">${n} ${n === 1 ? 'profile' : 'profiles'}<span class="sr-only">: </span></span>` : ''
          }</span>
          <span class="hm-card__art">${icon(s.icon, { size: 96 })}</span>
          <span class="hm-card__name">${esc(s.concern)}</span>
          <span class="hm-card__text">${esc(s.card)}</span>
          <span class="hm-card__go">Explore ${icon('arrow', { size: 18 })}</span>
        </a></li>`;
};

/** One peptide as a tall card for the home page rail: its evidence label first, then the
    name and what its profile is about. */
const peptideCard = (p) => {
  const [name, also] = (p.aka || p.name).split(' / ');
  return `<li><a class="hm-card hm-card--light hm-card--${p.labelKey}" href="/peptides/${p.slug}/">
          <span class="hm-card__tags">${chip(p.labelKey, p.labelText)}</span>
          <span class="hm-card__art">${icon(p.labelKey, { size: 96 })}</span>
          <span class="hm-card__name">${esc(name)}${also ? `<span class="hm-card__also"><span class="sr-only">, also called </span>${esc(also)}</span>` : ''}</span>
          <span class="hm-card__text"><span class="hm-card__k">Related reading<span class="sr-only">: </span></span>${esc(p.related)}</span>
          <span class="hm-card__go">Read the profile ${icon('arrow', { size: 18 })}</span>
        </a></li>`;
};

/* ---------- Photographs ---------- */

/** The smaller copies of a photograph (name-800.webp, name-1280.webp), so phones and small
    frames do not download the full-size file. `sizes` is how wide the whole picture is drawn
    before cropping, which is wider than its frame when the frame is tall. */
const PHOTO_SIZES = { wide: '(max-width: 980px) 130vw, max(100vw, 140vh)', arch: '(max-width: 980px) 780px, 960px', tile: '530px' };
function photoSet(key) {
  const ph = photos[key];
  const full = ph.w || PHOTO_W;
  const base = `/assets/img/photos/${ph.file}`;
  return [...[800, 1280].filter((w) => w < full * 0.9).map((w) => `${base.replace(/\.webp$/, `-${w}.webp`)} ${w}w`), `${base} ${full}w`].join(', ');
}

/** One photograph. It is cropped to fill its frame around the point set in photos.mjs.
    Pictures below the first screen load only when they are about to be seen (`lazy`). */
function photoImg(key, { cls = '', lazy = true, arch = false, decor = false } = {}) {
  const ph = photos[key];
  return `<img${cls ? ` class="${cls}"` : ''} src="/assets/img/photos/${ph.file}" srcset="${photoSet(key)}" sizes="${arch ? PHOTO_SIZES.arch : PHOTO_SIZES.wide}" width="${ph.w || PHOTO_W}" height="${ph.h || PHOTO_H}" alt="${decor ? '' : esc(ph.alt)}"${
    lazy ? ' loading="lazy" decoding="async"' : ' fetchpriority="high"'
  } style="--pos:${arch ? ph.arch : ph.pos}">`;
}

/** The picture on the right of a large home page tile; decorative, so no alt text. */
const tileImg = (key) => {
  const ph = photos[key];
  return `<img class="hm-tile__img" src="/assets/img/photos/${ph.file}" srcset="${photoSet(key)}" sizes="${PHOTO_SIZES.tile}" width="${ph.w || PHOTO_W}" height="${ph.h || PHOTO_H}" alt="" style="--pos:${ph.pos}">`;
};

/** A photograph laid edge to edge behind whatever else is in its chapter. */
const media = (key, opts = {}) =>
  `<div class="hm-media${opts.wrap ? ' ' + opts.wrap : ''}">${photoImg(key, opts)}</div>`;

/** A full-width photograph on its own, optionally with a line of large type over it
    (`center` sets the words and any buttons in the middle). */
function plate(key, { caption = '', short = false, center = false } = {}) {
  return `<figure class="hm-chapter hm-plate${short ? ' hm-plate--short' : ''}${center ? ' hm-plate--center' : ''}${caption ? ' hm-chapter--dark' : ''}" data-tone="photo">
  ${media(key)}
  ${caption ? `<figcaption class="hm-wrap hm-plate__cap">${caption}</figcaption>` : ''}
</figure>`;
}

/** A photograph in an arched window. */
const archPhoto = (key, { cls = '', decor = false } = {}) =>
  `<figure class="hm-arch${cls ? ' ' + cls : ''}">${photoImg(key, { arch: true, decor })}</figure>`;

/** People pictures for the closing chapter of pages that come in sets. */
const CLOSERS = ['eveningTea', 'portraitBrunette', 'friendsThree', 'conversation', 'portraitRedhead', 'friendsFour'];

const DARK_TONES = new Set(['black', 'wine']);

/** The coloured chapter that opens every inner page: breadcrumb, headline, lead, and
    optionally something beside the copy (`aside`) or below it in the same chapter (`after`).
    `photo` lays a photograph behind the headline; pick one whose subject sits on the right,
    and give a dark photograph the black tone and the white-background one the white tone. */
function pageTop({ tone: t, crumbs, tag = '', heading, lead = '', extra = '', aside = '', after = '', grid = '', inline = false, photo = '' }) {
  const gridCls = ['pg-top__grid', aside ? 'pg-top__grid--aside' : '', grid].filter(Boolean).join(' ');
  const cls = [
    `hm-chapter hm-chapter--${t}`,
    DARK_TONES.has(t) ? 'hm-chapter--dark' : '',
    'pg-top',
    photo ? `pg-top--photo${after ? ' pg-top--more' : ''}` : '',
  ]
    .filter(Boolean)
    .join(' ');
  return `<section class="${cls}" data-tone="${t}">
  ${photo ? media(photo, { wrap: 'pg-top__media', lazy: false, decor: true }) : ''}
  <div class="hm-wrap">
    ${breadcrumb(crumbs)}
    <div class="${gridCls}">
      <div class="pg-top__copy">
        ${tag}
        <h1 class="pg-h1${inline ? ' pg-h1--inline' : ''}">${heading}</h1>
        ${lead}
        ${extra}
      </div>
      ${aside}
    </div>
  </div>
  ${after}
</section>`;
}

/** The closing chapter: a next step and alternatives. Normally deep red, beside a photograph
    in an arched window; `wide` lays the words over a full-width photograph instead.
    `heading` is HTML. */
function finale({ id, heading, body, ctas, photo = 'portraitRedhead', big = false, wide = false }) {
  const copy = `<h2 id="${id}" class="hm-h2${big ? '' : ' hm-h2--sm'}">${heading}</h2>
      ${body ? `<p class="hm-lead">${esc(body)}</p>` : ''}
      ${ctaRow(ctas, { dark: true })}`;
  if (wide) {
    return `<section class="hm-chapter hm-chapter--dark hm-scene hm-scene--close" data-tone="photo" aria-labelledby="${id}">
  ${media(photo, { wrap: 'hm-scene__media', decor: true })}
  <div class="hm-wrap hm-scene__body hm-finale__copy">
      ${copy}
  </div>
</section>`;
  }
  return `<section class="hm-chapter hm-chapter--wine hm-chapter--dark" data-tone="wine" aria-labelledby="${id}">
  <div class="hm-wrap hm-finale${big ? ' hm-finale--big' : ''}">
    <div class="hm-finale__copy">
      ${copy}
    </div>
    <div class="hm-finale__art">${archPhoto(photo, { decor: true })}</div>
  </div>
</section>`;
}

/** “Where would you like to go next?” — self-links are swapped for Contact Femalin. */
function universalEnding(currentPath, photo, wide = false) {
  const links = P.universalEnding.links.map((l) =>
    l.href === currentPath ? { label: 'Contact Femalin', href: '/contact/' } : l
  );
  return finale({
    id: 'next-h',
    heading: tone(P.universalEnding.heading, 'go next?'),
    body: P.universalEnding.body,
    ctas: links.map((l, i) => ({ ...l, primary: i === 0 })),
    photo,
    wide,
  });
}

/* =========================================================
   Layout
   ========================================================= */

export function layout({ path, title, description, body, noindex = false, promo = '', ctx }) {
  const url = site.siteUrl ? site.siteUrl + path : '';
  const section = (nav.find((n) => path.startsWith(n.href) && n.href !== '/') || {}).href;
  const navItems = nav
    .map(
      (n) =>
        `<li><a href="${n.href}"${n.href === section ? ' aria-current="true" class="is-active"' : ''}>${esc(n.label)}</a></li>`
    )
    .join('');
  return `<!doctype html>
<html lang="en-CA" class="no-js">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${noindex ? '<meta name="robots" content="noindex">' : ''}
${url ? `<link rel="canonical" href="${esc(url)}">` : ''}
<meta property="og:site_name" content="${esc(site.name)}">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
${url ? `<meta property="og:url" content="${esc(url)}">` : ''}
<meta name="theme-color" content="#0C0A09">
<link rel="icon" type="image/png" sizes="32x32" href="/assets/img/favicon-32.png?v=2">
<link rel="icon" type="image/png" sizes="96x96" href="/assets/img/favicon-96.png?v=2">
<link rel="icon" type="image/png" sizes="192x192" href="/assets/img/favicon-192.png?v=2">
<link rel="apple-touch-icon" href="/assets/img/apple-touch-icon.png">
<link rel="preload" href="/assets/fonts/figtree-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/css/styles.css">
<script>document.documentElement.className='js';setTimeout(function(){if(!window.FEMALIN_READY)document.documentElement.className+=' reveal-all'},3500);</script>
</head>
<body>
<a class="skip-link" href="#main">Skip to main content</a>
${promo ? `<aside class="promo" aria-label="Femalin Peptides"><p class="promo__text">${esc(promo)}</p><a class="promo__cta" href="/symptoms/">Find your symptoms <span aria-hidden="true">→</span></a></aside>` : ''}
<header class="site-header">
  <div class="site-header__inner">
    <a class="brand" href="/" aria-label="Femalin Peptides — home">${logoImg('brand__logo')}</a>
    <div class="site-header__tools">
      <a class="header-cta" href="/contact/">Contact</a>
      <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="site-nav">
        <span class="nav-toggle__open">${icon('menu', { size: 26 })}</span>
        <span class="nav-toggle__close">${icon('close', { size: 26 })}</span>
        <span class="sr-only">Menu</span>
      </button>
    </div>
    <div class="site-nav" id="site-nav">
      <nav aria-label="Primary"><ul>${navItems}</ul></nav>
      <a class="header-cta" href="/contact/">Contact Femalin</a>
    </div>
  </div>
</header>
<main id="main" tabindex="-1">
${body}
</main>
<footer class="site-footer">
  <div class="wrap">
    <div class="site-footer__top">
      <div class="site-footer__brand">
        <a class="footer__brand" href="/" aria-label="Femalin Peptides — home">${logoImg('footer__logo', 140)}</a>
        <p class="footer-tag">${esc(site.name)}. <span>${esc(site.tagline)}</span></p>
      </div>
      <nav aria-label="Footer"><ul class="footer-links">${footerLinks
        .map((l) => `<li><a href="${l.href}">${esc(l.label)}</a></li>`)
        .join('')}</ul></nav>
    </div>
    <p class="site-footer__legal">${esc(footerDisclaimer)}</p>
    <p class="site-footer__copy">© 2026 ${esc(site.name)}</p>
  </div>
  <div class="site-footer__mark" aria-hidden="true"></div>
</footer>
<script src="/assets/js/main.js" defer></script>
${path === '/peptides/' ? '<script src="/assets/js/peptides.js" defer></script>' : ''}
${path === '/contact/' ? `<script>window.FEMALIN_CONFIG=${JSON.stringify({ netlifyForm: site.netlifyForm, formEndpoint: site.formEndpoint })};</script><script src="/assets/js/contact.js" defer></script>` : ''}
</body>
</html>`;
}

const page = (path, title, description, body, extra = {}) => ({
  path,
  html: layout({ path, title, description, body, ...extra }),
});

const reviewLine = () =>
  site.review
    ? `Last reviewed ${esc(site.review.date)} by ${esc(site.review.reviewer)}.`
    : `Content prepared ${esc(site.preparedDate)}.`;

/* =========================================================
   Pages
   ========================================================= */

export function homePage() {
  const ctx = newCtx();
  const h = P.home;
  const go = icon('chevron', { size: 22, cls: 'hm-go' });

  const quick = [
    { label: 'How to explore', accent: 'explore', href: '/how-to-explore/', icon: 'search' },
    { label: 'Evidence and safety', accent: 'safety', href: '/evidence-safety/', icon: 'shield' },
    { label: 'Learning centre', accent: 'centre', href: '/learn/', icon: 'other' },
    { label: 'FAQs', accent: 'FAQs', href: '/faqs/', icon: 'question' },
  ]
    .map(
      (q) => `<a class="hm-tile hm-tile--sm" href="${q.href}">
        <span class="hm-tile__label">${tone(q.label, q.accent)}</span>
        <span class="hm-tile__icon">${icon(q.icon, { size: 26 })}</span>
        ${go}
      </a>`
    )
    .join('\n      ');

  const concernCards = symptoms.map(concernCard).join('\n        ');

  const labelCards = Object.values(labels)
    .map((l) => {
      const n = peptides.filter((p) => p.labelKey === l.key).length;
      return `<li class="hm-label hm-label--tall">${chip(l.key)}<p class="hm-label__n" aria-hidden="true"><span data-count>${n}</span><small>${n === 1 ? 'profile' : 'profiles'}</small></p><p>${esc(l.definition.split('. ')[0].replace(/\.$/, ''))}.</p><a class="hm-label__go" href="/peptides/?label=${l.key}">See ${n} ${n === 1 ? 'profile' : 'profiles'}<span class="sr-only"> labelled ${esc(l.name)}</span> ${icon('arrow', { size: 16 })}</a></li>`;
    })
    .join('\n        ');

  const peptideCards = peptides.map(peptideCard).join('\n        ');
  const railNav = (id, what) => `<div class="hm-rail__nav" data-js-only>
        <button type="button" class="hm-round" data-rail-prev="${id}" aria-label="Previous ${what}">${icon('back', { size: 20 })}</button>
        <button type="button" class="hm-round" data-rail-next="${id}" aria-label="More ${what}">${icon('arrow', { size: 20 })}</button>
      </div>`;

  const questions = h.questions.items
    .map((q, i) => `<li><span class="hm-q__n" aria-hidden="true">${pad2(i + 1)}</span><p>${esc(q)}</p></li>`)
    .join('\n        ');

  // Hero photographs: the first is in the page, the others are added by main.js.
  const slides = ['friendsThree', 'portraitBrunette'];
  const laterSlides = slides.slice(1).map((k) => ({
    src: `/assets/img/photos/${photos[k].file}`,
    srcset: photoSet(k),
    sizes: PHOTO_SIZES.wide,
    alt: photos[k].alt,
    pos: photos[k].pos,
  }));
  const dots = slides
    .map(
      (k, i) =>
        `<button type="button" class="hm-stage__dot" data-slide="${i}" aria-label="Show photo ${i + 1} of ${slides.length}"${i ? '' : ' aria-current="true"'}></button>`
    )
    .join('');

  // The topics named in the hero copy, as a line of large type that slides with the page.
  const bandWords = ['Energy', 'Weight', 'Skin', 'Sleep', 'Intimacy'];
  const bandRow = Array.from({ length: 4 }, () =>
    bandWords.map((w, i) => `<span${i % 2 ? ' class="hm-band__alt"' : ''}>${w}</span><i></i>`).join('')
  ).join('');

  const body = `
<section class="hm-hero" aria-labelledby="hero-h">
  <div class="hm-stage" data-slides="${esc(JSON.stringify(laterSlides))}">
    <div class="hm-media hm-stage__media">
      <div class="hm-stage__slides">${photoImg(slides[0], { cls: 'hm-stage__img is-on', lazy: false })}</div>
    </div>
    <div class="hm-wrap hm-wrap--wide hm-stage__body">
      <div class="hm-stage__copy">
        <h1 id="hero-h" class="hm-display">${tone(h.hero.heading, 'Start with you.')}</h1>
        <p class="hm-hero__lead">${esc(h.hero.body)}</p>
      </div>
    </div>
    <div class="hm-stage__ctrl" data-js-only>
      <button type="button" class="hm-stage__pause" data-slides-toggle aria-label="Pause the photo slideshow">${icon('pause', { size: 16 })}${icon('play', { size: 16 })}</button>
      ${dots}
    </div>
  </div>
  <div class="hm-wrap hm-wrap--wide">
    <div class="hm-bento">
      <a class="hm-tile hm-tile--lg hm-tile--black" href="/symptoms/">
        ${tileImg('community')}
        <span class="hm-tile__title">${tone('Find your symptoms', 'symptoms')}</span>
        <span class="hm-tile__sub"><span data-count>${symptoms.length}</span> concerns to explore</span>
        ${go}
      </a>
      <a class="hm-tile hm-tile--lg hm-tile--wine" href="/peptides/">
        ${tileImg('vialsTrio')}
        <span class="hm-tile__title">${tone('View the peptide list', 'peptide list')}</span>
        <span class="hm-tile__sub"><span data-count>${peptides.length}</span> profiles, A–Z</span>
        ${go}
      </a>
      ${quick}
    </div>
    <p class="hm-fine">${icon('info', { size: 16 })}<span>${esc(heroDisclaimer)}</span></p>
  </div>
</section>

<div class="hm-band" aria-hidden="true"><p class="hm-band__row">${bandRow}</p></div>

<section class="hm-chapter hm-chapter--black hm-chapter--dark hm-spot" data-tone="black" aria-labelledby="paths-h">
  <div class="hm-wrap hm-head hm-head--center hm-spot__head">
    <h2 id="paths-h" class="hm-h2 hm-h2--xl">${tone(h.paths.heading, 'find your peptides.')}</h2>
    <p class="hm-lead">${esc(h.paths.body)}</p>
    <div class="hm-actions">
      <a class="hm-btn hm-btn--accent" href="${h.paths.a.href}">${esc(h.paths.a.cta)}</a>
      <a class="hm-btn hm-btn--glass" href="/how-to-explore/">How to explore</a>
    </div>
  </div>
  ${media('friendsFour', { wrap: 'hm-spot__media' })}
  <div class="hm-rail-block hm-spot__rail">
    <div class="hm-wrap hm-rail__bar">
      <p class="hm-rail__title" id="concerns-t">Concerns you can explore</p>
      ${railNav('concern-rail', 'concerns')}
    </div>
    <ul class="hm-rail" id="concern-rail" aria-labelledby="concerns-t">
        ${concernCards}
    </ul>
  </div>
  <p class="hm-wrap hm-fine hm-spot__fine">${icon('info', { size: 16 })}<span>${esc(symptomIntro.note)}</span></p>
</section>

<section class="hm-chapter hm-chapter--white hm-spot hm-spot--side" data-tone="white" aria-labelledby="lookup-h">
  <div class="hm-wrap hm-head hm-spot__head">
    <h2 id="lookup-h" class="hm-h2 hm-h2--xl">${tone(h.paths.b.heading, 'peptide in mind?')}</h2>
    <p class="hm-lead">${esc(h.paths.b.body)}</p>
    <form class="hm-search" action="/peptides/" method="get" role="search">
      <label for="home-q">${esc(P.peptidesIndex.searchLabel)}</label>
      <div class="hm-search__row">
        <div class="hm-search__field">${icon('search', { size: 20 })}<input id="home-q" name="q" type="search" autocomplete="off" placeholder="e.g. GHK-Cu, PT-141, TA-1"></div>
        <button class="hm-btn hm-btn--solid" type="submit">Search</button>
      </div>
    </form>
    <div class="hm-actions"><a class="hm-btn hm-btn--outline" href="${h.paths.b.href}">${esc(h.paths.b.cta)}</a></div>
  </div>
  ${media('vialsBoxes', { wrap: 'hm-spot__media' })}
  <div class="hm-rail-block hm-spot__rail">
    <div class="hm-wrap hm-rail__bar">
      <p class="hm-rail__title" id="profiles-t"><span data-count>${peptides.length}</span> profiles, A–Z</p>
      ${railNav('peptide-rail', 'profiles')}
    </div>
    <ul class="hm-rail" id="peptide-rail" aria-labelledby="profiles-t">
        ${peptideCards}
    </ul>
  </div>
  <p class="hm-wrap hm-fine hm-spot__fine">${icon('info', { size: 16 })}<span>${esc(LIBRARY_NOTE)}</span></p>
</section>

${plate('eveningTea', {
  caption: `<p class="hm-plate__line">${tone(h.hero.brandLine, 'A woman’s perspective.')}</p>
    ${ctaRow([{ label: 'About Femalin', href: '/about/', primary: true }, { label: 'Evidence and safety', href: '/evidence-safety/' }], { dark: true })}`,
  center: true,
})}

<section class="hm-chapter hm-chapter--ivory" data-tone="ivory" aria-labelledby="science-h">
  <div class="hm-wrap hm-head hm-head--center">
    <h2 id="science-h" class="hm-h2">${tone(h.science.heading, 'of the science')}</h2>
    <p class="hm-lead">${rich(h.science.body, ctx)}</p>
    <div class="hm-actions"><a class="hm-btn hm-btn--solid" href="${h.science.href}">${esc(h.science.cta)}</a></div>
  </div>
  <div class="hm-wrap">
    <ul class="hm-labels" aria-label="The four evidence labels">
        ${labelCards}
    </ul>
  </div>
</section>

<section class="hm-chapter hm-chapter--dark hm-scene" data-tone="photo" aria-labelledby="questions-h">
  ${media('conversation', { wrap: 'hm-scene__media' })}
  <div class="hm-wrap hm-scene__body">
    <h2 id="questions-h" class="hm-h2">${tone(h.questions.heading, 'women ask')}</h2>
    <ul class="hm-questions hm-questions--glass">
        ${questions}
    </ul>
    <p class="hm-lead hm-ask__closing">${esc(h.questions.closing)}</p>
  </div>
</section>

${finale({
  id: 'bottom-h',
  heading: tone(h.bottom.heading, 'starts with a question.'),
  body: h.bottom.body,
  big: true,
  photo: 'portraitRedhead',
  ctas: [
    { label: 'Explore symptoms', href: '/symptoms/', primary: true },
    { label: 'Browse all peptides', href: '/peptides/' },
    { label: 'Contact Femalin', href: '/contact/' },
  ],
})}
${sourcesSection(ctx)}`;
  return page('/', P.home.title, P.home.description, body, { promo: h.hero.brandLine });
}

/* ---------- Symptoms ---------- */

export function symptomsIndexPage() {
  const body = `
${pageTop({
  tone: 'black',
  crumbs: [{ label: 'Home', href: '/' }, { label: 'Symptoms' }],
  photo: 'portraitRedhead',
  heading: tone(symptomIntro.heading, 'find your peptides.'),
  lead: `<p class="hm-lead">${esc(symptomIntro.body)}</p>`,
  extra: `<p class="pg-note">${icon('info', { size: 18 })}<span>${esc(symptomIntro.note)}</span></p>`,
  after: `<div class="hm-wrap pg-top__more">
    <h2 class="sr-only">Choose your concern</h2>
    <ul class="pg-concerns">
        ${symptoms.map(concernCard).join('\n        ')}
    </ul>
  </div>`,
})}
${finale({
  id: 'sym-bottom-h',
  heading: tone('Your concern is not listed?', 'not listed?'),
  body: symptomIntro.bottom.replace(/^Your concern is not listed\?\s*/, ''),
  ctas: [
    { label: 'View all peptides', href: '/peptides/', primary: true },
    { label: 'Contact Femalin', href: '/contact/' },
  ],
  photo: 'friendsFour',
})}`;
  return page('/symptoms/', P.symptomsIndexMeta.title, P.symptomsIndexMeta.description, body);
}

export function symptomPage(s, i = 0) {
  const ctx = newCtx();
  const reading = linkPeptides(s.reading, ctx);
  const profiles = reading.slugs
    .map((slug) => {
      const p = bySlug[slug];
      return `<li><a class="mini-profile" href="/peptides/${p.slug}/"><strong>${esc(p.aka || p.name)}</strong>${chip(p.labelKey, p.labelText)}</a></li>`;
    })
    .join('');
  const body = `
${pageTop({
  tone: 'black',
  crumbs: [{ label: 'Home', href: '/' }, { label: 'Symptoms', href: '/symptoms/' }, { label: s.concern }],
  tag: `<p class="pg-tag">${icon(s.icon, { size: 18 })}<span>${esc(s.concern)}</span></p>`,
  heading: autoTone(s.heading),
  lead: s.body.map((t) => `<p class="hm-lead">${rich(t, ctx)}</p>`).join('\n        '),
  aside: `<div class="pg-disc" aria-hidden="true">${icon(s.icon, { size: 120 })}</div>`,
})}
<section class="hm-chapter hm-chapter--plain">
  <div class="hm-wrap pg-flow">
    <div class="pg-duo${s.ask ? '' : ' pg-duo--single'}">
      <article class="pg-panel pg-panel--ivory">
        <div class="pg-panel__text">
          <h2 class="h-small">Relevant reading</h2>
          <p>${reading.html}</p>
        </div>
        ${profiles ? `<ul class="mini-profiles">${profiles}</ul>` : ''}
      </article>
      ${
        s.ask
          ? `<article class="pg-panel pg-panel--gold">
        <h2 class="h-small">Ask your clinician</h2>
        <ul class="check-list">${s.ask.map((q) => `<li>${icon('check', { size: 18 })}<span>${esc(q)}</span></li>`).join('')}</ul>
      </article>`
          : ''
      }
    </div>
    <p class="pg-fine">${icon('info', { size: 18 })}<span>${esc(symptomIntro.note)}</span></p>
    ${ctaRow(s.ctas)}
  </div>
</section>
${finale({
  id: 'sym-end-h',
  heading: tone(symptomEnding.heading, 'at your own pace.'),
  body: symptomEnding.body,
  ctas: symptomEnding.links.map((l, n) => ({ ...l, primary: n === 0 })),
  photo: CLOSERS[i % CLOSERS.length],
  wide: true,
})}
${sourcesSection(ctx)}`;
  return page(
    `/symptoms/${s.slug}/`,
    `${s.concern} and Peptide Research | Femalin`,
    `${s.heading} ${s.body[0].replace(CITES, '')}`.slice(0, 300).replace(/\s+\S*$/, '…'),
    body
  );
}
const CITES = /\s*\[[\d,–\- ]+\]/g;

/* ---------- Peptide directory ---------- */

const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

export function peptidesIndexPage() {
  const d = P.peptidesIndex;
  const cards = peptides
    .map((p) => {
      const names = [p.name, p.aka, ...p.aliases].filter(Boolean);
      return `<li class="pep-card" data-name="${esc(p.name)}" data-search="${esc(names.map(norm).join(' '))}" data-label="${p.labelKey}" data-topics="${p.topics.join(' ')}">
  <a class="pep-card__link" href="/peptides/${p.slug}/">
    <span class="pep-card__top"><h3 class="pep-card__name">${esc(p.aka || p.name)}</h3>${chip(p.labelKey, p.labelText)}</span>
    <span class="pep-card__related"><span class="pep-card__k">Related reading</span>${esc(p.related)}</span>
    <span class="pep-card__go">Read the profile ${icon('arrow', { size: 18 })}</span>
  </a>
</li>`;
    })
    .join('');

  const labelBtns = [
    `<button type="button" class="seg" data-label="all" aria-pressed="true">All entries</button>`,
    ...Object.values(labels).map(
      (l) => `<button type="button" class="seg" data-label="${l.key}" aria-pressed="false">${esc(l.filter)}</button>`
    ),
  ].join('');
  const topicBtns = Object.entries(topics)
    .map(([k, v]) => `<button type="button" class="pill pill--btn" data-topic="${k}" aria-pressed="false">${esc(v)}</button>`)
    .join('');

  const body = `
${pageTop({
  tone: 'white',
  crumbs: [{ label: 'Home', href: '/' }, { label: 'List of peptides' }],
  heading: tone(d.heading, 'peptides'),
  inline: true,
  lead: `<p class="hm-lead">${esc(d.lead)}</p>`,
  photo: 'vialsBoxes',
  after: `<div class="hm-wrap pg-top__more">
    <div class="directory-tools">
      <form class="search" role="search" onsubmit="return false">
        <label for="pep-q" class="search__label">${esc(d.searchLabel)}</label>
        <div class="search__field">${icon('search', { size: 22 })}<input id="pep-q" type="search" autocomplete="off" placeholder="e.g. PT-141, Epithalon, TA-1" spellcheck="false"></div>
      </form>
      <div class="filters" data-js-only>
        <div class="filter-group" role="group" aria-labelledby="f1">
          <span class="filter-title" id="f1">Evidence context</span>
          <div class="seg-row">${labelBtns}</div>
        </div>
        <div class="filter-group" role="group" aria-labelledby="f2">
          <span class="filter-title" id="f2">Concern</span>
          <div class="pill-row">${topicBtns}</div>
        </div>
        <button type="button" class="link-btn" id="clear-filters" hidden>Clear filters</button>
      </div>
    </div>
  </div>`,
})}

<section class="hm-chapter hm-chapter--plain" aria-label="Peptide library">
  <div class="hm-wrap">
    <h2 class="sr-only">Peptide library, A–Z</h2>
    <p class="result-count" id="result-count" role="status" aria-live="polite">Showing all ${peptides.length} peptides, A–Z</p>

    <ul class="pep-grid" id="pep-grid">${cards}</ul>

    <div class="empty" id="empty-name" hidden>
      <h2 class="h-small">${esc(d.empty.heading)}</h2>
      <p>${esc(d.empty.body)}</p>
      <div class="hm-actions">
        <button type="button" class="hm-btn hm-btn--solid" data-reset>Clear filters</button>
        <a class="hm-btn hm-btn--outline" href="/peptides/" data-reset>Browse all peptides</a>
        <a class="hm-btn hm-btn--outline" href="/symptoms/">Explore symptoms instead</a>
      </div>
    </div>
    <div class="empty" id="empty-option" hidden>
      <h2 class="h-small">${esc(d.noOption.heading)}</h2>
      <p>${esc(d.noOption.body)}</p>
      <div class="hm-actions">
        <a class="hm-btn hm-btn--solid" href="/symptoms/">Explore related concerns</a>
        <a class="hm-btn hm-btn--outline" href="/evidence-safety/">Learn how evidence is assessed</a>
        <button type="button" class="hm-btn hm-btn--outline" data-reset>Clear filters</button>
      </div>
    </div>
  </div>
</section>

<section class="hm-chapter hm-chapter--ivory" data-tone="ivory" aria-labelledby="legend-h">
  <div class="hm-wrap hm-head hm-head--center">
    <h2 id="legend-h" class="hm-h2 hm-h2--sm">${tone('Evidence labels', 'labels')}</h2>
    <div class="hm-actions"><a class="hm-btn hm-btn--solid" href="/evidence-safety/#labels">Read the full label definitions</a></div>
  </div>
  <div class="hm-wrap">
    <ul class="hm-labels" aria-labelledby="legend-h">
      <li class="hm-label">${chip('rx')}<p>Prescription medicine means a specific product has an approved use in a named jurisdiction.</p></li>
      <li class="hm-label">${chip('cosmetic')}<p>Cosmetic context is not a drug approval.</p></li>
      <li class="hm-label">${chip('experimental')}<p>Experimental research means effectiveness for the listed wellness goal is not established.</p></li>
      <li class="hm-label">${chip('other')}<p>Other clinical context requires the profile’s explanation.</p></li>
    </ul>
  </div>
</section>

${finale({
  id: 'pep-bottom-h',
  heading: tone('Prefer to begin with what you are experiencing?', 'what you are experiencing?'),
  body: 'Explore symptoms, or learn how to read the evidence labels.',
  ctas: [
    { label: 'Find your symptoms', href: '/symptoms/', primary: true },
    { label: 'Understand evidence and safety', href: '/evidence-safety/' },
  ],
  photo: 'vialsTrio',
})}`;
  return page('/peptides/', d.title, d.description, body);
}

/* ---------- Peptide profiles ---------- */

export function profilePage(p) {
  const ctx = newCtx();
  const L = labels[p.labelKey];
  const experimental = p.labelKey === 'experimental';
  const nameLine = `<p class="profile-name"><strong>${esc(p.aka || p.name)}</strong>${
    p.aliases.length && !p.aka ? ` <span>· also known as ${esc(p.aliases.join(', '))}</span>` : ''
  }</p>`;

  const concerns = p.concerns || [];
  const related = [
    ...concerns.map((c) => ({ label: c.label, href: c.href })),
    ...(p.relatedReading ? [p.relatedReading] : []),
  ];

  const endingLinks = experimental
    ? [
        ...(concerns.length === 1 && !p.relatedReading
          ? [{ label: 'Explore the related concern', href: concerns[0].href, primary: true }]
          : concerns.map((c, i) => ({ label: `Explore ${c.label.toLowerCase()}`, href: c.href, primary: i === 0 }))),
        ...(p.relatedReading ? [{ label: 'Explore the related reading', href: p.relatedReading.href, primary: true }] : []),
        { label: 'Understand the evidence', href: '/evidence-safety/' },
        { label: 'Back to all peptides', href: '/peptides/' },
      ]
    : p.links;

  const official = p.official
    ? `<aside class="pg-panel pg-panel--ivory official">${icon('doc', { size: 26 })}<div><h2 class="h-small">Official product information</h2><p>Read the applicable patient and prescribing information beside this profile.</p><a class="text-link" href="${esc(
        (ctx.cites.add(p.official.source), '#src-' + p.official.source)
      )}">${esc(p.official.label)} ${icon('arrow', { size: 18 })}</a></div></aside>`
    : '';
  const relatedBox = related.length
    ? `<div class="pg-panel pg-panel--gold related"><h2 class="h-small">${
        related.length > 1 ? 'Related concerns' : concerns.length ? 'Related concern' : 'Related reading'
      }</h2><ul class="pill-list">${related
        .map((r) => `<li><a class="pill" href="${esc(r.href)}">${esc(r.label)}</a></li>`)
        .join('')}</ul></div>`
    : '';
  const side = official + relatedBox;

  const body = `
${pageTop({
  tone: 'ivory',
  crumbs: [{ label: 'Home', href: '/' }, { label: 'List of peptides', href: '/peptides/', listLink: true }, { label: p.aka || p.name }],
  tag: `<div class="profile-meta">${chip(p.labelKey, p.labelText)}</div>`,
  heading: autoTone(p.lead),
  lead: nameLine,
  extra: p.jurisdiction ? `<p class="jurisdiction"><span class="k">Jurisdiction referenced</span> ${esc(p.jurisdiction)}</p>` : '',
  aside: `<aside class="pg-panel label-note" aria-label="What this label means">
        <h2 class="h-small">What this label means</h2>
        <p>${chip(L.key, L.name)}</p>
        <p>${esc(L.definition)}</p>
        <p><a class="text-link" href="/evidence-safety/#labels">All four labels explained ${icon('arrow', { size: 18 })}</a></p>
      </aside>`,
})}

<section class="hm-chapter hm-chapter--plain">
  <div class="hm-wrap pg-flow">
    <div class="pg-read${side ? '' : ' pg-read--solo'}">
      <div class="pg-read__main pg-flow">
        ${
          experimental
            ? `<p class="banner banner--experimental" role="note">${icon('experimental', { size: 26 })}<strong>${esc(P.experimentalBanner)}</strong></p>`
            : ''
        }
        ${p.contextNote ? `<p class="banner" role="note">${icon(L.key, { size: 26 })}<span><strong>Context label.</strong> ${esc(p.contextNote)}</span></p>` : ''}
        <div class="prose">
          ${p.body.map((t) => `<p>${rich(t, ctx)}</p>`).join('')}
        </div>
        ${
          p.question
            ? `<aside class="pg-question"><h2 class="pg-tag">Question to bring</h2><p>${esc(p.question)}</p></aside>`
            : ''
        }
      </div>
      ${side ? `<div class="pg-read__side">${side}</div>` : ''}
    </div>
    ${experimental ? '' : ctaRow(p.links)}
    <p class="pg-fine">${icon('info', { size: 18 })}<span>${reviewLine()} Educational information only; it does not replace individualized medical advice.</span></p>
  </div>
</section>

${
  experimental
    ? finale({
        id: 'exp-end-h',
        heading: tone(P.experimentalEnding.heading, 'without choosing a treatment.'),
        body: P.experimentalEnding.body,
        ctas: endingLinks,
        photo: 'goldMark',
      })
    : universalEnding(`/peptides/${p.slug}/`, 'goldMark')
}
${sourcesSection(ctx, p.official ? [p.official.source] : [])}`;
  return page(
    `/peptides/${p.slug}/`,
    `${p.name} Evidence and Context | Femalin`,
    `Learn about ${p.name}, the evidence for the uses discussed, important uncertainties, and related women’s health questions.`,
    body
  );
}

/* ---------- Evidence and safety ---------- */

export function evidencePage() {
  const ctx = newCtx();
  const e = P.evidence;
  const body = `
${pageTop({
  tone: 'ivory',
  crumbs: [{ label: 'Home', href: '/' }, { label: 'Evidence and safety' }],
  heading: tone(e.heading, 'actually supports.'),
  lead: `<p class="hm-lead">${rich(e.lead, ctx)}</p>`,
  after: `<div class="hm-wrap pg-top__more" id="labels">
    <h2 id="labels-h" class="hm-h2 hm-h2--sm">${tone(e.labelsHeading, 'the labels')}</h2>
    <dl class="hm-labels hm-labels--full">
      ${Object.values(labels)
        .map((l) => `<div class="hm-label"><dt>${chip(l.key, l.name)}</dt><dd>${esc(l.definition)}</dd></div>`)
        .join('\n      ')}
    </dl>
  </div>`,
})}

<section class="hm-chapter hm-chapter--plain" aria-labelledby="quality-h">
  <div class="hm-wrap pg-split">
    <h2 id="quality-h" class="hm-h2 hm-h2--sm">${tone(e.qualityHeading, 'authorization')}</h2>
    <div class="prose">${e.quality.map((t) => `<p>${rich(t, ctx)}</p>`).join('')}</div>
  </div>
</section>

${plate('conversation', { short: true })}

<section class="hm-chapter hm-chapter--champagne" data-tone="champagne" aria-labelledby="clin-h">
  <div class="hm-wrap">
    <h2 id="clin-h" class="hm-h2 hm-h2--sm">${tone(e.questionsHeading, 'your clinician')}</h2>
    <ul class="pg-asks">
      ${e.questions.map((q, i) => `<li><span class="hm-q__n" aria-hidden="true">${pad2(i + 1)}</span><p>${esc(q)}</p></li>`).join('\n      ')}
    </ul>
  </div>
</section>

${finale({ id: 'ev-end-h', heading: tone(e.bottom.heading, 'beside the question.'), body: e.bottom.body, ctas: e.bottom.ctas, photo: 'portraitBrunette' })}
${sourcesSection(ctx)}`;
  return page('/evidence-safety/', e.title, e.description, body);
}

/* ---------- About, how to explore ---------- */

export function aboutPage() {
  const a = P.about;
  const body = `
${pageTop({
  tone: 'ivory',
  crumbs: [{ label: 'Home', href: '/' }, { label: 'About Femalin' }],
  heading: tone(a.heading, 'at the centre of the conversation.'),
  lead: a.body.map((t) => `<p class="hm-lead">${esc(t)}</p>`).join('\n        '),
  extra: ctaRow(a.ctas),
  aside: archPhoto('community', { cls: 'hm-arch--lg' }),
})}
${plate('giftBox')}`;
  return page('/about/', a.title, a.description, body);
}

export function howToPage() {
  const h = P.howTo;
  const body = `
${pageTop({
  tone: 'black',
  crumbs: [{ label: 'Home', href: '/' }, { label: 'How to explore' }],
  photo: 'goldMark',
  heading: tone(h.heading, 'wherever you begin.'),
  after: `<div class="hm-wrap pg-top__more pg-flow">
    <ol class="pg-steps">
      ${h.steps
        .map((s, i) => `<li><span class="hm-q__n" aria-hidden="true">Step ${pad2(i + 1)}</span><div><h2>${esc(s.title)}</h2><p>${esc(s.body)}</p></div></li>`)
        .join('\n      ')}
    </ol>
    ${ctaRow([...h.ctas, { label: 'Contact Femalin', href: '/contact/' }], { dark: true })}
  </div>`,
})}
${plate('friendsThree', { short: true })}`;
  return page('/how-to-explore/', h.title, h.description, body);
}

/* ---------- Contact ---------- */

export function contactPage() {
  const c = P.contact;
  const consent = site.privacyUrl
    ? c.consent.replace('privacy notice', `<a href="${esc(site.privacyUrl)}">privacy notice</a>`)
    : esc(c.consent);
  // Netlify Forms reads these attributes at deploy time; `website` is the hidden
  // trap field, so Netlify also drops anything a bot sends with it filled in.
  const formTarget = site.netlifyForm
    ? ` name="${esc(site.netlifyForm)}" data-netlify="true" netlify-honeypot="website"`
    : site.formEndpoint
      ? ` action="${esc(site.formEndpoint)}"`
      : '';
  const body = `
${pageTop({
  tone: 'champagne',
  crumbs: [{ label: 'Home', href: '/' }, { label: 'Contact Femalin' }],
  grid: 'pg-top__grid--contact',
  heading: tone(c.heading, 'like to know?'),
  lead: `<p class="hm-lead">${esc(c.lead)}</p>`,
  aside: `<div class="pg-form">
        <div id="form-status" role="status" aria-live="polite" tabindex="-1">
          <p class="alert alert--error" id="form-error" hidden>${icon('info', { size: 22 })}<span>${esc(c.error)}</span></p>
          <div class="alert alert--success" id="form-success" hidden>
            ${icon('check', { size: 22 })}
            <div><p>${esc(c.success)}</p>${ctaRow(c.ctas)}</div>
          </div>
        </div>
        <form class="pg-panel form" id="contact-form" method="post"${formTarget}>
          <div class="field"><label for="f-name">Name</label><input id="f-name" name="name" type="text" autocomplete="name" required></div>
          <div class="field"><label for="f-email">Email</label><input id="f-email" name="email" type="email" autocomplete="email" required></div>
          <div class="field"><label for="f-country">Country or region</label><input id="f-country" name="country" type="text" autocomplete="country-name"></div>
          <div class="field"><label for="f-topic">Topic</label>
            <select id="f-topic" name="topic" required>
              <option value="" disabled selected>Choose a topic</option>
              ${c.topics.map((t) => `<option>${esc(t)}</option>`).join('')}
            </select>
          </div>
          <div class="field"><label for="f-message">Message</label><textarea id="f-message" name="message" rows="6" required></textarea></div>
          <div class="field field--hp" aria-hidden="true"><label for="f-web">Leave this field empty</label><input id="f-web" name="website" type="text" tabindex="-1" autocomplete="off"></div>
          <div class="field field--check"><input id="f-consent" name="consent" type="checkbox" required><label for="f-consent">${consent}</label></div>
          <p class="field__error" id="field-error" role="alert" hidden></p>
          <button class="hm-btn hm-btn--solid" type="submit" id="submit-btn">${esc(c.submit)}</button>
        </form>
      </div>
      ${ctaRow(c.ctas.map((l) => ({ ...l, primary: false })))}`,
})}
${plate('boxBlossom', { short: true })}`;
  return page('/contact/', c.title, c.description, body);
}

/* ---------- FAQs ---------- */

export function faqPage() {
  const ctx = newCtx();
  const f = P.faqs;
  const items = f.items
    .map(
      (it, i) => `<details class="faq__item" id="q${i + 1}">
            <summary><h2>${esc(it.q)}</h2><span class="faq__icon" aria-hidden="true"></span></summary>
            <div class="faq__body">${it.a.map((t) => `<p>${rich(t, ctx)}</p>`).join('')}
            <p class="faq__links">${it.links.map((l) => `<a class="text-link" href="${esc(l.href)}">${esc(l.label)} ${icon('arrow', { size: 18 })}</a>`).join('')}</p></div>
          </details>`
    )
    .join('\n          ');
  const body = `
${pageTop({
  tone: 'champagne',
  crumbs: [{ label: 'Home', href: '/' }, { label: 'FAQs' }],
  grid: 'pg-top__grid--faq',
  heading: tone(f.heading, 'questions'),
  aside: `<div class="pg-flow">
        <div class="faq">
          ${items}
        </div>
        ${ctaRow(f.ctas)}
      </div>`,
})}
${plate('portraitBrunette', { short: true })}
${sourcesSection(ctx)}`;
  return page('/faqs/', f.title, f.description, body);
}

/* ---------- Learning centre ---------- */

export function learnIndexPage() {
  const l = P.learnIndex;
  const body = `
${pageTop({
  tone: 'black',
  crumbs: [{ label: 'Home', href: '/' }, { label: 'Learning centre' }],
  photo: 'goldMark',
  heading: tone(l.heading, 'begin here.'),
  lead: `<p class="hm-lead">${esc(l.lead)}</p>`,
  after: `<div class="hm-wrap pg-top__more pg-flow">
    <ul class="pg-guides">
      ${P.articles
        .map(
          (a) => `<li><a class="pg-guide" href="/learn/${a.slug}/">
        <span class="pg-guide__icon">${icon('doc', { size: 26 })}</span>
        <span class="pg-guide__title">${esc(a.heading)}</span>
        <span class="pg-guide__text">${esc(a.short)}</span>
        <span class="pg-guide__go">Read the guide ${icon('arrow', { size: 18 })}</span>
      </a></li>`
        )
        .join('\n      ')}
    </ul>
    ${ctaRow(l.ctas, { dark: true })}
  </div>`,
})}
${plate('eveningTea', { short: true })}`;
  return page('/learn/', l.title, l.description, body);
}

export function articlePage(a, i = 0) {
  const ctx = newCtx();
  const body = `
${pageTop({
  tone: 'black',
  crumbs: [{ label: 'Home', href: '/' }, { label: 'Learning centre', href: '/learn/' }, { label: a.short }],
  tag: `<p class="pg-tag">${esc(a.short)}</p>`,
  photo: 'goldMark',
  heading: autoTone(a.heading),
})}
<section class="hm-chapter hm-chapter--plain">
  <div class="hm-wrap pg-read">
    <div class="pg-read__main pg-flow">
      <div class="prose">${a.body.map((t) => `<p>${rich(t, ctx)}</p>`).join('')}</div>
      ${ctaRow(a.ctas)}
      <p class="pg-fine">${icon('info', { size: 18 })}<span>${reviewLine()} Educational information only.</span></p>
    </div>
    <nav class="pg-read__side" aria-label="More reading">
      <div class="pg-panel pg-panel--ivory back-links">
        <a class="text-link text-link--back" href="/learn/">${icon('back', { size: 18 })} Back to the learning centre</a>
        <a class="text-link" href="/peptides/">Browse the full peptide library ${icon('arrow', { size: 18 })}</a>
      </div>
    </nav>
  </div>
</section>
${universalEnding(`/learn/${a.slug}/`, CLOSERS[(i + 3) % CLOSERS.length], true)}
${sourcesSection(ctx)}`;
  return page(`/learn/${a.slug}/`, a.title, a.description, body);
}

/* ---------- Utility pages ---------- */

/** A single centred chapter, for the pages that only point somewhere else. */
const soloChapter = ({ tag = '', heading, body, ctas }) => `
<section class="hm-chapter hm-chapter--wine hm-chapter--dark pg-top pg-solo" data-tone="wine">
  <div class="hm-wrap hm-head hm-head--center">
    ${tag ? `<p class="pg-tag">${esc(tag)}</p>` : ''}
    <h1 class="pg-h1">${heading}</h1>
    <p class="hm-lead">${esc(body)}</p>
    ${ctaRow(ctas, { dark: true, center: true })}
  </div>
</section>`;

export function notFoundPage() {
  const n = P.notFound;
  const body = soloChapter({ tag: '404', heading: tone(n.heading, 'find your way.'), body: n.body, ctas: n.ctas });
  return { path: '/404.html', html: layout({ path: '/404', title: 'Page not found │ Femalin Peptides', description: n.body, body, noindex: true }) };
}

export function unavailablePage() {
  const u = P.unavailable;
  const body = soloChapter({ heading: tone(u.heading, 'not available here.'), body: u.body, ctas: u.ctas });
  return page('/unavailable/', u.title, u.body, body, { noindex: true });
}
