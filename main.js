/* Capitol Automotive LLC — main.js */

(function () {
  'use strict';

  /* ── Mobile nav ──────────────────────────────────────────── */
  const toggle = document.getElementById('nav-toggle');
  const panel  = document.getElementById('nav-panel');

  if (toggle && panel) {
    toggle.addEventListener('click', function () {
      const isOpen = panel.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(isOpen));
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    /* Close on Escape */
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && panel.classList.contains('open')) {
        panel.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
        toggle.focus();
      }
    });

    /* Close when a link inside the panel is clicked */
    panel.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') {
        panel.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      }
    });
  }

  /* ── Active nav link ─────────────────────────────────────── */
  var page = window.location.pathname.split('/').pop() || 'index.html';
  if (page === '') page = 'index.html';

  document.querySelectorAll('.nav-link').forEach(function (link) {
    var href = link.getAttribute('href');
    if (href === page) {
      link.setAttribute('aria-current', 'page');
    }
  });

  /* ── Scroll fade-in (respects prefers-reduced-motion) ───── */
  var prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!prefersReduced) {
    var fadeEls = document.querySelectorAll('.fade-in');
    if (fadeEls.length && 'IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.1 });

      fadeEls.forEach(function (el) { io.observe(el); });
    }
  } else {
    /* If motion is reduced, show everything immediately */
    document.querySelectorAll('.fade-in').forEach(function (el) {
      el.classList.add('visible');
    });
  }

  /* ── Contact form ─────────────────────────────────────────── */
  var form = document.getElementById('contact-form');
  if (form) {
    var fields = [
      { id: 'f-name',    errorId: 'err-name',    msg: 'Please enter your name.' },
      { id: 'f-phone',   errorId: 'err-phone',   msg: 'Please enter a phone number.' },
      { id: 'f-message', errorId: 'err-message', msg: 'Please enter a message.' },
    ];

    /* Clear individual error on input */
    fields.forEach(function (f) {
      var input = document.getElementById(f.id);
      var errEl = document.getElementById(f.errorId);
      if (!input || !errEl) return;

      input.addEventListener('input', function () {
        if (input.value.trim()) {
          input.setAttribute('aria-invalid', 'false');
          errEl.classList.remove('show');
        }
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      var valid = true;
      var firstInvalid = null;

      fields.forEach(function (f) {
        var input = document.getElementById(f.id);
        var errEl = document.getElementById(f.errorId);
        if (!input || !errEl) return;

        if (!input.value.trim()) {
          input.setAttribute('aria-invalid', 'true');
          errEl.textContent = f.msg;
          errEl.classList.add('show');
          if (!firstInvalid) firstInvalid = input;
          valid = false;
        } else {
          input.setAttribute('aria-invalid', 'false');
          errEl.classList.remove('show');
        }
      });

      if (!valid) {
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      var btn     = form.querySelector('.form-btn');
      var success = document.getElementById('form-success');

      btn.disabled    = true;
      btn.textContent = 'Sending…';

      /* Simulate async submission */
      setTimeout(function () {
        btn.disabled    = false;
        btn.textContent = 'Send Message';
        form.reset();
        if (success) {
          success.classList.add('show');
          success.focus();
        }
      }, 1200);
    });
  }
})();
