// Site-wide behaviour: mobile menu, the colour-matching header, movement (pieces that rise
// into view, photographs that drift with the page, the home page slideshow) and the
// "return to the peptide list" state.
(function () {
  // Tells the page this script is running; without it, everything is shown at once.
  window.FEMALIN_READY = true;
  var root = document.documentElement;
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var hasIO = 'IntersectionObserver' in window;

  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');
  if (toggle && nav) {
    var setOpen = function (open) {
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      nav.classList.toggle('is-open', open);
    };
    toggle.addEventListener('click', function () {
      setOpen(toggle.getAttribute('aria-expanded') !== 'true');
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) {
        setOpen(false);
        toggle.focus();
      }
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setOpen(false);
    });
  }

  // The header takes on the colour of the chapter it is passing over.
  var header = document.querySelector('.site-header');
  var toned = document.querySelectorAll('[data-tone]');
  if (header && toned.length) {
    var queued = false;
    var paint = function () {
      queued = false;
      var y = header.getBoundingClientRect().bottom - 6;
      var tone = '';
      for (var i = 0; i < toned.length; i++) {
        var r = toned[i].getBoundingClientRect();
        if (r.top <= y && r.bottom > y) { tone = toned[i].getAttribute('data-tone'); break; }
      }
      if (root.getAttribute('data-header') !== tone) root.setAttribute('data-header', tone);
    };
    var queue = function () {
      if (!queued) { queued = true; window.requestAnimationFrame(paint); }
    };
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    paint();
  }

  // ---- Movement ------------------------------------------------------------------
  // Nothing below runs for people who have asked their device for reduced motion.

  // Pieces rise into place as they come into view. The same list is in styles.css,
  // which keeps them out of sight until this script brings them in.
  var RISE = '.hm-stage__copy > *, .hm-tile, .hm-fine, .hm-head > *, .hm-rail__bar, .hm-rail > li, .hm-panel, .hm-photo, .hm-label, .hm-plate__cap > *, .hm-scene__body > .hm-h2, .hm-questions > li, .hm-ask__closing, .hm-finale__copy > *, .hm-arch, .pg-top__copy > *, .pg-top__grid > .pg-panel, .pg-top__grid > .pg-form, .pg-top__grid > .hm-actions, .pg-disc, .pg-concerns > li, .directory-tools, .pg-duo > .pg-panel, .pg-flow > .pg-fine, .pg-flow > .hm-actions, .pg-read__main > *, .pg-read__side > *, .pg-split > *, .pg-asks > li, .pg-steps > li, .pg-guides > li, .faq__item, .pg-top__more > .hm-h2, .sources__inner';
  if (hasIO && !reduce) {
    var riser = new IntersectionObserver(function (entries) {
      var n = 0;
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        riser.unobserve(el);
        var delay = Math.min(n++, 8) * 70;
        el.style.setProperty('--d', delay + 'ms');
        el.classList.add('is-in');
        window.setTimeout(function () {
          el.classList.add('rv-done');
          el.style.removeProperty('--d');
        }, delay + 1000);
      });
    }, { rootMargin: '0px 0px -6% 0px' });
    document.querySelectorAll(RISE).forEach(function (el) { riser.observe(el); });
  } else {
    root.classList.add('reveal-all');
  }

  // Photographs drift inside their frames, the line of large type slides sideways and
  // full-width photographs open out, all in step with the page as it scrolls.
  var movers = [];
  document.querySelectorAll('[data-parallax], [data-drift], [data-grow]').forEach(function (el) {
    movers.push({ el: el, box: el.hasAttribute('data-grow') ? el : el.parentNode, grow: el.hasAttribute('data-grow'), on: false });
  });
  if (movers.length && hasIO && !reduce) {
    var moving = false;
    var place = function () {
      moving = false;
      var vh = window.innerHeight || 1;
      movers.forEach(function (m) {
        if (!m.on) return;
        var r = m.box.getBoundingClientRect();
        if (m.grow) {
          var e = (vh - r.top) / (vh * 0.62);
          m.el.style.setProperty('--e', Math.max(0, Math.min(1, e)).toFixed(3));
        } else {
          var p = (r.top + r.height / 2 - vh / 2) / ((vh + r.height) / 2);
          m.el.style.setProperty('--p', Math.max(-1, Math.min(1, p)).toFixed(4));
        }
      });
    };
    var move = function () {
      if (!moving) { moving = true; window.requestAnimationFrame(place); }
    };
    var near = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        movers.forEach(function (m) { if (m.box === entry.target) m.on = entry.isIntersecting; });
      });
      move();
    }, { rootMargin: '25% 0px 25% 0px' });
    movers.forEach(function (m) { near.observe(m.box); });
    window.addEventListener('scroll', move, { passive: true });
    window.addEventListener('resize', move);
  }

  // Home page hero: the photograph changes every few seconds. It stops while the pointer
  // or keyboard focus is on it, while the tab is in the background, and for good once
  // someone presses pause or picks a photograph themselves.
  document.querySelectorAll('[data-slides]').forEach(function (stage) {
    var frame = stage.querySelector('.hm-stage__slides');
    var toggle = stage.querySelector('[data-slides-toggle]');
    var dots = Array.prototype.slice.call(stage.querySelectorAll('[data-slide]'));
    var later = [];
    try { later = JSON.parse(stage.getAttribute('data-slides') || '[]'); } catch (e) {}
    if (!frame || !later.length) return;
    var imgs = [frame.querySelector('img')];
    var current = 0;
    var stopped = reduce;
    var held = false;
    var timer = 0;

    var build = function () {
      if (imgs.length > 1) return;
      later.forEach(function (s) {
        var img = new Image();
        img.className = 'hm-stage__img';
        img.alt = s.alt;
        img.decoding = 'async';
        img.style.setProperty('--pos', s.pos);
        img.setAttribute('aria-hidden', 'true');
        img.src = s.src;
        frame.appendChild(img);
        imgs.push(img);
      });
    };
    var show = function (i) {
      build();
      var next = imgs[i];
      var go = function () {
        imgs.forEach(function (img, n) {
          img.classList.toggle('is-on', n === i);
          if (n === i) img.removeAttribute('aria-hidden'); else img.setAttribute('aria-hidden', 'true');
        });
        dots.forEach(function (d, n) {
          if (n === i) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current');
        });
        current = i;
      };
      if (next.complete && next.naturalWidth) go();
      else { next.addEventListener('load', go, { once: true }); }
    };
    var plan = function () {
      window.clearTimeout(timer);
      if (stopped || held || document.hidden) return;
      timer = window.setTimeout(function () { show((current + 1) % imgs.length || 0); plan(); }, 6500);
    };
    var label = function () {
      if (!toggle) return;
      toggle.classList.toggle('is-paused', stopped);
      toggle.setAttribute('aria-label', stopped ? 'Play the photo slideshow' : 'Pause the photo slideshow');
    };

    if (toggle) toggle.addEventListener('click', function () { stopped = !stopped; label(); if (!stopped) build(); plan(); });
    dots.forEach(function (d, n) {
      d.addEventListener('click', function () { stopped = true; label(); plan(); show(n); });
    });
    stage.addEventListener('pointerenter', function () { held = true; plan(); });
    stage.addEventListener('pointerleave', function () { held = false; plan(); });
    stage.addEventListener('focusin', function () { held = true; plan(); });
    stage.addEventListener('focusout', function () { held = false; plan(); });
    document.addEventListener('visibilitychange', plan);
    label();
    // Fetch the other photographs once the page itself has finished loading.
    var ready = function () { if (!stopped) { build(); plan(); } };
    if (document.readyState === 'complete') ready(); else window.addEventListener('load', ready);
  });

  // Numbers count up the first time they are seen.
  if (hasIO && !reduce) {
    var counter = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        counter.unobserve(el);
        var end = parseInt(el.textContent, 10);
        if (!(end > 0)) return;
        var t0 = 0;
        var step = function (t) {
          if (!t0) t0 = t;
          var k = Math.min(1, (t - t0) / 1100);
          el.textContent = String(Math.round(end * (1 - Math.pow(1 - k, 3))));
          if (k < 1) window.requestAnimationFrame(step);
        };
        el.textContent = '0';
        window.requestAnimationFrame(step);
      });
    }, { rootMargin: '0px 0px -6% 0px' });
    document.querySelectorAll('[data-count]').forEach(function (el) { counter.observe(el); });
  }

  // A soft light follows the pointer across the dark chapters.
  if (!reduce && window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.querySelectorAll('.hm-chapter--dark').forEach(function (ch) {
      ch.addEventListener('pointermove', function (e) {
        var r = ch.getBoundingClientRect();
        ch.style.setProperty('--mx', Math.round(e.clientX - r.left) + 'px');
        ch.style.setProperty('--my', Math.round(e.clientY - r.top) + 'px');
      });
    });
  }

  // Card rails can be dragged sideways with a mouse.
  document.querySelectorAll('.hm-rail').forEach(function (rail) {
    var startX = 0;
    var startLeft = 0;
    var dragging = false;
    var moved = false;
    rail.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      dragging = true; moved = false; startX = e.clientX; startLeft = rail.scrollLeft;
    });
    window.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var dx = e.clientX - startX;
      if (!moved && Math.abs(dx) > 6) { moved = true; rail.classList.add('is-dragging'); }
      if (moved) rail.scrollLeft = startLeft - dx;
    });
    window.addEventListener('pointerup', function () {
      if (!dragging) return;
      dragging = false;
      window.setTimeout(function () { rail.classList.remove('is-dragging'); }, 0);
    });
    // A drag is not a click on the card it started on.
    rail.addEventListener('click', function (e) { if (moved) { e.preventDefault(); moved = false; } }, true);
    rail.addEventListener('dragstart', function (e) { e.preventDefault(); });
  });

  // Home page: previous / next buttons for the card rail.
  document.querySelectorAll('[data-rail-prev], [data-rail-next]').forEach(function (btn) {
    var back = btn.hasAttribute('data-rail-prev');
    var rail = document.getElementById(btn.getAttribute(back ? 'data-rail-prev' : 'data-rail-next'));
    if (!rail) return;
    var sync = function () {
      var max = rail.scrollWidth - rail.clientWidth - 2;
      btn.disabled = back ? rail.scrollLeft <= 2 : rail.scrollLeft >= max;
    };
    btn.addEventListener('click', function () {
      var card = rail.querySelector('li');
      var step = card ? card.getBoundingClientRect().width + 10 : rail.clientWidth * 0.8;
      rail.scrollBy({ left: (back ? -1 : 1) * step * 2, behavior: reduce ? 'auto' : 'smooth' });
    });
    rail.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('resize', sync);
    sync();
  });

  // Profile pages: send people back to the directory exactly as they left it
  // (filters, search text and scroll position preserved).
  var saved = null;
  try { saved = JSON.parse(sessionStorage.getItem('femalin:list') || 'null'); } catch (e) {}
  document.querySelectorAll('a[data-list-link]').forEach(function (a) {
    if (saved && saved.search) a.setAttribute('href', '/peptides/' + saved.search);
    a.addEventListener('click', function () {
      try { sessionStorage.setItem('femalin:restore', '1'); } catch (e) {}
    });
  });
  // The "Return to the peptide list" buttons on profiles do the same.
  document.querySelectorAll('main a.hm-btn[href="/peptides/"]').forEach(function (a) {
    if (!document.querySelector('.profile-meta')) return;
    if (saved && saved.search) a.setAttribute('href', '/peptides/' + saved.search);
    a.addEventListener('click', function () {
      try { sessionStorage.setItem('femalin:restore', '1'); } catch (e) {}
    });
  });
})();
