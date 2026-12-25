import assert from 'node:assert/strict';
import { test } from 'node:test';
import { embedMedia, mountEmbed, parseEmbedLink, parseSectionLink } from '../dist/video/embed.js';

test('normalizes YouTube watch, short and share URLs plus Instagram Reel URLs', () => {
  const id = 'M7lc1UVf-VE';
  for (const url of ['https://www.youtube.com/watch?v=' + id + '&feature=share', 'https://youtu.be/' + id, 'www.youtube.com/embed/' + id]) {
    assert.deepEqual(parseEmbedLink(url), { provider: 'youtube', mediaId: id, portrait: false });
  }
  const short = parseEmbedLink('https://www.youtube.com/shorts/' + id + '?si=example');
  assert.equal(short.portrait, true);
  assert.equal(embedMedia(short).url, 'https://www.youtube-nocookie.com/embed/' + id + '?playsinline=1');
  const reel = parseEmbedLink('https://www.instagram.com/reel/C0-sample_1/?igsh=tracking');
  assert.equal(embedMedia(reel).url, 'https://www.instagram.com/reel/C0-sample_1/embed/');
});

test('rejects arbitrary iframe src, unrelated hosts and malformed IDs', () => {
  for (const url of ['https://www.youtube.com.example.org/watch?v=M7lc1UVf-VE', 'http://youtu.be/M7lc1UVf-VE',
    'https://www.youtube.com@sample.org/watch?v=M7lc1UVf-VE', 'https://www.instagram.com/p/C0-sample_1/',
    'javascript:alert(1)', 'https://youtu.be/notvalid', 'https://www.instagram.com:/reel/<iframe>']) {
    assert.throws(() => parseEmbedLink(url));
  }
  assert.equal(embedMedia({ provider: 'instagram', mediaId: 'https://example.org' }), null);
});

test('the two editors only accept their matching video provider', () => {
  assert.equal(parseSectionLink('https://youtu.be/M7lc1UVf-VE', 'youtube').provider, 'youtube');
  assert.equal(parseSectionLink('https://www.instagram.com/reel/C0-sample_1/', 'instagram').provider, 'instagram');
  assert.throws(() => parseSectionLink('https://www.youtube.com/shorts/M7lc1UVf-VE', 'youtube'));
  assert.throws(() => parseSectionLink('https://www.instagram.com/reel/C0-sample_1/', 'youtube'));
  assert.throws(() => parseSectionLink('https://youtu.be/M7lc1UVf-VE', 'instagram'));
});

test('public catalogue shows only published entries in the correct sections', async () => {
  globalThis.document = Object.assign(new EventTarget(), { hidden: false });
  globalThis.window = Object.assign(new EventTarget(), { studioFirebase: { videoEmbeds: { list: async () => [
    { id: 'id1', title: 'Film', provider: 'youtube', mediaId: 'M7lc1UVf-VE', portrait: false, published: true, placements: { films: 4, reels: 0 } },
    { id: 'short', title: 'Old Short', provider: 'youtube', mediaId: 'M7lc1UVf-VE', portrait: true, published: true, placements: { films: 0, reels: 0 } },
    { id: 'id3', title: 'Later reel', provider: 'instagram', mediaId: 'C1-sample_1', published: true, placements: { reels: 8 } },
    { id: 'id2', title: 'Earlier', provider: 'instagram', mediaId: 'C0-sample_1', published: true, placements: { reels: 2, haldi: 1 } },
    { id: 'draft', title: 'Hidden', provider: 'instagram', mediaId: 'C0-sample_1', published: false, placements: { reels: 0 } }
  ] } } });
  const realInterval = globalThis.setInterval;
  globalThis.setInterval = () => {};
  try {
    const { connectCatalog, filmsAt } = await import('../dist/video/public.js');
    await new Promise(resolve => connectCatalog(resolve));
    assert.deepEqual(filmsAt('reels').map(row => [row.id, row.category]), [['embed-id2', 'Instagram Reel'], ['embed-id3', 'Instagram Reel']]);
    assert.deepEqual(filmsAt('films').map(row => row.id), ['embed-id1']);
    assert.deepEqual(filmsAt('haldi'), []);
    assert.deepEqual(filmsAt('sangeet'), []);
  } finally {
    globalThis.setInterval = realInterval;
    delete globalThis.document;
    delete globalThis.window;
  }
});

test('a Reel mounts an in-page player without granting outside navigation', () => {
  function element(tag) {
    return { tag, children: [], attributes: {},
      setAttribute(name, value) { this.attributes[name] = value; },
      append(...children) { this.children.push(...children); },
      replaceChildren(...children) { this.children = children; } };
  }
  globalThis.document = { createElement: element };
  try {
    const host = element('div');
    mountEmbed(host, { provider: 'instagram', mediaId: 'C0-sample_1', title: 'Wedding Reel' });
    const [player] = host.children;
    assert.equal(player.children.length, 1);
    const [iframe] = player.children;
    assert.equal(iframe.tag, 'iframe');
    assert.equal(iframe.src, 'https://www.instagram.com/reel/C0-sample_1/embed/');
    assert.equal(iframe.title, 'Wedding Reel');
    assert.equal(iframe.allowFullscreen, true);
    assert.match(iframe.attributes.sandbox, /(?:^| )allow-scripts(?: |$)/);
    assert.doesNotMatch(iframe.attributes.sandbox, /allow-(?:popups|top-navigation)/);
  } finally { delete globalThis.document; }
});

test('Wedding Reels cards only mount Instagram players and keep them mounted on refresh', async () => {
  // Exercise the real custom element instead of assuming it is an iframe.
  const registry=new Map();
  globalThis.customElements={get:k=>registry.get(k),define:(k,v)=>registry.set(k,v)};
  globalThis.HTMLElement=class { constructor(){ Object.assign(this,element('component')); } };
  globalThis.ResizeObserver=class { observe(){} disconnect(){} };
  await import('../dist/video/clean-instagram-reel.js');
  function element(tag) {
    if(registry.has(tag)) return new (registry.get(tag))();

    return {
      tag, dataset: {}, children: [], attributes: {},
      setAttribute(name, value) { this.attributes[name] = value; },
      getAttribute(k){ return this.attributes[k]??null; },
      appendChild(el){this.append(el);return el;},
      append(...items) { for (const item of items) this.insertBefore(item, null); },
      insertBefore(item, next) {
        item.remove();
        this.children.splice(next ? this.children.indexOf(next) : this.children.length, 0, item);
        item.parent = this;
        if (item.connectedCallback && !item.isConnected) { item.isConnected=true;item.connectedCallback(); }
      },
      remove() {
        if (this.parent) {
          this.parent.children.splice(this.parent.children.indexOf(this), 1);
          this.parent = null;
        }
      },
      replaceChildren(...items) { for (const child of [...this.children]) child.remove(); this.append(...items); },
      addEventListener(name, fn) { this[name] = fn; },
      focus() {}
    };
  }
  const { renderReelGrid } = await import('../dist/video/reel-grid.js');
  const instagram = { id: 'ig1', provider: 'instagram', mediaId: 'C0-sample_1', title: 'Wedding Reel' };
  const youtube = { id: 'yt1', provider: 'youtube', mediaId: 'M7lc1UVf-VE', title: 'Studio Reel' };
  globalThis.document = { createElement: element };
  try {
    const grid = element('div');
    renderReelGrid(grid, [instagram, youtube]);
    const frame = grid.children[0].children[0].children[0].children[0];
    assert.equal(frame.tag, 'iframe');
    assert.equal(frame.src, 'https://www.instagram.com/reel/C0-sample_1/embed/');
    assert.equal(frame.loading, 'eager');

    assert.match(frame.allow, /(?:^| )autoplay;/);
    assert.equal(grid.children.length, 1);
    renderReelGrid(grid, [{ ...instagram }, { ...youtube }]);
    assert.equal(grid.children[0].children[0].children[0].children[0], frame);
    renderReelGrid(grid, [youtube]);
    assert.equal(grid.children.length, 0);
  } finally { delete globalThis.document; delete globalThis.HTMLElement; delete globalThis.ResizeObserver; delete globalThis.customElements; }
});

test('freelance-only entries satisfy stored Instagram placement shape without appearing in Wedding Reels', async () => {
  const { storedPlacements, publicPlacements } = await import('../dist/video/locations.js');
  const freelance = { 'freelance-vehicle': 3 };
  const both = { ...freelance, reels: 4 };
  assert.deepEqual(storedPlacements('instagram', freelance, true), { ...freelance, reels: 9999 });
  assert.deepEqual(publicPlacements(storedPlacements('instagram', freelance, true)), freelance);
  assert.deepEqual(publicPlacements(storedPlacements('instagram', both, true)), both);
  assert.deepEqual(publicPlacements({ reels: 9999 }), { reels: 9999 });
  assert.deepEqual(storedPlacements('instagram', freelance, false), freelance);
});
