/* ==========================================================================
   على بابك أوتو — interactions
   ========================================================================== */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var WA_NUMBER = '966546703066';

  /* ---------- Sticky header ---------- */
  var header = document.getElementById('siteHeader');
  var menuOpen = false;
  if (header) {
    var lastY = window.scrollY;
    var onScroll = function () {
      var y = window.scrollY;
      header.classList.toggle('is-stuck', y > 12);
      // hide on the way down, come back as soon as the reader scrolls up
      if (menuOpen || y <= 140) {
        header.classList.remove('is-hidden');
      } else if (y > lastY + 6) {
        header.classList.add('is-hidden');
      } else if (y < lastY - 6) {
        header.classList.remove('is-hidden');
      }
      lastY = y;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---------- Mobile nav ---------- */
  var toggle = document.getElementById('navToggle');
  var links = document.getElementById('navLinks');
  var backdrop = document.getElementById('navBackdrop');
  var navClose = document.getElementById('navClose');
  if (toggle && links) {
    var setMenu = function (open) {
      links.classList.toggle('is-open', open);
      if (backdrop) backdrop.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      menuOpen = open;
      document.documentElement.style.overflow = open ? 'hidden' : '';
      if (open && navClose) setTimeout(function () { navClose.focus(); }, 220);
      if (open && header) header.classList.remove('is-hidden');
    };
    toggle.addEventListener('click', function () {
      setMenu(!links.classList.contains('is-open'));
    });
    if (navClose) navClose.addEventListener('click', function () { setMenu(false); toggle.focus(); });
    if (backdrop) backdrop.addEventListener('click', function () { setMenu(false); });
    links.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && links.classList.contains('is-open')) { setMenu(false); toggle.focus(); }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 960 && links.classList.contains('is-open')) setMenu(false);
    });
  }

  /* ---------- Scroll reveal ---------- */
  var revealItems = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry, i) {
        if (entry.isIntersecting) {
          var el = entry.target;
          var delay = Math.min(parseInt(el.dataset.delay || '0', 10), 400);
          setTimeout(function () { el.classList.add('is-in'); }, delay);
          io.unobserve(el);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    revealItems.forEach(function (el, i) {
      // stagger siblings that share a parent grid
      if (!el.dataset.delay) {
        var siblings = el.parentElement ? Array.prototype.slice.call(el.parentElement.children).filter(function (c) { return c.hasAttribute('data-reveal'); }) : [];
        var idx = siblings.indexOf(el);
        if (idx > 0 && siblings.length > 1) el.dataset.delay = String(Math.min(idx * 90, 360));
      }
      io.observe(el);
    });
  } else {
    revealItems.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------- Counters ---------- */
  var counters = document.querySelectorAll('[data-count]');
  if (counters.length && 'IntersectionObserver' in window && !reduceMotion) {
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var target = parseFloat(el.dataset.count);
        var start = performance.now();
        var dur = 1100;
        var step = function (now) {
          var p = Math.min((now - start) / dur, 1);
          var eased = 1 - Math.pow(1 - p, 3);
          el.textContent = Math.round(target * eased).toString();
          if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
        // safety net: land on the final value even if rAF is throttled
        setTimeout(function () { el.textContent = Math.round(target).toString(); }, dur + 250);
        co.unobserve(el);
      });
    }, { threshold: 0.6 });
    counters.forEach(function (c) { co.observe(c); });
  }

  /* ---------- 3D tilt on hero + cards ---------- */
  function attachTilt(el, max) {
    if (!el || reduceMotion || window.matchMedia('(hover: none)').matches) return;
    var raf = null;
    el.addEventListener('mousemove', function (e) {
      var r = el.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width - 0.5;
      var py = (e.clientY - r.top) / r.height - 0.5;
      if (raf) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(function () {
        el.style.transform = 'perspective(1200px) rotateY(' + (px * max).toFixed(2) + 'deg) rotateX(' + (-py * max * 0.7).toFixed(2) + 'deg)';
      });
    });
    el.addEventListener('mouseleave', function () {
      if (raf) cancelAnimationFrame(raf);
      el.style.transform = '';
    });
  }
  attachTilt(document.getElementById('heroFrame'), 12);

  document.querySelectorAll('.card, .fact, .area').forEach(function (card) {
    if (reduceMotion) return;
    card.addEventListener('mousemove', function (e) {
      var r = card.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width - 0.5;
      var py = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = 'translateY(-6px) rotateY(' + (px * 5).toFixed(2) + 'deg) rotateX(' + (-py * 5).toFixed(2) + 'deg)';
    });
    card.addEventListener('mouseleave', function () { card.style.transform = ''; });
  });

  /* ---------- Year ---------- */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- WhatsApp form ---------- */
  var form = document.getElementById('waForm');
  if (form) {
    var statusEl = document.getElementById('formStatus');
    // Arabic strings live in the markup/call sites; English comes from i18n.js
    var t = function (key, arabic) {
      if (document.documentElement.lang === 'en' && window.I18N && window.I18N.t) {
        return window.I18N.t(key) || arabic;
      }
      return arabic;
    };

    var setError = function (field, on) {
      var wrap = field.closest('.field');
      if (wrap) wrap.classList.toggle('field--error', on);
      field.setAttribute('aria-invalid', on ? 'true' : 'false');
    };

    var validate = function () {
      var ok = true;
      var required = form.querySelectorAll('[data-required]');
      required.forEach(function (field) {
        var value = (field.value || '').trim();
        var valid = value.length > 1;
        if (field.name === 'phone') {
          var digits = value.replace(/[^\d]/g, '');
          valid = /^(?:966)?0?5\d{8}$/.test(digits) || /^05\d{8}$/.test(digits);
        }
        if (!valid) ok = false;
        setError(field, !valid);
      });
      return ok;
    };

    form.querySelectorAll('[data-required]').forEach(function (field) {
      field.addEventListener('input', function () {
        if (field.closest('.field').classList.contains('field--error')) setError(field, false);
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      statusEl.className = 'form__status';
      if (!validate()) {
        statusEl.className = 'form__status is-err';
        statusEl.textContent = t('form.errRequired', 'راجع الحقول المطلوبة من فضلك.');
        var firstErr = form.querySelector('.field--error input, .field--error select, .field--error textarea');
        if (firstErr) firstErr.focus();
        return;
      }

      var data = {
        name: (form.name.value || '').trim(),
        phone: (form.phone.value || '').trim(),
        car: (form.car.value || '').trim(),
        service: form.service.options[form.service.selectedIndex].text,
        area: form.area.options[form.area.selectedIndex].text,
        note: (form.note.value || '').trim()
      };

      var isEn = document.documentElement.lang === 'en';
      var lines = isEn
        ? ['Hello Ali Babak Auto,', 'Name: ' + data.name, 'Phone: ' + data.phone, 'Car: ' + data.car, 'Service: ' + data.service, 'Area: ' + data.area]
        : ['مرحبًا على بابك أوتو،', 'الاسم: ' + data.name, 'الجوال: ' + data.phone, 'السيارة: ' + data.car, 'الخدمة: ' + data.service, 'المنطقة: ' + data.area];
      if (data.note) lines.push((isEn ? 'Notes: ' : 'ملاحظات: ') + data.note);

      var url = 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(lines.join('\n'));
      var win = window.open(url, '_blank', 'noopener');
      if (!win) {
        statusEl.className = 'form__status is-ok';
        statusEl.innerHTML = t('form.popupBlocked', 'افتح واتساب من هنا: ') +
          '<a href="' + url + '" target="_blank" rel="noopener">WhatsApp</a>';
      } else {
        statusEl.className = 'form__status is-ok';
        statusEl.textContent = t('form.sent', 'تم تجهيز رسالتك في واتساب — ابعت الرسالة وهنرد عليك.');
        form.reset();
      }
    });
  }
})();
