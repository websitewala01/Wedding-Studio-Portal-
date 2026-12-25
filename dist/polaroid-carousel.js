/* Polaroid Line Carousel Modal — Royal Wedding Studio (21st.dev spring-physics port) */
(() => {
  'use strict';
  const CHAPTER_POLAROIDS = {
    'engagement': {
      kicker: 'Six Chapters · 01',
      heading: 'Engagement',
      slides: [
        { image: 'chapters/Engagement.webp', title: 'The Promise Ring', caption: 'Intimate ring detail framed in warm evening light.' },
        { image: 'story-0.webp', title: 'Ring Exchange', caption: 'Joyful smiles as two families celebrate the beginning.' },
        { image: 'img_prewed.jpg', title: 'Engagement Toast', caption: 'Golden hour celebration surrounded by loved ones.' },
        { image: 'story-1.webp', title: 'First Portrait Together', caption: 'Timeless editorial couple portrait on engagement night.' },
        { image: 'img_bridal.jpg', title: 'Hands & Forever', caption: 'Soft candid framing of the newly engaged couple.' },
        { image: 'pavilion.webp', title: 'Evening Courtyard Walk', caption: 'Romantic stroll under warm string lights.' }
      ]
    },
    'pre-wedding': {
      kicker: 'Six Chapters · 02',
      heading: 'Pre-Wedding',
      slides: [
        { image: 'chapters/Pre-Wedding.webp', title: 'Golden Hour Portraits', caption: 'Quiet romance framed against Rajasthan heritage.' },
        { image: 'img_prewed.jpg', title: 'Palace Courtyard', caption: 'Editorial couple frames in soft afternoon sunlight.' },
        { image: 'pavilion.webp', title: 'Sandstone Arches', caption: 'Architectural elegance meeting intimate storytelling.' },
        { image: 'story-0.webp', title: 'Whispered Vows', caption: 'Unscripted laughter before the celebrations begin.' },
        { image: 'story-2.webp', title: 'Sunset Silhouette', caption: 'Warm desert light wrapping the couple in gold.' },
        { image: 'img_album.jpg', title: 'Heirloom Spread', caption: 'Curated signature pre-wedding print spread.' }
      ]
    },
    'haldi': {
      kicker: 'Six Chapters · 03',
      heading: 'Haldi Ceremony',
      slides: [
        { image: 'img_haldi.jpg', title: 'Marigold Petal Shower', caption: 'Bright yellow blossoms and laughter in the morning sun.' },
        { image: 'ritual-haldi.webp', title: 'Traditional Turmeric Glow', caption: 'Sacred blessings from family and elders.' },
        { image: 'chapters/Haldi.webp', title: 'Courtyard Marigolds', caption: 'Sunlit floral decor framing the haldi stage.' },
        { image: 'story-1.webp', title: 'Festive Colours', caption: 'Candid splashes of turmeric and joyful energy.' },
        { image: 'story-3.webp', title: 'Sunlit Smiles', caption: 'Unscripted moments of warmth and celebration.' },
        { image: 'img_royal.jpg', title: 'Haldi Keepsake', caption: 'Heirloom portrait from a sunlit Rajasthan morning.' }
      ]
    },
    'mehendi': {
      kicker: 'Six Chapters · 04',
      heading: 'Mehendi',
      slides: [
        { image: 'chapters/Mehendi.webp', title: 'Intricate Henna', caption: 'Fine bridal mehendi crafted with heirloom motifs.' },
        { image: 'img_mehendi.jpg', title: 'Afternoon Courtyard', caption: 'Folk music, laughter, and floral swings.' },
        { image: 'ritual-mehendi.webp', title: 'Bridal Detail', caption: 'Close-up elegance of bangles and henna artistry.' },
        { image: 'story-2.webp', title: 'Joyful Gatherings', caption: 'Friends and cousins celebrating together.' },
        { image: 'img_bridal.jpg', title: 'Pastel Portraits', caption: 'Soft editorial bridal frames in daylight.' },
        { image: 'pavilion.webp', title: 'Garden Verandah', caption: 'Sun-dappled courtyard moments.' }
      ]
    },
    'sangeet': {
      kicker: 'Six Chapters · 05',
      heading: 'Sangeet Night',
      slides: [
        { image: 'img_sangeet.jpg', title: 'Chandelier Dance Floor', caption: 'Sparkling lights and unforgettable family performances.' },
        { image: 'ritual-sangeet.webp', title: 'Spotlight Choreography', caption: 'Couple entry framed in dramatic evening illumination.' },
        { image: 'chapters/Sangeet.webp', title: 'Rhythm & Celebration', caption: 'High-energy dance floor moments into the night.' },
        { image: 'story-3.webp', title: 'Evening Stage Glow', caption: 'Music, applause and electric atmosphere.' },
        { image: 'mandap.webp', title: 'Family Encore', caption: 'Every generation celebrating together on stage.' },
        { image: 'img_royal.jpg', title: 'Sangeet Finale', caption: 'Timeless cinema from the most electric night of the wedding.' }
      ]
    },
    'wedding': {
      kicker: 'Six Chapters · 06',
      heading: 'Wedding Day',
      slides: [
        { image: 'chapters/Wedding.webp', title: 'The Royal Mandap', caption: 'Sacred vows beneath floral arches and twilight lamps.' },
        { image: 'mandap.webp', title: 'Grand Pheras', caption: 'Seven promises framed with quiet reverence.' },
        { image: 'ritual-wedding.webp', title: 'Varmala Moment', caption: 'Garlands, cheers, and timeless emotion.' },
        { image: 'img_bridal.jpg', title: 'Royal Bridal Entry', caption: 'A regal walk toward forever.' },
        { image: 'img_royal.jpg', title: 'Couple Portrait', caption: 'Heirloom wedding portrait crafted to last generations.' },
        { image: 'img_album.jpg', title: 'Forever Keepsake', caption: 'Final signature wedding album spread.' }
      ]
    }
  };

  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const stringY = (x, w, y0, sag) => { const t = clamp(x / Math.max(1, w), 0, 1); return y0 + 4 * sag * t * (1 - t); };
  const springStep = (x, v, target, dt, k = 70) => {
    const c = 2 * Math.sqrt(k);
    const nv = v + (k * (target - x) - c * v) * dt;
    return [x + nv * dt, nv];
  };
  const swingStep = (a, w, lineVel, dt, gain) => {
    const nw = w + (-38 * a - 4.2 * w + lineVel * 0.0034 * gain) * dt;
    return [clamp(a + nw * dt, -0.6, 0.6), nw];
  };
  const nearestAt = (off, spacing, n) => clamp(Math.round(off / Math.max(1, spacing)), 0, Math.max(0, n - 1));
  const pad2 = (n) => (n < 10 ? '0' + n : String(n));

  let modal, root, pathEl, cardsWrap, capEl, countEl, prevBtn, nextBtn, kickerEl, headingEl;
  let slides = [], cardEls = [], raf = 0, autoTimer = 0, active = 0;
  let size = { w: 1200, h: 800, cw: 300 }, spacing = 324;
  let sim = { off: 0, vel: 0, target: 0, a: [], w: [] };
  let drag = null, lastTouch = 0;
  const SAG = 46, SWING = 1, AUTOPLAY = 4500;

  function ensureModal() {
    if (modal) return;
    modal = document.createElement('div');
    modal.id = 'rws-polaroid-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.innerHTML = `
      <div class="pl-modal-head">
        <div class="pl-modal-badge">
          <span class="pl-modal-kicker" id="pl-modal-kicker">Six Chapters</span>
          <h2 class="pl-modal-heading" id="pl-modal-heading">Gallery</h2>
        </div>
        <button type="button" class="pl-modal-close" id="pl-modal-close" aria-label="Close gallery">✕ Close</button>
      </div>
      <div class="pl-root" id="pl-root" tabindex="0" role="region" aria-roledescription="carousel">
        <svg class="pl-string" aria-hidden="true">
          <path id="pl-string-path" fill="none" stroke="#8a7f72" stroke-width="1.5" stroke-linecap="round"></path>
        </svg>
        <div id="pl-cards-wrap"></div>
        <div class="pl-bar">
          <div class="pl-cap" id="pl-cap"></div>
          <span class="pl-count" id="pl-count"><b>01</b> / 06</span>
          <button type="button" class="pl-btn" id="pl-prev" aria-label="Previous">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M10 3 5 8l5 5" stroke="currentColor" stroke-width="1.4"/></svg>
          </button>
          <button type="button" class="pl-btn" id="pl-next" aria-label="Next">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="m6 3 5 5-5 5" stroke="currentColor" stroke-width="1.4"/></svg>
          </button>
        </div>
      </div>`;
    document.body.appendChild(modal);

    root = modal.querySelector('#pl-root');
    pathEl = modal.querySelector('#pl-string-path');
    cardsWrap = modal.querySelector('#pl-cards-wrap');
    capEl = modal.querySelector('#pl-cap');
    countEl = modal.querySelector('#pl-count');
    prevBtn = modal.querySelector('#pl-prev');
    nextBtn = modal.querySelector('#pl-next');
    kickerEl = modal.querySelector('#pl-modal-kicker');
    headingEl = modal.querySelector('#pl-modal-heading');

    modal.querySelector('#pl-modal-close').addEventListener('click', closePolaroidGallery);
    prevBtn.addEventListener('click', () => step(-1));
    nextBtn.addEventListener('click', () => step(1));

    root.addEventListener('pointerdown', (e) => {
      if (e.target.closest('.pl-bar') || e.target.closest('.pl-modal-head')) return;
      lastTouch = performance.now();
      drag = { x: e.clientX, off: sim.off, lx: e.clientX, lt: e.timeStamp, v: 0, moved: false };
    });
    root.addEventListener('pointermove', (e) => {
      if (!drag) return;
      const dx = e.clientX - drag.x;
      if (!drag.moved && Math.abs(dx) > 5) {
        drag.moved = true;
        root.dataset.drag = '1';
        try { root.setPointerCapture(e.pointerId); } catch {}
      }
      if (!drag.moved) return;
      const dt = Math.max(1, e.timeStamp - drag.lt);
      drag.v = 0.7 * ((e.clientX - drag.lx) / dt) + 0.3 * drag.v;
      drag.lx = e.clientX; drag.lt = e.timeStamp;
      const max = (slides.length - 1) * spacing;
      let off = drag.off - dx;
      if (off < 0) off *= 0.35;
      if (off > max) off = max + (off - max) * 0.35;
      sim.off = off;
    });
    const endDrag = (e) => {
      const d = drag; drag = null;
      lastTouch = performance.now();
      if (!d) return;
      if (d.moved) {
        root.dataset.drag = '0';
        sim.vel = -d.v * 1000;
        goTo(nearestAt(sim.off - d.v * 180, spacing, slides.length));
        return;
      }
      const card = e.target.closest('[data-i]');
      if (card) goTo(Number(card.getAttribute('data-i')));
    };
    root.addEventListener('pointerup', endDrag);
    root.addEventListener('pointercancel', endDrag);

    window.addEventListener('keydown', (e) => {
      if (!modal || !modal.classList.contains('is-open')) return;
      if (e.key === 'Escape') { closePolaroidGallery(); return; }
      if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
    });
    window.addEventListener('resize', () => { if (modal && modal.classList.contains('is-open')) measure(); });
  }

  function measure() {
    const r = root.getBoundingClientRect();
    const cw = Math.round(Math.max(185, Math.min(300, r.width * 0.52, r.height * 0.42)));
    size = { w: Math.max(320, r.width), h: Math.max(400, r.height), cw };
    spacing = cw * 1.08;
    root.style.setProperty('--pl-cw', cw + 'px');
    sim.target = active * spacing;
    sim.off = active * spacing;
  }

  function updateCaption() {
    const s = slides[active] || {};
    capEl.innerHTML = `<span class="pl-title">${s.title || ''}</span>${s.caption ? `<span class="pl-sub">${s.caption}</span>` : ''}`;
    countEl.innerHTML = `<b>${pad2(active + 1)}</b> / ${pad2(slides.length)}`;
    cardEls.forEach((el, i) => el.setAttribute('data-on', i === active ? '1' : '0'));
  }

  function goTo(i) { sim.target = clamp(i, 0, slides.length - 1) * spacing; }
  function step(dir) { lastTouch = performance.now(); goTo(clamp(active + dir, 0, slides.length - 1)); }

  function startLoop() {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let prev = performance.now();
    const frame = (now) => {
      if (!modal.classList.contains('is-open')) { raf = 0; return; }
      const dt = Math.min(0.033, (now - prev) / 1000);
      prev = now;
      const { w, h, cw } = size;
      const y0 = Math.max(92, h * 0.22);
      let lineVel;
      if (drag && drag.moved) lineVel = drag.v * 1000;
      else {
        const before = sim.off;
        [sim.off, sim.vel] = springStep(sim.off, sim.vel, sim.target, dt);
        lineVel = -(sim.off - before) / Math.max(dt, 1e-3);
      }
      const g = reduce ? 0 : SWING;
      const near = nearestAt(sim.off, spacing, slides.length);
      for (let i = 0; i < slides.length; i++) {
        const el = cardEls[i];
        if (!el) continue;
        const x = w / 2 + i * spacing - sim.off;
        if (x < -cw * 1.5 || x > w + cw * 1.5) { el.style.visibility = 'hidden'; continue; }
        el.style.visibility = 'visible';
        let a = sim.a[i] || 0, av = sim.w[i] || 0;
        [a, av] = swingStep(a, av, lineVel, dt, g);
        if (g) a += Math.sin(now / 1300 + i * 1.7) * 0.0009 * g;
        sim.a[i] = a; sim.w[i] = av;
        const y = stringY(x, w, y0, SAG) - 6;
        el.style.transform = `translate(${(x - cw / 2).toFixed(1)}px,${y.toFixed(1)}px) rotate(${a.toFixed(4)}rad)`;
        el.style.zIndex = String(i === near ? slides.length + 1 : slides.length - Math.abs(i - near));
      }
      pathEl.setAttribute('d', `M0 ${y0} Q${w / 2} ${y0 + 2 * SAG} ${w} ${y0}`);
      if (near !== active) { active = near; updateCaption(); }
      raf = requestAnimationFrame(frame);
    };
    if (raf) cancelAnimationFrame(raf);
    raf = requestAnimationFrame(frame);
    if (autoTimer) clearInterval(autoTimer);
    autoTimer = window.setInterval(() => {
      if (!modal.classList.contains('is-open') || document.hidden || drag || performance.now() - lastTouch < AUTOPLAY) return;
      goTo(active >= slides.length - 1 ? 0 : active + 1);
    }, AUTOPLAY);
  }

  function openPolaroidGallery(key) {
    const data = CHAPTER_POLAROIDS[key];
    if (!data) return;
    ensureModal();
    slides = data.slides;
    active = 0;
    sim = { off: 0, vel: 0, target: 0, a: [], w: [] };
    kickerEl.textContent = data.kicker;
    headingEl.textContent = data.heading;
    cardsWrap.innerHTML = slides.map((sl, i) => `
      <div class="pl-card" data-i="${i}" data-on="${i === 0 ? '1' : '0'}">
        <div class="pl-print">
          <div class="pl-shot"><img src="${sl.image}" alt="${sl.title}" draggable="false" /></div>
          <div class="pl-note">${sl.title}</div>
        </div>
        <div class="pl-peg"></div>
      </div>`).join('');
    cardEls = Array.from(cardsWrap.querySelectorAll('.pl-card'));
    modal.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    measure();
    updateCaption();
    startLoop();
    root.focus({ preventScroll: true });
  }

  function closePolaroidGallery() {
    if (!modal) return;
    modal.classList.remove('is-open');
    document.body.style.overflow = '';
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    if (autoTimer) { clearInterval(autoTimer); autoTimer = 0; }
  }

  window.openPolaroidGallery = openPolaroidGallery;
  window.closePolaroidGallery = closePolaroidGallery;
})();
