(() => {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Illustrative creatives are drawn with CSS (see .creative in landing.css),
  // so they stay sharp at any size and need no image downloads.
  // l: layout, b: brand, h: headline, p: benefit pills, s: product shape.
  const CREATIVES = [
    { l: 'feature', b: 'Nova', h: 'Deep\nHydration', p: ['Lightweight', 'Fragrance-free'], c1: '#cfe4ff', c2: '#f4f8ff', a: '#1a5cff', pr: '#f6f3ee', cap: '#23253f', s: 'bottle' },
    { l: 'banner', b: 'Luma', h: 'Glow on your terms', p: ['SPF 50', 'Non-greasy'], c1: '#fff1cf', c2: '#ffd98a', a: '#f08a00', pr: '#ffffff', cap: '#f08a00', s: 'tube' },
    { l: 'lifestyle', b: 'Terra', h: 'Calm in\nevery drop', c1: '#d9c9df', c2: '#f3ecf6', ink: '#4a3560', a: '#7b55a0', pr: '#efe6f3', cap: '#4a3560', s: 'jar' },
    { l: 'steps', b: 'Brew', h: 'Fuel your focus', p: ['Scoop', 'Stir', 'Enjoy'], c1: '#f3dfc4', c2: '#fbf2e4', ink: '#3b2a20', a: '#a5622a', pr: '#3b2a20', s: 'box' },
    { l: 'callouts', b: 'Peak', h: 'Built to go further', p: ['Leakproof lid', 'Double wall', 'Grip base'], c1: '#c7d1da', c2: '#eef2f6', a: '#253b54', pr: '#2f4660', cap: '#111a26', s: 'bottle' },
    { l: 'main', a: '#b5532a', pr: '#e9a77c', cap: '#5a2f1c', s: 'tube' },
    { l: 'feature', b: 'Orbit', h: 'Sleep\ndeeper', p: ['Calming blend', 'Nightly use'], c1: '#2a2f63', c2: '#171838', ink: '#ffffff', a: '#8f9bff', pr: '#c9ceff', cap: '#0e1030', s: 'jar' },
    { l: 'banner', b: 'Fresh', h: 'Cleaner. Brighter.', p: ['Plant-based', 'Refill ready'], c1: '#dff5e6', c2: '#b9e6c8', a: '#1f9d57', pr: '#ffffff', cap: '#1f9d57', s: 'bottle' },
    { l: 'lifestyle', b: 'Sol', h: 'Brighter\nmornings', c1: '#ffe9a8', c2: '#fff6d8', ink: '#6b4a00', a: '#e2a400', pr: '#fff9e6', cap: '#e2a400', s: 'bottle' },
    { l: 'feature', b: 'Vital', h: 'Plant-based\npower', p: ['Vegan', 'No added sugar'], c1: '#baceaa', c2: '#e9f1e2', ink: '#2f4a22', a: '#4f7a35', pr: '#f4f1e6', cap: '#2f4a22', s: 'jar' },
    { l: 'steps', b: 'Pure', h: 'Reset your routine', p: ['Cleanse', 'Treat', 'Protect'], c1: '#f9d5d0', c2: '#fdeeea', ink: '#7a2f35', a: '#c2444f', pr: '#ffffff', cap: '#c2444f', s: 'tube' },
    { l: 'callouts', b: 'Kit', h: 'Small tool. Big results.', p: ['Compact', 'Rechargeable', 'Travel case'], c1: '#e4e0d6', c2: '#f7f5ef', a: '#363331', pr: '#4a4744', s: 'box' },
    { l: 'main', a: '#1d4a57', pr: '#7fb8c9', cap: '#1d4a57', s: 'jar' },
    { l: 'feature', b: 'Aqua', h: 'Pure from\nthe source', p: ['BPA-free', 'Easy refill'], c1: '#b9dce3', c2: '#ecf7f9', ink: '#17434d', a: '#1c8aa0', pr: '#ffffff', cap: '#1c8aa0', s: 'bottle' },
    { l: 'banner', b: 'Move', h: 'Made for momentum', p: ['Sweat-proof', 'All-day wear'], c1: '#ffd9c9', c2: '#ffb89c', a: '#e2502a', pr: '#2a2a33', s: 'box' },
    { l: 'lifestyle', b: 'Soft', h: 'Softness\nthat lasts', c1: '#e3ced4', c2: '#f8eff1', ink: '#6a3f4c', a: '#b56a80', pr: '#ffffff', cap: '#b56a80', s: 'tube' },
    { l: 'main', a: '#1a5cff', pr: '#f6f3ee', cap: '#23253f', s: 'bottle' }
  ];

  function creativeMarkup(item, index = 0) {
    const style = [
      `--c1:${item.c1 || '#fff'}`,
      `--c2:${item.c2 || '#fff'}`,
      item.ink ? `--ink-c:${item.ink}` : '',
      `--accent:${item.a}`,
      `--product:${item.pr}`,
      item.cap ? `--cap:${item.cap}` : '',
      item.scale ? `--ps:${item.scale}` : '',
      `--i:${index}`
    ].filter(Boolean).join(';');
    const copy = item.h
      ? `<figcaption class="creative-copy"><small>${item.b}</small><strong>${item.h.replace('\n', '<br>')}</strong></figcaption>`
      : '';
    const pills = item.p?.length
      ? `<ul class="creative-pills">${item.p.map((pill) => `<li>${pill}</li>`).join('')}</ul>`
      : '';
    return `<figure class="creative" data-layout="${item.l}" style="${style}">${copy}${pills}<span class="product product--${item.s}"><b></b><i></i></span></figure>`;
  }

  function renderCreatives() {
    $$('[data-creative]').forEach((slot) => {
      const item = CREATIVES[Number(slot.dataset.creative)];
      if (item) slot.outerHTML = creativeMarkup(item);
    });
    $$('[data-creatives]').forEach((container) => {
      const markup = container.dataset.creatives
        .split(',')
        .map((value, index) => creativeMarkup(CREATIVES[Number(value)], index))
        .join('');
      // Looping columns need a second copy so the scroll can wrap seamlessly.
      container.insertAdjacentHTML('beforeend', 'loop' in container.dataset ? markup + markup : markup);
    });
  }

  function initNavigation() {
    const header = $('.site-header');
    const toggle = $('.menu-toggle');
    const setMenu = (open) => {
      document.body.classList.toggle('menu-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    };
    toggle.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
    $$('.nav-panel a').forEach((link) => link.addEventListener('click', () => setMenu(false)));
    window.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && document.body.classList.contains('menu-open')) {
        setMenu(false);
        toggle.focus();
      }
    });
    window.addEventListener('resize', () => {
      if (window.innerWidth > 900) setMenu(false);
    });
    const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  function initReveal() {
    const items = $$('.reveal');
    if (reduceMotion || !('IntersectionObserver' in window)) {
      items.forEach((item) => item.classList.remove('reveal'));
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const item = entry.target;
        observer.unobserve(item);
        item.classList.add('visible');
        // Drop the reveal classes afterwards so they cannot delay hover effects.
        const delay = Number.parseFloat(getComputedStyle(item).transitionDelay) * 1000 || 0;
        setTimeout(() => {
          item.classList.remove('reveal', 'visible');
          item.style.removeProperty('--d');
        }, delay + 900);
      });
    }, { threshold: 0.12 });
    items.forEach((item) => observer.observe(item));
  }

  function initStats() {
    const grid = $('#stats-grid');
    const numbers = $$('[data-count-to]', grid);

    // A soft highlight follows the pointer across each card.
    $$('.stat-card', grid).forEach((card) => card.addEventListener('pointermove', (event) => {
      const bounds = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${event.clientX - bounds.left}px`);
      card.style.setProperty('--my', `${event.clientY - bounds.top}px`);
    }));

    if (reduceMotion || !('IntersectionObserver' in window)) {
      grid.classList.add('is-live');
      return;
    }

    const countUp = (element, delay) => {
      const target = Number(element.dataset.countTo);
      const duration = 1500;
      let start = null;
      element.textContent = '0';
      const step = (now) => {
        if (start === null) start = now + delay;
        const progress = Math.min(1, Math.max(0, (now - start) / duration));
        element.textContent = String(Math.round(target * (1 - Math.pow(1 - progress, 4))));
        if (progress < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };

    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      grid.classList.add('is-live');
      numbers.forEach((number, index) => countUp(number, index * 140));
    }, { threshold: 0.35 });
    observer.observe(grid);
  }

  function initMarquee() {
    const track = $('#types-track');
    [...track.children].forEach((chip) => {
      const copy = chip.cloneNode(true);
      copy.setAttribute('aria-hidden', 'true');
      track.append(copy);
    });
  }

  const VARIANT_BASE = { b: 'Nova', h: 'The daily\nessential', p: ['Lightweight', 'Daily use'], c1: '#e3ebff', c2: '#f8faff', a: '#1a5cff', cap: '#23253f', pr: '#c9a48c', s: 'bottle' };
  const VARIANT_LAYOUTS = ['feature', 'callouts', 'banner', 'lifestyle'];
  const VARIANTS = {
    color: {
      title: 'Find their perfect shade.',
      copy: 'Change one surface colour at a time while the label, finish, and viewpoint stay consistent.',
      options: [['Sand', '#c9a48c'], ['Sky', '#9bd3dd'], ['Stone', '#b7bcc6'], ['Ink', '#2f3a4a'], ['Peach', '#f2b8a0'], ['Sage', '#8fa37c'], ['Honey', '#d9b45a']],
      apply: (value) => ({ pr: value })
    },
    size: {
      title: 'Show every size, instantly.',
      copy: 'Build a consistent range from travel size to family pack from one approved photo.',
      options: [['Travel', 0.64], ['Small', 0.8], ['Regular', 1], ['Large', 1.14], ['Family', 1.28]],
      apply: (value) => ({ scale: value })
    },
    shape: {
      title: 'Explore every form.',
      copy: 'Test container profiles while keeping the same closure, label, and product identity.',
      options: [['Bottle', 'bottle'], ['Tube', 'tube'], ['Jar', 'jar'], ['Box', 'box']],
      apply: (value) => ({ s: value })
    }
  };

  function initVariants() {
    const preview = $('#variant-preview');
    const swatches = $('#variant-swatches');
    const note = $('#variant-note');
    const grid = $('#variant-grid');
    const tabs = $$('.variant-tab[data-variant]');
    const state = { type: 'color', selected: { color: 0, size: 2, shape: 0 } };

    const renderPreview = () => {
      const variant = VARIANTS[state.type];
      const [, value] = variant.options[state.selected[state.type]];
      preview.innerHTML = creativeMarkup({ ...VARIANT_BASE, l: 'feature', ...variant.apply(value) });
    };

    const render = () => {
      const variant = VARIANTS[state.type];
      note.innerHTML = `<strong>${variant.title}</strong> ${variant.copy}`;
      swatches.innerHTML = variant.options.map(([label, value], index) => {
        const pressed = index === state.selected[state.type];
        return state.type === 'color'
          ? `<button class="swatch" type="button" style="--sw:${value}" aria-label="${label}" aria-pressed="${pressed}" data-option="${index}"></button>`
          : `<button class="variant-tab" type="button" aria-pressed="${pressed}" data-option="${index}">${label}</button>`;
      }).join('');
      const tiles = Array.from({ length: 7 }, (_, index) => {
        const [, value] = variant.options[index % variant.options.length];
        return creativeMarkup({ ...VARIANT_BASE, l: VARIANT_LAYOUTS[index % VARIANT_LAYOUTS.length], ...variant.apply(value) }, index);
      }).join('');
      grid.innerHTML = `${tiles}<a class="variant-cta" href="/dashboard.html">Get Started Now</a>`;
      renderPreview();
    };

    tabs.forEach((tab) => tab.addEventListener('click', () => {
      state.type = tab.dataset.variant;
      tabs.forEach((other) => other.setAttribute('aria-selected', String(other === tab)));
      render();
    }));
    swatches.addEventListener('click', (event) => {
      const option = event.target.closest('[data-option]');
      if (!option) return;
      state.selected[state.type] = Number(option.dataset.option);
      $$('[data-option]', swatches).forEach((button) => button.setAttribute('aria-pressed', String(button === option)));
      renderPreview();
    });
    render();
  }

  function initPricing() {
    const buttons = $$('.billing button');
    const note = $('.billing-note');
    buttons.forEach((button) => button.addEventListener('click', () => {
      buttons.forEach((other) => {
        other.classList.toggle('active', other === button);
        other.setAttribute('aria-pressed', String(other === button));
      });
      note.textContent = button.dataset.billing === 'yearly'
        ? 'Two months free with yearly billing'
        : 'Flexible monthly billing';
    }));
  }

  function initTour() {
    const frame = $('#tour-frame');
    $('#tour-play').addEventListener('click', () => {
      frame.classList.remove('playing');
      void frame.offsetWidth; // restart the animation on repeated clicks
      frame.classList.add('playing');
      setTimeout(() => frame.classList.remove('playing'), 1500);
    });
  }

  function initGreeting() {
    const words = $$('#greeting span');
    let active = 1;
    words[active].classList.add('active');
    if (reduceMotion) return;
    setInterval(() => {
      words[active].classList.remove('active');
      active = (active + 1) % words.length;
      words[active].classList.add('active');
    }, 1700);
  }

  function initFaq() {
    // Keep one answer open per group so long groups stay scannable.
    $$('.faq-items').forEach((group) => {
      const items = $$('.faq-item', group);
      items.forEach((item) => item.addEventListener('toggle', () => {
        if (!item.open) return;
        items.forEach((other) => { if (other !== item) other.open = false; });
      }));
    });
  }

  function initHeroForm() {
    $('#hero-form').addEventListener('submit', (event) => {
      event.preventDefault();
      const name = $('#hero-product').value.trim();
      try {
        // The studio reads this once to prefill the product name field.
        if (name) sessionStorage.setItem('loai-product-name', name);
      } catch {
        // Storage can be unavailable in private modes; the studio still opens.
      }
      window.location.href = '/dashboard.html';
    });
  }

  renderCreatives();
  initNavigation();
  initMarquee();
  initVariants();
  initPricing();
  initTour();
  initGreeting();
  initFaq();
  initHeroForm();
  initStats();
  initReveal();
})();
