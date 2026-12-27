(() => {
  const CHAPTERS = [
    { step: '01', title: 'Engagement', src: 'style-b-hero/assets/01-engagement.webp' },
    { step: '02', title: 'Pre-Wedding', src: 'style-b-hero/assets/10-pre-wedding.webp' },
    { step: '03', title: 'Haldi', src: 'style-b-hero/assets/08-haldi.webp' },
    { step: '04', title: 'Mehendi', src: 'style-b-hero/assets/09-mehendi.webp' },
    { step: '05', title: 'Wedding', src: 'style-b-hero/assets/02-wedding.webp' },
    { step: '06', title: 'Birthday Party', src: 'style-b-hero/assets/03-birthday.webp' },
    { step: '07', title: 'Song Shoots', src: 'style-b-hero/assets/04-music.webp' },
    { step: '08', title: 'Reel Shooting', src: 'style-b-hero/assets/05-dance.webp' },
    { step: '09', title: 'Car Delivery', src: 'style-b-hero/assets/06-vehicle-delivery.webp' },
    { step: '10', title: 'Property Buying', src: 'style-b-hero/assets/07-property-buying.webp' }
  ];

  const CYCLE_MS = 2600;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  function initMenuShowcase() {
    const drawer = document.getElementById('mobile-drawer');
    const frame = document.getElementById('rws-menu-stage-frame');
    const stepEl = document.getElementById('rws-menu-stage-step');
    const titleEl = document.getElementById('rws-menu-stage-title');
    const fillEl = document.getElementById('rws-menu-stage-fill');
    const dotsWrap = document.getElementById('rws-menu-stage-dots');
    if (!drawer || !frame || !stepEl || !titleEl || !fillEl || !dotsWrap) return;

    // Render 5 illustrated chapter slides + clickable dots
    frame.innerHTML = CHAPTERS.map((ch, idx) =>
      `<div class="rws-menu-slide${idx === 0 ? ' is-active' : ''}" data-menu-slide="${idx}">
        <img src="${ch.src}" alt="${ch.title} illustration" decoding="async" />
      </div>`
    ).join('');

    dotsWrap.innerHTML = CHAPTERS.map((ch, idx) =>
      `<button type="button" class="rws-menu-dot${idx === 0 ? ' is-active' : ''}" data-menu-dot="${idx}" aria-label="Show ${ch.title}"></button>`
    ).join('');

    const slides = Array.from(frame.querySelectorAll('[data-menu-slide]'));
    const dots = Array.from(dotsWrap.querySelectorAll('[data-menu-dot]'));
    let activeIdx = 0;
    let timer = 0;
    let hoverLocked = false;

    function showChapter(idx) {
      const safe = ((idx % CHAPTERS.length) + CHAPTERS.length) % CHAPTERS.length;
      activeIdx = safe;
      const ch = CHAPTERS[safe];
      slides.forEach((s, i) => s.classList.toggle('is-active', i === safe));
      dots.forEach((d, i) => d.classList.toggle('is-active', i === safe));
      stepEl.textContent = ch.step;
      titleEl.textContent = ch.title;
      fillEl.style.width = `${((safe + 1) / CHAPTERS.length) * 100}%`;
    }

    function stopCycle() {
      if (timer) { clearInterval(timer); timer = 0; }
    }

    function startCycle() {
      stopCycle();
      if (reducedMotion.matches || !drawer.open || hoverLocked) return;
      timer = window.setInterval(() => {
        if (!drawer.open || document.hidden || hoverLocked) return;
        showChapter(activeIdx + 1);
      }, CYCLE_MS);
    }

    // Clickable chapter dots
    dots.forEach((dot, idx) => {
      dot.addEventListener('click', () => {
        showChapter(idx);
        startCycle();
      });
    });

    // Hover / Focus sync from menu links -> matching illustrated chapter
    drawer.querySelectorAll('[data-chapter-idx]').forEach((link) => {
      const idx = parseInt(link.getAttribute('data-chapter-idx') || '0', 10);
      const enter = () => { hoverLocked = true; stopCycle(); showChapter(idx); };
      const leave = () => { hoverLocked = false; startCycle(); };
      link.addEventListener('mouseenter', enter);
      link.addEventListener('focus', enter);
      link.addEventListener('mouseleave', leave);
      link.addEventListener('blur', leave);
    });

    // Observe drawer open/close state
    const mo = new MutationObserver(() => {
      if (drawer.open) {
        hoverLocked = false;
        showChapter(activeIdx);
        startCycle();
      } else {
        stopCycle();
      }
    });
    mo.observe(drawer, { attributes: true, attributeFilter: ['open'] });
    drawer.addEventListener('close', stopCycle);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stopCycle();
      else if (drawer.open) startCycle();
    });

    showChapter(0);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initMenuShowcase, { once: true });
  } else {
    initMenuShowcase();
  }
})();
