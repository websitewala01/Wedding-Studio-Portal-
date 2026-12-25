import { embedMedia } from './embed.js?v=6';

function buildCard(item) {
  const entry = document.createElement('article');
  entry.className = 'reel-inline-instagram cir-mounted';
  const player = document.createElement('clean-instagram-reel');
  const reelUrl = item.url && /^https:\/\/(?:www\.|m\.)?instagram\.com\/(?:reel|reels)\//i.test(item.url)
    ? item.url
    : 'https://www.instagram.com/reel/' + item.mediaId + '/';
  player.setAttribute('url', reelUrl);
  const ov = (() => {
    try { return (JSON.parse(localStorage.getItem('rws.reelCropOverrides.v1') || '{}')[item.mediaId]) || {}; }
    catch { return {}; }
  })();
  player.setAttribute('zoom', String(ov.zoom ?? item.zoom ?? 1.42));
  player.setAttribute('offset-x', String(ov.offsetX ?? item.offsetX ?? 0));
  player.setAttribute('offset-y', String(ov.offsetY ?? item.offsetY ?? 54));
  const caption = document.createElement('h4');
  caption.className = 'reel-inline-title';
  caption.textContent = item.title || 'Instagram Reel';
  entry.append(player, caption);
  return entry;
}

export function renderReelGrid(grid, items) {
  if (!grid) return;
  const old = new Map(Array.from(grid.children, entry => [entry.dataset.reelKey, entry]));
  const next = [];
  for (const item of items) {
    if (!item || item.provider !== 'instagram' || !embedMedia(item)) continue;
    const key = JSON.stringify([item.id, item.provider, item.mediaId, item.title]);
    const entry = old.get(key) || buildCard(item);
    old.delete(key);
    entry.dataset.reelKey = key;
    next.push(entry);
  }
  for (const obsolete of old.values()) obsolete.remove();
  next.forEach((entry, index) => {
    if (grid.children[index] !== entry) grid.insertBefore(entry, grid.children[index] || null);
  });
}

const weddingGrid = globalThis.document?.getElementById('wedding-reels-grid');
if (weddingGrid) {
  const dots = weddingGrid.nextElementSibling;
  if (dots?.classList.contains('reel-dots')) {
    const update = () => {
      const travel = weddingGrid.scrollWidth - weddingGrid.clientWidth;
      dots.hidden = travel < 2;
      const active = Math.round(2 * weddingGrid.scrollLeft / Math.max(1, travel));
      Array.from(dots.children).forEach((dot, i) => dot.classList.toggle('active', i === active));
    };
    weddingGrid.addEventListener('scroll', update, { passive: true });
    new ResizeObserver(update).observe(weddingGrid);
    update();
  }
}
