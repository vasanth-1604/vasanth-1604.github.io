/* ============================================================
   VASANTH A — Portfolio JS
   Mobile nav · Incident board · Lightbox · Contact
   ============================================================ */

'use strict';

/* ── Mobile nav ── */
(function () {
  const hamburger  = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('nav-mobile');
  const backdrop   = document.getElementById('nav-backdrop');
  if (!hamburger || !mobileMenu) return;

  function openNav() {
    mobileMenu.classList.add('open');
    backdrop && backdrop.classList.add('open');
    document.body.classList.add('nav-open');
    hamburger.setAttribute('aria-expanded', 'true');
  }

  function closeNav() {
    mobileMenu.classList.remove('open');
    backdrop && backdrop.classList.remove('open');
    document.body.classList.remove('nav-open');
    hamburger.setAttribute('aria-expanded', 'false');
  }

  hamburger.addEventListener('click', () => {
    mobileMenu.classList.contains('open') ? closeNav() : openNav();
  });

  // Close when a nav link is tapped
  mobileMenu.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', closeNav);
  });

  // Close when backdrop is tapped
  backdrop && backdrop.addEventListener('click', closeNav);

  // Close on Escape
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && mobileMenu.classList.contains('open')) closeNav();
  });
})();

/* ── Nav scroll border ── */
(function () {
  const nav = document.querySelector('nav');
  if (!nav) return;
  const update = () => {
    nav.style.borderBottomColor = window.scrollY > 10 ? 'var(--border)' : 'transparent';
  };
  window.addEventListener('scroll', update, { passive: true });
  update();
})();

/* ── Active nav link ── */
(function () {
  const sections = document.querySelectorAll('section[id]');
  const links    = document.querySelectorAll('.nav-links a');
  if (!sections.length || !links.length || !('IntersectionObserver' in window)) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        links.forEach(a => {
          const active = a.getAttribute('href') === '#' + entry.target.id;
          a.style.color = active ? 'var(--text)' : '';
        });
      }
    });
  }, { rootMargin: '-40% 0px -55% 0px' });

  sections.forEach(s => observer.observe(s));
})();

/* ── Incident board — accordion ── */
(function () {
  const board = document.getElementById('incident-board');
  if (!board) return;

  board.addEventListener('click', e => {
    const header = e.target.closest('.incident-card-header');
    if (!header) return;

    const card = header.closest('.incident-card');
    const isOpen = card.classList.toggle('open');

    // Update ARIA
    header.setAttribute('aria-expanded', String(isOpen));

    // Close other cards (optional — remove if you prefer multi-open)
    board.querySelectorAll('.incident-card.open').forEach(other => {
      if (other !== card) {
        other.classList.remove('open');
        other.querySelector('.incident-card-header')?.setAttribute('aria-expanded', 'false');
      }
    });
  });

  // Keyboard support — Enter / Space on header
  board.addEventListener('keydown', e => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const header = e.target.closest('.incident-card-header');
    if (!header) return;
    e.preventDefault();
    header.click();
  });
})();

/* ── Image lightbox ── */
(function () {
  const lightbox  = document.getElementById('lightbox');
  const lbImg     = document.getElementById('lightbox-img');
  const lbClose   = document.getElementById('lightbox-close');
  if (!lightbox || !lbImg || !lbClose || typeof lightbox.showModal !== 'function') return;

  let opener;
  const open = (visual, img) => {
    opener = visual;
    lbImg.src = img.currentSrc || img.src;
    lbImg.alt = img.alt;
    lightbox.showModal();
    document.body.classList.add('lightbox-open');
    lbClose.focus();
  };

  document.querySelectorAll('.cs-visual').forEach(visual => {
    const img = visual.querySelector('img');
    if (!img) return;

    visual.addEventListener('click', () => open(visual, img));
    visual.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        open(visual, img);
      }
    });
  });

  lbClose.addEventListener('click', () => lightbox.close());
  lightbox.addEventListener('click', e => {
    if (e.target === lightbox) lightbox.close();
  });
  lightbox.addEventListener('close', () => {
    if (lightbox.open) return;

    document.body.classList.remove('lightbox-open');
    lbImg.removeAttribute('src');
    opener?.focus({ preventScroll: true });
    opener = null;
  });
})();

/* ── Email copy ── */
(function () {
  const EMAIL = 'a.vasanth1602@gmail.com';
  document.querySelectorAll('[data-copy-email]').forEach(el => {
    el.addEventListener('click', async (e) => {
      e.preventDefault();
      try {
        await navigator.clipboard.writeText(EMAIL);
        const valueEl = el.querySelector('.contact-link-value');
        if (valueEl) {
          const orig = valueEl.textContent;
          valueEl.textContent = 'Copied to clipboard';
          valueEl.style.color = 'var(--green)';
          setTimeout(() => {
            valueEl.textContent = orig;
            valueEl.style.color = '';
          }, 2000);
        }
      } catch (_) {
        window.location.href = 'mailto:' + EMAIL;
      }
    });
  });
})();

/* ── Formspree contact form ── */
(function () {
  const form   = document.getElementById('contact-form');
  const status = document.getElementById('form-status');
  if (!form || !status) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const btn = form.querySelector('.btn-submit');
    if (btn.disabled) return;

    const orig = btn.textContent;
    btn.textContent = 'Sending…';
    btn.disabled = true;
    status.textContent = '';

    try {
      const res = await fetch(form.action, {
        method: form.method,
        body: new FormData(form),
        headers: { Accept: 'application/json' }
      });

      if (res.ok) {
        form.reset();
        status.textContent = 'Message sent — I\'ll reply soon.';
        status.style.color = 'var(--green)';
      } else {
        throw new Error('non-ok');
      }
    } catch (_) {
      status.textContent = 'Something went wrong. Email me directly.';
      status.style.color = 'var(--red)';
    } finally {
      btn.textContent = orig;
      btn.disabled = false;
    }
  });
})();
