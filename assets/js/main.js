/* North Legon Little Campus — site behaviour
   No dependencies. Progressive enhancement: everything degrades gracefully. */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------------------------------------------------------
     Mobile navigation
     --------------------------------------------------------------- */
  var toggle = document.getElementById('navToggle');
  var nav = document.getElementById('primaryNav');

  function closeNav() {
    if (!nav) return;
    nav.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open menu');
  }

  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) closeNav();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeNav();
    });
    document.addEventListener('click', function (e) {
      if (!nav.classList.contains('open')) return;
      if (!nav.contains(e.target) && !toggle.contains(e.target)) closeNav();
    });
  }

  /* ---------------------------------------------------------------
     Header shadow on scroll
     --------------------------------------------------------------- */
  var header = document.getElementById('siteHeader');
  var onScroll = function () {
    if (header) header.classList.toggle('scrolled', window.scrollY > 8);
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------------------------------------------------------------
     Gallery — built from one source list, with lightbox
     --------------------------------------------------------------- */
  var PHOTOS = [
    ['graduating-class',        "The graduating class with staff at the first A Level and third IGCSE graduation, 2021"],
    ['graduation-address',      'A graduand delivers an address at the graduation ceremony'],
    ['graduation-certificate',  'A graduate receives a certificate on stage'],
    ['school-choir',            'Young graduates in orange caps and gowns at the Speech and Prize Giving Day'],
    ['prize-giving-awards',     'Students receiving awards at the Speech and Prize Giving Day'],
    ['pupils-prize-day',        'Pupils collecting prizes on Speech and Prize Giving Day'],
    ['cultural-dance',          'Pupils performing a cultural dance'],
    ['ballet-performance',      'A ballet performance by pre-school pupils'],
    ['traditional-horn',        'A student in kente with a traditional horn'],
    ['singing-performance',     'A pupil singing at a school programme'],
    ['music-class',             'A music lesson in the keyboard room'],
    ['piano-lesson',            'A pupil practising at the keyboard'],
    ['guitar-lesson',           'An after-school guitar lesson'],
    ['science-activity',        'Students carrying out a practical science activity'],
    ['art-craft-display',       'Art and craft work on display'],
    ['literacy-awareness',      'Pupils taking part in an awareness day with placards'],
    ['preschool-line-up',       'Pre-school pupils lining up on campus'],
    ['campus-building',         'The North Legon Little Campus school building']
  ];
  var CAMPUS_SET = { 'campus-building': 1 };

  function photoPath(slug, ext) {
    return 'assets/img/' + (CAMPUS_SET[slug] ? 'campus/' : 'gallery/') + slug + '.' + ext;
  }

  var grid = document.getElementById('galleryGrid');
  if (grid) {
    var frag = document.createDocumentFragment();
    PHOTOS.forEach(function (p, i) {
      var slug = p[0], caption = p[1];
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'gal-item reveal';
      btn.dataset.index = String(i);
      btn.setAttribute('aria-label', 'View photo: ' + caption);
      btn.innerHTML =
        '<picture>' +
          '<source type="image/webp" srcset="' + photoPath(slug, 'webp') + '">' +
          '<img src="' + photoPath(slug, 'jpg') + '" alt="' + caption.replace(/"/g, '&quot;') + '" loading="lazy" decoding="async">' +
        '</picture>' +
        '<span class="gal-cap">' + caption + '</span>';
      frag.appendChild(btn);
    });
    grid.appendChild(frag);
  }

  /* lightbox */
  var lb = document.getElementById('lightbox');
  var lbImg = document.getElementById('lbImg');
  var lbCap = document.getElementById('lbCap');
  var current = 0;
  var lastFocused = null;

  function show(i) {
    current = (i + PHOTOS.length) % PHOTOS.length;
    var p = PHOTOS[current];
    lbImg.src = photoPath(p[0], 'jpg');
    lbImg.alt = p[1];
    lbCap.textContent = p[1] + '  (' + (current + 1) + ' of ' + PHOTOS.length + ')';
  }

  function openLb(i) {
    if (!lb) return;
    lastFocused = document.activeElement;
    show(i);
    lb.hidden = false;
    document.body.style.overflow = 'hidden';
    document.getElementById('lbClose').focus();
  }

  function closeLb() {
    if (!lb) return;
    lb.hidden = true;
    document.body.style.overflow = '';
    if (lastFocused) lastFocused.focus();
  }

  if (grid && lb) {
    grid.addEventListener('click', function (e) {
      var item = e.target.closest('.gal-item');
      if (item) openLb(Number(item.dataset.index));
    });
    document.getElementById('lbClose').addEventListener('click', closeLb);
    document.getElementById('lbPrev').addEventListener('click', function () { show(current - 1); });
    document.getElementById('lbNext').addEventListener('click', function () { show(current + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
    document.addEventListener('keydown', function (e) {
      if (lb.hidden) return;
      if (e.key === 'Escape') closeLb();
      else if (e.key === 'ArrowLeft') show(current - 1);
      else if (e.key === 'ArrowRight') show(current + 1);
      else if (e.key === 'Tab') {
        // keep focus inside the dialog
        var f = lb.querySelectorAll('button');
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  }

  /* ---------------------------------------------------------------
     Scroll reveal
     --------------------------------------------------------------- */
  var revealables = document.querySelectorAll('.reveal');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealables.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry, i) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var siblings = Array.prototype.slice.call(el.parentElement.children).indexOf(el);
        el.style.transitionDelay = Math.min(siblings, 6) * 60 + 'ms';
        el.classList.add('in');
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    revealables.forEach(function (el) { io.observe(el); });
  }

  /* ---------------------------------------------------------------
     Scroll spy — highlight the section in view
     --------------------------------------------------------------- */
  var links = Array.prototype.slice.call(document.querySelectorAll('.nav-list a[href^="#"]'));
  var sections = links
    .map(function (a) { return document.querySelector(a.getAttribute('href')); })
    .filter(Boolean);

  if (sections.length && 'IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (a) {
          a.classList.toggle('active', a.getAttribute('href') === '#' + entry.target.id);
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { spy.observe(s); });
  }

  /* ---------------------------------------------------------------
     Contact form
     Static hosting has no backend, so this composes an email.
     To receive submissions on-site, set ENDPOINT to a form service
     (Formspree, Basin, Web3Forms …) and it will POST instead.
     --------------------------------------------------------------- */
  var ENDPOINT = '';            // e.g. 'https://formspree.io/f/xxxxxxx'
  var TO = 'info@nllittlecampus.edu.gh';

  var form = document.getElementById('contactForm');
  var note = document.getElementById('formNote');

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();

      var fields = ['name', 'email', 'message'];
      var ok = true;
      fields.forEach(function (n) {
        var el = form.elements[n];
        var valid = el.value.trim() !== '' && el.checkValidity();
        el.setAttribute('aria-invalid', String(!valid));
        if (!valid && ok) { el.focus(); ok = false; }
      });
      if (!ok) {
        note.innerHTML = '<strong>Please complete the required fields</strong> — name, a valid email address, and your message.';
        return;
      }

      var name = form.elements.name.value.trim();
      var email = form.elements.email.value.trim();
      var subject = form.elements.subject.value.trim() || 'Website enquiry';
      var message = form.elements.message.value.trim();

      if (ENDPOINT) {
        var btn = form.querySelector('button[type="submit"]');
        btn.disabled = true;
        btn.textContent = 'Sending…';
        fetch(ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ name: name, email: email, subject: subject, message: message })
        }).then(function (r) {
          if (!r.ok) throw new Error('Request failed');
          form.reset();
          note.innerHTML = '<strong>Thank you.</strong> Your enquiry has been sent — the school office will be in touch.';
        }).catch(function () {
          note.innerHTML = '<strong>Sorry, that did not send.</strong> Please email <a href="mailto:' + TO + '">' + TO + '</a> directly.';
        }).finally(function () {
          btn.disabled = false;
          btn.textContent = 'Send enquiry';
        });
        return;
      }

      var body = 'Name: ' + name + '\nEmail: ' + email + '\n\n' + message + '\n';
      window.location.href = 'mailto:' + TO +
        '?subject=' + encodeURIComponent(subject) +
        '&body=' + encodeURIComponent(body);
      note.innerHTML = 'Your email app should now be open with the message ready to send. ' +
        'If nothing happened, email <a href="mailto:' + TO + '">' + TO + '</a> directly.';
    });
  }

  /* ---------------------------------------------------------------
     Footer year
     --------------------------------------------------------------- */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
