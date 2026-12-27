(() => {
  const targets = [
    ['.story-track', 'sandstone', 50],
    ['#albums', 'ivory', 46],
    ['#films', 'wine', 50],
    ['#packages', 'ivory', 54],
    ['#select-photos', 'sandstone', 52],
    ['#freelance', 'ivory', 46],
    ['#couple-microsite', 'sandstone', 50],
    ['#book', 'ivory', 52],
    ['#faq', 'sandstone', 48],
    ['#studio-footer', 'ivory', 50]
  ];
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const shapes = [];
  for (const [selector, color, center] of targets) {
    const host = document.querySelector('#home-view > ' + selector);
    if (!host) continue;
    const edge = document.createElement('div');
    edge.className = 'flow-edge';
    edge.setAttribute('aria-hidden', 'true');
    edge.style.setProperty('--incoming', 'var(--' + color + ')');
    edge.innerHTML = '<svg viewBox="0 0 100 100" preserveAspectRatio="none" focusable="false"><path/></svg>';
    host.before(edge);
    shapes.push({ edge, center, path: edge.querySelector('path') });
  }
  let frame = 0;
  const schedule = () => { if (!frame) frame = requestAnimationFrame(draw); };
  function draw() {
    frame = 0;
    const h = innerHeight || 800;
    const positions = shapes.map(s => s.edge.getBoundingClientRect().top);
    shapes.forEach(({ center: c, path }, i) => {
      const y = positions[i];
      if ((y < -240 || y > h * 1.45) && path.getAttribute('d')) return;
      const t = motion.matches ? 0.5 : Math.min(1, Math.max(0, (1.12 - y / h) / 1.15));
      const rise = Math.sin(Math.PI * t);
      const edgeY = 92;
      const crestY = motion.matches ? 46 : (80 - 54 * Math.pow(rise, 1.15));
      const c1x = (c * 0.42).toFixed(2);
      const c2x = (c * 0.58).toFixed(2);
      const c3x = (c + (100 - c) * 0.42).toFixed(2);
      const c4x = (c + (100 - c) * 0.58).toFixed(2);
      const cy = crestY.toFixed(2);
      path.setAttribute('d', `M0 102 L0 ${edgeY} C${c1x} ${edgeY} ${c2x} ${cy} ${c} ${cy} C${c3x} ${cy} ${c4x} ${edgeY} 100 ${edgeY} L100 102 Z`);
    });
  }
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule, { passive: true });
  motion.addEventListener('change', schedule);
  const hv = document.querySelector('#home-view');
  if (hv) new ResizeObserver(schedule).observe(hv);
  schedule();
})();
