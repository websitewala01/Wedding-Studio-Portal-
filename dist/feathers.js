(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reduced.matches) return;

  const ASSETS = [
    { src: 'feathers/feather-burgundy.webp', name: 'burgundy' },
    { src: 'feathers/feather-blush.webp', name: 'blush' },
    { src: 'feathers/feather-blue.webp', name: 'blue' }
  ];

  // Ensure layer exists once
  let layer = document.getElementById('rws-feathers-layer');
  if (!layer) {
    layer = document.createElement('div');
    layer.id = 'rws-feathers-layer';
    layer.className = 'rws-feathers-layer';
    layer.setAttribute('aria-hidden', 'true');
    document.body.appendChild(layer);
  }

  let enabled = true;
  try {
    const saved = localStorage.getItem('rws.feathers.enabled');
    if (saved === 'false') enabled = false;
  } catch {}

  const toggleBtn = document.getElementById('feathers-toggle');
  function syncToggleUI() {
    if (!toggleBtn) return;
    toggleBtn.setAttribute('aria-pressed', String(enabled));
    const span = toggleBtn.querySelector('span');
    if (span) span.textContent = enabled ? 'Feathers on' : 'Feathers off';
  }
  syncToggleUI();

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      enabled = !enabled;
      layer.classList.toggle('is-paused', !enabled);
      try { localStorage.setItem('rws.feathers.enabled', String(enabled)); } catch {}
      syncToggleUI();
      if (enabled && !rafId && !document.hidden) {
        lastTs = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    });
  }

  // Bias spawn lanes slightly toward editorial outer margins + airy open drift
  const LANES = [
    [0.03, 0.14],
    [0.14, 0.28],
    [0.36, 0.56],
    [0.68, 0.82],
    [0.83, 0.95],
    [0.08, 0.22]
  ];

  function rand(min, max) {
    return min + Math.random() * (max - min);
  }

  function createFeatherState(index, total, staggerY) {
    const isMobile = window.innerWidth < 720;
    const asset = ASSETS[index % ASSETS.length]; // Balanced mix of all 3 feathers
    const lane = LANES[index % LANES.length];
    const vw = Math.max(320, window.innerWidth);
    const vh = Math.max(480, window.innerHeight);

    const depth = (index % 3 === 0) ? 0.58 : (index % 3 === 1 ? 0.85 : 1.0); // 3 depth planes
    const size = Math.round((isMobile ? rand(44, 68) : rand(56, 102)) * depth);
    const blur = depth < 0.7 ? 1.15 : 0;
    const opacity = depth < 0.7 ? rand(0.36, 0.48) : (depth < 0.95 ? rand(0.54, 0.68) : rand(0.66, 0.80));

    const el = document.createElement('img');
    el.src = asset.src;
    el.alt = '';
    el.decoding = 'async';
    el.loading = 'eager';
    el.className = 'rws-feather';
    el.style.setProperty('--f-size', size + 'px');
    el.style.setProperty('--f-opacity', opacity.toFixed(2));
    el.style.setProperty('--f-blur', blur + 'px');
    layer.appendChild(el);

    return {
      el,
      size,
      depth,
      baseX: rand(lane[0], lane[1]) * vw,
      y: staggerY ? rand(-size, vh + size * 0.2) : rand(-size * 2.2, -size * 0.9),
      speedY: (isMobile ? rand(18, 28) : rand(20, 34)) * (0.72 + depth * 0.35), // px/s gentle ambient drift
      swayAmp: rand(22, 48) * (0.65 + depth * 0.4),
      swayFreq: rand(0.34, 0.62),
      phase: rand(0, Math.PI * 2),
      rotBase: rand(-28, 28),
      rotAmp: rand(14, 28),
      flutterFreq: rand(0.28, 0.52),
      flipSign: Math.random() > 0.5 ? 1 : -1,
      opacity
    };
  }

  function resetFeather(f, idx) {
    const lane = LANES[idx % LANES.length];
    const vw = Math.max(320, window.innerWidth);
    f.baseX = rand(lane[0], lane[1]) * vw;
    f.y = -f.size * rand(1.15, 2.0);
    f.phase = rand(0, Math.PI * 2);
  }

  const count = window.innerWidth < 720 ? 4 : 6;
  const feathers = [];
  for (let i = 0; i < count; i++) {
    feathers.push(createFeatherState(i, count, true));
  }

  if (!enabled) {
    layer.classList.add('is-paused');
  }

  let rafId = 0;
  let lastTs = performance.now();
  let elapsed = 0;

  function tick(ts) {
    rafId = 0;
    if (!enabled || document.hidden || reduced.matches) return;

    const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
    lastTs = ts;
    elapsed += dt;

    const vh = Math.max(480, window.innerHeight);

    for (let i = 0; i < feathers.length; i++) {
      const f = feathers[i];
      f.y += f.speedY * dt;

      if (f.y > vh + f.size * 1.4) {
        resetFeather(f, i);
      }

      const swayX = Math.sin(elapsed * f.swayFreq + f.phase) * f.swayAmp;
      const rotZ = f.rotBase + Math.sin(elapsed * f.swayFreq * 0.92 + f.phase + 0.8) * f.rotAmp;
      const scaleX = f.flipSign * (0.78 + 0.22 * Math.cos(elapsed * f.flutterFreq + f.phase));

      // Gentle fade at very top and very bottom edge of viewport
      let edgeFade = 1;
      if (f.y < 24) edgeFade = Math.max(0, (f.y + f.size * 0.8) / (f.size * 0.8 + 24));
      else if (f.y > vh - f.size * 0.6) edgeFade = Math.max(0, (vh + f.size * 0.9 - f.y) / (f.size * 1.5));

      f.el.style.transform = `translate3d(${(f.baseX + swayX).toFixed(1)}px, ${f.y.toFixed(1)}px, 0) rotate(${rotZ.toFixed(1)}deg) scaleX(${scaleX.toFixed(3)})`;
      f.el.style.opacity = (f.opacity * edgeFade).toFixed(3);
    }

    rafId = requestAnimationFrame(tick);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
    } else if (enabled && !rafId && !reduced.matches) {
      lastTs = performance.now();
      rafId = requestAnimationFrame(tick);
    }
  });

  reduced.addEventListener('change', () => {
    if (reduced.matches && rafId) { cancelAnimationFrame(rafId); rafId = 0; }
  });

  if (enabled) {
    rafId = requestAnimationFrame(tick);
  }
})();
