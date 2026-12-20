/* ============================================================
   VASANTH A — Portfolio JS
   Mobile nav · Incident board · Lightbox · Contact
   ============================================================ */

'use strict';

(function () {
  const root = document.documentElement;
  const button = document.querySelector('.theme-toggle');

  function updateLabel() {
    const next = root.dataset.theme === 'light' ? 'dark' : 'light';
    button.title = 'Switch to ' + next + ' mode';
    button.setAttribute('aria-label', button.title);
  }

  updateLabel();
  button.hidden = false;
  button.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
    updateLabel();
    try {
      localStorage.setItem('portfolio-theme', root.dataset.theme);
    } catch {
      // The selected theme still works for this page view.
    }
  });
})();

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
    if (e.key === 'Escape' && mobileMenu.classList.contains('open')) {
      closeNav();
      hamburger.focus();
    }
  });

  const mobileViewport = window.matchMedia('(max-width: 768px)');
  mobileViewport.addEventListener('change', event => {
    if (!event.matches) closeNav();
  });
})();

/* ── Nav scroll border ── */
(function () {
  const nav = document.querySelector('.site-nav');
  if (!nav) return;
  const update = () => {
    nav.style.borderBottomColor = window.scrollY > 10 ? 'var(--border)' : 'transparent';
  };
  window.addEventListener('scroll', update, { passive: true });
  update();
})();

/* ── Active nav link ── */
(function () {
  const sections = document.querySelectorAll('main > section[id]');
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

/* ── VoteSecure incident viewer ─────────────────────────── */
(function () {
  const viewer = document.getElementById('incident-viewer');
  if (!viewer) return;

  const tablist = viewer.querySelector('[data-incident-tabs]');
  if (!tablist) return;
  const tabs = Array.from(tablist.querySelectorAll('button[data-incident-panel]'));
  const panels = tabs.map(tab => document.getElementById(tab.dataset.incidentPanel));
  if (!tabs.length || panels.some(panel => !panel)) return;

  function select(index, focus = false) {
    tabs.forEach((tab, i) => {
      const selected = index === i;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      panels[i].hidden = !selected;
    });
    if (focus) tabs[index].focus();
  }

  tablist.setAttribute('role', 'tablist');
  tablist.setAttribute('aria-label', 'Featured VoteSecure incidents');
  tabs.forEach((tab, index) => {
    const panel = panels[index];
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', panel.id);
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', tab.id);
    panel.removeAttribute('aria-label');
    panel.tabIndex = 0;

    tab.addEventListener('click', () => select(index));
    tab.addEventListener('keydown', event => {
      let next;
      switch (event.key) {
        case 'ArrowRight':
        case 'ArrowDown': next = (index + 1) % tabs.length; break;
        case 'ArrowLeft':
        case 'ArrowUp': next = (index - 1 + tabs.length) % tabs.length; break;
        case 'Home': next = 0; break;
        case 'End': next = tabs.length - 1; break;
        default: return;
      }
      event.preventDefault();
      select(next, true);
    });
  });

  select(0);
  tablist.hidden = false;
  viewer.classList.add('is-enhanced');
})();

/* Deployment walkthrough */
(function () {
  const picker = document.querySelector('.stage-picker');
  if (!picker) return;
  const buttons = Array.from(picker.querySelectorAll('button'));
  const notes = buttons.map(button => document.getElementById(button.getAttribute('aria-controls')));
  const screens = document.querySelectorAll('.walkthrough-screens figure');

  function selectStage(index) {
    const active = notes[index];
    buttons.forEach((button, position) => {
      button.setAttribute('aria-pressed', String(position === index));
      notes[position].hidden = position !== index;
    });
    screens.forEach(screen => {
      screen.hidden = screen.id !== active.dataset.screen;
      screen.dataset.stage = active.id;
    });
  }

  buttons.forEach((button, index) => {
    button.addEventListener('click', () => selectStage(index));
  });
  selectStage(0);
  picker.hidden = false;
})();

/* Animate each case study once, only when it comes into view. */
(function () {
  if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('in-view');
      observer.unobserve(entry.target);
    }
  });
  document.querySelectorAll('.latency-chart, .viewer-layout, .ml-showcase, .timeline-item, .work-entry, .skill-group')
    .forEach(element => observer.observe(element));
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
    lbImg.src = visual.href;
    lbImg.alt = img.alt;
    lightbox.showModal();
    document.body.classList.add('lightbox-open');
    lbClose.focus();
  };

  document.querySelectorAll('a[data-lightbox]').forEach(link => {
    const img = document.getElementById(link.dataset.lightbox);
    if (!img) return;

    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      open(link, img);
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
  document.querySelectorAll('[data-copy-email]').forEach(link => {
    const value = link.querySelector('.contact-link-value');
    const email = value.textContent.trim();
    let restoreTimer;

    link.addEventListener('click', async event => {
      event.preventDefault();
      try {
        await navigator.clipboard.writeText(email);
        clearTimeout(restoreTimer);
        value.textContent = 'Copied to clipboard';
        value.style.color = 'var(--green)';
        restoreTimer = setTimeout(() => {
          value.textContent = email;
          value.style.color = '';
        }, 2000);
      } catch {
        window.location.href = link.href;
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
