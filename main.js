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

/* ─────────────────────────────────────────────────────────────
   Repair Cost Estimator
   ───────────────────────────────────────────────────────────── */
(function () {
  'use strict';

  if (!document.getElementById('est-step-1')) return;

  /* ── Price lookup table ──────────────────────────────────── */
  var DATA = {
    sedan: {
      'oil-change':    { range: '$45–$75',   urgency: 'soon', note: 'Conventional or full-synthetic oil plus filter — the single most important routine service for your engine.' },
      'brakes':        { range: '$180–$280', urgency: 'now',  note: 'Includes brake pads and rotors for one axle. Price varies by part quality and vehicle model — we use quality parts, not cheap imports.' },
      'tire-rotation': { range: '$25–$40',   urgency: 'wait', note: 'Rotating all four tires evens out wear patterns and can add thousands of miles to your tread life.' },
      'battery':       { range: '$120–$180', urgency: 'soon', note: 'Battery replacement with a load test included. Parts and labor, out the door.' },
      'diagnostics':   { range: '$75–$120',  urgency: 'now',  note: 'Full OBD scan plus technician review to pinpoint exactly what’s triggering your warning lights.' },
      'exhaust':       { range: '$150–$350', urgency: 'soon', note: 'Muffler, pipe, or catalytic converter repair. Final cost depends on which section needs work.' },
      'towing':        { range: '$75–$125',  urgency: 'now',  note: 'Flat-rate towing within the Hartford area, straight to our shop on Capitol Ave.' },
      'body-work':     { range: 'Varies — free in-person estimate', urgency: 'wait', note: 'Every collision and dent job is unique. Come in and we’ll give you a written estimate on the spot — no charge.' }
    },
    suv: {
      'oil-change':    { range: '$55–$85',   urgency: 'soon', note: 'Larger engines and higher oil capacity mean slightly more cost, but it’s still your most important routine service.' },
      'brakes':        { range: '$220–$340', urgency: 'now',  note: 'Heavier vehicles need more stopping power and larger components. We stock the right parts for trucks and SUVs.' },
      'tire-rotation': { range: '$30–$50',   urgency: 'wait', note: 'Rotating all four tires evens out wear on larger footprints and extends the life of expensive truck and SUV tires.' },
      'battery':       { range: '$140–$200', urgency: 'soon', note: 'SUVs and trucks often need higher-capacity batteries. Parts and labor included.' },
      'diagnostics':   { range: '$75–$120',  urgency: 'now',  note: 'Full OBD scan plus technician review to find exactly what’s triggering your warning lights.' },
      'exhaust':       { range: '$200–$450', urgency: 'soon', note: 'Larger exhaust systems and heavier-duty parts for trucks and SUVs. Cost depends on which section needs attention.' },
      'towing':        { range: '$75–$125',  urgency: 'now',  note: 'Flat-rate towing within the Hartford area, straight to our shop on Capitol Ave.' },
      'body-work':     { range: 'Varies — free in-person estimate', urgency: 'wait', note: 'Every collision and dent job is unique. Come in and we’ll give you a written estimate on the spot — no charge.' }
    },
    luxury: {
      'oil-change':    { range: '$85–$130',  urgency: 'soon', note: 'European and luxury vehicles typically require full synthetic oil and OEM-spec filters. Worth doing right every time.' },
      'brakes':        { range: '$280–$420', urgency: 'now',  note: 'Performance brake systems and OEM-spec parts. Brakes are not where you cut corners on a luxury vehicle.' },
      'tire-rotation': { range: '$40–$60',   urgency: 'wait', note: 'Staggered fitments and TPMS sensors can add time, but it’s still the most cost-effective way to protect expensive tires.' },
      'battery':       { range: '$180–$280', urgency: 'now',  note: 'Many luxury vehicles require battery registration after replacement. We handle the full process, not just the swap.' },
      'diagnostics':   { range: '$95–$150',  urgency: 'now',  note: 'Advanced scanning for European and luxury makes. Some manufacturer codes require dealer-level tooling — we have it.' },
      'exhaust':       { range: '$250–$500', urgency: 'soon', note: 'OEM-spec materials and precision fit for luxury exhaust systems. Cost depends on which section needs repair.' },
      'towing':        { range: '$75–$125',  urgency: 'now',  note: 'Flat-rate towing within the Hartford area, straight to our shop on Capitol Ave.' },
      'body-work':     { range: 'Varies — free in-person estimate', urgency: 'wait', note: 'Precision color matching and OEM paint codes for luxury finishes. Come in for a free written estimate.' }
    }
  };
  /* Truck shares SUV pricing */
  DATA['truck'] = DATA['suv'];

  var URGENCY = {
    now:  { label: 'Do This Now',     cls: 'est-urgency--now',
      svg: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>' },
    soon: { label: 'Schedule Soon',   cls: 'est-urgency--soon',
      svg: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>' },
    wait: { label: 'Can Wait a Week', cls: 'est-urgency--wait',
      svg: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>' }
  };

  var PHONE_SVG = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 13a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.6 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 9.91a16 16 0 0 0 6.18 6.18l.95-.95a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 17.4z"/></svg>';

  /* ── DOM refs ────────────────────────────────────────────── */
  var step1       = document.getElementById('est-step-1');
  var step2       = document.getElementById('est-step-2');
  var resultEl    = document.getElementById('est-result');
  var resetWrap   = document.getElementById('est-reset-wrap');
  var resetBtn    = document.getElementById('est-reset');
  var vehicleBtns = document.querySelectorAll('[data-vehicle]');
  var serviceBtns = document.querySelectorAll('[data-service]');

  var selectedVehicle = null;
  var selectedService = null;
  var prefersReduced  = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── Animation helpers ───────────────────────────────────── */
  function revealEl(el) {
    el.hidden = false;
    if (prefersReduced) {
      el.classList.add('visible');
    } else {
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          el.classList.add('visible');
        });
      });
    }
  }

  function hideEl(el) {
    el.classList.remove('visible');
    el.hidden = true;
  }

  /* Result uses opacity-only (no hidden attr) so aria-live works */
  function showResult(vehicle, service) {
    var d = DATA[vehicle][service];
    var u = URGENCY[d.urgency];

    var vehicleBtn  = document.querySelector('[data-vehicle="' + vehicle + '"]');
    var serviceBtn  = document.querySelector('[data-service="' + service + '"]');
    var vehicleName = vehicleBtn ? vehicleBtn.querySelector('.est-btn-text').textContent : vehicle;
    var serviceName = serviceBtn ? serviceBtn.querySelector('.est-btn-text').textContent : service;

    resultEl.innerHTML =
      '<div class="est-result-header">' +
        '<div>' +
          '<div class="est-result-service">' + vehicleName + ' — ' + serviceName + '</div>' +
          '<div class="est-result-price">' + d.range + '</div>' +
        '</div>' +
        '<span class="est-urgency ' + u.cls + '">' +
          u.svg + u.label +
        '</span>' +
      '</div>' +
      '<p class="est-result-note">' + d.note + '</p>' +
      '<div class="est-result-ctas">' +
        '<a class="btn btn-red btn-lg" href="tel:8602362602">' +
          PHONE_SVG + 'Call Capitol for Your Exact Quote' +
        '</a>' +
        '<a class="btn btn-outline" href="services.html">See Our Services</a>' +
      '</div>';

    /* Trigger entrance animation (or instant if reduced-motion) */
    resultEl.classList.remove('visible');
    if (prefersReduced) {
      resultEl.classList.add('visible');
    } else {
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          resultEl.classList.add('visible');
        });
      });
    }
  }

  /* ── Vehicle selection ───────────────────────────────────── */
  vehicleBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var vehicle = btn.dataset.vehicle;

      vehicleBtns.forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
      btn.setAttribute('aria-pressed', 'true');
      selectedVehicle = vehicle;

      /* Reset service selection if vehicle changed */
      if (selectedService) {
        selectedService = null;
        serviceBtns.forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
        resultEl.classList.remove('visible');
        resultEl.innerHTML = '';
        if (resetWrap) hideEl(resetWrap);
      }

      /* Reveal step 2 */
      if (step2.hidden) {
        revealEl(step2);
        /* Move focus to first service button after animation */
        var delay = prefersReduced ? 0 : 300;
        setTimeout(function () {
          var first = step2.querySelector('[data-service]');
          if (first) first.focus();
        }, delay);
      }
    });
  });

  /* ── Service selection ───────────────────────────────────── */
  serviceBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var service = btn.dataset.service;

      serviceBtns.forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
      btn.setAttribute('aria-pressed', 'true');
      selectedService = service;

      showResult(selectedVehicle, service);
      if (resetWrap && resetWrap.hidden) revealEl(resetWrap);
    });
  });

  /* ── Start Over ──────────────────────────────────────────── */
  if (resetBtn) {
    resetBtn.addEventListener('click', function () {
      selectedVehicle = null;
      selectedService = null;

      vehicleBtns.forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
      serviceBtns.forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });

      hideEl(step2);
      if (resetWrap) hideEl(resetWrap);

      /* Clear result after fade-out */
      resultEl.classList.remove('visible');
      setTimeout(function () {
        if (!resultEl.classList.contains('visible')) {
          resultEl.innerHTML = '';
        }
      }, prefersReduced ? 0 : 300);

      /* Return focus to first vehicle button */
      vehicleBtns[0].focus();
    });
  }

  /* Step 1 is always visible — trigger immediately */
  if (step1) revealEl(step1);

})();
