/* Royal Wedding Studio — Permanent Zero-CORS Video Bundle (file://, Canvas & HTTP safe) */
(() => {
  'use strict';
  if (window.__RWS_VIDEO_BUNDLE__) return;

  // --- locations.js ---
  const __loc = (() => {
const locations = Object.freeze({
  'wedding-day': { title: 'Wedding Day Videography', route: '#wedding-day-videography', surface: 'playlist' },
  'pre-wedding': { title: 'Pre-Wedding Videography', route: '#pre-wedding-videography', surface: 'playlist' },
  'haldi': { title: 'Haldi Ceremony', route: '#haldi-videography', surface: 'playlist' },
  'sangeet': { title: 'Sangeet Night', route: '#sangeet-videography', surface: 'playlist' },
  'mehendi': { title: 'Mehendi Video', route: '#mehendi-videography', surface: 'playlist' },
  'engagement': { title: 'Engagement Video', route: '#engagement-videography', surface: 'playlist' },
  'birthday-party': { title: 'Birthday Party Video', route: '#birthday-videography', surface: 'playlist' },
  'song-shoot': { title: 'Song Shoot Video', route: '#song-shoot-videography', surface: 'playlist' },
  'car-delivery': { title: 'Car Delivery Video', route: '#car-delivery-videography', surface: 'playlist' },
  'films': { title: 'Wedding Films', route: '#films', surface: 'playlist' },
  'featured': { title: 'Homepage Featured Film', route: '#featured-film-card', surface: 'featured' },
  'reels': { title: 'Wedding Reels', route: '#wedding-reels-grid', surface: 'reels' },
  'freelance-vehicle': { title: 'Car/Bike/Vehicle Buying Reels', route: '#freelance', surface: 'freelance' },
  'freelance-property': { title: 'Home/Property Buying Reels', route: '#freelance', surface: 'freelance' },
  'freelance-events': { title: 'Birthday & Music Video Shoots', route: '#freelance', surface: 'freelance' }
});

const embedSections = Object.freeze({
  youtube: { title: 'Video Management', singular: 'video', plural: 'videos', service: 'YouTube',
    defaultPlacement: 'films', placements: ['films', 'featured', 'wedding-day', 'pre-wedding', 'haldi', 'sangeet', 'mehendi', 'engagement', 'birthday-party', 'song-shoot', 'car-delivery'] },
  instagram: { title: 'Wedding Reels', singular: 'reel', plural: 'reels', service: 'Instagram',
    defaultPlacement: 'reels', placements: ['reels', 'freelance-vehicle', 'freelance-property', 'freelance-events'] }
});

// The deployed rules require a Wedding Reels key on all published Instagram
// records. Reserve the maximum order for the compatibility key on freelance-only records.
const freelancePlacements = embedSections.instagram.placements.filter(key => key !== 'reels');
const freelanceOnlyOrder = 9999;
function publicPlacements(placements = {}) {
  if (placements.reels !== freelanceOnlyOrder || !freelancePlacements.some(key => Object.hasOwn(placements, key))) return placements;
  const result = { ...placements };
  delete result.reels;
  return result;
}
function storedPlacements(provider, placements, published) {
  return provider === 'instagram' && published && !Object.hasOwn(placements, 'reels')
    ? { ...placements, reels: freelanceOnlyOrder }
    : placements;
}

    return { locations, embedSections, publicPlacements };
  })();
  const { locations, embedSections, publicPlacements } = __loc;

  // --- embed.js ---
  const __emb = (() => {
const youtubeId = /^[A-Za-z0-9_-]{11}$/;
const instagramId = /^[A-Za-z0-9_-]{5,30}$/;
const youtubeHosts = new Set(['youtube.com', 'www.youtube.com', 'm.youtube.com', 'www.youtube-nocookie.com']);

function parseEmbedLink(value) {
  let url;
  try {
    const input = value.trim();
    url = new URL(/^https?:\/\//i.test(input) ? input : 'https://' + input);
  } catch {
    throw new Error('Paste a YouTube video, YouTube Short, or Instagram Reel link.');
  }
  if (url.protocol === 'https:' && !url.port && !url.username && !url.password) {
    const parts = url.pathname.split('/').filter(Boolean);
    let id;
    if (url.hostname === 'youtu.be' && parts.length === 1) id = parts[0];
    if (youtubeHosts.has(url.hostname)) {
      if (url.pathname === '/watch') id = url.searchParams.get('v');
      if (parts.length === 2 && ['shorts', 'embed', 'live'].includes(parts[0])) id = parts[1];
    }
    if (id && youtubeId.test(id)) return { provider: 'youtube', mediaId: id, portrait: parts[0] === 'shorts' };
    if (['instagram.com', 'www.instagram.com'].includes(url.hostname) && parts.length === 2 &&
        ['reel', 'reels'].includes(parts[0]) && instagramId.test(parts[1])) {
      return { provider: 'instagram', mediaId: parts[1], portrait: true };
    }
  }
  throw new Error('Use a public YouTube video or Short link, or an Instagram Reel link.');
}

function parseSectionLink(value, provider) {
  const source = parseEmbedLink(value);
  if (provider === 'youtube' && (source.provider !== 'youtube' || source.portrait)) {
    throw new Error('Paste a regular YouTube video link here. YouTube Shorts links are not supported.');
  }
  if (provider === 'instagram' && source.provider !== 'instagram') {
    throw new Error('Paste a public Instagram Reel link here.');
  }
  if (provider !== 'youtube' && provider !== 'instagram') throw new Error('Choose Videos or Reels.');
  return source;
}

function embedMedia({ provider, mediaId, portrait }) {
  if (typeof mediaId !== 'string') return null;
  if (provider === 'youtube' && youtubeId.test(mediaId)) {
    return {
      label: portrait ? 'YouTube Short' : 'YouTube video',
      url: 'https://www.youtube-nocookie.com/embed/' + mediaId + '?playsinline=1',
      original: portrait ? 'https://www.youtube.com/shorts/' + mediaId : 'https://www.youtube.com/watch?v=' + mediaId,
      thumbnail: 'https://i.ytimg.com/vi/' + mediaId + '/hqdefault.jpg',
      portrait: Boolean(portrait)
    };
  }
  if (provider === 'instagram' && instagramId.test(mediaId)) {
    return { label: 'Instagram Reel', url: 'https://www.instagram.com/reel/' + mediaId + '/embed/',
      original: 'https://www.instagram.com/reel/' + mediaId + '/', thumbnail: '', portrait: true };
  }
  return null;
}

function createEmbedFrame(item, { autoplay = false, lazy = false, inlinePlayback = false } = {}) {
  const media = embedMedia(item);
  if (!media) return null;
  const frame = document.createElement('iframe');
  frame.className = media.portrait ? 'studio-embed-portrait' : 'studio-embed-landscape';
  frame.title = item.title || media.label;
  const url = new URL(media.url);
  if (autoplay && item.provider === 'youtube') url.searchParams.set('autoplay', '1');
  frame.src = url.href;
  frame.allow = ((autoplay || inlinePlayback) ? 'autoplay; ' : '') + 'encrypted-media; fullscreen; picture-in-picture; web-share';
  frame.allowFullscreen = true;
  frame.referrerPolicy = 'strict-origin-when-cross-origin';
  if (lazy) frame.loading = 'lazy';
  if (item.provider === 'instagram') {
    // Reel controls run in the frame. Do not grant popup or top-level navigation.
    frame.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-presentation');
  }
  return frame;
}

function mountEmbed(host, item) {
  const frame = createEmbedFrame(item);
  if (!frame) { host.textContent = 'This video link is unavailable.'; return; }
  const player = document.createElement('div');
  player.className = 'studio-embed';
  player.append(frame);
  if (item.provider === 'youtube') {
    const link = document.createElement('a');
    link.href = embedMedia(item).original;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = 'Open on YouTube';
    player.append(link);
  }
  host.replaceChildren(player);
}

    return { createEmbedFrame, embedMedia };
  })();
  const { createEmbedFrame, embedMedia } = __emb;

  // --- starter-reels.js ---
  const __starters = (() => {
const freelanceExamples = Object.freeze({
  'freelance-vehicle': [
    { id: 'fl-veh-1', provider: 'instagram', mediaId: 'DZC2Ie8ToRS', url: 'https://www.instagram.com/reel/DZC2Ie8ToRS/', title: '' },
    { id: 'fl-veh-2', provider: 'instagram', mediaId: 'Dbdwiw6v_F9', url: 'https://www.instagram.com/reel/Dbdwiw6v_F9/', title: '' },
    { id: 'fl-veh-3', provider: 'instagram', mediaId: 'DfFOc1ARjy2', url: 'https://www.instagram.com/reel/DfFOc1ARjy2/', title: '' },
    { id: 'fl-veh-4', provider: 'instagram', mediaId: 'DYfJSmvt9RA', url: 'https://www.instagram.com/reel/DYfJSmvt9RA/', title: '' }
  ],
  'freelance-property': [
    { id: 'fl-prop-1', provider: 'instagram', mediaId: 'DVIVgfygkBI', url: 'https://www.instagram.com/reel/DVIVgfygkBI/', title: '' },
    { id: 'fl-prop-2', provider: 'instagram', mediaId: 'DaEji-VPv7b', url: 'https://www.instagram.com/reel/DaEji-VPv7b/', title: '' },
    { id: 'fl-prop-3', provider: 'instagram', mediaId: 'DaFmfDRxBsl', url: 'https://www.instagram.com/reel/DaFmfDRxBsl/', title: '' }
  ],
  'freelance-events': [
    { id: 'fl-evt-1', provider: 'instagram', mediaId: 'DZmz_r3tahF', url: 'https://www.instagram.com/reel/DZmz_r3tahF/', title: '' },
    { id: 'fl-evt-2', provider: 'instagram', mediaId: 'Ddx1Va-poe7', url: 'https://www.instagram.com/reel/Ddx1Va-poe7/', title: '' },
    { id: 'fl-evt-3', provider: 'instagram', mediaId: 'DdVQth3hDBg', url: 'https://www.instagram.com/reel/DdVQth3hDBg/', title: '' }
  ],
  'freelance-engagement': [
    { id: 'fl-eng-1', provider: 'instagram', mediaId: 'De--L6tB1uB', url: 'https://www.instagram.com/reel/De--L6tB1uB/', title: '' },
    { id: 'fl-eng-2', provider: 'instagram', mediaId: 'DfzabDoPaJG', url: 'https://www.instagram.com/reel/DfzabDoPaJG/', title: '' }
  ]
});

const weddingExamples = Object.freeze([
  { id: 'WeddingReelSeed00001', provider: 'instagram', mediaId: 'DeyuUF0Ky_x', url: 'https://www.instagram.com/reel/DeyuUF0Ky_x/', title: 'Royal Wedding Highlight' }
]);

const isExampleMarker = entry =>
  Object.values(freelanceExamples).flat().some(example => example.id === entry.id);
    return { freelanceExamples, weddingExamples, isExampleMarker };
  })();
  const { freelanceExamples, isExampleMarker } = __starters;

  // --- reel-grid.js ---
  const __reels = (() => {

function buildCard(item) {
  const entry = document.createElement('article');
  entry.className = 'reel-inline-instagram cir-mounted';
  const player = document.createElement('clean-instagram-reel');
  const reelUrl = item.url && /^https:\/\/(?:www\.|m\.)?instagram\.com\/(?:reel|reels)\//i.test(item.url)
    ? item.url
    : 'https://www.instagram.com/reel/' + item.mediaId + '/';
  player.setAttribute('url', reelUrl);
  const __ov = (() => { try { return (JSON.parse(localStorage.getItem('rws.reelCropOverrides.v1') || '{}')[item.mediaId]) || {}; } catch { return {}; } })();
  player.setAttribute('zoom', String(__ov.zoom ?? item.zoom ?? 1.42));
  player.setAttribute('offset-x', String(__ov.offsetX ?? item.offsetX ?? 0));
  player.setAttribute('offset-y', String(__ov.offsetY ?? item.offsetY ?? 54));
  const caption = document.createElement('h4');
  caption.className = 'reel-inline-title';
  caption.textContent = item.title || 'Instagram Reel';
  entry.append(player, caption);
  return entry;
}

function renderReelGrid(grid, items) {
  const old = new Map(Array.from(grid.children, entry => [entry.dataset.reelKey, entry]));
  const next = [];
  for (const item of items) {
    if (item.provider !== 'instagram' || !embedMedia(item)) continue;
    const key = JSON.stringify([item.id, item.provider, item.mediaId, item.title]);
    const entry = old.get(key) || buildCard(item);
    old.delete(key);
    entry.dataset.reelKey = key;
    next.push(entry);
  }

  // Keep unchanged iframe nodes mounted so a catalogue refresh does not interrupt playback.
  for (const obsolete of old.values()) obsolete.remove();
  next.forEach((entry, index) => {
    if (grid.children[index] !== entry) grid.insertBefore(entry, grid.children[index] || null);
  });
}

const weddingGrid=globalThis.document?.getElementById('wedding-reels-grid');
if(weddingGrid){
  const dots=weddingGrid.nextElementSibling;
  if(dots?.classList.contains('reel-dots')){
    const update=()=>{
      const travel=weddingGrid.scrollWidth-weddingGrid.clientWidth;
      dots.hidden=travel<2;
      const active=Math.round(2*weddingGrid.scrollLeft/Math.max(1,travel));
      Array.from(dots.children).forEach((dot,i)=>dot.classList.toggle('active',i===active));
    };
    weddingGrid.addEventListener('scroll',update,{passive:true});
    new ResizeObserver(update).observe(weddingGrid);
    new MutationObserver(update).observe(weddingGrid,{childList:true});
  }
}

    return { renderReelGrid };
  })();

  // --- film-grid.js ---
  const __films = (() => {


const categoryKeys = ['wedding-day', 'pre-wedding', 'haldi', 'sangeet', 'mehendi', 'engagement', 'birthday-party', 'song-shoot', 'car-delivery'];
const starterFilms = [
  { mediaId: '0dVKSyjsafg', title: 'Jyoti & Satyam · Wedding Highlights' },
  { mediaId: 'KMgGD8oTw8g', title: 'Kartikay & Ritvi · Pre-Wedding Teaser' },
  { mediaId: 'wY-DnxOsoOc', title: 'Haldi Ceremony · Marigold Moments' },
  { mediaId: 'ETxicqWOLQ8', title: 'Sanjana’s Sangeet · Highlights' },
  { mediaId: 'cqnxuOFjLDo', title: 'Dreamy Mehendi Ceremony · Highlights' },
  { mediaId: 'TytEzvO7MP0', title: 'Ring Ceremony · Engagement Highlights' },
  { mediaId: 'AZAFEM3P7z0', title: 'Birthday Party · Cinematic Film' },
  { mediaId: 'PuCVfEu58Ig', title: 'Music Video · Song Shoot Film' },
  { mediaId: 'oOY1WwkjC4g', title: 'New Car Delivery · Showroom Cinematic Film' }
];

function createFilmGrid(host) {
  let active;
  let entries = new Map();
  const notifyPlayerChange = () => window.dispatchEvent(new Event('studio:film-player-change'));

  function build(item, locationKey, anchor) {
    const article = document.createElement('article');
    article.className = 'film-grid-card';
    if (anchor) article.id = anchor;

    const screen = document.createElement('div');
    screen.className = 'film-screen';
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'film-play';
    button.setAttribute('aria-label', 'Play ' + item.title);
    const poster = document.createElement('img');
    poster.alt = '';
    poster.loading = 'eager';
    poster.fetchPriority = 'low';
    const builtin = starterFilms.some(f=>f.mediaId===item.mediaId);
    poster.onerror=()=>{poster.onerror=null;poster.src='https://i.ytimg.com/vi/'+item.mediaId+'/mqdefault.jpg'};
    poster.src='https://i.ytimg.com/vi/'+item.mediaId+'/hqdefault.jpg';
    const icon = document.createElement('span');
    icon.className = 'film-play-icon';
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = '▶';
    button.append(poster, icon);
    screen.append(button);

    const meta = document.createElement('div');
    meta.className = 'film-meta';
    const category = document.createElement('p');
    category.className = 'film-category';
    category.textContent = locations[locationKey].title;
    const original=document.createElement('a');
    original.className='film-original';
    original.href=embedMedia(item).original;
    original.rel='noopener noreferrer';original.target='_blank';
    original.remove();
    meta.append(category);
    article.append(screen, meta);

    const entry = { article, reset: () => screen.replaceChildren(button) };
    button.addEventListener('click', () => {
      const frame = createEmbedFrame(item, { autoplay: true });
      if (!frame) return;
      active?.reset();
      active = entry;
      screen.replaceChildren(frame);
      notifyPlayerChange();
      frame.focus({ preventScroll: true });
    });
    return entry;
  }

  return function render(filmsAt) {
    const groups = ['featured', ...categoryKeys, 'films'];
    const next = new Map();
    const placed = new Set();
    for (const key of groups) {
      let items = filmsAt(key);
      if (categoryKeys.includes(key) && !items.length) {
        const sample = starterFilms[categoryKeys.indexOf(key)];
        items = [{ ...sample, provider: 'youtube', id: 'sample-' + key }];
      }
      let hasAnchor = false;
      for (const item of items) {
        if (key === 'films' && placed.has(item.id)) continue;
        placed.add(item.id);
        const anchor = hasAnchor || key === 'films' ? '' : key === 'featured' ? 'featured-film-card' : key + '-videography';
        hasAnchor = true;
        const entryKey = JSON.stringify([key, item.id, item.mediaId, item.title, anchor]);
        next.set(entryKey, entries.get(entryKey) || build(item, key, anchor));
      }
    }
    for (const [key, entry] of entries) {
      if (next.has(key)) continue;
      entry.article.remove();
      if (active === entry) { active = null; notifyPlayerChange(); }
    }
    [...next.values()].forEach(({ article }, index) => {
      if (host.children[index] !== article) host.insertBefore(article, host.children[index] || null);
    });
    entries = next;
  };
}

    return { createFilmGrid };
  })();

  // --- public.js ---
  const __public = (() => {



let embeds = [];
function connectCatalog(render) {
  let embedValue = '';
  let pending = false;
  let refreshAgain = false;
  async function refresh() {
    if (document.hidden) return;
    if (pending) { refreshAgain = true; return; }
    pending = true;
    try {
      const entries = await window.studioFirebase?.videoEmbeds?.list(true);
      if (!entries) return;
      const next = JSON.stringify(entries);
      if (next !== embedValue) {
        embedValue = next;
        embeds = entries;
        render();
      }
    } catch {
      // Keep the existing film content available if the catalogue cannot load.
    } finally {
      pending = false;
      if (refreshAgain) { refreshAgain = false; refresh(); }
    }
  }
  document.addEventListener('visibilitychange', refresh);
  window.addEventListener('studio:videos-updated', refresh);
  window.addEventListener('studio:video-embeds-ready', refresh);
  setInterval(refresh, 45_000);
  refresh();
}

function exampleHidden(location) {
  return embeds.some(entry => entry.id === freelanceExamples[location]?.id);
}

function filmsAt(location) {
  return embeds.flatMap(item => {
    if (isExampleMarker(item)) return [];
    const media = embedMedia(item);
    const placements = publicPlacements(item.placements);
    const section = Object.hasOwn(embedSections, item.provider) && embedSections[item.provider];
    if (item.published !== true || !media || !section?.placements.includes(location) ||
        (item.provider === 'youtube' && item.portrait) || !Object.hasOwn(placements, location)) return [];
    return [{ ...item, id: 'embed-' + item.id, embed: true, category: media.label,
      locationKey: location, thumb: media.thumbnail, order: placements[location] }];
  }).sort((a, b) => a.order - b.order || a.title.localeCompare(b.title));
}

    return { connectCatalog, exampleHidden, filmsAt };
  })();

  window.__RWS_VIDEO_BUNDLE__ = [__public, __reels, __films, __starters];
})();
