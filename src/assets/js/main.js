// Site-wide behaviour: mobile menu and "return to the peptide list" state.
(function () {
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

  // Home page: the header takes on the colour of the chapter it is passing over.
  var header = document.querySelector('.site-header');
  var toned = document.querySelectorAll('[data-tone]');
  if (header && toned.length) {
    var root = document.documentElement;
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
      var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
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
  document.querySelectorAll('main a.btn[href="/peptides/"]').forEach(function (a) {
    if (!document.querySelector('.profile-meta')) return;
    if (saved && saved.search) a.setAttribute('href', '/peptides/' + saved.search);
    a.addEventListener('click', function () {
      try { sessionStorage.setItem('femalin:restore', '1'); } catch (e) {}
    });
  });
})();
