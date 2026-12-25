import { createEmbedFrame, embedMedia } from './embed.js?v=6';
import { locations } from './locations.js';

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

export function createFilmGrid(host) {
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
